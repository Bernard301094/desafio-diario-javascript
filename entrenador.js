"use strict";
/* El entrenador. Mide cada tema con tus respuestas y ejercicios, y arma sesiones
   cortas con lo que estás por olvidar:
   - #entrenar: las preguntas que tocan hoy, mezcladas;
   - #entrenar/<tema>: solo ese tema;
   - #nivel/<etapa>: prueba sin ayuda, para saber por dónde empezar o cuánto avanzaste.
   Las preguntas son las de las lecciones. Cada una vuelve cuando estás por olvidarla, según
   lo calcula memoria.js; si la fallas, vuelve mañana.
   state.quiz: pregunta -> "fecha|paso|aciertos|fallos". El paso, de 0 a 5, resume cuánto
   falta para la próxima: es el índice en QUIZ_DAYS.
   state.levels: etapa -> "fecha|temas aprobados|temas" de su última prueba */

const QUIZ_DAYS = [1, 3, 7, 16, 35, 90]; // paso 0: la última respuesta fue un error. Eran los plazos fijos de antes
const SESSION_SIZE = 8;
const QUIZ_VALUE = /^\d{4}-\d{2}-\d{2}\|[0-5]\|\d{1,6}\|\d{1,6}$/;
const LEVEL_VALUE = /^\d{4}-\d{2}-\d{2}\|\d{1,3}\|\d{1,3}$/;

// La clave sale del texto: si una pregunta cambia, se vuelve a medir desde cero.
function textKey(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return hash.toString(36);
}
const questionKey = (topicId, quiz) => topicId + "." + textKey(quiz.q + "\n" + (quiz.code || "") + "\n" + quiz.ok);
const QUESTIONS = RUTA.flatMap(stage => stage.topics).filter(t => LESSONS[t.id]).flatMap(topic => LESSONS[topic.id].map(step => ({ key: questionKey(topic.id, step.quiz), topic, step, quiz: step.quiz })));
const QUESTION_BY_KEY = new Map(QUESTIONS.map(q => [q.key, q]));

// ===== Lo que se recuerda de cada pregunta =====
function quizRecord(key) {
  if (!state.quiz[key]) return null;
  const [due, step, right, wrong] = state.quiz[key].split("|");
  return { due, step: +step, right: +right, wrong: +wrong };
}
const quizMemory = (key, { due, step, right, wrong }) => memoryOf(key, due, () => ({
  stability: QUIZ_DAYS[step], difficulty: 4 + 4 * wrong / Math.max(1, right + wrong), last: shiftDate(due, -QUIZ_DAYS[step])
}));
const quizLoad = date => Object.values(state.quiz).filter(text => text.startsWith(date)).length;
// Devuelve cuántos días faltan para volver a verla.
function recordAnswer(key, right) {
  const today = todayInSaoPaulo();
  const old = quizRecord(key), memory = old && quizMemory(key, old);
  const record = old || { due: today, step: 0, right: 0, wrong: 0 };
  // Acertarla otra vez el mismo día no dice nada nuevo: todavía la tenías fresca.
  if (!right || !old || memory.last < today) {
    const planned = record.due;
    let wait = 1;
    if (!memory || memory.last < today) wait = remember(key, memory, right ? GRADE.good : GRADE.forgot, { load: quizLoad });
    if (!right) wait = 1; // lo que falla vuelve mañana, aunque antes la supieras bien
    // Acertar antes de tiempo nunca la acerca.
    record.due = right && planned > shiftDate(today, wait) ? planned : shiftDate(today, wait);
    record.step = right ? Math.max(1, QUIZ_DAYS.findLastIndex(d => d <= wait)) : 0;
    if (state.memory[key]) state.memory[key] = state.memory[key].replace(/[^|]*$/, record.due);
  }
  record[right ? "right" : "wrong"]++;
  state.quiz[key] = [record.due, record.step, record.right, record.wrong].join("|");
  saveState();
  return daysBetween(today, record.due);
}
// De dos versiones de lo mismo, la que tiene más respuestas; si empatan, la más nueva.
function newerAnswer(a, b) {
  const answers = text => { const [, , right, wrong] = text.split("|"); return +right + +wrong; };
  if (!QUIZ_VALUE.test(a) || !QUIZ_VALUE.test(b)) return QUIZ_VALUE.test(a) ? a : b;
  return answers(a) > answers(b) || (answers(a) === answers(b) && a > b) ? a : b;
}

