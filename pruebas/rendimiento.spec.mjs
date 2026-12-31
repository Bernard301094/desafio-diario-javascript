// Lo que hace que la app gaste poco: que no se dibuje ni se guarde lo que no se ve.
import { expect, test, typeAt } from "./base.mjs";

const nodes = page => page.evaluate(() => document.querySelectorAll("*").length);

test("Practicar dibuja los ejercicios a medida que se llega a ellos", async ({ page }) => {
  await page.goto("#practicar");
  const rows = page.locator("#libraryList li"), total = await page.evaluate(() => EXERCISES.filter(isReleased).length);
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeLessThan(total / 2);
  // Hasta el final: aparecen todos, y la página no cambia mucho de altura.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(done => setTimeout(done, 25)); }
  });
  await expect(rows).toHaveCount(total);
  expect(Math.abs(await page.evaluate(() => document.documentElement.scrollHeight) - height) / height).toBeLessThan(.06);
});

test("al volver a Practicar, la lista sigue donde estaba", async ({ page }) => {
  await page.goto("#practicar");
  for (let i = 0; i < 6; i++) { await page.evaluate(() => scrollBy(0, 900)); await page.waitForTimeout(120); }
  const link = page.locator("#libraryList a").filter({ visible: true });
  const title = await page.evaluate(() => [...document.querySelectorAll("#libraryList a")].find(a => a.getBoundingClientRect().top > 200).getAttribute("href"));
  await expect(link.first()).toBeAttached();
  const top = () => page.evaluate(href => Math.round(document.querySelector("#libraryList a[href='" + href + "']").getBoundingClientRect().top), title);
  const before = await top();
  await page.locator("#libraryList a[href='" + title + "']").click();
  await expect(page.locator("#practiceBack")).toBeVisible();
  await page.locator("#practiceBack").click();
  await expect(page.locator("#libraryList a[href='" + title + "']")).toBeVisible();
  expect(Math.abs(await top() - before)).toBeLessThan(60);
});

test("las secciones que no se ven no quedan ocupando memoria", async ({ page }) => {
  await page.goto("#hoy");
  const start = await nodes(page);
  for (const view of ["practicar", "ruta", "historial", "cursos", "hoy"]) { await page.goto("#" + view); await page.waitForTimeout(150); }
  expect(await nodes(page)).toBeLessThan(start * 1.8);
});

test("un tema de la ruta muestra lo suyo al abrirlo", async ({ page }) => {
  await page.goto("#ruta");
  const topic = page.locator(".topic").first();
  await expect(topic.locator("li")).toHaveCount(0);
  await topic.locator("summary").click();
  await expect(topic.locator("li").first()).toBeVisible();
  await page.goto("#hoy");
  await page.goto("#ruta");
  await expect(page.locator(".topic").first().locator("li").first()).toBeVisible(); // sigue abierto
});

test("los motores se cierran en reposo y vuelven solos", async ({ page }) => {
  await page.goto("#ejercicio/suma-pares");
  await page.locator("#openIde").click();
  await page.locator("#codeEditor").click();
  await page.waitForFunction(() => engineReady, null, { timeout: 30000 });
  await page.evaluate(() => { editor.blur(); restEngines(); });
  expect(await page.evaluate(() => !!engine)).toBe(false);
  await page.locator("#codeEditor").click();
  await page.waitForFunction(() => engineReady, null, { timeout: 30000 });
  await typeAt(page, "function sumaPares(numeros) {\n  numeros.", "fil", "\n}");
  await expect(page.locator("#suggestList li").first()).toContainText("filter");
});
