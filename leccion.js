"use strict";
/* Lección por pasos: explicación, ejemplo que se puede cambiar y ejecutar, y una
   pregunta. El contenido está en lecciones.js. Una lección terminada se guarda
   como "leccion:<tema>" junto a los temas marcados a mano; el paso por el que vas,
   solo en este dispositivo. */

const SNIPPET_TIMEOUT_MS = 4000;
const lessonKey = id => "leccion:" + id;
const lessonDone = id => !!state.topics[lessonKey(id)];
const lessonsDone = () => Object.keys(LESSONS).filter(lessonDone).length;
const lessonStep = id => (lessonDone(id) ? 0 : Math.min(state.lessonSteps[id] || 0, LESSONS[id].length - 1));

// ===== Ejecutar un ejemplo =====
// Corre en un Worker, como los ejercicios (ver workerMain en app.js), pero sin
// tests: el código se ejecuta tal cual y termina cuando no quedan temporizadores.
function snippetMain(sandboxTools, maxLines) {
  const send = self.postMessage.bind(self);
  const { show, describeError, hookConsole } = sandboxTools(send, maxLines);
  hookConsole();
  self.showResult = value => send({ type: "result", text: show(value) }); // para «Probar con» (probar.js)
  const { setTimeout: later, clearTimeout: cancel, setInterval: every, clearInterval: stop } = self;
  const pending = new Set();
  let ended = false;
  const fail = error => send({ type: "error", message: describeError(error) });
  // Con un poco de margen: una promesa resuelta puede crear otro temporizador, y el
  // aviso de una rechazada llega después.
  const check = () => { if (ended && !pending.size) later(() => { if (!pending.size) send({ type: "done" }); }, 30); };
  self.setTimeout = (fn, ms, ...args) => {
    const id = later(() => {
      pending.delete(id);
      try { fn(...args); } catch (error) { fail(error); }
      check();
    }, ms);
    pending.add(id);
    return id;
  };
  self.setInterval = (fn, ms, ...args) => {
    const id = every(() => { try { fn(...args); } catch (error) { fail(error); } }, ms);
    pending.add(id);
    return id;
  };
  self.clearTimeout = self.clearInterval = id => { pending.delete(id); cancel(id); stop(id); check(); };
  self.onunhandledrejection = event => { event.preventDefault(); fail(event.reason); };
  self.onmessage = async ({ data }) => {
    try {
      await new (async () => {}).constructor(data + "\n//# sourceURL=solucion.js")();
    } catch (error) { fail(error); }
    ended = true;
    send({ type: "ended" });
    check();
  };
}

