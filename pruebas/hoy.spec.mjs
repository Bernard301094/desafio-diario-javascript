// «Hoy» repasa lo visto sin repetir el mismo ejercicio, con sus casos borde.
import { expect, solve, test } from "./base.mjs";

// Vive tantos días como se pida: cada día se elige el desafío y se resuelve.
const live = (page, { topics = [], solvedAgo = 20, days, lessons = true, only }) => page.evaluate(({ topics, solvedAgo, days, lessons, only }) => {
  Object.assign(state, defaultState());
  let today = shiftDate(todayInSaoPaulo(), 0);
  window.eval("todayInSaoPaulo = () => window.__today");
  window.__today = today;
  for (const id of topics) {
    if (lessons) state.topics[lessonKey(id)] = true;
    for (const e of TOPICS.find(t => t.id === id).exercises) state.solved[e] = shiftDate(today, -solvedAgo);
  }
  for (const id of only || []) state.solved[id] = shiftDate(today, -solvedAgo);
  const out = [];
  for (let d = 0; d < days; d++) {
    window.__today = today;
    const last = lastSolved(), seen = seenConcepts(), [choice] = dailyChoices(today), exercise = exerciseForDate(today);
    out.push({
      id: exercise.id, kind: choice ? choice.kind : "calendario", ago: last.has(exercise.id) ? daysBetween(last.get(exercise.id), today) : null,
      known: conceptsOf(exercise).every(c => seen.has(c)), topic: TOPIC_BY_EXERCISE.get(exercise.id)?.id, concept: conceptsOf(exercise)[0], tests: exercise.tests.length
    });
    state.daily[today] = exercise.id;
    state.completed[today] = { exerciseId: exercise.id, title: exercise.title };
    state.solved[exercise.id] ??= today;
    state.last[exercise.id] = today;
    today = shiftDate(today, 1);
  }
  return out;
}, { topics, solvedAgo, days, lessons, only });

test("sin progreso salen los ejercicios iniciales", async ({ page }) => {
  await page.goto("#hoy");
  const [first] = await live(page, { days: 1 });
  expect(first.kind).toBe("calendario");
  expect(await page.evaluate(() => { Object.assign(state, defaultState()); return exerciseForDate(todayInSaoPaulo()).id === calendarExercise(todayInSaoPaulo()).id; })).toBe(true);
});

test("con un solo ejercicio resuelto no lo repite", async ({ page }) => {
  await page.goto("#hoy");
  const days = await live(page, { only: ["suma-pares"], solvedAgo: 1, days: 14 });
  expect(days.map(d => d.id)).not.toContain("suma-pares");
  expect(new Set(days.map(d => d.id)).size).toBe(14);
});

test("con temas terminados trae otros ejercicios de los mismos conceptos", async ({ page }) => {
  await page.goto("#hoy");
  const days = await live(page, { topics: ["variables", "condicionales", "funciones", "arrays", "objetos", "strings"], days: 21 });
  const fresh = days.filter(d => d.kind === "repaso");
  expect(fresh.length).toBe(21);
  for (const d of fresh) { expect(d.ago, d.id).toBeNull(); expect(d.known, d.id).toBe(true); expect(d.tests).toBeGreaterThan(1); }
  // El mismo concepto principal no sale dos días seguidos.
  expect(days.filter((d, i) => i && d.concept === days[i - 1].concept).length).toBeLessThanOrEqual(2);
});

test("al agotarlos recicla el más antiguo, nunca uno reciente", async ({ page }) => {
  await page.goto("#hoy");
  const days = await live(page, { topics: ["html-estructura", "html-enlaces"], solvedAgo: 20, days: 40 });
  expect(days.some(d => d.kind === "otra-vez")).toBe(true);
  for (const d of days) if (d.ago !== null) expect(d.ago, d.id).toBeGreaterThanOrEqual(14);
  const again = days.filter(d => d.kind === "otra-vez").map(d => d.ago);
  // Primero salen las alternativas; después, lo que se resolvió antes de empezar.
  expect(days[0].kind).toBe("repaso");
  expect(again[0]).toBeGreaterThanOrEqual(20);
  const firstAgain = days.findIndex(d => d.kind === "otra-vez");
  for (const d of days.slice(0, firstAgain)) expect(d.ago, d.id).toBeNull();
});

test("si todo es reciente, sigue con la ruta", async ({ page }) => {
  await page.goto("#hoy");
  const only = await page.evaluate(() => VARIANT_EXERCISES.filter(v => TOPIC_BY_EXERCISE.get(v.id).id === "html-estructura").map(v => v.id));
  expect(only.length).toBeGreaterThan(2);
  const [first] = await live(page, { topics: ["html-estructura"], only, solvedAgo: 2, days: 1 });
  expect(first.kind).toBe("ruta");
  expect(first.ago).toBeNull();
});

test("con toda la ruta resuelta, sigue funcionando un año", async ({ page }) => {
  await page.goto("#hoy");
  const topics = await page.evaluate(() => TOPICS.filter(t => (t.exercises || []).length).map(t => t.id));
  const days = await live(page, { topics, solvedAgo: 60, days: 365 });
  for (const d of days) if (d.ago !== null) expect(d.ago, d.id).toBeGreaterThanOrEqual(14);
});

