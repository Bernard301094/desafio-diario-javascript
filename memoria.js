"use strict";
/* Cuándo conviene repasar cada cosa. Usa FSRS (vendor/fsrs.js), un modelo de la memoria hecho
   con millones de repasos reales. De cada pregunta y ejercicio guarda dos números:
   - la fuerza: los días que pasan hasta que la probabilidad de recordarlo baja al 90 %;
   - la dificultad, de 1 a 10, que hace crecer la fuerza más despacio.
   Ese 90 % es el momento de repasar: antes se gana poco, y después ya se olvidó.
   state.memory: clave -> "fuerza|dificultad|último repaso|próximo". Las fechas de cada repaso
   siguen donde estaban (state.quiz y state.review). Si no coinciden con las de aquí, porque
   vienen de antes de FSRS o de otro dispositivo, la memoria se calcula a partir de ellas:
   así ningún repaso programado cambia de día. */

const RECALL = .9;
const MAX_WAIT = 365;
const MEMORY_VALUE = /^\d{1,4}(?:\.\d{1,2})?\|\d{1,2}(?:\.\d{1,2})?\|\d{4}-\d{2}-\d{2}\|\d{4}-\d{2}-\d{2}$/;
const GRADE = { forgot: 1, hard: 2, good: 3, easy: 4 };
const fsrs = FSRS({ request_retention: RECALL, maximum_interval: MAX_WAIT, enable_short_term: false, enable_fuzz: false });


/* La memoria de key, que tiene que repasarse el día due. guess() la calcula si no está o no
   coincide: { stability, difficulty, last }. */
function memoryOf(key, due, guess) {
  const text = state.memory[key];
  if (text && MEMORY_VALUE.test(text)) {
    const [stability, difficulty, last, next] = text.split("|");
    if (next === due) return { stability: +stability, difficulty: +difficulty, last };
  }
  return guess();
}
// Con qué probabilidad se recuerda hoy.
const recallNow = memory => fsrs.forgetting_curve(Math.max(0, daysBetween(memory.last, todayInSaoPaulo())), memory.stability);

/* Anota un repaso hecho hoy y devuelve cuántos días faltan para el próximo. memory es null la
   primera vez; load(fecha) dice cuánto hay ya ese día. */
function remember(key, memory, grade, { min = 1, load } = {}) {
  const today = todayInSaoPaulo(), elapsed = memory ? Math.max(1, daysBetween(memory.last, today)) : 0;
  const next = fsrs.next_state(memory && { stability: memory.stability, difficulty: memory.difficulty }, elapsed, grade);
  let wait = Math.max(min, Math.round(fsrs.next_interval(next.stability, elapsed)));
  // Unos días antes o después dan casi lo mismo: se elige el que tenga menos cosas.
  const slack = wait < 7 || !load ? 0 : Math.max(1, Math.round(wait * .08));
  if (slack) {
    const options = Array.from({ length: slack * 2 + 1 }, (_, i) => wait - slack + i).filter(d => d <= MAX_WAIT);
    const cost = d => load(shiftDate(today, d)) + Math.abs(d - wait) / 100;
    wait = options.reduce((best, d) => (cost(d) < cost(best) ? d : best), wait);
  }
  const round = n => String(Math.round(n * 100) / 100);
  state.memory[key] = [round(next.stability), round(next.difficulty), today, shiftDate(today, wait)].join("|");
  return wait;
}
// De dos versiones, la del último repaso.
function newerMemory(a, b) {
  if (!MEMORY_VALUE.test(a) || !MEMORY_VALUE.test(b)) return MEMORY_VALUE.test(a) ? a : b;
  const [x, y] = [a, b].map(text => text.split("|"));
  return x[2] !== y[2] ? (x[2] > y[2] ? a : b) : x[3] < y[3] ? a : b;
}
// "mañana", "en 5 días", "en 2 meses"
function inDays(days) {
  if (days <= 1) return "mañana";
  if (days < 45) return "en " + days + " días";
  const months = Math.round(days / 30.4);
  return months >= 12 ? "en un año" : "en " + months + " meses";
}

// ===== Lo que viene =====
// Preguntas y ejercicios de cada uno de los próximos 7 días; lo atrasado cuenta para hoy.
function upcoming() {
  const today = todayInSaoPaulo(), days = Array.from({ length: 7 }, (_, i) => ({ date: shiftDate(today, i), count: 0 }));
  const dues = [...Object.keys(state.quiz).filter(k => QUESTION_BY_KEY.has(k)).map(k => quizRecord(k).due), ...Object.values(state.review).map(r => r.due)];
  for (const due of dues) {
    const day = days[Math.max(0, daysBetween(today, due))];
    if (day) day.count++;
  }
  return days;
}
function renderUpcoming() {
  const days = upcoming(), top = Math.max(...days.map(d => d.count)), total = days.reduce((n, d) => n + d.count, 0);
  $("upcoming").hidden = !total;
  if (!total) return;
  const name = new Intl.DateTimeFormat("es", { timeZone: "UTC", weekday: "long" });
  $("upcomingDays").replaceChildren(...days.map(({ date, count }, i) => {
    const bar = node("i"), item = node("li", i ? "" : "is-today", node("b", "", String(count)), bar, node("span", "", i ? WEEKDAYS[(dayNumber(date) + 3) % 7] : "Hoy"));
    bar.style.setProperty("--part", 100 * count / top + "%");
    item.setAttribute("aria-label", (i ? name.format(new Date(dayNumber(date) * 86400000)) : "Hoy") + ": " + count);
    return item;
  }));
}
