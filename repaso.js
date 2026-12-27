"use strict";
/* Repaso espaciado. Un ejercicio entra en el repaso si costó resolverlo. Vuelve
   a los 2 días y, si sale bien, a los 7 y a los 21; después queda dominado. Una
   variante tiene el id del original: su progreso es el mismo.
   state.review: ejercicio -> { due, step, draft, hints, runs } */

const REVIEW_DAYS = [2, 7, 21];
const HARD_RUNS = 4; // ejecuciones a partir de las que se considera que costó

// En el segundo repaso, a los 7 días, sale otra versión si existe (variantes.js).
const VARIANT_STEP = 1;
const reviewExercise = id => (state.review[id] && state.review[id].step === VARIANT_STEP && VARIANTES[id]) || EXERCISE_BY_ID.get(id);

const reviewDate = days => shiftDate(todayInSaoPaulo(), days);
const newReview = (step, due) => ({ due, step, draft: null, hints: 0, runs: 0 });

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
  state.review[id] = newReview(0, reviewDate(REVIEW_DAYS[0]));
  return "Este te costó un poco: lo vas a repasar en " + REVIEW_DAYS[0] + " días.";
}
// Al resolverlo de nuevo desde el repaso. Devuelve el mensaje para mostrar.
function finishReview(id, helps = 0) {
  const { step, runs } = state.review[id];
  const hints = state.review[id].hints + helps;
  if (hints > 0 || runs >= HARD_RUNS) {
    state.review[id] = newReview(0, reviewDate(REVIEW_DAYS[0]));
    return "Todavía cuesta: vuelve en " + REVIEW_DAYS[0] + " días.";
  }
  if (step + 1 >= REVIEW_DAYS.length) {
    delete state.review[id];
    state.mastered[id] = true;
    return "¡Dominado! Superaste todos los repasos de este ejercicio.";
  }
  state.review[id] = newReview(step + 1, reviewDate(REVIEW_DAYS[step + 1]));
  return "Repaso superado: vuelve en " + REVIEW_DAYS[step + 1] + " días.";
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
  let text = "Los ejercicios que te cuesten (con pistas o " + HARD_RUNS + " ejecuciones o más) van a volver a aparecer aquí unos días después.";
  if (due.length) text = "Resuélvelos de nuevo desde cero, sin mirar tu solución anterior.";
  else if (later.length) {
    const next = later.map(id => state.review[id].due).sort()[0];
    text = "Nada para hoy. El próximo repaso es el " + dayFormat.format(new Date(dayNumber(next) * 86400000)) + ".";
  }
  $("reviewText").textContent = text;
}
