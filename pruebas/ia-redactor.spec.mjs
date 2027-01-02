import { readFileSync } from "node:fs";
import { expect, setCode, test } from "./base.mjs";
import { leerPedido } from "../funciones/tutor/index.mjs";
import { revisarCreacion, revisarExplicacionEnunciado, revisarExplicacionLeccion, revisarExplicacionSolucion } from "../funciones/tutor/filtro.mjs";
import { actualizarResumenEnRuta, dividirLeccion, reconstruirLeccion, validarEnriquecimiento, leerJson } from "../scripts/ia/enriquecer-ruta.mjs";

const mockGroq = (page, handler) => page.route("https://api.groq.com/openai/v1/chat/completions", async route => {
  const body = JSON.parse(route.request().postData() || "{}");
  const answer = await handler(body);
  await route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(answer) } }] })
  });
});

test("backend tutor: valida pedidos y filtros de explicar, explicar-solucion y crear", async () => {
  expect(leerPedido(JSON.stringify({ accion: "explicar", ejercicioId: "suma-pares" }))).toEqual({
    accion: "explicar", ejercicioId: "suma-pares", ejercicio: null
  });
  expect(leerPedido(JSON.stringify({ accion: "crear", lenguaje: "java", dificultad: "Media", tema: "Streams" }))).toMatchObject({
    accion: "crear", lenguaje: "java", dificultad: "Media", tema: "Streams"
  });

  const okBrief = revisarExplicacionEnunciado(JSON.stringify({
    resumen: "Debes sumar solo los números pares de la lista.",
    pasos: ["Recibes un arreglo de enteros.", "Filtras los divisibles por 2 y sumas sus valores."],
    ejemplo: "Con [2, 3, 4] el resultado es 6.",
    cuidado: "Si la lista está vacía devuelve 0."
  }), { description: "Suma pares", solution: "function sumaPares(a) { return a.filter(x => x % 2 === 0).reduce((s, n) => s + n, 0); }" });
  expect(okBrief.rechazo).toBeNull();

  const spoiler = revisarExplicacionEnunciado(JSON.stringify({
    resumen: "Usa return a.filter(x => x % 2 === 0).reduce((s, n) => s + n, 0);",
    pasos: ["Paso 1", "Paso 2"]
  }), { description: "Suma pares", solution: "function sumaPares(a) {\n  return a.filter(x => x % 2 === 0).reduce((s, n) => s + n, 0);\n}" });
  expect(spoiler.rechazo).toBe("solucion");

  // Regresión: en ejercicios de HTML (como html-anidar), mencionar una etiqueta corta como <li>Pera</li> no debe rechazarse.
  const htmlBrief = revisarExplicacionEnunciado(JSON.stringify({
    resumen: "Debes corregir el cierre de las etiquetas y meter la sublista de frutas dentro del elemento de Frutas.",
    pasos: ["Cierra strong antes de cerrar el elemento principal.", "Coloca la lista de Pera y Uva dentro del elemento de Frutas.", "Cierra correctamente <li>Verduras</li>."],
    ejemplo: "Frutas contiene su propia sublista con Pera y Uva, y Verduras queda al mismo nivel que Frutas.",
    cuidado: "Revisa que cada etiqueta de apertura tenga su cierre con barra."
  }), {
    description: "Pera y Uva son frutas...",
    starter: "<ul>\n  <li><strong>Frutas</li></strong>\n  <li>Verduras<li>\n</ul>",
    solution: "<ul>\n  <li><strong>Frutas</strong>\n    <ul>\n      <li>Pera</li>\n      <li>Uva</li>\n    </ul>\n  </li>\n  <li>Verduras</li>\n</ul>"
  });
  expect(htmlBrief.rechazo).toBeNull();
  expect(htmlBrief.ayuda.pasos.length).toBe(3);

  const okDeep = revisarExplicacionSolucion(JSON.stringify({
    porque: "Recorres el arreglo acumulando únicamente los valores pares.",
    clave: "Filtrar antes de reducir mantiene el código legible.",
    enLaPractica: "Sirve para sumar montos aprobados en un carrito.",
    errores: "Olvidar el valor inicial 0 en reduce falla con listas vacías."
  }));
  expect(okDeep.rechazo).toBeNull();

  const okCreate = revisarCreacion(JSON.stringify({
    title: "Contar vocales",
    topic: "Strings",
    fn: "contarVocales",
    description: "Cuenta cuántas vocales tiene un texto.",
    example: "contarVocales('hola') // 2",
    starter: "function contarVocales(texto) {\n  // Tu código\n}",
    hints: ["Pasa el texto a minúsculas.", "Recorre cada letra y verifica si es vocal.", "Usa un contador que empiece en 0."],
    explanation: "Cada letra se compara contra el conjunto de vocales.",
    solution: "function contarVocales(texto) {\n  return [...texto.toLowerCase()].filter(c => 'aeiou'.includes(c)).length;\n}",
    tests: [{ args: ["hola"], expected: 2 }, { args: ["xyz"], expected: 0 }]
  }), { lenguaje: "js", dificultad: "Fácil" });
  expect(okCreate.rechazo).toBeNull();
  expect(okCreate.ayuda.ejercicio.title).toBe("Contar vocales");
});

