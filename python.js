"use strict";
/* Python 3.14 completo dentro de la app, sin conexión: el intérprete y las librerías vienen con
   ella (python-motor.js). Aquí se le pide que ejecute, se explican sus errores en español y se
   muestran los gráficos, las páginas de Django y los juegos de pygame.

   Un código puede tener varios archivos: cada uno empieza con "# archivo: nombre.py". Se ejecuta
   main.py o, si no hay, el último. base "django" agrega un proyecto ya creado. */

const isPython = ex => ex.lang === "python";
const PYTHON_TIMEOUT_MS = 12000; // sin dar señales; el tiempo de cargar librerías no cuenta
const PYTHON_LOAD_MS = 60000;

// ===== Errores, explicados =====
const PYTHON_ERRORS = [
  [/^IndentationError: expected an indented block after (.+) on line \d+/, "Falta la sangría: lo que va después de los dos puntos se escribe con espacios al principio."],
  [/^IndentationError: unexpected indent/, "Esta línea tiene espacios de más al principio."],
  [/^IndentationError: unindent does not match/, "La sangría no coincide con la de ningún bloque anterior."],
  [/^TabError/, "Hay tabulaciones mezcladas con espacios: usa solo espacios."],
  [/^SyntaxError: expected ':'/, "Faltan los dos puntos (:) al final de la línea."],
  [/^SyntaxError: '(.)' was never closed/, "Abriste «$1» y no lo cerraste."],
  [/^SyntaxError: unterminated (?:f-)?string literal/, "Falta la comilla que cierra el texto."],
  [/^SyntaxError: unterminated triple-quoted/, "Faltan las tres comillas que cierran el texto."],
  [/^SyntaxError: invalid syntax\. Maybe you meant '==' /, "Para comparar se usan dos iguales (==); uno solo guarda un valor."],
  [/^SyntaxError: invalid syntax\. Perhaps you forgot a comma/, "Parece que falta una coma."],
  [/^SyntaxError: unmatched '(.)'/, "Sobra un «$1»."],
  [/^SyntaxError: Missing parentheses in call to 'print'/, "print necesita paréntesis: print(...)."],
  [/^SyntaxError: '(return|break|continue)' (?:outside|not properly)/, "«$1» está en un lugar donde no puede ir: revisa la sangría."],
  [/^SyntaxError: positional argument follows keyword argument/, "Los argumentos con nombre van al final."],
  [/^SyntaxError: (.+)/, "Python no entiende esta línea ($1)."],
  [/^NameError: name '([^']+)' is not defined\. Did you mean: '([^']+)'/, "No existe «$1». ¿Quisiste escribir «$2»?"],
  [/^NameError: name '([^']+)' is not defined\. Did you forget to import '([^']+)'/, "No existe «$1». ¿Falta import $2 al principio?"],
  [/^NameError: name '([^']+)' is not defined/, "No existe «$1»: defínelo antes, o revisa cómo está escrito."],
  [/^UnboundLocalError: cannot access local variable '([^']+)'/, "«$1» se usa en la función antes de tener un valor."],
  [/^ZeroDivisionError/, "No se puede dividir entre cero."],
  [/^IndexError: pop from empty list/, "La lista está vacía: no hay nada que sacar."],
  [/^IndexError/, "Pediste una posición que no existe. La primera es la 0 y la última, len(lista) - 1."],
  [/^KeyError: (.+)/, "El diccionario no tiene la clave $1. Con .get() no falla."],
  [/^TypeError: can only concatenate str \(not "(\w+)"\) to str/, "No se puede sumar un texto con un $1: conviértelo con str() o usa una f-string."],
  [/^TypeError: unsupported operand type\(s\) for (\S+): '(\w+)' and '(\w+)'/, "No se puede usar $1 entre $2 y $3."],
  [/^TypeError: '(\w+)' object is not subscriptable/, "Un valor de tipo $1 no tiene posiciones ni claves: no lleva corchetes."],
  [/^TypeError: '(\w+)' object is not callable/, "Un valor de tipo $1 no es una función: no lleva paréntesis."],
  [/^TypeError: '(\w+)' object is not iterable/, "Un valor de tipo $1 no se puede recorrer."],
  [/^TypeError: '(\w+)' object does not support item assignment/, "Un valor de tipo $1 no se puede modificar por partes."],
  [/^TypeError: (\S+)\(\) missing \d+ required positional arguments?: (.+)/, "A $1() le faltan datos: $2."],
  [/^TypeError: (\S+)\(\) takes (\d+) positional arguments? but (\d+) (?:was|were) given/, "$1() recibe $2 y le pasaste $3. En un método, self cuenta como uno."],
  [/^TypeError: (\S+)\(\) got an unexpected keyword argument '(\w+)'/, "$1() no tiene ningún parámetro llamado «$2»."],
  [/^TypeError: '(.+)' not supported between instances of '(\w+)' and '(\w+)'/, "No se puede comparar ($1) un $2 con un $3."],
  [/^ValueError: invalid literal for int\(\) with base 10: (.+)/, "int() no puede convertir $1 en un número entero."],
  [/^ValueError: could not convert string to float: (.+)/, "float() no puede convertir $1 en un número."],
  [/^ValueError: list\.remove\(x\)/, "remove() no encontró ese valor en la lista."],
  [/^AttributeError: 'NoneType' object has no attribute '(\w+)'/, "Algo vale None y le pediste «$1». Suele ser una función sin return."],
  [/^AttributeError: '(\w+)' object has no attribute '(\w+)'(?:\. Did you mean: '(?:\.)?(\w+)')?/, (_, tipo, nombre, otro) => "Un «" + tipo + "» no tiene «" + nombre + "»." + (otro ? " ¿Quisiste escribir «" + otro + "»?" : "")],
  [/^AttributeError: module '([\w.]+)' has no attribute '(\w+)'/, "El módulo «$1» no tiene «$2»."],
  [/^ModuleNotFoundError: No module named '([^']+)'/, "No encuentro el módulo «$1». Vienen instalados la biblioteca estándar, matplotlib, numpy, pygame, pygal, requests y Django."],
  [/^ImportError: cannot import name '(\w+)' from '([\w.]+)'/, "El módulo «$2» no tiene «$1»."],
  [/^FileNotFoundError: .*: '([^']+)'/, "No existe el archivo «$1»."],
  [/^EOFError: input\(\)/, "El programa pidió un dato con input() y no quedan líneas en la entrada."],
  [/^RecursionError/, "La función se llama a sí misma sin parar: le falta un caso en que termine."],
  [/^AssertionError$/, "Un assert no se cumplió."]
];
// { tipo, mensaje, archivo, linea } → «Línea 3: …». El nombre del error queda: así se busca.
function explainPythonError(error, files) {
  if (!error) return "";
  const raw = error.tipo + (error.mensaje ? ": " + error.mensaje : "");
  const found = PYTHON_ERRORS.find(([pattern]) => pattern.test(raw));
  const text = found ? raw.match(found[0])[0].replace(found[0], found[1]) : error.mensaje;
  const file = files && files.find(f => f.name === error.archivo), line = error.linea && (file ? file.from + error.linea : 0);
  return (line ? "Línea " + line + ": " : "") + (text ? text + (found ? " (" + error.tipo + ")" : "") : error.tipo) + (found || !text ? "" : " (" + error.tipo + ")");
}

