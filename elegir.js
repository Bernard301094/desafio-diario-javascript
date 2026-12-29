"use strict";
/* El desafío de cada día: repasa lo que ya viste, con un ejercicio que todavía no resolviste.
   Se busca en este orden (KIND):
   1. "repaso": sin resolver, y ya viste todos sus conceptos (conceptos.js). Cuentan también
      las variantes. Un concepto está visto si resolviste un ejercicio que lo practica o
      terminaste la lección de su tema.
   2. "tema": sin resolver, de un tema que ya empezaste.
   3. "otra-vez": si no queda ninguno, el que resolviste hace más tiempo, desde cero. Nunca
      uno de los últimos RECENT_DAYS días.
   4. "ruta": lo siguiente de la ruta.
   Sin ningún progreso, sale el del calendario (calendarExercise, en app.js). Nada de esto
   necesita conexión.
   Los lenguajes se turnan: le toca al que lleva más días sin salir, y cuentan más los que
   estudiaste hace poco. Dentro de un lenguaje, gana el concepto que más cerca está de
   olvidarse, con una dificultad que vaya con el día (lunes fácil, domingo difícil).
   Lo elegido se guarda en state.daily y va a la nube: no cambia durante el día ni entre
   dispositivos, aunque sigas estudiando. */

const DAY_GAP = 30; // a un lenguaje que nunca salió se le cuentan estos días
const RECENT_DAYS = 14;
const KIND = ["repaso", "tema", "otra-vez", "ruta"];
const daysBetween = (from, to) => dayNumber(to) - dayNumber(from);

// Todos los días con desafío elegido o completado: { date, id }.
const dailyLog = () => [...new Set([...Object.keys(state.daily), ...Object.keys(state.completed)])]
  .map(date => ({ date, id: (state.completed[date] && state.completed[date].exerciseId) || state.daily[date] }));

// ===== Lo que ya hiciste =====
// Cuándo resolviste cada ejercicio por última vez. state.last se guarda desde la versión 44;
// de antes quedan la primera vez y los días completados.
function lastSolved() {
  const last = new Map(), note = (id, date) => { if (!(last.get(id) >= date)) last.set(id, date); };
  for (const [id, date] of Object.entries(state.solved)) note(id, date);
  for (const [date, { exerciseId }] of Object.entries(state.completed)) if (state.solved[exerciseId]) note(exerciseId, date);
  for (const [id, date] of Object.entries(state.last)) if (state.solved[id]) note(id, date);
  return last;
}
// La última vez que se trabajó en cada tema: un ejercicio o una pregunta.
function studyDates(solved = lastSolved()) {
  const last = new Map(), note = (topic, date) => { if (topic && !(last.get(topic) >= date)) last.set(topic, date); };
  for (const [id, date] of solved) note(TOPIC_BY_EXERCISE.get(id), date);
  for (const q of QUESTIONS) {
    const record = quizRecord(q.key);
    if (record) note(q.topic, quizMemory(q.key, record).last);
  }
  return last;
}
// Los conceptos vistos: concepto -> { last, times }. Se calcula; no se guarda aparte.
function seenConcepts(solved = lastSolved(), studied = studyDates(solved)) {
  const seen = new Map();
  const note = (concept, date, times) => {
    const known = seen.get(concept) || { last: "", times: 0 };
    seen.set(concept, { last: known.last > date ? known.last : date, times: known.times + times });
  };
  for (const [id, date] of solved) for (const c of conceptsOf(EXERCISE_BY_ID.get(id) || {})) note(c, date, 1);
  // La lección terminada enseña todo lo de su tema.
  for (const topic of TOPICS) if (lessonDone(topic.id)) {
    for (const id of topic.exercises || []) for (const c of conceptsOf(EXERCISE_BY_ID.get(id))) note(c, studied.get(topic) || "2026-01-01", 0);
  }
  return seen;
}
// Con qué probabilidad se recuerda un concepto: cada ejercicio resuelto lo hace durar el doble.
function conceptRecall({ last, times }, date) {
  return fsrs.forgetting_curve(Math.max(0, daysBetween(last, date)), Math.min(120, 3 * 2 ** times));
}