test("IA en vivo: explica el enunciado, crea y verifica un ejercicio con el motor real y amplía la explicación", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("desafio-diario-ia-local", JSON.stringify({ provider: "groq", key: "test-key", model: "llama-3.3-70b-versatile" }));
  });
  await mockGroq(page, body => {
    const sys = body.messages[0].content;
    if (sys.includes("entender mejor el enunciado")) {
      return {
        resumen: "Tienes que recorrer los números y sumar solo los que son pares.",
        pasos: ["Recibes un arreglo de números.", "Descartas los impares y sumas los pares.", "Devuelves el total numérico."],
        ejemplo: "Con [1, 2, 4] se suman 2 y 4, dando 6.",
        cuidado: "Un arreglo vacío debe devolver 0."
      };
    }
    if (sys.includes("explicación clara y didáctica")) {
      return {
        porque: "Multiplicar cada número por 2 con map crea un arreglo nuevo sin alterar el original.",
        clave: "map transforma cada elemento manteniendo la misma longitud.",
        enLaPractica: "Se usa al convertir precios o formatear listas de la API.",
        errores: "Usar forEach en lugar de map devuelve undefined."
      };
    }
    return {
      title: "Duplicar puntajes",
      topic: "Arrays",
      difficulty: "Fácil",
      fn: "duplicarPuntajes",
      description: "Escribe duplicarPuntajes(lista) que devuelva un nuevo arreglo con cada número multiplicado por 2.",
      example: "duplicarPuntajes([1, 3, 5]) // [2, 6, 10]",
      starter: "function duplicarPuntajes(lista) {\n  // Tu código aquí\n}",
      hints: ["Piensa en crear una lista nueva sin cambiar la original.", "Recorre cada elemento y multiplícalo por 2.", "El método map transforma cada elemento de un arreglo."],
      explanation: "Usar map devuelve un arreglo nuevo con cada valor duplicado.",
      solution: "function duplicarPuntajes(lista) {\n  return lista.map(n => n * 2);\n}",
      tests: [
        { args: [[1, 3, 5]], expected: [2, 6, 10] },
        { args: [[0, -2]], expected: [0, -4] },
        { args: [[]], expected: [] }
      ]
    };
  });

  // 1. Explicar enunciado con IA
  await page.goto("#ejercicio/suma-pares");
  await page.locator("#aiBriefBtn").click();
  await expect(page.locator("#aiBriefBox")).toContainText("Enunciado explicado por IA");
  await expect(page.locator("#aiBriefBox")).toContainText("Descartas los impares");

  // 2. Crear ejercicio nuevo con IA y verificarlo automáticamente con el motor JS real
  await page.goto("#practicar");
  await page.locator("#openAiStudio").click();
  await expect(page.locator("#aiStudio")).toBeVisible();
  await page.locator("#aiTopic").fill("Multiplicar puntajes");
  await page.locator("#aiGenerateBtn").click();
  await expect(page.locator("#challengeTitle")).toHaveText("Duplicar puntajes", { timeout: 15000 });

  // 3. Resolver el ejercicio creado por IA en el IDE y ampliar la explicación con IA
  await setCode(page, null);
  await page.locator("#runTests").click();
  await expect(page.locator(".result-summary.ok")).toBeVisible({ timeout: 15000 });
  await page.locator("#explanationBox .ai-deep .btn").click();
  await expect(page.locator("#explanationBox .ai-deep")).toContainText("Explicación ampliada con IA");
  await expect(page.locator("#explanationBox .ai-deep")).toContainText("forEach");

  // 4. Aparece guardado en Practicar -> Creados con IA como Resuelto
  await page.goto("#practicar");
  await expect(page.locator("#aiCreatedList")).toContainText("Duplicar puntajes");
  await expect(page.locator("#aiCreatedList")).toContainText("Resuelto");
});

