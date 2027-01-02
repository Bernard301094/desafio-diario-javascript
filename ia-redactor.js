"use strict";
/* Redactor y explicador con IA dentro de la app.
   Usa la misma Appwrite Function del tutor (funciones/tutor) — con Groq y OpenRouter —
   o, si la app corre sin Appwrite, una clave personal guardada solo en este dispositivo.
   - Explica y aclara el enunciado de cualquier ejercicio o desafío diario sin revelar código.
   - Amplía la explicación al resolver cualquier ejercicio.
   - Redacta ejercicios nuevos en cualquier lenguaje y los verifica ejecutándolos con los
     motores reales de la app antes de guardarlos. */

const AI_LOCAL_KEY = "desafio-diario-ia-local";
const AI_WAIT_MS = 28000;
const AI_LANGS = [
  { id: "js", name: "JavaScript" },
  { id: "ts", name: "TypeScript" },
  { id: "web", name: "HTML+CSS+JS" },
  { id: "python", name: "Python" },
  { id: "sql", name: "SQL" },
  { id: "java", name: "Java" },
  { id: "node", name: "Node.js" },
  { id: "jsx", name: "React" },
  { id: "html", name: "HTML" },
  { id: "css", name: "CSS" },
  { id: "bash", name: "Bash" }
];
const AI_LANG_NAMES = Object.fromEntries(AI_LANGS.map(l => [l.id, l.name]));
const AI_PROVIDERS = {
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.3-70b-versatile" },
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", model: "meta-llama/llama-3.3-70b-instruct:free" }
};
const AI_IDEAS = [
  "Desafío diario sorpresa",
  "Filtrar y agrupar datos",
  "Validar textos y formatos",
  "Consultas con JOIN y totales",
  "Colecciones y métodos en Java"
];

// ===== Clave local opcional (cuando la app corre sin Appwrite Tutor) =====
function loadLocalAi() {
  try {
    const saved = JSON.parse(localStorage.getItem(AI_LOCAL_KEY));
    if (saved && typeof saved.key === "string" && saved.key.trim() && AI_PROVIDERS[saved.provider]) {
      return { provider: saved.provider, key: saved.key.trim(), model: (saved.model || "").trim() || AI_PROVIDERS[saved.provider].model };
    }
  } catch (e) { /* sin clave local */ }
  return null;
}
function saveLocalAi(cfg) {
  try {
    if (!cfg || !cfg.key) localStorage.removeItem(AI_LOCAL_KEY);
    else localStorage.setItem(AI_LOCAL_KEY, JSON.stringify(cfg));
  } catch (e) { /* sin almacenamiento */ }
}
const aiAuthorAvailable = () => tutorExists() || !!loadLocalAi();

// ===== Registro y persistencia de ejercicios creados con IA =====
function syncAiExercises() {
  if (!Array.isArray(state.aiExercises)) state.aiExercises = [];
  for (const ex of state.aiExercises) {
    if (ex && ex.id && !EXERCISE_BY_ID.has(ex.id)) EXERCISE_BY_ID.set(ex.id, ex);
  }
}
function aiSlug(title) {
  const base = String(title || "desafio").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "desafio";
  return "ia-" + base + "-" + Date.now().toString(36).slice(-4);
}
function saveAiExercise(ex) {
  if (!Array.isArray(state.aiExercises)) state.aiExercises = [];
  state.aiExercises.unshift(ex);
  EXERCISE_BY_ID.set(ex.id, ex);
  saveState();
  renderAiExercisesList();
}
function deleteAiExercise(id) {
  if (!Array.isArray(state.aiExercises)) return;
  const idx = state.aiExercises.findIndex(e => e.id === id);
  if (idx < 0) return;
  const [removed] = state.aiExercises.splice(idx, 1);
  EXERCISE_BY_ID.delete(id);
  saveState();
  renderAiExercisesList();
  showToast("Ejercicio borrado.", "Deshacer", () => {
    state.aiExercises.splice(idx, 0, removed);
    EXERCISE_BY_ID.set(removed.id, removed);
    saveState();
    renderAiExercisesList();
  });
}

function readAiCache(key) {
  return state.aiCache && Object.hasOwn(state.aiCache, key) ? state.aiCache[key] : null;
}
function writeAiCache(key, value) {
  if (!state.aiCache || typeof state.aiCache !== "object") state.aiCache = {};
  const keys = Object.keys(state.aiCache);
  if (keys.length >= 40) delete state.aiCache[keys[0]];
  state.aiCache[key] = value;
  saveState();
}

