"use strict";
/* Terminal Linux / Bash sin conexión. El intérprete es just-bash (vendor/bash/, lo prepara
   scripts/bash.mjs) sobre archivos en memoria: if, for, funciones, arrays, comodines, tuberías y
   unos 80 programas (grep, sed, awk, find, jq, tar…). Aquí están los archivos con los que empieza
   cada ejercicio, lo que al intérprete le falta, los errores explicados y los tests. */

const isBash = ex => ex.lang === "bash";
const BASH_CWD = "/proyecto", BASH_HOME = "/home/compila", BASH_TIMEOUT_MS = 8000;

const BASH_BASES = {
  proyecto: {
    "/proyecto/README.md": "# Compila Web\nProyecto de práctica en Linux.\n",
    "/proyecto/notas.txt": "revisar pruebas\nactualizar estilos\nsubir cambios\nrevisar pruebas\n",
    "/proyecto/src/app.js": "const puerto = 3000;\nconsole.log('Listo en', puerto);\n",
    "/proyecto/src/utils.js": "export const sumar = (a, b) => a + b;\nexport const restar = (a, b) => a - b;\n",
    "/proyecto/datos/ventas.csv": "producto,categoria,monto\ncafe,bebidas,12\npan,panaderia,5\nte,bebidas,8\ntorta,panaderia,20\njugo,bebidas,10\n",
    "/proyecto/logs/app.log": "INFO inicio del servidor\nWARN memoria al 70%\nERROR fallo al conectar\nINFO peticion GET /api\nERROR tiempo agotado\nINFO peticion POST /login\n"
  },
  limpio: { "/proyecto/hola.txt": "Hola desde Bash en Compila\n" },
  vacio: {}
};