test("IA en vivo: crea y verifica automáticamente un ejercicio de SQL con SQLite WASM", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("desafio-diario-ia-local", JSON.stringify({ provider: "groq", key: "test-key", model: "llama-3.3-70b-versatile" }));
  });
  await mockGroq(page, () => ({
    title: "Bebidas ordenadas",
    topic: "SQL",
    difficulty: "Fácil",
    lang: "sql",
    base: "tienda",
    ordered: true,
    description: "Lista nombre y precio de los productos de la categoría 'bebidas', ordenados del más caro al más barato.",
    example: "SELECT nombre, precio FROM productos ...",
    starter: "SELECT \nFROM productos;",
    hints: ["Filtra por la columna categoria.", "Ordena de mayor a menor precio.", "Usa WHERE categoria = 'bebidas' y ORDER BY precio DESC."],
    explanation: "WHERE selecciona solo las bebidas y ORDER BY precio DESC las ordena de mayor a menor.",
    solution: "SELECT nombre, precio FROM productos WHERE categoria = 'bebidas' ORDER BY precio DESC;",
    tests: [{ expected: [["Café", 12], ["Té verde", 8]] }]
  }));

  await page.goto("#practicar");
  await page.locator("#openAiStudio").click();
  await page.locator('#aiLangGroup label', { hasText: /^SQL$/ }).click();
  await page.locator("#aiGenerateBtn").click();
  await expect(page.locator("#challengeTitle")).toHaveText("Bebidas ordenadas", { timeout: 20000 });
});