// ===== Cuánto dominas cada tema =====
const learned = topic => lessonDone(topic.id) || solvedCount(topic.exercises || []) > 0;
const QUIZ_WORTH = [0, .7, .85, 1, 1, 1];
const MIN_EVIDENCE = 3;

function topicStrength(topic) {
  const worth = [], notes = [];
  let missed = 0, helped = 0, stuck = 0;
  const asked = QUESTIONS.filter(q => q.topic === topic && state.quiz[q.key]).map(q => ({ key: q.key, ...quizRecord(q.key) }));
  for (const record of asked) {
    // Lo que hace mucho que no repasas vale menos: es probable que ya no lo recuerdes entero.
    worth.push(QUIZ_WORTH[record.step] * Math.min(1, recallNow(quizMemory(record.key, record)) / RECALL));
    if (record.step === 0) missed++;
  }
  for (const id of topic.exercises || []) {
    const hard = (state.runs[id] || 0) >= HARD_RUNS;
    if (state.mastered[id]) worth.push(1);
    else if (state.solved[id]) {
      const easy = state.noHints[id] && !hard;
      worth.push(easy ? 1 : state.review[id] ? .35 : .6);
      if (!easy) helped++;
    } else if (hard) { worth.push(.1); stuck++; }
  }
  if (missed) notes.push("fallaste " + missed + " de " + asked.length + (asked.length === 1 ? " pregunta" : " preguntas"));
  if (stuck) notes.push(stuck === 1 ? "tienes un ejercicio a medias" : "tienes " + stuck + " ejercicios a medias");
  if (helped) notes.push(helped === 1 ? "un ejercicio te costó" : helped + " ejercicios te costaron");
  const score = worth.length ? worth.reduce((a, b) => a + b, 0) / worth.length : 0;
  const text = notes.join(" y ").replace(/ y (?=.* y )/, ", ");
  return {
    topic, score, known: worth.length >= MIN_EVIDENCE,
    level: score < .5 ? "Flojo" : score < .8 ? "En camino" : "Firme",
    why: text ? text[0].toUpperCase() + text.slice(1) + "." : "Todo bien hasta ahora."
  };
}
const measuredTopics = () => TOPICS.map(topicStrength).filter(s => s.known).sort((a, b) => a.score - b.score);
const weakTopics = () => measuredTopics().filter(s => s.score < .8);

// El ejercicio que más conviene ahora, y por qué.
function nextPractice() {
  const [due] = dueReviews();
  if (due) return { exercise: reviewExercise(due), href: "#repaso/" + due, why: "Te costó hace unos días. Resuélvelo de nuevo desde cero." };
  const daily = exerciseForDate(todayInSaoPaulo()).id;
  for (const { topic } of weakTopics()) {
    const id = byLevel(topic.exercises || []).find(x => !state.solved[x] && x !== daily);
    if (id) return { exercise: EXERCISE_BY_ID.get(id), href: "#ejercicio/" + id, why: "Refuerza " + topic.title + ", que es lo que más te cuesta ahora." };
  }
  const next = nextExercise(null);
  return next && { exercise: next, href: "#ejercicio/" + next.id, why: "Es el siguiente de tu ruta." };
}