// Los archivos de un código, con la línea del editor en la que empieza cada uno.
function splitPythonFiles(code) {
  const files = [], lines = String(code || "").split("\n");
  let current = { name: "main.py", from: 0, lines: [] };
  const close = () => { if (current.lines.join("").trim() || current.named) files.push({ name: current.name, from: current.from, code: current.lines.join("\n") }); };
  lines.forEach((line, i) => {
    const [, name] = /^#\s*archivo:\s*([\w./-]+)\s*$/.exec(line) || [];
    if (!name || name.includes("..")) { current.lines.push(line); return; }
    close();
    current = { name, from: i + 1, lines: [], named: true };
  });
  close();
  return files.length ? files : [{ name: "main.py", from: 0, code: "" }];
}

// ===== El intérprete =====
let pyEngine = null;
function startPython() {
  if (pyEngine) return pyEngine;
  const engine = { worker: new Worker("python-motor.js", { type: "module" }), waiting: new Map(), next: 0 };
  engine.stop = reason => {
    engine.worker.terminate();
    if (pyEngine === engine) pyEngine = null;
    for (const { reject } of engine.waiting.values()) reject(new Error(reason));
    engine.waiting.clear();
  };
  engine.ready = new Promise((resolve, reject) => {
    const broken = () => { reject(new Error("no-tools")); engine.stop("no-tools"); };
    engine.worker.onerror = e => { e.preventDefault(); broken(); };
    engine.worker.onmessage = ({ data }) => {
      if (data.ready) return resolve();
      if (data.broken) return broken();
      const wait = engine.waiting.get(data.id);
      if (!wait) return;
      if (data.log) wait.onLog(data.log);
      else if (data.frame) wait.onFrame(data.frame);
      else if ("ask" in data) { wait.rest(0); wait.onAsk(data.ask); return; }
      if (!("result" in data)) return wait.rest(data.alive || undefined);
      engine.waiting.delete(data.id);
      wait.resolve(data.result);
    };
  });
  engine.ready.catch(() => {});
  return pyEngine = engine;
}
// ui: { onLog, onFrame, onAsk }. Se corta si pasa demasiado tiempo sin dar señales.
async function askPython(payload, ui = {}) {
  const engine = startPython();
  await engine.ready;
  const id = ++engine.next;
  let timer;
  return new Promise((resolve, reject) => {
    const rest = (ms = PYTHON_TIMEOUT_MS) => { clearTimeout(timer); if (ms) timer = setTimeout(() => engine.stop("timeout"), ms); };
    engine.waiting.set(id, { resolve, reject, rest, onLog: ui.onLog || (() => {}), onFrame: ui.onFrame || (() => {}), onAsk: ui.onAsk || (() => {}) });
    rest(PYTHON_LOAD_MS);
    engine.worker.postMessage({ id, ...payload });
  }).finally(() => clearTimeout(timer));
}
const pythonPayload = (code, extra = {}) => {
  const files = splitPythonFiles(code);
  return { files, payload: { files: { ...extra, ...Object.fromEntries(files.map(f => [f.name, f.code])) } } };
};

