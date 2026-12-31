import { expect, setCode, solve, test } from "./base.mjs";

// Progreso de antes de FSRS: sin state.memory.
const OLD = {
  solved: { "suma-pares": "2026-01-01", "contar-vocales": "2026-01-01" },
  review: { "suma-pares": [0, 0], "contar-vocales": [2, 4] } // [paso, días que faltan]
};
const seed = (page, old) => page.evaluate(({ solved, review }) => {
  Object.assign(state.solved, solved);
  for (const [id, [step, days]] of Object.entries(review)) state.review[id] = newReview(step, reviewDate(days));
  QUESTIONS.slice(0, 6).forEach((q, i) => { state.quiz[q.key] = [reviewDate(i - 2), i, i + 1, i % 2].join("|"); });
  delete state.memory;
  saveState();
}, old);

test("los repasos ya programados conservan su día", async ({ page }) => {
  await page.goto("#hoy");
  await seed(page, OLD);
  const dates = () => page.evaluate(() => JSON.stringify([state.quiz, Object.entries(state.review).map(([id, r]) => [id, r.due, r.step])]));
  const before = await dates();
  await page.reload();
  await page.goto("#practicar");
  await expect(page.locator("#reviewTitle")).toHaveText("Para repasar hoy");
  await expect(page.locator("#reviewList a")).toHaveCount(1);
  await expect(page.locator("#upcomingDays li")).toHaveCount(7);
  await page.goto("#historial");
  await page.goto("#entrenar");
  expect(await dates()).toBe(before);
});

test("un repaso al primer envío vuelve más tarde que uno con pistas", async ({ page }) => {
  const waits = [];
  for (const hints of [0, 1, 3]) {
    await page.goto("#hoy");
    await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem("desafio-diario-intro", "1"); });
    await page.reload();
    await seed(page, { solved: OLD.solved, review: { "suma-pares": [1, 0], "contar-vocales": [2, 4] } });
    await page.reload();
    await page.goto("#repaso/suma-pares");
    if (hints) {
      await page.locator("#openIde").click();
      await page.locator("#ideHelp").click();
      for (let i = 0; i < hints; i++) await page.locator("#hintBtn").click();
    }
    await solve(page);
    waits.push(await page.evaluate(() => daysBetween(todayInSaoPaulo(), state.review["suma-pares"].due)));
  }
  expect(waits[0]).toBeGreaterThan(waits[1]);
  expect(waits[1]).toBeGreaterThan(waits[2]);
  expect(waits[2]).toBe(2);
});

test("la memoria crece al acertar y se acorta al fallar", async ({ page }) => {
  await page.goto("#hoy");
  const result = await page.evaluate(() => {
    const real = todayInSaoPaulo;
    let today = real();
    window.eval("todayInSaoPaulo = () => window.__today"); // el calendario avanza a mano
    const step = right => {
      window.__today = today;
      const wait = recordAnswer(QUESTIONS[0].key, right);
      today = shiftDate(today, wait);
      return wait;
    };
    const run = answers => answers.map(step);
    const good = run([true, true, true, true]);
    const lapse = run([false, true, true]);
    window.__today = today;
    const same = [recordAnswer(QUESTIONS[1].key, true), recordAnswer(QUESTIONS[1].key, true)];
    return { good, lapse, same, valid: Object.values(state.quiz).every(v => QUIZ_VALUE.test(v)) && Object.values(state.memory).every(v => MEMORY_VALUE.test(v)) };
  });
  for (let i = 1; i < result.good.length; i++) expect(result.good[i]).toBeGreaterThan(result.good[i - 1]);
  expect(result.lapse[0]).toBe(1);
  expect(result.lapse[2]).toBeLessThan(result.good[3]);
  expect(result.same[1]).toBe(result.same[0]); // repetirla el mismo día no la aleja
  expect(result.valid).toBe(true);
});

test("un ejercicio que cuesta entra en el repaso y termina dominado", async ({ page }) => {
  await page.goto("#ejercicio/suma-pares");
  await page.locator("#openIde").click();
  await page.locator("#ideHelp").click();
  await page.locator("#hintBtn").click();
  await setCode(page, null);
  await solve(page);
  await expect(page.locator("#results")).toContainText("lo vas a repasar en 2 días");
  const waits = await page.evaluate(() => {
    let today = todayInSaoPaulo();
    window.eval("todayInSaoPaulo = () => window.__today");
    const waits = [];
    while (state.review["suma-pares"] && waits.length < 12) {
      const { due } = state.review["suma-pares"];
      waits.push(daysBetween(today, due));
      window.__today = today = due;
      state.review["suma-pares"].runs = 2;
      finishReview("suma-pares");
    }
    return { waits, mastered: !!state.mastered["suma-pares"] };
  });
  expect(waits.mastered).toBe(true);
  expect(waits.waits.length).toBeGreaterThanOrEqual(3);
  expect(waits.waits.length).toBeLessThanOrEqual(5);
});