// ===== Prompts locales (solo para modo directo sin Appwrite) =====
function buildDirectMessages(request) {
  const estilo = request.perfil && request.perfil.estilo === "conciso" ? " Sé especialmente breve y directo."
    : request.perfil && request.perfil.estilo === "analogias" ? " Explica paso a paso usando analogías cotidianas." : "";
  if (request.accion === "explicar") {
    return [
      { role: "system", content: "Ayudas a un estudiante hispanohablante a entender mejor el enunciado de un ejercicio de programación, SIN dar la solución ni bloques de código ni etiquetas HTML con <...>. Español neutro con «tú»." + estilo + " Responde SOLO con JSON válido: {\"resumen\":\"...\",\"pasos\":[\"...\",\"...\"],\"ejemplo\":\"...\",\"cuidado\":\"...\"}." },
      { role: "user", content: JSON.stringify({ ...request.ejercicio, ...(request.perfil ? { perfil_del_estudiante: request.perfil } : {}) }) }
    ];
  }
  if (request.accion === "explicar-solucion") {
    return [
      { role: "system", content: "Escribes una explicación clara y didáctica para un ejercicio de programación recién resuelto. Español neutro con «tú»." + estilo + " Responde SOLO con JSON válido: {\"porque\":\"...\",\"clave\":\"...\",\"enLaPractica\":\"...\",\"errores\":\"...\"}." },
      { role: "user", content: JSON.stringify({ ...request.ejercicio, ...(request.perfil ? { perfil_del_estudiante: request.perfil } : {}) }) }
    ];
  }
  if (request.accion === "explicar-leccion") {
    return [
      { role: "system", content: "Eres un profesor cercano y claro de programación en español neutro (tuteo, sin emojis). Te dan un paso de una lección (tema, título, texto y código de ejemplo) y opcionalmente una duda puntual del estudiante. Reexplícalo desde otro ángulo más fácil de entender, con una analogía cotidiana y desglosando qué hace el ejemplo paso a paso." + estilo + " Responde SOLO con JSON válido: {\"analogia\":\"...\",\"lineaPorLinea\":[\"...\",\"...\"],\"practica\":\"...\"}." },
      { role: "user", content: JSON.stringify({ tema: request.tema, paso: request.paso, lenguaje: request.lenguaje, texto: request.texto, codigo: request.codigo, ...(request.duda ? { duda_del_estudiante: request.duda } : {}), ...(request.perfil ? { perfil_del_estudiante: request.perfil } : {}) }) }
    ];
  }
  const extraPerfil = request.perfil ? " Usa perfil_del_estudiante para reforzar sus temas débiles/errores, respetar objetivo/notas y NO repetir ningún título de recientes." : "";
  return [
    {
      role: "system",
      content: "Eres autor de desafíos de programación en español neutro (tuteo, sin emojis) para Compila." + estilo + extraPerfil + " Crea un ejercicio 100% determinista (sin fechas actuales, azar ni red) cuya solución pase todos sus tests. Esquema por lenguaje: js/ts/node: {title,topic,difficulty,lang?,fn,description,example,starter,hints:[3],explanation,solution,tests:[{args,expected}]}; python: {title,topic,difficulty,lang:'python',fn,description,example,starter,hints:[3],explanation,solution,tests:[{args,expected}]} con función def fn(...): en Python 3 estándar (o fn:'' con tests [{text,run,expected}]); bash: {title,topic,difficulty,lang:'bash',fn:'',base:'proyecto',description,example,starter,hints:[3],explanation,solution,tests:[{text,run,expected:true}]} donde starter/solution son un guion de Bash completo que empieza en /proyecto con README.md, notas.txt, src/app.js, src/utils.js, datos/ventas.csv (producto,categoria,monto) y logs/app.log (3 INFO, 1 WARN, 2 ERROR), y run es JavaScript que usa el objeto bash: bash.salida (todo lo impreso), bash.leer('ruta'), bash.existe('ruta'); web (HTML+CSS+JS juntos): {title,topic,difficulty,lang:'web',fn:'',description,example:'',starter,hints:[3],explanation,solution,tests:[{text,run,expected:true}]} donde starter y solution empaquetan los 3 archivos con marcadores <!-- index.html -->, <!-- styles.css --> y <!-- app.js -->; sql: {title,topic,difficulty,lang:'sql',base:'tienda',ordered:true,description,example,starter,hints:[3],explanation,solution,tests:[{expected:[[...]]}]} usando tablas clientes(id,nombre,ciudad,correo), productos(id,nombre,categoria,precio,stock), pedidos(id,cliente_id,fecha,estado), detalles(pedido_id,producto_id,cantidad,precio); java: {title,topic,difficulty,lang:'java',fn:'',description,example,starter,hints:[3],explanation,solution,try:'System.out.println(...);',tests:[{text,run,expected}]} con método static y System.out.println; html/css/jsx: {title,topic,difficulty,lang,fn,html?,preview?,description,example:'',starter,hints:[3],explanation,solution,tests:[{text,run,expected:true}]}. Responde SOLO JSON válido."
    },
    { role: "user", content: JSON.stringify({ lenguaje: request.lenguaje, nombre: AI_LANG_NAMES[request.lenguaje] || "JavaScript", dificultad: request.dificultad, tema: request.tema || "tema práctico e interesante", ...(request.perfil ? { perfil_del_estudiante: request.perfil } : {}), ...(request.errorPrevio ? { corregir_error_anterior: request.errorPrevio } : {}) }) }
  ];
}

