/* Comprueba los candidatos ejecutándolos con el motor de la app. Aquí corre código
   que nadie revisó: este paso no debe tener claves ni permisos de escritura.
   Uso: node scripts/ia/comprobar.mjs CARPETA [--final]
   Lee candidatos.json y escribe resultado.json. Cada candidato queda "aprobado",
   "corregible" (se le explica el fallo a la IA), "falta-ciega" (necesita otra
   resolución) o "descartado". Con --final ya no hay segunda oportunidad. */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { revelaSolucion, revisar } from "../../funciones/tutor/filtro.mjs";
import { leerApp } from "./catalogo.mjs";
import { abrirMotor } from "./motor.mjs";
import { armarRegla } from "./reglas.mjs";

const carpeta = process.argv[2], final = process.argv.includes("--final");
const lote = JSON.parse(readFileSync(join(carpeta, "candidatos.json"), "utf8"));
const { ejercicios } = leerApp();
const motor = await abrirMotor();

// ===== Controles sin ejecutar =====
const LARGOS = { title: [4, 45], description: [50, 300], explanation: [30, 260] };
const ESFUERZO = { "Fácil": [1, 9], "Media": [3, 15], "Difícil": [5, 22] }; // líneas + decisiones; ver los ejercicios actuales
const PROHIBIDO = /\b(Date|fetch|XMLHttpRequest|WebSocket|console|import|require|process|globalThis|window|self|document|localStorage|eval|Function|postMessage|setTimeout|setInterval|async|await|debugger)\b|Math\s*\.\s*random|\/\/|\/\*/;
const NO_NEUTRO = /(?<![\p{L}])(vos|tenés|podés|querés|sabés|hacés|debés|usá|escribí|devolvé|recorré|probá|fijate|acordate|acá|vosotros|habéis|podéis|debéis|tenéis|haced|escribid|usad|coged?|ordenador|fichero|arreglos?|retorna)(?![\p{L}])/iu;
const lineas = codigo => codigo.split("\n").filter(l => l.trim() && !/^[\s})\];]*$/.test(l)).length - 1;
const decisiones = codigo => (codigo.match(/\b(if|for|while|forEach|map|filter|reduce|sort|some|every|find)\b|\?(?!\.)|&&|\|\|/g) || []).length;
function trigramas(texto) {
  const limpio = texto.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "");
  return new Set(Array.from({ length: Math.max(0, limpio.length - 2) }, (_, i) => limpio.slice(i, i + 3)));
}
function parecido(a, b) {
  let comunes = 0;
  for (const t of a) if (b.has(t)) comunes++;
  return comunes / (a.size + b.size - comunes || 1);
}
const textoDe = e => trigramas(e.title + " " + e.description);
const catalogo = ejercicios.map(e => ({ id: e.id, texto: textoDe(e) }));
const esJSON = v => v === null || ["string", "boolean"].includes(typeof v) || Number.isFinite(v) || (typeof v === "object" && Object.values(v).every(esJSON));

