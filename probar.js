"use strict";
/* Ejecutar: corre tu código para que veas qué hace, sin evaluarlo. No cuenta como
   intento; de eso se ocupa «Enviar solución» (runTests, en app.js).
   En JavaScript y TypeScript se evalúa además lo que haya en «Probar con», que empieza con
   el primer ejemplo del ejercicio. En los que se ven, se dibuja la vista previa. */

const tries = new Map(); // lo que escribiste en «Probar con», por ejercicio

function defaultTry(ex) {
  if (isJava(ex)) return ex.try || "";
  // Un guion que recibe datos se ejecuta como en la terminal: bash script.sh Ana
  if (isBash(ex)) return bashCommand(ex);
  if (!ex.fn || hasPreview(ex) || !ex.tests.length) return "";
  const test = ex.tests[0];
  if (test.args) {
    // El ejemplo del enunciado es la misma llamada, mejor escrita.
    const call = callText({ ...ex, tests: [{ args: test.args }] }, 0), example = ex.example.split("\n")[0].replace(/\s*\/\/.*$/, "");
    return example.replace(/\s/g, "") === call.replace(/\s/g, "") ? example : call;
  }
  // Los tests escritos como código terminan en return; aquí se muestra la última línea.
  return withoutReturn(test.run);
}
const withoutReturn = text => text.trim().replace(/(^|\n)([ \t]*)return\s+(?![\s\S]*\n[ \t]*return\b)/, "$1$2");

function renderTry() {
  const { exercise } = session;
  $("tryBox").hidden = isJava(exercise) ? !exercise.try : isBash(exercise) ? !bashCommand(exercise) : isPython(exercise) || !exercise.fn || hasPreview(exercise);
  $("tryInput").value = tries.has(exercise.id) ? tries.get(exercise.id) : defaultTry(exercise);
  sizeTry();
}
function sizeTry() {
  const input = $("tryInput");
  input.style.height = "auto";
  if (input.scrollHeight) input.style.height = input.scrollHeight + "px";
}

// Un texto con await va dentro de una función async, que tiene que devolver lo último
// que se calcula. El return se pone en la última línea donde el código queda bien escrito.
function asyncSource(text) {
  const parses = source => {
    try { return !!new Function(source); } catch (e) { return false; }
  };
  const lines = text.split("\n"), wrap = body => "(async () => {" + body + "\n})()";
  for (let i = lines.length - 1; i >= 0; i--) {
    const source = wrap([...lines.slice(0, i), "return " + lines[i].trimStart(), ...lines.slice(i + 1)].join("\n"));
    if (lines[i].trim() && parses(source)) return source;
  }
  return wrap(text);
}

// Devuelve { logs, error, value, types }. value es el texto del resultado, si hay.
async function tryCode(code, text, ex, button) {
  const attempt = withoutReturn(text).replace(/^await\s+/, "");
  const waits = /\bawait\b/.test(attempt);
  const source = waits ? asyncSource(attempt) : attempt;
  try {
    new Function(source); // solo se comprueba que esté bien escrito; no se ejecuta
  } catch (error) {
    return { logs: [], error: "Revisa lo que pusiste en «Probar con»: " + error.message };
  }
  let js = code, types = [];
  if (isTyped(ex)) {
    button.textContent = "Comprobando tipos…";
    try { await loadTools(ex); } catch (e) { return NO_TOOLS; }
    await new Promise(resolve => setTimeout(resolve, 30));
    const checked = checkTypes(code, { lang: ex.lang });
    if (checked.syntax.length) return { logs: [], error: checked.syntax.join("\n") };
    types = checked.errors;
    js = typesToJs(code);
    button.textContent = "Ejecutando…";
  }
  // eval, dentro del Worker, da el valor de la última expresión y ve las funciones del código.
  const out = await runPlainSnippet(js + (source ? "\n;self.showResult(await eval(" + JSON.stringify(source) + "));" : ""), () => {}, ex);
  const lines = js.split("\n").length;
  // La línea solo sirve si es del código que se ve.
  const error = out.error.replace(/ \(línea (\d+)\)$/, (all, line) => (isTyped(ex) || line > lines ? "" : all));
  return { ...out, error, types };
}

