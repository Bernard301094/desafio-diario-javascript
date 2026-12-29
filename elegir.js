"use strict";
/* El desafío de cada día, según lo que estudias.
   - Entran los lenguajes (etapas de la ruta) con algún tema estudiado: su lección
     terminada o un ejercicio resuelto. De esos temas salen los ejercicios sin resolver.
   - Los lenguajes se turnan: le toca al que lleva más días sin salir, y cuentan más los
     que estudiaste hace poco.
   - Dentro del lenguaje, cada tema ofrece su próximo ejercicio, del más fácil al más
     difícil, y se elige el que mejor va con el día (lunes fácil, domingo difícil).
   - Si no hay nada estudiado sin resolver, sale el de calendarExercise (app.js).
   Lo elegido se guarda en state.daily y va a la nube: no cambia durante el día ni entre
   dispositivos, aunque sigas estudiando. */

const DAY_GAP = 30; // a un lenguaje que nunca salió se le cuentan estos días
const daysBetween = (from, to) => dayNumber(to) - dayNumber(from);

// Todos los días con desafío elegido o completado: { date, id }.
const dailyLog = () => [...new Set([...Object.keys(state.daily), ...Object.keys(state.completed)])]
  .map(date => ({ date, id: (state.completed[date] && state.completed[date].exerciseId) || state.daily[date] }));

// La última vez que se trabajó en cada tema. La fecha de una respuesta sale de cuándo vuelve.
function studyDates() {
  const last = new Map(), note = (topic, date) => { if (topic && !(last.get(topic) >= date)) last.set(topic, date); };
  for (const [id, date] of Object.entries(state.solved)) note(TOPIC_BY_EXERCISE.get(id), date);
  for (const q of QUESTIONS) {
    const record = quizRecord(q.key);
    if (record) note(q.topic, shiftDate(record.due, -QUIZ_DAYS[record.step]));
  }
  return last;
}

// Los lenguajes que pueden tocar en una fecha, del que más corresponde al que menos:
// [{ stage, topic, exercise }]
function dailyChoices(date) {
  const studied = studyDates(), log = dailyLog().filter(d => d.date < date);
  const lastDay = test => log.reduce((max, d) => (d.date > max && test(d.id) ? d.date : max), "");
  const level = LEVELS.indexOf(WEEK[new Date(dayNumber(date) * 86400000).getUTCDay()]);
  const usable = id => { const e = EXERCISE_BY_ID.get(id); return !state.solved[id] && !(e.retirado && e.retirado <= date); };
  return RUTA.map((stage, order) => {
    const topics = stage.topics.filter(t => (t.exercises || []).length && learned(t));
    const next = topics.map(topic => ({ stage, topic, exercise: EXERCISE_BY_ID.get(byLevel(topic.exercises).find(usable)) })).filter(c => c.exercise);
    // Los creados con IA no están en la ruta: se suman a JavaScript cuando salen.
    const fresh = stage.id === "js" && topics.length && EXERCISES.find(e => e.origen === "ia" && e.since <= date && usable(e.id));
    if (fresh) next.push({ stage, topic: null, exercise: fresh });
    if (!next.length) return null;
    const rank = c => [Math.abs(LEVELS.indexOf(c.exercise.difficulty) - level), c.topic ? lastDay(id => c.topic.exercises.includes(id)) : "", c.topic ? -dayNumber(studied.get(c.topic) || "2026-01-01") : 0];
    next.sort((a, b) => { const x = rank(a), y = rank(b), i = x.findIndex((v, k) => v !== y[k]); return i < 0 ? 0 : x[i] < y[i] ? -1 : 1; });
    const active = Math.min(...topics.map(t => (studied.has(t) ? Math.max(0, daysBetween(studied.get(t), date)) : Infinity)));
    const before = lastDay(id => { const t = TOPIC_BY_EXERCISE.get(id); return t ? stage.topics.includes(t) : stage.id === "js"; });
    const gap = before ? Math.min(DAY_GAP, daysBetween(before, date)) : DAY_GAP;
    return { ...next[0], order, active, score: gap * (active <= 3 ? 3 : active <= 14 ? 2 : 1) };
  }).filter(Boolean).sort((a, b) => b.score - a.score || (a.active === b.active ? a.order - b.order : a.active - b.active));
}

function exerciseForDate(date) {
  const saved = (state.completed[date] && state.completed[date].exerciseId) || state.daily[date] || state.draftIds[date];
  if (EXERCISE_BY_ID.has(saved)) return EXERCISE_BY_ID.get(saved);
  // Los días pasados que no se abrieron conservan el del calendario.
  const choice = date === todayInSaoPaulo() && dailyChoices(date)[0];
  return choice ? choice.exercise : calendarExercise(date);
}
// Fija el de hoy en cuanto se ve. Sin sesión iniciada todavía no se sabe qué estudiaste.
function keepDaily() {
  const { practice, date, exercise } = session;
  if (practice || isLocked() || state.daily[date] || date !== todayInSaoPaulo()) return;
  state.daily[date] = exercise.id;
  saveState();
}

// ===== Por qué tocó este, y cambiarlo =====
function renderDailyWhy() {
  const { practice, date, exercise } = session, box = $("dailyWhy");
  box.hidden = practice || !!state.completed[date];
  if (box.hidden) return;
  const topic = TOPIC_BY_EXERCISE.get(exercise.id), stage = topic ? stageOfTopic(topic) : RUTA.find(s => s.id === "js"), name = stageName(stage.id);
  // El mismo orden siempre, para que el botón recorra todos.
  const choices = dailyChoices(date).sort((a, b) => a.order - b.order);
  const others = choices.filter(c => c.stage !== stage), next = others.find(c => c.order > RUTA.indexOf(stage)) || others[0];
  box.replaceChildren(node("p", "", "Hoy toca " + name + (topic && learned(topic) ? ", por lo que estudiaste." : ".")));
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