function parseAiJson(raw) {
  const clean = String(raw || "").replace(/<think>[\s\S]*?(?:<\/think>|$)/g, "").trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  const start = clean.indexOf("{"), end = clean.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try { return JSON.parse(clean.slice(start, end + 1)); } catch (e) { return null; }
}

const cleanFence = s => String(s || "").replace(/^```[\w-]*\n?|\n?```$/g, "").trim();
function normalizeCreatedExercise(raw, { lenguaje, dificultad }) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw.ejercicio && typeof raw.ejercicio === "object" ? raw.ejercicio : raw;
  const title = typeof r.title === "string" ? r.title.trim().slice(0, 90) : "";
  const topic = typeof r.topic === "string" && r.topic.trim() ? r.topic.trim().slice(0, 40) : "Práctica IA";
  const description = typeof r.description === "string" ? r.description.trim().slice(0, 1200) : "";
  const starter = cleanFence(r.starter);
  const solution = cleanFence(r.solution);
  const explanation = typeof r.explanation === "string" ? r.explanation.trim().slice(0, 900) : "";
  const example = typeof r.example === "string" ? cleanFence(r.example).slice(0, 600) : "";
  const hints = Array.isArray(r.hints) ? r.hints.filter(h => typeof h === "string" && h.trim()).map(h => h.trim().slice(0, 260)).slice(0, 3) : [];
  const tests = Array.isArray(r.tests) ? r.tests.filter(t => t && typeof t === "object" && Object.hasOwn(t, "expected")).slice(0, 6) : [];
  if (!title || !description || !starter || !solution || !explanation || hints.length < 2 || !tests.length) return null;
  const inferredPy = lenguaje === "python" ? (/def\s+([a-zA-Z_]\w*)\s*\(/.exec(starter) || [])[1] || "" : "";
  const fn = lenguaje === "jsx" ? (r.fn || "App") : (typeof r.fn === "string" && r.fn.trim() ? r.fn.trim() : inferredPy);
  if ((lenguaje === "js" || lenguaje === "ts" || lenguaje === "node") && !fn) return null;
  if (lenguaje === "sql" && !tests.every(t => Array.isArray(t.expected))) return null;
  return {
    id: aiSlug(title),
    title, topic, difficulty: dificultad,
    ...(lenguaje !== "js" ? { lang: lenguaje } : {}),
    fn,
    ...(lenguaje === "sql" ? { base: r.base === "deposito" ? "deposito" : "tienda", ordered: !!r.ordered } : {}),
    ...(lenguaje === "bash" ? { base: r.base === "vacio" ? "vacio" : "proyecto" } : {}),
    ...(lenguaje === "css" && typeof r.html === "string" ? { html: cleanFence(r.html) } : {}),
    ...(lenguaje === "jsx" ? { preview: typeof r.preview === "string" && r.preview.trim() ? r.preview.trim() : "<App />" } : {}),
    ...(lenguaje === "java" && typeof r.try === "string" ? { try: cleanFence(r.try) } : {}),
    description, example, starter, hints, explanation, solution, tests,
    origen: "ia-app", createdAt: Date.now()
  };
}

