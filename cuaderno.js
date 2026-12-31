"use strict";
/* Cuaderno libre: notas con código propio, para probar lo que quieras sin enunciado ni
   tests. Usa los mismos ejemplos ejecutables de las lecciones (leccion.js) y la
   terminal de Git (terminal.js). Se guardan en state.notes y van en la copia de
   seguridad y en la nube, como una fila más de la tabla de ejercicios (nube.js). */

const NOTE_ID = /^cuaderno-[a-z0-9]{6,40}$/;
const NOTE_KINDS = {
  js: { name: "JavaScript", file: "codigo.js", icon: "braces", paper: "hoja", code: "const nombre = \"mundo\";\nconsole.log(`Hola, ${nombre}`);\n" },
  ts: { name: "TypeScript", file: "codigo.ts", icon: "shapes", paper: "cielo", lang: "ts", code: "type Persona = { nombre: string; edad: number };\n\nconst ana: Persona = { nombre: \"Ana\", edad: 30 };\nconsole.log(ana.nombre);\n" },
  web: { name: "Página web", file: "index.html", icon: "app-window", paper: "coral", lang: "html", code: "<h1>Hola</h1>\n<button>Contar</button>\n\n<style>\n  body { font-family: sans-serif; padding: 16px; }\n</style>\n\n<script>\n  const boton = document.querySelector(\"button\");\n  let veces = 0;\n  boton.addEventListener(\"click\", () => {\n    boton.textContent = ++veces;\n  });\n</script>\n" },
  react: { name: "React", file: "App.jsx", icon: "atom", paper: "agua", lang: "jsx", code: "import { useState } from \"react\";\n\nfunction App() {\n  const [n, setN] = useState(0);\n  return (\n    <button onClick={() => setN(n + 1)}>\n      Tocaste {n} veces\n    </button>\n  );\n}\n" },
  tsx: { name: "React TS", file: "App.tsx", icon: "code-xml", paper: "cielo", lang: "tsx", code: "import { useState } from \"react\";\n\ntype Paso = { texto: string; hecho: boolean };\n\nfunction App() {\n  const [n, setN] = useState<number>(0);\n  const meta: Paso = { texto: \"Clicks\", hecho: n > 0 };\n  return (\n    <button onClick={() => setN(n + 1)}>\n      {meta.texto}: {n}\n    </button>\n  );\n}\n" },
  node: { name: "Node.js", file: "app.mjs", icon: "terminal", paper: "menta", lang: "node", code: "import { readFile, writeFile } from \"node:fs/promises\";\n\nawait writeFile(\"nota.txt\", \"Hola\");\nconsole.log(await readFile(\"nota.txt\", \"utf8\"));\n" },
  java: { name: "Java", file: "Main.java", icon: "coffee", paper: "lila", lang: "java", code: "String nombre = \"mundo\";\nSystem.out.println(\"Hola, \" + nombre);\n" },
  python: { name: "Python", file: "main.py", icon: "zap", paper: "hoja", lang: "python", code: "numeros = [1, 2, 3, 4, 5]\ncuadrados = [n ** 2 for n in numeros if n % 2 == 0]\nprint(\"Pares al cuadrado:\", cuadrados)\n" },
  bash: { name: "Bash / Linux", file: "script.sh", icon: "square-terminal", paper: "menta", lang: "bash", base: "proyecto", code: "ls -l\ngrep ERROR logs/app.log | wc -l\n" },
  sql: { name: "SQL libre", file: "consulta.sql", icon: "database", paper: "rosa", lang: "sql", base: "libre", code: "CREATE TABLE tareas (\n  id INTEGER PRIMARY KEY,\n  titulo TEXT NOT NULL,\n  hecha INTEGER DEFAULT 0\n);\n\nINSERT INTO tareas (titulo, hecha) VALUES\n  ('Practicar SQL', 1),\n  ('Crear mis tablas', 0);\n\nSELECT id, titulo,\n  CASE hecha WHEN 1 THEN 'Sí' ELSE 'No' END AS hecha\nFROM tareas;\n" },
  tienda: { name: "SQL, tienda", file: "tienda.sql", icon: "database", paper: "rosa", lang: "sql", base: "tienda", code: "SELECT nombre, precio\nFROM productos\nORDER BY precio DESC;\n" },
  deposito: { name: "SQL, depósito", file: "deposito.sql", icon: "warehouse", paper: "rosa", lang: "sql", base: "deposito", code: "SELECT producto, SUM(cajas) AS cajas\nFROM pallets\nGROUP BY producto;\n" },
  git: { name: "Git", file: "terminal", icon: "git-branch", paper: "mandarina", lang: "git", base: "equipo", code: "" }
};
const NOTE_HELP = {
  js: "Motor JavaScript (ES2023) aislado con consola, async/await y temporizadores.",
  ts: "Compilador oficial de TypeScript 5 con comprobación estricta de tipos y ejecución real.",
  react: "Se compila JSX y se dibuja el componente App en vivo.",
  tsx: "Comprueba tipos de React + TypeScript y dibuja el componente App en vivo.",
  node: "Entorno Node.js con fs, path, http, streams, crypto, url, util, assert, os y require().",
  java: "Compilador javac (OpenJDK) integrado: escribe un programa completo o líneas sueltas.",
  python: "Motor Python 3 (MicroPython WASM) offline con print(), input(), listas, diccionarios y clases.",
  bash: "Terminal Linux / Bash offline con ls, grep, sort, uniq, cut, wc, tuberías (|) y redirecciones (>).",
  sql: "Motor SQLite completo: crea tus propias tablas, inserta datos y ejecuta cualquier consulta.",
  tienda: "Motor SQLite con la base de la tienda. Cada ejecución parte con sus datos iniciales.",
  deposito: "Motor SQLite con la base del depósito. Cada ejecución parte con sus datos iniciales.",
  web: "HTML, <style> y <script> en un solo archivo con vista previa y consola en vivo.",
  git: "Motor Git completo con historial visual, ramas, commits, merge y editor de archivos."
};