async function runCode() {
  if (running) return;
  running = true;
  const current = session, ex = current.exercise, code = typeof currentEditorCode === "function" ? currentEditorCode() : editor.value, text = $("tryInput").value.trim();
  const button = $("runCode");
  saveDraft(code);
  clearResults();
  setBusy(button, true);
  const visual = hasPreview(ex);
  if (isSql(ex)) {
    const show = await runSqlCode(code, ex);
    running = false;
    setBusy(button, false);
    if (current !== session) return;
    show();
    buzz("tap");
    revealResults();
    return;
  }
  if (isJava(ex)) {
    const label = button.querySelector("span");
    label.textContent = "Compilando…";
    const box = $("results");
    const { logs, error, compile } = await runJavaSnippet(code, () => {}, ex.stdin || "", text ? [text] : undefined);
    label.textContent = "Ejecutar";
    running = false;
    setBusy(button, false);
    if (current !== session) return;
    const shown = logs.filter(l => !/^[\u0001]/.test(l.text)).map(l => ({ ...l, ...(l.text[0] === "\u0002" && { level: "error", text: l.text.slice(1) + (javaFailNote(l.text) ? "\n" + javaFailNote(l.text) : "") }) }));
    addLine(box, "result-summary" + (error ? " fail" : ""), compile ? "Tu código no compila:" : error ? "El programa se detuvo:" : "Lo que imprimió");
    if (error) addLine(box, "test fail", error);
    renderConsole(shown, ex);
    if (!shown.length && !error) addLine(box, "test-note", "No imprimió nada.");
    buzz("tap");
    revealResults();
    return;
  }
  if (isPython(ex) || isBash(ex)) {
    const box = $("results");
    // Python puede preguntar o abrir un juego: se ve mientras ocurre.
    let seen = 0;
    const live = log => { if (!seen++) { renderConsole([log], ex, true); revealResults(); } else $("consoleLines").append(logNode(log)); };
    const { logs, error } = isPython(ex) ? await runPythonSnippet(code, live, ex.stdin || "", { base: ex.base, live: true, extra: ex.files }) : await runBashSnippet(code, live, ex.base || "proyecto", { live: true, files: ex.files, command: bashCommand(ex) && (text || bashCommand(ex)) });
    running = false;
    setBusy(button, false);
    if (current !== session) return;
    addLine(box, "result-summary" + (error ? " fail" : ""), error ? "El código se detuvo:" : "Salida");
    if (error) addLine(box, "test fail", error);
    renderConsole(logs, ex, true);
    if (!logs.length && !error) addLine(box, "test-note", "Se ejecutó sin imprimir nada.");
    buzz("tap");
    revealResults();
    return;
  }
  const out = visual ? await runExercise(code, { ...ex, tests: [], typeTests: undefined, rules: [] }, button) : await tryCode(code, ex.fn ? text : "", ex, button);
  running = false;
  setBusy(button, false);
  if (current !== session || out.status === "cancelled") return;
  if (visual) showPreviewRun(out, ex);
  else showTry(out, text, ex);
  buzz("tap");
  revealResults();
}

function showPreviewRun(out, ex) {
  const results = $("results"), failure = runFailure(out, ex);
  if (failure) {
    addLine(results, "result-summary fail", failure[0]);
    if (failure[1]) addLine(results, "test fail", failure[1]);
  } else if (out.status === "timeout") {
    addLine(results, "result-summary fail", "Tu código tardó demasiado y lo detuve.");
    addLine(results, "test-note", "Puede ser un bucle infinito o una promesa que nunca termina.");
  }
  for (const note of out.notes || []) addLine(results, "test-note", note);
  if (out.types) for (const message of out.types.errors) addLine(results, "test fail", "✗ " + message);
  if (!isPage(ex) && out.logs && out.logs.length) renderConsole(out.logs, ex, true);
}
function showTry(out, text, ex) {
  const results = $("results");
  if (out.error) {
    addLine(results, "result-summary fail", "Tu código se detuvo con un error:");
    addLine(results, "test fail", out.error);
  } else if (out.value !== undefined) {
    addLine(results, "result-summary", "Resultado");
    addLine(results, "test result-value", out.value);
    if (out.value === "undefined") addLine(results, "test-note", "No devolvió nada: ¿falta un return?");
  } else {
    addLine(results, "result-summary", "El código se ejecutó sin errores.");
    if (ex.fn && !text) addLine(results, "test-note", "En «Probar con», llama a " + ex.fn + "() para ver qué devuelve.");
  }
  for (const message of out.types || []) addLine(results, "test fail", "✗ " + message);
  if (out.logs.length) renderConsole(out.logs, ex, true);
}

function initTry() {
  $("runCode").addEventListener("click", runCode);
  $("tryInput").addEventListener("input", () => {
    tries.set(session.exercise.id, $("tryInput").value);
    sizeTry();
  });
  $("tryReset").addEventListener("click", () => {
    tries.delete(session.exercise.id);
    renderTry();
  });
  // Ctrl + Enter ejecuta; con Shift, envía.
  for (const [name, on] of [["focus", true], ["blur", false]]) $("tryInput").addEventListener(name, () => document.body.classList.toggle("is-trying", on));
  for (const area of [editor, $("tryInput")]) {
    area.addEventListener("keydown", e => {
      if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      if (e.shiftKey) runTests();
      else runCode();
    });
  }
  for (const [id, action] of [["dockRun", runCode], ["dockSend", runTests]]) {
    $(id).addEventListener("mousedown", e => e.preventDefault());
    $(id).addEventListener("click", () => {
      editor.blur(); // cierra el teclado para ver el resultado
      action();
    });
  }
}