// ===== Transporte unificado: Appwrite Tutor Function o clave local =====
async function callAiAuthor(request) {
  if (!navigator.onLine) return { ok: false, motivo: "sin-red" };
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("tiempo")), AI_WAIT_MS); });
  try {
    if (tutorExists()) {
      return await Promise.race([callTutor(request), timeout]);
    }
    const local = loadLocalAi();
    if (!local) return { ok: false, motivo: "sin-config" };
    const endpoint = AI_PROVIDERS[local.provider].url;
    const body = {
      model: local.model,
      messages: buildDirectMessages(request),
      temperature: request.accion === "crear" ? 0.75 : 0.3,
      max_tokens: request.accion === "crear" ? 1800 : 800,
      response_format: { type: "json_object" }
    };
    const res = await Promise.race([
      fetch(endpoint, {
        method: "POST",
        headers: {
          authorization: "Bearer " + local.key,
          "content-type": "application/json",
          ...(local.provider === "openrouter" ? { "x-title": "Compila" } : {})
        },
        body: JSON.stringify(body)
      }),
      timeout
    ]);
    if (!res.ok) return { ok: false, motivo: res.status === 401 || res.status === 403 ? "clave" : res.status === 429 ? "cupo" : "ocupado" };
    const data = await res.json();
    const parsed = parseAiJson(data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content);
    if (!parsed) return { ok: false, motivo: "filtro" };
    if (request.accion === "crear") {
      const ejercicio = normalizeCreatedExercise(parsed, request);
      return ejercicio ? { ok: true, origen: "ia-local", ejercicio } : { ok: false, motivo: "filtro" };
    }
    return { ok: true, origen: "ia-local", ...parsed };
  } catch (e) {
    return { ok: false, motivo: e && e.message === "tiempo" ? "tiempo" : "ocupado" };
  } finally {
    clearTimeout(timer);
  }
}

function inlineExerciseData(ex) {
  return {
    id: ex.id, title: ex.title, lang: ex.lang || "", description: ex.description,
    example: ex.example || "", starter: ex.starter || "", html: ex.html || undefined,
    explanation: ex.explanation || "", solution: ex.solution || ""
  };
}

function aiErrorMessage(reason) {
  return {
    "sin-red": "Sin conexión no se puede consultar la IA.",
    "sin-config": "Conecta el tutor de Appwrite o ingresa tu clave de Groq u OpenRouter en el Redactor IA.",
    clave: "La clave de IA fue rechazada. Revísala en la configuración.",
    cupo: "Se alcanzó el límite diario de la IA. Intenta de nuevo más tarde.",
    tiempo: "La IA tardó demasiado en responder. Prueba otra vez.",
    filtro: "La respuesta de la IA no cumplió el formato esperado. Intenta de nuevo."
  }[reason] || "La IA no está disponible en este momento.";
}

// ===== Verificación real con el motor del lenguaje =====
async function verifyAiExercise(ex) {
  const host = node("div", "offstage"), frame = node("div"), btn = node("span");
  host.append(frame);
  document.body.append(host);
  try {
    const out = await runExercise(ex.solution, ex, btn, { frame, box: host, log() {} });
    if (out.status !== "done") return { ok: false, reason: out.message || ("Estado: " + out.status) };
    const types = out.types ? out.types.errors.length + out.types.checks.filter(c => !c.ok).length : 0;
    if (types) return { ok: false, reason: "Errores de tipos: " + out.types.errors.join("; ") };
    const failed = ex.tests.findIndex((t, i) => !(out.rows && out.rows[i] && out.rows[i].ok));
    if (failed >= 0) {
      const row = out.rows && out.rows[failed];
      return { ok: false, reason: "El test " + (failed + 1) + " falló (" + (row ? (row.error || row.problem || ("dio " + row.actual)) : "sin resultado") + ")" };
    }
    return { ok: true, count: ex.tests.length };
  } catch (e) {
    return { ok: false, reason: String((e && e.message) || e) };
  } finally {
    host.remove();
  }
}

// ===== 1. Explicar enunciado (en Hoy y cualquier ejercicio) =====
function renderAiBrief() {
  const wrap = $("aiBriefWrap"), box = $("aiBriefBox"), btn = $("aiBriefBtn");
  if (!wrap || !box || !btn) return;
  const { exercise } = session;
  box.hidden = true;
  box.replaceChildren();
  btn.disabled = false;
  btn.setAttribute("aria-expanded", "false");
  const cached = readAiCache("enunciado:" + exercise.id);
  btn.querySelector("span").textContent = cached ? "Ver explicación IA" : "Explicar con IA";
}

