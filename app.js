"use strict";
/* Compila — sin dependencias.
   El desafío del día se elige por fecha (America/Sao_Paulo) y el progreso se
   guarda en localStorage. Los datos están en exercises.js y ruta.js; la racha,
   los logros y la copia de seguridad, en progreso.js; el repaso, en repaso.js;
   la comprobación de TypeScript, en tipos.js; y la sincronización, en nube.js. */

const STORAGE_KEY = STATE_KEY; // definida en nube.js, que carga antes
const $ = id => document.getElementById(id);
const editor = $("codeEditor");
const EXERCISE_BY_ID = new Map([...EXERCISES, ...VARIANT_EXERCISES, ...PROJECT_STAGES].map(e => [e.id, e]));
const TOPICS = RUTA.flatMap(stage => stage.topics);
const TOPIC_BY_EXERCISE = new Map(TOPICS.flatMap(t => (t.exercises || []).map(id => [id, t])));
for (const v of [...VARIANT_EXERCISES, ...EXERCISES.filter(e => e.varianteDe)]) TOPIC_BY_EXERCISE.set(v.id, TOPIC_BY_EXERCISE.get(v.varianteDe));

// ===== Fechas =====
// Fecha calendario en America/Sao_Paulo como "AAAA-MM-DD". Se pide miles de veces al dibujar una
// lista: el formato se crea una vez y la fecha se calcula, como mucho, una por minuto.
function todayInSaoPaulo() {
  const memo = todayInSaoPaulo, minute = Math.floor(Date.now() / 60000);
  if (memo.minute === minute) return memo.date;
  memo.format ??= new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });
  const parts = memo.format.formatToParts(new Date()), get = t => parts.find(p => p.type === t).value;
  memo.minute = minute;
  return memo.date = get("year") + "-" + get("month") + "-" + get("day");
}
function dayNumber(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
}
function dateFromDayNumber(n) {
  return new Date(n * 86400000).toISOString().slice(0, 10);
}
function shiftDate(dateStr, days) {
  return dateFromDayNumber(dayNumber(dateStr) + days);
}

// ===== Desafío del día =====
// Hasta el 2026-12-27 rotaban en orden los 32 ejercicios originales. Desde el
// 2026-12-28 la dificultad depende del día de la semana y, dentro de cada
// dificultad, toca el ejercicio que lleva más tiempo sin salir.
const LEGACY_COUNT = 32;
const SCHEDULE_START = dayNumber("2026-12-28");
const WEEK = ["Difícil", "Fácil", "Fácil", "Media", "Media", "Media", "Difícil"]; // domingo a sábado
const legacyExercise = day => EXERCISES[((day % LEGACY_COUNT) + LEGACY_COUNT) % LEGACY_COUNT];

const schedule = []; // schedule[i] es el ejercicio del día SCHEDULE_START + i
const lastUsed = new Map();
for (let day = SCHEDULE_START - LEGACY_COUNT; day < SCHEDULE_START; day++) {
  lastUsed.set(legacyExercise(day).id, day);
}
// El calendario fijo. Lo que toca cada día lo decide exerciseForDate, en elegir.js.
function calendarExercise(dateStr) {
  const target = dayNumber(dateStr);
  if (target < SCHEDULE_START) return legacyExercise(target);
  while (schedule.length <= target - SCHEDULE_START) {
    const day = SCHEDULE_START + schedule.length;
    const date = dateFromDayNumber(day);
    const level = WEEK[new Date(day * 86400000).getUTCDay()];
    const last = e => (lastUsed.has(e.id) ? lastUsed.get(e.id) : -Infinity);
    const next = EXERCISES
      .filter(e => e.difficulty === level && !e.lang && !e.varianteDe && (!e.since || e.since <= date) && !(e.retirado && e.retirado <= date))
      .reduce((best, e) => (last(e) < last(best) ? e : best));
    lastUsed.set(next.id, day);
    schedule.push(next);
  }
  return schedule[target - SCHEDULE_START];
}

// ===== Progreso guardado =====
function defaultState() {
  return {
    completed: {},  // fecha -> desafío diario completado
    drafts: {},     // fecha -> código del desafío diario
    daily: {},      // fecha -> ejercicio elegido para ese día (ver elegir.js)
    draftIds: {},   // fecha -> ejercicio al que pertenece ese código
    hintsUsed: {},  // fecha -> pistas pedidas
    practice: {},   // ejercicio -> { draft, hints } de la práctica libre
    solved: {},     // ejercicio -> fecha en que se resolvió por primera vez
    last: {},       // ejercicio -> fecha de la última vez (ver elegir.js)
    topics: {},     // tema de la ruta marcado a mano, o lección terminada (ver leccion.js)
    lessonSteps: {}, // tema -> paso de la lección por el que vas (no se sincroniza)
    noHints: {},    // ejercicio -> resuelto sin pistas
    firstTry: {},   // ejercicio -> resuelto en el primer envío
    runs: {},       // ejercicio -> envíos antes de resolverlo
    achievements: {}, // logro -> fecha en que se consiguió
    review: {},     // ejercicio -> repaso programado (ver repaso.js)
    mastered: {},   // ejercicio -> superó todos los repasos
    memory: {},     // pregunta o ejercicio -> cuánto se recuerda (ver memoria.js)
    quiz: {},       // pregunta -> cuándo repasarla y aciertos (ver entrenador.js)
    levels: {},     // etapa -> resultado de la última prueba de nivel
    attempts: 0,
    ayudas: {},     // ejercicio -> ayudas del tutor (ver tutor.js)
    notes: {},      // nota del cuaderno -> { name, kind, code, at }, o "" si se borró (ver cuaderno.js)
    aiExercises: [], // ejercicios redactados con IA en el dispositivo (ver ia-redactor.js)
    aiCache: {},     // explicaciones generadas con IA en caché local
    aiMemory: typeof defaultAiMemory === "function" ? defaultAiMemory() : {}, // memoria de IA (ver ia-memoria.js)
    history: []
  };
}
function loadState() {
  const loaded = defaultState();
  let hasReview = false;
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed && typeof parsed === "object") {
      Object.assign(loaded, parsed);
      hasReview = !!parsed.review;
    }
  } catch (e) { /* almacenamiento no disponible: se sigue en memoria */ }
  // Progreso guardado por versiones anteriores, que no tenían "solved" ni "noHints".
  for (const [date, done] of Object.entries(loaded.completed)) {
    const id = done.exerciseId;
    if (!id) continue;
    if (!loaded.solved[id]) loaded.solved[id] = date;
    if (loaded.solved[id] === date && !loaded.hintsUsed[date]) loaded.noHints[id] = true;
  }
  if (!hasReview) loaded.review = seedReviews(loaded);
  return loaded;
}
let writeTimer = 0;
function writeState() {
  clearTimeout(writeTimer);
  writeTimer = 0;
  if (outdated) return; // nube.js: la sesión cambió en otra pestaña
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* sin persistencia */ }
}
function saveState() {
  writeState();
  cloudChanged(); // nube.js: programa la sincronización si hay una cuenta
}
// Mientras se escribe código: guardar todo en cada letra gasta de más. Se guarda en la primera
// pausa, y siempre al salir de la app.
function saveSoon() {
  if (!writeTimer) writeTimer = setTimeout(writeState, 400);
  cloudChanged();
}
const flushState = () => { if (writeTimer) writeState(); };
window.addEventListener("pagehide", flushState);
document.addEventListener("visibilitychange", () => { if (document.hidden) flushState(); });
const state = loadState();
if (typeof syncAiExercises === "function") syncAiExercises();

// ===== Ejercicio en pantalla =====
// session = { practice, review, date, exercise }. El repaso es una práctica que
// empieza de cero. Fuera del desafío diario, date es null.
// Al final de este archivo se cambia por el que toca: aquí todavía falta cargar parte.
let session = { practice: false, date: todayInSaoPaulo(), exercise: calendarExercise(todayInSaoPaulo()) };

function dailySession() {
  const date = todayInSaoPaulo();
  renewDaily();
  return { practice: false, date, exercise: exerciseForDate(date) };
}
// Borrador y pistas de la práctica o del repaso en pantalla.
function practiceRecord() {
  const { review, exercise: { id } } = session;
  if (review) return state.review[id];
  if (!state.practice[id]) state.practice[id] = { draft: null, hints: 0 };
  return state.practice[id];
}
// El borrador de una fecha solo sirve si es del mismo ejercicio.
function dailyDraftMatches(date, id) {
  return state.draftIds[date] ? state.draftIds[date] === id : exerciseForDate(date).id === id;
}
function loadDraft() {
  const { practice, review, date, exercise } = session;
  if (review) return practiceRecord().draft ?? exercise.starter;
  if (!practice) {
    const own = state.drafts[date] != null && dailyDraftMatches(date, exercise.id);
    return own ? state.drafts[date] : exercise.starter;
  }
  const record = state.practice[exercise.id];
  if (record && record.draft != null) return record.draft;
  if (exercise.project) return inheritedCode(exercise) ?? exercise.starter;
  // Sin práctica previa: se recupera lo último escrito como desafío diario.
  const dates = Object.keys(state.drafts).sort().reverse();
  const found = dates.find(d => dailyDraftMatches(d, exercise.id));
  return found ? state.drafts[found] : exercise.starter;
}
function saveDraft(code, save = saveState) {
  const { practice, reviewed, date, exercise } = session;
  if (reviewed) return; // el repaso ya terminó: el registro es del próximo
  if (practice) {
    practiceRecord().draft = code;
  } else {
    state.drafts[date] = code;
    state.draftIds[date] = exercise.id;
  }
  save();
}
function hintsShown() {
  const { practice, review, reviewed, date, exercise } = session;
  if (review) return reviewed ? 0 : practiceRecord().hints;
  if (practice) return state.practice[exercise.id] ? state.practice[exercise.id].hints : 0;
  return dailyDraftMatches(date, exercise.id) ? state.hintsUsed[date] || 0 : 0;
}

const CHECK_ICON = icon("check");
const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];