function leer(c) {
  const { ejercicio: e, reglas } = c, fallos = [];
  for (const [campo, [min, max]] of Object.entries(LARGOS)) if (e[campo].length < min || e[campo].length > max) fallos.push(campo + " must have " + min + " to " + max + " characters, it has " + e[campo].length);
  if (e.hints.some(h => h.length < 15 || h.length > 200)) fallos.push("each hint must have 15 to 200 characters");
  if (e.tests.length < 4) fallos.push("at least 5 tests are needed");
  if (!e.tests.every(t => esJSON(t.args) && esJSON(t.expected))) fallos.push("args and expected must be plain JSON values");
  if (!e.description.includes(e.fn)) fallos.push("descripcion must name the function " + e.fn);
  const malo = [e.title, e.description, ...e.hints, e.explanation, ...c.errores.map(x => x.pregunta)].join(" \n").match(NO_NEUTRO);
  if (malo) fallos.push("not neutral Spanish: \"" + malo[0] + "\"");
  const veto = e.solution.match(PROHIBIDO);
  if (veto) fallos.push("solucion cannot contain " + veto[0].trim());
  // Si salió más corto o más largo de lo pedido, se cambia la dificultad, no el ejercicio.
  const esfuerzo = lineas(e.solution) + decisiones(e.solution);
  const niveles = Object.keys(ESFUERZO), cabe = n => esfuerzo >= ESFUERZO[n][0] && esfuerzo <= ESFUERZO[n][1];
  if (!cabe(e.difficulty)) {
    const nivel = esfuerzo < ESFUERZO[e.difficulty][0] ? niveles.filter(cabe).at(-1) : niveles.find(cabe);
    if (nivel) e.difficulty = nivel;
    else fallos.push("solucion is too long: at most 14 lines inside the function");
  }
  for (const nombre of reglas) if (!armarRegla(nombre).menciona.test(e.description)) fallos.push("descripcion must state the rule " + nombre + " in words");
  if (reglas.length && !c.trampa) fallos.push("trampa is missing for the rule");
  const raro = JSON.stringify([e.solution, e.tests, e.description]).match(/[^\x20-\x7EáéíóúüñÁÉÍÓÚÜÑ¿¡°€«»“”…]/u);
  if (raro) fallos.push("this character is hard to type on a phone: " + raro[0]);
  const visto = [e.description, e.example, e.starter].join("\n");
  e.hints.slice(0, 2).forEach((h, i) => { if (revelaSolucion(h, e.solution, visto) || /```|;\s*$/.test(h)) fallos.push("hint " + (i + 1) + " reveals code of the solution"); });
  return fallos;
}

// ===== Controles que ejecutan =====
const comparables = ejercicios.filter(e => !e.lang && !e.async && e.tests.every(t => t.args)).map(e => ({ id: e.id, fn: e.fn, solution: e.solution }));
const conNombre = (e, fn) => e.solution + (e.fn === fn ? "" : "\nfunction " + fn + "(...datos) { return " + e.fn + "(...datos); }");
const pasaTests = r => r.estado === "done" && !r.malos.length;
const detalle = (e, r) => (r.estado !== "done" ? r.estado + " " + r.mensaje
  : r.malos.slice(0, 3).map(i => "test " + (i + 1) + " " + JSON.stringify(e.tests[i].args).slice(0, 160) + " expects " + JSON.stringify(e.tests[i].expected).slice(0, 80) + " but the solution returns " + String(r.dio[i]).slice(0, 80)).concat(r.reglas).join("; "));

async function ejecutar(c) {
  const e = c.ejercicio, corregir = [], informe = {};
  await motor.agregar(e);
  for (let vez = 0; vez < 3; vez++) {
    const r = await motor.ejecutar(e.id, e.solution);
    if (!r.ok) return { estado: "corregible", fallos: ["the solution does not pass its own tests or rules: " + detalle(e, r)] };
  }
  if ((await motor.ejecutar(e.id, e.starter)).ok) return { estado: "corregible", fallos: ["an empty function already passes the tests"] };

  // Repetido: una solución que ya existe resuelve este ejercicio.
  for (const otro of comparables) {
    if (pasaTests(await motor.ejecutar(e.id, conNombre(otro, e.fn)))) return { estado: "descartado", fallos: ["repetido: lo resuelve la solución de " + otro.id] };
  }

  // A ciegas: otros modelos, solo con el enunciado.
  const pruebas = [];
  for (const { modelo, codigo } of c.ciegas) pruebas.push({ modelo, r: await motor.ejecutar(e.id, codigo) });
  const bien = pruebas.filter(p => pasaTests(p.r)).length;
  informe.ciegas = bien + " de " + pruebas.length;
  const terminadas = pruebas.filter(p => p.r.estado === "done");
  for (const i of e.tests.keys()) {
    const otras = terminadas.filter(p => p.r.malos.includes(i)).map(p => p.r.dio[i]);
    if (otras.some((v, j) => otras.indexOf(v) !== j)) {
      return { estado: "descartado", informe, fallos: ["dudoso: dos modelos dan " + String(otras.find((v, j) => otras.indexOf(v) !== j)).slice(0, 60) + " en el test " + (i + 1) + ", que espera " + JSON.stringify(e.tests[i].expected).slice(0, 60)] };
    }
  }
  if (bien < (e.difficulty === "Difícil" ? 1 : 2)) {
    return pruebas.length < 3 && bien >= (e.difficulty === "Difícil" ? 0 : 1)
      ? { estado: "falta-ciega", informe, fallos: ["resuelto a ciegas " + informe.ciegas] }
      : { estado: "descartado", informe, fallos: ["enunciado poco claro: resuelto a ciegas " + informe.ciegas] };
  }

  const { total, vivos } = await motor.mutar(e.id);
  informe.mutantes = total ? (total - vivos.length) + " de " + total : "sin cambios posibles";
  informe.vivos = vivos;
  if (vivos.length > 1 && vivos.length / total > 0.15) corregir.push("the tests do not notice these mistakes in the solution, add tests for them: " + vivos.slice(0, 5).join(", "));

  if (c.reglas.length) {
    const r = await motor.ejecutar(e.id, c.trampa);
    const soloRegla = r.estado === "done" && !r.malos.length && r.reglas.length;
    if (!soloRegla) corregir.push(r.reglas.length ? "trampa must pass every test and only break the rule" : "trampa does not break the rule");
    informe.reglas = c.reglas.join(", ");
  }

  // Errores típicos: se guarda qué devuelven, para reconocerlos en la app.
  e.errores = [];
  for (const { codigo, pregunta } of c.errores) {
    const r = await motor.ejecutar(e.id, codigo);
    const i = r.malos[0];
    if (r.estado !== "done" || i === undefined || !r.dio[i] || r.dio[i].length > 200) continue;
    if (e.errores.some(x => x.test === i && x.obtenido === r.dio[i])) continue;
    // La pregunta la lee quien no ve ese código: no puede nombrar sus variables.
    if (/(?<![\p{L}\d])[b-df-ln-tv-xz](?![\p{L}\d])/u.test(pregunta)) continue;
    const respuesta = JSON.stringify({ observacion: "Mira el resultado.", pregunta });
    if (revisar(respuesta, e, { codigo, nivel: 1, pistas: 0, test: null }).rechazo) continue;
    e.errores.push({ test: i, obtenido: r.dio[i], pregunta });
  }
  informe.errores = e.errores.length;
  return corregir.length ? { estado: "corregible", informe, fallos: corregir } : { estado: "aprobado", informe, fallos: [] };
}

for (const c of lote.candidatos) {
  if (c.ejercicio && (!c.estado || c.estado === "aprobado")) {
    const e = c.ejercicio, texto = textoDe(e);
    const igual = catalogo.find(o => o.id !== e.id && parecido(o.texto, texto) >= 0.5);
    const fallos = leer(c);
    if (igual) Object.assign(c, { estado: "descartado", fallos: ["repetido: el enunciado se parece a " + igual.id] });
    else if (fallos.length) Object.assign(c, { estado: "corregible", fallos });
    else {
      try { Object.assign(c, await ejecutar(c)); } catch (error) { Object.assign(c, { estado: "descartado", fallos: ["no se pudo ejecutar: " + error.message.split("\n")[0]] }); }
    }
    if (c.estado === "aprobado") { // los siguientes tampoco pueden repetirlo
      catalogo.push({ id: e.id, texto });
      comparables.push({ id: e.id, fn: e.fn, solution: e.solution });
    }
  }
  if (final && ["corregible", "falta-ciega"].includes(c.estado)) c.estado = "descartado";
  console.log(({ aprobado: "✓", corregible: "~", "falta-ciega": "?", descartado: "✗" })[c.estado] + " " + (c.ejercicio ? c.ejercicio.title : c.plan.practica) + (c.fallos.length ? ": " + c.fallos.join(" | ").slice(0, 300) : " (" + JSON.stringify(c.informe) + ")"));
}
await motor.cerrar();
writeFileSync(join(carpeta, "resultado.json"), JSON.stringify(lote, null, 1));
const cuenta = estado => lote.candidatos.filter(c => c.estado === estado).length;
console.log("✓ Aprobados " + cuenta("aprobado") + ", por reparar " + (cuenta("corregible") + cuenta("falta-ciega")) + ", descartados " + cuenta("descartado"));
