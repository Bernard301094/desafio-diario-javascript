"use strict";
/* Racha, logros, calendario y copia de seguridad. Usa el estado y las
   utilidades de app.js, que llama a initProgress() al arrancar. */

// ===== Racha con protector =====
// Cada semana, de lunes a domingo, el primer día sin completar no corta la
// racha: queda protegido. Se deduce de las fechas completadas, sin guardar nada.
const weekOf = day => Math.floor((day + 3) / 7); // el día 0 (1970-01-01) fue jueves

function streakInfo(todayStr) {
  const today = dayNumber(todayStr);
  const info = { current: 0, best: 0, protectedDays: new Set(), usedThisWeek: null };
  const dates = Object.keys(state.completed).sort();
  if (!dates.length) return info;
  let protectedWeek = null;
  for (let day = dayNumber(dates[0]); day <= today; day++) {
    const date = dateFromDayNumber(day);
    if (state.completed[date]) {
      info.current++;
      info.best = Math.max(info.best, info.current);
    } else if (day === today) {
      break; // el día de hoy todavía se puede completar
    } else if (info.current > 0 && protectedWeek !== weekOf(day)) {
      protectedWeek = weekOf(day);
      info.protectedDays.add(date);
      if (protectedWeek === weekOf(today)) info.usedThisWeek = date;
    } else {
      info.current = 0;
    }
  }
  return info;
}
function bestWeek() {
  const weeks = {};
  let best = 0;
  for (const date of Object.keys(state.completed)) {
    const week = weekOf(dayNumber(date));
    weeks[week] = (weeks[week] || 0) + 1;
    best = Math.max(best, weeks[week]);
  }
  return best;
}

// ===== Logros =====
const stageTopics = id => RUTA.find(s => s.id === id).topics;
// Los temas de un grupo de la etapa (ver groups en ruta.js).
const groupTopics = (id, name) => {
  const { topics, groups } = RUTA.find(s => s.id === id), starts = Object.keys(groups), at = starts.findIndex(t => groups[t] === name);
  const from = topics.findIndex(t => t.id === starts[at]), to = topics.findIndex(t => t.id === starts[at + 1]);
  return topics.slice(from, to < 0 ? undefined : to);
};
const allDone = topics => (topics.every(t => topicDone(t) === topicTotal(t)) ? 1 : 0);
const stageDone = id => allDone(stageTopics(id));
const EXERCISE_TOPICS = groupTopics("js", "Lo básico").filter(t => (t.exercises || []).length);
const allSolved = () => solvedCount(EXERCISES.map(e => e.id));
const bestStreak = () => streakInfo(todayInSaoPaulo()).best;