// La hoja del día: fecha, racha y semana en curso.
function renderLeaf(today, info) {
  const date = new Date(dayNumber(today) * 86400000);
  const part = options => new Intl.DateTimeFormat("es", { timeZone: "UTC", ...options }).format(date);
  $("dayNumber").textContent = part({ day: "numeric" });
  $("dayName").textContent = part({ weekday: "long" });
  $("monthName").textContent = "de " + part({ month: "long" });
  $("streakCount").textContent = info.current;
  $("streakUnit").textContent = info.current === 1 ? "día" : "días";

  const done = renderWeek($("weekStrip"), today, info);
  $("weekStrip").setAttribute("role", "img");
  $("weekStrip").setAttribute("aria-label", "Esta semana completaste " + done + " de 7 desafíos");
}
// Los días completados o protegidos que van seguidos se dibujan como una banda.
function markBand(cell, date, column, protectedDays) {
  const counts = d => !!state.completed[d] || protectedDays.has(d);
  if (!counts(date)) return;
  if (column === 0 || !counts(shiftDate(date, -1))) cell.classList.add("starts");
  if (column === 6 || !counts(shiftDate(date, 1))) cell.classList.add("ends");
}
function renderWeek(strip, today, info) {
  const day = dayNumber(today);
  const monday = day - (((day + 3) % 7) + 7) % 7;
  let done = 0;
  strip.replaceChildren(...WEEKDAYS.map((letter, i) => {
    const li = node("div");
    const d = dateFromDayNumber(monday + i);
    if (state.completed[d]) { li.classList.add("is-done"); done++; }
    if (info.protectedDays.has(d)) li.classList.add("is-protected");
    markBand(li, d, i, info.protectedDays);
    if (d === today) li.classList.add("is-today");
    li.innerHTML = letter + "<i>" + CHECK_ICON + "</i>";
    li.setAttribute("aria-hidden", "true");
    return li;
  }));
  return done;
}
function levelBadge(difficulty) {
  const span = document.createElement("span");
  span.className = "level";
  const bars = document.createElement("i");
  bars.setAttribute("aria-hidden", "true");
  LEVELS.forEach((_, i) => {
    const bar = document.createElement("b");
    if (i <= LEVELS.indexOf(difficulty)) bar.className = "on";
    bars.appendChild(bar);
  });
  span.append(bars, difficulty);
  return span;
}

function renderHeader() {
  const today = todayInSaoPaulo();
  const info = streakInfo(today);
  const streak = info.current;
  renderLeaf(today, info);
  $("dayStamp").hidden = !state.completed[today];
  $("statStreak").textContent = streak;
  $("statCompleted").textContent = Object.keys(state.completed).length;
  const released = EXERCISES.filter(isReleased);
  $("statSolved").textContent = solvedCount(released.map(e => e.id)) + " / " + released.length;
  $("statAttempts").textContent = state.attempts;
  const done = session.practice ? state.solved[session.exercise.id] : state.completed[session.date];
  renderReviewBadge();
  $("challengeStatus").textContent = done && session.practice ? "Resuelto" : "";
  renderDayDone();
  renderDailyWhy();
}

// En estos, lo que va entre `acentos graves` es código; en los demás, el acento es parte del texto.
const hasMarks = ex => !!ex.project || isGit(ex) || isSql(ex) || isJava(ex) || isWeb(ex) || isPython(ex) || isBash(ex);
// Muestra la sesión actual desde cero: enunciado, código, pistas y resultados.
function renderSession() {
  const { exercise, practice, date } = session;
  lastActivity = 0;
  hideToast();
  clearResults();
  if (typeof closeConsole === "function") closeConsole();
  $("leaf").classList.remove("is-new");
  $("dayBanner").hidden = true;
  $("explanationBox").hidden = true;
  $("practiceBar").hidden = !practice;
  $("practiceText").textContent = exercise.project ? "Etapa " + (exercise.stage + 1) + " de " + exercise.project.stages.length : session.review ? (session.exercise.variante ? "Repaso: el mismo concepto, con otro enunciado" : "Repaso: resuélvelo de nuevo desde cero") : "Práctica libre: no cambia tu racha";
  $("editorFile").textContent = isGit(exercise) ? "Terminal" : isJava(exercise) ? "Solucion.java" : isPython(exercise) ? "solucion.py" : isBash(exercise) ? "script.sh" : isSql(exercise) ? "consulta.sql" : isWeb(exercise) ? "index.html" : "solucion." + (isNode(exercise) ? "mjs" : !exercise.lang || exercise.lang === "dom" ? "js" : exercise.lang);
  $("orderCode").hidden = !formatterFor(exercise.lang);
  if (isSql(exercise)) startSql();
  else if (isJava(exercise)) startJava();
  else if (isPython(exercise)) startPython();
  else if (exercise.lang && !isNode(exercise) && !isGit(exercise) && !isBash(exercise)) loadTools(exercise).catch(() => { /* se avisa al ejecutar */ });
  $("challengeTopic").textContent = exercise.topic;
  $("challengeDifficulty").replaceChildren(levelBadge(exercise.difficulty));
  $("challengeTitle").textContent = exercise.title;
  const topic = TOPIC_BY_EXERCISE.get(exercise.id);
  $("challengeLesson").hidden = !topic || !LESSONS[topic.id];
  if (topic) $("challengeLesson").href = "#leccion/" + topic.id;
  renderLearnFirst();
  if (exercise.description.includes("\n") || hasMarks(exercise)) describeStage($("challengeDescription"), exercise.description);
  else $("challengeDescription").textContent = exercise.description;
  // En pantallas angostas, los comentarios alineados con espacios se partirían.
  highlightInto($("challengeExample"), exercise.example.replace(/ {2,}\/\//g, "  //"), exercise.lang);
  $("challengeExample").hidden = !exercise.example;
  $("challengeHtml").hidden = !exercise.html;
  $("challengeHtml").open = !exercise.stage; // en un proyecto es siempre la misma página
  if (exercise.html) highlightInto($("challengeHtmlCode"), exercise.html, "html");
  $("challengeTables").hidden = !isSql(exercise);
  $("challengeTablesList").replaceChildren(...(isSql(exercise) ? baseTables(exercise.base) : []));
  const draft = loadDraft();
  if (isWeb(exercise)) {
    loadWebSession(draft);
  } else {
    $("ideFileTabs").hidden = true;
    renderSymbols(SYMBOLS[exercise.lang] ? exercise.lang : "js");
    editor.value = draft;
  }
  refreshEditor();
  renderTerminal(exercise);
  renderTry();
  renderHints();
  renderTutor();
  if (typeof renderIdeBrief === "function") renderIdeBrief();
  if (typeof renderAiBrief === "function") renderAiBrief();
  renderHeader();
  if (!practice && state.completed[date] && state.completed[date].exerciseId === exercise.id) showExplanation();
  keepDaily();
}

// Números de línea y colores, en dos capas detrás del campo. En la de los números cada línea es
// un bloque con su texto, invisible: si la línea se parte, el bloque crece y el número siguiente
// baja con ella. Solo se rehacen las líneas que cambiaron.
let shownLines = [];
function refreshEditor() {
  const lines = editor.value.split("\n"), box = $("lineNumbers");
  while (box.childElementCount > lines.length) box.lastElementChild.remove();
  while (box.childElementCount < lines.length) box.append(document.createElement("div"));
  lines.forEach((line, i) => { if (line !== shownLines[i] || i >= shownLines.length) box.children[i].textContent = line; });
  shownLines = lines;
  box.parentElement.style.setProperty("--gutter", Math.max(2, String(lines.length).length) * 9 + 26 + "px");
  highlightInto($("codeColors"), editor.value + "\n", activeEditorLang());
  if (typeof syncSubmitButton === "function") syncSubmitButton();
}

function renderHints() {
  const { hints } = session.exercise;
  const shown = hintsShown();
  $("hintsBox").innerHTML = "";
  hints.slice(0, shown).forEach((hint, i) => {
    const line = addLine($("hintsBox"), "hint", "Pista " + (i + 1) + ": " + hint);
    if (hasMarks(session.exercise)) line.replaceChildren(...withCode(line.textContent));
  });
  const left = hints.length - shown;
  $("hintCount").textContent = left > 0 ? "Ver pista " + (shown + 1) + " de " + hints.length : "Sin más pistas";
  $("hintBtn").disabled = left <= 0 || !!session.reviewed;
  if (session.reviewed) renderTutor();
}

function showExplanation() {
  const { exercise, practice } = session;
  const box = $("explanationBox");
  box.hidden = false;
  box.innerHTML = "";
  const h = document.createElement("h3");
  h.textContent = "Explicación";
  const p = document.createElement("p");
  if (hasMarks(exercise)) p.append(...withCode(exercise.explanation));
  else p.textContent = exercise.explanation;
  const pre = document.createElement("pre");
  highlightInto(pre, exercise.solution, exercise.lang);
  box.append(h, p, pre);
  if (exercise.project) {
    const { project, stage } = exercise, next = project.stages[stage + 1];
    box.appendChild(next ? linkButton("Etapa " + (stage + 2) + ": " + next.title, "#ejercicio/" + stageId(project, stage + 1)) : linkButton("Ver el proyecto terminado", "#proyecto/" + project.id));
    return;
  }
  if (typeof offerDeepExplanation === "function") offerDeepExplanation(box);
  offerReview(box);
  if (!practice) offerReminder(box);
  const due = dueReviews().filter(id => id !== exercise.id);
  if (due.length && (session.review || !practice)) {
    box.appendChild(linkButton("Repasar: " + EXERCISE_BY_ID.get(due[0]).title, "#repaso/" + due[0]));
    return;
  }
  if (!practice && pendingQuestions()) {
    box.appendChild(linkButton("Entrenar: " + pendingQuestions() + (pendingQuestions() === 1 ? " pregunta" : " preguntas"), "#entrenar"));
    return;
  }
  const next = nextExercise(exercise);
  if (next) box.appendChild(linkButton((practice ? "Siguiente: " : "Seguir practicando: ") + next.title, "#ejercicio/" + next.id));
}
function linkButton(text, href) {
  const a = document.createElement("a");
  a.className = "btn";
  a.href = href;
  a.textContent = text;
  return a;
}

// ===== Orden de la ruta =====
const LEVELS = ["Fácil", "Media", "Difícil"];
const levelOf = id => LEVELS.indexOf(EXERCISE_BY_ID.get(id).difficulty);
const solvedCount = ids => ids.filter(id => state.solved[id]).length;
const topicTotal = topic => (topic.exercises || []).length || 1;
const topicDone = topic => ((topic.exercises || []).length ? solvedCount(topic.exercises) : state.topics[topic.id] ? 1 : 0);
// Sin la lección hecha, un ejercicio la ofrece antes de pedir que se resuelva.
function renderLearnFirst() {
  const { exercise } = session, topic = TOPIC_BY_EXERCISE.get(exercise.id), box = $("learnFirst");
  box.hidden = !lessonFirst(topic) || !!state.solved[exercise.id];
  if (!box.hidden) box.replaceChildren(node("p", "", "Lo que pide este ejercicio se enseña en la lección «" + topic.title + "»."), linkButton(state.lessonSteps[topic.id] ? "Seguir la lección" : "Aprenderlo primero", "#leccion/" + topic.id));
}
// La ruta enseña antes de pedir: hasta terminar la lección, el siguiente paso es la lección.
const lessonFirst = topic => !!(topic && LESSONS[topic.id] && !lessonDone(topic.id));
// El avance de la ruta cuenta las lecciones y los ejercicios.
function routeProgress(topics) {
  const taught = topics.filter(t => LESSONS[t.id]), ids = topics.flatMap(t => t.exercises || []);
  const learned = taught.filter(t => lessonDone(t.id)).length, solved = solvedCount(ids), total = taught.length + ids.length;
  return { lessons: taught.length, learned, exercises: ids.length, solved, part: total ? (learned + solved) / total : 0 };
}
const progressText = p => p.learned + " de " + p.lessons + " lecciones y " + p.solved + " de " + p.exercises + " ejercicios";
// Primero lo fácil; con igual dificultad, el orden escrito en ruta.js.
const byLevel = ids => [...ids].sort((a, b) => levelOf(a) - levelOf(b));

// Quien ya avanzaba en JavaScript no tiene por qué empezar por HTML.
function firstStage() {
  const started = stage => stage.topics.some(t => lessonDone(t.id) || state.lessonSteps[t.id] || solvedCount(t.exercises || []));
  return !started(RUTA[0]) && RUTA.some(started) ? RUTA[1] : RUTA[0];
}

// El siguiente pendiente: en el mismo tema, en los que siguen y, al final, en los anteriores.
function nextExercise(current) {
  const start = current ? Math.max(0, TOPICS.indexOf(TOPIC_BY_EXERCISE.get(current.id))) : TOPICS.indexOf(firstStage().topics[0]);
  const daily = exerciseForDate(todayInSaoPaulo()).id;
  for (const topic of [...TOPICS.slice(start), ...TOPICS.slice(0, start)]) {
    const id = byLevel(topic.exercises || []).find(x => !state.solved[x] && x !== daily && !(current && x === current.id));
    if (id) return EXERCISE_BY_ID.get(id);
  }
  return null;
}

// ===== Ejecución del código del usuario =====
const TEST_TIMEOUT_MS = 2000;
const MAX_CONSOLE_LINES = 200;

// Estas funciones no se ejecutan en la página: su texto se convierte en el
// código del Web Worker (y de la vista previa de React, en vista.js). Por eso no
// pueden usar nada definido fuera de ellas.
function sandboxTools(send, maxLines) {
  let currentTest = -1;
  let lines = 0;

  function format(v, depth, seen) {
    if (typeof v === "string") return JSON.stringify(v);
    if (typeof v === "bigint") return v + "n";
    if (typeof v === "function") return "[función " + (v.name || "anónima") + "]";
    if (v === null || typeof v !== "object") return String(v);
    if (v instanceof Error) return v.name + ": " + v.message;
    if (v instanceof Date) return isNaN(v) ? "Fecha inválida" : v.toISOString();
    if (v instanceof RegExp) return String(v);
    if (v instanceof Uint8Array) return "<Buffer" + Array.from(v.slice(0, 50), n => " " + n.toString(16).padStart(2, "0")).join("") + (v.length > 50 ? " ..." : "") + ">";
    if (v instanceof Promise) return "Promise (¿usaste async?)";
    if (seen.includes(v)) return "[circular]";
    if (depth > 4) return Array.isArray(v) ? "[…]" : "{…}";
    const next = seen.concat([v]);
    const f = x => format(x, depth + 1, next);
    const list = items => {
      const shown = items.slice(0, 100);
      return shown.join(", ") + (items.length > 100 ? ", … (" + items.length + " en total)" : "");
    };
    if (Array.isArray(v)) return "[" + list(Array.from(v, f)) + "]";
    if (v instanceof Set) return "Set {" + list([...v].map(f)) + "}";
    if (v instanceof Map) return "Map {" + list([...v].map(([k, x]) => f(k) + " => " + f(x))) + "}";
    const keys = Object.keys(v);
    return keys.length ? "{ " + list(keys.map(k => k + ": " + f(v[k]))) + " }" : "{}";
  }
  const show = v => {
    try { return format(v, 0, []).slice(0, 2000); } catch (e) { return "[valor no imprimible]"; }
  };

  function deepEqual(a, b) {
    if (a === b || Object.is(a, b)) return true;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a) && a.length !== b.length) return false;
    const ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
  }

  function describeError(err) {
    if (!(err instanceof Error)) return show(err);
    // new Function agrega dos líneas antes del código del usuario.
    const m = /solucion\.js:(\d+)/.exec(err.stack || "");
    const line = m ? Number(m[1]) - 2 : 0;
    const inUserCode = line > 0 && !(err instanceof SyntaxError);
    return err.name + ": " + err.message + (inUserCode ? " (línea " + line + ")" : "");
  }

  // accept permite descartar mensajes que no interesan.
  function hookConsole(accept) {
    for (const level of ["log", "info", "debug", "warn", "error"]) {
      console[level] = (...args) => {
        if (accept && !accept(args)) return;
        lines++;
        if (lines > maxLines + 1) return;
        if (lines === maxLines + 1) {
          send({ type: "console", level: "warn", test: currentTest, text: "… se ocultó el resto (más de " + maxLines + " líneas)" });
          return;
        }
        const text = args.map(a => (typeof a === "string" ? a.slice(0, 2000) : show(a))).join(" ");
        send({ type: "console", level, test: currentTest, text });
      };
    }
  }
  return { show, deepEqual, describeError, hookConsole, setTest: i => { currentTest = i; } };
}