let stopSnippet = () => {};
// onLog recibe cada línea de la consola en cuanto se imprime. Devuelve también
// { logs, error }. page: { html, frame, box } si el ejemplo usa una página. Con
// lang "ts", types son los errores de tipos: si hay alguno, no se ejecuta.
// Con "jsx" o "tsx" se dibuja el componente App; network es su API de práctica.
async function runSnippet(code, onLog, { page, lang, network, base, stdin = "", live = false } = {}) {
  stopSnippet();
  stopSnippet = () => {};
  if (lang === "sql") return runSqlSnippet(code, base);
  if (lang === "git") return runGitSnippet(code, base);
  if (lang === "java") return runJavaSnippet(code, onLog, stdin);
  if (lang === "python") return runPythonSnippet(code, onLog, stdin, { base, live });
  if (lang === "bash") return runBashSnippet(code, onLog, base, { stdin, live });
  if (isPage({ lang })) return runPageCode(code, page, { lang, html: page.html, wide: page.wide, tests: [] });
  if (page && lang) return runReactSnippet(code, onLog, page, { lang, network, fn: "App", tests: [], preview: "<App />" });
  if (page) return runPageSnippet(code, onLog, page);
  if (lang !== "ts") return runPlainSnippet(code, onLog, { lang });
  try { await loadTypeScript(); } catch (e) { return NO_TOOLS; }
  await new Promise(resolve => setTimeout(resolve, 30)); // que se vea el botón
  const { syntax, errors } = checkTypes(code, { lang });
  if (syntax.length || errors.length) return { logs: [], error: syntax.join("\n"), types: errors };
  const out = await runPlainSnippet(typesToJs(code), onLog);
  // La línea es la del JavaScript generado: no sirve.
  return { logs: out.logs, error: out.error.replace(/ \(línea \d+\)$/, ""), types: [] };
}
const NO_TOOLS = { logs: [], error: "No se pudo descargar lo necesario. La primera vez hace falta conexión." };
function runPlainSnippet(code, onLog, ex = {}) {
  return new Promise(resolve => {
    const out = { logs: [], error: "" };
    const url = URL.createObjectURL(new Blob([nodePrelude(ex) + "(" + snippetMain + ")(" + sandboxTools + "," + MAX_CONSOLE_LINES + ");"], { type: "text/javascript" }));
    let worker = null, ended = false;
    const finish = () => {
      clearTimeout(timer);
      if (worker) worker.terminate();
      URL.revokeObjectURL(url);
      resolve(out);
    };
    const timer = setTimeout(() => {
      out.error = "Se detuvo a los " + SNIPPET_TIMEOUT_MS / 1000 + " segundos: " + (ended ? "quedó un temporizador sin terminar." : "puede ser un bucle que no termina o una promesa que nunca se resuelve.");
      finish();
    }, SNIPPET_TIMEOUT_MS);
    stopSnippet = finish;
    try { worker = new Worker(url); } catch (error) {
      out.error = "Este navegador no permite ejecutar el ejemplo.";
      finish();
      return;
    }
    worker.onmessage = ({ data }) => {
      if (data.type === "console") { out.logs.push(data); onLog(data); }
      else if (data.type === "error") out.error = out.error || data.message;
      else if (data.type === "result") out.value = data.text;
      else if (data.type === "ended") ended = true;
      else if (data.type === "done") finish();
    };
    worker.postMessage(isNode(ex) ? compileNode(code) : code);
  });
}
async function runPageSnippet(code, onLog, { html, frame, box }) {
  const ex = { lang: "dom", html };
  try { await loadTools(ex); } catch (e) { return NO_TOOLS; }
  const { js, syntax } = compileJsx(code, { before: [tickTransformer] });
  if (syntax.length) return { logs: [], error: syntax.join("\n") };
  // La vista previa vuelve a ejecutar el código: esas primeras líneas ya se vieron.
  let repeated = 0;
  const out = await executeReact({ js, tests: [], preview: "" }, ex, { frame, box, log: log => (repeated > 0 ? repeated-- : onLog(log)) });
  repeated = out.logs.length;
  out.logs.forEach(onLog);
  return { logs: out.logs, error: out.message.replace(/ \(línea \d+\)$/, "") || (out.status === "timeout" ? "Se detuvo: puede ser un bucle que no termina." : "") };
}

// HTML o CSS: se dibuja y se avisa de lo que el navegador ignoraría.
async function runPageCode(code, { frame, box }, ex) {
  await executeReact(compilePage(code, ex), ex, { frame, box, log() {}, maxHeight: 600 });
  return { logs: [], error: "", notes: pageNotes(code, ex.lang) };
}
async function runReactSnippet(code, onLog, { frame, box }, ex) {
  try { await loadTools(ex); } catch (e) { return NO_TOOLS; }
  await new Promise(resolve => setTimeout(resolve, 30));
  const checked = isTyped(ex) ? checkTypes(code, ex) : null;
  if (checked && (checked.syntax.length || checked.errors.length)) return { logs: [], error: checked.syntax.join("\n"), types: checked.errors };
  const { syntax, compiled } = compileReact(code, ex);
  if (syntax.length) return { logs: [], error: syntax.join("\n") };
  const out = await executeReact(compiled, ex, { frame, box, log: onLog });
  out.logs.forEach(onLog);
  const error = { "load-error": out.message.replace(/ \(línea \d+\)$/, ""), missing: "Falta el componente App.", timeout: "Se detuvo: puede ser un bucle que no termina." }[out.status] || "";
  return { logs: out.logs, error, types: checked ? [] : undefined };
}

