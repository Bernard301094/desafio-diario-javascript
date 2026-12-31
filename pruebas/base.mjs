// Lo común de las pruebas: abrir la app sin la bienvenida, avisar de cualquier error de la
// página y resolver un ejercicio con su solución oficial.
import { expect, test as base } from "@playwright/test";

export { expect };
export const test = base.extend({
  intro: [false, { option: true }],
  page: async ({ page, intro }, use) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    if (!intro) await page.addInitScript(() => { if (window === top) sessionStorage.setItem("desafio-diario-intro", "1"); });
    await use(page);
    expect(errors, "errores de JavaScript en la página").toEqual([]);
  }
});

export const setCode = (page, code) => page.evaluate(text => { if (typeof openIde === "function") openIde(); setCode(text ?? session.exercise.solution); editor.blur(); }, code);
export async function solve(page) {
  await setCode(page, null);
  await page.locator("#runTests").click();
  await expect(page.locator(".result-summary.ok")).toBeVisible({ timeout: 25000 });
}
// Escribe en el editor con el teclado, con texto antes y después del cursor.
export async function typeAt(page, before, text, after = "") {
  await page.evaluate(([a, b]) => { if (typeof openIde === "function") openIde(); editor.focus(); editor.value = a + b; editor.setSelectionRange(a.length, a.length); refreshEditor(); }, [before, after]);
  await page.keyboard.type(text);
}
export const codeWithCaret = page => page.evaluate(() => editor.value.slice(0, editor.selectionStart) + "|" + editor.value.slice(editor.selectionEnd));