const cleanNote = v => (v && typeof v === "object" && typeof v.name === "string" && typeof v.code === "string" && Object.hasOwn(NOTE_KINDS, v.kind) && Number.isFinite(v.at)
  ? { name: v.name.slice(0, 80), kind: v.kind, code: v.code, at: v.at } : null);
// Una borrada queda anotada como "", para que se borre también en los otros dispositivos.
const noteRow = note => (note === "" ? "" : JSON.stringify([note.name, note.kind, note.at, note.code]));
function noteFromRow(text) {
  if (text === "") return "";
  try {
    const [name, kind, at, code] = JSON.parse(text);
    return cleanNote({ name, kind, at, code });
  } catch (e) { return null; }
}
const liveNotes = () => Object.entries(state.notes).filter(([, note]) => note).sort((a, b) => b[1].at - a[1].at);

function createNote(kind, { name = "", code = NOTE_KINDS[kind].code } = {}) {
  const id = "cuaderno-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8).padEnd(6, "0");
  state.notes[id] = { name, kind, code, at: Date.now() };
  saveState();
  return id;
}
function changeNote(id, changes) {
  if (!state.notes[id]) return;
  Object.assign(state.notes[id], changes, { at: Date.now() });
  saveState();
}
function removeNote(id) {
  const note = state.notes[id];
  state.notes[id] = "";
  saveState();
  location.hash = "cuaderno";
  showToast("Nota borrada.", "Deshacer", () => {
    state.notes[id] = { ...note, at: Date.now() };
    saveState();
    if (currentView === "cuaderno") renderNotebook();
  });
}
// Una nota nueva que quedó como estaba no se guarda.
function dropEmptyNote(id) {
  const note = state.notes[id];
  if (!note || note.name || note.code !== NOTE_KINDS[note.kind].code) return;
  if (cloud.userId) state.notes[id] = ""; else delete state.notes[id]; // quizá ya se subió
  saveState();
}

