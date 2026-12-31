import { readFileSync } from "node:fs";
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
  await page.locator("#openIde").click();
  await page.locator("#ideHelp").click();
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
  await page.locator("#openIde").click();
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

test("una línea larga sigue abajo, con sus colores y su número", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("#ejercicio/suma-pares");
  await page.locator("#openIde").click();
  const heights = () => page.evaluate(() => {
    editor.style.height = "0";
    const text = editor.scrollHeight;
    editor.style.height = "";
    return [text, $("lineNumbers").offsetHeight, $("codeColors").scrollHeight, editor.scrollWidth - editor.clientWidth];
  });
  await page.evaluate(() => { editor.value = "const total = numeros.filter(n => n % 2 === 0).reduce((suma, n) => suma + n, 0);\n".repeat(8) + "'" + "sinespacios".repeat(9) + "'"; editor.dispatchEvent(new Event("input")); });
  const [text, numbers, colors, wide] = await heights();
  expect(numbers).toBe(text);
  expect(colors).toBe(text);
  expect(wide).toBe(0);
  expect(await page.locator("#lineNumbers > div").count()).toBe(9);
  expect(await page.evaluate(() => $("lineNumbers").children[1].offsetTop - $("lineNumbers").children[0].offsetTop)).toBeGreaterThan(40);
});

test("cada lenguaje tiene sus sugerencias", async ({ page }) => {
  const ask = code => page.evaluate(async code => {
    openIde();
    const at = code.indexOf("|");
    editor.value = code.replace("|", "");
    editor.dispatchEvent(new Event("input"));
    document.querySelector(".editor").scrollIntoView();
    editor.focus();
    editor.setSelectionRange(at, at);
    await updateSuggest(editor, true);
    const found = suggest.options.map(o => o.label);
    return { found, info: found.length ? $("suggest").querySelector(".suggest-info").textContent : "" };
  }, code);
  await page.goto("#ejercicio/ja-filtrar");
  await page.locator("#openIde").click();
  await expect(page.locator("#symbolBar")).toContainText("->");
  const text = await ask("Str|");
  expect(text.found).toContain("String");
  expect(text.found).not.toContain("setTimeout");
  expect(text.info).toContain("equals"); // la explicación es la de Java
  const record = "record Producto(String nombre, int precio) {}\nList<Producto> lista = List.of();\n";
  expect((await ask(record + "lista.stream().filter(p -> p.|)")).found.slice(0, 2)).toEqual(["nombre", "precio"]);
  expect((await ask(record + "lista.stream().map(p -> p.nombre()).forEach(n -> n.|)")).found).toContain("toUpperCase");
  expect((await ask("List.|")).found).toEqual(["of", "copyOf"]);
  await page.goto("#ejercicio/sql-economicos");
  expect((await ask("sel|")).found).toEqual(["SELECT"]);
  await page.goto("#ejercicio/suma-pares");
  await page.locator("#openIde").click();
  await expect(page.locator("#symbolBar")).toContainText("=>");
  await page.evaluate(() => { editor.focus(); startEngine(); });
  await page.waitForFunction(() => engineReady);
  const js = (await ask("[1].|")).found;
  expect(js).toContain("map");
  expect(js).not.toContain("stream");
});

