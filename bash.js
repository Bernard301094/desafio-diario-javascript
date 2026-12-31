"use strict";
/* Terminal Linux / Bash offline sobre un sistema de archivos virtual determinista.
   Soporta comandos reales (pwd, ls, cd, mkdir, touch, cat, echo, cp, mv, rm, head, tail,
   wc, grep, sort, uniq, cut, tr, find), tuberías (|), redirecciones (> y >>) y && / ;. */

const isBash = ex => ex.lang === "bash";

const BASH_BASES = {
  proyecto: {
    "/proyecto/README.md": "# Compila Web\nProyecto de práctica en Linux.\n",
    "/proyecto/notas.txt": "revisar pruebas\nactualizar estilos\nsubir cambios\nrevisar pruebas\n",
    "/proyecto/src/app.js": "const puerto = 3000;\nconsole.log('Listo en', puerto);\n",
    "/proyecto/src/utils.js": "export const sumar = (a, b) => a + b;\nexport const restar = (a, b) => a - b;\n",
    "/proyecto/datos/ventas.csv": "producto,categoria,monto\ncafe,bebidas,12\npan,panaderia,5\nte,bebidas,8\ntorta,panaderia,20\njugo,bebidas,10\n",
    "/proyecto/logs/app.log": "INFO inicio del servidor\nWARN memoria al 70%\nERROR fallo al conectar\nINFO peticion GET /api\nERROR tiempo agotado\nINFO peticion POST /login\n"
  },
  limpio: {
    "/proyecto/hola.txt": "Hola desde Bash en Compila\n"
  }
};

function makeBashFs(baseName = "proyecto") {
  const seed = BASH_BASES[baseName] || BASH_BASES.proyecto;
  const dirs = new Set(["/", "/proyecto"]);
  const files = new Map();
  const addDirs = p => {
    const parts = p.split("/").filter(Boolean);
    let cur = "";
    for (let i = 0; i < parts.length - 1; i++) { cur += "/" + parts[i]; dirs.add(cur); }
  };
  for (const [p, content] of Object.entries(seed)) {
    addDirs(p);
    files.set(p, String(content));
  }
  return { dirs, files, cwd: "/proyecto", vars: { USER: "compila", HOME: "/proyecto" } };
}

function bashResolve(cwd, p) {
  if (!p || p === "~") return "/proyecto";
  const raw = p.startsWith("~/") ? "/proyecto/" + p.slice(2) : p.startsWith("/") ? p : cwd + "/" + p;
  const out = [];
  for (const part of raw.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return "/" + out.join("/");
}

function bashTokenize(line) {
  const tokens = [];
  let cur = "", quote = "", has = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === "\\" && quote === "\"" && i + 1 < line.length) { cur += line[++i]; continue; }
      if (ch === quote) { quote = ""; continue; }
      cur += ch; has = true; continue;
    }
    if (ch === "#") break;
    if (ch === "'" || ch === "\"") { quote = ch; has = true; continue; }
    if (/\s/.test(ch)) { if (has) { tokens.push(cur); cur = ""; has = false; } continue; }
    if (ch === "|" || ch === ";" || ch === ">") {
      if (has) { tokens.push(cur); cur = ""; has = false; }
      if (ch === ">" && line[i + 1] === ">") { tokens.push(">>"); i++; }
      else tokens.push(ch);
      continue;
    }
    if (ch === "&" && line[i + 1] === "&") {
      if (has) { tokens.push(cur); cur = ""; has = false; }
      tokens.push("&&"); i++; continue;
    }
    cur += ch; has = true;
  }
  if (has) tokens.push(cur);
  return tokens;
}