// ===== Errores, explicados =====
// Lo que responde Linux se muestra tal cual, en inglés, porque así lo verás en tu terminal.
const BASH_ERRORS = [
  [/syntax error: .*Expected (FI|DONE|ESAC|THEN|DO), got (?:EOF)/, m => "Falta «" + m[1].toLowerCase() + "»: el bloque quedó sin cerrar."],
  [/syntax error: .*Expected (FI|DONE|ESAC|THEN|DO|RBRACE|RPAREN)/, m => "Aquí se esperaba «" + ({ RBRACE: "}", RPAREN: ")" }[m[1]] || m[1].toLowerCase()) + "»."],
  [/looking for matching `(.)'/, m => "Abriste " + m[1] + " y no lo cerraste."],
  [/syntax error near unexpected token `(.+?)'/, m => "«" + m[1] + "» no va en ese lugar. Revisa si falta un «;», un «then» o un «do» antes."],
  [/syntax error/, () => "Bash no entiende esta línea: revisa comillas, paréntesis y espacios."],
  [/missing `?\]'?/, () => "Falta un espacio antes del corchete que cierra: [ 1 -eq 1 ]."],
  [/unary operator expected/, () => "La variable está vacía y el corchete se quedó sin un valor. Ponla entre comillas: [ \"$x\" = algo ]."],
  [/integer expression expected/, () => "Para comparar con -eq, -gt o -lt los dos valores tienen que ser números enteros."],
  [/^(?:bash: )?(?:line \d+: )?(\S+): command not found/, m => /^\w+$/.test(m[1]) ? "No existe el comando «" + m[1] + "». Si querías guardar una variable, no lleva espacios: nombre=valor." : "No existe el comando «" + m[1] + "»."],
  [/^(?:bash: )?(\S+): unbound variable/, m => "La variable «" + m[1] + "» no tiene valor, y con set -u eso detiene el guion."],
  [/Permission denied/, () => "No tienes permiso. Si es un guion, dale permiso de ejecución con chmod +x."],
  [/rmdir: .*not empty/, () => "La carpeta tiene cosas dentro: rmdir solo borra carpetas vacías."],
  [/cannot remove '([^']+)': Is a directory/, () => "Es una carpeta: para borrarla con todo lo que tiene, rm -r."],
  [/omitting directory|-r not specified/, () => "Es una carpeta: para copiarla con todo lo que tiene, cp -r."],
  [/cannot create directory '([^']+)': File exists/, () => "Ya existe. Con mkdir -p no da error."],
  [/cannot create directory .*No such file/, () => "Falta la carpeta de arriba: créalas todas con mkdir -p."],
  [/No such file or directory/, () => "No existe ese archivo o esa carpeta. Mira dónde estás con pwd y qué hay con ls."],
  [/Is a directory/, () => "Es una carpeta, y aquí hace falta un archivo."],
  [/Not a directory/, () => "No es una carpeta."],
  [/ambiguous redirect/, () => "El nombre del archivo está vacío o tiene espacios: ponlo entre comillas."],
  [/division by 0/, () => "No se puede dividir entre cero."],
  [/invalid option|unrecognized option|unknown option/, () => "Esa opción no existe en este comando. Con --help ves las que tiene."],
  [/too many commands executed|maximum .*iterations|too many iterations|execution deadline|iteration limit/, () => "Lo detuve: puede ser un bucle que no termina. Revisa que algo cambie en cada vuelta."],
  [/maximum recursion depth/, () => "La función se llama a sí misma sin parar."],
  [/only meaningful in a|can only be used in a function/, () => "Eso solo sirve dentro de una función o de un bucle."]
];
const BASH_STOPPED = /syntax error|unexpected EOF while looking|too many commands executed|maximum .*iterations|too many iterations|execution deadline|iteration limit|maximum recursion depth/;
const cleanBashError = text => text.replace(/^bash: line \d+: /, "bash: ").replace(/Parse error at \d+:\d+: /, "").replace(/,? increase executionLimits\.\w+/, "");
function explainBashError(text, line) {
  const found = BASH_ERRORS.find(([pattern]) => pattern.test(text));
  return (line ? "Línea " + line + ": " : "") + cleanBashError(text) + (found ? "\n→ " + found[1](found[0].exec(text)) : "");
}

// ===== Lo que al intérprete le falta =====
// Programas que están en tu terminal y no tienen sentido aquí, con qué hacer en su lugar.
const BASH_OUTSIDE = {
  pkg: "instala programas en Termux", apt: "instala programas", sudo: "ejecuta como administrador", ssh: "entra en otra computadora", scp: "copia archivos a otra computadora", rsync: "sincroniza carpetas",
  curl: "descarga de internet", wget: "descarga de internet", ping: "prueba la conexión", ps: "muestra los programas abiertos", top: "muestra los programas abiertos", htop: "muestra los programas abiertos",
  kill: "cierra un programa", pkill: "cierra un programa", jobs: "muestra lo que corre de fondo", fg: "trae algo al frente", bg: "manda algo al fondo", systemctl: "maneja los servicios", crontab: "programa tareas",
  nano: "es un editor de textos", vim: "es un editor de textos", vi: "es un editor de textos", bc: "es una calculadora; aquí usa awk", git: "tiene su propia terminal en la app", node: "tiene su propio editor en la app", python3: "tiene su propio editor en la app"
};
const bashText = (stdout, stderr = "", exitCode = stderr ? 1 : 0) => ({ stdout, stderr, exitCode });

// ls, con las letras de los permisos y los mensajes de Linux.
async function bashLs(args, ctx) {
  const flags = new Set(), paths = [];
  for (const a of args) {
    if (a === "--help") return bashText("Uso: ls [opciones] [ruta]\n  -l  con permisos, tamaño y fecha\n  -a  también los ocultos\n  -h  tamaños fáciles de leer\n  -t  los más nuevos primero\n  -S  los más grandes primero\n  -r  al revés\n  -R  también lo de dentro\n  -d  la carpeta, no su contenido\n");
    if (/^-[^-]/.test(a)) for (const f of a.slice(1)) { if (!"laAhtSrRd1FpnogX".includes(f)) return bashText("", "ls: invalid option -- '" + f + "'\n", 2); flags.add(f); }
    else if (a === "--all") flags.add("a");
    else if (!a.startsWith("--")) paths.push(a);
  }
  const { fs, cwd } = ctx, out = [], errors = [], at = p => fs.resolvePath(cwd, p), links = flags.has("l") || flags.has("d") || flags.has("F");
  const info = async path => { try { return await (links ? fs.lstat(path) : fs.stat(path)); } catch (e) { try { return await fs.lstat(path); } catch (e2) { return null; } } };
  const size = n => (!flags.has("h") || n < 1024 ? String(n) : n < 1048576 ? (n / 1024).toFixed(1) + "K" : (n / 1048576).toFixed(1) + "M");
  const show = async entries => {
    const sign = { S: (a, b) => b.stat.size - a.stat.size, t: (a, b) => b.stat.mtime - a.stat.mtime };
    const order = flags.has("S") ? sign.S : flags.has("t") ? sign.t : null;
    entries.sort((a, b) => (order && order(a, b)) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    if (flags.has("r")) entries.reverse();
    const long = flags.has("l"), width = Math.max(0, ...entries.map(e => size(e.stat.size).length));
    for (const { name, path, stat } of entries) {
      const mark = (flags.has("F") || flags.has("p")) && stat.isDirectory ? "/" : flags.has("F") && stat.mode & 0o111 && stat.isFile ? "*" : "";
      if (!long) { out.push(name + mark); continue; }
      const letters = [..."rwxrwxrwx"].map((l, i) => (stat.mode & (1 << (8 - i)) ? l : "-")).join("");
      const date = stat.mtime.toLocaleString("en-US", { month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).replace(",", "").replace(/ 0(\d )/, "  $1");
      out.push((stat.isDirectory ? "d" : stat.isSymbolicLink ? "l" : "-") + (stat.isSymbolicLink ? "rwxrwxrwx" : letters) + " 1 compila compila " + size(stat.size).padStart(width) + " " + date + " " + name + mark + (stat.isSymbolicLink ? " -> " + await fs.readlink(path) : ""));
    }
  };
  const list = async (dir, title) => {
    const names = (await fs.readdir(dir)).filter(n => flags.has("a") || flags.has("A") || !n.startsWith(".")), entries = [];
    if (flags.has("a")) for (const name of [".", ".."]) entries.push({ name, path: fs.resolvePath(dir, name), stat: await fs.stat(fs.resolvePath(dir, name)) });
    for (const name of names) { const path = fs.resolvePath(dir, name), stat = await info(path); if (stat) entries.push({ name, path, stat }); }
    if (title) out.push((out.length ? "\n" : "") + title + ":");
    if (flags.has("l")) out.push("total " + entries.reduce((n, e) => n + (e.stat.isFile ? 4 * Math.ceil(e.stat.size / 4096) : 4), 0));
    await show(entries);
    if (flags.has("R")) for (const e of entries.filter(x => x.stat.isDirectory && !/^\.\.?$/.test(x.name)).sort((a, b) => (a.name < b.name ? -1 : 1))) await list(e.path, title.replace(/\/$/, "") + "/" + e.name);
  };
  const files = [], dirs = [];
  for (const p of paths.length ? paths : ["."]) {
    const stat = await info(at(p));
    if (!stat) errors.push("ls: cannot access '" + p + "': No such file or directory");
    else (stat.isDirectory && !flags.has("d") ? dirs : files).push({ name: p, path: at(p), stat });
  }
  await show(files);
  for (const d of dirs.sort((a, b) => (a.name < b.name ? -1 : 1) * (flags.has("r") ? -1 : 1))) await list(d.path, paths.length > 1 || flags.has("R") ? d.name : "");
  return bashText(out.length ? out.join("\n") + "\n" : "", errors.length ? errors.join("\n") + "\n" : "", errors.length ? 2 : 0);
}

// gzip y tar. Comprime el navegador; el formato de tar son bloques de 512 bytes.
const squeeze = async (bytes, open) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(open ? new DecompressionStream("gzip") : new CompressionStream("gzip"))).arrayBuffer());
const bytesToText = bytes => { let text = ""; for (const b of bytes) text += String.fromCharCode(b); return text; };
const bashGzip = (name, open, toScreen) => async (args, ctx) => {
  const flags = args.filter(a => /^-/.test(a)).join(""), unzip = open || flags.includes("d"), show = toScreen || flags.includes("c"), { fs, cwd } = ctx, out = [], errors = [];
  for (const p of args.filter(a => !a.startsWith("-"))) {
    const full = fs.resolvePath(cwd, p), target = unzip ? full.replace(/\.gz$/, "") : full + ".gz";
    if (!(await fs.exists(full))) { errors.push(name + ": " + p + ": No such file or directory"); continue; }
    if ((await fs.stat(full)).isDirectory) { errors.push(name + ": " + p + " is a directory -- ignored"); continue; }
    if (unzip && !/\.gz$/.test(full) && !show) { errors.push(name + ": " + p + ": unknown suffix -- ignored"); continue; }
    let bytes;
    try { bytes = await squeeze(await fs.readFileBuffer(full), unzip); } catch (e) { errors.push(name + ": " + p + ": not in gzip format"); continue; }
    if (show) { out.push(bytesToText(bytes)); continue; }
    await fs.writeFile(target, bytes);
    if (!flags.includes("k")) await fs.rm(full);
  }
  return { ...bashText(out.join(""), errors.map(l => l + "\n").join("")), stdoutKind: "bytes" };
};
async function bashTar(args, ctx) {
  const { fs, cwd } = ctx, flags = new Set(), paths = [];
  let file = "", dir = cwd, first = true;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (/^-[a-zA-Z]/.test(a) || (first && /^[cxtzvf]+$/.test(a))) for (const f of a.replace(/^-/, "")) { flags.add(f); if (f === "f") file = args[++i] || ""; else if (f === "C") dir = fs.resolvePath(cwd, args[++i] || "."); }
    else if (!a.startsWith("--")) paths.push(a);
    first = false;
  }
  if (!file) return bashText("", "tar: Refusing to read archive contents from terminal (missing -f option?)\n", 2);
  const full = fs.resolvePath(cwd, file), lines = [], text = new TextEncoder();
  if (flags.has("c")) {
    if (!paths.length) return bashText("", "tar: Cowardly refusing to create an empty archive\n", 2);
    const blocks = [], errors = [];
    const add = async (name, path) => {
      const stat = await fs.stat(path), body = stat.isDirectory ? new Uint8Array() : await fs.readFileBuffer(path), head = new Uint8Array(512), shown = stat.isDirectory ? name.replace(/\/?$/, "/") : name;
      const put = (value, at) => head.set(text.encode(value), at), octal = (n, size) => n.toString(8).padStart(size - 1, "0");
      put(shown.slice(0, 100), 0); put(octal(stat.mode & 0o777, 8), 100); put(octal(1000, 8), 108); put(octal(1000, 8), 116); put(octal(body.length, 12), 124); put(octal(Math.floor(stat.mtime / 1000), 12), 136); put("        ", 148); put(stat.isDirectory ? "5" : "0", 156); put("ustar", 257); put("00", 263); put("compila", 265); put("compila", 297);
      put(octal(head.reduce((n, b) => n + b, 0), 7) + "\0", 148);
      blocks.push(head, body, new Uint8Array((512 - body.length % 512) % 512));
      lines.push(shown);
      if (stat.isDirectory) for (const n of (await fs.readdir(path)).sort()) await add(shown + n, path + "/" + n);
    };
    for (const p of paths) { const path = fs.resolvePath(dir, p); if (await fs.exists(path)) await add(p.replace(/^\/+/, ""), path); else errors.push("tar: " + p + ": Cannot stat: No such file or directory\n"); }
    const all = new Uint8Array(await new Blob([...blocks, new Uint8Array(1024)]).arrayBuffer());
    await fs.writeFile(full, flags.has("z") || /\.t?gz$/.test(file) ? await squeeze(all, false) : all);
    return bashText(flags.has("v") ? lines.map(l => l + "\n").join("") : "", errors.join(""), errors.length ? 2 : 0);
  }
  if (!(await fs.exists(full))) return bashText("", "tar: " + file + ": Cannot open: No such file or directory\n", 2);
  let bytes = await fs.readFileBuffer(full);
  try { if (bytes[0] === 31 && bytes[1] === 139) bytes = await squeeze(bytes, true); } catch (e) { return bashText("", "tar: Error is not recoverable: exiting now\n", 2); }
  const read = (at, size) => new TextDecoder().decode(bytes.subarray(at, at + size)).replace(/\0.*$/s, "");
  for (let i = 0; i + 512 <= bytes.length && bytes[i];) {
    const name = read(i, 100), size = parseInt(read(i + 124, 12), 8) || 0, folder = bytes[i + 156] === 53;
    if (!paths.length || paths.some(p => name === p || name.startsWith(p.replace(/\/?$/, "/")))) {
      lines.push(name);
      if (flags.has("x")) {
        const path = fs.resolvePath(dir, name.replace(/\.\.\//g, ""));
        if (folder) await fs.mkdir(path, { recursive: true });
        else { await fs.mkdir(path.slice(0, path.lastIndexOf("/")) || "/", { recursive: true }); await fs.writeFile(path, bytes.slice(i + 512, i + 512 + size)); await fs.chmod(path, parseInt(read(i + 100, 8), 8) || 0o644); }
      }
    }
    i += 512 + Math.ceil(size / 512) * 512;
  }
  return bashText(flags.has("t") || flags.has("v") ? lines.map(l => l + "\n").join("") : "");
}

const bashExtra = {
  ls: bashLs, tar: bashTar, gzip: bashGzip("gzip", false), gunzip: bashGzip("gunzip", true), zcat: bashGzip("zcat", true, true),
  async realpath(args, ctx) {
    const lines = [], errors = [];
    for (const p of args.filter(a => !a.startsWith("-"))) {
      const full = ctx.fs.resolvePath(ctx.cwd, p), parent = full.slice(0, full.lastIndexOf("/")) || "/";
      if (await ctx.fs.exists(full)) lines.push(await ctx.fs.realpath(full)); else if (await ctx.fs.exists(parent)) lines.push(full); else errors.push("realpath: " + p + ": No such file or directory");
    }
    return bashText(lines.map(l => l + "\n").join(""), errors.map(l => l + "\n").join(""));
  },
  async uname(args) { return bashText((args.some(a => a.includes("a")) ? "Linux compila 6.1.0 aarch64 Android" : args.includes("-m") ? "aarch64" : "Linux") + "\n"); },
  async whoami() { return bashText("compila\n"); },
  async hostname() { return bashText("telefono\n"); },
  async id(args) { return bashText(args.includes("-u") ? "1000\n" : args.includes("-un") ? "compila\n" : "uid=1000(compila) gid=1000(compila) groups=1000(compila)\n"); },
  async less(args, ctx) { return ctx.exec("cat " + args.filter(a => !a.startsWith("-")).map(a => "'" + a.replace(/'/g, "'\\''") + "'").join(" "), { cwd: ctx.cwd, stdin: ctx.stdin }); },
  async man(args) { return bashText("", "man: no está en la app. Prueba «" + (args[0] || "ls") + " --help»\n"); }
};
for (const [name, what] of Object.entries(BASH_OUTSIDE)) bashExtra[name] = async () => bashText("", name + ": " + what + ". Existe en tu terminal, pero no dentro de la app\n", 127);

// Pequeñas diferencias con los programas de Linux.
const bashWrap = {
  // -n1 e -I{} también se escriben pegados.
  xargs: run => (args, ctx) => {
    const at = args.findIndex(a => !a.startsWith("-")), fixed = [];
    for (let i = 0, free = false; i < args.length; i++) {
      const glued = !free && /^-([nIPdL])(.+)$/.exec(args[i]);
      if (glued) fixed.push("-" + glued[1], glued[2]);
      else {
        fixed.push(args[i]);
        if (!free && /^-[nIPdL]$/.test(args[i]) && i + 1 < args.length) fixed.push(args[++i]);
        else if (!args[i].startsWith("-")) free = true;
      }
    }
    return run(at < 0 && !fixed.length ? args : fixed, ctx);
  },
  paste: run => (args, ctx) => run(args.some((a, i) => !a.startsWith("-") && !/^-s?d$/.test(args[i - 1] || "")) || args.includes("-") ? args : [...args, "-"], ctx),
  uniq: run => async (args, ctx) => {
    const out = await run(args, ctx);
    return args.some(a => /^-\w*c/.test(a)) ? { ...out, stdout: out.stdout.replace(/^ *(\d+) /gm, (_, n) => n.padStart(7) + " ") } : out;
  }
};

// ===== Una ejecución =====
let bashReady = null;
function loadBash() {
  if (!bashReady) bashReady = loadScript("vendor/bash/bash.js").catch(error => { bashReady = null; throw error; });
  return bashReady;
}

// El intérprete llama aquí (ver CAMBIOS en scripts/bash.mjs). Hay una ejecución a la vez.
let bashRun = null, bashTurn = Promise.resolve();
const BASH_ASK = "\u0001"; // empieza una línea con lo que se preguntó y se respondió
window.BASH_HOOKS = {
  read(read, exit, ctx, args, stdin, fd) {
    const at = args.findIndex(a => /^-[a-zA-Z]*p/.test(a)), prompt = at < 0 ? "" : /p(.+)$/.exec(args[at]) ? /p(.+)$/.exec(args[at])[1] : args[at + 1] || "";
    const secret = args.some(a => /^-[a-oq-zA-Z]*s/.test(a)), waiting = ctx.state.groupStdin;
    if (!bashRun || stdin || fd >= 0 || args.includes("-u")) return read(ctx, args, stdin, fd);
    const echo = (out, typed) => {
      if (!bashRun.echo) return out;
      const text = BASH_ASK + prompt + (secret ? "•".repeat(typed.length) : typed) + "\n";
      return ctx.substitutionDepth ? { ...out, stderr: out.stderr + text } : { ...out, stdout: text + out.stdout };
    };
    if (waiting !== undefined) {
      const typed = waiting.split("\n")[0], out = read(ctx, args, stdin, fd);
      return prompt && waiting ? echo(out, decodeBytes(typed)) : out;
    }
    if (!bashRun.ask) return read(ctx, args, stdin, fd);
    const answer = bashRun.answers[bashRun.used++];
    if (answer === undefined) { bashRun.wants = { prompt, secret }; return exit(ctx, ["0"]); }
    return answer === null ? read(ctx, args, stdin, fd) : echo(read(ctx, args, encodeBytes(answer + "\n"), fd), answer);
  },
  trap(ctx, args) {
    const names = args.filter(a => a !== "--"), traps = ctx.state.appTraps || (ctx.state.appTraps = {});
    if (!names.length || names[0] === "-p") return bashText(Object.entries(traps).map(([signal, action]) => "trap -- '" + action + "' " + signal + "\n").join(""));
    const [action, ...signals] = names.length === 1 ? ["-", names[0]] : names;
    for (const s of signals) { const signal = s === "0" ? "EXIT" : s.replace(/^SIG/, ""); if (action === "-") delete traps[signal]; else traps[signal] = action; }
    return bashText("");
  },
  async script(run, tree, parse, Exit, depth) {
    const main = bashRun && !depth, state = run.ctx.state;
    if (main) bashRun.state = state;
    let out, failed = null;
    try { out = await run.executeScript(tree); } catch (error) { if (!(error instanceof Exit)) throw error; failed = error; out = { stdout: error.stdout, stderr: error.stderr, exitCode: error.exitCode }; }
    const action = state.appTraps && state.appTraps.EXIT;
    if (action && !(bashRun && bashRun.wants)) {
      state.appTraps = {};
      let last;
      try { last = await run.executeScript(parse(action)); } catch (error) { if (!(error instanceof Exit)) throw error; last = { stdout: error.stdout, stderr: error.stderr }; }
      out = { ...out, stdout: out.stdout + last.stdout, stderr: out.stderr + last.stderr };
      if (failed) return { ...out, env: {} };
    }
    if (failed) throw failed;
    return out;
  },
  // El intérprete junta por un lado lo normal y por otro los errores. Para saber el orden se anota
  // lo que escribió cada orden; si lo de dentro no suma lo de fuera (una tubería, un $( )), vale lo de fuera.
  start() { return bashRun ? bashRun.steps.length : 0; },
  done(from, { stdout: out, stderr: err }, ctx) {
    if (!bashRun) return;
    const inner = bashRun.steps.slice(from);
    if (inner.length && joined(inner, "out") === out && joined(inner, "err") === err) return;
    bashRun.steps.splice(from, inner.length, ...(out || err ? [{ out, err, line: ctx.state.currentLine }] : []));
  }
};
// El intérprete guarda los textos como bytes.
const joined = (steps, side) => steps.reduce((all, s) => all + s[side], "");
const decodeBytes = text => { try { return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(text, c => c.charCodeAt(0))); } catch (e) { return text; } };
const encodeBytes = text => Array.from(new TextEncoder().encode(text), b => String.fromCharCode(b)).join("");

// Ejecuta un guion en una carpeta nueva. Devuelve lo que salió por cada lado, en orden (steps), y
// los archivos como quedaron. Con command, el código se guarda en script.sh y se ejecuta eso.
function runBash(code, options = {}) {
  const turn = bashTurn.then(() => runBashNow(code, options));
  bashTurn = turn.catch(() => {});
  return turn;
}
async function runBashNow(code, { base = "proyecto", files = {}, command = "", stdin, answers = null, echo = false, live = false }) {
  await loadBash();
  const start = { ...(BASH_BASES[base] || BASH_BASES.proyecto), [BASH_HOME + "/.bashrc"]: "# Se ejecuta al abrir la terminal\n", "/tmp/.keep": "" };
  for (const [name, text] of Object.entries(files)) start[name.startsWith("/") ? name : BASH_CWD + "/" + name] = text;
  if (command) start[BASH_CWD + "/script.sh"] = { content: code.endsWith("\n") ? code : code + "\n", mode: 0o755 };
  const shell = new JustBash({
    files: start, cwd: BASH_CWD,
    env: { HOME: BASH_HOME, USER: "compila", LANG: "es_ES.UTF-8", TZ: Intl.DateTimeFormat().resolvedOptions().timeZone, PATH: "/usr/local/bin:/usr/bin:/bin" },
    executionLimits: { maxExecutionTimeMs: BASH_TIMEOUT_MS, maxCommandCount: 50000, maxLoopIterations: 50000 },
    sleep: ms => new Promise(resolve => setTimeout(resolve, live ? Math.min(ms, 3000) : 0))
  });
  if (!(await shell.fs.exists(BASH_CWD))) await shell.fs.mkdir(BASH_CWD, { recursive: true });
  for (const [name, execute] of Object.entries(bashExtra)) shell.registerCommand({ name, execute });
  for (const [name, wrap] of Object.entries(bashWrap)) {
    const original = shell.commands.get(name);
    shell.commands.set(name, { ...original, execute: wrap(original.execute.bind(original)) });
  }
  const mine = bashRun = { ask: !!answers, answers: answers || [], used: 0, echo, wants: null, steps: [] };
  try {
    const all = await shell.exec(command || code, { rawScript: true, ...(stdin !== undefined && { stdin }) });
    // Lo que salió con exit, con trap o al detenerse, que no llegó a anotarse.
    const { steps } = mine;
    while (steps.length && !(all.stdout.startsWith(joined(steps, "out")) && all.stderr.startsWith(joined(steps, "err")))) steps.pop();
    const rest = { out: all.stdout.slice(joined(steps, "out").length), err: all.stderr.slice(joined(steps, "err").length), line: mine.state && mine.state.currentLine };
    if (rest.out || rest.err) steps.push(rest);
    const snapshot = new Map(), dirs = new Set(), modes = new Map();
    for (const path of shell.fs.getAllPaths()) {
      if (!/^\/(?:proyecto|home|tmp)(?:\/|$)/.test(path)) continue;
      const stat = await shell.fs.stat(path).catch(() => null);
      if (!stat) continue;
      modes.set(path, stat.mode & 0o777);
      if (stat.isDirectory) dirs.add(path); else snapshot.set(path, await shell.fs.readFile(path));
    }
    return { steps, out: all.stdout, err: all.stderr, code: all.exitCode, wants: mine.wants, files: snapshot, dirs, modes, cwd: mine.state ? mine.state.cwd : BASH_CWD };
  } finally {
    bashRun = null;
  }
}

// Las respuestas de la terminal, como líneas de la consola.
function bashLogs(steps, lines = true) {
  const logs = [];
  for (const { out, err, line } of steps) {
    for (const text of out ? out.replace(/\n$/, "").split("\n") : []) logs.push({ level: "log", text: text.replace(BASH_ASK, ""), test: -1 });
    for (const text of err ? err.replace(/\n$/, "").split("\n") : []) {
      const asked = text.startsWith(BASH_ASK);
      logs.push({ level: asked ? "log" : "error", text: asked ? text.slice(1) : explainBashError(text, lines && BASH_STOPPED.test(text) ? line : 0), test: -1 });
    }
  }
  return logs;
}
const NO_BASH = { logs: [], error: "No se pudo cargar el intérprete de Bash. Vuelve a intentarlo." };

// Un ejemplo o una nota. Con live, read pregunta en la consola: se ejecuta hasta que hace falta
// una respuesta, y con ella se vuelve a empezar; lo que ya se vio no se repite.
async function runBashSnippet(code, onLog = () => {}, base = "proyecto", { stdin = "", live = false, files, command = "" } = {}) {
  const answers = [];
  let logs = [], shown = 0, stopped = false, answerNow = null;
  stopSnippet = () => { stopped = true; if (answerNow) answerNow(undefined); };
  try {
    for (;;) {
      const run = await runBash(code, { base, files, command, echo: true, live: live && !answers.length, ...(stdin ? { stdin: stdin.endsWith("\n") ? stdin : stdin + "\n" } : live ? { answers } : {}) });
      if (stopped) return { logs, error: "", stopped: true };
      logs = bashLogs(run.steps);
      for (const log of logs.slice(shown)) onLog(log);
      shown = logs.length;
      if (!run.wants) return { logs, error: "" };
      const answer = await new Promise(resolve => { answerNow = resolve; onLog({ level: "ask", text: "", node: bashAsk(run.wants, resolve) }); });
      answerNow = null;
      if (stopped) return { logs, error: "", stopped: true };
      answers.push(answer);
    }
  } catch (error) {
    console.error(error);
    return NO_BASH;
  } finally {
    stopSnippet = () => {};
  }
}
function bashAsk({ prompt, secret }, answer) {
  const field = node("input"), send = node("button", "btn", "Enviar"), end = node("button", "text-btn", "No escribir más"), form = node("form", "python-ask", node("label", "", prompt || "El guion espera un dato:", field), send, end);
  Object.assign(field, { type: secret ? "password" : "text", autocomplete: "off", spellcheck: false, enterKeyHint: "send" });
  field.setAttribute("autocapitalize", "off");
  end.type = "button";
  end.title = "Como Ctrl+D en una terminal";
  const done = value => { form.remove(); answer(value); };
  end.addEventListener("click", () => done(null));
  form.addEventListener("submit", e => { e.preventDefault(); done(field.value); });
  setTimeout(() => field.focus({ preventScroll: false }), 30);
  return form;
}

// ===== Ejercicios =====
// Con qué se prueba un guion que recibe datos: la orden del primer test que la tenga.
const bashCommand = ex => { const test = (ex.tests || []).find(t => t.cmd && /script\.sh\s+[^;|<>&\s]/.test(t.cmd)); return test ? test.cmd.split(/\s*(?:;|2?>|\||&&)/)[0] : ""; };
/* Un test puede ser:
   run → JavaScript que mira cómo quedó todo: bash.leer("a.txt"), bash.existe, bash.salida, bash.ultima, bash.permisos…
   cmd → lo que imprime ese comando con tu código guardado en script.sh: "bash script.sh ana 3".
         stdin son las líneas que alguien escribe; files, archivos que solo están en ese test. */
async function executeBash(code, ex) {
  if (!String(code || "").trim()) return { status: "load-error", message: "Escribe al menos un comando de Bash.", rows: [], logs: [] };
  const typed = lines => (lines ? lines.map(l => l + "\n").join("") : ""), base = ex.base || "proyecto";
  let run;
  try { run = await runBash(code, { base, files: ex.files, stdin: typed(ex.stdin), echo: true }); } catch (error) { console.error(error); return { status: "no-tools", rows: [], logs: [], message: "" }; }
  const logs = bashLogs(run.steps), plain = run.out.replace(new RegExp(BASH_ASK + ".*\n", "g"), ""), broken = run.err.split("\n").find(l => /syntax error|unexpected EOF while looking/.test(l));
  if (broken) return { status: "load-error", message: explainBashError(broken), rows: [], logs: [] };
  const last = run.steps.findLast(s => s.out), at = p => { const parts = []; for (const part of (p.startsWith("~") ? BASH_HOME + p.slice(1) : p.startsWith("/") ? p : BASH_CWD + "/" + p).split("/")) if (part === "..") parts.pop(); else if (part && part !== ".") parts.push(part); return "/" + parts.join("/"); };
  const api = {
    salida: plain.trim(), ultima: last ? last.out.trim() : "", codigo: run.code, cwd: run.cwd, errores: run.err.trim(),
    existe: p => run.files.has(at(p)) || run.dirs.has(at(p)),
    esCarpeta: p => run.dirs.has(at(p)),
    leer: p => run.files.get(at(p)) ?? null,
    permisos: p => (run.modes.has(at(p)) ? run.modes.get(at(p)).toString(8) : null),
    archivos: () => [...run.files.keys()].filter(p => p.startsWith(BASH_CWD + "/")).sort()
  };
  const files = Object.fromEntries(api.archivos().map(p => [p.slice(BASH_CWD.length + 1), run.files.get(p)])), rows = [];
  for (const t of ex.tests || []) {
    try {
      if (t.cmd) {
        const r = await runBash(code, { base: t.base || base, files: { ...ex.files, ...t.files }, command: t.cmd, stdin: typed(t.stdin) }), got = r.out.trim(), want = String(t.expected).trim();
        const error = got !== want && !got && r.err ? explainBashError(r.err.trim().split("\n")[0]) : "";
        rows.push({ ok: got === want, actual: got || "nada", want, ...(error && { error }) });
      } else {
        const actual = new Function("bash", "salida", "archivos", t.run)(api, api.salida, files);
        rows.push({ ok: JSON.stringify(actual) === JSON.stringify(t.expected), actual: JSON.stringify(actual), ...(typeof t.expected === "string" && { want: t.expected, actual: String(actual ?? "nada") }) });
      }
    } catch (e) {
      rows.push({ ok: false, error: String(e && e.message ? e.message : e) });
    }
  }
  return { status: "done", rows, logs, mutated: false, message: "" };
}