// ===== Lista =====
const noteTitle = note => note.name || note.code.split("\n").map(l => l.replace(/^\s*(?:\/\/|--|#|<!--)\s*/, "").trim()).find(Boolean) || "Sin nombre";
function renderNotebook() {
  const notes = liveNotes();
  const list = node("ul", "exercise-list", ...notes.map(([id, note]) => {
    const link = node("a", "", node("span", "name", noteTitle(note), node("small", "", NOTE_KINDS[note.kind].name + ", " + dayFormat.format(new Date(note.at)))));
    link.href = "#cuaderno/" + id;
    return node("li", "", link);
  }));
  const kinds = node("div", "note-kinds", ...Object.entries(NOTE_KINDS).map(([kind, { name, icon: mark, paper }]) => {
    const button = actionButton(name, "", () => { location.hash = "cuaderno/" + createNote(kind); });
    button.insertAdjacentHTML("afterbegin", icon(mark));
    button.dataset.paper = paper;
    return button;
  }));
  $("notebook").replaceChildren(
    node("header", "head", node("h1", "", "Cuaderno")),
    node("p", "muted", "Ejecuta cualquier código dentro de la app, sin enunciado ni tests. Todos los motores corren en tu dispositivo."), kinds,
    ...(notes.length ? [node("section", "", node("h2", "", "Tus notas"), list)] : [node("p", "muted", "Todavía no hay notas. Elige un lenguaje arriba para empezar.")]));
}

// ===== Una nota =====
function renderNote(id) {
  const note = state.notes[id], { lang, base, name, file, paper } = NOTE_KINDS[note.kind];
  const back = node("a", "quiet-btn");
  back.href = "#cuaderno";
  back.innerHTML = icon("chevron-left") + "Cuaderno";
  const title = node("input", "note-title");
  Object.assign(title, { value: note.name, placeholder: "Ponle un nombre", maxLength: 80, enterKeyHint: "done" });
  title.setAttribute("aria-label", "Nombre de la nota");
  title.addEventListener("input", () => changeNote(id, { name: title.value.trim() }));
  title.addEventListener("keydown", e => { if (e.key === "Enter") title.blur(); });
  const save = code => changeNote(id, { code });
  let body, area = null, copyText = () => state.notes[id].code;
  const copy = actionButton("Copiar", "quiet-btn", async () => {
    let text = "Copiado";
    try { await navigator.clipboard.writeText(copyText()); } catch (e) { text = "No se pudo copiar"; }
    copy.textContent = text;
    setTimeout(() => { copy.textContent = "Copiar"; }, 2000);
  });
  const order = lang !== "git" && formatterFor(lang) ? actionButton("Ordenar", "quiet-btn", () => orderArea(area, lang, code => { area.value = code; area.dispatchEvent(new Event("input")); }, order)) : null;
  if (lang === "git") {
    const terminal = createTerminal({ base }, { commands: commandLines(note.code), onChange: save });
    body = node("div", "live", terminal.box);
  } else {
    let stdinField = null, stdinBox = null;
    if (lang === "java" || lang === "python") {
      stdinField = node("textarea", "stdin-input");
      Object.assign(stdinField, { rows: 2, spellcheck: false, placeholder: lang === "python" ? "Líneas para input()…" : "Líneas para Scanner(System.in)…" });
      stdinField.setAttribute("aria-label", lang === "python" ? "Entrada estándar para Python" : "Entrada estándar para Java");
      stdinBox = node("details", "stdin-box", node("summary", "", lang === "python" ? "Entrada (input)" : "Entrada (System.in)"), stdinField);
    }
    body = liveCode({
      code: note.code,
      lang: note.kind === "web" ? "web" : lang,
      base,
      onChange: save,
      stdin: stdinField ? () => stdinField.value : undefined,
      ide: { file, paper, tools: [...(order ? [order] : []), copy], extra: stdinBox }
    });
    area = body.querySelector(".live-code textarea");
    area.setAttribute("aria-label", "Código de la nota");
    if (order) {
      order.setAttribute("aria-label", "Ordenar código");
      area.addEventListener("keydown", e => { if (isOrderKey(e)) { e.preventDefault(); order.click(); } });
    }
    body.append(symbolDock(area, note.kind === "web" ? "html" : SYMBOLS[lang] ? lang : "js", () => { area.blur(); body.querySelector(".live-actions .btn").click(); }));
  }
  const badge = node("span", "note-lang-chip", name);
  if (paper) badge.dataset.paper = paper;
  $("notebook").replaceChildren(
    node("div", "practice-bar", back, badge), node("h1", "note-heading", title),
    ...(NOTE_HELP[note.kind] ? [node("p", "muted note-help", NOTE_HELP[note.kind])] : []), body,
    node("div", "note-tools", ...(lang === "git" ? [copy] : []), actionButton("Borrar nota", "quiet-btn", () => removeNote(id))));
}
// La barra de símbolos, para un editor que no es el de los ejercicios.
function symbolDock(area, kind, onRun) {
  const bar = node("div", "symbol-bar"), run = actionButton("", "dock-run is-send", onRun);
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Símbolos de código");
  run.setAttribute("aria-label", "Ejecutar");
  run.innerHTML = icon("play");
  run.addEventListener("mousedown", e => e.preventDefault());
  fillSymbols(bar, kind, area);
  return node("div", "dock", bar, run);
}

// ===== Página web completa =====
// Corre en un marco aislado, con su propia consola. page: { frame, box }.
let stopWebPage = () => {};
function runWebPage(code, onLog, { frame, box }) {
  stopWebPage();
  const key = Math.random().toString(36).slice(2), iframe = document.createElement("iframe");
  iframe.setAttribute("sandbox", "allow-scripts allow-forms allow-modals");
  iframe.title = "Tu página";
  iframe.className = "web-page";
  const hear = ({ data, source }) => {
    if (source !== iframe.contentWindow || !data || data.key !== key) return;
    if (data.type === "console") onLog(data);
    else if (data.type === "error") onLog({ level: "error", text: data.message });
  };
  window.addEventListener("message", hear);
  stopWebPage = () => { window.removeEventListener("message", hear); iframe.remove(); stopWebPage = () => {}; };
  function hook(tools, key, max) {
    const send = data => parent.postMessage({ ...data, key }, "*"), { hookConsole, describeError } = tools(send, max);
    hookConsole();
    addEventListener("error", e => { if (e.message) send({ type: "error", message: e.error ? describeError(e.error).replace(/ \(línea \d+\)$/, "") : e.message }); });
    addEventListener("unhandledrejection", e => send({ type: "error", message: describeError(e.reason) }));
    document.currentScript.remove();
  }
  iframe.srcdoc = "<!doctype html><html lang=\"es\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\"><script>(" + (hook + ")(" + sandboxTools + "," + JSON.stringify(key) + "," + MAX_CONSOLE_LINES + ")").replace(/<\/script/gi, "<\\/script") + "</" + "script>" + code;
  box.hidden = false;
  frame.replaceChildren(iframe);
  // Deja que la página termine de cargar, para mostrar primero lo que imprime.
  return new Promise(resolve => { iframe.onload = () => setTimeout(() => resolve({ logs: [], error: "" }), 60); });
}

// ===== De una lección al cuaderno =====
// Con qué se puede seguir un ejemplo, o null si necesita algo que aquí no está.
function noteFromExample({ code, html, lang, network, base }) {
  if (network) return null;
  if (lang === "css") return { kind: "web", code: html + "\n\n<style>\n" + code + "\n</style>\n" };
  if (lang === "html") return { kind: "web", code: code + "\n" };
  if (html !== undefined) return { kind: "web", code: html + "\n\n<script type=\"module\">\n" + code + "\n</" + "script>\n" };
  const kind = !lang ? "js" : lang === "jsx" ? "react" : lang === "sql" ? (base || "sql") : lang;
  return Object.hasOwn(NOTE_KINDS, kind) && kind !== "git" ? { kind, code: code + "\n" } : null;
}
function keepButton(example, currentCode) {
  if (!noteFromExample(example)) return null;
  return actionButton("Al cuaderno", "quiet-btn", () => {
    const { kind, code } = noteFromExample({ ...example, code: currentCode() });
    const id = createNote(kind, { code, name: currentView === "leccion" ? $("lessonTitle").textContent : "" });
    showToast("Guardado en el cuaderno.", "Abrir", () => { location.hash = "cuaderno/" + id; });
  });
}
