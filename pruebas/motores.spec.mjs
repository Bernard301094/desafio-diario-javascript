import { createHash } from "node:crypto";
import { expect, test } from "./base.mjs";

async function openKind(page, label) {
  await page.goto("#cuaderno");
  await page.getByRole("button", { name: label, exact: true }).click();
  await expect(page.locator("#notebook .live")).toBeVisible();
}

async function runNoteCode(page, code) {
  const area = page.locator("#notebook .live-code textarea");
  await area.fill(code);
  await page.locator("#notebook .live-actions .btn").click();
}

test("motor JavaScript: ejecuta código arbitrario con async/await y consola", async ({ page }) => {
  await openKind(page, "JavaScript");
  await runNoteCode(page, `
    const esperar = ms => new Promise(ok => setTimeout(ok, ms));
    await esperar(20);
    const primos = [2, 3, 5, 7, 11].reduce((a, b) => a + b, 0);
    console.log("Suma:", primos);
  `);
  await expect(page.locator("#notebook .console-line")).toHaveText("Suma: 28");
  expect(await page.locator("#notebook .live-gutter > div").count()).toBeGreaterThanOrEqual(4);
});

test("motor TypeScript: comprueba tipos estrictos y ejecuta código arbitrario", async ({ page }) => {
  await openKind(page, "TypeScript");
  await runNoteCode(page, `
    interface Producto { nombre: string; precio: number; }
    const total = (lista: Producto[]): number => lista.reduce((s, p) => s + p.precio, 0);
    console.log(total([{ nombre: "Café", precio: 12 }, { nombre: "Pan", precio: 5 }]));
  `);
  await expect(page.locator("#notebook .live-lines")).toContainText("Sin errores de tipos.", { timeout: 20000 });
  await expect(page.locator("#notebook .live-lines")).toContainText("17");

  await runNoteCode(page, `const edad: number = "veinte"; console.log(edad);`);
  await expect(page.locator("#notebook .live-lines")).toContainText("TypeScript encontró un error:");
});

test("motor HTML/CSS/JS: renderiza página interactiva y captura console.log", async ({ page }) => {
  await openKind(page, "Página web");
  await runNoteCode(page, `
    <h1 id="titulo">Inicio</h1>
    <button id="accion">Sumar</button>
    <script>
      let total = 10;
      console.log("Listo", total);
      document.getElementById("accion").addEventListener("click", () => {
        total += 5;
        document.getElementById("titulo").textContent = "Total: " + total;
        console.log("Click", total);
      });
    </script>
  `);
  await expect(page.locator("#notebook .console-line")).toContainText("Listo 10");
  const frame = page.frameLocator("#notebook iframe.web-page");
  await frame.locator("#accion").evaluate(b => b.click());
  await expect(frame.locator("#titulo")).toHaveText("Total: 15");
  await expect(page.locator("#notebook .live-lines")).toContainText("Click 15");
});

test("motor React (JSX): compila y ejecuta componente interactivo", async ({ page }) => {
  await openKind(page, "React");
  await runNoteCode(page, `
    import { useState } from "react";
    function App() {
      const [items, setItems] = useState(["Uno"]);
      return (
        <div>
          <p data-testid="count">Elementos: {items.length}</p>
          <button onClick={() => setItems([...items, "Otro"])}>Agregar</button>
        </div>
      );
    }
  `);
  const frame = page.frameLocator("#notebook .preview iframe");
  await expect(frame.getByTestId("count")).toHaveText("Elementos: 1", { timeout: 20000 });
  await frame.getByRole("button", { name: "Agregar" }).evaluate(b => b.click());
  await expect(frame.getByTestId("count")).toHaveText("Elementos: 2");
});

test("motor React TS (TSX): valida tipos de React y renderiza componente", async ({ page }) => {
  await openKind(page, "React TS");
  await runNoteCode(page, `
    import { useState } from "react";
    type Estado = { valor: number };
    function App() {
      const [estado, setEstado] = useState<Estado>({ valor: 5 });
      return <button onClick={() => setEstado({ valor: estado.valor * 2 })}>Valor: {estado.valor}</button>;
    }
  `);
  const frame = page.frameLocator("#notebook .preview iframe");
  await expect(frame.getByRole("button")).toHaveText("Valor: 5", { timeout: 25000 });
  await frame.getByRole("button").evaluate(b => b.click());
  await expect(frame.getByRole("button")).toHaveText("Valor: 10");
});

