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
    .replace(/^export\s+(?:default\s+)?(?=(?:async\s+)?function\b|class\b|const\b|let\b)/gm, "");
  return "\"use strict\"; " + js; // un módulo siempre es estricto
}

// Esto corre dentro del Worker, antes que el código. Se usa como texto.
function nodeWorld() {
  const HOME = "/proyecto";
  const encoder = new TextEncoder(), decoder = new TextDecoder();
  class Buffer extends Uint8Array {
    static from(value) {
      const bytes = typeof value === "string" ? encoder.encode(value) : value, buffer = new Buffer(bytes.length);
      buffer.set(bytes);
      return buffer;
    }
    static concat(list) {
      const all = new Buffer(list.reduce((sum, part) => sum + part.length, 0));
      let at = 0;
      for (const part of list) { all.set(part, at); at += part.length; }
      return all;
    }
    static isBuffer(value) { return value instanceof Buffer; }
    static byteLength(text) { return encoder.encode(text).length; }
    toString(encoding = "utf8") {
      if (encoding === "hex") return [...this].map(n => n.toString(16).padStart(2, "0")).join("");
      if (encoding === "base64") return btoa(String.fromCharCode(...this));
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

  // ===== Lo global =====
  self.Buffer = Buffer;
  self.process = {
    argv: ["node", HOME + "/solucion.mjs"], env: {}, exitCode: undefined, platform: "linux", version: "v22.0.0", cwd: () => HOME,
    stdout: { write: text => { console.log(String(text).replace(/\n$/, "")); return true; } },
    exit(code = 0) { throw new Error("process.exit(" + code + ") terminó el programa"); }, on() {}
  };
  self.setImmediate = (action, ...args) => setTimeout(action, 0, ...args);
  const modules = { "fs/promises": promises, fs, path, http, stream, "stream/promises": stream.promises, readline, events, process: self.process, buffer: { Buffer } };
  for (const module of Object.values(modules)) if (!module.default) module.default = module;
  self.__importar = name => {
    const found = modules[name.replace(/^node:/, "")];
    if (found) return found;
    throw new Error(/^[./]/.test(name)
      ? "Aquí hay un solo archivo: no se puede importar «" + name + "»."
      : "En esta práctica no está «" + name + "». Puedes usar " + Object.keys(modules).map(m => "node:" + m).join(", ") + ".");
  };

  // Lo que usan los tests y «Probar con» para preparar los archivos y hacer pedidos.
  self.nodo = {
    archivos(tree = {}) {
      disk = new Map([["/", null], [HOME, null]]);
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