// ===== Elegir las preguntas =====
// Las que ya vencieron, primero la que más cerca está de olvidarse, y, si sobra lugar, las que nunca se midieron de temas que ya viste.
function dueQuestions() {
  const today = todayInSaoPaulo();
  const due = QUESTIONS.filter(q => state.quiz[q.key] && quizRecord(q.key).due <= today)
    .map(q => ({ q, recall: recallNow(quizMemory(q.key, quizRecord(q.key))) })).sort((a, b) => a.recall - b.recall).map(x => x.q);
  const fresh = shuffle(QUESTIONS.filter(q => !state.quiz[q.key] && learned(q.topic)));
  return [...due, ...fresh];
}
// Sin dos seguidas del mismo tema, mientras se pueda: mezclar obliga a pensar cuál toca.
// Va primero el tema con más preguntas pendientes, para que no queden juntas al final.
function interleave(questions) {
  const rest = [...questions], out = [];
  const left = q => rest.filter(x => x.topic === q.topic).length;
  while (rest.length) {
    const last = out.length ? out[out.length - 1].topic : null;
    const others = rest.filter(q => q.topic !== last);
    const next = (others.length ? others : rest).reduce((a, b) => (left(b) > left(a) ? b : a));
    out.push(...rest.splice(rest.indexOf(next), 1));
  }
  return out;
}
const pendingQuestions = () => Math.min(SESSION_SIZE, dueQuestions().length);

// ===== La sesión en pantalla =====
// { kind: "dia" | "tema" | "nivel", id, date, queue, at, right, missed, done }. En la
// prueba de nivel, results guarda si cada tema se aprobó.
let training = null;

function startTraining(kind, id) {
  training = { kind, id, date: todayInSaoPaulo(), queue: [], at: 0, right: 0, first: 0, missed: [], done: false };
  if (kind === "nivel") {
    training.topics = RUTA.find(s => s.id === id).topics.filter(t => LESSONS[t.id]);
    training.pairs = training.topics.map(t => shuffle(QUESTIONS.filter(q => q.topic === t)).slice(0, 2));
    training.queue = training.pairs.map(p => p[0]);
    training.results = new Map();
    return;
  }
  const chosen = kind === "tema"
    ? shuffle(QUESTIONS.filter(q => q.topic.id === id)).sort((a, b) => stepOf(a) - stepOf(b))
    : interleave(dueQuestions().slice(0, SESSION_SIZE));
  training.queue = chosen.map(q => ({ ...q }));
  training.first = chosen.length;
}
const stepOf = question => (quizRecord(question.key) || { step: 1 }).step;
const sameTraining = (kind, id) => training && training.kind === kind && training.id === id && training.date === todayInSaoPaulo();
// Al salir a una sección se olvida la sesión terminada; una a medias, no.
function leaveTraining() {
  if (training && training.done) training = null;
}

function renderTraining(kind, id) {
  if (!sameTraining(kind, id)) startTraining(kind, id);
  $("trainBack").href = kind === "nivel" ? "#ruta" : "#practicar";
  $("trainBack").lastChild.textContent = kind === "nivel" ? "Ruta" : "Practicar";
  $("trainKind").textContent = kind === "nivel" ? "Prueba de nivel: " + stageName(id) : kind === "tema" ? "Reforzar un tema" : "Entrenamiento de hoy";
  if (kind === "nivel") (training.done ? renderLevelResult : renderLevelQuestion)();
  else if (!training.queue.length) renderNothingToTrain();
  else {
    // Vuelve de leer la lección: la pregunta que ya respondió no se repite ahora.
    if (!training.done && training.queue[training.at].answered && ++training.at >= training.queue.length) training.done = true;
    (training.done ? renderTrainingResult : renderTrainingQuestion)();
  }
}
const stageName = id => RUTA.find(s => s.id === id).stage.split(" · ")[1];

