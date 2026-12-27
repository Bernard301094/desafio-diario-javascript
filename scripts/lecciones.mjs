/* Convierte lecciones/*.md en lecciones.js, después de ejecutar con el motor de la
   app cada ejemplo y cada pregunta. Uso: npm run lecciones   (con --revisar solo
   comprueba que lecciones.js esté al día). El formato está en docs/lecciones.md */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { raiz } from "./ia/catalogo.mjs";
import { abrirMotor } from "./ia/motor.mjs";

const problemas = [];

function leer(id) {
  const pasos = [];
  let paso, destino, bloque = null, parrafo = null;
  readFileSync(join(raiz, "lecciones", id + ".md"), "utf8").split("\n").forEach((linea, i) => {
    const mal = texto => problemas.push("lecciones/" + id + ".md, línea " + (i + 1) + ": " + texto);
    if (bloque) {
      if (linea === "```") {
        const [lang, fijo] = bloque.tipo;
        const code = bloque.lineas.join("\n");
        if (lang === "html" && !fijo) destino.html = code;
        else Object.assign(destino, { code, ...(fijo && { fixed: true }), ...(lang !== "js" && { lang }) });
        bloque = null;
      } else bloque.lineas.push(linea);
      return;
    }
    const [, marca, resto] = /^(## |```|> |\? |\+ |- |= )?(.*)$/.exec(linea);
    if (marca !== undefined || !linea) parrafo = null;
    if (marca === "## ") { paso = destino = { title: resto, text: [] }; pasos.push(paso); }
    else if (!paso) { if (linea) mal("falta el título del paso (##)"); }
    else if (marca === "```") bloque = { tipo: resto.split(" "), lineas: [] };
    else if (marca === "> ") (destino.out ??= []).push(resto);
    else if (marca === "? ") { if (paso.quiz) mal("un paso tiene una sola pregunta"); destino = paso.quiz = { q: resto, no: [] }; }
    else if (!linea) return;
    else if (destino === paso) {
      if (parrafo === null) { parrafo = paso.text.push(linea) - 1; } else paso.text[parrafo] += " " + linea;
    } else if (marca === "+ ") { if (destino.ok) mal("hay dos respuestas correctas"); destino.ok = resto; }
    else if (marca === "- ") {
      const corte = resto.indexOf(" | ");
      if (corte < 0) mal("una respuesta equivocada necesita su explicación: - respuesta | por qué no");
      else destino.no.push([resto.slice(0, corte), resto.slice(corte + 3)]);
    } else if (marca === "= ") destino.why = resto;
    else mal("no entiendo esta línea");
  });
  if (bloque) problemas.push("lecciones/" + id + ".md: hay un bloque de código sin cerrar");
  return pasos;
}

const sinComillas = texto => /^`(.*)`$/.exec(texto)?.[1] ?? texto;
const HUECO = "____";

async function comprobar(motor, id, pasos) {
  for (const [i, { title, code, html, fixed, out, quiz }] of pasos.entries()) {
    const mal = texto => problemas.push(id + ", paso " + (i + 1) + " («" + title + "»): " + texto);
    const correr = async (texto, pagina) => {
      const r = await motor.fragmento(texto, pagina);
      return { salida: r.logs.map(l => l.text), error: r.error };
    };
    const igual = (r, esperado) => !r.error && r.salida.join("\n") === (esperado || []).join("\n");
    if (code && !fixed) {
      const r = await correr(code, html);
      if (!igual(r, out)) mal("el ejemplo da:\n      " + (r.salida.join("\n      ") + (r.error ? "\n      ✗ " + r.error : "")));
    }
    if (!quiz) { mal("falta la pregunta"); continue; }
    if (!quiz.ok || !quiz.why || quiz.no.length !== 2) { mal("la pregunta necesita una respuesta correcta (+), dos equivocadas (-) y la explicación (=)"); continue; }
    if (new Set([quiz.ok, ...quiz.no.map(n => n[0])]).size !== 3) mal("hay respuestas repetidas");
    if (!quiz.code) continue;
    if (quiz.code.includes(HUECO)) {
      const con = respuesta => correr(quiz.code.replace(HUECO, () => sinComillas(respuesta)), quiz.html);
      const r = await con(quiz.ok);
      if (!quiz.out || !igual(r, quiz.out)) mal("con la respuesta correcta da: " + r.salida.join(", ") + (r.error || ""));
      for (const [respuesta] of quiz.no) if (igual(await con(respuesta), quiz.out)) mal("«" + respuesta + "» también es correcta");
    } else if (quiz.q.startsWith("¿Qué imprime")) {
      const r = await correr(quiz.code, quiz.html);
      const da = r.error ? "Lanza un error" : r.salida.join(", ");
      if (da !== sinComillas(quiz.ok)) mal("la pregunta da «" + da + "», no " + quiz.ok);
    } else {
      const r = await correr(quiz.code, quiz.html);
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
  lecciones[id] = pasos.map(({ out, quiz, ...paso }) => {
    const { out: esperada, ...pregunta } = quiz || {};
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