function bashRunSingle(fsState, argv, stdin) {
  if (!argv.length) return { out: "", err: "", code: 0 };
  const expanded = argv.map(a => a.replace(/\$([A-Za-z_]\w*)/g, (_, k) => fsState.vars[k] ?? ""));
  const [cmd, ...args] = expanded;
  if (/^[A-Za-z_]\w*=/.test(cmd) && !args.length) {
    const eq = cmd.indexOf("=");
    fsState.vars[cmd.slice(0, eq)] = cmd.slice(eq + 1);
    return { out: "", err: "", code: 0 };
  }
  const res = p => bashResolve(fsState.cwd, p);
  const parentDir = p => p.slice(0, p.lastIndexOf("/")) || "/";
  const isDir = p => fsState.dirs.has(p);
  const isFile = p => fsState.files.has(p);
  const listDir = dir => {
    const prefix = dir === "/" ? "/" : dir + "/";
    const names = new Set();
    for (const d of fsState.dirs) if (d !== dir && d.startsWith(prefix)) names.add(d.slice(prefix.length).split("/")[0]);
    for (const f of fsState.files.keys()) if (f.startsWith(prefix)) names.add(f.slice(prefix.length).split("/")[0]);
    return [...names].sort();
  };
  const readInput = paths => {
    if (!paths.length) return { text: stdin };
    let text = "";
    for (const p of paths) {
      const full = res(p);
      if (!isFile(full)) return { err: cmd + ": " + p + ": No existe el archivo" };
      text += fsState.files.get(full);
    }
    return { text };
  };

  switch (cmd) {
    case "pwd": return { out: fsState.cwd + "\n", err: "", code: 0 };
    case "cd": {
      const target = res(args[0] || "~");
      if (!isDir(target)) return { out: "", err: "cd: " + (args[0] || "") + ": No existe el directorio", code: 1 };
      fsState.cwd = target;
      return { out: "", err: "", code: 0 };
    }
    case "ls": {
      const flags = args.filter(a => a.startsWith("-")).join("");
      const targetArg = args.find(a => !a.startsWith("-"));
      const target = res(targetArg || ".");
      if (isFile(target)) return { out: (targetArg || target.split("/").pop()) + "\n", err: "", code: 0 };
      if (!isDir(target)) return { out: "", err: "ls: no se puede acceder a '" + targetArg + "'", code: 2 };
      const names = listDir(target).filter(n => flags.includes("a") || !n.startsWith("."));
      if (flags.includes("l")) {
        const lines = names.map(n => {
          const full = bashResolve(target, n);
          return (isDir(full) ? "drwxr-xr-x 0 " : "-rw-r--r-- " + fsState.files.get(full).length + " ") + n;
        });
        return { out: lines.join("\n") + (lines.length ? "\n" : ""), err: "", code: 0 };
      }
      return { out: names.join("  ") + (names.length ? "\n" : ""), err: "", code: 0 };
    }
    case "mkdir": {
      const pFlag = args.includes("-p");
      for (const a of args.filter(x => !x.startsWith("-"))) {
        const full = res(a);
        if (pFlag) {
          const parts = full.split("/").filter(Boolean);
          let cur = "";
          for (const part of parts) { cur += "/" + part; fsState.dirs.add(cur); }
        } else {
          if (!isDir(parentDir(full))) return { out: "", err: "mkdir: no se puede crear '" + a + "': falta carpeta padre (usa -p)", code: 1 };
          fsState.dirs.add(full);
        }
      }
      return { out: "", err: "", code: 0 };
    }
    case "touch": {
      for (const a of args.filter(x => !x.startsWith("-"))) {
        const full = res(a);
        if (!isDir(parentDir(full))) return { out: "", err: "touch: no existe la carpeta padre de " + a, code: 1 };
        if (!isFile(full)) fsState.files.set(full, "");
      }
      return { out: "", err: "", code: 0 };
    }
    case "echo": {
      const noNl = args[0] === "-n";
      const parts = noNl ? args.slice(1) : args;
      return { out: parts.join(" ") + (noNl ? "" : "\n"), err: "", code: 0 };
    }
    case "cat": {
      const r = readInput(args.filter(a => !a.startsWith("-")));
      if (r.err) return { out: "", err: r.err, code: 1 };
      return { out: r.text, err: "", code: 0 };
    }
    case "cp":
    case "mv": {
      const paths = args.filter(a => !a.startsWith("-"));
      if (paths.length < 2) return { out: "", err: cmd + ": faltan origen y destino", code: 1 };
      const src = res(paths[0]);
      let dst = res(paths[1]);
      if (!isFile(src)) return { out: "", err: cmd + ": no existe el archivo " + paths[0], code: 1 };
      if (isDir(dst)) dst = bashResolve(dst, src.split("/").pop());
      if (!isDir(parentDir(dst))) return { out: "", err: cmd + ": no existe el destino " + paths[1], code: 1 };
      fsState.files.set(dst, fsState.files.get(src));
      if (cmd === "mv") fsState.files.delete(src);
      return { out: "", err: "", code: 0 };
    }
    case "rm": {
      const rec = args.some(a => a.startsWith("-") && a.includes("r"));
      const force = args.some(a => a.startsWith("-") && a.includes("f"));
      for (const a of args.filter(x => !x.startsWith("-"))) {
        const full = res(a);
        if (isFile(full)) { fsState.files.delete(full); continue; }
        if (isDir(full)) {
          if (!rec) return { out: "", err: "rm: '" + a + "' es un directorio (usa -r)", code: 1 };
          const pref = full + "/";
          for (const f of [...fsState.files.keys()]) if (f.startsWith(pref)) fsState.files.delete(f);
          for (const d of [...fsState.dirs]) if (d === full || d.startsWith(pref)) fsState.dirs.delete(d);
          continue;
        }
        if (!force) return { out: "", err: "rm: no existe '" + a + "'", code: 1 };
      }
      return { out: "", err: "", code: 0 };
    }
    case "head":
    case "tail": {
      let n = 10;
      const filesArgs = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === "-n" && args[i + 1]) { n = Number(args[++i]) || 10; }
        else if (/^-\d+$/.test(args[i])) n = Number(args[i].slice(1));
        else if (!args[i].startsWith("-")) filesArgs.push(args[i]);
      }
      const r = readInput(filesArgs);
      if (r.err) return { out: "", err: r.err, code: 1 };
      const lines = r.text.replace(/\n$/, "").split("\n").filter((_, idx, arr) => !(arr.length === 1 && arr[0] === ""));
      const sliced = cmd === "head" ? lines.slice(0, n) : lines.slice(-n);
      return { out: sliced.join("\n") + (sliced.length ? "\n" : ""), err: "", code: 0 };
    }
    case "wc": {
      const flags = args.filter(a => a.startsWith("-")).join("");
      const filesArgs = args.filter(a => !a.startsWith("-"));
      const r = readInput(filesArgs);
      if (r.err) return { out: "", err: r.err, code: 1 };
      const l = (r.text.match(/\n/g) || []).length;
      const w = r.text.trim() ? r.text.trim().split(/\s+/).length : 0;
      const c = r.text.length;
      if (flags.includes("l")) return { out: String(l) + "\n", err: "", code: 0 };
      if (flags.includes("w")) return { out: String(w) + "\n", err: "", code: 0 };
      if (flags.includes("c")) return { out: String(c) + "\n", err: "", code: 0 };
      return { out: `${l} ${w} ${c}\n`, err: "", code: 0 };
    }
    case "grep": {
      const flags = args.filter(a => a.startsWith("-")).join("");
      const pos = args.filter(a => !a.startsWith("-"));
      if (!pos.length) return { out: "", err: "grep: falta el patrón de búsqueda", code: 2 };
      const pattern = new RegExp(pos[0], flags.includes("i") ? "i" : "");
      const r = readInput(pos.slice(1));
      if (r.err) return { out: "", err: r.err, code: 2 };
      const lines = r.text.replace(/\n$/, "").split("\n");
      const matched = [];
      lines.forEach((line, i) => {
        const hit = pattern.test(line);
        if (flags.includes("v") ? !hit : hit) matched.push(flags.includes("n") ? (i + 1) + ":" + line : line);
      });
      if (flags.includes("c")) return { out: matched.length + "\n", err: "", code: matched.length ? 0 : 1 };
      return { out: matched.join("\n") + (matched.length ? "\n" : ""), err: "", code: matched.length ? 0 : 1 };
    }
    case "sort": {
      const flags = args.filter(a => a.startsWith("-")).join("");
      const r = readInput(args.filter(a => !a.startsWith("-")));
      if (r.err) return { out: "", err: r.err, code: 1 };
      let lines = r.text.replace(/\n$/, "").split("\n").filter(Boolean);
      lines.sort((a, b) => (flags.includes("n") ? Number(a) - Number(b) : a.localeCompare(b)));
      if (flags.includes("r")) lines.reverse();
      if (flags.includes("u")) lines = [...new Set(lines)];
      return { out: lines.join("\n") + (lines.length ? "\n" : ""), err: "", code: 0 };
    }
    case "uniq": {
      const count = args.includes("-c");
      const r = readInput(args.filter(a => !a.startsWith("-")));
      if (r.err) return { out: "", err: r.err, code: 1 };
      const lines = r.text.replace(/\n$/, "").split("\n").filter(Boolean), out = [];
      for (const line of lines) {
        if (out.length && out[out.length - 1].line === line) out[out.length - 1].n++;
        else out.push({ line, n: 1 });
      }
      const text = out.map(x => (count ? x.n + " " + x.line : x.line)).join("\n");
      return { out: text + (text ? "\n" : ""), err: "", code: 0 };
    }
    case "cut": {
      let delim = "\t", field = 1;
      const filesArgs = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === "-d" && args[i + 1]) delim = args[++i];
        else if (args[i].startsWith("-d")) delim = args[i].slice(2);
        else if (args[i] === "-f" && args[i + 1]) field = Number(args[++i]) || 1;
        else if (args[i].startsWith("-f")) field = Number(args[i].slice(2)) || 1;
        else if (!args[i].startsWith("-")) filesArgs.push(args[i]);
      }
      const r = readInput(filesArgs);
      if (r.err) return { out: "", err: r.err, code: 1 };
      const lines = r.text.replace(/\n$/, "").split("\n").filter(Boolean).map(l => (l.split(delim)[field - 1] ?? ""));
      return { out: lines.join("\n") + (lines.length ? "\n" : ""), err: "", code: 0 };
    }
    case "find": {
      const start = res(args[0] && !args[0].startsWith("-") ? args[0] : ".");
      const nameIdx = args.indexOf("-name");
      const glob = nameIdx >= 0 && args[nameIdx + 1] ? new RegExp("^" + args[nameIdx + 1].replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$") : null;
      const pref = start === "/" ? "/" : start + "/";
      const found = [...fsState.files.keys()].filter(f => f.startsWith(pref) && (!glob || glob.test(f.split("/").pop()))).sort();
      return { out: found.join("\n") + (found.length ? "\n" : ""), err: "", code: 0 };
    }
    default:
      return { out: "", err: "bash: " + cmd + ": comando no encontrado", code: 127 };
  }
}