// ===== Dibujar =====
function node(tag, className, ...children) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...children);
  return element;
}
function actionButton(text, className, action) {
  const button = node("button", className, text);
  button.type = "button";
  button.addEventListener("click", action);
  return button;
}
// `código` dentro de un texto.
const withCode = text => text.split(/`([^`]+)`/).flatMap((part, i) => (i % 2 ? [node("code", "", part)] : withEmphasis(part)));
// **negrita** y *cursiva*. Un asterisco con espacios al lado es una multiplicación.
const withEmphasis = text => text.split(/(\*\*(?=\S)[^*]+(?<=\S)\*\*|(?<![\p{L}\d*])\*[\p{L}¿¡«][^*\n]{0,70}?\*(?![\p{L}\d*]))/u)
  .map((part, i) => (i % 2 ? (part.startsWith("**") ? node("strong", "", part.slice(2, -2)) : node("em", "", part.slice(1, -1))) : part));

function codeBlock(code, lang) {
  const pre = node("pre", "sample");
  // Con líneas largas se desplaza de lado: también tiene que poderse con el teclado.
  if (code.split("\n").some(line => line.length > 34)) pre.tabIndex = 0;
  highlightInto(pre, code, lang);
  return pre;
}

// Un ejemplo que se puede cambiar: el texto de arriba es transparente y deja ver
// los colores, como en el editor de los ejercicios.
function liveCode({ code, html, lang, network, wide, base, onChange, ide, stdin }) {
  if (isGit({ lang })) return liveTerminal({ code, base });
  const web = lang === "web"; // una página completa del cuaderno
  const visual = web || html !== undefined || lang === "html" || lang === "jsx" || lang === "tsx";
  const colors = node("pre");
  colors.setAttribute("aria-hidden", "true");
  const area = node("textarea");
  area.value = code;
  area.spellcheck = false;
  for (const name of ["autocapitalize", "autocomplete", "autocorrect"]) area.setAttribute(name, "off");
  area.setAttribute("aria-label", "Ejemplo: puedes cambiarlo");
  const gutter = ide ? node("div", "live-gutter") : null;
  if (gutter) gutter.setAttribute("aria-hidden", "true");
  let shownLines = [];
  const reset = actionButton("Restablecer", "quiet-btn", () => { area.value = code; paint(); });
  const codeWrap = node("div", ide ? "live-code has-lines" : "live-code", ...(gutter ? [gutter] : []), colors, area);
  const paint = () => {
    highlightInto(colors, area.value + "\n", web ? "html" : lang);
    if (gutter) {
      const src = area.value.split("\n");
      while (gutter.childElementCount > src.length) gutter.lastElementChild.remove();
      while (gutter.childElementCount < src.length) gutter.append(document.createElement("div"));
      src.forEach((line, i) => { if (line !== shownLines[i] || i >= shownLines.length) gutter.children[i].textContent = line; });
      shownLines = src;
      codeWrap.style.setProperty("--gutter", Math.max(2, String(src.length).length) + 2.5 + "ch");
    }
    reset.hidden = !!onChange || area.value === code;
  };
  area.addEventListener("input", () => { paint(); if (onChange) onChange(area.value); });
  area.addEventListener("focus", () => { if (touch.matches) document.body.classList.add("is-typing"); });
  area.addEventListener("blur", () => document.body.classList.remove("is-typing"));
  area.codeLayer = colors;
  attachSuggest(area, () => ({ lang: web ? webLang(area) : lang === "node" ? undefined : lang, node: lang === "node", html, base, page: visual, network: network || lang === "node" }));
  paint();

  const lines = node("div", "live-lines");
  lines.setAttribute("aria-live", "polite");
  const frame = node("div");
  const box = node("div", "preview", frame);
  box.hidden = lines.hidden = true;
  const clearOut = ide ? actionButton("Limpiar", "quiet-btn", () => {
    stopSnippet();
    stopWebPage();
    lines.replaceChildren();
    lines.hidden = true;
    frame.replaceChildren();
    box.hidden = true;
    clearOut.hidden = true;
  }) : null;
  if (clearOut) clearOut.hidden = true;
  const print = (level, text, extra) => {
    lines.hidden = false;
    if (clearOut) clearOut.hidden = false;
    lines.append(extra || node("div", "console-line " + level, text));
    if (extra && level !== "image") extra.scrollIntoView({ block: "nearest" });
  };
  const runLabel = ide ? node("span", "", "Ejecutar") : null;
  const run = actionButton(ide ? "" : "Ejecutar", "btn", async () => {
    run.disabled = true;
    lines.replaceChildren();
    lines.hidden = true;
    if (clearOut) clearOut.hidden = true;
    const setText = t => { if (runLabel) runLabel.textContent = t; else run.textContent = t; };
    if ((lang || visual) && !web && !isPage({ lang }) && !isNode({ lang }) && !isSql({ lang })) setText(isJava({ lang }) ? "Compilando…" : "Preparando…"); // la primera vez descarga el compilador
    if (lang === "python") startPython().ready.then(() => { if (run.disabled) setText("En marcha…"); }, () => {});
    const { logs, error, types, notes = [], nodes = [] } = await (web ? runWebPage(area.value, log => print(log.level, log.text), { frame, box }) : runSnippet(area.value, log => print(log.level, log.text, log.node), { live: true, lang, network, base, stdin: stdin ? stdin() : "", page: visual ? { html, frame, box, wide } : null }));
    setText("Ejecutar");
    if (error || (types && types.length)) box.hidden = true;
    if (nodes.length) { lines.hidden = false; lines.append(...nodes); }
    for (const note of notes) print("error", note);
    if (error) print("error", error);
    else if (types && types.length) {
      print("note", types.length === 1 ? "TypeScript encontró un error:" : "TypeScript encontró " + types.length + " errores:");
      for (const text of types) print("error", text);
    } else if (!logs.length && !visual && !nodes.length) print("info", types ? "Sin errores de tipos. No imprimió nada." : "Terminó sin imprimir nada.");
    else if (types && !visual) lines.prepend(node("div", "console-line note", "Sin errores de tipos."));
    if (clearOut && (!lines.hidden || !box.hidden)) clearOut.hidden = false;
    run.disabled = false;
    (box.hidden ? lines : box).scrollIntoView({ block: "nearest" });
  });
  if (ide) {
    run.innerHTML = icon("play");
    run.append(runLabel);
  }
  area.addEventListener("keydown", e => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run.click(); }
  });
  const block = node("div", ide ? "live is-ide" : "live");
  if (ide) {
    const dot = node("i", "note-ide-dot");
    if (ide.paper) dot.dataset.paper = ide.paper;
    const head = node("div", "note-ide-head", node("span", "note-ide-file", dot, ide.file || "codigo"), ...(ide.tools || []));
    block.append(head);
  }
  if (isSql({ lang })) {
    startSql();
    const tables = baseTables(base);
    if (tables.length) block.append(node("details", "sql-tables", node("summary", "", "Tablas"), ...tables));
  }
  if (html !== undefined) block.append(node("h2", "", "HTML de la página"), codeBlock(html, "html"), node("h2", "", lang === "css" ? "CSS" : "JavaScript"));
  const keep = onChange ? null : keepButton({ html, lang, network, base }, () => area.value);
  const actions = node("div", "live-actions", run, reset, ...(clearOut ? [clearOut] : []), ...(keep ? [keep] : []));
  if (isJava({ lang })) startJava();
  if (isNode({ lang }) || isJava({ lang })) {
    const copy = actionButton("Copiar para Termux", "quiet-btn", async () => {
      let text = "Copiado: pégalo en Termux";
      try { await navigator.clipboard.writeText((isJava({ lang }) ? javaToTermux : toTermux)(area.value)); } catch (e) { text = "No se pudo copiar"; }
      copy.textContent = text;
      setTimeout(() => { copy.textContent = "Copiar para Termux"; }, 2500);
    });
    run.after(copy);
  }
  block.append(codeWrap, ...(ide && ide.extra ? [ide.extra] : []), actions, box, lines);
  return block;
}

// En una página completa, qué se está escribiendo: dentro de <style>, CSS; de <script>, JavaScript.
function webLang(area) {
  const before = area.value.slice(0, area.selectionStart), open = /<(style|script)\b[^>]*>(?![^]*<\/\1)/i.exec(before);
  return !open ? "html" : open[1].toLowerCase() === "style" ? "css" : undefined;
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
// onAnswer recibe si la primera respuesta fue correcta. once: hay un solo intento y
// después se muestra la correcta. silent: no se dice nada (prueba de nivel).
function quizBlock(quiz, onRight, { onAnswer = () => {}, once, silent } = {}) {
  const box = node("section", "quiz", node("h2", "", ...withCode(quiz.q)));
  let sample = null;
  if (quiz.html) box.append(codeBlock(quiz.html, "html"));
  if (quiz.code) box.append(sample = codeBlock(quiz.code, quiz.lang));
  const list = node("ul", "options");
  let answered = false, showRight;
  for (const [text, reason] of shuffle([[quiz.ok, null], ...quiz.no])) {
    const button = actionButton("", "option", () => {
      const right = reason === null, first = !answered;
      answered = true;
      if (silent) { if (first) onAnswer(right); return; }
      button.classList.add(right ? "is-right" : "is-wrong");
      feedback(right ? "right" : "wrong");
      if (right) throwConfetti(button, "small");
      button.disabled = true;
      explain(right ? "Correcto. " : "No. ", right ? quiz.why : reason);
      if (right || once) for (const other of list.querySelectorAll("button")) other.disabled = true;
      if (!right && once) showRight();
      if (right || once) fillSample();
      if (first) onAnswer(right);
      if (right) onRight();
    });
    const explain = (label, why) => {
      const note = node("p", "option-note", node("strong", "", label), ...withCode(why));
      note.setAttribute("role", "status");
      button.after(note);
    };
    if (reason === null) showRight = () => {
      button.classList.add("is-right");
      explain("Era esta. ", quiz.why);
    };
    button.append(...withCode(text));
    list.append(node("li", "", button));
  }
  const fillSample = () => { if (sample) highlightInto(sample, quiz.code.replace("____", () => quiz.ok.replace(/^`|`$/g, "")), quiz.lang); };
  box.append(list);
  return box;
}

// Dónde está el tema en los libros de LIBROS (ruta.js), con la página del papel y la del PDF.
function readingList(id) {
  const books = Object.entries(LECTURAS[id] || {});
  if (!books.length) return [];
  return [node("section", "reading", node("h2", "", "Para leer más"), ...books.flatMap(([book, places]) => {
    const { title, author, pdf } = LIBROS[book];
    return [
      node("p", "", node("cite", "", title), node("small", "", author)),
      node("ul", "", ...places.map(([page, name]) => node("li", "", node("span", "", name), node("small", "", "pág. " + page + (pdf ? " (PDF " + (page + pdf) + ")" : " del PDF")))))
    ];
  }))];
}

function renderLesson(id, step = lessonStep(id)) {
  stopSnippet();
  closePreview();
  const topic = TOPICS.find(t => t.id === id), steps = LESSONS[id];
  if (topic.lang === "python") startPython(); // tarda un poco en arrancar: que esté listo al tocar Ejecutar
  const move = to => {
    const side = Math.sign(to - step);
    state.lessonSteps[id] = Math.min(to, steps.length - 1);
    if (to === steps.length && !lessonDone(id)) {
      delete state.lessonSteps[id];
      state.topics[lessonKey(id)] = true;
      if (!(topic.exercises || []).length) state.topics[id] = true;
      saveState();
      checkAchievements();
      setTimeout(() => throwConfetti($("lessonTitle")), 150);
      feedback("win");
    } else writeState();
    renderLesson(id, to);
    window.scrollTo(0, 0);
    slideIn($("lessonBody"), side);
    slideIn($("lessonTitle"), side);
    $("lessonTitle").focus({ preventScroll: true });
  };
  $("lessonTopic").textContent = topic.title;
  $("lessonSteps").replaceChildren(...steps.map((_, i) => node("i", i < step ? "is-done" : i === step ? "is-now" : "")));
  $("lessonSteps").setAttribute("aria-label", step < steps.length ? "Paso " + (step + 1) + " de " + steps.length : "Lección terminada");
  const title = $("lessonTitle");
  if (step >= steps.length) {
    title.textContent = "Lección terminada";
    const next = byLevel(topic.exercises || []).find(x => !state.solved[x]);
    const following = TOPICS.slice(TOPICS.indexOf(topic) + 1).find(t => LESSONS[t.id] && !lessonDone(t.id));
    const links = [
      next && linkButton("Practicar: " + EXERCISE_BY_ID.get(next).title, "#ejercicio/" + next),
      following && linkButton("Siguiente lección: " + following.title, "#leccion/" + following.id)
    ].filter(Boolean);
    if (links.length) links[0].classList.add("btn-main");
    else links.push(linkButton(lessonOrigin === "ruta" ? "Volver a la ruta" : "Volver al curso", "#" + lessonOrigin));
    $("lessonBody").replaceChildren(node("p", "", topic.lesson), codeBlock(topic.code, topic.lang), node("div", "lesson-links", ...links),
      node("section", "", node("h2", "", "Repasar un paso"), node("ol", "step-list", ...steps.map((s, i) => node("li", "", actionButton(s.title, "", () => move(i)))))), ...readingList(id));
    return;
  }
  const { title: name, text, code, html, lang, network, wide, base, fixed, out, quiz } = steps[step];
  title.textContent = name;
  const parts = text.map(p => node("p", "", ...withCode(p)));
  if (code && fixed) {
    parts.push(codeBlock(code, lang));
    if (out) parts.push(node("div", "live-lines", ...out.map(line => node("div", "console-line", line))));
  } else if (code) parts.push(liveCode({ code, html, lang, network, wide, base }));
  let answered = lessonDone(id);
  const status = node("p", "lesson-status");
  status.setAttribute("role", "status");
  const question = quizBlock(quiz, () => { answered = true; status.textContent = ""; }, { onAnswer: right => recordAnswer(questionKey(id, quiz), right) });
  const buttons = node("div", "lesson-actions");
  if (step) buttons.append(actionButton("Anterior", "btn", () => move(step - 1)));
  buttons.append(actionButton(step === steps.length - 1 ? "Terminar" : "Siguiente", "btn btn-main", () => {
    if (answered) { move(step + 1); return; }
    status.textContent = "Responde la pregunta para seguir. Puedes intentarlo las veces que quieras.";
    question.scrollIntoView({ block: "center", behavior: "smooth" });
  }));
  const aiHelp = typeof lessonAiHelper === "function" ? lessonAiHelper({ topic, stepIndex: step, step: steps[step] }) : null;
  $("lessonBody").replaceChildren(...parts, ...(aiHelp ? [aiHelp] : []), question, status, buttons);
}