const ACHIEVEMENTS = [
  { id: "primer-paso", icon: "sprout", paper: "menta", title: "Primer paso", text: "Resuelve tu primer ejercicio", goal: 1, value: allSolved },
  { id: "racha-3", icon: "flame", paper: "mandarina", title: "En marcha", text: "Racha de 3 días", goal: 3, value: bestStreak },
  { id: "racha-7", icon: "rocket", paper: "mandarina", title: "Una semana", text: "Racha de 7 días", goal: 7, value: bestStreak },
  { id: "racha-30", icon: "moon", paper: "mandarina", title: "Un mes", text: "Racha de 30 días", goal: 30, value: bestStreak },
  { id: "racha-100", icon: "gem", paper: "mandarina", title: "Imparable", text: "Racha de 100 días", goal: 100, value: bestStreak },
  { id: "semana-completa", icon: "star", paper: "hoja", title: "Semana perfecta", text: "Completa los 7 desafíos de lunes a domingo", goal: 7, value: bestWeek },
  { id: "resueltos-10", icon: "dumbbell", paper: "menta", title: "Calentando", text: "Resuelve 10 ejercicios", goal: 10, value: allSolved },
  { id: "resueltos-30", icon: "zap", paper: "menta", title: "A buen ritmo", text: "Resuelve 30 ejercicios", goal: 30, value: allSolved },
  { id: "resueltos-todos", icon: "crown", paper: "hoja", title: "Colección completa", text: "Resuelve todos los ejercicios de la ruta", goal: EXERCISES.filter(e => !e.origen).length, value: () => solvedCount(EXERCISES.filter(e => !e.origen).map(e => e.id)) },
  { id: "sin-pistas", icon: "brain", paper: "lila", title: "Por tu cuenta", text: "Resuelve 10 ejercicios sin pedir pistas", goal: 10, value: () => Object.keys(state.noHints).length },
  { id: "a-la-primera", icon: "target", paper: "coral", title: "A la primera", text: "Resuelve 5 ejercicios en el primer envío", goal: 5, value: () => Object.keys(state.firstTry).length },
  { id: "dificil", icon: "mountain", paper: "coral", title: "Sin miedo", text: "Resuelve un ejercicio difícil", goal: 1, value: () => solvedCount(EXERCISES.filter(e => e.difficulty === "Difícil").map(e => e.id)) },
  { id: "tema-completo", icon: "library", paper: "rosa", title: "Tema dominado", text: "Resuelve todos los ejercicios de un tema", goal: 1, value: () => TOPICS.filter(t => (t.exercises || []).length && topicDone(t) === topicTotal(t)).length },
  { id: "primera-leccion", icon: "book-open", paper: "cielo", title: "Buena lectura", text: "Termina tu primera lección", goal: 1, value: () => lessonsDone() },
  { id: "lecciones", icon: "landmark", paper: "cielo", title: "Base firme", text: "Termina todas las lecciones", goal: Object.keys(LESSONS).length, value: () => lessonsDone() },
  { id: "primer-proyecto", icon: "hammer", paper: "lima", title: "Manos a la obra", text: "Termina tu primer proyecto", goal: 1, value: () => PROJECTS.filter(projectDone).length },
  { id: "proyectos", icon: "briefcase-business", paper: "lima", title: "Portafolio", text: "Termina 4 proyectos", goal: 4, value: () => PROJECTS.filter(projectDone).length },
  { id: "explorador", icon: "compass", paper: "agua", title: "Explorador", text: "Resuelve al menos un ejercicio de cada tema de JavaScript", goal: EXERCISE_TOPICS.length, value: () => EXERCISE_TOPICS.filter(t => topicDone(t) > 0).length },
  { id: "etapa-1", icon: "trophy", paper: "hoja", title: "Base de JavaScript", text: "Termina los temas básicos de JavaScript", goal: 1, value: () => allDone(groupTopics("js", "Lo básico")) },
  { id: "etapa-fondo", icon: "microscope", paper: "hoja", title: "Por dentro", text: "Termina los temas de JavaScript a fondo", goal: 1, value: () => allDone(groupTopics("js", "A fondo")) },
  { id: "primera-pagina", icon: "app-window", paper: "coral", title: "Primera página", text: "Resuelve tu primer ejercicio de HTML o CSS", goal: 1, value: () => solvedCount(EXERCISES.filter(isPage).map(e => e.id)) },
  { id: "etapa-html", icon: "palette", paper: "coral", title: "HTML y CSS completo", text: "Termina los temas de HTML y CSS de la ruta", goal: 1, value: () => stageDone("html") },
  { id: "primer-ts", icon: "shapes", paper: "cielo", title: "Con tipos", text: "Resuelve tu primer ejercicio de TypeScript", goal: 1, value: () => solvedCount(EXERCISES.filter(e => e.lang === "ts").map(e => e.id)) },
  { id: "etapa-2", icon: "shield-check", paper: "cielo", title: "TypeScript completo", text: "Termina los temas de TypeScript de la ruta", goal: 1, value: () => stageDone("ts") },
  { id: "primer-react", icon: "atom", paper: "agua", title: "Componente a la vista", text: "Resuelve tu primer ejercicio de React", goal: 1, value: () => solvedCount(EXERCISES.filter(isReact).map(e => e.id)) },
  { id: "etapa-3", icon: "graduation-cap", paper: "agua", title: "React completo", text: "Termina los temas de React de la ruta", goal: 1, value: () => stageDone("react") },
  { id: "etapa-node", icon: "terminal", paper: "menta", title: "Fuera del navegador", text: "Termina los temas de Node.js de la ruta", goal: 1, value: () => stageDone("node") },
  { id: "etapa-sql", icon: "database", paper: "rosa", title: "Buenas preguntas", text: "Termina los temas de SQL de la ruta", goal: 1, value: () => stageDone("sql") },
  { id: "etapa-oficio", icon: "wrench", paper: "lima", title: "Buen mecánico", text: "Termina los temas de «Depurar y mejorar»", goal: 1, value: () => stageDone("oficio") },
  { id: "etapa-git", icon: "git-branch", paper: "mandarina", title: "Nada se pierde", text: "Termina los temas de Git de la ruta", goal: 1, value: () => stageDone("git") },
  { id: "primer-java", icon: "coffee", paper: "lila", title: "Primer café", text: "Resuelve tu primer ejercicio de Java", goal: 1, value: () => solvedCount(EXERCISES.filter(isJava).map(e => e.id)) },
  { id: "etapa-java", icon: "building-2", paper: "lila", title: "Java completo", text: "Termina los temas de Java de la ruta", goal: 1, value: () => stageDone("java") },
  { id: "primer-python", icon: "zap", paper: "hoja", title: "Hola, Python", text: "Resuelve tu primer ejercicio de Python", goal: 1, value: () => solvedCount(stageTopics("python").flatMap(t => t.exercises)) },
  { id: "etapa-python", icon: "gamepad-2", paper: "hoja", title: "Python completo", text: "Termina los temas de Python de la ruta", goal: 1, value: () => stageDone("python") },
  { id: "primer-bash", icon: "square-terminal", paper: "menta", title: "Primera orden", text: "Resuelve tu primer ejercicio de Bash", goal: 1, value: () => solvedCount(stageTopics("bash").flatMap(t => t.exercises)) },
  { id: "etapa-bash", icon: "terminal", paper: "menta", title: "Dueño de la terminal", text: "Termina los temas de Bash de la ruta", goal: 1, value: () => stageDone("bash") },
  { id: "un-curso", icon: "book-check", paper: "rosa", title: "De tapa a tapa", text: "Termina uno de los cursos de tus libros", goal: 1, value: () => CURSOS.filter(c => allDone(courseTopics(c))).length },
  { id: "dominado", icon: "infinity", paper: "lila", title: "Memoria de elefante", text: "Repasa un ejercicio hasta dominarlo", goal: 1, value: () => Object.keys(state.mastered).length }
];