function workerMain(sandboxTools, maxLines) {
  const send = self.postMessage.bind(self);
  const { show, deepEqual, describeError, hookConsole, setTest } = sandboxTools(send, maxLines);
  hookConsole();

  self.onmessage = async event => {
    const { code, fnName, tests, checkMutation, isAsync } = event.data;
    const Runner = isAsync ? (async () => {}).constructor : Function;
    let fn;
    try {
      fn = new Function(code + "\n;return typeof " + fnName + " === 'function' ? " + fnName + " : undefined;\n//# sourceURL=solucion.js")();
    } catch (err) {
      send({ type: "load-error", message: describeError(err) });
      return;
    }
    if (typeof fn !== "function") {
      send({ type: "missing" });
      return;
    }
    let mutated = false;
    for (let i = 0; i < tests.length; i++) {
      const test = tests[i];
      setTest(i);
      send({ type: "test-start", index: i });
      const args = structuredClone(test.args || []);
      let row;
      try {
        let actual = test.run ? new Runner(fnName, test.run)(fn) : fn(...args);
        if (isAsync) actual = await actual;
        row = {
          ok: deepEqual(actual, test.expected),
          actual: show(actual),
          noReturn: actual === undefined && test.expected !== undefined
        };
      } catch (err) {
        row = { ok: false, error: describeError(err) };
      }
      if (checkMutation && test.args && !deepEqual(args, test.args)) mutated = true;
      send({ type: "test-end", index: i, row });
    }
    send({ type: "done", mutated });
  };
  send({ type: "ready" });
}

// Ejecuta el código en un Worker y lo corta si un paso supera TEST_TIMEOUT_MS.
function executeCode(code, ex) {
  return new Promise(resolve => {
    const out = { status: "done", rows: [], logs: [], mutated: false, message: "", stuckTest: -1 };
    const url = URL.createObjectURL(new Blob([nodePrelude(ex) + "(" + workerMain + ")(" + sandboxTools + "," + MAX_CONSOLE_LINES + ");"], { type: "text/javascript" }));
    let worker, timer;
    const finish = status => {
      clearTimeout(timer);
      if (worker) worker.terminate();
      URL.revokeObjectURL(url);
      out.status = status;
      resolve(out);
    };
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => finish("timeout"), TEST_TIMEOUT_MS);
    };
    try {
      worker = new Worker(url);
    } catch (err) {
      finish("no-worker");
      return;
    }
    worker.onerror = event => {
      event.preventDefault();
      out.message = event.message || "Error desconocido";
      finish("load-error");
    };
    worker.onmessage = ({ data }) => {
      switch (data.type) {
        case "ready":
          worker.postMessage({
            code: isNode(ex) ? compileNode(code) : code, fnName: ex.fn, tests: ex.tests, isAsync: !!ex.async,
            checkMutation: (ex.rules || []).some(r => r.type === "no-mutate")
          });
          arm();
          break;
        case "console": out.logs.push(data); break;
        case "test-start": out.stuckTest = data.index; arm(); break;
        case "test-end": out.rows[data.index] = data.row; out.stuckTest = -1; break;
        case "load-error": out.message = data.message; finish("load-error"); break;
        case "missing": finish("missing"); break;
        case "done": out.mutated = data.mutated; finish("done"); break;
      }
    };
  });
}

