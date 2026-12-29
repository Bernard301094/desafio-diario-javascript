// axe-core en cada pantalla, en claro y en oscuro: contraste, nombres de los botones, roles…
import { createRequire } from "node:module";
import { expect, test } from "./base.mjs";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const VIEWS = ["hoy", "practicar", "ruta", "historial", "entrenar", "cuaderno", "cursos", "curso/java", "proyecto/tareas", "leccion/variables",
  "ejercicio/suma-pares", "ejercicio/html-presentacion", "ejercicio/sql-economicos", "ejercicio/git-amend"];

for (const colorScheme of ["light", "dark"]) {
  test.describe(colorScheme === "light" ? "claro" : "oscuro", () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: "reduce" } });
    for (const view of VIEWS) {
      test("accesibilidad de " + view, async ({ page }) => {
        await page.goto("#" + view);
        await page.waitForTimeout(300);
        await page.addScriptTag({ path: axePath });
        const problems = await page.evaluate(async () => (await axe.run(document, {
          runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"], resultTypes: ["violations"]
        })).violations.map(v => v.id + ": " + v.nodes.slice(0, 5).map(n => n.target.join(" ")).join(", ")));
        expect(problems).toEqual([]);
      });
    }
  });
}