function checkAchievements(silent) {
  const unlocked = ACHIEVEMENTS.filter(a => !state.achievements[a.id] && a.value() >= a.goal);
  if (!unlocked.length) return;
  for (const a of unlocked) state.achievements[a.id] = todayInSaoPaulo();
  saveState();
  if (silent) return;
  const names = unlocked.map(a => a.title).join(", ");
  showToast((unlocked.length === 1 ? "Logro nuevo: " : "Logros nuevos: ") + names, "Ver", () => { location.hash = "historial"; });
}
function renderAchievements() {
  const done = ACHIEVEMENTS.filter(a => state.achievements[a.id]).length;
  $("achievementCount").textContent = done + " de " + ACHIEVEMENTS.length;
  const items = got => ACHIEVEMENTS.filter(a => !!state.achievements[a.id] === got).map(a => {
    const li = document.createElement("li");
    li.className = got ? "is-unlocked" : "";
    if (got) li.dataset.paper = a.paper;
    li.append(iconMark(a.icon));
    const body = addLine(li, "achievement-body", "");
    const title = document.createElement("strong");
    title.textContent = a.title;
    const text = document.createElement("small");
    text.textContent = a.text;
    body.append(title, text);
    if (!got) addLine(li, "achievement-value", Math.min(a.value(), a.goal) + " de " + a.goal);
    return li;
  });
  $("achievementList").replaceChildren(...items(true));
  $("achievementPending").replaceChildren(...items(false));
  $("achievementPending").parentElement.hidden = done === ACHIEVEMENTS.length;
}

// ===== Calendario =====
let calendarMonth = ""; // "AAAA-MM"
const monthFormat = new Intl.DateTimeFormat("es", { timeZone: "UTC", month: "long", year: "numeric" });
const dayFormat = new Intl.DateTimeFormat("es", { timeZone: "UTC", day: "numeric", month: "long" });