function runBashLine(fsState, line) {
  const tokens = bashTokenize(line);
  if (!tokens.length) return { out: "", err: "", code: 0 };
  // Divide por && y ;
  const segments = [];
  let cur = [], op = ";";
  for (const t of tokens) {
    if (t === "&&" || t === ";") { segments.push({ tokens: cur, op }); cur = []; op = t; }
    else cur.push(t);
  }
  if (cur.length) segments.push({ tokens: cur, op });

  let allOut = "", allErr = "", lastCode = 0;
  for (const seg of segments) {
    if (seg.op === "&&" && lastCode !== 0) continue;
    // Divide por tuberías |
    const stages = [[]];
    for (const t of seg.tokens) {
      if (t === "|") stages.push([]);
      else stages[stages.length - 1].push(t);
    }
    let pipeIn = "";
    for (let i = 0; i < stages.length; i++) {
      const st = stages[i];
      let redir = null, redirTarget = "";
      const argv = [];
      for (let j = 0; j < st.length; j++) {
        if ((st[j] === ">" || st[j] === ">>") && st[j + 1]) { redir = st[j]; redirTarget = st[++j]; }
        else argv.push(st[j]);
      }
      const res = bashRunSingle(fsState, argv, pipeIn);
      lastCode = res.code;
      if (res.err) allErr += (allErr ? "\n" : "") + res.err;
      if (redir && redirTarget) {
        const full = bashResolve(fsState.cwd, redirTarget);
        const parent = full.slice(0, full.lastIndexOf("/")) || "/";
        if (!fsState.dirs.has(parent)) { allErr += (allErr ? "\n" : "") + "bash: " + redirTarget + ": No existe el directorio"; lastCode = 1; }
        else fsState.files.set(full, redir === ">>" ? (fsState.files.get(full) || "") + res.out : res.out);
        pipeIn = "";
      } else {
        pipeIn = res.out;
      }
    }
    allOut += pipeIn;
  }
  return { out: allOut, err: allErr, code: lastCode };
}