// Un ejemplo o una nota. Con live, input() pregunta en la consola y pygame se puede jugar.
async function runPythonSnippet(code, onLog, stdin = "", { base = "", live = false, extra } = {}) {
  const { files, payload } = pythonPayload(code, extra), logs = [];
  const show = log => { const full = pythonLog(log); logs.push(full); if (onLog) onLog(full); };
  let screen = null, stopped = false;
  stopSnippet = () => { if (!pyEngine || stopped) return; stopped = true; pyEngine.stop("stopped"); };
  try {
    const out = await askPython({ ...payload, stdin, base, live }, {
      onLog: show,
      onFrame: frame => {
        if (!screen) { screen = pythonScreen(); show({ level: "screen", text: "", node: screen.box }); }
        screen.paint(frame);
      },
      onAsk: prompt => show({ level: "ask", text: "", node: pythonAsk(prompt) })
    });
    if (screen) screen.end();
    for (let i = logs.length; i--;) if (logs[i].level === "ask") logs.splice(i, 1);
    if (out.status === "crash") return { logs, error: "Python se detuvo: " + out.message };
    return { logs, error: explainPythonError(out.error, files) };
  } catch (e) {
    if (screen) screen.end();
    const error = e && e.message;
    if (error === "stopped") return { logs, error: "" , stopped: true };
    if (error === "timeout") return { logs, error: "Se detuvo a los " + PYTHON_TIMEOUT_MS / 1000 + " segundos: puede ser un bucle que no termina." };
    return NO_TOOLS;
  } finally {
    stopSnippet = () => {};
  }
}

async function executePython(code, ex) {
  const { files, payload } = pythonPayload(code, ex.files), logs = [];
  try {
    const out = await askPython({ ...payload, fn: ex.fn || "", tests: ex.tests || [], base: ex.base || "" }, { onLog: log => logs.push(pythonLog(log)) });
    if (out.status === "crash") return { status: "load-error", message: "Python se detuvo: " + out.message, rows: [], logs };
    if (out.status !== "done") return { status: out.status, message: explainPythonError(out.error, files), rows: [], logs };
    const rows = out.rows.map(r => (r.error ? { ...r, error: explainPythonError(r.error, files) } : r));
    return { status: "done", rows, logs, mutated: rows.some(r => r.mutated), message: "" };
  } catch (e) {
    if (e && e.message === "timeout") return { status: "timeout", rows: [], logs, message: "", stuckTest: -1 };
    return { status: "no-tools", rows: [], logs, message: "" };
  }
}

// «Con nombre = 'leo'», «Si escriben 10»: qué tiene de distinto cada prueba de un programa.
function pythonTestName(test) {
  const values = Object.entries(test.datos || {}).map(([name, value]) => "`" + name + " = " + pythonValue(value) + "`"), typed = (test.stdin || []).map(t => "«" + t + "»");
  return [values.length && "Con " + values.join(", "), typed.length && (values.length ? "y si escriben " : "Si escriben ") + typed.join(", ")].filter(Boolean).join(" ") || "Al ejecutarlo";
}

