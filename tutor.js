"use strict";
/* Tutor con IA. Se le puede preguntar en cualquier ejercicio, antes o después de fallar. Da
   ayudas cortas y de a un paso: una pista, una pregunta y, si sigues sin verlo, un ejemplo
   parecido; nunca la solución. La responde una Appwrite Function (funciones/tutor); aquí no
   hay claves. Sin configurar, sin sesión, sin conexión o sin cupo, quedan las pistas de siempre.
   state.ayudas: ejercicio -> { day, today, total }, hasta que se resuelve. Cada
   ayuda cuenta como pista para el repaso y los logros. */

const TUTOR_KEY = "desafio-diario-tutor"; // la persona aceptó enviar su código
const TUTOR_WAIT_MS = 20000;
const MAX_HELPS = 5;            // por ejercicio y día
const MAX_TUTOR_CODE = 8000, MAX_DOUBT = 240;
const TUTOR_STEPS = ["Pista", "Pregunta", "Ejemplo"];

const helpsUsed = id => (state.ayudas[id] ? state.ayudas[id].total : 0);
const helpsToday = id => (state.ayudas[id] && state.ayudas[id].day === todayInSaoPaulo() ? state.ayudas[id].today : 0);

let failStreak = { id: "", count: 0 };
const talks = new Map();   // ejercicio -> lo conversado en esta visita: [{ code, doubt, help }]
const reviews = new Map(); // lo mismo, con las revisiones

function tutorAccepted() {
  try { return localStorage.getItem(TUTOR_KEY) === "si"; } catch (e) { return false; }
}

// Errores de errores.js, o los que vienen con el ejercicio (exercises-ia.js): se reconocen por el
// resultado que producen, sin IA ni conexión. No cuentan como pista.
function typicalMistake(out, exercise) {
  const known = exercise.errores || (exercise.variante ? null : ERRORES[exercise.id]);
  if (out.status !== "done" || !known) return null;
  const i = exercise.tests.findIndex((t, n) => !(out.rows[n] && out.rows[n].ok));
  return i < 0 || !out.rows[i] ? null : known.find(e => e.test === i && e.obtenido === String(out.rows[i].error || out.rows[i].actual));
}

const tutorExists = () => !!(CLOUD && CLOUD.tutorId && signedIn);
const tutorReady = code => !!(tutorExists() && navigator.onLine && code.trim() && code.length <= MAX_TUTOR_CODE);
// Qué ayuda toca ahora: avanza mientras el ejercicio siga sin resolverse.
const helpLevel = id => Math.min(helpsUsed(id) + 1, 3);

// Después de un envío que falla: el error frecuente, si se reconoce…
function offerMistake(out) {
  const mistake = typicalMistake(out, session.exercise);
  if (mistake) $("results").append(node("div", "mistake", node("strong", "", "Un error frecuente"), node("p", "", mistake.pregunta)));
}
// …y, al final, el botón para preguntar. Con el panel abierto sobra: ahí mismo se pregunta.
function offerTutor(out, code, broken) {
  const { exercise } = session;
  session.lastRun = { code, out, broken };
  failStreak = { id: exercise.id, count: failStreak.id === exercise.id ? failStreak.count + 1 : 1 };
  if (!$("tutorPanel").hidden) return paintTutor();
  // Un error de sintaxis o de nombre ya se explica solo: el tutor espera al segundo.
  if (!tutorReady(code) || helpsToday(exercise.id) >= MAX_HELPS) return;
  if ((out.status === "load-error" || out.status === "missing") && failStreak.count < 2) return;
  const box = node("div", "tutor", tutorButton("Pregúntale al tutor", () => {
    openTutor();
    askTutor("");
  }));
  $("results").appendChild(box);
}