test("funciona sin conexión y explica por qué tocó", async ({ page, context }) => {
  await page.goto("#hoy");
  await page.evaluate(() => {
    for (const id of ["condicionales", "arrays"]) {
      state.topics[lessonKey(id)] = true;
      for (const e of TOPICS.find(t => t.id === id).exercises) state.solved[e] = shiftDate(todayInSaoPaulo(), -9);
    }
    state.daily = { [todayInSaoPaulo()]: "suma-pares" }; // elegido antes, y ya resuelto
    saveState();
  });
  await page.reload();
  await context.setOffline(true);
  expect(await page.evaluate(() => !!state.solved[session.exercise.id])).toBe(false);
  await expect(page.locator("#dailyWhy")).toContainText("Un ejercicio nuevo para repasar:");
  const id = await page.evaluate(() => session.exercise.id);
  await solve(page);
  expect(await page.evaluate(x => [state.completed[todayInSaoPaulo()].exerciseId === x, state.last[x] === todayInSaoPaulo(), !!state.solved[x]], id)).toEqual([true, true, true]);
});

test("una variante de «Hoy» es un ejercicio más, y no cuenta en la ruta", async ({ page }) => {
  await page.goto("#ejercicio/contar-largas");
  await expect(page.locator("#challengeTitle")).toHaveText("Canciones largas");
  await solve(page);
  expect(await page.evaluate(() => [!!state.solved["contar-largas"], !!state.solved["suma-pares"], solvedCount(EXERCISES.map(e => e.id))])).toEqual([true, false, 0]);
  await page.reload();
  expect(await page.evaluate(() => !!state.solved["contar-largas"])).toBe(true);
});

test("en cada lenguaje hay alternativas para no repetir", async ({ page }) => {
  await page.goto("#hoy");
  const stages = await page.evaluate(() => RUTA.map(s => ({ id: s.id, topics: s.topics.filter(t => (t.exercises || []).length).map(t => t.id) })).filter(s => ["html", "sql", "git", "java", "react", "ts", "node"].includes(s.id)));
  expect(stages.length).toBeGreaterThan(4);
  for (const { id, topics } of stages) {
    const days = await live(page, { topics, days: 5 });
    expect(days.map(d => [d.kind, d.ago, d.known]), id).toEqual(Array(5).fill(["repaso", null, true]));
  }
});

test("una alternativa de HTML se resuelve y no vuelve", async ({ page }) => {
  await page.goto("#hoy");
  const id = await page.evaluate(() => {
    Object.assign(state, defaultState());
    for (const e of RUTA.find(s => s.id === "html").topics.flatMap(t => t.exercises)) state.solved[e] = shiftDate(todayInSaoPaulo(), -20);
    saveState();
    return exerciseForDate(todayInSaoPaulo()).id;
  });
  await page.reload();
  await expect(page.locator("#dailyWhy")).toContainText("Un ejercicio nuevo para repasar");
  await solve(page);
  expect(await page.evaluate(id => [EXERCISE_BY_ID.get(id).varianteDe !== undefined, !!state.solved[id], dailyChoices(shiftDate(todayInSaoPaulo(), 1)).some(c => c.exercise.id === id)], id)).toEqual([true, true, false]);
});

test("el segundo repaso trae la alternativa, también en HTML", async ({ page }) => {
  await page.goto("#hoy");
  await page.evaluate(() => {
    Object.assign(state, defaultState());
    state.solved["css-imagen"] = shiftDate(todayInSaoPaulo(), -9);
    state.review["css-imagen"] = { ...newReview(1, todayInSaoPaulo()) };
    saveState();
  });
  await page.reload();
  await page.goto("#repaso/css-imagen");
  await expect(page.getByText("Una foto cuadrada sin deformar").first()).toBeVisible();
});

test("un ejercicio de la fábrica en otro lenguaje sale en «Hoy» desde su fecha", async ({ page }) => {
  const made = {
    id: "de-fabrica", title: "De fábrica", topic: "Consultas", difficulty: "Fácil", lang: "sql", varianteDe: "sql-ciudades", conceptos: ["sql-distinct"], origen: "ia", since: "2027-01-25",
    description: "Muestra las categorías.", hints: ["a", "b", "c"], explanation: "x", fn: "", example: "", base: "tienda", starter: "-- Tu consulta aquí\n", solution: "SELECT DISTINCT categoria FROM productos;",
    columns: ["categoria"], tests: [{ text: "Con los datos de la práctica", expected: [["bebidas"], ["panadería"], ["despensa"]] }]
  };
  await page.route("**/exercises-ia.js", route => route.fulfill({ contentType: "text/javascript", body: "EXERCISES.push(...[" + JSON.stringify(made) + "]);" }));
  await page.goto("#hoy");
  const pick = today => page.evaluate(today => {
    Object.assign(state, defaultState());
    window.eval("todayInSaoPaulo = () => window.__today");
    window.__today = today;
    // Con todo lo demás de SQL resuelto, el nuevo es el único que no repite.
    for (const e of [...EXERCISES, ...VARIANT_EXERCISES]) if (e.lang === "sql" && e.id !== "de-fabrica") state.solved[e.id] = shiftDate(today, -30);
    const [choice] = dailyChoices(today);
    return [choice.exercise.id, choice.kind, choice.stage.id, isReleased(EXERCISE_BY_ID.get("de-fabrica"))];
  }, today);
  expect(await pick("2027-01-25")).toEqual(["de-fabrica", "repaso", "sql", true]);
  expect((await pick("2027-01-24")).slice(-1)).toEqual([false]);
  expect((await pick("2027-01-24"))[0]).not.toBe("de-fabrica");
  await page.goto("#ejercicio/de-fabrica");
  await solve(page);
  expect(await page.evaluate(d => calendarExercise(d).id === "de-fabrica", "2027-01-25")).toBe(false);
});
