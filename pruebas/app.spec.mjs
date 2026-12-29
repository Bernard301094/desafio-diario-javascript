import { codeWithCaret, expect, setCode, solve, test, typeAt } from "./base.mjs";

test("el desafío del día: fallar, corregir y sumar a la racha", async ({ page }) => {
  await page.goto("#hoy");
  await setCode(page, "// todavía nada");
  await page.locator("#runTests").click();
  await expect(page.locator(".result-summary")).toBeVisible();
  await expect(page.locator(".result-summary.ok")).toHaveCount(0);
  await solve(page);
  await expect(page.locator("#explanationBox")).toBeVisible();
  await expect(page.locator("#statStreak")).toHaveText("1");
  await page.reload();
  await expect(page.locator("#dayDone")).toBeVisible();
});

test("lo escrito se conserva al recargar", async ({ page }) => {
  await page.goto("#ejercicio/suma-pares");
  await typeAt(page, "", "let mio = 1;");
  await page.reload();
  await expect(page.locator("#codeEditor")).toHaveValue(/let mio = 1;/);
});

test("pistas: salen de una en una", async ({ page }) => {
  await page.goto("#ejercicio/suma-pares");
  await page.locator("#hintBtn").click();
  await expect(page.locator(".hint")).toHaveCount(1);
  await expect(page.locator("#hintCount")).toHaveText("Ver pista 2 de 3");
});

// Uno de cada lenguaje, con su motor de verdad.
for (const id of ["suma-pares", "ts-saludar", "rx-contador", "dom-contador", "html-presentacion", "css-colores", "sql-economicos", "node-argumentos"]) {
  test("se resuelve " + id, async ({ page }) => {
    await page.goto("#ejercicio/" + id);
    await solve(page);
  });
}

test("HTML: h1 se completa con el cursor en el centro", async ({ page }) => {
  await page.goto("#ejercicio/html-presentacion");
  await typeAt(page, "", "h1");
  await page.locator("#suggestList li").first().click();
  expect(await codeWithCaret(page)).toBe("<h1>|</h1>");
  await typeAt(page, "<p>Esto ", "es", "</p>");
  await expect(page.locator("#suggest")).toBeHidden();
});

test("Ordenar arregla la sangría y se puede deshacer", async ({ page }) => {
  await page.goto("#ejercicio/suma-pares");
  await setCode(page, "function a(){return 1}");
  await page.locator("#orderCode").click();
  await expect(page.locator("#codeEditor")).toHaveValue("function a() {\n  return 1;\n}\n");
  await page.locator("#toastAction").click();
  await expect(page.locator("#codeEditor")).toHaveValue("function a(){return 1}");
});

test("los sonidos se silencian y se recuerda", async ({ page }) => {
  await page.goto("#ejercicio/suma-pares");
  const speaker = page.locator(".editor-head .sound-toggle");
  await expect(speaker).toHaveAttribute("aria-pressed", "true");
  await speaker.click();
  await page.goto("#historial");
  await expect(page.locator("#soundPicker")).not.toBeChecked();
  await page.reload();
  await expect(page.locator("#soundPicker")).not.toBeChecked();
});

test("lección: responder bien explica por qué", async ({ page }) => {
  await page.goto("#leccion/variables");
  const options = page.locator(".option");
  for (let i = 0; i < await options.count(); i++) if (await options.nth(i).isEnabled()) await options.nth(i).click();
  await expect(page.locator(".option.is-right")).toHaveCount(1);
  await expect(page.locator(".option-note").filter({ hasText: "Correcto." })).toBeVisible();
});

test("cuaderno: una nota se guarda y se ejecuta", async ({ page }) => {
  await page.goto("#cuaderno");
  await page.getByRole("button", { name: "JavaScript" }).click();
  await page.locator("#notebook .live-actions .btn").click();
  await expect(page.locator(".console-line")).toHaveText("Hola, mundo");
  await page.locator(".note-title").fill("Mi prueba");
  await page.goto("#cuaderno");
  await expect(page.locator(".exercise-list .name").first()).toContainText("Mi prueba");
});

test("copia de seguridad: guardar e importar suma, no borra", async ({ page }) => {
  await page.goto("#ejercicio/suma-pares");
  await solve(page);
  await page.goto("#historial");
  const wait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Guardar copia" }).click();
  const path = await (await wait).path();
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload();
  expect(await page.evaluate(() => !!state.solved["suma-pares"])).toBe(false);
  await page.locator("input[type=file]").setInputFiles(path);
  await expect.poll(() => page.evaluate(() => !!state.solved["suma-pares"])).toBe(true);
});

test("nada se sale de la pantalla en un teléfono angosto", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const view of ["hoy", "practicar", "ruta", "historial", "cuaderno", "cursos", "ejercicio/sql-economicos", "leccion/variables"]) {
    await page.goto("#" + view);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), view).toBeLessThanOrEqual(360);
  }
});

test.describe("la bienvenida", () => {
  test.use({ intro: true });
  test("dura lo justo y no se repite al recargar", async ({ page }) => {
    await page.goto("");
    await expect(page.locator("#intro")).toBeVisible();
    await expect(page.locator("#intro")).toHaveCount(0, { timeout: 4000 });
    await page.reload();
    await expect(page.locator("#intro")).toHaveCount(0);
  });
  test("un toque la salta", async ({ page }) => {
    await page.goto("");
    await page.locator("#intro").tap();
    await expect(page.locator("#intro")).toHaveCount(0, { timeout: 900 });
  });
});

test.describe("con movimiento reducido", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("sin confeti, y todo sigue funcionando", async ({ page }) => {
    await page.goto("#ejercicio/suma-pares");
    await solve(page);
    await expect(page.locator("canvas.confetti")).toHaveCount(0);
  });
});