// ===== El panel =====
// Vive debajo de los botones, así el código queda a la vista.
// Al abrir la app todavía no se sabe si hay sesión: nube.js vuelve a llamarla.
function showTutorButton() { $("tutorBtn").hidden = !tutorExists() || !!session.reviewed; }
function renderTutor() {
  const { exercise } = session;
  showTutorButton();
  $("tutorBtn").setAttribute("aria-expanded", "false");
  $("tutorPanel").hidden = true;
  $("tutorTalk").replaceChildren();
  $("tutorDoubt").value = "";
  for (const talk of talks.get(exercise.id) || []) addTalk(talk.doubt, talk);
  paintTutor();
}
function openTutor() {
  if (typeof openConsole === "function") openConsole();
  $("tutorPanel").hidden = false;
  $("tutorBtn").setAttribute("aria-expanded", "true");
  paintTutor();
  if (typeof updateConsoleDot === "function") updateConsoleDot();
}
function closeTutor() {
  $("tutorPanel").hidden = true;
  $("tutorBtn").setAttribute("aria-expanded", "false");
}
// Los pasos, lo que se puede preguntar y cuántas ayudas quedan.
let askingTutor = false;
function paintTutor() {
  const { exercise } = session, left = MAX_HELPS - helpsToday(exercise.id), used = Math.min(helpsUsed(exercise.id), 3);
  $("tutorSteps").replaceChildren(...TUTOR_STEPS.map((name, i) => node("li", i < used ? "is-done" : i === used ? "is-now" : "", name)));
  $("tutorSteps").setAttribute("aria-label", used < 3 ? "La próxima ayuda es: " + TUTOR_STEPS[used].toLowerCase() : "Ya viste los tres tipos de ayuda");
  const started = editor.value.trim() !== exercise.starter.trim();
  const talk = talks.get(exercise.id) || [];
  $("tutorIntro").hidden = $("tutorTalk").childElementCount > 0;
  foldTalk();
  const quick = talk.length ? ["Todavía no lo veo", "¿Voy bien?"] : started ? ["¿Qué estoy pasando por alto?", "¿Voy bien?"] : ["¿Por dónde empiezo?", "No entiendo el enunciado"];
  $("tutorQuick").replaceChildren(...quick.map(text => tutorButton(text, () => askTutor(text))));
  $("tutorAsk").hidden = left <= 0;
  for (const button of $("tutorAsk").querySelectorAll("button")) button.disabled = askingTutor;
  $("tutorLeft").textContent = left <= 0 ? "Ya usaste las " + MAX_HELPS + " ayudas de hoy en este ejercicio. Mañana tendrás más."
    : (left === 1 ? "Te queda 1 ayuda" : "Te quedan " + left + " ayudas") + " hoy. Cada una cuenta como una pista.";
}
// Una pregunta tuya y su respuesta. Devuelve la caja de la respuesta.
function addTalk(doubt, talk) {
  const box = node("div", "tutor"), turn = node("div", "tutor-turn");
  if (doubt) turn.append(node("p", "tutor-doubt", doubt));
  turn.append(box);
  $("tutorTalk").append(turn);
  if (talk) showHelp(box, talk);
  return box;
}
// Se ve la última ayuda; las anteriores se guardan juntas, a un toque.
function foldTalk() {
  const talk = $("tutorTalk"), turns = [...talk.querySelectorAll(":scope > .tutor-turn")];
  if (turns.length < 2) return;
  let past = talk.querySelector(".tutor-past");
  if (!past) { past = node("details", "tutor-past", node("summary"), node("div", "tutor-talk")); talk.prepend(past); }
  past.lastChild.append(...turns.slice(0, -1));
  const count = past.lastChild.childElementCount;
  past.firstChild.textContent = count === 1 ? "La ayuda anterior" : "Las " + count + " ayudas anteriores";
}

/* Qué pasa ahora con el código. Si ya se envió igual, sirve ese resultado; si no, se prueba
   aquí mismo, sin mostrar nada ni contar un intento. */
async function currentRun(code) {
  const { exercise, lastRun } = session;
  if (lastRun && lastRun.code === code) return lastRun;
  if (!code.trim() || code.trim() === exercise.starter.trim()) return { state: "empezar" };
  if (running) return { state: "duda" };
  const locked = ["runCode", "runTests", "dockRun", "dockSend"].map($), lock = on => { running = on; for (const b of locked) b.disabled = on; };
  lock(true);
  const host = node("div", "offstage"), frame = node("div"), button = node("span");
  host.append(frame);
  document.body.append(host);
  try {
    const out = await runExercise(code, exercise, button, { frame, box: host, log: () => {} });
    if (out.status === "no-tools" || out.status === "no-worker" || out.status === "cancelled") return { state: "duda" };
    const broken = out.status === "done" ? brokenRules(code, exercise, out.mutated) : [];
    const types = out.types ? out.types.errors.length + out.types.checks.filter(c => !c.ok).length : 0;
    const passed = out.status === "done" && exercise.tests.every((t, i) => out.rows[i] && out.rows[i].ok) && !broken.length && !types;
    return passed ? { state: "bien" } : { code, out, broken };
  } catch (e) {
    return { state: "duda" };
  } finally {
    lock(false);
    host.remove();
  }
}

