/* Convierte proyectos/*.md en proyectos.js, después de comprobar con el motor de la
   app que cada etapa se puede resolver. Uso: npm run proyectos   (con --revisar solo
   comprueba que proyectos.js esté al día). El formato está en docs/proyectos.md */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { raiz } from "./ia/catalogo.mjs";
import { abrirMotor } from "./ia/motor.mjs";

const problemas = [];
const NIVELES = ["Fácil", "Media", "Difícil"];

function leer(id) {
  const proyecto = { id, summary: "", stages: [] };
  let etapa = null, test = null, bloque = null, cabecera = false;
  readFileSync(join(raiz, "proyectos", id + ".md"), "utf8").split("\n").forEach((linea, i) => {
    const mal = texto => problemas.push("proyectos/" + id + ".md, línea " + (i + 1) + ": " + texto);
    if (bloque) {
      if (linea !== "```") { bloque.lineas.push(linea); return; }
      const code = bloque.lineas.join("\n"), { tipo } = bloque;
      bloque = null;
      if (tipo === "html" || tipo === "css") proyecto[tipo] = code;
      else if (tipo === "js red") proyecto.network = code;
      else if (tipo === "js inicio") proyecto.starter = code + "\n";
      else if (tipo === "js vista") proyecto.preview = code;
      else if (tipo === "js solución" && etapa) { etapa.solution = code; test = null; }
      else if (tipo === "js" && test) test.run = code;
      else mal("no sé para qué es este bloque");
      return;
    }
    if (linea.startsWith("```")) { bloque = { tipo: linea.slice(3), lineas: [] }; return; }
    const [, marca, resto] = /^(## |# |> |\? |\* |= |! |!no )?(.*)$/.exec(linea);
    if (marca === "# ") { proyecto.title = resto; cabecera = true; }
    else if (cabecera) {
      const [tipo, difficulty, skills] = linea.split(" | "), [lang, fn] = tipo.split(" ");
      if (!NIVELES.includes(difficulty) || !["dom", "jsx"].includes(lang) || !skills) mal("la segunda línea es: dom | Nivel | qué se practica (o jsx Componente | …)");
      Object.assign(proyecto, { lang, ...(fn && { fn }), difficulty, skills });
      cabecera = false;
    } else if (marca === "## ") { etapa = { title: resto, description: "", hints: [], tests: [] }; test = null; proyecto.stages.push(etapa); }
    else if (!etapa) proyecto.summary = (proyecto.summary + "\n" + linea).trim();
    else if (marca === "? ") etapa.tests.push(test = { text: resto });
    else if (marca === "> ") {
      try { test.expected = JSON.parse(resto); } catch { mal("el resultado esperado no es JSON"); }
    } else if (marca === "* ") etapa.hints.push(resto);
    else if (marca === "= ") etapa.explanation = resto;
    else if (marca === "! " || marca === "!no ") {
      const corte = resto.lastIndexOf(" | ");
      (etapa.rules ??= []).push({ type: marca === "! " ? "require" : "forbid", pattern: resto.slice(0, corte), message: resto.slice(corte + 3) });
    } else if (!etapa.hints.length && !etapa.tests.length) etapa.description += linea + "\n";
    else if (linea) mal("no entiendo esta línea");
  });
  if (bloque) problemas.push("proyectos/" + id + ".md: hay un bloque de código sin cerrar");
  for (const e of proyecto.stages) e.description = e.description.trim();
  return proyecto;
}

const proyectos = readdirSync(join(raiz, "proyectos")).filter(a => a.endsWith(".md")).map(a => leer(a.slice(0, -3)));
const orden = ["Fácil", "Media", "Difícil"];
proyectos.sort((a, b) => orden.indexOf(a.difficulty) - orden.indexOf(b.difficulty) || (a.id < b.id ? -1 : 1));
for (const p of proyectos) {
  for (const campo of ["title", "summary", "starter"]) if (!p[campo]) problemas.push(p.id + ": falta " + campo);
  p.stages.forEach((e, i) => {
    const mal = texto => problemas.push(p.id + ", etapa " + (i + 1) + " («" + e.title + "»): " + texto);
    if (!e.description || !e.solution || !e.explanation) mal("falta la descripción, la solución o la explicación");
    if (e.hints.length !== 3) mal("tiene que haber 3 pistas");
    if (!e.tests.length || e.tests.some(t => !t.run || !("expected" in t))) mal("cada test lleva su código y su resultado (>)");
  });
}

if (!problemas.length) {
  const motor = await abrirMotor();
  await motor.proyectos(proyectos);
  for (const p of proyectos) {
    for (const [i, e] of p.stages.entries()) {
      const id = "proyecto-" + p.id + "-" + (i + 1), mal = texto => problemas.push(p.id + ", etapa " + (i + 1) + " («" + e.title + "»): " + texto);
      const r = await motor.ejecutar(id, e.solution);
      if (!r.ok) mal("la solución no pasa: " + [r.estado, ...r.malos.map(n => "test " + (n + 1) + " dio " + r.dio[n]), ...r.reglas, r.mensaje].filter(Boolean).join("; "));
      // Cada test nuevo tiene que fallar con el código de la etapa anterior, salvo
      // los que vigilan que algo no pase. Por lo menos la mitad.
      const antes = await motor.ejecutar(id, i ? p.stages[i - 1].solution : p.starter);
      if (antes.ok) mal("el código de la etapa anterior ya la resuelve");
      const nuevos = antes.estado === "done" ? antes.malos.filter(n => n < e.tests.length).length : e.tests.length;
      if (nuevos * 2 < e.tests.length) mal("solo " + nuevos + " de " + e.tests.length + " tests nuevos fallan antes de empezar");
    }
  }
  await motor.cerrar();
}
if (problemas.length) {
  console.error("✗ Proyectos:\n  - " + problemas.join("\n  - "));
  process.exit(1);
}
const texto = `"use strict";
/* Proyectos guiados. Los usa proyecto.js. Lo genera "npm run proyectos" a partir de
   proyectos/*.md: no lo edites a mano. */

const PROJECTS = [
${proyectos.map(p => "  " + JSON.stringify(p)).join(",\n")}
];
`;
const ruta = join(raiz, "proyectos.js");
if (process.argv.includes("--revisar")) {
  if (readFileSync(ruta, "utf8") !== texto) { console.error("✗ proyectos.js no está al día: ejecuta npm run proyectos"); process.exit(1); }
} else writeFileSync(ruta, texto);
console.log("✓ " + proyectos.length + " proyectos, " + proyectos.reduce((n, p) => n + p.stages.length, 0) + " etapas: todas se pueden resolver");
