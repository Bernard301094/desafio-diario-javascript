/* Motor de Python 3 (MicroPython WASM) en un Worker aislado.
   Cada ejecución corre en un entorno limpio con soporte para print(), input() y tests. */
import { loadMicroPython } from "./vendor/python/micropython.mjs";

const MAX_LINES = 300;
let wasmUrl = new URL("./vendor/python/micropython.wasm", import.meta.url).href;

// Precarga para confirmar que el runtime WASM funciona en este navegador.
loadMicroPython({ url: wasmUrl, stdout() {}, stderr() {} })
  .then(() => self.postMessage({ ready: true }))
  .catch(() => self.postMessage({ broken: true }));

function makeHarness(stdinText) {
  return `import builtins, json as _json
_stdin_lines = ${_jsonSafe(String(stdinText || "").replace(/\r/g, "").split("\n"))}
_stdin_idx = 0
def _compila_input(prompt=""):
  global _stdin_idx
  if prompt:
    print(prompt, end="")
  if _stdin_idx < len(_stdin_lines):
    val = _stdin_lines[_stdin_idx]
    _stdin_idx += 1
    return val
  raise EOFError("No hay más líneas en la entrada")
builtins.input = _compila_input
`;
}
const _jsonSafe = v => JSON.stringify(v);

function cleanTraceback(raw) {
  const text = String(raw || "").trim();
  const lines = text.split("\n").map(l => l.trimEnd()).filter(Boolean);
  return lines.length ? lines.slice(-3).join("\n") : text;
}

function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a === "number" && typeof b === "number" && Number.isNaN(a) && Number.isNaN(b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every(k => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}

self.onmessage = async ({ data }) => {
  const { id, code, stdin = "", fn = "", tests = null } = data;
  const logs = [], errors = [];
  let shown = 0, currentTest = -1;
  try {
    const mp = await loadMicroPython({
      url: wasmUrl,
      stdout: line => {
        if (shown++ < MAX_LINES) logs.push({ level: "log", text: String(line), test: currentTest });
        else if (shown === MAX_LINES + 1) logs.push({ level: "warn", text: "…se mostraron las primeras " + MAX_LINES + " líneas.", test: currentTest });
      },
      stderr: line => {
        errors.push(String(line));
      }
    });
    mp.runPython(makeHarness(stdin));
    try {
      mp.runPython(String(code || ""));
    } catch (e) {
      self.postMessage({ id, status: "load-error", message: cleanTraceback(errors.join("\n") || e.message || e), logs });
      return;
    }
    if (!Array.isArray(tests) || !tests.length) {
      self.postMessage({ id, status: "done", logs, error: errors.length ? cleanTraceback(errors.join("\n")) : "" });
      return;
    }
    if (fn) {
      mp.runPython(`_compila_has_fn = callable(globals().get(${_jsonSafe(fn)}))`);
      const hasFn = !!mp.globals.get("_compila_has_fn");
      if (!hasFn) {
        self.postMessage({ id, status: "missing", logs });
        return;
      }
    }
    const rows = [];
    for (let i = 0; i < tests.length; i++) {
      currentTest = i;
      const t = tests[i];
      errors.length = 0;
      const beforeLogs = logs.length;
      try {
        if (t.run) {
          mp.runPython(`${t.run}\n`);
          const printed = logs.slice(beforeLogs).map(l => l.text).join("\n");
          const ok = printed.trim() === String(t.expected).trim();
          rows.push({ ok, actual: printed });
        } else {
          const argsJson = JSON.stringify(t.args || []);
          mp.runPython(`_compila_out = _json.dumps(${fn}(*_json.loads(${_jsonSafe(argsJson)})))`);
          const outJson = String(mp.globals.get("_compila_out"));
          const actualVal = JSON.parse(outJson);
          const ok = deepEqual(actualVal, t.expected);
          rows.push({ ok, actual: JSON.stringify(actualVal), value: actualVal });
        }
      } catch (e) {
        rows.push({ ok: false, error: cleanTraceback(errors.join("\n") || e.message || e) });
      }
    }
    self.postMessage({ id, status: "done", rows, logs });
  } catch (e) {
    self.postMessage({ id, status: "load-error", message: cleanTraceback(e && e.message ? e.message : e), logs });
  }
};