// ===== Elegir =====
// Los lenguajes que pueden tocar en una fecha, del que más corresponde al que menos:
// [{ stage, topic, exercise, kind }]
function dailyChoices(date) {
  const solved = lastSolved(), studied = studyDates(solved), seen = seenConcepts(solved, studied);
  if (!solved.size && !seen.size) return [];
  const log = dailyLog().filter(d => d.date < date), lastDay = test => log.reduce((max, d) => (d.date > max && test(d.id) ? d.date : max), "");
  const level = LEVELS.indexOf(WEEK[new Date(dayNumber(date) * 86400000).getUTCDay()]);
  // Los conceptos de los dos últimos días descansan, si hay otros.
  const tired = new Set(log.filter(d => daysBetween(d.date, date) <= 2).flatMap(d => conceptsOf(EXERCISE_BY_ID.get(d.id) || {}).slice(0, 1)));
  const pool = [...EXERCISES, ...VARIANT_EXERCISES].filter(e => !(e.retirado && e.retirado <= date) && !(e.origen === "ia" && e.since > date));
  const candidate = exercise => {
    const topic = TOPIC_BY_EXERCISE.get(exercise.id), concepts = conceptsOf(exercise), done = solved.get(exercise.id);
    let kind = -1;
    if (!done) kind = concepts.length && concepts.every(c => seen.has(c)) ? 0 : topic && !exercise.varianteDe && learned(topic) ? 1 : -1;
    else if (daysBetween(done, date) >= RECENT_DAYS && !state.review[exercise.id]) kind = 2;
    if (kind < 0) return null;
    const recall = Math.min(1, ...concepts.filter(c => seen.has(c)).map(c => conceptRecall(seen.get(c), date)));
    // Dentro de un tema a medias, primero lo más fácil: es lo que enseña a hacer lo demás.
    const far = Math.abs(LEVELS.indexOf(exercise.difficulty) - level);
    const cost = kind === 2 ? -daysBetween(done, date) : recall + .2 * far + (tired.has(concepts[0]) ? .5 : 0) + (kind === 1 ? LEVELS.indexOf(exercise.difficulty) : 0);
    return { exercise, topic, kind, cost };
  };
  const byStage = new Map(RUTA.map(stage => [stage, []]));
  // Los de JavaScript creados con IA no están en la ruta: se suman a los suyos.
  for (const c of pool.map(candidate)) if (c) byStage.get(c.topic ? stageOfTopic(c.topic) : RUTA.find(s => s.id === "js")).push(c);
  const choices = RUTA.map((stage, order) => {
    const [best] = byStage.get(stage).sort((a, b) => a.kind - b.kind || a.cost - b.cost);
    if (!best) return null;
    const dates = stage.topics.filter(t => studied.has(t)).map(t => Math.max(0, daysBetween(studied.get(t), date)));
    const active = Math.min(...dates, Infinity);
    const before = lastDay(id => { const t = TOPIC_BY_EXERCISE.get(id); return t ? stage.topics.includes(t) : stage.id === "js"; });
    const gap = before ? Math.min(DAY_GAP, daysBetween(before, date)) : DAY_GAP;
    return { stage, topic: best.topic, exercise: best.exercise, kind: KIND[best.kind], order, active, score: gap * (active <= 3 ? 3 : active <= 14 ? 2 : 1) };
  }).filter(Boolean);
  // Un lenguaje que solo puede repetir espera a que los demás no tengan nada nuevo.
  const fresh = choices.filter(c => c.kind !== "otra-vez");
  const ready = (fresh.length ? fresh : choices).sort((a, b) => b.score - a.score || (a.active === b.active ? a.order - b.order : a.active - b.active));
  if (ready.length) return ready;
  const next = TOPICS.flatMap(topic => byLevel(topic.exercises || []).map(id => ({ topic, id }))).find(x => !state.solved[x.id]);
  return next ? [{ stage: stageOfTopic(next.topic), topic: next.topic, exercise: EXERCISE_BY_ID.get(next.id), kind: "ruta", order: 0, active: 0, score: 0 }] : [];
}

