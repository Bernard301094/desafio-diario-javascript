/* Convierte lecciones/*.md en lecciones.js, después de ejecutar con el motor de la
   app cada ejemplo y cada pregunta. Uso: npm run lecciones   (con --revisar solo
   comprueba que lecciones.js esté al día). El formato está en docs/lecciones.md */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { raiz } from "./ia/catalogo.mjs";
import { abrirMotor } from "./ia/motor.mjs";

const problemas = [];

const conBase = lang => lang === "sql" || lang === "git" || lang === "bash" || lang === "python";

function leer(id) {
  const pasos = [];
  let paso, destino, bloque = null, parrafo = null;
  readFileSync(join(raiz, "lecciones", id + ".md"), "utf8").split("\n").forEach((linea, i) => {
    const mal = texto => problemas.push("lecciones/" + id + ".md, línea " + (i + 1) + ": " + texto);
    if (bloque) {
      if (linea === "```") {
        const [lang, marca] = bloque.tipo, fijo = marca === "ancho" || (conBase(lang) && marca !== "fijo") ? undefined : marca;
        if (conBase(lang) && !fijo) destino.base = marca;
        if (marca === "ancho") destino.wide = true;
        const code = bloque.lineas.join("\n");
        if (lang === "html" && !fijo) destino.html = code;
        else if (fijo === "red") destino.network = code;
        else Object.assign(destino, { code, ...(fijo && { fixed: true }), ...(lang !== "js" && { lang }) });
        bloque = null;
      } else bloque.lineas.push(linea);
      return;
    }
    const [, marca, resto] = /^(## |```|> |< |! |@ |\?\?? |\+ |- |= )?(.*)$/.exec(linea);
    if (marca !== undefined || !linea) parrafo = null;
    if (marca === "## ") { paso = destino = { title: resto, text: [] }; pasos.push(paso); }
    else if (!paso) { if (linea) mal("falta el título del paso (##)"); }
    else if (marca === "```") bloque = { tipo: resto.split(" "), lineas: [] };
    else if (marca === "> ") (destino.out ??= []).push(resto);
    else if (marca === "< ") (destino.stdin ??= []).push(resto);
    else if (marca === "! ") (destino.types ??= []).push(resto);
    else if (marca === "@ ") {
      const [, expresion, acciones, texto] = /^(?:= (.*) \| |(await .*;) \| )?(.*)$/.exec(resto);
      (destino.page ??= []).push({ run: (acciones || "") + "\nreturn " + (expresion ? "String(" + expresion + ")" : "content()") + ";", expected: texto });
    }
    else if (marca === "? " || marca === "?? ") {
      if (paso.quiz) mal("un paso tiene una sola pregunta");
      destino = paso.quiz = { q: resto, no: [], ...(marca === "?? " && { ejemplo: true }) };
    }
    else if (!linea) return;
    else if (destino === paso) {
      if (parrafo === null) { parrafo = paso.text.push(linea) - 1; } else paso.text[parrafo] += " " + linea;
    } else if (marca === "+ ") { if (destino.ok) mal("hay dos respuestas correctas"); destino.ok = resto; }
    else if (marca === "- ") {
      const corte = resto.replace(/`[^`]*`/g, codigo => "x".repeat(codigo.length)).indexOf(" | "); // una unión lleva la misma barra
      if (corte < 0) mal("una respuesta equivocada necesita su explicación: - respuesta | por qué no");
      else destino.no.push([resto.slice(0, corte), resto.slice(corte + 3)]);
    } else if (marca === "= ") destino.why = resto;
    else mal("no entiendo esta línea");
  });
  if (bloque) problemas.push("lecciones/" + id + ".md: hay un bloque de código sin cerrar");
  // Un bloque html solo es el ejemplo; seguido de css o js, la página de ese ejemplo.
  for (const d of pasos.flatMap(p => [p, p.quiz || {}])) {
    if (!d.html || d.code) continue;
    d.code = d.html;
    d.lang = "html";
    delete d.html;
  }
  return pasos;
}

const sinComillas = texto => /^`(.*)`$/.exec(texto)?.[1] ?? texto;
const HUECO = "____";
const esPagina = lang => lang === "html" || lang === "css";
const conVista = lang => lang === "jsx" || lang === "tsx" || esPagina(lang);

async function comprobar(motor, id, pasos) {
  for (const [i, { title, code, stdin, html, lang, base, fixed, network, page, out, types, quiz }] of pasos.entries()) {
    const mal = texto => problemas.push(id + ", paso " + (i + 1) + " («" + title + "»): " + texto);
    const correr = async (texto, pagina, idioma = lang, entrada) => {
      const r = await motor.fragmento(texto, pagina, idioma, conBase(idioma) ? (quiz && quiz.code && idioma === quiz.lang && texto !== code ? quiz.base : base) : undefined, (entrada || []).join("\n"));
      // Los errores de tipos, como "línea código": "2 2322".
      const tipos = (r.types || []).map(t => /^Línea (\d+)[^]*\(TS(\d+)\)$/.exec(t).slice(1).join(" "));
      return { salida: r.logs.map(l => l.text), error: r.error, tipos, avisos: r.types || [] };
    };
    const igual = (r, esperado, errores = []) => !r.error && r.salida.join("\n") === (esperado || []).join("\n") && r.tipos.join() === errores.join();
    // React: se dibuja App y se compara el texto de la página, también después de usarla.
    const dibujar = async (texto, pruebas, idioma, errores = [], pagina = html) => {
      if (!esPagina(idioma)) pruebas = pruebas.map(p => ({ ...p, run: "await render(<App />);\n" + p.run }));
      const r = await motor.dibujar(texto, pruebas, idioma, network, pagina);
      const tipos = r.types.map(t => /^Línea (\d+)[^]*\(TS(\d+)\)$/.exec(t).slice(1).join(" "));
      if (tipos.join() !== errores.join()) return ["da errores de tipos: " + (r.types.join("; ") || "ninguno")];
      if (errores.length) return [];
      return r.mensaje ? [r.mensaje] : r.filas.flatMap((f, n) => (f && f.ok ? [] : ["se ve " + (f ? f.error || f.actual : "nada") + ", no " + JSON.stringify(pruebas[n].expected)]));
    };
    if (code && !fixed && conVista(lang)) {
      if (!page && !types) mal("falta lo que se ve (@)");
      for (const p of await dibujar(code, page || [], lang, types)) mal("el ejemplo: " + p);
    } else if (code && !fixed) {
      const r = await correr(code, html, lang, stdin);
      if (!igual(r, out, types)) mal("el ejemplo da:\n      " + [...r.salida, ...r.avisos, ...(r.error ? ["✗ " + r.error] : [])].join("\n      "));
    }
    if (!quiz) { mal("falta la pregunta"); continue; }
    if (!quiz.ok || !quiz.why || quiz.no.length !== 2) { mal("la pregunta necesita una respuesta correcta (+), dos equivocadas (-) y la explicación (=)"); continue; }
    if (new Set([quiz.ok, ...quiz.no.map(n => n[0])]).size !== 3) mal("hay respuestas repetidas");
    if (!quiz.code) continue;
    // «¿Qué tipo tiene `x`?» y «¿Qué es el tipo `X`?»: se compara con cada respuesta.
    const [, valor, tipo] = /^¿Qué (?:tipo tiene `(\w+)`\?$|es el tipo `(\w+)`)/.exec(quiz.q) || [];
    if (valor || tipo) {
      for (const [respuesta] of [[quiz.ok], ...quiz.no]) {
        const esIgual = !(await motor.tipos(quiz.code, `const prueba: Igual<${valor ? "typeof " + valor : tipo}, ${sinComillas(respuesta)}> = true;`)).length;
        if (esIgual !== (respuesta === quiz.ok)) mal("«" + respuesta + "» " + (esIgual ? "también es correcta" : "no es el tipo"));
      }
    } else if (conVista(quiz.lang) && quiz.code.includes(HUECO)) {
      const con = respuesta => dibujar(quiz.code.replace(HUECO, () => sinComillas(respuesta)), quiz.page, quiz.lang, [], quiz.html);
      if (!quiz.page) { mal("falta lo que se ve (@) en la pregunta"); continue; }
      for (const p of await con(quiz.ok)) mal("con la respuesta correcta " + p);
      for (const [respuesta] of quiz.no) if (!(await con(respuesta)).length) mal("«" + respuesta + "» también es correcta");
    } else if (conVista(quiz.lang) && quiz.types) {
      for (const p of await dibujar(quiz.code, [], quiz.lang, quiz.types)) mal("la pregunta " + p);
    } else if (esPagina(quiz.lang) && !quiz.q.startsWith("¿Qué muestra")) {
      if (!quiz.page) mal("la pregunta tiene código, pero no se comprueba (@)");
      for (const p of await dibujar(quiz.code, quiz.page || [], quiz.lang, [], quiz.html)) mal("la pregunta: " + p);
    } else if (conVista(quiz.lang)) {
      if (!quiz.q.startsWith("¿Qué muestra")) mal("la pregunta tiene código, pero no se puede comprobar");
      for (const p of await dibujar(quiz.code, [{ run: "return content();", expected: sinComillas(quiz.ok) }], quiz.lang, [], quiz.html)) mal("la pregunta: " + p);
    } else if (quiz.code.includes(HUECO)) {
      const con = respuesta => correr(quiz.code.replace(HUECO, () => sinComillas(respuesta)), quiz.html, quiz.lang);
      const r = await con(quiz.ok);
      if (!quiz.out || !igual(r, quiz.out)) mal("con la respuesta correcta da: " + [...r.salida, ...r.avisos, r.error].join(", "));
      for (const [respuesta] of quiz.no) if (igual(await con(respuesta), quiz.out)) mal("«" + respuesta + "» también es correcta");
    } else if (quiz.types) {
      const r = await correr(quiz.code, quiz.html, quiz.lang);
      if (r.tipos.join() !== quiz.types.join()) mal("la pregunta da: " + (r.avisos.join("\n      ") || "ningún error de tipos"));
    } else if (quiz.lang === "sql" && quiz.q.startsWith("¿Qué devuelve")) {
      const r = await correr(quiz.code, null, "sql"), da = r.error || r.salida.slice(1).join(", "); // sin los nombres de las columnas
      if (da !== sinComillas(quiz.ok)) mal("la pregunta da «" + da + "», no " + quiz.ok);
    } else if (quiz.q.startsWith("¿Qué imprime")) {
      const r = await correr(quiz.code, quiz.html, quiz.lang);
      const da = r.error ? "Lanza un error" : r.salida.join(", ");
      if (da !== sinComillas(quiz.ok)) mal("la pregunta da «" + da + "», no " + quiz.ok);
    } else {
      const r = await correr(quiz.code, quiz.html, quiz.lang);
      if (!!r.error !== /error/i.test(quiz.ok)) mal("la pregunta " + (r.error ? "lanza " + r.error : "no lanza ningún error"));
    }
  }
}

const motor = await abrirMotor();
const lecciones = {};
let preguntas = 0;
for (const archivo of readdirSync(join(raiz, "lecciones")).filter(a => a.endsWith(".md")).sort()) {
  const id = archivo.slice(0, -3), pasos = leer(id);
  if (!await motor.esTema(id)) problemas.push("lecciones/" + archivo + ": no hay ningún tema con ese id en ruta.js");
  await comprobar(motor, id, pasos);
  preguntas += pasos.length;
  // La salida solo se publica si el ejemplo no se puede ejecutar en la app.
  lecciones[id] = pasos.map(({ out, types, page, quiz, ...paso }) => {
    const { out: esperada, types: errores, page: vista, ...pregunta } = quiz || {};
    return { ...paso, ...(paso.fixed && out && { out }), quiz: pregunta };
  });
}
await motor.cerrar();
if (problemas.length) {
  console.error("✗ Lecciones:\n  - " + problemas.join("\n  - "));
  process.exit(1);
}
const texto = `"use strict";
/* Lecciones por pasos, por id de tema (ver ruta.js). Las muestra leccion.js. Lo
   genera "npm run lecciones" a partir de lecciones/*.md: no lo edites a mano. */

const LESSONS = {
${Object.entries(lecciones).map(([id, pasos]) => "  " + JSON.stringify(id) + ": [\n" + pasos.map(p => "    " + JSON.stringify(p)).join(",\n") + "\n  ]").join(",\n")}
};
`;
const ruta = join(raiz, "lecciones.js");
if (process.argv.includes("--revisar")) {
  if (readFileSync(ruta, "utf8") !== texto) { console.error("✗ lecciones.js no está al día: ejecuta npm run lecciones"); process.exit(1); }
} else writeFileSync(ruta, texto);
console.log("✓ " + Object.keys(lecciones).length + " lecciones, " + preguntas + " pasos: todos los ejemplos y preguntas dan lo que dicen");