function paintAiBrief(box, data) {
  box.hidden = false;
  const parts = [
    node("div", "ai-card-head", node("strong", "", "Enunciado explicado por IA")),
    node("p", "ai-card-summary", ...withCode(data.resumen))
  ];
  if (Array.isArray(data.pasos) && data.pasos.length) {
    parts.push(node("ul", "ai-card-steps", ...data.pasos.map(p => node("li", "", ...withCode(p)))));
  }
  if (data.ejemplo) parts.push(node("p", "ai-card-note", node("strong", "", "Ejemplo: "), ...withCode(data.ejemplo)));
  if (data.cuidado) parts.push(node("p", "ai-card-note", node("strong", "", "Ojo con esto: "), ...withCode(data.cuidado)));
  box.replaceChildren(...parts);
}

async function requestAiBrief() {
  const { exercise } = session, box = $("aiBriefBox"), btn = $("aiBriefBtn");
  if (!box.hidden && box.childElementCount) {
    box.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    return;
  }
  const key = "enunciado:" + exercise.id, cached = readAiCache(key);
  if (cached) {
    paintAiBrief(box, cached);
    btn.setAttribute("aria-expanded", "true");
    return;
  }
  if (!aiAuthorAvailable()) {
    openAiStudio({ focusConfig: true });
    return;
  }
  btn.disabled = true;
  btn.querySelector("span").textContent = "Explicando…";
  box.hidden = false;
  box.replaceChildren(node("p", "tutor-note is-waiting", "La IA está redactando una guía clara del enunciado…"));
  const perfil = typeof buildAiMemoryPayload === "function" ? buildAiMemoryPayload(exercise.lang || "js") : undefined;
  const res = await callAiAuthor({ accion: "explicar", ejercicioId: exercise.variante || exercise.id, ejercicio: inlineExerciseData(exercise), ...(perfil ? { perfil } : {}) });
  btn.disabled = false;
  if (session.exercise.id !== exercise.id) return;
  if (!res || !res.ok || typeof res.resumen !== "string") {
    btn.querySelector("span").textContent = "Explicar con IA";
    box.replaceChildren(node("p", "tutor-note", aiErrorMessage(res && res.motivo)));
    return;
  }
  const saved = { resumen: res.resumen, pasos: res.pasos || [], ejemplo: res.ejemplo || "", cuidado: res.cuidado || "" };
  writeAiCache(key, saved);
  paintAiBrief(box, saved);
  btn.querySelector("span").textContent = "Ver explicación IA";
  btn.setAttribute("aria-expanded", "true");
  buzz("tap");
}

// ===== 2. Ampliar explicación tras resolver =====
function paintDeepExplanation(box, data) {
  const rows = [
    node("p", "tutor-name", "Explicación ampliada con IA"),
    node("p", "tutor-text", ...withCode(data.porque)),
    node("p", "tutor-question", node("strong", "", "Idea clave: "), ...withCode(data.clave))
  ];
  if (data.enLaPractica) rows.push(node("p", "tutor-text", node("strong", "", "En la práctica: "), ...withCode(data.enLaPractica)));
  if (data.errores) rows.push(node("p", "tutor-note", node("strong", "", "Error común: "), ...withCode(data.errores)));
  box.replaceChildren(...rows);
}

function offerCalibration(parent, exercise) {
  if (exercise.origen !== "ia-app" || typeof recordAiFeedback !== "function") return;
  const mem = ensureAiMemory(), current = mem.feedback[exercise.id] || "";
  const wrap = node("div", "ai-calibrate");
  const title = node("p", "ai-cal-title", "¿Qué tal estuvo este desafío IA?");
  const opts = [["facil", "Muy fácil"], ["justo", "Justo"], ["dificil", "Muy difícil"]];
  const note = node("p", "muted ai-cal-note", current ? "Guardado en tu memoria de IA para calibrar el próximo desafío." : "Tu respuesta calibra la dificultad del próximo ejercicio.");
  const row = node("div", "ai-cal-row", ...opts.map(([val, label]) => {
    const b = actionButton(label, "quiet-btn" + (current === val ? " is-picked" : ""), () => {
      recordAiFeedback(exercise, val);
      for (const other of row.children) other.classList.remove("is-picked");
      b.classList.add("is-picked");
      note.textContent = "Guardado en tu memoria de IA para calibrar el próximo desafío.";
      buzz("tap");
    });
    b.setAttribute("aria-pressed", String(current === val));
    return b;
  }));
  wrap.append(title, row, note);
  parent.appendChild(wrap);
}

