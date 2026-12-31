"use strict";
/* Motor de Python 3 (MicroPython WASM) dentro de la app.
   Ejecuta cualquier código Python en un Worker aislado, con entrada estándar (input),
   consola y verificación automática de ejercicios sin conexión. */

const isPython = ex => ex.lang === "python";
const PYTHON_TIMEOUT_MS = 6000;

const PYTHON_ERROR_HINTS = [
  [/SyntaxError:\s*(.+)/i, "Error de sintaxis en Python: revisa dos puntos (:), paréntesis o comillas ($1)."],
  [/IndentationError:\s*(.+)/i, "Error de sangría: en Python los bloques se alinean con espacios consistentes ($1)."],
  [/NameError:\s*name '([^']+)' is not defined/i, "No existe la variable o función «$1»: revísala o defínela antes."],
  [/ZeroDivisionError/i, "No se puede dividir entre cero."],
  [/IndexError/i, "Intentaste leer una posición fuera de los límites de la lista o texto."],
  [/KeyError:\s*(.+)/i, "La clave $1 no existe en el diccionario (puedes usar .get() para evitar este error)."],
  [/TypeError:\s*(.+)/i, "Tipos incompatibles: $1."],
  [/ValueError:\s*(.+)/i, "Valor no válido: $1."],
  [/AttributeError:\s*(.+)/i, "Ese objeto no tiene ese método o atributo: $1."],
  [/only slices with step=1/i, "En este motor Python ligero los slices solo admiten paso 1; para invertir usa ''.join(reversed(texto)) o list(reversed(lista))."]
];

function explainPythonError(raw) {
  const text = String(raw || "").trim();
  if (!text) return "";
  for (const [pattern, friendly] of PYTHON_ERROR_HINTS) {
    const m = pattern.exec(text);
    if (m) return m[0].replace(pattern, friendly);
  }
  return text;
}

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
      if (data.ready) resolve();
      else if (data.broken) broken();
      else {
        const wait = engine.waiting.get(data.id);
        engine.waiting.delete(data.id);
        if (wait) wait.resolve(data);
      }
    };
  });
  engine.ready.catch(() => {});
  return pyEngine = engine;
}

async function askPython(payload) {
  const engine = startPython();
  await engine.ready;
  const id = ++engine.next;
  let timer;
  return new Promise((resolve, reject) => {
    engine.waiting.set(id, { resolve, reject });
    timer = setTimeout(() => engine.stop("timeout"), PYTHON_TIMEOUT_MS);
    engine.worker.postMessage({ id, ...payload });
  }).finally(() => clearTimeout(timer));
}

async function runPythonSnippet(code, onLog, stdin = "") {
  try {
    const res = await askPython({ code, stdin });
    const logs = res.logs || [];
    for (const l of logs) if (onLog) onLog(l);
    if (res.status === "load-error") return { logs, error: explainPythonError(res.message) };
    return { logs, error: res.error ? explainPythonError(res.error) : "" };
  } catch (e) {
    if (e && e.message === "timeout") return { logs: [], error: "Tu código de Python tardó demasiado y lo detuve." };
    return NO_TOOLS;
  }
}

async function executePython(code, ex) {
  try {
    const res = await askPython({ code, stdin: ex.stdin || "", fn: ex.fn || "", tests: ex.tests || [] });
    if (res.status === "load-error") return { status: "load-error", message: explainPythonError(res.message), rows: [], logs: res.logs || [] };
    if (res.status === "missing") return { status: "missing", rows: [], logs: res.logs || [] };
    const rows = (res.rows || []).map(r => (r.error ? { ...r, error: explainPythonError(r.error) } : r));
    return { status: "done", rows, logs: res.logs || [], mutated: false, message: "" };
  } catch (e) {
    if (e && e.message === "timeout") return { status: "timeout", rows: [], logs: [], message: "", stuckTest: -1 };
    return { status: "no-tools", rows: [], logs: [], message: "" };
  }
}