// Quita comentarios, textos y expresiones regulares, para que las reglas miren
// solo el código: "// sin indexOf" no debe contar como usar indexOf.
function stripCode(code, python) {
  if (python) return splitPython(code).map(p => (p.type === "comment" ? "" : p.type === "string" ? '""' : p.text)).join("");
  const token = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|([=(,:;!&|?{}\[]\s*|\breturn\s+)\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n\[])+\/[a-z]*/g;
  return code.replace(token, (m, before) => (before || "") + " ");
}
function brokenRules(code, ex, mutated) {
  const clean = stripCode(code, isPython(ex));
  return (ex.rules || []).filter(rule => {
    if (rule.type === "forbid") return new RegExp(rule.pattern).test(clean);
    if (rule.type === "require") return !new RegExp(rule.pattern).test(clean);
    if (rule.type === "loop") return !(isPython(ex) ? /\b(?:for|while)\b/ : /\b(for|while)\s*\(|\.\s*forEach\s*\(/).test(clean);
    return rule.type === "no-mutate" && mutated;
  }).map(rule => rule.message).concat(
    isTyped(ex) && /@ts-(ignore|nocheck|expect-error)/.test(code) ? ["No desactives la comprobación con @ts-ignore o similares."] : []);
}

function formatValue(v) {
  // Con los mismos espacios que lo obtenido (format, en sandboxTools).
  if (Array.isArray(v)) return "[" + v.map(formatValue).join(", ") + "]";
  return v === undefined ? "undefined" : JSON.stringify(v);
}
function addLine(parent, className, text) {
  const div = document.createElement("div");
  div.className = className;
  div.textContent = text;
  parent.appendChild(div);
  return div;
}
function clearResults() {
  $("results").innerHTML = "";
  $("consoleLines").innerHTML = "";
  $("consoleBox").hidden = true;
  closePreview();
  if (typeof updateConsoleDot === "function") updateConsoleDot();
}

function renderConsole(logs, ex, plain) {
  const box = $("consoleLines");
  box.innerHTML = "";
  $("consoleBox").hidden = false;
  $("consoleBox").classList.toggle("is-empty", !logs.length);
  if (!logs.length) {
    const hint = isJava(session.exercise) ? "System.out.println(...)" : isPython(session.exercise) ? "print(...)" : isBash(session.exercise) ? "echo ..." : "console.log(...)";
    addLine(box, "console-hint", hint + " muestra aquí el valor que quieras mirar.");
    return;
  }
  let group = null;
  for (const log of logs) {
    const t = typeof log.test === "number" ? log.test : -1;
    if (!plain && t !== group) {
      group = t;
      addLine(box, "console-group", group < 0 || !ex.tests[group] ? "Al ejecutar tu código" : "Test " + (group + 1) + (ex.tests[group].run && !ex.tests[group].text ? "" : ": " + callText(ex, group)));
    }
    box.append(logNode(log));
  }
}
function callText(ex, i) {
  if (ex.tests[i].text) return ex.tests[i].text;
  if (ex.tests[i].run) return ex.tests[i].run;
  if (ex.tests[i].datos || ex.tests[i].stdin) return pythonTestName(ex.tests[i]).replace(/`/g, "");
  return ex.fn + "(" + ex.tests[i].args.map(formatValue).join(", ") + ")";
}

let running = false;
function syncSubmitButton() {
  const locked = session && session.passed !== null && session.passed !== undefined && currentEditorCode() === session.passed;
  const runBtn = $("runTests"), dockBtn = $("dockSend");
  if (!runBtn || !dockBtn) return;
  runBtn.disabled = running || locked;
  dockBtn.disabled = running || locked;
  runBtn.classList.toggle("is-done", locked);
  dockBtn.classList.toggle("is-done", locked);
  const label = runBtn.querySelector("span");
  if (label) label.textContent = locked ? "Completado" : "Enviar";
  runBtn.setAttribute("aria-label", locked ? "Solución ya enviada y completada" : "Enviar solución");
  dockBtn.setAttribute("aria-label", locked ? "Solución ya enviada y completada" : "Enviar solución");
}
async function runTests() {
  if (running || (session.passed !== null && session.passed !== undefined && currentEditorCode() === session.passed)) return;
  checkDay();
  running = true;
  // Se guarda la sesión, por si se cambia de ejercicio mientras corre.
  const current = session, code = currentEditorCode();
  const id = current.exercise.id;
  const alreadyDone = current.exercise.project ? !!state.solved[id] : current.review ? !!current.reviewed : current.practice ? !!state.solved[id] : !!state.completed[current.date];
  if (!alreadyDone) state.attempts++;
  if (current.review && !current.reviewed) state.review[id].runs++;
  else if (!state.solved[id]) state.runs[id] = (state.runs[id] || 0) + 1;
  saveDraft(code);
  renderHeader();
  clearResults();
  const button = $("runTests");
  setBusy(button, true);
  const out = await runExercise(code, current.exercise, button);
  running = false;
  setBusy(button, false);
  if (current !== session || out.status === "cancelled") return;
  showOutcome(out, code);
  revealResults();
}
// Mientras corre uno, no se puede tocar el otro. El texto del botón cuenta en qué está.
const buttonText = new WeakMap();
function setBusy(button, busy) {
  for (const id of ["runCode", "runTests", "dockRun", "dockSend"]) $(id).disabled = busy;
  if (busy) buttonText.set(button, [...button.childNodes]);
  if (busy) button.textContent = button.id === "runCode" ? "Ejecutando…" : "Comprobando…";
  else button.replaceChildren(...buttonText.get(button));
  button.classList.toggle("is-busy", busy);
  if (!busy) syncSubmitButton();
}
function revealResults() {
  if (typeof openConsole === "function") openConsole();
  if (typeof updateConsoleDot === "function") updateConsoleDot();
  const target = $("previewBox").hidden ? $("results").firstChild : $("previewBox");
  if (!target) return;
  if (target.getBoundingClientRect().top > window.innerHeight * 0.6) {
    target.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
}

// Lenguajes: sin lang es JavaScript; "ts" es TypeScript; "jsx" y "tsx", React;
// "dom" es JavaScript que actúa sobre una página de ejemplo; "web", HTML + CSS + JS juntos;
// "node", para Node (nodo.js); "sql", una consulta (consultas.js);
// "git", órdenes en una terminal (terminal.js); "java", una clase (java.js).
const isReact = ex => ex.lang === "jsx" || ex.lang === "tsx";
const hasPreview = ex => isReact(ex) || ex.lang === "dom" || isPage(ex) || isWeb(ex);
const isTyped = ex => ex.lang === "ts" || ex.lang === "tsx";
function loadTools(ex) {
  if (isPage(ex)) return Promise.resolve();
  return Promise.all([
    loadTypeScript(), // también convierte el JSX y protege bucles en web/dom
    isReact(ex) && loadReact(),
    ex.lang === "tsx" && loadReactTypes()
  ]);
}

// Ejecuta el código con lo que necesita cada lenguaje.
// place: dónde dibujar la vista previa, si no es la de siempre (ver vista.js).
async function runExercise(code, ex, button, place) {
  if (!ex.lang || isNode(ex)) return executeCode(code, ex);
  if (isSql(ex)) return executeSql(code, ex);
  if (isGit(ex)) return executeGit(code, ex);
  if (isBash(ex)) return executeBash(code, ex);
  if (isJava(ex)) { button.textContent = "Compilando…"; return executeJava(code, ex); }
  if (isPython(ex)) { button.textContent = "Ejecutando…"; return executePython(code, ex); }
  button.textContent = isTyped(ex) ? "Comprobando tipos…" : "Preparando…";
  try {
    await loadTools(ex);
  } catch (e) {
    return { status: "no-tools" };
  }
  // Deja que se pinte el botón: la primera vez puede tardar un momento.
  await new Promise(resolve => setTimeout(resolve, 30));
  const types = isTyped(ex) ? checkTypes(code, ex) : null;
  if (types && types.syntax.length) return { status: "load-error", logs: [], message: types.syntax.join("\n") };
  let out;
  if (hasPreview(ex)) {
    const { syntax, compiled } = isWeb(ex) ? compileWeb(code, ex) : isPage(ex) ? { syntax: [], compiled: compilePage(code, ex) } : compileReact(code, ex);
    if (syntax.length) return { status: "load-error", logs: [], message: syntax.join("\n") };
    button.textContent = "Ejecutando…";
    out = await executeReact(compiled, ex, place);
    if (isPage(ex)) out.notes = pageNotes(code, ex.lang);
    else if (isWeb(ex)) out.notes = webNotes(code);
  } else {
    out = await executeCode(typesToJs(code), ex);
  }
  // La línea de un error al ejecutar es la del JavaScript generado: no sirve.
  const noLine = text => text.replace(/ \(línea \d+\)$/, "");
  out.message = noLine(out.message);
  for (const row of out.rows) if (row && row.error) row.error = noLine(row.error);
  return types ? Object.assign(out, { types }) : out;
}

// Lo que impide ejecutar el código: [qué pasó, detalle].
function runFailure(out, ex) {
  switch (out.status) {
    case "no-worker": return ["Este navegador no permite ejecutar el código de forma segura. Prueba con Chrome actualizado."];
    case "no-tools": return ["No pude cargar lo necesario para este ejercicio. La primera vez hace falta conexión: revísala y vuelve a intentar."];
    case "load-error": return [isGit(ex) || isBash(ex) ? "La terminal está vacía." : isJava(ex) ? "Tu código no compila:" : isPython(ex) ? "Tu código de Python tiene un error:" : isSql(ex) ? "Tu consulta tiene un error:" : "Error de sintaxis o al cargar tu código", out.message];
    case "missing": return ["No encontré " + (isReact(ex) && /^[A-Z]/.test(ex.fn) ? "el componente " + ex.fn : "la función " + ex.fn + "()") + ". Revisa el nombre."];
  }
  return null;
}
function showOutcome(out, code) {
  const ex = session.exercise;
  const results = $("results");
  const summary = addLine(results, "result-summary fail", "");
  const failure = runFailure(out, ex), atFault = /^(?:load-error|missing)$/.test(out.status);
  if (!isPage(ex) && !isSql(ex) && !isGit(ex) && (!failure || atFault)) renderConsole(out.logs, ex);
  if (failure) {
    summary.textContent = failure[0];
    if (failure[1]) addLine(results, "test fail", failure[1]);
    if (isSql(ex)) for (const note of out.notes || []) addLine(results, "test-note", note);
    if (atFault) { if (typeof recordAiFailure === "function") recordAiFailure(ex, out, []); feedback("wrong"); offerMistake(out); offerTutor(out, code, []); }
    return;
  }

  const timedOut = out.status === "timeout";
  const passed = out.rows.filter(r => r && r.ok).length;
  const testsOk = !timedOut && passed === ex.tests.length;
  const broken = brokenRules(code, ex, out.mutated);
  const badTypes = out.types ? out.types.errors.length + out.types.checks.filter(c => !c.ok).length : 0;
  const allOk = testsOk && broken.length === 0 && badTypes === 0;
  const alreadyCompleted = ex.project ? !!state.solved[ex.id] : session.review ? !!session.reviewed : session.practice ? !!state.solved[ex.id] : !!state.completed[session.date];

  if (allOk) {
    summary.className = "result-summary ok";
    summary.textContent = alreadyCompleted
      ? "¡Todos los tests pasaron! Ya habías completado este " + (ex.project ? "paso." : session.practice ? "ejercicio." : "desafío.")
      : "¡Todos los tests pasaron! " + (ex.project ? "Etapa completada." : session.practice ? "Ejercicio resuelto." : "Desafío completado.");
  } else if (timedOut) {
    summary.textContent = "Tu código tardó más de " + (isSql(ex) ? SQL_TIMEOUT_MS : isJava(ex) ? JAVA_TIMEOUT_MS : isPython(ex) ? PYTHON_TIMEOUT_MS : TEST_TIMEOUT_MS) / 1000 + " segundos y lo detuve.";
    addLine(results, "test-note", isSql(ex) ? "Suele ser un JOIN sin su ON, que combina todas las filas con todas." : ex.async || hasPreview(ex)
      ? "Puede ser un bucle infinito o una promesa que nunca termina."
      : "Suele ser un bucle infinito: revisa que la condición del bucle llegue a ser falsa.");
  } else if (testsOk && badTypes) {
    summary.textContent = "El código funciona, pero los tipos todavía no están bien.";
  } else if (testsOk) {
    summary.textContent = "Los tests pasan, pero falta cumplir una regla del enunciado:";
  } else {
    summary.textContent = (passed === 1 ? "Pasó 1" : passed ? "Pasaron " + passed : "Pasaron 0") + " de " + ex.tests.length + (ex.tests.length === 1 ? " test" : " tests");
  }

  if (!allOk) offerMistake(out);
  if (ex.tests.length > 1 && !allOk) summary.after(testMeter(ex, out, timedOut));
  for (const note of (isSql(ex) && allOk ? [] : out.notes) || []) addLine(results, "test-note", note);

  // Una sola lista. El primero que falla se ve abierto; los demás, a un toque.
  const list = node("div", "trials");
  let open = true;
  const add = row => { if (row.localName === "details") open = false; list.append(row); };
  for (const message of broken) add(checkRow(false, node("span", "trial-title", node("strong", "", "Regla: "), message)));
  if (out.types) {
    for (const message of out.types.errors) add(checkRow(false, node("code", "trial-title", message)));
    for (const check of out.types.checks) add(checkRow(check.ok, node("span", "trial-title", node("strong", "", "Tipos: "), check.text)));
  }
  ex.tests.forEach((test, i) => {
    const row = out.rows[i];
    if (row) add(testRow(ex, i, row, open));
    else if (timedOut && i === out.stuckTest) add(checkRow(false, testTitle(ex, i), [node("p", "trial-note", "No terminó.")], open));
  });
  const good = [...list.querySelectorAll(":scope > .pass")];
  if (good.length > 4) list.append(passedGroup(good, allOk));
  if (list.childElementCount) results.append(list);
  if (!allOk) {
    if (typeof recordAiFailure === "function") recordAiFailure(ex, out, broken);
    offerTutor(out, code, broken);
  }

  session.passed = allOk ? code : null; // para la revisión con IA y evitar reenvíos idénticos
  syncSubmitButton();
  [...results.querySelectorAll(":scope > :not(.trials), :scope > .trials > .trial")].forEach((row, i) => row.style.setProperty("--i", i)); // aparecen uno a uno
  const { project, stage } = ex, great = project ? stage === project.stages.length - 1 : !session.practice && !state.completed[session.date];
  if (!allOk) feedback("wrong");
  else if (!alreadyCompleted) {
    feedback(great ? "day" : "win");
    throwConfetti(summary, great ? "day" : "big");
  } else {
    buzz("tap");
  }
  if (allOk) markSolved(alreadyCompleted);
}

function markSolved(alreadyCompleted) {
  const { practice, date, exercise } = session;
  let reviewMessage = "";
  if (!exercise.project) state.last[exercise.id] = todayInSaoPaulo();
  if (session.review) {
    if (!session.reviewed) reviewMessage = finishReview(exercise.id, helpsUsed(exercise.id));
    session.reviewed = true;
  } else if (!state.solved[exercise.id]) {
    if (!exercise.project) reviewMessage = scheduleReview(exercise.id, hintsShown() + helpsUsed(exercise.id), state.runs[exercise.id] || 0);
    state.solved[exercise.id] = todayInSaoPaulo();
    if (hintsShown() + helpsUsed(exercise.id) === 0) state.noHints[exercise.id] = true;
    if (state.runs[exercise.id] === 1) state.firstTry[exercise.id] = true;
  }
  // Uno que «Hoy» trajo de nuevo y volvió a costar entra en el repaso.
  else if (!practice && !state.completed[date] && !state.review[exercise.id]) reviewMessage = scheduleReview(exercise.id, hintsShown() + helpsUsed(exercise.id), 0);
  delete state.ayudas[exercise.id];
  talks.delete(exercise.id);
  closeTutor();
  if (!alreadyCompleted && typeof recordAiSolved === "function") recordAiSolved(exercise);
  if (!practice && !state.completed[date]) {
    dayOpen = true; // el resultado queda a la vista
    state.completed[date] = { exerciseId: exercise.id, title: exercise.title };
    state.history.unshift({ date, title: exercise.title, topic: exercise.topic });
    $("dayStamp").classList.add("is-new");
    $("leaf").classList.add("is-new");
  }
  saveState();
  if (reviewMessage) $("results").firstChild.after(addLine($("results"), "test-note", reviewMessage));
  renderHints();
  renderHeader();
  showExplanation();
  checkAchievements();
  if (!practice) planReminders(); // el aviso de hoy ya no hace falta
}

// ===== El desafío de hoy, terminado =====
// Al completarlo se ve el resultado; al volver más tarde, solo el resumen y qué hacer
// después. El enunciado y la solución quedan a un toque.
let dayOpen = false; // se pidió ver el desafío aunque ya esté hecho
function untilTomorrow() {
  const now = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).split(":").map(Number);
  const left = 24 * 60 - now[0] * 60 - now[1], hours = Math.floor(left / 60);
  return hours ? hours + " h " + (left % 60) + " min" : left + " min";
}
function renderDayDone() {
  const { practice, date, exercise } = session, box = $("dayDone"), done = !practice && state.completed[date];
  box.hidden = !done;
  $("view-hoy").classList.toggle("is-day-done", !!done && !dayOpen);
  const tab = document.querySelector(".tab[data-view=hoy]");
  tab.classList.toggle("is-finished", !!state.completed[todayInSaoPaulo()]);
  tab.setAttribute("aria-label", state.completed[todayInSaoPaulo()] ? "Hoy, completado" : "Hoy");
  if (!done) return;
  const { current } = streakInfo(todayInSaoPaulo()), runs = state.runs[exercise.id] || 0;
  const facts = [state.firstTry[exercise.id] ? "A la primera" : runs > 1 ? runs + " envíos" : "", state.noHints[exercise.id] ? "Sin pistas" : ""].filter(Boolean);
  const next = nextExercise(null), stamp = node("span", "day-done-mark");
  stamp.innerHTML = CHECK_ICON;
  const seal = node("div", "day-done-head", stamp, node("div", "", node("h1", "", date === todayInSaoPaulo() ? "Listo por hoy" : "Desafío completado"), node("p", "", exercise.title)));
  const rows = [seal];
  if (facts.length) rows.push(node("p", "day-done-facts", ...facts.map(text => node("span", "", text))));
  rows.push(node("p", "", current > 1 ? "Llevas " + current + " días seguidos. " : "", "El siguiente desafío llega en ", node("strong", "", untilTomorrow()), "."));
  const toggle = actionButton(dayOpen ? "Ocultar el desafío" : "Ver mi solución", "btn is-calm", () => { dayOpen = !dayOpen; renderDayDone(); });
  toggle.setAttribute("aria-expanded", String(dayOpen));
  const train = node("a", "btn", "Entrenar unos minutos");
  train.href = "#entrenar";
  rows.push(train);
  if (next) {
    const topic = TOPIC_BY_EXERCISE.get(next.id), learn = lessonFirst(topic), go = node("a", "btn is-calm", "Seguir la ruta: " + (learn ? topic.title : next.title));
    go.href = learn ? "#leccion/" + topic.id : "#ejercicio/" + next.id;
    rows.push(go);
  }
  if (typeof openAiStudio === "function") rows.push(actionButton("Crear desafío extra con IA", "btn is-calm", () => openAiStudio({ daily: true })));
  rows.push(toggle);
  box.replaceChildren(...rows);
}
setInterval(() => { if (!document.hidden && !$("dayDone").hidden) $("dayDone").querySelector("strong").textContent = untilTomorrow(); }, 30000);

// ===== Cambio de día =====
const IDLE_MS = 10 * 60 * 1000;
let lastActivity = 0;

function checkDay() {
  if (session.practice) {
    renderHeader();
    return;
  }
  if (!running && todayInSaoPaulo() === session.date && !state.daily[session.date]) { // acaba de iniciar sesión
    if (exerciseForDate(session.date) !== session.exercise) goToToday();
    else keepDaily();
  }
  if (running || todayInSaoPaulo() === session.date) return;
  // Si se está trabajando en el desafío, no se lo cambia de golpe: se avisa.
  const working = Date.now() - lastActivity < IDLE_MS;
  if (working) {
    $("dayBanner").hidden = false;
    renderHeader();
  } else {
    goToToday();
  }
}
function goToToday() {
  dayOpen = false;
  session = dailySession();
  renderSession();
  if (currentView === "hoy" && !isLocked()) turnLeaf(); // pasó la medianoche
}

// ===== Practicar =====
function exerciseLink(ex, href) {
  const li = document.createElement("li");
  const a = document.createElement("a");
  const isToday = ex.id === exerciseForDate(todayInSaoPaulo()).id;
  a.href = href || (isToday ? "#hoy" : "#ejercicio/" + ex.id);
  const mark = document.createElement("span");
  mark.className = "state";
  mark.textContent = state.solved[ex.id] ? "✓" : "";
  if (state.solved[ex.id]) {
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", "Resuelto");
  }
  const name = document.createElement("span");
  name.className = "name";
  name.textContent = ex.title;
  const small = document.createElement("small");
  small.textContent = isToday ? "Desafío de hoy" : ex.topic;
  name.appendChild(small);
  a.append(mark, name, levelBadge(ex.difficulty));
  li.appendChild(a);
  return li;
}
// Los de exercises-ia.js no son de la ruta: tienen su grupo, y aparecen cuando
// entran en la rotación diaria.
const isReleased = e => e.origen !== "ia" || e.since <= todayInSaoPaulo();
const newTopic = () => ({ id: "nuevos", title: "Desafíos nuevos", exercises: EXERCISES.filter(e => e.origen === "ia" && isReleased(e)).map(e => e.id) });

// Practicar tiene cientos de ejercicios: cada grupo se dibuja cuando está por verse.
// Los que ya se ven, enseguida; los demás, uno por cuadro, para que desplazarse sea fluido.
const libraryHeights = new Map(), libraryQueue = new Set();
let libraryFrame = 0;
const librarySight = new IntersectionObserver(entries => {
  for (const { isIntersecting, target, boundingClientRect: { top, bottom } } of entries) {
    if (!target.fill || !isIntersecting) continue;
    if (bottom > 0 && top < innerHeight) target.fill();
    else libraryQueue.add(target);
  }
  if (libraryQueue.size && !libraryFrame) libraryFrame = requestAnimationFrame(fillLibrary);
}, { rootMargin: "1600px 0px" });
function fillLibrary() {
  // El más cercano a lo que se ve.
  const far = ul => Math.abs(ul.getBoundingClientRect().top - innerHeight / 2);
  const list = [...libraryQueue].reduce((a, b) => (far(b) < far(a) ? b : a));
  libraryQueue.delete(list);
  if (list.fill) list.fill();
  libraryFrame = libraryQueue.size ? requestAnimationFrame(fillLibrary) : 0;
}
// Al salir se anota cuánto medía cada grupo: al volver, la página queda en el mismo lugar.
function clearLibrary() {
  librarySight.disconnect();
  libraryQueue.clear();
  cancelAnimationFrame(libraryFrame);
  libraryFrame = 0;
  const lists = [...$("libraryList").querySelectorAll("ul")].filter(ul => !ul.fill);
  for (const ul of lists) if (ul.offsetHeight) libraryHeights.set(ul.key, ul.offsetHeight);
  $("libraryList").replaceChildren();
}
function renderLibrary() {
  renderTrainCard();
  if (typeof renderAiExercisesList === "function") renderAiExercisesList();
  renderReviews();
  const { topic: { value: topic }, level: { value: level }, status: { value: status } } = $("filters").elements;
  // El filtro puede ser un tema o una etapa entera ("etapa-0", "etapa-1").
  const stage = topic.startsWith("etapa-") ? RUTA[topic.slice(6)] : null;
  const topics = stage ? stage.topics : [newTopic(), ...TOPICS].filter(t => !topic || t.id === topic);
  const matches = e => (!level || e.difficulty === level) && (!status || (status === "resuelto") === !!state.solved[e.id]);
  let total = 0, solved = 0;
  const groups = [];
  for (const t of topics) {
    const list = byLevel(t.exercises || []).map(id => EXERCISE_BY_ID.get(id)).filter(matches);
    if (!list.length) continue;
    const done = solvedCount(list.map(e => e.id));
    total += list.length;
    solved += done;
    const section = document.createElement("section");
    section.className = "library-group";
    section.dataset.paper = paperOfStage(stageOfTopic(t));
    const h = document.createElement("h2");
    const count = document.createElement("span");
    count.textContent = done + " de " + list.length;
    h.append(t.title, count);
    const ul = document.createElement("ul");
    ul.className = "exercise-list";
    ul.fill = () => { // con la misma altura que va a tener, para que la página no salte
      ul.append(...list.map(e => exerciseLink(e)));
      ul.style.minHeight = "";
      ul.fill = null;
    };
    ul.key = t.id + "|" + level + "|" + status + "|" + innerWidth;
    ul.style.minHeight = (libraryHeights.get(ul.key) || list.length * 71) + "px";
    section.append(h, ul);
    groups.push(section);
  }
  $("libraryList").replaceChildren(...groups);
  librarySight.disconnect();
  libraryQueue.clear();
  cancelAnimationFrame(libraryFrame);
  libraryFrame = 0;
  // Lo primero, ya mismo: al cambiar un filtro no hay un instante en blanco.
  let rows = 0;
  for (const { lastChild: list } of groups) {
    if (rows < 12) list.fill();
    else librarySight.observe(list);
    rows += list.children.length;
  }
  const all = EXERCISES.filter(isReleased), ready = solvedCount(all.map(e => e.id));
  $("practiceDone").textContent = ready;
  $("practiceTotal").textContent = "de " + all.length + " ejercicios resueltos";
  $("practiceMeter").style.setProperty("--part", (ready / all.length) * 100 + "%");
  $("libraryCount").textContent = total
    ? total + (total === 1 ? " ejercicio, " : " ejercicios, ") + solved + (solved === 1 ? " resuelto" : " resueltos")
    : "No hay ejercicios con esos filtros. Prueba con otra dificultad o estado.";
}
$("filterTopic").append(new Option("Todos los temas", ""), ...(newTopic().exercises.length ? [new Option("Desafíos nuevos", "nuevos")] : []), ...RUTA.map((stage, i) => {
  const group = document.createElement("optgroup");
  const topics = stage.topics.filter(t => (t.exercises || []).length);
  group.label = stage.stage.split(" · ")[1];
  group.append(new Option("Todo " + group.label, "etapa-" + i), ...topics.map(t => new Option(t.title, t.id)));
  return topics.length ? group : "";
}));
$("filters").addEventListener("change", renderLibrary);

// ===== Ruta =====
const openTopics = new Set();

// Una línea que dice en qué va el tema: primero la lección, después la práctica.
function topicNote(topic, { learned, exercises, solved, part }) {
  const steps = (LESSONS[topic.id] || []).length, step = state.lessonSteps[topic.id];
  if (part === 1) return "Completo";
  const practice = exercises === 1 ? "1 ejercicio" : exercises + " ejercicios";
  if (learned) return solved ? "Lección terminada. Practicaste " + solved + " de " + exercises : "Lección terminada. Ahora, " + practice;
  if (step) return "Lección: vas por el paso " + (step + 1) + " de " + steps;
  if (solved) return "Falta la lección. Practicaste " + solved + " de " + exercises;
  return "Lección de " + steps + " pasos" + (exercises ? " y " + practice : "");
}
function topicElement(topic) {
  const progress = routeProgress([topic]);
  const details = document.createElement("details");
  details.className = "topic" + (progress.part === 1 ? " is-done" : "");
  details.open = openTopics.has(topic.id);
  details.addEventListener("toggle", () => {
    openTopics[details.open ? "add" : "delete"](topic.id);
    fill();
  });
  const summary = document.createElement("summary");
  const stop = document.createElement("span");
  stop.className = "stop";
  stop.style.setProperty("--part", progress.part * 100 + "%");
  stop.innerHTML = CHECK_ICON;
  summary.append(stop, node("span", "name", topic.title, node("small", "", topicNote(topic, progress))));
  details.append(summary);
  // Lo de dentro se crea al abrirlo: son miles de elementos que casi nunca se ven.
  const fill = () => { if (details.children.length === 1) details.append(topicBody(topic)); };
  summary.addEventListener("click", fill); // antes que «toggle», para que ya esté al desplegarse
  if (details.open) fill();
  return details;
}
function topicBody(topic) {
  const body = node("div", "topic-body"), exercises = topic.exercises || [], steps = LESSONS[topic.id];
  if (steps) {
    const done = lessonDone(topic.id), step = state.lessonSteps[topic.id] || 0;
    const go = linkButton(done ? "Repasar la lección" : step ? "Seguir la lección" : "Empezar la lección", "#leccion/" + topic.id);
    if (!done) go.classList.add("btn-main");
    // Los pasos, por su nombre: se ve qué se aprende antes de entrar.
    const plan = node("ol", "lesson-plan", ...steps.map((s, i) => node("li", done || i < step ? "is-done" : "", s.title)));
    body.append(node("section", "", node("h4", "", "Aprende"), node("p", "", topic.lesson), plan, go));
  } else {
    // Un tema sin lección por pasos muestra aquí su ejemplo.
    const pre = document.createElement("pre");
    highlightInto(pre, topic.code, topic.lang);
    body.append(node("p", "", topic.lesson), pre);
    if (!exercises.length) body.append(manualCheck(topic, "Ya lo entendí"));
  }
  if (exercises.length) {
    const list = node("ul", "exercise-list", ...byLevel(exercises).map(id => exerciseLink(EXERCISE_BY_ID.get(id))));
    body.append(node("section", "", node("h4", "", "Practica"), ...(lessonFirst(topic) ? [node("p", "muted", "Después de la lección: ahí se explica lo que piden.")] : []), list));
  }
  return body;
}
function manualCheck(topic, text) {
  const label = document.createElement("label");
  label.className = "check";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = "tema-" + topic.id;
  input.checked = !!state.topics[topic.id];
  input.addEventListener("change", () => {
    if (input.checked) state.topics[topic.id] = true;
    else delete state.topics[topic.id];
    saveState();
    checkAchievements();
    renderRuta();
    $(input.id).focus({ preventScroll: true });
  });
  label.append(input, document.createTextNode(text));
  return label;
}
function renderRuta() {
  const next = nextExercise(null);
  $("rutaNext").hidden = !next;
  if (next) {
    // En un tema sin empezar, primero va la lección.
    const topic = TOPIC_BY_EXERCISE.get(next.id);
    const learn = lessonFirst(topic);
    $("rutaNext").textContent = learn ? (state.lessonSteps[topic.id] ? "Seguir la lección: " : "Empezar la lección: ") + topic.title : "Seguir con: " + next.title;
    $("rutaNext").href = learn ? "#leccion/" + topic.id : "#ejercicio/" + next.id;
  }
  $("coursesNote").textContent = CURSOS.map(c => c.title).join(", ").replace(/, (?=[^,]*$)/, " y ");
  $("rutaIndex").replaceChildren(...RUTA.map(stage => {
    const { part } = routeProgress(stage.topics);
    const button = actionButton(stage.stage.split(" · ")[1], "", () => $("curso-" + stage.id).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    button.dataset.paper = paperOfStage(stage);
    button.append(node("small", "", part === 1 ? "Listo" : Math.floor(100 * part) + " %"));
    return button;
  }));
  $("rutaStages").replaceChildren(...RUTA.map(stage => {
    const div = document.createElement("div");
    div.className = "stage";
    div.id = "curso-" + stage.id;
    div.style.setProperty("--rows", stage.topics.length);
    const h = document.createElement("h2");
    h.textContent = stage.stage.split(" · ")[1];
    const goal = document.createElement("p");
    goal.textContent = stage.goal;
    const progress = routeProgress(stage.topics);
    const text = node("p", "progress-text", progressText(progress));
    div.dataset.paper = paperOfStage(stage);
    const bar = node("i");
    bar.style.setProperty("--part", progress.part * 100 + "%");
    div.append(node("header", "stage-head", iconMark(STAGE_ICONS[stage.id].icon), h, goal, node("div", "meter", bar), text, levelLink(stage)), ...stage.topics.flatMap(t => [...(stage.groups && stage.groups[t.id] ? [node("h3", "", stage.groups[t.id])] : []), topicElement(t)]));
    const projects = PROJECTS.filter(p => (stage.projects || []).includes(p.id));
    if (projects.length) div.append(node("h3", "", "Proyectos"), node("ul", "exercise-list", ...projects.map(projectLink)));
    return div;
  }));
}

// ===== Historial =====
function renderHistory() {
  renderHeader();
  renderProtector();
  renderStrength();
  renderCalendar();
  renderAchievements();
  if (typeof renderAiMemoryPanel === "function") renderAiMemoryPanel();
  $("historyList").replaceChildren(...state.history.map(item => {
    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = item.title;
    const right = document.createElement("span");
    right.className = "when";
    right.textContent = dayFormat.format(new Date(dayNumber(item.date) * 86400000));
    li.append(left, right);
    return li;
  }));
  $("historyEmpty").style.display = state.history.length ? "none" : "";
}

// ===== Navegación =====
// La sección va en la dirección (#practicar, #ejercicio/fizzbuzz…), así el
// botón "atrás" del celular funciona y la página se puede recargar.
const scrollByView = {};
let currentView = "hoy";
let openNote = ""; // la nota del cuaderno abierta
let practiceOrigin = "practicar"; // desde dónde se abrió el ejercicio

function route() {
  const [name, id] = location.hash.slice(1).split("/");
  let exercise = name === "ejercicio" || name === "repaso" ? EXERCISE_BY_ID.get(id) : null;
  // Un repaso solo se abre si toca hoy; si no, el enlace lleva a la práctica.
  const inReview = !!exercise && session.review && session.exercise.id === id;
  const review = name === "repaso" && !!exercise && (inReview || dueReviews().includes(id));
  if (review) exercise = inReview ? session.exercise : reviewExercise(id);
  const lesson = name === "leccion" && Object.hasOwn(LESSONS, id);
  const project = name === "proyecto" && PROJECTS.some(p => p.id === id);
  const train = (name === "entrenar" && (!id || Object.hasOwn(LESSONS, id))) || (name === "nivel" && RUTA.some(s => s.id === id));
  const note = name === "cuaderno" && !!state.notes[id];
  const course = name === "curso" && CURSOS.some(c => c.id === id);
  const view = course ? "curso" : name === "cursos" || name === "curso" ? "cursos" : note ? "nota" : name === "cuaderno" ? "cuaderno" : exercise ? "ejercicio" : lesson ? "leccion" : project ? "proyecto" : train ? "entrenar" : ["practicar", "ruta", "historial"].includes(name) ? name : "hoy";
  if (exercise && (currentView === "practicar" || currentView === "ruta")) practiceOrigin = currentView;
  const from = currentView;
  if (exercise && currentView === "leccion") practiceOrigin = "ruta";
  if (exercise && currentView === "entrenar") practiceOrigin = "practicar";
  if (!exercise && !lesson && !train) leaveTraining();
  if (exercise && exercise.project) practiceOrigin = "proyecto/" + exercise.project.id;
  else if (exercise && practiceOrigin.startsWith("proyecto")) practiceOrigin = "practicar";
  if (currentView === "nota") {
    stopSnippet();
    stopWebPage();
    closePreview();
    if (openNote !== id) dropEmptyNote(openNote);
    $("notebook").replaceChildren();
  }
  openNote = note ? id : "";
  if (currentView === "proyecto") {
    closePreview();
    $("projectBody").replaceChildren();
  }
  if (currentView === "leccion") {
    stopSnippet();
    closePreview();
    $("lessonBody").replaceChildren();
  }

  if (exercise) {
    if (!session.practice || session.exercise !== exercise || !!session.review !== review) {
      session = { practice: true, review, date: null, exercise };
      renderSession();
    } else renderLearnFirst(); // puede que vuelva de la lección
  } else if (lesson) {
    openTopics.add(id); // al volver a la ruta, el tema sigue abierto
    if (currentView === "curso" || currentView === "ruta") lessonOrigin = currentView === "curso" ? "curso/" + lastCourse : "ruta";
    $("lessonBack").href = "#" + lessonOrigin;
    $("lessonBack").lastElementChild.textContent = lessonOrigin === "ruta" ? "Ruta" : "Curso";
    renderLesson(id);
  } else if (project) {
    renderProject(id);
  } else if (train) {
    renderTraining(name === "nivel" ? "nivel" : id ? "tema" : "dia", id);
  } else if (view === "hoy") {
    if (session.practice) goToToday();
    else checkDay();
  } else if (note) renderNote(id);
  else if (view === "cuaderno") renderNotebook();
  else if (course) renderCourse(id);
  else if (view === "cursos") renderCourses();
  else if (view === "practicar") renderLibrary();
  else if (view === "ruta") renderRuta();
  else renderHistory();
  renderHeader();

  document.body.dataset.view = view;
  if (typeof closeIde === "function") closeIde();
  document.body.dataset.paper = exercise ? paperOfExercise(exercise) : lesson ? paperOfStage(stageOfTopic(TOPICS.find(t => t.id === id)))
    : project ? paperOfStage(projectStage(PROJECTS.find(p => p.id === id)))
    : train && id ? paperOfStage(RUTA.find(s => s.id === id) || stageOfTopic(TOPICS.find(t => t.id === id))) : course ? coursePaper(CURSOS.find(c => c.id === id)) : VIEW_PAPER[view];
  updateThemeColor();
  const section = exercise ? "hoy" : note ? "cuaderno" : course ? "cursos" : view;
  const tab = note || view === "cuaderno" ? "practicar" : course || view === "cursos" ? "ruta" : train ? (name === "nivel" ? "ruta" : "practicar") : lesson || project || (exercise && exercise.project) ? "ruta" : exercise ? practiceOrigin : view;
  if (currentView === "practicar" && view !== "practicar") clearLibrary(); // antes de ocultarla: todavía se puede medir
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("is-active", v.id === "view-" + section));
  document.querySelectorAll(".tab").forEach(t => {
    t.classList.toggle("is-active", t.dataset.view === tab);
    if (t.dataset.view === tab) document.querySelector(".nav").style.setProperty("--tab", VIEW_ORDER.indexOf(tab));
    if (t.dataset.view === tab) t.setAttribute("aria-current", "page");
    else t.removeAttribute("aria-current");
  });
  // Las listas recuerdan su posición; un ejercicio se abre desde arriba.
  if (view !== currentView || exercise || lesson || project || train || note || course) window.scrollTo(0, exercise || lesson || project || train || note || (course && lastCourse !== id) ? 0 : scrollByView[view] || 0);
  if (course) lastCourse = id;
  currentView = view;
  if (isLocked()) return;
  // Las secciones grandes se vuelven a dibujar al entrar: guardarlas ocultas solo ocupa memoria.
  if (from !== view && (from === "ruta" || from === "cursos")) $(from === "ruta" ? "rutaStages" : "courses").replaceChildren();
  restSoon(exercise || lesson || project || note ? 0 : 90000);
  if (from !== view || (exercise && routed)) slideIn($("view-" + section), direction(from, view));
  routed = true;
  if (view === "hoy") turnLeaf();
}
let lessonOrigin = "ruta"; // desde dónde se abrió la lección
let lastCourse = ""; // al volver de una lección, el curso sigue donde estaba
let routed = false; // la primera sección aparece sin correrse
window.addEventListener("hashchange", route);
window.addEventListener("scroll", () => { scrollByView[currentView] = window.scrollY; }, { passive: true });
$("practiceBack").addEventListener("click", () => { location.hash = practiceOrigin; });

// ===== Editor =====
let webFiles = { html: "", css: "", js: "" }, activeWebFile = "html";
const WEB_FILE_NAMES = { html: "index.html", css: "styles.css", js: "app.js" };
function activeEditorLang() {
  if (!session || !session.exercise) return undefined;
  return isWeb(session.exercise) ? activeWebFile : session.exercise.lang;
}
function currentEditorCode() {
  if (session && session.exercise && isWeb(session.exercise)) {
    return packWebFiles({ ...webFiles, [activeWebFile]: editor.value });
  }
  return editor.value;
}
function syncWebTabsUi() {
  $("editorFile").textContent = WEB_FILE_NAMES[activeWebFile] || "index.html";
  for (const btn of $("ideFileTabs").querySelectorAll(".ide-file-tab")) {
    const on = btn.dataset.file === activeWebFile;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-selected", String(on));
  }
  renderSymbols(SYMBOLS[activeWebFile] ? activeWebFile : "js");
}
function loadWebSession(packed) {
  webFiles = unpackWebFiles(packed);
  activeWebFile = "html";
  $("ideFileTabs").hidden = false;
  editor.value = webFiles.html;
  syncWebTabsUi();
}
function switchWebTab(file) {
  if (!WEB_FILE_NAMES[file] || file === activeWebFile) return;
  webFiles[activeWebFile] = editor.value;
  activeWebFile = file;
  editor.value = webFiles[file];
  syncWebTabsUi();
  shownLines = [];
  refreshEditor();
  editor.focus();
}
$("ideFileTabs").addEventListener("click", e => {
  const btn = e.target.closest(".ide-file-tab");
  if (!btn) return;
  buzz("tick");
  switchWebTab(btn.dataset.file);
});

editor.addEventListener("input", () => {
  lastActivity = Date.now();
  if (session && isWeb(session.exercise)) webFiles[activeWebFile] = editor.value;
  refreshEditor();
  saveDraft(currentEditorCode(), saveSoon);
});
// Va antes que el Tab de abajo: con la lista abierta, Tab elige.
editor.codeLayer = $("codeColors");
attachSuggest(editor, () => {
  const { exercise } = session, react = /x$/.test(exercise.lang || ""), curLang = activeEditorLang();
  const html = isWeb(exercise) ? (activeWebFile === "html" ? editor.value : webFiles.html) : exercise.html;
  return { lang: curLang === "dom" || curLang === "js" || isNode(exercise) ? undefined : curLang, node: isNode(exercise), html, base: exercise.base, page: react || exercise.lang === "dom" || (isWeb(exercise) && activeWebFile === "js"), network: true, fn: exercise.fn, types: parameterTypes(exercise) };
});
editor.addEventListener("keydown", e => {
  if (e.key === "Tab") {
    e.preventDefault();
    insertAtCursor("  ");
  }
});

$("runTests").addEventListener("click", runTests);
$("hintBtn").addEventListener("click", () => {
  const { practice, date, exercise } = session;
  const shown = hintsShown();
  if (shown >= exercise.hints.length) return;
  if (practice) {
    practiceRecord().hints = shown + 1;
  } else {
    state.hintsUsed[date] = shown + 1;
    state.draftIds[date] = exercise.id;
  }
  saveState();
  renderHints();
  openConsole();
  updateConsoleDot();
});

// ===== IDE a pantalla completa y consola deslizable (estilo Android LeetCode) =====
function setIdeBrief(open) {
  const body = $("ideBriefBody"), toggle = $("ideBriefToggle");
  if (!body || !toggle) return;
  body.hidden = !open;
  toggle.setAttribute("aria-expanded", String(!!open));
  if (open && document.body.classList.contains("is-console")) closeConsole();
}
function renderIdeBrief() {
  const { exercise } = session;
  const title = $("ideBriefTitle"), desc = $("ideBriefDesc"), example = $("ideBriefExample");
  if (!title || !desc || !example) return;
  title.textContent = exercise.title;
  if (exercise.description.includes("\n") || hasMarks(exercise)) describeStage(desc, exercise.description);
  else desc.textContent = exercise.description;
  highlightInto(example, exercise.example.replace(/ {2,}\/\//g, "  //"), exercise.lang);
  example.hidden = !exercise.example;
  const htmlBox = $("ideBriefHtml"), htmlCode = $("ideBriefHtmlCode");
  htmlBox.hidden = !exercise.html;
  htmlBox.open = false;
  if (exercise.html) highlightInto(htmlCode, exercise.html, "html");
  const tablesBox = $("ideBriefTables"), tablesList = $("ideBriefTablesList");
  tablesBox.hidden = !isSql(exercise);
  tablesBox.open = false;
  tablesList.replaceChildren(...(isSql(exercise) ? baseTables(exercise.base) : []));
  setIdeBrief(false);
}
function openIde(withConsole) {
  if (document.body.classList.contains("is-day-done")) return;
  document.body.classList.add("is-ide");
  $("tabProblem").classList.remove("is-active");
  $("tabProblem").setAttribute("aria-pressed", "false");
  $("tabCode").classList.add("is-active");
  $("tabCode").setAttribute("aria-pressed", "true");
  if (withConsole) openConsole();
  if (typeof updateThemeColor === "function") updateThemeColor();
}
function closeIde() {
  const wasOpen = document.body.classList.contains("is-ide");
  document.body.classList.remove("is-ide", "is-console");
  setIdeBrief(false);
  $("consoleToggle").setAttribute("aria-expanded", "false");
  $("tabProblem").classList.add("is-active");
  $("tabProblem").setAttribute("aria-pressed", "true");
  $("tabCode").classList.remove("is-active");
  $("tabCode").setAttribute("aria-pressed", "false");
  if (document.activeElement === editor) editor.blur();
  if (wasOpen && typeof updateThemeColor === "function") updateThemeColor();
}
function openConsole() {
  if (document.body.classList.contains("is-day-done")) return;
  if (!document.body.classList.contains("is-ide")) openIde();
  setIdeBrief(false);
  document.body.classList.add("is-console");
  $("consoleToggle").setAttribute("aria-expanded", "true");
  if (typeof sizeTry === "function") sizeTry();
}
function closeConsole() {
  document.body.classList.remove("is-console");
  $("consoleToggle").setAttribute("aria-expanded", "false");
}
function updateConsoleDot() {
  const dot = $("consoleDot");
  if (!dot) return;
  const ok = !!$("results").querySelector(".result-summary.ok");
  const bad = !!$("results").querySelector(".result-summary.fail, .trial.fail, .test.fail");
  const any = ok || bad || $("results").childElementCount > 0 || $("hintsBox").childElementCount > 0 || !$("tutorPanel").hidden || !$("previewBox").hidden;
  dot.hidden = !any;
  dot.classList.toggle("is-ok", ok);
  dot.classList.toggle("is-bad", !ok && bad);
}
$("openIde").addEventListener("click", () => { buzz("tap"); openIde(); });
$("tabCode").addEventListener("click", () => { buzz("tap"); openIde(); });
$("tabProblem").addEventListener("click", () => { buzz("tap"); closeIde(); });
$("ideClose").addEventListener("click", () => { buzz("tap"); closeIde(); });
$("ideBriefToggle").addEventListener("click", () => { buzz("tap"); setIdeBrief($("ideBriefBody").hidden); });
$("ideBriefFull").addEventListener("click", () => { buzz("tap"); closeIde(); });
$("ideHelp").addEventListener("click", () => { buzz("tap"); openConsole(); });
$("consoleToggle").addEventListener("click", () => {
  buzz("tap");
  if (document.body.classList.contains("is-console")) closeConsole();
  else openConsole();
});
$("consoleClose").addEventListener("click", () => { buzz("tap"); closeConsole(); });

$("goToday").addEventListener("click", () => {
  goToToday();
  window.scrollTo(0, 0);
});

// ===== Aviso con acción (deshacer) =====
let toastTimer;
function showToast(text, actionLabel, action) {
  $("toastText").textContent = text;
  $("toastAction").hidden = !action;
  if (!action) actionLabel = "";
  $("toastAction").textContent = actionLabel;
  $("toastAction").onclick = () => { hideToast(); action(); };
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 10000);
}
function hideToast() {
  clearTimeout(toastTimer);
  $("toast").hidden = true;
}

function setCode(code) {
  if (session && isWeb(session.exercise)) {
    if (isPackedWeb(code)) {
      webFiles = unpackWebFiles(code);
      editor.value = webFiles[activeWebFile];
    } else {
      webFiles[activeWebFile] = code;
      editor.value = code;
    }
    saveDraft(currentEditorCode());
    shownLines = [];
    refreshEditor();
    return;
  }
  editor.value = code;
  saveDraft(code);
  refreshEditor();
  syncTerminal(code);
}
$("resetCode").addEventListener("click", () => {
  const previous = currentEditorCode();
  if (previous === session.exercise.starter) return;
  setCode(session.exercise.starter);
  showToast("Código reiniciado.", "Deshacer", () => setCode(previous));
});

// ===== Barra de símbolos =====
// Los pares dejan el cursor en el medio o envuelven el texto seleccionado.
const SYMBOLS = {
  js: [
    ["{ }", "{", "}"], ["( )", "(", ")"], ["[ ]", "[", "]"], ["=>", "=> "], [";", ";"], ["=", "="],
    ['" "', '"', '"'], ["` `", "`", "`"], [".", "."], [",", ","], [":", ": "], ["?", "?"], ["|", "|"], ["<", "<"], [">", ">"], ["+", "+"], ["-", "-"],
    ["*", "*"], ["/", "/"], ["%", "%"], ["!", "!"], ["&&", "&& "], ["||", "|| "], ["$", "$"]
  ],
  java: [["{ }", "{", "}"], ["( )", "(", ")"], ['" "', '"', '"'], [";", ";"], ["=", " = "], [".", "."], [",", ", "], ["[ ]", "[", "]"], ["< >", "<", ">"], ["->", " -> "], ["==", " == "], ["' '", "'", "'"], ["!", "!"], ["<", " < "], [">", " > "], ["+", "+"], ["-", "-"], ["*", "*"], ["/", "/"], ["%", "%"], ["&&", " && "], ["||", " || "], [":", ":"], ["?", "?"], ["@", "@"], ["_", "_"]],
  html: [["< >", "<", ">"], ["</ >", "</", ">"], ['=" "', '="', '"'], ["/", "/"], ["-", "-"], ["#", "#"], [".", "."], [":", ":"], ["!", "!"], ["{ }", "{", "}"], [";", ";"]],
  sql: [["( )", "(", ")"], ["' '", "'", "'"], [",", ", "], [";", ";"], ["*", "*"], ["=", " = "], [".", "."], [">", " > "], ["<", " < "], ["%", "%"], ["_", "_"], ["+", " + "], ["-", " - "], ["/", " / "], ["||", " || "], ["<>", " <> "]],
  css: [["{ }", "{", "}"], [":", ": "], [";", ";"], [".", "."], ["#", "#"], ["-", "-"], ["px", "px"], ["rem", "rem"], ["%", "%"], ["( )", "(", ")"], [",", ", "], [">", " > "], ["@", "@"], ["*", "*"], ['" "', '"', '"']],
  python: [["( )", "(", ")"], ["[ ]", "[", "]"], ["{ }", "{", "}"], [":", ":"], ["=", " = "], ["==", " == "], ["!=", " != "], ['" "', '"', '"'], ["' '", "'", "'"], ["_", "_"], ["#", "# "], [".", "."], [",", ", "], ["+", "+"], ["-", "-"], ["*", "*"], ["/", "/"], ["%", "%"]],
  bash: [["|", " | "], [">", " > "], [">>", " >> "], ["&&", " && "], ['" "', '"', '"'], ["' '", "'", "'"], ["-", "-"], ["/", "/"], ["$", "$"], ["*", "*"], [".", "."], ["~", "~"], ["$( )", "$(", ")"], ["[[ ]]", "[[ ", " ]]"], ["{ }", "{", "}"], ["(( ))", "((", "))"], [";", ";"], ["=", "="], ["#", "# "], ["||", " || "], ["<", " < "]]
};
function insertAtCursor(before, after = "", field = editor) {
  const { selectionStart: start, selectionEnd: end } = field;
  const text = before + field.value.slice(start, end) + after;
  field.focus({ preventScroll: true });
  // execCommand mantiene el "deshacer" del teclado; setRangeText es la alternativa.
  if (!document.execCommand("insertText", false, text)) {
    field.setRangeText(text, start, end, "end");
    field.dispatchEvent(new Event("input"));
  }
  if (after) field.setSelectionRange(start + before.length, end + before.length);
}
function moveCursor(delta, field = editor) {
  const base = delta < 0 ? field.selectionStart : field.selectionEnd;
  const pos = Math.max(0, Math.min(field.value.length, base + delta));
  field.focus({ preventScroll: true });
  field.setSelectionRange(pos, pos);
}
function addSymbol(bar, label, name, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "symbol";
  button.textContent = label;
  button.setAttribute("aria-label", name);
  // Evita que el editor pierda el foco y se cierre el teclado del celular.
  button.addEventListener("mousedown", e => e.preventDefault());
  button.addEventListener("click", action);
  bar.appendChild(button);
}
let symbolsFor = "";
function renderSymbols(kind) {
  if (symbolsFor === kind) return;
  symbolsFor = kind;
  fillSymbols($("symbolBar"), kind, editor);
  $("symbolBar").scrollLeft = 0;
}
function fillSymbols(bar, kind, field) {
  bar.replaceChildren();
  addSymbol(bar, "←", "Mover el cursor a la izquierda", () => moveCursor(-1, field));
  addSymbol(bar, "→", "Mover el cursor a la derecha", () => moveCursor(1, field));
  addSymbol(bar, "Tab", "Insertar sangría", () => insertAtCursor("  ", "", field));
  for (const [label, before, after] of SYMBOLS[kind]) addSymbol(bar, label, "Insertar " + label, () => insertAtCursor(before, after, field));
}

// ===== Escribir con el teclado en pantalla =====
// Mientras se escribe, la navegación deja lugar a la barra de símbolos.
const touch = matchMedia("(pointer: coarse)");
const viewport = window.visualViewport;
let fullHeight = 0, fullWidth = 0, keyboardOpen = false;

editor.addEventListener("focus", () => {
  if (touch.matches) {
    document.body.classList.add("is-typing");
    if (typeof closeConsole === "function") closeConsole();
  }
});
editor.addEventListener("blur", () => document.body.classList.remove("is-typing"));
function onViewportResize() {
  if (viewport.width !== fullWidth) { // giró la pantalla
    fullWidth = viewport.width;
    fullHeight = 0;
  }
  fullHeight = Math.max(fullHeight, viewport.height);
  // Donde el teclado tapa la página en lugar de achicarla (iOS), se sube la barra.
  const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
  document.documentElement.style.setProperty("--keyboard", covered + "px");
  const open = viewport.height < fullHeight * 0.75;
  // Android cierra el teclado con "atrás" sin quitar el foco: se lo quita aquí.
  if (keyboardOpen && !open && touch.matches && document.body.classList.contains("is-typing")) document.activeElement.blur();
  keyboardOpen = open;
}
if (viewport) {
  viewport.addEventListener("resize", onViewportResize);
  viewport.addEventListener("scroll", onViewportResize);
  onViewportResize();
}

// ===== Tema =====
const THEME_KEY = "desafio-diario-tema";
const darkSystem = matchMedia("(prefers-color-scheme: dark)");
// La barra de estado del celular acompaña al fondo de la sección.
// El mismo color que --bg en styles.css, en el formato que entiende el teléfono.
function mixHex(a, b, part) {
  const canvas = new OffscreenCanvas(1, 1).getContext("2d");
  canvas.fillStyle = `color-mix(in oklab, ${a} ${part * 100}%, ${b})`;
  canvas.fillRect(0, 0, 1, 1);
  return "#" + [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).map(n => n.toString(16).padStart(2, "0")).join("");
}
function updateThemeColor() {
  const value = (name, element = document.documentElement) => getComputedStyle(element).getPropertyValue(name).trim();
  if (introOn) { updateSystemBars("#16171d", "#16171d"); return; } // al terminar la bienvenida se vuelve a llamar
  const ideChrome = document.body.classList.contains("is-ide") && value("--ide-chrome", document.body);
  const color = ideChrome && ideChrome.startsWith("#") ? ideChrome : mixHex(value("--papel", document.body), value("--base"), parseFloat(value("--t-bg", document.body)) / 100);
  document.querySelector("meta[name=theme-color]").content = color;
  updateSystemBars(color, color);
}
function currentTheme() {
  return document.documentElement.dataset.theme || "sistema";
}
function setTheme(theme) {
  if (theme === "sistema") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch (err) { /* sin persistencia */ }
  showTheme();
}
function showTheme() {
  $("themePicker").querySelector("[value=" + currentTheme() + "]").checked = true;
  // En el acceso, un solo botón: ofrece el modo contrario al que se ve.
  const dark = currentTheme() === "sistema" ? darkSystem.matches : currentTheme() === "oscuro";
  $("gateTheme").classList.toggle("is-dark", dark);
  $("gateThemeText").textContent = dark ? "Modo claro" : "Modo oscuro";
  updateThemeColor();
}
$("themePicker").addEventListener("change", e => setTheme(e.target.value));
$("gateTheme").addEventListener("click", () => setTheme($("gateTheme").classList.contains("is-dark") ? "claro" : "oscuro"));
darkSystem.addEventListener("change", showTheme);
showTheme();

session = dailySession();
renderSession();
initProgress();
route();
initLife();
initSuggest();
initOrder();
initTutor();
if (typeof initAiStudio === "function") initAiStudio();
if (typeof initAiMemoryUi === "function") initAiMemoryUi();
initTry();
initCloud();
initAndroid();
initReminder();
setInterval(checkDay, 30000);
window.addEventListener("focus", checkDay);
window.addEventListener("pageshow", checkDay);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkDay(); });
