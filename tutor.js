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

function tutorAccepted() {
  try { return localStorage.getItem(TUTOR_KEY) === "si"; } catch (e) { return false; }
}

// Errores que vienen con el ejercicio (ver exercises-ia.js): se reconocen por el
// resultado que producen, sin IA ni conexión. No cuentan como pista.
function typicalMistake(out, exercise) {
  if (out.status !== "done" || !exercise.errores) return null;
  const i = exercise.tests.findIndex((t, n) => !(out.rows[n] && out.rows[n].ok));
  return i < 0 || !out.rows[i] ? null : exercise.errores.find(e => e.test === i && e.obtenido === String(out.rows[i].error || out.rows[i].actual));
}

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
  if (!CLOUD || !CLOUD.tutorId || !signedIn || !navigator.onLine || code.length > MAX_TUTOR_CODE || !code.trim()) return;
  // Un error de sintaxis o de nombre ya se explica solo: el tutor espera al segundo.
  if ((out.status === "load-error" || out.status === "missing") && failStreak.count < 2) return;
  const box = document.createElement("div");
  box.className = "tutor";
  $("results").appendChild(box);
  const request = tutorRequest(out, code, broken);
  const known = answers.get(exercise.id + "\n" + code);
  if (known) showHelp(box, known);
  else if (helpsToday(exercise.id) >= MAX_HELPS) tutorNote(box, "Ya usaste las " + MAX_HELPS + " ayudas del tutor para este ejercicio. Mañana tendrás más.");
  else box.appendChild(tutorButton("Pregúntale al tutor", () => (tutorAccepted() ? askTutor(box, request) : askConsent(box, request))));
}

// Solo lo necesario: el enunciado y la solución los tiene la función.
function tutorRequest(out, code, broken) {
  const { exercise } = session;
  const types = out.types ? out.types.errors.concat(out.types.checks.filter(c => !c.ok).map(c => c.text)) : [];
  const failed = out.status === "timeout" ? out.stuckTest : exercise.tests.findIndex((t, i) => !(out.rows && out.rows[i] && out.rows[i].ok));
  const row = failed >= 0 && out.rows ? out.rows[failed] : null;
  const request = { ejercicioId: exercise.id, codigo: code, pistas: Math.min(hintsShown(), 3), mensajes: [] };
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
function askConsent(box, request) {
  tutorNote(box, "Para ayudarte, el código de este ejercicio se envía a un servicio de IA externo (Groq u OpenRouter), que podría guardarlo. Tu correo no se envía. Cada ayuda cuenta como una pista.");
  const row = document.createElement("div");
  row.className = "button-row";
  row.append(
    tutorButton("Ahora no", () => box.replaceChildren(tutorButton("Pregúntale al tutor", () => askConsent(box, request)))),
    tutorButton("Aceptar", () => {
      try { localStorage.setItem(TUTOR_KEY, "si"); } catch (e) { /* se volverá a preguntar */ }
      askTutor(box, request);
    }, true));
  box.appendChild(row);
}

async function callTutor(request) {
  const { functions } = await connect();
  const execution = await functions.createExecution({ functionId: CLOUD.tutorId, body: JSON.stringify(request), async: false, method: "POST" });
  return JSON.parse(execution.responseBody);
}
async function askTutor(box, request) {
  const { exercise } = session;
  const { id } = exercise;
  tutorNote(box, "El tutor está leyendo tu código…");
  box.firstChild.classList.add("is-waiting");
  let timer, help;
  try {
    help = await Promise.race([
      callTutor({ ...request, nivel: helpsToday(id) + 1 }),
      new Promise((resolve, reject) => { timer = setTimeout(() => reject(new Error("tiempo")), TUTOR_WAIT_MS); })
    ]);
  } catch (e) {
    help = { ok: false, motivo: navigator.onLine ? "ocupado" : "sin-red" };
  }
  clearTimeout(timer);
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
