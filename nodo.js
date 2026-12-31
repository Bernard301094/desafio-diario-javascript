"use strict";
/* Node de práctica. Los ejercicios y lecciones con lang "node" usan los mismos import
   que Node, pero los archivos y los servidores existen solo dentro del Worker: nada
   toca el teléfono ni la red. "npm run nodo" comprueba que cada ejemplo y cada
   solución den lo mismo en Node de verdad. */

const isNode = ex => ex.lang === "node";

// Convierte los import en constantes, sin mover ninguna línea.
function compileNode(code) {
  const js = code
    .replace(/^([ \t]*)import\s+([^"';]+?)\s+from\s*(["'])([^"'\n]+)\3/gm, (all, space, names, quote, module) => {
      const parts = /^(?:([\w$]+)\s*,?\s*)?(?:\*\s+as\s+([\w$]+)|\{([^]*)\})?$/.exec(names);
      if (!parts) return all;
      const [, main, whole, some] = parts, from = " = __importar(" + JSON.stringify(module) + ")";
      if (whole) return space + "const " + whole + from + (main ? ", " + main + from + ".default" : "");
      const list = (some || "").replace(/\s+as\s+/g, ": ");
      return space + "const {" + (main ? "default: " + main + (list.trim() ? ", " : "") : "") + list + "}" + from;
    })
    .replace(/^([ \t]*)import\s*(["'][^"'\n]+["'])/gm, "$1__importar($2)")
    .replace(/^export\s+(?:default\s+)?(?=(?:async\s+)?function\b|class\b|const\b|let\b)/gm, "")
    .replace(/^export\s+\{[^}]*\};?\s*$/gm, "");
  const esm = /^[ \t]*import\b/m.test(code);
  return "\"use strict\"; " + (esm ? "delete self.require; " : "") + js; // un módulo siempre es estricto
}