test("motor Node.js: ejecuta módulos core ampliados (fs, crypto, url, util, assert, os, require)", async ({ page }) => {
  const expectedHash = createHash("sha256").update("Compila 2026").digest("hex");
  await openKind(page, "Node.js");
  await runNoteCode(page, `
    import { writeFile, readFile } from "node:fs/promises";
    import { createHash, randomUUID } from "node:crypto";
    import { pathToFileURL, fileURLToPath } from "node:url";
    import { format } from "node:util";
    import assert from "node:assert/strict";
    import os from "node:os";
    import path from "node:path";

    const file = path.join(os.tmpdir(), "datos.txt");
    await writeFile(file, "Compila 2026");
    const contenido = await readFile(file, "utf8");
    const hash = createHash("sha256").update(contenido).digest("hex");
    assert.strictEqual(fileURLToPath(pathToFileURL(file)), file);
    assert.ok(randomUUID().length === 36);
    console.log(format("HASH=%s", hash));
  `);
  await expect(page.locator("#notebook .console-line")).toHaveText("HASH=" + expectedHash);

  await runNoteCode(page, `
    const path = require("node:path");
    console.log(path.join("a", "b.txt"));
  `);
  await expect(page.locator("#notebook .console-line")).toHaveText("a/b.txt");
});

test("motor SQL libre (SQLite WASM): crea tablas desde cero, inserta y consulta", async ({ page }) => {
  await openKind(page, "SQL libre");
  await expect(page.locator("#notebook .sql-tables")).toHaveCount(0);
  await runNoteCode(page, `
    CREATE TABLE libros (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL, paginas INTEGER NOT NULL);
    INSERT INTO libros (titulo, paginas) VALUES ('Clean Code', 464), ('SICP', 657), ('DDIA', 616);
    UPDATE libros SET paginas = 700 WHERE titulo = 'SICP';
    SELECT titulo, paginas FROM libros WHERE paginas > 500 ORDER BY paginas DESC;
  `);
  await expect(page.locator("#notebook .sql-table")).toBeVisible({ timeout: 15000 });
  await expect(page.locator("#notebook .sql-table")).toContainText("SICP");
  await expect(page.locator("#notebook .sql-table")).toContainText("700");
  await expect(page.locator("#notebook .sql-table")).toContainText("DDIA");
});

test("motor Java (javac + TeaVM WASM): compila y ejecuta programas arbitrarios y Scanner(System.in)", async ({ page }) => {
  test.setTimeout(90000);
  await openKind(page, "Java");
  await page.locator("#notebook .stdin-box summary").click();
  await page.locator("#notebook .stdin-input").fill("Bernard\n42\n");
  await runNoteCode(page, `
    import java.util.*;

    public class Programa {
      record Usuario(String nombre, int puntos) {}
      public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String nombre = sc.nextLine();
        int puntos = Integer.parseInt(sc.nextLine().trim());
        var u = new Usuario(nombre, puntos * 2);
        System.out.println("Hola " + u.nombre() + ": " + u.puntos());
      }
    }
  `);
  await expect(page.locator("#notebook .console-line")).toHaveText("Hola Bernard: 84", { timeout: 60000 });
});

test("motor Java: soporta void main() compacto de Java 21+", async ({ page }) => {
  test.setTimeout(60000);
  await openKind(page, "Java");
  await runNoteCode(page, `
    void main() {
      var suma = List.of(10, 20, 30).stream().mapToInt(Integer::intValue).sum();
      System.out.println("Total=" + suma);
    }
  `);
  await expect(page.locator("#notebook .console-line")).toHaveText("Total=60", { timeout: 45000 });
});

test("motor Git: ejecuta ramas, commits y actualiza historial visual", async ({ page }) => {
  await openKind(page, "Git");
  const input = page.locator("#notebook .term-prompt input");
  for (const cmd of ["git switch -c mejora", "echo hola > nota.txt", "git add nota.txt", "git commit -m \"Agrega nota\""]) {
    await input.fill(cmd);
    await input.press("Enter");
  }
  await expect(page.locator("#notebook .term-history")).toContainText("Agrega nota");
  await expect(page.locator("#notebook .term-history")).toContainText("mejora");
});

test("motor Python 3.14: ejecuta código arbitrario y lee input() desde stdin", async ({ page }) => {
  await openKind(page, "Python");
  await page.locator("#notebook .stdin-box summary").click();
  await page.locator("#notebook .stdin-input").fill("Ana\n7\n");
  await runNoteCode(page, `
nombre = input()
n = int(input())
cuadrados = [x * x for x in range(1, n + 1) if x % 2 == 0]
print(f"Hola {nombre}: {sum(cuadrados)}")
  `.trim());
  await expect(page.locator("#notebook .console-line").last()).toHaveText("Hola Ana: 56", { timeout: 40000 });
});

