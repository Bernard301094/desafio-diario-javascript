"use strict";
/* Repaso espaciado de ejercicios. Uno entra en el repaso si costó resolverlo. Cuándo vuelve lo
   calcula memoria.js según cómo te salió cada vez; cuando puede esperar más de un mes y
   medio, queda dominado. Una variante tiene el id del original: su progreso es el mismo.
   state.review: ejercicio -> { due, step, draft, hints, runs }. step: repasos superados
   seguidos, hasta 2. */

const REVIEW_DAYS = [2, 7, 21]; // los plazos fijos de antes: para calcular la memoria de esos repasos
const FIRST_REVIEW = 2;         // un ejercicio entero no vuelve al día siguiente
const MASTERED_DAYS = 45;
const HARD_RUNS = 4; // envíos a partir de las que se considera que costó

// En el segundo repaso sale otra versión si existe (variantes.js).
const VARIANT_STEP = 1;
const reviewExercise = id => (state.review[id] && state.review[id].step === VARIANT_STEP && VARIANTES[id]) || EXERCISE_BY_ID.get(id);

const reviewDate = days => shiftDate(todayInSaoPaulo(), days);
const newReview = (step, due) => ({ due, step, draft: null, hints: 0, runs: 0 });

const reviewMemory = id => {
  const { due, step } = state.review[id], days = REVIEW_DAYS[step];
  return memoryOf(id, due, () => ({ stability: days, difficulty: 6, last: shiftDate(due, -days) }));
};
const reviewLoad = date => Object.values(state.review).filter(r => r.due === date).length;

// Pendientes para hoy, primero los más atrasados.
function dueReviews() {
  const today = todayInSaoPaulo();
  return Object.keys(state.review)
    .filter(id => state.review[id].due <= today)
    .sort((a, b) => (state.review[a].due < state.review[b].due ? -1 : 1));
}
// Al resolver un ejercicio por primera vez.
function scheduleReview(id, hints, runs) {
  if (hints === 0 && runs < HARD_RUNS) return "";
  const wait = remember(id, null, hints > 1 ? GRADE.forgot : GRADE.hard, { min: FIRST_REVIEW });
  state.review[id] = newReview(0, reviewDate(wait));
  return "Este te costó un poco: lo vas a repasar " + inDays(wait) + ".";
}
// Al resolverlo de nuevo desde el repaso. Devuelve el mensaje para mostrar.
function finishReview(id, helps = 0) {
  const { step, runs } = state.review[id];
  const hints = state.review[id].hints + helps;
  // Una sola pista, o acertar al cuarto envío, es recordarlo a medias; más que eso, no recordarlo.
  const trouble = hints + Math.max(0, runs - HARD_RUNS + 1);
  const grade = trouble > 1 ? GRADE.forgot : trouble ? GRADE.hard : runs > 1 ? GRADE.good : GRADE.easy;
  const wait = remember(id, reviewMemory(id), grade, { min: FIRST_REVIEW, load: reviewLoad });
  if (grade >= GRADE.good && wait >= MASTERED_DAYS) {
    delete state.review[id];
    state.mastered[id] = true;
    return "¡Dominado! Lo recuerdas tan bien que ya no hace falta repasarlo.";
  }
  state.review[id] = newReview(grade === GRADE.forgot ? 0 : Math.min(step + 1, 2), reviewDate(wait));
  return { [GRADE.forgot]: "Todavía cuesta: vuelve ", [GRADE.hard]: "Lo sacaste con algo de ayuda: vuelve ", [GRADE.good]: "Repaso superado: vuelve ", [GRADE.easy]: "¡Al primer envío! Vuelve " }[grade] + inDays(wait) + ".";
}
// Progreso anterior al repaso: entran los que se resolvieron con pistas, uno por día.
function seedReviews(loaded) {
  const review = {};
  const hintsById = {};
  for (const [date, done] of Object.entries(loaded.completed)) hintsById[done.exerciseId] = loaded.hintsUsed[date] || 0;
  for (const [id, record] of Object.entries(loaded.practice)) hintsById[id] = Math.max(hintsById[id] || 0, record.hints || 0);
  Object.keys(loaded.solved)
    .filter(id => hintsById[id] > 0 && EXERCISE_BY_ID.has(id))
    .forEach((id, i) => { review[id] = newReview(0, reviewDate(i + 1)); });
  return review;
}

function renderReviewBadge() {
  const count = dueReviews().length;
  $("reviewBadge").hidden = !count;
  $("reviewBadge").textContent = count;
  $("reviewBadge").setAttribute("aria-label", count + (count === 1 ? " repaso pendiente" : " repasos pendientes"));
}
function renderReviews() {
  const due = dueReviews();
  const later = Object.keys(state.review).filter(id => !due.includes(id));
  $("reviewTitle").textContent = due.length ? "Para repasar hoy" : "Repaso";
  $("reviewList").replaceChildren(...due.map(id => exerciseLink(reviewExercise(id), "#repaso/" + id)));
  let text = "Los ejercicios que te cuesten (con pistas o " + HARD_RUNS + " envíos o más) van a volver a aparecer aquí, justo antes de que los olvides.";
  if (due.length) text = "Resuélvelos de nuevo desde cero, sin mirar tu solución anterior.";
  else if (later.length) {
    const next = later.map(id => state.review[id].due).sort()[0];
    text = "Nada para hoy. El próximo repaso es el " + dayFormat.format(new Date(dayNumber(next) * 86400000)) + ".";
  }
  $("reviewText").textContent = text;
  renderUpcoming();
}