test("memoria de IA: registra errores, personaliza el perfil, recomienda, calibra y se puede borrar", async ({ page }) => {
  // Backend: leerPedido acepta y sanitiza perfil
  const parsed = leerPedido(JSON.stringify({
    accion: "crear", lenguaje: "js", dificultad: "Media", tema: "",
    perfil: { objetivo: "Entrevistas", estilo: "analogias", notas: "Ejercicios cortos", nivel: "Media", debiles: ["Arrays"], errores: ["Sintaxis en JS (2x)"], recientes: ["Suma de números pares"] }
  }));
  expect(parsed.perfil).toEqual({
    objetivo: "Entrevistas", estilo: "analogias", notas: "Ejercicios cortos", nivel: "Media",
    debiles: ["Arrays"], errores: ["Sintaxis en JS (2x)"], recientes: ["Suma de números pares"]
  });

  await page.addInitScript(() => {
    localStorage.setItem("desafio-diario-ia-local", JSON.stringify({ provider: "groq", key: "test-key", model: "llama-3.3-70b-versatile" }));
  });
  let sentPerfil = null;
  await mockGroq(page, body => {
    const userMsg = JSON.parse(body.messages[1].content);
    sentPerfil = userMsg.perfil_del_estudiante || null;
    return {
      title: "Sumar precios con descuento",
      topic: "Arrays",
      difficulty: "Fácil",
      fn: "sumarDescuento",
      description: "Escribe sumarDescuento(precios) que sume cada precio aplicando 10% de descuento.",
      example: "sumarDescuento([100, 50]) // 135",
      starter: "function sumarDescuento(precios) {\n  // Tu código aquí\n}",
      hints: ["Multiplica cada precio por 0.9.", "Acumula el total empezando en 0.", "Usa reduce o un bucle for."],
      explanation: "Cada precio con 10% de descuento equivale a multiplicarlo por 0.9.",
      solution: "function sumarDescuento(precios) {\n  return precios.reduce((s, p) => s + p * 0.9, 0);\n}",
      tests: [{ args: [[100, 50]], expected: 135 }, { args: [[]], expected: 0 }]
    };
  });

  // 1. Fallar un envío registra el error automáticamente en la memoria de IA
  await page.goto("#ejercicio/suma-pares");
  await setCode(page, "function sumaPares(n) { return 0; }");
  await page.locator("#runTests").click();
  await expect(page.locator(".result-summary.fail")).toBeVisible();

  // 2. Configurar objetivo, estilo e indicaciones en Progreso -> Memoria de la IA
  await page.goto("#historial");
  await expect(page.locator("#aiMemErrors")).toContainText("Arrays y bucles (JS)");
  await page.locator("#aiMemGoal").selectOption("entrevistas");
  await page.locator('#aiMemStyle label', { hasText: "Analogías" }).click();
  await page.locator("#aiMemNotes").fill("Ejercicios cortos de finanzas");

  // 3. Abrir Redactor con IA: aparece Recomendado para ti y al aplicar precarga tema y envía el perfil a la IA
  await page.goto("#practicar");
  await page.locator("#openAiStudio").click();
  await expect(page.locator("#aiRecoCard")).toContainText("Recomendado para ti");
  await expect(page.locator("#aiRecoCard")).toContainText("Arrays y bucles");
  await page.locator("#aiRecoCard .ai-reco-btn").click();
  await expect(page.locator("#aiTopic")).toHaveValue("Arrays y bucles (JS)");
  await page.locator("#aiGenerateBtn").click();
  await expect(page.locator("#challengeTitle")).toHaveText("Sumar precios con descuento", { timeout: 15000 });
  expect(sentPerfil).toBeTruthy();
  expect(sentPerfil.estilo).toBe("analogias");
  expect(sentPerfil.notas).toBe("Ejercicios cortos de finanzas");
  expect(sentPerfil.objetivo).toContain("Entrevistas");
  expect(sentPerfil.errores.join(" ")).toContain("Arrays y bucles");

  // 4. Al resolver el desafío IA, calibrar con «Muy fácil» ajusta la dificultad
  await setCode(page, null);
  await page.locator("#runTests").click();
  await expect(page.locator(".result-summary.ok")).toBeVisible({ timeout: 15000 });
  await page.locator("#explanationBox .ai-calibrate").getByRole("button", { name: "Muy fácil" }).click();
  await expect(page.locator("#explanationBox .ai-cal-note")).toContainText("Guardado en tu memoria");

  // 5. En Progreso se ve la calibración y se puede borrar la memoria
  await page.goto("#historial");
  await expect(page.locator("#aiMemSummary")).toContainText("+retador");
  await page.locator("#aiMemClear").click();
  await expect(page.locator("#aiMemErrors")).toBeHidden();
});

test("enriquecedor en lote de Ruta: preserva código y preguntas intactos y actualiza ruta.js", async () => {
  const md = readFileSync("lecciones/variables.md", "utf8");
  const steps = dividirLeccion(md);
  expect(steps.length).toBeGreaterThanOrEqual(3);

  const nuevosPasos = steps.map((s, i) => [
    `Imagina que una variable en el paso ${i + 1} es una caja con etiqueta donde guardas un dato para reutilizarlo en tu programa.`,
    `En el ejemplo de "${s.title}", JavaScript ejecuta el código de arriba abajo usando los nombres exactos que ves en pantalla.`,
    "Si cambias el valor y vuelves a ejecutar, verás la diferencia en la consola. Un salto de línea se escribe `\n` dentro del texto, y cuenta como un solo carácter."
  ]);
  const valid = validarEnriquecimiento({
    resumen: "Una variable te permite guardar un valor con un nombre claro para volver a usarlo y actualizarlo cuando cambia. Es la base para evitar repetir datos y escribir programas fáciles de leer y mantener.",
    pasos: nuevosPasos
  }, steps);
  expect(valid.ok).toBe(true);
  expect(valid.pasos[0][2]).toContain("`\\n`"); // un salto sin escapar dentro de comillas es código
  const con = texto => validarEnriquecimiento({ resumen: valid.resumen, pasos: nuevosPasos.map((p, i) => (i ? p : [p[0], p[1], p[2] + " " + texto])) }, steps).error;
  expect(con("Pensá en una caja.")).toContain("voseo");
  expect(con("Dentro de `` va el nombre.")).toContain("código vacío");
  // Una barra sin escapar (mi\\ carta.txt, \\1) no es JSON, pero se entiende.
  expect(leerJson(String.raw`{"resumen":"rm mi\ carta.txt y \1, con \\n"}`)).toEqual({ resumen: String.raw`rm mi\ carta.txt y \1, con \n` });
  expect(con("Usa `range(1,7)` en lugar de `range(1, 7)`.")).toContain("consigo mismo");
  expect(validarEnriquecimiento({ resumen: valid.resumen, pasos: nuevosPasos.map(p => p.slice(0, 2)) }, steps).error).toContain("muy cortas");

  const rebuilt = reconstruirLeccion(steps, valid.pasos);
  const stepsAfter = dividirLeccion(rebuilt);
  expect(stepsAfter.length).toBe(steps.length);
  for (let i = 0; i < steps.length; i++) {
    expect(stepsAfter[i].rest).toBe(steps[i].rest);
    expect(stepsAfter[i].code).toBe(steps[i].code);
  }

  const rutaSrc = readFileSync("ruta.js", "utf8");
  const rutaUpdated = actualizarResumenEnRuta(rutaSrc, "variables", valid.resumen);
  expect(rutaUpdated).toBeTruthy();
  expect(rutaUpdated).toContain(JSON.stringify(valid.resumen));
});