test("Python completo: pregunta con input(), dibuja, muestra una página de Django y usa varios archivos", async ({ page }) => {
  test.setTimeout(150000);
  await openKind(page, "Python");
  await runNoteCode(page, 'nombre = input("¿Quién eres? ")\nprint("Hola,", nombre)');
  await page.locator(".python-ask input").fill("Eva", { timeout: 40000 });
  await page.keyboard.press("Enter");
  await expect(page.locator("#notebook .console-line").last()).toHaveText("Hola, Eva");

  await runNoteCode(page, '# archivo: cocina.py\ndef pizza(n):\n    return f"{n} cm"\n# archivo: main.py\nimport cocina\nprint(cocina.pizza(30))\ncocina.sopa()');
  await expect(page.locator("#notebook .console-line").first()).toHaveText("30 cm");
  await expect(page.locator("#notebook .console-line.error")).toHaveText("Línea 7: El módulo «cocina» no tiene «sopa». (AttributeError)");

  await runNoteCode(page, 'import matplotlib.pyplot as plt\nplt.plot([1, 4, 9])\nplt.show()');
  await expect(page.locator("#notebook .python-image")).toBeVisible({ timeout: 60000 });
  await expect.poll(() => page.locator("#notebook .python-image").evaluate(i => i.naturalWidth)).toBeGreaterThan(200);

  await page.goto("#cuaderno");
  await openKind(page, "Django");
  await page.locator("#notebook .live-actions .btn").click();
  await expect(page.frameLocator("#notebook .python-page").locator("li").first()).toHaveText("Python", { timeout: 60000 });
});

test("pygame: el juego se ve, responde a los botones y se puede cerrar", async ({ page }) => {
  test.setTimeout(90000);
  await openKind(page, "Python, juego");
  await page.locator("#notebook .live-actions .btn").click();
  const canvas = page.locator(".python-screen canvas");
  await expect(canvas).toBeVisible({ timeout: 60000 });
  await canvas.click(); // empieza
  // La nave es celeste: se busca en qué columna está.
  const ship = () => canvas.evaluate(c => { const d = c.getContext("2d").getImageData(0, c.height - 20, c.width, 1).data; for (let x = 0; x < c.width; x++) if (d[x * 4] === 120 && d[x * 4 + 1] === 220) return x; return -1; });
  await expect.poll(ship).toBeGreaterThan(0);
  const before = await ship();
  const right = page.locator(".python-pad button").nth(1);
  await right.dispatchEvent("pointerdown", { pointerId: 1, bubbles: true }).catch(() => {});
  await expect.poll(ship).toBeGreaterThan(before + 20);
  await page.getByRole("button", { name: "Cerrar ventana" }).click();
  await expect(page.locator(".python-pad")).toHaveCount(0, { timeout: 15000 });
});

test("el editor de Python: sugiere lo suyo y pone la sangría", async ({ page }) => {
  test.setTimeout(90000);
  await openKind(page, "Python");
  const area = page.locator("#notebook .live-code textarea");
  await area.fill("");
  await area.click();
  await page.keyboard.type("for n in [1, 2]:");
  await page.keyboard.press("Enter");
  await page.keyboard.type("print(n)");
  await expect(area).toHaveValue("for n in [1, 2]:\n    print(n)");
  await area.fill("frutas = []\nfrutas.");
  await area.evaluate(a => { a.setSelectionRange(a.value.length, a.value.length); });
  await expect.poll(async () => { await page.keyboard.press("Control+Space"); await page.waitForTimeout(700); return page.locator("#suggestList").innerText(); }, { timeout: 60000 }).toMatch(/append/);
  await expect(page.locator("#suggestList")).not.toContainText("push");
});

test("motor Bash / Linux: ejecuta comandos, tuberías y redirecciones sin conexión", async ({ page }) => {
  await openKind(page, "Bash / Linux");
  await runNoteCode(page, `grep ERROR logs/app.log | wc -l`);
  await expect(page.locator("#notebook .console-line")).toHaveText("2");
});

test("modo Web multi-archivo (HTML + CSS + JS): cambia pestañas en el IDE y resuelve un ejercicio completo", async ({ page }) => {
  await page.goto("#ejercicio/web-interruptor");
  await page.locator("#openIde").click();
  const tabs = page.locator("#ideFileTabs .ide-file-tab");
  await expect(tabs).toHaveCount(3);
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");

  await page.locator("#codeEditor").fill('<section id="tarjeta">\n  <h1>Mi panel</h1>\n  <button id="tema" type="button">Modo oscuro</button>\n</section>');
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await page.locator("#codeEditor").fill("#tarjeta { padding: 16px; border-radius: 12px; background: #ffffff; color: #1b2340; }\n#tarjeta.oscuro { background: #141824; color: #f5f7ff; }");
  await tabs.nth(2).click();
  await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
  await page.locator("#codeEditor").fill('const tarjeta = document.getElementById("tarjeta");\nconst tema = document.getElementById("tema");\ntema.addEventListener("click", () => {\n  const oscuro = tarjeta.classList.toggle("oscuro");\n  tema.textContent = oscuro ? "Modo claro" : "Modo oscuro";\n});');

  await page.locator("#dockSend").click();
  await expect(page.locator(".result-summary.ok")).toBeVisible({ timeout: 20000 });
  await expect(page.locator("#explanationBox")).toBeVisible();
});