function paintTraining(title, done, total, ...content) {
  $("trainSteps").hidden = !total;
  $("trainSteps").classList.toggle("is-dense", total > 10);
  $("trainSteps").replaceChildren(...Array.from({ length: total }, (_, i) => node("i", i < done ? "is-done" : i === done ? "is-now" : "")));
  $("trainSteps").setAttribute("aria-label", done < total ? "Pregunta " + (done + 1) + " de " + total : "Terminado");
  $("trainTitle").textContent = title;
  $("trainBody").replaceChildren(...content);
}
function turnTraining(render) {
  render();
  window.scrollTo(0, 0);
  slideIn($("trainBody"), 1);
  $("trainTitle").focus({ preventScroll: true });
}
// Si la pregunta habla del ejemplo de la lección, va con él.
function trainingSample({ step, quiz }) {
  if (!quiz.ejemplo || !step.code) return null;
  const box = node("div", "quiz-sample", node("h2", "", "El ejemplo"));
  if (step.html) box.append(codeBlock(step.html, "html"));
  box.append(codeBlock(step.code, step.lang));
  return box;
}

function renderTrainingQuestion() {
  const { queue, at } = training, question = queue[at];
  const next = actionButton(at === queue.length - 1 ? "Terminar" : "Siguiente", "btn btn-main", () => {
    training.at++;
    if (training.at >= queue.length) finishTraining();
    else turnTraining(renderTrainingQuestion);
  });
  const buttons = node("div", "lesson-actions", next);
  buttons.hidden = true;
  const block = quizBlock(question.quiz, () => {}, {
    once: true,
    onAnswer(right) {
      question.answered = true;
      if (!question.again) {
        const wait = recordAnswer(question.key, right);
        buttons.before(node("p", "next-time", "Vuelve " + inDays(wait) + "."));
        if (right) training.right++;
        else {
          training.missed.push(question);
          queue.push({ ...question, again: true, answered: false }); // vuelve al final, una vez
          next.textContent = "Siguiente";
        }
      }
      if (!right) buttons.prepend(linkButton("Ver la lección", "#leccion/" + question.topic.id));
      buttons.hidden = false;
      // Que se vean la explicación y el botón, sin perder la respuesta elegida.
      setTimeout(() => buttons.scrollIntoView({ block: "nearest", behavior: calmMotion.matches ? "auto" : "smooth" }), 60);
    }
  });
  paintTraining(question.topic.title, at, queue.length, ...[
    question.again && node("p", "muted", "Otra vez, para que quede."), trainingSample(question), block, buttons
  ].filter(Boolean));
}

function finishTraining() {
  training.done = true;
  feedback("win");
  turnTraining(renderTrainingResult);
  if (training.right === training.first) setTimeout(() => throwConfetti($("trainTitle")), 150);
}
function renderTrainingResult() {
  const { right, first, missed, kind, id } = training;
  const parts = [node("p", "train-score", node("strong", "", String(right)), " de " + first + (right === 1 ? " acertada" : " acertadas") + " a la primera")];
  const topics = [...new Set(missed.map(q => q.topic))];
  if (topics.length) {
    parts.push(node("section", "", node("h2", "", "Vuelve a leer"), node("p", "muted", "Lo que fallaste vuelve mañana."),
      node("ul", "topic-links", ...topics.map(t => lessonRow(t)))));
  }
  const practice = kind === "tema"
    ? byLevel(TOPICS.find(t => t.id === id).exercises || []).filter(x => !state.solved[x]).map(x => ({ exercise: EXERCISE_BY_ID.get(x), href: "#ejercicio/" + x, why: "El siguiente ejercicio de este tema." }))[0] || nextPractice()
    : nextPractice();
  if (practice) {
    const go = linkButton(practice.exercise.title, practice.href);
    go.classList.add("btn-main");
    parts.push(node("section", "", node("h2", "", "Ahora, escribe código"), node("p", "", practice.why), node("div", "lesson-links", go)));
  }
  const more = kind === "dia" ? pendingQuestions() : 0;
  if (more) parts.push(node("div", "lesson-links", actionButton(more === 1 ? "Otra pregunta" : "Otras " + more + " preguntas", "btn", () => {
    startTraining("dia");
    turnTraining(renderTrainingQuestion);
  })));
  paintTraining("Entrenamiento terminado", 1, 0, ...parts);
}
function lessonRow(topic, text = "") {
  const a = node("a", "", node("span", "", topic.title), node("small", "", text || "Lección"));
  a.href = "#leccion/" + topic.id;
  return node("li", "", a);
}
function renderNothingToTrain() {
  const any = Object.keys(state.quiz).length;
  const next = Object.keys(state.quiz).filter(k => QUESTION_BY_KEY.has(k)).map(k => quizRecord(k).due).sort()[0];
  const practice = nextPractice();
  const links = [];
  if (any && practice) links.push(linkButton("Practicar: " + practice.exercise.title, practice.href));
  if (!any) links.push(linkButton("Ir a la ruta", "#ruta"), linkButton("Hacer una prueba de nivel", "#nivel/" + firstStage().id));
  if (links[0]) links[0].classList.add("btn-main");
  paintTraining(any ? "Estás al día" : "Todavía no hay preguntas", 0, 0,
    node("p", "", any ? "No queda ninguna pregunta por repasar. Las próximas llegan el " + dayText(next) + "."
      : "El entrenamiento repasa lo que ya viste. Termina una lección, o haz una prueba de nivel si ya sabes algo."),
    node("div", "lesson-links", ...links));
}
const dayText = date => dayFormat.format(new Date(dayNumber(date) * 86400000));