// Solo lo necesario: el enunciado y la solución los tiene la función. Sin out, broken es el
// estado: "empezar" o "duda".
function tutorRequest(out, code, broken) {
  const { exercise } = session;
  const request = { ejercicioId: exercise.variante || exercise.id, codigo: code.trim() ? code : "(vacío)", pistas: Math.min(hintsShown(), 3), mensajes: [] };
  if (!out) return { ...request, estado: broken };
  const types = out.types ? out.types.errors.concat(out.types.checks.filter(c => !c.ok).map(c => c.text)) : [];
  const failed = out.status === "timeout" ? out.stuckTest : exercise.tests.findIndex((t, i) => !(out.rows && out.rows[i] && out.rows[i].ok));
  const row = failed >= 0 && out.rows ? out.rows[failed] : null;
  if (out.status === "load-error") Object.assign(request, { estado: "sintaxis", mensajes: [out.message] });
  else if (out.status === "missing") request.estado = "sin-funcion";
  else if (out.status === "timeout") request.estado = "tiempo";
  else if (failed >= 0) request.estado = "tests";
  else Object.assign(request, broken.length ? { estado: "reglas", mensajes: broken } : { estado: "tipos", mensajes: types });
  if (failed >= 0 && (out.status === "done" || out.status === "timeout")) {
    // Que un texto parezca un objeto se pasa por alto: se le avisa también al tutor.
    const note = row && row.actual && !exercise.tests[failed].text && !isJava(exercise) ? valueNote(exercise, exercise.tests[failed], row.actual) : "";
    request.test = {
      texto: callText(exercise, failed), esperado: String(formatValue(exercise.tests[failed].expected)),
      obtenido: row ? (note ? String(row.actual).slice(0, 80) + " — " + note : String(row.error || row.actual)) : "no terminó"
    };
  }
  return request;
}

function tutorButton(text, action, main) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = main ? "btn btn-main" : "btn";
  button.textContent = text;
  button.addEventListener("click", action);
  return button;
}
function tutorNote(box, text) {
  box.replaceChildren();
  addLine(box, "tutor-note", text);
}
// La primera vez se explica a dónde va el código.
function withConsent(box, label, extra, action) {
  if (tutorAccepted()) { action(); return; }
  tutorNote(box, "El código de este ejercicio se envía a un servicio de IA externo (Groq u OpenRouter), que podría guardarlo. Tu correo no se envía. " + extra);
  const row = document.createElement("div");
  row.className = "button-row";
  row.append(
    tutorButton("Ahora no", () => box.replaceChildren(tutorButton(label, () => withConsent(box, label, extra, action)))),
    tutorButton("Aceptar", () => {
      try { localStorage.setItem(TUTOR_KEY, "si"); } catch (e) { /* se volverá a preguntar */ }
      action();
    }, true));
  box.appendChild(row);
}