test("lecciones en Ruta: explica un paso desde otro ángulo y responde dudas puntuales con IA", async ({ page }) => {
  // Backend: leerPedido y revisarExplicacionLeccion
  const parsed = leerPedido(JSON.stringify({
    accion: "explicar-leccion", tema: "Variables", paso: "Guardar un valor", lenguaje: "js",
    texto: "Una variable guarda un dato.", codigo: "const precio = 10;", duda: "¿Por qué const y no let?"
  }));
  expect(parsed).toMatchObject({ accion: "explicar-leccion", tema: "Variables", paso: "Guardar un valor", duda: "¿Por qué const y no let?" });

  const checked = revisarExplicacionLeccion(JSON.stringify({
    analogia: "Piensa en `const` como una etiqueta pegada a un valor fijo y en `let` como una pizarra borrable.",
    lineaPorLinea: ["`const precio = 10;` crea el nombre `precio` y le asigna 10.", "Usar `const` por defecto evita reasignaciones accidentales."],
    practica: "En proyectos reales casi todo empieza con `const` y solo cambias a `let` si el valor varía."
  }));
  expect(checked.rechazo).toBeNull();
  expect(checked.ayuda.lineaPorLinea.length).toBe(2);

  await page.addInitScript(() => {
    localStorage.setItem("desafio-diario-ia-local", JSON.stringify({ provider: "groq", key: "test-key", model: "llama-3.3-70b-versatile" }));
  });
  let lastDuda = "";
  await mockGroq(page, body => {
    const userMsg = JSON.parse(body.messages[1].content);
    lastDuda = userMsg.duda_del_estudiante || "";
    if (lastDuda) {
      return {
        analogia: "Eliges `const` cuando el nombre no va a apuntar a otro valor y `let` cuando sí va a cambiar, como un contador.",
        lineaPorLinea: ["Con `const` el programa te avisa si intentas reasignar por error.", "Con `let` puedes sumar o reemplazar el valor más adelante."],
        practica: "Empieza siempre con `const` y pasa a `let` solo cuando necesites reasignar."
      };
    }
    return {
      analogia: "Una variable es como un frasco con etiqueta en tu cocina: miras la etiqueta y ya sabes qué contiene.",
      lineaPorLinea: ["Declaras el nombre con `const` o `let`.", "Guardas el valor a la derecha del signo `=`."],
      practica: "Te evita repetir los mismos números o textos en diez líneas distintas."
    };
  });

  await page.goto("#leccion/variables");
  const btn = page.locator(".lesson-ai .ai-brief-btn");
  await expect(btn).toContainText("Explícamelo diferente con IA");
  await btn.click();

  const box = page.locator(".lesson-ai .ai-brief-box");
  await expect(box).toContainText("Otra forma de entenderlo (IA)");
  await expect(box).toContainText("frasco con etiqueta");

  // Enviar una duda puntual sobre este paso
  await box.locator(".lesson-ai-ask input").fill("¿Cuándo uso const o let?");
  await box.locator(".lesson-ai-ask button[type='submit']").click();
  await expect(box).toContainText("Respuesta a tu duda");
  await expect(box).toContainText("como un contador");
  expect(lastDuda).toBe("¿Cuándo uso const o let?");
});