function moveMonth(delta) {
  const [y, m] = calendarMonth.split("-").map(Number);
  calendarMonth = new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
  renderCalendar();
}
function renderCalendar() {
  const today = todayInSaoPaulo();
  if (!calendarMonth) calendarMonth = today.slice(0, 7);
  const { protectedDays } = streakInfo(today);
  const first = dayNumber(calendarMonth + "-01");
  $("calendarTitle").textContent = monthFormat.format(new Date(first * 86400000));
  $("calendarNext").disabled = calendarMonth >= today.slice(0, 7);
  const cells = WEEKDAYS.map(letter => {
    const span = document.createElement("span");
    span.className = "weekday";
    span.setAttribute("aria-hidden", "true");
    span.textContent = letter;
    return span;
  });
  for (let day = first; dateFromDayNumber(day).startsWith(calendarMonth); day++) {
    const date = dateFromDayNumber(day);
    const future = date > today;
    const cell = document.createElement(future ? "span" : "a");
    cell.className = "day";
    if (day === first) cell.style.gridColumnStart = ((day + 3) % 7 + 7) % 7 + 1;
    let status = "";
    if (state.completed[date]) {
      cell.classList.add("is-done");
      status = "completado";
    } else if (protectedDays.has(date)) {
      cell.classList.add("is-protected");
      status = "racha protegida";
    }
    markBand(cell, date, ((day + 3) % 7 + 7) % 7, protectedDays);
    if (date === today) {
      cell.classList.add("is-today");
      cell.setAttribute("aria-current", "date");
    }
    cell.textContent = Number(date.slice(8));
    if (!future) {
      const exercise = exerciseForDate(date);
      cell.href = date === today || exercise.id === exerciseForDate(today).id ? "#hoy" : "#ejercicio/" + exercise.id;
      cell.setAttribute("aria-label", dayFormat.format(new Date(day * 86400000)) + ": " + exercise.title + (status ? ", " + status : ""));
    }
    cells.push(cell);
  }
  $("calendarGrid").replaceChildren(...cells);
}
function renderProtector() {
  const info = streakInfo(todayInSaoPaulo());
  $("statBest").textContent = info.best;
  $("protectorText").textContent = info.usedThisWeek
    ? "Protector de racha: usado el " + dayFormat.format(new Date(dayNumber(info.usedThisWeek) * 86400000)) + ". Se renueva el lunes."
    : "Protector de racha disponible: si esta semana faltas un día, tu racha no se corta.";
}

// ===== Copia de seguridad =====
const BACKUP_APP = "desafio-diario-javascript";