// ===== Prueba de nivel =====
// Una pregunta por tema; si la aciertas, otra. Un tema se aprueba con las dos, así
// no alcanza con adivinar. No se dice qué estuvo bien hasta el final.
function renderLevelQuestion() {
  const { queue, at, topics, pairs, results } = training, topic = topics[at], question = queue[at];
  const answer = right => {
    // Lo que falló de un tema que todavía no estudió no es para repasar: es para aprender.
    if (right || learned(topic)) recordAnswer(question.key, right);
    if (right && question === pairs[at][0] && pairs[at][1]) queue[at] = pairs[at][1];
    else {
      results.set(topic, right);
      training.at++;
    }
    if (training.at >= topics.length) finishLevel(true);
    else turnTraining(renderLevelQuestion);
  };
  const block = quizBlock(question.quiz, () => {}, { silent: true, onAnswer: right => { buzz("tap"); answer(right); } });
  block.append(actionButton("No lo sé", "quiet-btn dont-know", () => answer(false)));
  const stop = actionButton("Terminar aquí", "quiet-btn", () => finishLevel(false));
  paintTraining(topic.title, at, topics.length, ...[
    !at && !results.size && question === pairs[0][0] && node("p", "muted", "Son una o dos preguntas por tema. Si dudas, elige «No lo sé»: el resultado será más útil."),
    trainingSample(question), block, results.size ? node("p", "level-stop", stop) : null
  ].filter(Boolean));
}
function finishLevel(complete) {
  const passed = [...training.results.values()].filter(Boolean).length;
  training.done = true;
  training.before = state.levels[training.id] || "";
  if (complete) {
    state.levels[training.id] = [todayInSaoPaulo(), passed, training.results.size].join("|");
    saveState();
    feedback("win");
  }
  turnTraining(renderLevelResult);
  if (complete && passed === training.results.size) setTimeout(() => throwConfetti($("trainTitle")), 150);
}
function renderLevelResult() {
  const { results, before } = training;
  const good = [...results].filter(([, ok]) => ok).map(([t]) => t), bad = [...results].filter(([, ok]) => !ok).map(([t]) => t);
  const parts = [node("p", "train-score", node("strong", "", String(good.length)), " de " + results.size + (results.size === 1 ? " tema" : " temas") + " que ya dominas")];
  if (before) {
    const [date, passed, total] = before.split("|");
    parts.push(node("p", "muted", "La vez anterior, el " + dayText(date) + ": " + passed + " de " + total + "."));
  }
  if (bad.length) {
    const start = linkButton("Empezar por: " + bad[0].title, "#leccion/" + bad[0].id);
    start.classList.add("btn-main");
    parts.push(node("div", "lesson-links", start), node("section", "", node("h2", "", "Para aprender o reforzar"),
      node("ul", "topic-links", ...bad.map(t => lessonRow(t, lessonDone(t.id) ? "Lección terminada" : "Lección")))));
  }
  if (good.length) {
    const section = node("section", "", node("h2", "", "Ya lo tienes"), node("ul", "plain-list", ...good.map(t => node("li", "", t.title))));
    const skip = good.filter(t => !lessonDone(t.id));
    if (skip.length) {
      section.append(node("p", "muted", "Puedes saltarte sus lecciones y pasar a los ejercicios. Siempre las podrás abrir."),
        actionButton(skip.length === 1 ? "Dar por vista su lección" : "Dar por vistas sus " + skip.length + " lecciones", "btn", () => {
          for (const t of skip) {
            state.topics[lessonKey(t.id)] = true;
            if (!(t.exercises || []).length) state.topics[t.id] = true;
          }
          saveState();
          checkAchievements(true);
          renderLevelResult();
        }));
    }
    parts.push(section);
  }
  paintTraining(bad.length ? "Tu nivel en " + stageName(training.id) : stageName(training.id) + ", dominado", 1, 0, ...parts);
}