function exerciseForDate(date) {
  const saved = (state.completed[date] && state.completed[date].exerciseId) || state.daily[date] || state.draftIds[date];
  if (EXERCISE_BY_ID.has(saved)) return EXERCISE_BY_ID.get(saved);
  // Los días pasados que no se abrieron conservan el del calendario.
  const choice = date === todayInSaoPaulo() && dailyChoices(date)[0];
  return choice ? choice.exercise : calendarExercise(date);
}
/* Si el de hoy se eligió antes de saber que ya lo habías resuelto (por ejemplo, en otro
   dispositivo) y no lo empezaste, se cambia por uno sin resolver, si lo hay. */
function renewDaily() {
  const date = todayInSaoPaulo(), id = state.daily[date];
  if (!id || state.completed[date] || !state.solved[id] || state.hintsUsed[date]) return;
  if (state.drafts[date] != null && state.drafts[date] !== EXERCISE_BY_ID.get(id)?.starter) return;
  const [choice] = dailyChoices(date);
  if (choice && choice.kind !== "otra-vez" && choice.exercise.id !== id) for (const name of ["daily", "drafts", "draftIds"]) delete state[name][date];
}
// Fija el de hoy en cuanto se ve. Sin sesión iniciada todavía no se sabe qué estudiaste.
function keepDaily() {
  const { practice, date, exercise } = session;
  if (practice || isLocked() || state.daily[date] || date !== todayInSaoPaulo()) return;
  state.daily[date] = exercise.id;
  saveState();
}

// ===== Por qué tocó este, y cambiarlo =====
function dailyReason(exercise, topic, date) {
  const done = lastSolved().get(exercise.id), concepts = conceptsOf(exercise), seen = seenConcepts();
  if (done && done < date) {
    const days = daysBetween(done, date);
    return "Lo resolviste " + (days === 1 ? "ayer" : "hace " + days + " días") + ". A ver si te sale desde cero.";
  }
  if (concepts.length && concepts.every(c => seen.has(c))) return "Un ejercicio nuevo para repasar: " + concepts.slice(0, 2).map(c => CONCEPTOS[c]).join(" y ") + ".";
  if (topic && learned(topic)) return "Sigue con un tema que empezaste: " + topic.title + ".";
  return topic ? "Es lo siguiente de tu ruta: " + topic.title + "." : "";
}
function renderDailyWhy() {
  const { practice, date, exercise } = session, box = $("dailyWhy");
  box.hidden = practice || !!state.completed[date];
  if (box.hidden) return;
  const topic = TOPIC_BY_EXERCISE.get(exercise.id), stage = topic ? stageOfTopic(topic) : RUTA.find(s => s.id === "js"), name = stageName(stage.id);
  // El mismo orden siempre, para que el botón recorra todos.
  const choices = dailyChoices(date).sort((a, b) => a.order - b.order);
  const others = choices.filter(c => c.stage !== stage), next = others.find(c => c.order > RUTA.indexOf(stage)) || others[0];
  box.replaceChildren(node("p", "", "Hoy toca " + name + ". " + dailyReason(exercise, topic, date)));
  box.hidden = !choices.length; // sin nada estudiado, no hay qué explicar
  if (!next) return;
  const swap = actionButton("Cambiar a " + stageName(next.stage.id), "quiet-btn", () => swapDaily(next.exercise));
  swap.insertAdjacentHTML("afterbegin", icon("arrow-left-right"));
  box.append(swap);
}
function swapDaily(exercise) {
  const { date, exercise: old } = session;
  if (running || session.practice || state.completed[date]) return;
  // Lo que ya estaba escrito no se pierde: queda como práctica de ese ejercicio.
  if (dailyDraftMatches(date, old.id) && (state.hintsUsed[date] || (state.drafts[date] != null && state.drafts[date] !== old.starter))) {
    state.practice[old.id] = { draft: state.drafts[date] ?? null, hints: state.hintsUsed[date] || 0 };
  }
  for (const name of ["drafts", "draftIds", "hintsUsed"]) delete state[name][date];
  state.daily[date] = exercise.id;
  saveState();
  goToToday();
  planReminders();
  $("challengeTitle").focus({ preventScroll: true });
}