async function callTutor(request) {
  const { functions } = await connect();
  const execution = await functions.createExecution({ functionId: CLOUD.tutorId, body: JSON.stringify(request), async: false, method: "POST" });
  return JSON.parse(execution.responseBody);
}
async function callInTime(request) {
  let timer;
  try {
    return await Promise.race([
      callTutor(request),
      new Promise((resolve, reject) => { timer = setTimeout(() => reject(new Error("tiempo")), TUTOR_WAIT_MS); })
    ]);
  } catch (e) {
    return { ok: false, motivo: navigator.onLine ? "ocupado" : "sin-red" };
  } finally {
    clearTimeout(timer);
  }
}
/* doubt: lo que preguntaste, o vacío. */
async function askTutor(doubt) {
  if (askingTutor) return;
  const current = session, { exercise } = current, { id } = exercise, code = editor.value;
  if (helpsToday(id) >= MAX_HELPS) return paintTutor();
  const box = addTalk(doubt);
  const show = () => box.scrollIntoView({ block: "nearest", behavior: calmMotion.matches ? "auto" : "smooth" });
  if (!navigator.onLine) { showFallback(box, exercise, "sin-red"); return show(); }
  if (code.length > MAX_TUTOR_CODE) { tutorNote(box, "Tu código es demasiado largo para enviarlo al tutor."); return show(); }
  const ask = async () => {
    askingTutor = true;
    paintTutor();
    tutorNote(box, "El tutor está leyendo tu código…");
    box.firstChild.classList.add("is-waiting");
    show();
    try {
      const run = await currentRun(code);
      if (current !== session) return;
      if (run.state === "bien") {
        tutorNote(box, "Tu código ya pasa todos los tests. Toca «Enviar solución» para completarlo.");
        return;
      }
      const talk = talks.get(id) || [], level = helpLevel(id);
      const request = { ...tutorRequest(run.out, code, run.out ? run.broken : run.state), nivel: level };
      if (doubt) request.duda = doubt.slice(0, MAX_DOUBT);
      if (talk.length) request.anteriores = talk.slice(-2).map(t => t.help.observacion + " " + t.help.pregunta);
      if (typeof buildAiMemoryPayload === "function") request.perfil = buildAiMemoryPayload(exercise.lang || "js");
      const help = await callInTime(request);
      const usable = help && help.ok && typeof help.observacion === "string" && typeof help.pregunta === "string";
      if (usable) {
        // Cuenta aunque ya se esté en otra pantalla: la ayuda se gastó.
        state.ayudas[id] = { day: todayInSaoPaulo(), today: helpsToday(id) + 1, total: helpsUsed(id) + 1 };
        if (help.concepto && typeof recordAiConcept === "function") recordAiConcept(help.concepto, exercise.lang || "js");
        saveState();
        talks.set(id, [...talk, { doubt, help, code, step: Math.min(level, 3) - 1 }]);
      }
      if (!box.isConnected) return;
      if (usable) { showHelp(box, talks.get(id).at(-1)); buzz("tap"); }
      else showFallback(box, exercise, help ? help.motivo : "");
    } finally {
      askingTutor = false;
      if (current === session) { paintTutor(); show(); }
    }
  };
  withConsent(box, "Pregúntale al tutor", "Cada ayuda cuenta como una pista.", ask);
  show();
}

function showHelp(box, { help, code = "", step = 0 }) {
  const { lang } = session.exercise;
  box.replaceChildren(node("p", "tutor-step", TUTOR_STEPS[step]));
  const line = Number.isInteger(help.linea) ? code.split("\n")[help.linea - 1] : "";
  if (line && line.trim()) box.append(quotedLine(line, help.linea, lang));
  box.append(node("p", "tutor-text", ...withCode(help.observacion)));
  if (help.pregunta) box.append(node("p", "tutor-question", ...withCode(help.pregunta)));
  if (typeof help.ejemplo === "string" && help.ejemplo) {
    box.append(node("p", "tutor-note", "Un ejemplo parecido, con otro problema:"), codeBlock(help.ejemplo, lang));
    if (help.ejemploTexto) box.append(node("p", "tutor-text", ...withCode(help.ejemploTexto)));
  }
  if (help.concepto) addLine(box, "tutor-note", "Para repasar: " + help.concepto + ".");
}
// La línea de tu código de la que habla. Al tocarla, va a ella en el editor, si sigue ahí.
function quotedLine(line, number, lang) {
  const code = node("code"), button = node("button", "tutor-line", node("span", "", node("span", "sr-only", "Ir a la línea "), String(number)), code);
  highlightInto(code, line.trim(), lang);
  button.type = "button";
  button.addEventListener("click", () => {
    if (typeof closeConsole === "function") closeConsole();
    const lines = editor.value.split("\n"), at = lines[number - 1] === line ? number - 1 : lines.indexOf(line);
    const row = $("lineNumbers").children[at < 0 ? Math.min(number, lines.length) - 1 : at];
    row.scrollIntoView({ block: "center", behavior: calmMotion.matches ? "auto" : "smooth" });
    row.classList.remove("is-found");
    void row.offsetWidth; // para que la señal se repita
    row.classList.add("is-found");
  });
  return button;
}
// Sin respuesta útil, el camino son las pistas del ejercicio.
function showFallback(box, exercise, reason) {
  const hint = hintsShown() < exercise.hints.length;
  const why = {
    cupo: "Ya usaste todas las ayudas de hoy.", pedido: "El tutor todavía se está actualizando. Prueba en unos minutos.", "sin-red": "Sin conexión no puedo preguntarle al tutor.",
    ejercicio: "El tutor todavía no conoce este ejercicio.", filtro: "El tutor no encontró una buena ayuda esta vez. Prueba a preguntarlo de otra forma."
  }[reason] || "El tutor no está disponible ahora.";
  tutorNote(box, why + (hint ? " También puedes ver una pista." : ""));
  if (hint) {
    box.appendChild(tutorButton($("hintCount").textContent, () => {
      $("hintBtn").click();
      box.remove();
      $("hintsBox").lastChild.scrollIntoView({ block: "center" });
    }));
  }
}