function offerDeepExplanation(parent) {
  const { exercise } = session;
  offerCalibration(parent, exercise);
  const box = node("div", "tutor ai-deep");
  parent.appendChild(box);
  const key = "solucion:" + exercise.id, cached = readAiCache(key);
  if (cached) { paintDeepExplanation(box, cached); return; }
  const btn = actionButton("", "btn", async () => {
    if (!aiAuthorAvailable()) { openAiStudio({ focusConfig: true }); return; }
    btn.disabled = true;
    box.replaceChildren(node("p", "tutor-note is-waiting", "La IA está ampliando la explicación…"));
    const perfil = typeof buildAiMemoryPayload === "function" ? buildAiMemoryPayload(exercise.lang || "js") : undefined;
    const res = await callAiAuthor({ accion: "explicar-solucion", ejercicioId: exercise.variante || exercise.id, ejercicio: inlineExerciseData(exercise), ...(perfil ? { perfil } : {}) });
    if (!box.isConnected) return;
    if (!res || !res.ok || typeof res.porque !== "string") {
      box.replaceChildren(node("p", "tutor-note", aiErrorMessage(res && res.motivo)));
      return;
    }
    const saved = { porque: res.porque, clave: res.clave || "", enLaPractica: res.enLaPractica || "", errores: res.errores || "" };
    writeAiCache(key, saved);
    paintDeepExplanation(box, saved);
    buzz("tap");
  });
  btn.innerHTML = icon("sparkles") + "<span>Ampliar explicación con IA</span>";
  box.appendChild(btn);
}

// ===== 2b. Explicar de otra forma un paso de lección en Ruta =====
function paintLessonAi(box, data, onAsk, heading) {
  box.hidden = false;
  const parts = [
    node("div", "ai-card-head", node("strong", "", heading || "Otra forma de entenderlo (IA)")),
    node("p", "ai-card-summary", ...withCode(data.analogia))
  ];
  if (Array.isArray(data.lineaPorLinea) && data.lineaPorLinea.length) {
    parts.push(node("ul", "ai-card-steps", ...data.lineaPorLinea.map(p => node("li", "", ...withCode(p)))));
  }
  if (data.practica) parts.push(node("p", "ai-card-note", node("strong", "", "En la práctica: "), ...withCode(data.practica)));
  const input = node("input");
  Object.assign(input, { type: "text", maxLength: 240, placeholder: "¿Qué parte no quedó clara?" });
  input.setAttribute("aria-label", "Pregunta sobre este paso");
  const send = node("button", "icon-btn");
  send.type = "submit";
  send.setAttribute("aria-label", "Preguntar a la IA");
  send.innerHTML = icon("arrow-up");
  const form = node("form", "lesson-ai-ask", input, send);
  form.addEventListener("submit", e => {
    e.preventDefault();
    const duda = input.value.trim();
    if (!duda) { input.focus(); return; }
    onAsk(duda);
  });
  parts.push(form);
  box.replaceChildren(...parts);
}

function lessonAiHelper({ topic, stepIndex, step }) {
  const key = "leccion:" + topic.id + ":" + stepIndex;
  const wrap = node("div", "lesson-ai");
  const box = node("div", "ai-brief-box");
  box.hidden = true;
  const label = node("span", "", readAiCache(key) ? "Ver explicación IA" : "Explícamelo diferente con IA");
  const btn = node("button", "ai-brief-btn");
  btn.type = "button";
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = icon("sparkles");
  btn.append(label);

  const ask = async (duda = "") => {
    if (!aiAuthorAvailable()) {
      openAiStudio({ focusConfig: true });
      return;
    }
    btn.disabled = true;
    label.textContent = duda ? "Respondiendo…" : "Explicando…";
    box.hidden = false;
    box.replaceChildren(node("p", "tutor-note is-waiting", duda ? "La IA está respondiendo tu duda…" : "La IA está buscando una explicación más clara con ejemplos…"));
    const lenguaje = step.lang || topic.lang || "js";
    const perfil = typeof buildAiMemoryPayload === "function" ? buildAiMemoryPayload(lenguaje) : undefined;
    const res = await callAiAuthor({
      accion: "explicar-leccion",
      tema: topic.title,
      paso: step.title,
      lenguaje,
      texto: (step.text || []).join("\n\n"),
      codigo: step.code || "",
      duda,
      ...(perfil ? { perfil } : {})
    });
    btn.disabled = false;
    if (!wrap.isConnected) return;
    if (!res || !res.ok || typeof res.analogia !== "string") {
      label.textContent = readAiCache(key) ? "Ver explicación IA" : "Explícamelo diferente con IA";
      box.replaceChildren(node("p", "tutor-note", aiErrorMessage(res && res.motivo)));
      return;
    }
    const saved = {
      analogia: res.analogia,
      lineaPorLinea: Array.isArray(res.lineaPorLinea) ? res.lineaPorLinea : [],
      practica: res.practica || ""
    };
    if (!duda) writeAiCache(key, saved);
    paintLessonAi(box, saved, ask, duda ? "Respuesta a tu duda" : "Otra forma de entenderlo (IA)");
    label.textContent = "Ver explicación IA";
    btn.setAttribute("aria-expanded", "true");
    buzz("tap");
  };

  btn.addEventListener("click", () => {
    if (!box.hidden && box.childElementCount) {
      box.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      return;
    }
    const cached = readAiCache(key);
    if (cached) {
      paintLessonAi(box, cached, ask);
      btn.setAttribute("aria-expanded", "true");
      return;
    }
    ask("");
  });

  wrap.append(btn, box);
  return wrap;
}