function runBashScript(code, base = "proyecto") {
  const fsState = makeBashFs(base);
  const lines = String(code || "").replace(/\r/g, "").split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#"));
  const logs = [];
  let lastOut = "", allOut = "", error = "";
  for (const line of lines) {
    const r = runBashLine(fsState, line);
    if (r.out) {
      lastOut = r.out;
      allOut += r.out;
      for (const l of r.out.replace(/\n$/, "").split("\n")) logs.push({ level: "log", text: l, test: -1 });
    }
    if (r.err) {
      error = r.err;
      logs.push({ level: "error", text: r.err, test: -1 });
    }
  }
  return { fs: fsState, logs, lastOut: lastOut.trim(), allOut: allOut.trim(), error };
}

function runBashSnippet(code, onLog, base = "proyecto") {
  const res = runBashScript(code, base);
  for (const l of res.logs) if (onLog) onLog(l);
  return { logs: res.logs, error: res.error };
}

function executeBash(code, ex) {
  if (!String(code || "").trim()) return { status: "load-error", message: "Escribe al menos un comando de Bash.", rows: [], logs: [] };
  const run = runBashScript(code, ex.base || "proyecto");
  const api = {
    salida: run.allOut,
    ultima: run.lastOut,
    cwd: run.fs.cwd,
    existe: p => run.fs.files.has(bashResolve("/proyecto", p)) || run.fs.dirs.has(bashResolve("/proyecto", p)),
    leer: p => run.fs.files.get(bashResolve("/proyecto", p)) ?? null,
    archivos: () => [...run.fs.files.keys()].sort()
  };
  const rows = (ex.tests || []).map(t => {
    try {
      const actual = new Function("bash", t.run)(api);
      const ok = JSON.stringify(actual) === JSON.stringify(t.expected);
      return { ok, actual: JSON.stringify(actual) };
    } catch (e) {
      return { ok: false, error: String(e && e.message ? e.message : e) };
    }
  });
  return { status: "done", rows, logs: run.logs, mutated: false, message: "" };
}
