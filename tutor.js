"use strict";
/* Tutor con IA. Si el código falla, ofrece una pregunta sobre ese código. La
   responde una Appwrite Function (funciones/tutor); aquí no hay claves. Sin
   configurar, sin sesión, sin conexión o sin cupo, quedan las pistas de siempre.
   state.ayudas: ejercicio -> { day, today, total }, hasta que se resuelve. Cada
   ayuda cuenta como pista para el repaso y los logros. */

const TUTOR_KEY = "desafio-diario-tutor"; // la persona aceptó enviar su código
const TUTOR_WAIT_MS = 20000;
const MAX_HELPS = 3;            // por ejercicio y día
const MAX_TUTOR_CODE = 4000;

const helpsUsed = id => (state.ayudas[id] ? state.ayudas[id].total : 0);
const helpsToday = id => (state.ayudas[id] && state.ayudas[id].day === todayInSaoPaulo() ? state.ayudas[id].today : 0);

let failStreak = { id: "", count: 0 };
const answers = new Map(); // ejercicio y código -> ayuda ya recibida en esta visita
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

// Con sesión, conexión y la función publicada. El código muy largo no se envía.
// La función del tutor no conoce las etapas de los proyectos, ni HTML y CSS.
const tutorReady = code => !!(!session.exercise.project && !isPage(session.exercise) && CLOUD && CLOUD.tutorId && signedIn && navigator.onLine && code.trim() && code.length <= MAX_TUTOR_CODE);

// Agrega el botón debajo del resumen, si tiene sentido preguntar.
function offerTutor(out, code, broken) {
  const { exercise } = session;
  failStreak = { id: exercise.id, count: failStreak.id === exercise.id ? failStreak.count + 1 : 1 };
  const mistake = typicalMistake(out, exercise);
  if (mistake) {
    const card = addLine($("results"), "tutor", "");
    addLine(card, "tutor-name", "Error frecuente");
    addLine(card, "tutor-question", mistake.pregunta);
  }
  if (!tutorReady(code)) return;
  // Un error de sintaxis o de nombre ya se explica solo: el tutor espera al segundo.
  if ((out.status === "load-error" || out.status === "missing") && failStreak.count < 2) return;
  const box = document.createElement("div");
  box.className = "tutor";
  $("results").appendChild(box);
  const request = tutorRequest(out, code, broken);
  const known = answers.get(exercise.id + "\n" + code);
  if (known) showHelp(box, known);
  else if (helpsToday(exercise.id) >= MAX_HELPS) tutorNote(box, "Ya usaste las " + MAX_HELPS + " ayudas del tutor para este ejercicio. Mañana tendrás más.");
  else box.appendChild(tutorButton("Pregúntale al tutor", () => withConsent(box, "Pregúntale al tutor", "Cada ayuda cuenta como una pista.", () => askTutor(box, request))));
}

// Solo lo necesario: el enunciado y la solución los tiene la función.
function tutorRequest(out, code, broken) {
  const { exercise } = session;
  const types = out.types ? out.types.errors.concat(out.types.checks.filter(c => !c.ok).map(c => c.text)) : [];
  const failed = out.status === "timeout" ? out.stuckTest : exercise.tests.findIndex((t, i) => !(out.rows && out.rows[i] && out.rows[i].ok));
  const row = failed >= 0 && out.rows ? out.rows[failed] : null;
  const request = { ejercicioId: exercise.variante || exercise.id, codigo: code, pistas: Math.min(hintsShown(), 3), mensajes: [] };
  if (out.status === "load-error") Object.assign(request, { estado: "sintaxis", mensajes: [out.message] });
  else if (out.status === "missing") request.estado = "sin-funcion";
  else if (out.status === "timeout") request.estado = "tiempo";
  else if (failed >= 0) request.estado = "tests";
  else Object.assign(request, broken.length ? { estado: "reglas", mensajes: broken } : { estado: "tipos", mensajes: types });
  if (failed >= 0 && (out.status === "done" || out.status === "timeout")) {
    request.test = {
      texto: callText(exercise, failed), esperado: String(formatValue(exercise.tests[failed].expected)),
      obtenido: row ? String(row.error || row.actual) : "no terminó"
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
async function askTutor(box, request) {
  const { exercise } = session;
  const { id } = exercise;
  tutorNote(box, "El tutor está leyendo tu código…");
  box.firstChild.classList.add("is-waiting");
  const help = await callInTime({ ...request, nivel: helpsToday(id) + 1 });
  const usable = help && help.ok && typeof help.observacion === "string" && typeof help.pregunta === "string";
  if (usable) {
    // Cuenta aunque ya se esté en otra pantalla: la ayuda se gastó.
    state.ayudas[id] = { day: todayInSaoPaulo(), today: helpsToday(id) + 1, total: helpsUsed(id) + 1 };
    saveState();
    answers.set(id + "\n" + request.codigo, help);
  }
  if (!box.isConnected) return;
  if (usable) showHelp(box, help);
  else showFallback(box, exercise, help ? help.motivo : "");
}

function showHelp(box, help) {
  box.replaceChildren();
  addLine(box, "tutor-name", "Tutor");
  addLine(box, "tutor-text", help.observacion);
  addLine(box, "tutor-question", help.pregunta);
  const extra = [help.linea && "Mira la línea " + help.linea + ".", help.concepto && "Para repasar: " + help.concepto + "."].filter(Boolean).join(" ");
  if (extra) addLine(box, "tutor-note", extra);
}
// Sin respuesta útil, el camino son las pistas del ejercicio.
function showFallback(box, exercise, reason) {
  const hint = hintsShown() < exercise.hints.length;
  const why = {
    cupo: "Ya usaste todas las ayudas de hoy.", "sin-red": "Sin conexión no puedo preguntarle al tutor.",
    ejercicio: "El tutor todavía no conoce este ejercicio.", filtro: "El tutor no encontró una buena pregunta esta vez."
  }[reason] || "El tutor no está disponible ahora.";
  tutorNote(box, why + (hint ? " Prueba con una pista." : ""));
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
    highlightInto(pre, help.codigo);
    box.appendChild(pre);
  }
  if (help.complejidad) addLine(box, "tutor-note", "Complejidad de tu versión: " + help.complejidad + ".");
}
