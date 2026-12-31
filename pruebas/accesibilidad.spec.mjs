// axe-core en cada pantalla, en claro y en oscuro: contraste, nombres de los botones, roles…
import { createRequire } from "node:module";
import { expect, setCode, test } from "./base.mjs";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const VIEWS = ["hoy", "practicar", "ruta", "historial", "entrenar", "cuaderno", "cursos", "curso/java", "proyecto/tareas", "leccion/variables",
  "ejercicio/suma-pares", "ejercicio/html-presentacion", "ejercicio/sql-economicos", "ejercicio/git-amend"];

// Problemas que encuentra axe en la página tal como está.
async function problems(page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => (await axe.run(document, {
    runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"], resultTypes: ["violations"]
  })).violations.map(v => v.id + ": " + v.nodes.slice(0, 5).map(n => n.target.join(" ")).join(", ")));
}

for (const colorScheme of ["light", "dark"]) {
  test.describe(colorScheme === "light" ? "claro" : "oscuro", () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: "reduce" } });
    for (const view of VIEWS) {
      test("accesibilidad de " + view, async ({ page }) => {
        await page.goto("#" + view);
        await page.waitForTimeout(300);
        expect(await problems(page)).toEqual([]);
      });
    }
    test("accesibilidad de los tests que fallan y del tutor", async ({ page }) => {
      await page.goto("#ejercicio/dividir-cuenta");
      await setCode(page, "function dividirCuenta(total, personas) {\n  return { cadaUna: Math.ceil(total / personas), sobra: total % personas };\n}");
      await page.click("#runTests");
      await expect(page.locator(".result-summary")).toBeVisible();
      await page.evaluate(() => {
        const ayuda = step => ({ doubt: "¿Voy bien?", step, code: editor.value, help: { observacion: "Mira `%`.", pregunta: "¿Qué da?", linea: 2, concepto: "resto", ejemplo: "const a = 7 % 2;" } });
        talks.set("dividir-cuenta", [ayuda(0), ayuda(1)]);
        renderTutor();
        openTutor();
      });
      await page.waitForTimeout(300);
      expect(await problems(page)).toEqual([]);
    });
    test("accesibilidad del IDE a pantalla completa", async ({ page }) => {
      await page.goto("#ejercicio/suma-pares");
      await page.locator("#openIde").click();
      await page.waitForTimeout(300);
      expect(await problems(page)).toEqual([]);
      await page.locator("#consoleToggle").click();
      await page.waitForTimeout(300);
      expect(await problems(page)).toEqual([]);
    });
    test("accesibilidad del Cuaderno IDE", async ({ page }) => {
      await page.goto("#cuaderno");
      await page.getByRole("button", { name: "Java", exact: true }).click();
      await expect(page.locator("#notebook .live.is-ide")).toBeVisible();
      await page.waitForTimeout(300);
      expect(await problems(page)).toEqual([]);
    });
    test("accesibilidad del Redactor con IA", async ({ page }) => {
      await page.goto("#practicar");
      await page.locator("#openAiStudio").click();
      await expect(page.locator("#aiStudio")).toBeVisible();
      await page.waitForTimeout(300);
      expect(await problems(page)).toEqual([]);
    });
  });
}