// ===== Lo que no es texto =====
function pythonLog(log) {
  if (log.level === "image") {
    const img = node("img", "python-image");
    img.src = URL.createObjectURL(new Blob([log.bytes], { type: log.mime }));
    img.alt = log.text.replace(/^\[|\]$/g, "");
    return { level: log.level, text: log.text, test: log.test, node: img };
  }
  if (log.level === "page") {
    const frame = node("iframe", "python-page");
    frame.setAttribute("sandbox", "");
    frame.title = log.text.replace(/^\[|\]$/g, "");
    frame.srcdoc = log.html;
    return { level: log.level, text: log.text, test: log.test, node: node("figure", "python-figure", node("figcaption", "", frame.title), frame) };
  }
  return log;
}
// Una línea de la consola: un texto, o lo que traiga.
const logNode = log => log.node || node("div", "console-line " + log.level, log.text);

// La pregunta de input(), en la consola.
function pythonAsk(prompt) {
  const field = node("input"), send = node("button", "btn", "Enviar"), form = node("form", "python-ask", node("label", "", prompt || "El programa espera un dato:", field), send), engine = pyEngine;
  Object.assign(field, { type: "text", autocomplete: "off", spellcheck: false, enterKeyHint: "send" });
  field.setAttribute("autocapitalize", "off");
  form.addEventListener("submit", e => {
    e.preventDefault();
    form.remove(); // queda la línea que escribe el programa
    for (const wait of engine.waiting.values()) wait.rest();
    engine.worker.postMessage({ answer: field.value });
  });
  setTimeout(() => field.focus({ preventScroll: false }), 30);
  return form;
}

// La ventana de pygame, con teclas para el celular.
function pythonScreen() {
  const canvas = node("canvas"), engine = pyEngine, held = new Set();
  const tell = event => { if (pyEngine === engine) engine.worker.postMessage({ event }); };
  const key = (name, down) => {
    if (held.has(name) === down) return;
    held[down ? "add" : "delete"](name);
    tell({ tipo: down ? "KEYDOWN" : "KEYUP", tecla: name, letra: name === "K_SPACE" ? " " : name.length === 3 ? name[2] : "" });
  };
  const pads = [["←", "K_LEFT", "Izquierda"], ["→", "K_RIGHT", "Derecha"], ["↑", "K_UP", "Arriba"], ["↓", "K_DOWN", "Abajo"], ["Espacio", "K_SPACE", "Espacio"]].map(([text, name, label]) => {
    const button = node("button", "", text);
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.addEventListener("pointerdown", e => { e.preventDefault(); button.setPointerCapture(e.pointerId); key(name, true); });
    for (const type of ["pointerup", "pointercancel"]) button.addEventListener(type, () => key(name, false));
    return button;
  });
  const close = actionButton("Cerrar ventana", "quiet-btn", () => tell({ tipo: "QUIT", x: 0, y: 0 }));
  const box = node("div", "python-screen", canvas, node("div", "python-pad", ...pads), close);
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Ventana de pygame");
  const KEYS = { ArrowLeft: "K_LEFT", ArrowRight: "K_RIGHT", ArrowUp: "K_UP", ArrowDown: "K_DOWN", " ": "K_SPACE", Enter: "K_RETURN", Escape: "K_ESCAPE" };
  const typed = e => KEYS[e.key] || (/^[a-z0-9]$/i.test(e.key) ? "K_" + e.key.toLowerCase() : "");
  for (const type of ["keydown", "keyup"]) canvas.addEventListener(type, e => { const name = typed(e); if (name) { e.preventDefault(); key(name, type === "keydown"); } });
  const mouse = (e, tipo) => { const r = canvas.getBoundingClientRect(); tell({ tipo, x: Math.round((e.clientX - r.left) * canvas.width / r.width), y: Math.round((e.clientY - r.top) * canvas.height / r.height) }); };
  canvas.addEventListener("pointerdown", e => { canvas.focus({ preventScroll: true }); mouse(e, "MOUSEBUTTONDOWN"); });
  canvas.addEventListener("pointerup", e => mouse(e, "MOUSEBUTTONUP"));
  canvas.addEventListener("pointermove", e => mouse(e, "MOUSEMOTION"));
  return {
    box,
    paint({ width, height, pixels }) {
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      canvas.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(pixels), width, height), 0, 0);
    },
    end() { box.querySelector(".python-pad").remove(); close.remove(); }
  };
}