// ===== 3. Estudio para redactar ejercicios nuevos con IA =====
let creatingAi = false;
function renderAiExercisesList() {
  const section = $("aiCreatedSection"), list = $("aiCreatedList");
  if (!section || !list) return;
  const items = Array.isArray(state.aiExercises) ? state.aiExercises : [];
  section.hidden = !items.length;
  if (!items.length) { list.replaceChildren(); return; }
  list.replaceChildren(...items.map(ex => {
    const done = !!state.solved[ex.id];
    const link = node("a", done ? "is-done" : "",
      node("span", "name", ex.title, node("small", "", (AI_LANG_NAMES[ex.lang || "js"] || "JavaScript") + " · " + ex.difficulty)),
      node("span", "tag", done ? "Resuelto" : "IA"));
    link.href = "#ejercicio/" + ex.id;
    const del = actionButton("", "icon-btn ai-del", () => deleteAiExercise(ex.id));
    del.setAttribute("aria-label", "Borrar " + ex.title);
    del.innerHTML = icon("x");
    return node("li", "ai-item", link, del);
  }));
}

function updateAiConfigUi() {
  const box = $("aiConfigBox"), status = $("aiConfigStatus");
  if (!box) return;
  const viaCloud = tutorExists();
  box.hidden = viaCloud;
  if (viaCloud) return;
  const local = loadLocalAi();
  $("aiProvider").value = local ? local.provider : "groq";
  $("aiApiKey").value = local ? local.key : "";
  $("aiModel").placeholder = AI_PROVIDERS[$("aiProvider").value].model;
  $("aiModel").value = local && local.model !== AI_PROVIDERS[local.provider].model ? local.model : "";
  status.textContent = local ? "Conectado con clave personal (" + (local.provider === "groq" ? "Groq" : "OpenRouter") + ")." : "Sin Appwrite conectado: ingresa tu clave de Groq u OpenRouter para usar la IA en este dispositivo.";
}

function renderAiRecommendation() {
  const card = $("aiRecoCard");
  if (!card || typeof recommendNextAiExercise !== "function") return;
  const rec = recommendNextAiExercise();
  const apply = actionButton("Aplicar", "quiet-btn ai-reco-btn", () => {
    const dialog = $("aiStudio");
    const langRadio = dialog.querySelector('input[name="aiLang"][value="' + rec.lang + '"]');
    if (langRadio) langRadio.checked = true;
    const diffRadio = dialog.querySelector('input[name="aiDiff"][value="' + rec.difficulty + '"]');
    if (diffRadio) diffRadio.checked = true;
    $("aiTopic").value = rec.topic;
    buzz("tap");
    showToast("Recomendación aplicada.");
  });
  card.replaceChildren(node("div", "ai-reco-text", node("strong", "", "Recomendado para ti"), node("span", "", rec.reason)), apply);
  card.hidden = false;
}

function openAiStudio({ lang, daily, focusConfig } = {}) {
  const dialog = $("aiStudio");
  if (!dialog) return;
  renderAiRecommendation();
  if (lang && AI_LANG_NAMES[lang]) {
    const radio = dialog.querySelector('input[name="aiLang"][value="' + lang + '"]');
    if (radio) radio.checked = true;
  }
  if (daily) $("aiTopic").value = "Desafío diario práctico con casos reales";
  $("aiStudioStatus").textContent = "";
  updateAiConfigUi();
  if (focusConfig && $("aiConfigBox") && !$("aiConfigBox").hidden) $("aiConfigBox").open = true;
  if (!dialog.open) dialog.showModal();
  if (focusConfig && $("aiApiKey") && !$("aiConfigBox").hidden) $("aiApiKey").focus();
}