// ===== En las otras secciones =====
function renderTrainCard() {
  const count = pendingQuestions();
  const link = $("trainLink");
  link.textContent = count ? "Entrenar: " + count + (count === 1 ? " pregunta" : " preguntas") : "Entrenamiento al día";
  link.classList.toggle("is-calm", !count);
  const [weak] = weakTopics();
  $("weakCard").hidden = !weak;
  if (!weak) return;
  $("weakTopic").textContent = weak.topic.title;
  $("weakWhy").textContent = weak.why;
  $("weakCard").dataset.paper = paperOfStage(stageOfTopic(weak.topic));
  $("weakLink").href = LESSONS[weak.topic.id] ? "#entrenar/" + weak.topic.id : "#ruta";
}
// Prueba de nivel, debajo del título de cada etapa de la ruta.
function levelLink(stage) {
  const a = node("a", "level-link", "Prueba de nivel");
  a.href = "#nivel/" + stage.id;
  if (LEVEL_VALUE.test(state.levels[stage.id] || "")) {
    const [date, passed, total] = state.levels[stage.id].split("|");
    a.append(node("small", "", passed + " de " + total + " temas el " + dayText(date)));
  }
  return a;
}
function strengthRow({ topic, score, level, why }) {
  const bar = node("i");
  bar.style.setProperty("--part", Math.max(4, score * 100) + "%");
  const a = node("a", "", node("span", "", topic.title), node("small", "", level), node("div", "meter", bar), node("p", "", why));
  a.href = "#entrenar/" + topic.id;
  a.dataset.paper = paperOfStage(stageOfTopic(topic));
  return node("li", "", a);
}
// Ejercicios resueltos en la primera ejecución y sin pistas, en los días [from, to].
function firstTryRate(from, to) {
  const ids = Object.keys(state.solved).filter(id => state.solved[id] >= from && state.solved[id] <= to);
  return { total: ids.length, good: ids.filter(id => state.firstTry[id] && state.noHints[id]).length };
}
function renderStrength() {
  const today = todayInSaoPaulo();
  const now = firstTryRate(shiftDate(today, -29), today), past = firstTryRate(shiftDate(today, -59), shiftDate(today, -30));
  const percent = ({ good, total }) => Math.round((good / total) * 100) + " %";
  $("rateNow").textContent = now.total ? percent(now) : "–";
  $("rateText").textContent = !now.total ? "Resuelve algún ejercicio y aquí verás cuántos te salen a la primera y sin pistas."
    : "a la primera y sin pistas en los últimos 30 días (" + now.good + " de " + now.total + ")." + (past.total ? " En los 30 anteriores: " + percent(past) + "." : "");
  const all = measuredTopics().filter(s => LESSONS[s.topic.id]);
  $("strengthEmpty").hidden = !!all.length;
  $("strengthList").replaceChildren(...all.slice(0, 4).map(strengthRow));
  $("strengthMore").hidden = all.length <= 4;
  $("strengthRest").replaceChildren(...all.slice(4).map(strengthRow));
}