function exportBackup() {
  const data = { app: BACKUP_APP, version: 1, date: todayInSaoPaulo(), state };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "desafio-diario-" + data.date + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// Valida lo que viene del archivo: solo pasan fechas, ejercicios y tipos esperados.
function cleanBackup(raw) {
  const isMap = v => v && typeof v === "object" && !Array.isArray(v);
  if (!isMap(raw) || raw.app !== BACKUP_APP || !isMap(raw.state)) return null;
  const isDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
  const isExercise = v => EXERCISE_BY_ID.has(v);
  const hints = v => Number.isInteger(v) && v >= 0 && v <= 3;
  const pick = (name, keyOk, valueOk) => Object.fromEntries(
    Object.entries(isMap(raw.state[name]) ? raw.state[name] : {}).filter(([k, v]) => keyOk(k) && valueOk(v)));
  const today = todayInSaoPaulo();
  const text = v => typeof v === "string";
  return {
    completed: pick("completed", d => isDate(d) && d <= today, v => isMap(v) && isExercise(v.exerciseId) && text(v.title)),
    drafts: pick("drafts", isDate, text),
    daily: pick("daily", isDate, isExercise),
    draftIds: pick("draftIds", isDate, isExercise),
    hintsUsed: pick("hintsUsed", isDate, hints),
    practice: pick("practice", isExercise, v => isMap(v) && (v.draft === null || text(v.draft)) && hints(v.hints)),
    solved: pick("solved", isExercise, isDate),
    last: pick("last", isExercise, isDate),
    topics: pick("topics", id => TOPICS.some(t => t.id === id || (LESSONS[t.id] && lessonKey(t.id) === id)), v => v === true),
    noHints: pick("noHints", isExercise, v => v === true),
    firstTry: pick("firstTry", isExercise, v => v === true),
    runs: pick("runs", isExercise, v => Number.isInteger(v) && v >= 0),
    quiz: pick("quiz", key => QUESTION_BY_KEY.has(key), v => typeof v === "string" && QUIZ_VALUE.test(v)),
    memory: pick("memory", key => QUESTION_BY_KEY.has(key) || isExercise(key), v => typeof v === "string" && MEMORY_VALUE.test(v)),
    levels: pick("levels", id => RUTA.some(s => s.id === id), v => typeof v === "string" && LEVEL_VALUE.test(v)),
    achievements: pick("achievements", id => ACHIEVEMENTS.some(a => a.id === id), isDate),
    review: pick("review", isExercise, v => isMap(v) && isDate(v.due) && [0, 1, 2].includes(v.step) &&
      (v.draft === null || text(v.draft)) && hints(v.hints) && Number.isInteger(v.runs) && v.runs >= 0),
    mastered: pick("mastered", isExercise, v => v === true),
    notes: Object.fromEntries(Object.entries(pick("notes", id => NOTE_ID.test(id), v => !!cleanNote(v))).map(([id, v]) => [id, cleanNote(v)])),
    aiMemory: typeof cleanAiMemory === "function" ? cleanAiMemory(raw.state.aiMemory) : undefined,
    attempts: Number.isInteger(raw.state.attempts) && raw.state.attempts >= 0 ? raw.state.attempts : 0
  };
}
// Une la copia con lo que ya hay: nunca borra progreso de este dispositivo.
function mergeBackup(copy) {
  const localDates = new Set(Object.keys(state.drafts));
  for (const [name, value] of Object.entries(copy)) {
    if (name === "attempts") state.attempts = Math.max(state.attempts, value);
    else if (name === "aiMemory") {
      if (value && typeof ensureAiMemory === "function") {
        const cur = ensureAiMemory();
        for (const [err, info] of Object.entries(value.errors || {})) {
          const prev = cur.errors[err];
          cur.errors[err] = { count: Math.max(prev ? prev.count : 0, info.count), last: Math.max(prev ? prev.last : 0, info.last), lang: info.lang || (prev ? prev.lang : "") };
        }
        if (cur.goal === "general" && value.goal !== "general") cur.goal = value.goal;
        if (!cur.notes && value.notes) cur.notes = value.notes;
        cur.calibration = { ...value.calibration, ...cur.calibration };
        cur.feedback = { ...value.feedback, ...cur.feedback };
      }
    } else if (name === "drafts" || name === "draftIds" || name === "hintsUsed") {
      // Los datos de una fecha van juntos: si ya hay código de ese día, gana el local.
      for (const [date, v] of Object.entries(value)) if (!localDates.has(date)) state[name][date] = v;
    } else if (name === "notes") {
      for (const [id, note] of Object.entries(value)) if (!state.notes[id] || note.at > state.notes[id].at) state.notes[id] = note;
    } else state[name] = { ...value, ...state[name] };
  }
  for (const [key, value] of Object.entries(copy.quiz)) state.quiz[key] = newerAnswer(state.quiz[key], value);
  for (const [key, value] of Object.entries(copy.memory)) state.memory[key] = newerMemory(state.memory[key], value);
  for (const [id, date] of Object.entries(copy.last)) if (date > state.last[id]) state.last[id] = date;
  for (const [id, date] of Object.entries(copy.solved)) if (date < state.solved[id]) state.solved[id] = date;
  for (const id of Object.keys(state.mastered)) delete state.review[id];
  rebuildHistory();
}
function rebuildHistory() {
  state.history = Object.entries(state.completed)
    .map(([date, c]) => ({ date, title: c.title, topic: EXERCISE_BY_ID.has(c.exerciseId) ? EXERCISE_BY_ID.get(c.exerciseId).topic : "" }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}
function refreshAfterImport() {
  session = dailySession(); // el ejercicio abierto podría ya no tener su repaso
  renderSession();
  renderHistory();
}
function replaceState(json) {
  Object.assign(state, defaultState(), JSON.parse(json));
  saveState();
  refreshAfterImport();
}
async function importBackup(file) {
  let copy = null;
  try { copy = cleanBackup(JSON.parse(await file.text())); } catch (e) { /* no es JSON */ }
  if (!copy) {
    showToast("Ese archivo no es una copia de esta app.");
    return;
  }
  const before = JSON.stringify(state);
  mergeBackup(copy);
  checkAchievements(true);
  saveState();
  refreshAfterImport();
  showToast("Copia importada: " + allSolved() + " ejercicios resueltos en total.", "Deshacer", () => replaceState(before));
}

// ===== Instalación y uso sin conexión =====
function initOffline() {
  // En el APK los archivos ya están en el teléfono: no hace falta, y la descarga
  // de archivos desde una página no funciona (el progreso va por la nube).
  if (isNativeApp()) {
    $("exportBtn").hidden = true;
    $("backupText").textContent = "Suma a tu progreso una copia guardada desde la página web. No borra nada.";
    return;
  }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => { /* sin modo offline */ });
  }
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    installPrompt = e;
    $("installCard").hidden = false;
  });
  $("installBtn").addEventListener("click", () => {
    if (installPrompt) installPrompt.prompt();
    installPrompt = null;
    $("installCard").hidden = true;
  });
}

function initProgress() {
  $("calendarPrev").addEventListener("click", () => moveMonth(-1));
  $("calendarNext").addEventListener("click", () => moveMonth(1));
  $("exportBtn").addEventListener("click", exportBackup);
  $("importBtn").addEventListener("click", () => $("importFile").click());
  $("importFile").addEventListener("change", async e => {
    const [file] = e.target.files;
    if (file) await importBackup(file);
    e.target.value = "";
  });
  initOffline();
  checkAchievements(true);
}