// Esto corre dentro del Worker, antes que el código. Se usa como texto.
function nodeWorld() {
  const HOME = "/proyecto";
  const encoder = new TextEncoder(), decoder = new TextDecoder();
  class Buffer extends Uint8Array {
    static from(value, encoding = "utf8") {
      let bytes;
      if (typeof value === "string") {
        if (encoding === "hex") {
          const clean = value.replace(/[^0-9a-f]/gi, ""), out = new Uint8Array(Math.floor(clean.length / 2));
          for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
          bytes = out;
        } else if (encoding === "base64") {
          const bin = atob(value), out = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
          bytes = out;
        } else bytes = encoder.encode(value);
      } else bytes = value;
      const buffer = new Buffer(bytes.length);
      buffer.set(bytes);
      return buffer;
    }
    static alloc(size, fill = 0) {
      const buffer = new Buffer(size);
      if (fill) buffer.fill(typeof fill === "string" ? encoder.encode(fill)[0] || 0 : fill);
      return buffer;
    }
    static allocUnsafe(size) { return new Buffer(size); }
    static concat(list) {
      const all = new Buffer(list.reduce((sum, part) => sum + part.length, 0));
      let at = 0;
      for (const part of list) { all.set(part, at); at += part.length; }
      return all;
    }
    static isBuffer(value) { return value instanceof Buffer; }
    static byteLength(text, encoding = "utf8") { return Buffer.from(String(text), encoding).length; }
    toString(encoding = "utf8") {
      if (encoding === "hex") return [...this].map(n => n.toString(16).padStart(2, "0")).join("");
      if (encoding === "base64") {
        let bin = "";
        for (let i = 0; i < this.length; i++) bin += String.fromCharCode(this[i]);
        return btoa(bin);
      }
      return decoder.decode(this);
    }
  }

  // ===== node:path =====
  function normalize(path) {
    const absolute = path.startsWith("/"), out = [];
    for (const part of path.split("/")) {
      if (!part || part === ".") continue;
      if (part !== "..") out.push(part);
      else if (out.length && out[out.length - 1] !== "..") out.pop();
      else if (!absolute) out.push("..");
    }
    const tail = out.length && path.endsWith("/") ? "/" : "";
    return (absolute ? "/" : "") + out.join("/") + tail || ".";
  }
  const path = {
    sep: "/", normalize,
    join: (...parts) => normalize(parts.filter(Boolean).join("/")),
    isAbsolute: p => p.startsWith("/"),
    resolve(...parts) {
      let full = "";
      for (const part of [HOME, ...parts]) if (part) full = part.startsWith("/") ? part : full + "/" + part;
      return normalize(full).replace(/(.)\/$/, "$1");
    },
    basename(p, end = "") {
      const name = p.replace(/\/+$/, "").split("/").pop();
      return end && name !== end && name.endsWith(end) ? name.slice(0, -end.length) : name;
    },
    dirname(p) {
      const clean = p.replace(/(.)\/+$/, "$1"), i = clean.lastIndexOf("/");
      return i < 0 ? "." : i === 0 ? "/" : clean.slice(0, i);
    },
    extname(p) {
      const name = path.basename(p), i = name.lastIndexOf(".");
      return i > 0 ? name.slice(i) : "";
    },
    relative(from, to) {
      const a = path.resolve(from).split("/").filter(Boolean), b = path.resolve(to).split("/").filter(Boolean);
      while (a.length && a[0] === b[0]) { a.shift(); b.shift(); }
      return [...a.map(() => ".."), ...b].join("/");
    }
  };

  // ===== node:fs =====
  // Cada ruta completa lleva a sus bytes; una carpeta, a null.
  let disk = new Map();
  const REASONS = {
    ENOENT: "no such file or directory", EEXIST: "file already exists", EISDIR: "illegal operation on a directory",
    ENOTDIR: "not a directory", ENOTEMPTY: "directory not empty"
  };
  function fail(code, syscall, p, to) {
    const where = p === undefined ? "" : " '" + p + "'" + (to === undefined ? "" : " -> '" + to + "'");
    throw Object.assign(new Error(code + ": " + REASONS[code] + ", " + syscall + where), { code, syscall, ...(p !== undefined && { path: p }) });
  }
  const isDir = full => disk.get(full) === null, isFile = full => disk.has(full) && !isDir(full);
  const inside = full => [...disk.keys()].filter(p => p.startsWith(full === "/" ? "/" : full + "/"));
  const check = p => {
    if (typeof p !== "string") throw Object.assign(new TypeError("The \"path\" argument must be of type string or an instance of Buffer or URL. Received " + (p === undefined ? "undefined" : typeof p)), { code: "ERR_INVALID_ARG_TYPE" });
    return path.resolve(p);
  };
  const stats = full => ({
    size: isDir(full) ? 4096 : disk.get(full).length, isFile: () => isFile(full), isDirectory: () => isDir(full),
    mtime: new Date(), mtimeMs: Date.now()
  });
  const disco = {
    readFile(p, options) {
      const full = check(p), encoding = typeof options === "string" ? options : options && options.encoding;
      if (!disk.has(full)) fail("ENOENT", "open", p);
      if (isDir(full)) fail("EISDIR", "read");
      const buffer = Buffer.from(disk.get(full));
      return encoding ? buffer.toString(encoding) : buffer;
    },
    writeFile(p, data, options) {
      const full = check(p), flag = (options && options.flag) || "w";
      if (typeof data !== "string" && !(data instanceof Uint8Array)) throw Object.assign(new TypeError("The \"data\" argument must be of type string or an instance of Buffer, TypedArray, or DataView. Received " + (data === null || typeof data !== "object" ? "type " + typeof data + " (" + String(data) + ")" : "an instance of " + data.constructor.name)), { code: "ERR_INVALID_ARG_TYPE" });
      if (isDir(full)) fail("EISDIR", "open", p);
      if (!isDir(path.dirname(full))) fail("ENOENT", "open", p);
      if (flag === "wx" && disk.has(full)) fail("EEXIST", "open", p);
      const bytes = Buffer.from(data);
      disk.set(full, flag === "a" && disk.has(full) ? Buffer.concat([disk.get(full), bytes]) : bytes);
    },
    appendFile: (p, data) => disco.writeFile(p, data, { flag: "a" }),
    readdir(p, { withFileTypes, recursive } = {}) {
      const full = check(p);
      if (!disk.has(full)) fail("ENOENT", "scandir", p);
      if (!isDir(full)) fail("ENOTDIR", "scandir", p);
      const start = full === "/" ? 1 : full.length + 1;
      const names = inside(full).map(x => x.slice(start)).filter(name => recursive || !name.includes("/")).sort();
      if (!withFileTypes) return names;
      return names.map(name => {
        const own = full + "/" + name;
        return { name: path.basename(name), parentPath: path.join(p, path.dirname(name)), isFile: () => isFile(own), isDirectory: () => isDir(own) };
      });
    },
    mkdir(p, { recursive } = {}) {
      const full = check(p);
      if (disk.has(full) && !(recursive && isDir(full))) fail("EEXIST", "mkdir", p);
      if (!recursive && !isDir(path.dirname(full))) fail("ENOENT", "mkdir", p);
      for (let at = full; !disk.has(at); at = path.dirname(at)) disk.set(at, null);
    },
    rm(p, { recursive, force } = {}) {
      const full = check(p);
      if (!disk.has(full)) { if (force) return; fail("ENOENT", "lstat", p); }
      if (isDir(full) && !recursive) throw Object.assign(new Error("Path is a directory: rm returned EISDIR (is a directory) " + p), { code: "ERR_FS_EISDIR" });
      for (const own of [full, ...inside(full)]) disk.delete(own);
    },
    unlink(p) {
      const full = check(p);
      if (!disk.has(full)) fail("ENOENT", "unlink", p);
      disk.delete(full);
    },
    rename(p, to) {
      const from = check(p), target = check(to);
      if (!disk.has(from) || !isDir(path.dirname(target))) fail("ENOENT", "rename", p, to);
      if (isDir(target) && !isDir(from)) fail("EISDIR", "rename", p, to);
      for (const own of [from, ...inside(from)]) {
        disk.set(target + own.slice(from.length), disk.get(own));
        if (target !== from) disk.delete(own);
      }
    },
    copyFile(p, to) {
      const from = check(p), target = check(to);
      if (!isFile(from) || !isDir(path.dirname(target))) fail("ENOENT", "copyfile", p, to);
      disk.set(target, Buffer.from(disk.get(from)));
    },
    stat(p) {
      const full = check(p);
      if (!disk.has(full)) fail("ENOENT", "stat", p);
      return stats(full);
    },
    access(p) { if (!disk.has(check(p))) fail("ENOENT", "access", p); }
  };
  const promises = Object.fromEntries(Object.entries(disco).map(([name, action]) => [name, async (...args) => {
    await null;
    return action(...args);
  }]));
  const fs = { promises, existsSync: p => typeof p === "string" && disk.has(path.resolve(p)), ...Object.fromEntries(Object.entries(disco).map(([name, action]) => [name + "Sync", action])) };

  // ===== node:http =====
  const listening = new Map();
  class Emitter {
    constructor() { this.actions = {}; }
    on(event, action) { (this.actions[event] ??= []).push(action); return this; }
    off(event, action) { this.actions[event] = (this.actions[event] || []).filter(a => a !== action && a.original !== action); return this; }
    once(event, action) {
      const one = (...args) => { this.off(event, one); action(...args); };
      one.original = action;
      return this.on(event, one);
    }
    emit(event, ...args) {
      const list = this.actions[event] || [];
      if (event === "error" && !list.length) throw args[0];
      for (const action of [...list]) action(...args);
      return !!list.length;
    }
  }
  Object.assign(Emitter.prototype, { addListener: Emitter.prototype.on, removeListener: Emitter.prototype.off });
  const events = {
    EventEmitter: Emitter,
    once: (emitter, event) => new Promise((ok, no) => {
      const done = (...args) => { emitter.off("error", fail); ok(args); }, fail = error => { emitter.off(event, done); no(error); };
      emitter.once(event, done);
      if (event !== "error") emitter.once("error", fail);
    })
  };

  // ===== node:stream y node:readline =====
  // Una lectura entrega sus partes a quien la recorre con for await o escucha "data".
  class Reading extends Emitter {
    constructor(parts) { super(); this.parts = parts; }
    [Symbol.asyncIterator]() { return this.parts()[Symbol.asyncIterator](); }
    on(event, action) {
      super.on(event, action);
      if (event === "data" && !this.flowing) {
        this.flowing = true;
        (async () => {
          try { for await (const part of this) this.emit("data", part); } catch (error) { this.emit("error", error); return; }
          this.emit("end");
          this.emit("close");
        })();
      }
      return this;
    }
    pipe(target) { this.on("data", part => target.write(part)); this.on("end", () => target.end()); return target; }
    destroy() { return this; }
  }
  fs.createReadStream = (p, options) => {
    const { encoding, highWaterMark = 65536, start = 0, end = Infinity } = typeof options === "string" ? { encoding: options } : options || {};
    check(p);
    return new Reading(async function* () {
      await null;
      const bytes = disco.readFile(p).subarray(start, end + 1), text = encoding && new TextDecoder();
      for (let i = 0; i < bytes.length; i += highWaterMark) {
        await null;
        const part = bytes.subarray(i, i + highWaterMark), last = i + highWaterMark >= bytes.length;
        yield encoding ? text.decode(part, { stream: !last }) : Buffer.from(part);
      }
    });
  };
  fs.createWriteStream = (p, options) => {
    const flags = (typeof options === "object" && options && options.flags) || "w", out = new Emitter();
    check(p);
    let work = Promise.resolve().then(() => disco.writeFile(p, "", { flag: flags })), ended = false;
    const pending = [];
    const next = action => { work = work.then(action); work.catch(() => {}); };
    work.catch(error => out.emit("error", error));
    return Object.assign(out, {
      path: p,
      write(data) {
        if (ended) throw Object.assign(new Error("write after end"), { code: "ERR_STREAM_WRITE_AFTER_END" });
        if (typeof data !== "string" && !(data instanceof Uint8Array)) throw Object.assign(new TypeError("The \"chunk\" argument must be of type string or an instance of Buffer, TypedArray, or DataView. Received " + (data === null ? "null" : typeof data === "object" ? "an instance of " + data.constructor.name : "type " + typeof data + " (" + String(data) + ")")), { code: "ERR_INVALID_ARG_TYPE" });
        if (!pending.length) next(() => disco.appendFile(p, Buffer.concat(pending.splice(0))));
        pending.push(Buffer.from(data));
        return true;
      },
      end(data) {
        if (data !== undefined) out.write(data);
        ended = true;
        next(() => { out.emit("finish"); out.emit("close"); });
        return out;
      }
    });
  };
  async function pipeline(source, ...steps) {
    let flow = source;
    for (const [i, step] of steps.entries()) {
      if (typeof step === "function") { flow = step(flow); if (i === steps.length - 1) return flow; continue; }
      const done = events.once(step, "finish");
      done.catch(() => {});
      for await (const part of flow) step.write(part);
      step.end();
      await done;
    }
  }
  const stream = { Readable: { from: list => new Reading(async function* () { yield* typeof list === "string" ? [list] : list; }) }, promises: { pipeline } };
  const readline = {
    createInterface: ({ input }) => {
      const lines = new Reading(async function* () {
        let rest = "";
        const text = new TextDecoder();
        for await (const part of input) {
          const list = (rest + (typeof part === "string" ? part : text.decode(part, { stream: true }))).split(/\r?\n/);
          rest = list.pop();
          yield* list;
        }
        if (rest) yield rest;
      });
      const listen = lines.on.bind(lines);
      lines.on = (event, action) => listen(event === "line" ? "data" : event, action);
      lines.close = () => {};
      return lines;
    }
  };
  const headerError = verb => Object.assign(new Error("Cannot " + verb + " headers after they are sent to the client"), { code: "ERR_HTTP_HEADERS_SENT" });
  class Server extends Emitter {
    constructor(handler) { super(); this.handler = handler; this.listening = false; }
    listen(port = 0, ...rest) {
      const ready = rest.find(x => typeof x === "function");
      this.port = port || 3000;
      if (listening.has(this.port)) throw Object.assign(new Error("listen EADDRINUSE: address already in use :::" + port), { code: "EADDRINUSE" });
      listening.set(this.port, this);
      this.listening = true;
      if (ready) this.once("listening", ready);
      Promise.resolve().then(() => this.emit("listening"));
      return this;
    }
    address() { return this.listening ? { port: this.port, family: "IPv6", address: "::" } : null; }
    close(done) {
      listening.delete(this.port);
      this.listening = false;
      if (done) Promise.resolve().then(() => done());
      return this;
    }
    // Un pedido de principio a fin: { status, headers, body }.
    attend(method, url, headers, body) {
      return new Promise((resolve, reject) => {
        const req = new Emitter(), chunks = [];
        // El cuerpo llega en dos trozos, como puede pasar en la red.
        const letters = [...body], half = Math.ceil(letters.length / 2);
        const parts = [letters.slice(0, half), letters.slice(half)].filter(p => p.length).map(p => Buffer.from(p.join("")));
        Object.assign(req, {
          method, url, headers: Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v)])),
          setEncoding: () => { req.asText = true; },
          on(event, action) {
            Emitter.prototype.on.call(req, event, action);
            // Como en Node: el cuerpo empieza a llegar cuando alguien escucha "data".
            if (event === "data" && !req.flowing) {
              req.flowing = true;
              Promise.resolve().then(() => {
                for (const part of parts) req.emit("data", req.asText ? part.toString() : part);
                req.emit("end");
              });
            }
            return req;
          },
          async *[Symbol.asyncIterator]() { for (const part of parts) { await null; yield req.asText ? part.toString() : part; } }
        });
        const res = new Emitter(), sent = new Map();
        Object.assign(res, {
          statusCode: 200, headersSent: false, writableEnded: false,
          setHeader(name, value) {
            if (res.headersSent) throw headerError("set");
            sent.set(String(name).toLowerCase(), String(value));
            return res;
          },
          getHeader: name => sent.get(String(name).toLowerCase()),
          writeHead(status, extra) {
            if (res.headersSent) throw headerError("write");
            res.statusCode = status;
            for (const [name, value] of Object.entries(extra || {})) res.setHeader(name, value);
            res.headersSent = true;
            return res;
          },
          write(chunk) {
            if (typeof chunk !== "string" && !(chunk instanceof Uint8Array)) throw Object.assign(new TypeError("The \"chunk\" argument must be of type string or an instance of Buffer or Uint8Array. Received an instance of " + (chunk && chunk.constructor ? chunk.constructor.name : String(chunk))), { code: "ERR_INVALID_ARG_TYPE" });
            res.headersSent = true;
            chunks.push(Buffer.from(chunk));
            return true;
          },
          end(chunk) {
            if (res.writableEnded) return res;
            if (chunk !== undefined && chunk !== null) res.write(chunk);
            res.headersSent = res.writableEnded = true;
            const empty = res.statusCode === 204 || res.statusCode === 304 || method === "HEAD";
            resolve({ status: res.statusCode, headers: sent, body: empty ? "" : Buffer.concat(chunks).toString() });
            Promise.resolve().then(() => res.emit("finish"));
            return res;
          }
        });
        (async () => {
          await null;
          await (this.handler ? this.handler(req, res) : this.emit("request", req, res));
        })().catch(reject);
      });
    }
  }
  const http = { createServer: (options, handler) => new Server(typeof options === "function" ? options : handler), Server };
  self.fetch = async (address, { method = "GET", headers = {}, body = "" } = {}) => {
    const url = new URL(address), server = listening.get(Number(url.port || 80));
    await null;
    if (!/^(localhost|127\.0\.0\.1)$/.test(url.hostname) || !server) throw new TypeError("fetch failed");
    const answer = await server.attend(method.toUpperCase(), url.pathname + url.search, { host: url.host, ...headers }, String(body));
    return {
      ok: answer.status >= 200 && answer.status < 300, status: answer.status, headers: { get: name => answer.headers.get(name.toLowerCase()) ?? null },
      text: async () => answer.body, json: async () => JSON.parse(answer.body)
    };
  };

  // ===== node:url, node:os, node:querystring, node:timers/promises =====
  const urlMod = {
    URL, URLSearchParams,
    fileURLToPath(u) {
      const parsed = typeof u === "string" ? new URL(u) : u;
      if (parsed.protocol !== "file:") throw new TypeError("The URL must be of scheme file");
      return decodeURIComponent(parsed.pathname);
    },
    pathToFileURL(p) { return new URL("file://" + encodeURI(path.resolve(p))); }
  };
  const os = {
    EOL: "\n", platform: () => "linux", arch: () => "x64", type: () => "Linux",
    homedir: () => HOME, tmpdir: () => "/tmp", hostname: () => "compila",
    cpus: () => [{ model: "Virtual CPU", speed: 2400 }]
  };
  const querystring = {
    parse(str) {
      const out = {};
      for (const [k, v] of new URLSearchParams(String(str || ""))) {
        if (Object.hasOwn(out, k)) out[k] = Array.isArray(out[k]) ? [...out[k], v] : [out[k], v];
        else out[k] = v;
      }
      return out;
    },
    stringify(obj) {
      const params = new URLSearchParams();
      for (const [k, v] of Object.entries(obj || {})) {
        if (Array.isArray(v)) v.forEach(item => params.append(k, String(item)));
        else if (v !== undefined) params.append(k, String(v));
      }
      return params.toString();
    }
  };
  const timersPromises = { setTimeout: (ms = 0, value) => new Promise(ok => setTimeout(() => ok(value), ms)) };

  // ===== node:crypto =====
  function sha256Bytes(input) {
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a, h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const bitLen = input.length * 8, total = Math.ceil((input.length + 9) / 64) * 64, msg = new Uint8Array(total), view = new DataView(msg.buffer);
    msg.set(input);
    msg[input.length] = 0x80;
    view.setUint32(total - 8, Math.floor(bitLen / 0x100000000));
    view.setUint32(total - 4, bitLen >>> 0);
    const w = new Uint32Array(64), rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < total; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    const out = new Buffer(32), outView = new DataView(out.buffer);
    [h0, h1, h2, h3, h4, h5, h6, h7].forEach((v, i) => outView.setUint32(i * 4, v));
    return out;
  }
  const nodeCrypto = {
    webcrypto: self.crypto,
    randomUUID: () => self.crypto.randomUUID(),
    randomBytes(size) {
      const buf = new Buffer(size);
      self.crypto.getRandomValues(buf);
      return buf;
    },
    randomInt(min, max) {
      if (max === undefined) { max = min; min = 0; }
      const span = max - min;
      if (!Number.isInteger(min) || !Number.isInteger(max) || span <= 0) throw new RangeError("Invalid range for randomInt");
      const arr = new Uint32Array(1);
      self.crypto.getRandomValues(arr);
      return min + (arr[0] % span);
    },
    createHash(alg) {
      const name = String(alg || "").toLowerCase().replace(/-/g, "");
      if (name !== "sha256") throw new Error("Algoritmo no disponible aquí: usa 'sha256' (o crypto.webcrypto.subtle).");
      const parts = [];
      return {
        update(data, enc) { parts.push(Buffer.from(data, enc)); return this; },
        digest(enc) { const out = sha256Bytes(Buffer.concat(parts)); return enc ? out.toString(enc) : out; }
      };
    }
  };

  // ===== node:util y node:assert =====
  const isDeepEqual = (a, b) => {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
    if (a instanceof RegExp && b instanceof RegExp) return a.source === b.source && a.flags === b.flags;
    if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && isDeepEqual(v, b.get(k)));
    if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every(v => b.has(v));
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(k => Object.hasOwn(b, k) && isDeepEqual(a[k], b[k]));
  };
  const util = {
    inspect: value => (typeof value === "string" ? JSON.stringify(value) : JSON.stringify(value, null, 2) ?? String(value)),
    format(first, ...rest) {
      if (typeof first !== "string") return [first, ...rest].map(v => (typeof v === "string" ? v : util.inspect(v))).join(" ");
      let i = 0;
      const head = first.replace(/%([sdifjoO%])/g, (all, k) => {
        if (k === "%") return "%";
        if (i >= rest.length) return all;
        const v = rest[i++];
        if (k === "s") return String(v);
        if (k === "d" || k === "f") return String(Number(v));
        if (k === "i") return String(parseInt(v, 10));
        return JSON.stringify(v);
      });
      return [head, ...rest.slice(i).map(v => (typeof v === "string" ? v : util.inspect(v)))].join(" ");
    },
    promisify: fn => (...args) => new Promise((ok, no) => fn(...args, (err, ...res) => (err ? no(err) : ok(res.length > 1 ? res : res[0])))),
    isDeepStrictEqual: isDeepEqual,
    types: {
      isDate: v => v instanceof Date, isRegExp: v => v instanceof RegExp, isPromise: v => v instanceof Promise,
      isMap: v => v instanceof Map, isSet: v => v instanceof Set, isUint8Array: v => v instanceof Uint8Array,
      isArrayBuffer: v => v instanceof ArrayBuffer, isAsyncFunction: v => typeof v === "function" && v.constructor.name === "AsyncFunction"
    }
  };
  class AssertionError extends Error {
    constructor(message) { super(message); this.name = "AssertionError"; this.code = "ERR_ASSERTION"; }
  }
  function assert(value, message = "The expression evaluated to a falsy value") {
    if (!value) throw new AssertionError(message);
  }
  Object.assign(assert, {
    AssertionError,
    ok: assert,
    fail(message = "Failed") { throw new AssertionError(message); },
    equal(a, b, msg) { if (a != b) throw new AssertionError(msg || a + " == " + b); },
    notEqual(a, b, msg) { if (a == b) throw new AssertionError(msg || a + " != " + b); },
    strictEqual(a, b, msg) { if (!Object.is(a, b)) throw new AssertionError(msg || "Expected " + util.inspect(a) + " === " + util.inspect(b)); },
    notStrictEqual(a, b, msg) { if (Object.is(a, b)) throw new AssertionError(msg || "Expected values not to be strictly equal"); },
    deepEqual(a, b, msg) { if (!isDeepEqual(a, b)) throw new AssertionError(msg || "Expected values to be deeply equal"); },
    deepStrictEqual(a, b, msg) { if (!isDeepEqual(a, b)) throw new AssertionError(msg || "Expected values to be strictly deep-equal"); },
    notDeepStrictEqual(a, b, msg) { if (isDeepEqual(a, b)) throw new AssertionError(msg || "Expected values not to be strictly deep-equal"); },
    throws(fn, check, msg) {
      let caught = false, err;
      try { fn(); } catch (e) { caught = true; err = e; }
      if (!caught) throw new AssertionError(msg || "Missing expected exception");
      if (check instanceof RegExp && !check.test(String(err.message || err))) throw new AssertionError(msg || "Error did not match " + check);
      if (typeof check === "function" && !(err instanceof check)) throw new AssertionError(msg || "Error was not an instance of " + check.name);
    },
    async rejects(fn, check, msg) {
      let caught = false, err;
      try { await (typeof fn === "function" ? fn() : fn); } catch (e) { caught = true; err = e; }
      if (!caught) throw new AssertionError(msg || "Missing expected rejection");
      if (check instanceof RegExp && !check.test(String(err.message || err))) throw new AssertionError(msg || "Rejection did not match " + check);
      if (typeof check === "function" && !(err instanceof check)) throw new AssertionError(msg || "Rejection was not an instance of " + check.name);
    }
  });
  const assertStrict = Object.assign((v, m) => assert(v, m), assert, { equal: assert.strictEqual, notEqual: assert.notStrictEqual, deepEqual: assert.deepStrictEqual });

  // ===== Lo global =====
  self.Buffer = Buffer;
  self.process = {
    argv: ["node", HOME + "/solucion.mjs"], env: {}, exitCode: undefined, platform: "linux", version: "v22.0.0", cwd: () => HOME,
    stdout: { write: text => { console.log(String(text).replace(/\n$/, "")); return true; } },
    exit(code = 0) { throw new Error("process.exit(" + code + ") terminó el programa"); }, on() {}
  };
  self.setImmediate = (action, ...args) => setTimeout(action, 0, ...args);
  const modules = {
    "fs/promises": promises, fs, path, http, stream, "stream/promises": stream.promises,
    readline, events, process: self.process, buffer: { Buffer },
    url: urlMod, crypto: nodeCrypto, util, assert, "assert/strict": assertStrict,
    os, querystring, "timers/promises": timersPromises
  };
  for (const module of Object.values(modules)) if (!module.default) module.default = module;
  self.__importar = name => {
    const found = modules[name.replace(/^node:/, "")];
    if (found) return found;
    throw new Error(/^[./]/.test(name)
      ? "Aquí hay un solo archivo: no se puede importar «" + name + "»."
      : "En esta práctica no está «" + name + "». Puedes usar " + Object.keys(modules).map(m => "node:" + m).join(", ") + ".");
  };
  self.require = name => self.__importar(name);

  // Lo que usan los tests y «Probar con» para preparar los archivos y hacer pedidos.
  self.nodo = {
    archivos(tree = {}) {
      disk = new Map([["/", null], [HOME, null], ["/tmp", null]]);
      listening.clear();
      for (const [name, content] of Object.entries(tree)) {
        disco.mkdir(content === null ? name : path.dirname(name), { recursive: true });
        if (content !== null) disco.writeFile(name, content);
      }
    },
    leer: name => (isFile(path.resolve(name)) ? disco.readFile(name, "utf8") : null),
    lista: () => inside(HOME).filter(isFile).map(p => p.slice(HOME.length + 1)).sort(),
    async pedir(server, method, url, body = "", headers = {}) {
      if (!(server instanceof Server)) throw new Error("La función tiene que devolver el servidor de createServer");
      let timer;
      const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error("El servidor no respondió a " + method + " " + url + ": ¿falta res.end()?")), 700); });
      try {
        const answer = await Promise.race([server.attend(method, url, headers, body), late]);
        return { estado: answer.status, tipo: answer.headers.get("content-type") ?? null, cuerpo: answer.body };
      } finally { clearTimeout(timer); }
    }
  };
  self.nodo.archivos();
}
const nodePrelude = ex => (isNode(ex) ? "(" + nodeWorld + ")();" : "");

// El ejemplo, listo para pegar en Termux: crea el archivo y lo ejecuta.
const toTermux = code => "mkdir -p ~/node-practica && cd ~/node-practica\ncat > ejemplo.mjs <<'FIN'\n" + code.trimEnd() + "\nFIN\nnode ejemplo.mjs\n";