test("ejercicios de Python y Bash: se resuelven dentro del IDE", async ({ page }) => {
  await page.goto("#ejercicio/py-saludo");
  await page.locator("#openIde").click();
  await page.locator("#codeEditor").fill("def saludar(nombre, dias):\n  unidad = 'día' if dias == 1 else 'días'\n  return f'Hola {nombre}, llevas {dias} {unidad}'\n");
  await page.locator("#dockSend").click();
  await expect(page.locator(".result-summary.ok")).toBeVisible({ timeout: 20000 });

  await page.goto("#ejercicio/bash-tuberias");
  await page.locator("#openIde").click();
  await page.locator("#codeEditor").fill("grep INFO logs/app.log | wc -l");
  await page.locator("#dockSend").click();
  await expect(page.locator(".result-summary.ok")).toBeVisible({ timeout: 10000 });
});

test("Bash completo: funciones, una pregunta con read, errores explicados y sugerencias propias", async ({ page }) => {
  test.setTimeout(90000);
  await openKind(page, "Bash / Linux");
  await runNoteCode(page, 'menu() {\n  echo "1) ver"\n  read -r -p "Opción: " op\n}\nmenu\nfor f in src/*.js; do echo "${f##*/}"; done\nread -r -p "¿Nombre? " n\necho "Hola, ${n^^}"\ncat nada.txt');
  const ask = page.locator("#notebook .python-ask");
  await expect(ask).toContainText("Opción:", { timeout: 20000 });
  await expect(page.locator("#notebook .console-line").first()).toHaveText("1) ver");
  await ask.locator("input").fill("1");
  await page.keyboard.press("Enter");
  await expect(ask).toContainText("¿Nombre?");
  await ask.locator("input").fill("Ana");
  await page.keyboard.press("Enter");
  await expect(page.locator("#notebook .console-line.error")).toContainText("No existe ese archivo");
  await expect(page.locator("#notebook .console-line")).toHaveText(["1) ver", "Opción: 1", "app.js", "utils.js", "¿Nombre? Ana", "Hola, ANA", /^cat: nada\.txt/]);

  await runNoteCode(page, "while true; do\n  x=1\ndone");
  await expect(page.locator("#notebook .console-line.error")).toContainText("un bucle que no termina", { timeout: 20000 });
});

test("Bash: un guion con datos se prueba con su orden, y el editor sugiere, cierra y sangra", async ({ page }) => {
  await page.goto("#ejercicio/bash-que-es");
  await page.locator("#openIde").click();
  await expect(page.locator("#tryInput")).toHaveValue("bash script.sh src");
  const editor = page.locator("#codeEditor");
  await editor.fill("");
  await editor.pressSequentially('if [[ -d "$1" ]]; then');
  await page.keyboard.press("Enter");
  await expect(editor).toHaveValue('if [[ -d "$1" ]]; then\n  \nfi');
  await editor.pressSequentially("gre");
  await expect(page.locator("#suggestList li").first()).toContainText("grep");
  await editor.fill('if [[ -d "$1" ]]; then\n  echo "carpeta"\nelse\n  echo "archivo"\nfi\n');
  await page.locator("#dockRun").click();
  await expect(page.locator(".outcome")).toContainText("carpeta", { timeout: 20000 });
  await page.locator("#runTests").click();
  await expect(page.locator(".result-summary")).toContainText("3 de 4", { timeout: 20000 });
});

test("las negritas y cursivas de un texto se ven como tales, y una multiplicación no", async ({ page }) => {
  await page.goto("#ejercicio/bash-ultimas-lineas");
  await expect(page.locator("#challengeDescription strong")).toHaveText("dos últimas");
  const html = await page.evaluate(() => { const p = document.createElement("p"); p.append(...withCode("usa *docstring* y `a * b`, 2 * 3 * 4, mv *.jpg *.png y **dos veces**")); return p.innerHTML; });
  expect(html).toBe("usa <em>docstring</em> y <code>a * b</code>, 2 * 3 * 4, mv *.jpg *.png y <strong>dos veces</strong>");
});