test("el juego de plataformas se juega con el dedo", async ({ page }) => {
  await page.goto("#ejercicio/proyecto-plataformas-6");
  await page.evaluate(() => { openIde(); editor.value = session.exercise.solution; return runCode(); });
  const game = page.frameLocator("#previewFrame iframe");
  const place = () => game.locator("#lienzo").evaluate(c => {
    const d = c.getContext("2d").getImageData(0, 0, 320, 200).data, xs = [];
    for (let i = 0; i < d.length; i += 4) if (d[i] === 0xe4 && d[i + 1] === 0x57 && d[i + 2] === 0x2e) xs.push(i / 4 % 320);
    return Math.min(...xs);
  });
  const start = await place();
  const right = game.getByRole("button", { name: "Derecha" });
  await right.dispatchEvent("pointerdown");
  await expect.poll(place).toBeGreaterThan(start + 20);
  await right.dispatchEvent("pointerup");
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
  test("sus escalones tienen los colores del icono", async ({ page }) => {
    await page.goto("");
    const colors = await page.locator("#intro .intro-mark i").evaluateAll(bars => bars.map(b => getComputedStyle(b).backgroundColor));
    const icon = [...readFileSync(new URL("../icons/icono.svg", import.meta.url), "utf8").matchAll(/<path fill="#(\w{6})"/g)].map(m => "rgb(" + [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).join(", ") + ")");
    expect(new Set(icon).size).toBe(3);
    expect(colors).toEqual(icon.reverse()); // en la animación, el primero es el de abajo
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

test.describe("la app de Android", () => {
  const release = { tag_name: "apk-99" };
  const extra = { id: "de-java", title: "De Java", topic: "Clases", difficulty: "Media", lang: "java", varianteDe: "ja-numerar", conceptos: ["ja-static"], origen: "ia", since: "2027-01-25", description: "x", hints: ["a", "b", "c"], explanation: "x", fn: "", example: "", starter: "x", solution: "y", try: "z", tests: [{ text: "a", run: "b", expected: "c" }] };
  test("avisa de la versión nueva, con su número en el archivo", async ({ page }) => {
    await page.addInitScript(() => { if (window === top) window.Capacitor = { isNativePlatform: () => true, Plugins: {} }; });
    const own = readFileSync(new URL("../exercises-ia.js", import.meta.url), "utf8");
    // Un lote con un ejercicio de Java, que no tiene función ni ejemplo.
    await page.route("https://raw.githubusercontent.com/**", route => route.fulfill({ body: own.replace(/\n?\]\);\s*$/, ",\n" + JSON.stringify(extra) + "\n]);\n"), headers: { "access-control-allow-origin": "*" } }));
    await page.route("https://api.github.com/**", route => route.fulfill({ json: release, headers: { "access-control-allow-origin": "*" } }));
    await page.goto("#historial");
    await expect(page.locator("#updateCard")).toBeVisible();
    await expect(page.locator("#updateCard h2")).toHaveText("Versión nueva 1.99");
    await expect(page.locator("#updateLink")).toHaveAttribute("href", /\/apk-99\/compila-1\.99\.apk$/);
    // Lo recibido se usa al abrir la próxima vez, en su lenguaje.
    await page.reload();
    expect(await page.evaluate(() => { const e = EXERCISE_BY_ID.get("de-java"); return e && [e.lang, TOPIC_BY_EXERCISE.get(e.id).id]; })).toEqual(["java", await page.evaluate(() => TOPIC_BY_EXERCISE.get("ja-numerar").id)]);
  });
  test("el menú de copiar y pegar es el de la app", async ({ page }) => {
    // Android, simulado: avisa dónde está el texto y anota lo que se le pide.
    await page.addInitScript(() => {
      if (window !== top) return;
      window.done = [];
      const Texto = { menuPropio: o => done.push(o), hacer: o => done.push(o), addListener: (name, listener) => { window.say = listener; } };
      window.Capacitor = { isNativePlatform: () => true, Plugins: { Texto } };
    });
    await page.route(/githubusercontent|api\.github/, route => route.abort());
    await page.goto("#hoy");
    const menu = page.locator(".text-menu"), all = ["cortar", "copiar", "pegar", "todo"];
    expect(await page.evaluate(() => done)).toEqual([{ activo: true }]);
    await expect(menu).toHaveCount(0);

    // Con texto seleccionado: arriba, sin salirse ni taparlo.
    await page.evaluate(acciones => { openIde(); editor.focus(); say({ abierto: true, acciones, izquierda: 5, derecha: 60, arriba: 400, abajo: 420 }); }, all);
    await expect(menu.getByRole("button")).toHaveText(["Cortar", "Copiar", "Pegar", "Todo"]);
    const still = () => menu.evaluate(m => Promise.all(m.getAnimations().map(a => a.finished)));
    await still();
    const box = await menu.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(8);
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
    expect(box.y + box.height).toBeLessThanOrEqual(400);
    // Tocar un botón ejecuta la acción del sistema y no quita el cursor del editor.
    await menu.getByText("Copiar").tap();
    expect(await page.evaluate(() => [done.at(-1), document.activeElement.id])).toEqual([{ accion: "copiar" }, "codeEditor"]);

    // Cerca del borde de arriba, sale debajo. En un texto que no se edita, sin pegar.
    await page.evaluate(() => say({ abierto: true, acciones: ["copiar", "todo"], izquierda: 100, derecha: 200, arriba: 20, abajo: 40 }));
    await expect(menu.getByRole("button")).toHaveCount(2);
    await still();
    expect((await menu.boundingBox()).y).toBeGreaterThan(40);
    // Mientras se arrastra, Android pide esconderlo.
    await page.evaluate(() => say({ abierto: false }));
    await expect(menu).toBeHidden();

    // En una hoja abierta tiene que quedar dentro, o no se podría tocar.
    await page.evaluate(acciones => { const d = document.querySelector("dialog"); d.showModal(); say({ abierto: true, acciones, izquierda: 100, derecha: 200, arriba: 400, abajo: 420 }); }, all);
    await menu.getByText("Pegar").tap();
    expect(await page.evaluate(() => done.at(-1))).toEqual({ accion: "pegar" });
  });
});

test("un test que falla compara lo esperado con lo obtenido y dice la causa", async ({ page }) => {
  await page.goto("#ejercicio/dividir-cuenta");
  const enviar = async codigo => {
    await setCode(page, codigo);
    await page.click("#runTests");
  };
  await enviar("function dividirCuenta(total, personas) { return `{ \"cadaUna\": 34, \"sobra\": 1 }`; }");
  await expect(page.locator(".result-summary")).toHaveText("Pasaron 0 de 3 tests");
  await expect(page.locator(".trial[open]")).toHaveCount(1);
  await expect(page.locator(".trial[open] .trial-note")).toContainText("Parece un objeto, pero es un texto");
  await page.locator(".trial summary").nth(1).click();
  await expect(page.locator(".trial[open]")).toHaveCount(2);

  await enviar("function dividirCuenta(total, personas) { return { cadaUna: Math.ceil(total / personas), sobra: total % personas }; }");
  await expect(page.locator(".result-summary")).toHaveText("Pasó 1 de 3 tests");
  await expect(page.locator(".trial[open] .is-want mark")).toHaveText("2");
  await expect(page.locator(".trial[open] .is-got mark")).toHaveText("1");
});

test("el tutor muestra la última ayuda y lleva a la línea de la que habla", async ({ page }) => {
  await page.goto("#ejercicio/dividir-cuenta");
  await setCode(page, "function dividirCuenta(total, personas) {\n  return total;\n}");
  await page.evaluate(() => {
    const ayuda = (observacion, step, linea) => ({ doubt: "", step, code: editor.value, help: { observacion, pregunta: "¿Y entonces?", linea } });
    talks.set("dividir-cuenta", [ayuda("La primera.", 0), ayuda("La segunda.", 1, 2)]);
    renderTutor();
    openTutor();
  });
  await expect(page.getByText("La segunda.")).toBeVisible();
  await expect(page.getByText("La primera.")).toBeHidden();
  await page.getByText("La ayuda anterior").click();
  await expect(page.getByText("La primera.")).toBeVisible();
  await page.getByRole("button", { name: "Ir a la línea 2" }).click();
  await expect(page.locator("#lineNumbers > .is-found")).toHaveText(/return total/);
});

test("la ruta enseña antes de pedir: lección, después práctica", async ({ page }) => {
  await page.goto("#ruta");
  await expect(page.locator("#rutaNext")).toContainText("Empezar la lección");
  const topic = page.locator(".topic", { hasText: "Condicionales y bucles" });
  await expect(topic.locator("summary")).toContainText("Lección de 7 pasos y 8 ejercicios");
  await topic.locator("summary").click();
  await expect(topic.locator(".lesson-plan li")).toHaveCount(7);
  await topic.getByRole("link", { name: "Empezar la lección" }).click();
  await expect(page.locator("#lessonTitle")).toHaveText("Elegir un camino");

  // Un ejercicio sin su lección la ofrece; con ella terminada, ya no.
  await page.goto("#ejercicio/fizzbuzz");
  await expect(page.locator("#learnFirst")).toBeVisible();
  await page.evaluate(() => { state.topics[lessonKey("condicionales")] = true; location.hash = "#ruta"; });
  await expect(topic.locator("summary")).toContainText("Lección terminada");
  await page.goto("#ejercicio/fizzbuzz");
  await expect(page.locator("#learnFirst")).toBeHidden();
});

test("el IDE a pantalla completa se abre con el botón flotante, muestra acceso rápido al enunciado y despliega su consola", async ({ page }) => {
  await page.goto("#ejercicio/suma-pares");
  await expect(page.locator("#idePanel")).toBeHidden();
  await expect(page.locator("#openIde")).toBeVisible();
  await page.locator("#openIde").click();
  await expect(page.locator("#idePanel")).toBeVisible();
  await expect(page.locator("#ideBriefToggle")).toBeVisible();
  await expect(page.locator("#ideBriefTitle")).toContainText("Suma de números pares");
  await expect(page.locator("#ideBriefBody")).toBeHidden();
  await page.locator("#ideBriefToggle").click();
  await expect(page.locator("#ideBriefBody")).toBeVisible();
  await expect(page.locator("#ideBriefDesc")).not.toBeEmpty();
  await expect(page.locator("#ideDrawer")).toBeHidden();
  await page.locator("#consoleToggle").click();
  await expect(page.locator("#ideDrawer")).toBeVisible();
  await expect(page.locator("#ideBriefBody")).toBeHidden();
  await page.locator("#consoleClose").click();
  await expect(page.locator("#ideDrawer")).toBeHidden();
  await page.locator("#ideClose").click();
  await expect(page.locator("#idePanel")).toBeHidden();
  await expect(page.locator("#openIde")).toBeVisible();
});

test("ejecutar HTML en el IDE móvil con consola cerrada muestra vista previa sin agotar tiempo", async ({ page }) => {
  await page.goto("#ejercicio/html-presentacion");
  await setCode(page, "<h1>Noticias</h1>\n<h2>Llueve en el norte</h2>\n<p>Lluvia seguida</p>");
  await expect(page.locator("#ideDrawer")).toBeHidden();
  await page.locator("#runCode").click();
  await expect(page.locator("#previewBox")).toBeVisible({ timeout: 10000 });
  await expect(page.locator("#results")).not.toContainText("tardó demasiado");
  const frame = page.frameLocator("#previewFrame iframe");
  await expect(frame.locator("h1")).toHaveText("Noticias");
});

test("una solución correcta bloquea reenvíos idénticos y no repite la celebración", async ({ page }) => {
  await page.goto("#ejercicio/suma-pares");
  await solve(page);
  await expect(page.locator(".result-summary.ok")).toContainText("Ejercicio resuelto.");
  await expect(page.locator("#runTests")).toBeDisabled();
  await expect(page.locator("#runTests")).toHaveText("Completado");
  await expect(page.locator("#dockSend")).toBeDisabled();

  // Editar el código vuelve a habilitar Enviar, pero ya no repite «Ejercicio resuelto.»
  await page.evaluate(() => {
    editor.value = session.exercise.solution + "\n// otra variante";
    editor.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(page.locator("#runTests")).toBeEnabled();
  await expect(page.locator("#runTests")).toHaveText("Enviar");
  await page.locator("#runTests").click();
  await expect(page.locator(".result-summary.ok")).toContainText("Ya habías completado");
  await expect(page.locator("#runTests")).toBeDisabled();
});

test("el menú nativo de texto envía el texto seleccionado al copiar, selecciona todo y pega sin romper la app", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== top) return;
    window.calls = [];
    const Texto = {
      menuPropio: () => {},
      hacer: o => {
        calls.push(o);
        if (o.accion === "copiar") return Promise.resolve({ copiado: true });
        if (o.accion === "pegar") return Promise.resolve({ texto: "pegado!" });
        if (o.accion === "todo") return Promise.resolve({ manual: true });
        return Promise.resolve({});
      },
      addListener: (name, listener) => { window.say = listener; }
    };
    window.Capacitor = { isNativePlatform: () => true, Plugins: { Texto } };
  });
  await page.route(/githubusercontent|api\.github/, route => route.abort());
  await page.goto("#ejercicio/suma-pares");
  await setCode(page, "hola mundo");
  await page.evaluate(() => {
    editor.focus();
    editor.setSelectionRange(0, 4);
    say({ abierto: true, acciones: ["cortar", "copiar", "pegar", "todo"], izquierda: 40, derecha: 120, arriba: 300, abajo: 320 });
  });
  const menu = page.locator(".text-menu");
  await menu.getByText("Todo").tap();
  await expect.poll(() => page.evaluate(() => [editor.selectionStart, editor.selectionEnd])).toEqual([0, 10]);

  await menu.getByText("Copiar").tap();
  await expect(menu).toBeHidden();
  expect(await page.evaluate(() => calls.at(-1))).toEqual({ accion: "copiar", texto: "hola mundo" });

  await page.evaluate(() => {
    editor.setSelectionRange(5, 10);
    say({ abierto: true, acciones: ["pegar"], izquierda: 40, derecha: 120, arriba: 300, abajo: 320 });
  });
  await menu.getByText("Pegar").tap();
  await expect.poll(() => page.evaluate(() => editor.value)).toBe("hola pegado!");
});