// ===== Sugerencias =====
const PYTHON_WORDS = "and as assert async await break case class continue def del elif else except False finally for from global if import in is lambda match None nonlocal not or pass raise return self True try while with yield".split(" ");
const PYTHON_BUILTINS = {
  print: "Muestra valores en la consola.", input: "Hace una pregunta y devuelve lo que se escribe, como texto.", len: "Cuántos elementos tiene.", range: "Una serie de números: range(desde, hasta, paso).",
  int: "Convierte en número entero.", float: "Convierte en número con decimales.", str: "Convierte en texto.", list: "Crea una lista.", dict: "Crea un diccionario.", set: "Crea un conjunto, sin repetidos.", tuple: "Crea una tupla.", bool: "True o False.",
  sorted: "Una copia ordenada.", reversed: "Recorre al revés.", sum: "La suma.", min: "El menor.", max: "El mayor.", abs: "Sin el signo.", round: "Redondea: round(numero, decimales).",
  enumerate: "Recorre con la posición de cada elemento.", zip: "Recorre varias listas a la vez.", map: "Aplica una función a cada elemento.", filter: "Deja pasar los que cumplen.", any: "True si alguno es verdadero.", all: "True si todos lo son.",
  open: "Abre un archivo: open(nombre, modo).", type: "De qué tipo es un valor.", isinstance: "Si un valor es de ese tipo.", super: "La clase de la que se hereda.", help: "La documentación de algo.", dir: "Los nombres que tiene un objeto.",
  ValueError: "El valor no sirve, aunque sea del tipo correcto.", TypeError: "El tipo no es el que se esperaba.", KeyError: "El diccionario no tiene esa clave.", IndexError: "La lista no tiene esa posición.", FileNotFoundError: "El archivo no existe.", ZeroDivisionError: "División entre cero.", Exception: "Cualquier error."
};
const PYTHON_CALLS = /^(?:print|input|len|range|int|float|str|list|dict|set|tuple|bool|sorted|reversed|sum|min|max|abs|round|enumerate|zip|map|filter|any|all|open|type|isinstance|super|help|dir)$/;
const insidePythonText = (code, pos) => { const here = splitPython(code).find(p => p.at < pos && p.at + p.text.length >= pos); return !!here && /^(?:string|comment)$/.test(here.type) && !(here.type === "string" && /^[fF]/.test(here.text) && /\{[^{}]*$/.test(code.slice(here.at, pos))); };
function askAboutPython(what, code, pos) {
  const engine = startPython(), id = ++engine.next;
  return engine.ready.then(() => new Promise((resolve, reject) => {
    engine.waiting.set(id, { resolve, reject, rest() {}, onLog() {}, onFrame() {}, onAsk() {} });
    engine.worker.postMessage({ id, [what]: true, code, pos });
  })).catch(() => null);
}
async function pythonContext(code, pos) {
  if (insidePythonText(code, pos)) return null;
  const [typed] = /[\p{L}_][\p{L}\p{N}_]*$/u.exec(code.slice(0, pos)) || [""], start = pos - typed.length, member = code[start - 1] === ".";
  if (!typed && !member) return null;
  if (!typed && /\d\.$/.test(code.slice(0, pos))) return null;
  const line = code.slice(code.lastIndexOf("\n", pos - 1) + 1, start);
  if (/^\s*(?:def|class)\s+$|^\s*for\s+$|\bas\s+$/.test(line)) return null; // un nombre nuevo
  const call = (label, kind) => (kind === "call" || (kind === "type" && !/^\s*(?:from|import|except|class)\b/.test(line)) ? label + (code[pos] === "(" || /^\s*(?:from|import|except)\b/.test(line) ? "" : "($)") : label);
  // Las del intérprete conocen el código y las librerías; mientras carga, las del propio texto.
  const known = await Promise.race([askAboutPython("complete", code, pos), new Promise(resolve => setTimeout(() => resolve(null), 1500))]);
  const options = new Map();
  if (known) for (const o of known) options.set(o.label, { label: o.label, kind: o.kind, insert: call(o.label, o.kind), doc: member ? "" : PYTHON_BUILTINS[o.label] || "" });
  else if (!member) {
    for (const w of code.slice(0, start).concat(code.slice(pos)).match(/[\p{L}_][\p{L}\p{N}_]{2,}/gu) || []) options.set(w, { label: w, kind: "variable", insert: w });
    for (const [w, doc] of Object.entries(PYTHON_BUILTINS)) { const kind = PYTHON_CALLS.test(w) ? "call" : "type"; options.set(w, { label: w, kind, insert: kind === "call" ? call(w, kind) : w, doc }); }
    for (const w of PYTHON_WORDS) options.set(w, { label: w, kind: "control", insert: w });
  }
  return options.size ? { typed, start, auto: member, options: [...options.values()] } : null;
}
const pythonSignature = (code, pos) => (insidePythonText(code, pos) ? null : askAboutPython("signature", code, pos));