// ===== Revisión del código, con el ejercicio ya resuelto =====
function offerReview(parent) {
  const { exercise, passed } = session;
  if (!passed || !tutorReady(passed)) return;
  const box = document.createElement("div");
  box.className = "tutor code-review";
  parent.appendChild(box);
  const known = reviews.get(exercise.id + "\n" + passed);
  if (known) showReview(box, known);
  else box.appendChild(tutorButton("Revisar mi código", () => withConsent(box, "Revisar mi código", "", () => askReview(box, exercise, passed))));
}
async function askReview(box, exercise, code) {
  tutorNote(box, "El tutor está revisando tu código…");
  const help = await callInTime({ accion: "revisar", ejercicioId: exercise.variante || exercise.id, codigo: code });
  if (!help || !help.ok || typeof help.acierto !== "string" || typeof help.mejora !== "string") {
    const why = {
      cupo: "Ya usaste todas las revisiones de hoy.", "sin-red": "Sin conexión no puedo pedir la revisión.",
      ejercicio: "El tutor todavía no conoce este ejercicio."
    }[help && help.motivo] || "La revisión no está disponible ahora. Compara tu código con la solución de arriba.";
    if (box.isConnected) tutorNote(box, why);
    return;
  }
  // La IA se puede equivocar: su versión solo se muestra si pasa los tests y las reglas.
  if (typeof help.codigo === "string" && !exercise.lang && help.codigo.replace(/\s/g, "") !== code.replace(/\s/g, "")) {
    const out = await executeCode(help.codigo, exercise);
    const good = out.status === "done" && exercise.tests.every((t, i) => out.rows[i] && out.rows[i].ok) && !brokenRules(help.codigo, exercise, out.mutated).length;
    if (!good) help.codigo = null;
  } else help.codigo = null;
  reviews.set(exercise.id + "\n" + code, help);
  if (box.isConnected) showReview(box, help);
}
function showReview(box, help) {
  box.replaceChildren();
  addLine(box, "tutor-name", "Revisión de tu código");
  addLine(box, "tutor-text", help.acierto);
  addLine(box, "tutor-question", help.mejora);
  if (help.codigo) {
    const pre = document.createElement("pre");
    highlightInto(pre, help.codigo, session.exercise.lang);
    box.appendChild(pre);
  }
}

function initTutor() {
  $("tutorBtn").addEventListener("click", () => {
    if (!$("tutorPanel").hidden) return closeTutor();
    openTutor();
    $("tutorPanel").scrollIntoView({ block: "nearest", behavior: calmMotion.matches ? "auto" : "smooth" });
  });
  $("tutorClose").addEventListener("click", () => { closeTutor(); $("tutorBtn").focus({ preventScroll: true }); });
  $("tutorForm").addEventListener("submit", e => {
    e.preventDefault();
    const doubt = $("tutorDoubt").value.trim();
    if (!doubt || askingTutor) return;
    $("tutorDoubt").value = "";
    $("tutorDoubt").blur(); // cierra el teclado: la respuesta queda a la vista
    askTutor(doubt);
  });
}