async function generateExerciseFromStudio(e) {
  e.preventDefault();
  if (creatingAi) return;
  const status = $("aiStudioStatus"), submit = $("aiGenerateBtn");
  if (!aiAuthorAvailable()) {
    $("aiConfigBox").open = true;
    status.textContent = "Primero guarda tu clave de Groq u OpenRouter arriba (o inicia sesión con Appwrite Tutor).";
    $("aiApiKey").focus();
    return;
  }
  const lenguaje = ($("aiStudioForm").querySelector('input[name="aiLang"]:checked') || { value: "js" }).value;
  const dificultad = ($("aiStudioForm").querySelector('input[name="aiDiff"]:checked') || { value: "Fácil" }).value;
  const tema = $("aiTopic").value.trim().slice(0, 180);
  const perfil = typeof buildAiMemoryPayload === "function" ? buildAiMemoryPayload(lenguaje) : undefined;
  creatingAi = true;
  submit.disabled = true;
  submit.textContent = "Redactando con IA…";
  status.textContent = "Pidiendo un ejercicio de " + (AI_LANG_NAMES[lenguaje] || lenguaje) + " (" + dificultad + ")…";
  try {
    let errorPrevio = "";
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt > 0) status.textContent = "Ajustando los tests con IA para que pasen en el motor…";
      const res = await callAiAuthor({ accion: "crear", lenguaje, dificultad, tema, errorPrevio, semilla: Date.now().toString(36) + attempt, ...(perfil ? { perfil } : {}) });
      if (!res || !res.ok || !res.ejercicio) {
        status.textContent = aiErrorMessage(res && res.motivo);
        return;
      }
      const candidate = normalizeCreatedExercise(res.ejercicio, { lenguaje, dificultad });
      if (!candidate) {
        errorPrevio = "Faltan campos obligatorios o tests válidos.";
        continue;
      }
      status.textContent = "Verificando solución y tests en el motor de " + (AI_LANG_NAMES[lenguaje] || lenguaje) + "…";
      const check = await verifyAiExercise(candidate);
      if (check.ok) {
        if (typeof recordAiSolved === "function") recordAiSolved(candidate);
        saveAiExercise(candidate);
        $("aiStudio").close();
        $("aiTopic").value = "";
        buzz("tap");
        showToast("Ejercicio creado y verificado (" + check.count + "/" + check.count + " tests).");
        location.hash = "ejercicio/" + candidate.id;
        return;
      }
      errorPrevio = check.reason;
    }
    status.textContent = "El ejercicio generado no pasó la verificación automática del motor (" + errorPrevio + "). Intenta de nuevo.";
  } finally {
    creatingAi = false;
    submit.disabled = false;
    submit.textContent = "Redactar y verificar";
  }
}

function initAiStudio() {
  syncAiExercises();
  renderAiExercisesList();
  const briefBtn = $("aiBriefBtn");
  if (briefBtn) briefBtn.addEventListener("click", requestAiBrief);
  const openBtn = $("openAiStudio");
  if (openBtn) openBtn.addEventListener("click", () => openAiStudio());
  const dialog = $("aiStudio");
  if (!dialog) return;
  $("aiStudioClose").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  // Chips de lenguajes
  $("aiLangGroup").replaceChildren(...AI_LANGS.map(({ id, name }, i) => {
    const input = node("input");
    Object.assign(input, { type: "radio", name: "aiLang", value: id, checked: i === 0 });
    return node("label", "", input, node("span", "", name));
  }));
  // Ideas rápidas
  $("aiIdeas").replaceChildren(...AI_IDEAS.map(idea => actionButton(idea, "quiet-btn ai-idea", () => {
    $("aiTopic").value = idea;
    $("aiTopic").focus();
  })));
  $("aiProvider").addEventListener("change", () => {
    $("aiModel").placeholder = AI_PROVIDERS[$("aiProvider").value].model;
  });
  $("aiConfigSave").addEventListener("click", () => {
    const provider = $("aiProvider").value, key = $("aiApiKey").value.trim(), model = $("aiModel").value.trim();
    if (!key) {
      saveLocalAi(null);
      updateAiConfigUi();
      showToast("Clave local eliminada.");
      return;
    }
    saveLocalAi({ provider, key, model: model || AI_PROVIDERS[provider].model });
    updateAiConfigUi();
    $("aiConfigBox").open = false;
    showToast("Clave de IA guardada en este dispositivo.");
  });
  $("aiStudioForm").addEventListener("submit", generateExerciseFromStudio);
}
