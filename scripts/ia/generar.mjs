/* Pide los candidatos de la semana y sus resoluciones a ciegas. Tiene las claves
   de IA y por eso no ejecuta nada de lo que recibe: solo lo guarda.
   Uso: node scripts/ia/generar.mjs CARPETA             planifica y genera
        node scripts/ia/generar.mjs CARPETA --reparar   corrige lo que falló
   Con CANTIDAD=n se piden n ejercicios aunque no hagan falta, y con LENGUAJE=sql, solo
   de ese lenguaje (ver lenguajes.mjs). */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { leerApp } from "./catalogo.mjs";
import { abrirCola, disponibles, familia } from "./modelos.mjs";
import { planificar } from "./planificar.mjs";
import { comoSePide, convertir, lenguajeDe, LENGUAJES } from "./lenguajes.mjs";
import { revisarRespuesta } from "./revisar.mjs";

const TIEMPO_MS = 30 * 60000;
const carpeta = process.argv[2];
if (!carpeta) { console.error("✗ Falta la carpeta de trabajo"); process.exit(1); }
mkdirSync(carpeta, { recursive: true });
const { ejercicios, variantes } = leerApp(), todos = [...ejercicios, ...variantes];
const cola = abrirCola({ fin: Date.now() + TIEMPO_MS });

// ===== Modelos =====
const groq = await disponibles("groq"), openrouter = await disponibles("openrouter");
// Groq responde enseguida y hace casi todo. OpenRouter queda para cuando Groq no pueda.
// Para crear se turnan las familias, así los ejercicios no se parecen tanto entre sí.
const unoPorFamilia = groq.filter((m, i) => groq.findIndex(o => familia(o) === familia(m)) === i);
const girar = (lista, i) => (lista.length ? [...lista.slice(i % lista.length), ...lista.slice(0, i % lista.length)] : []);
const creadores = i => [...new Set([...girar(unoPorFamilia, i), ...groq.slice(0, 4), ...girar(openrouter.slice(0, 4), i)])];
if (!creadores(0).length) { console.error("✗ Ningún proveedor de IA disponible: revisa los secretos GROQ_API_KEY y OPENROUTER_API_KEY"); process.exit(1); }
console.log("Modelos: " + creadores(0).join(", "));
// Nunca quien creó el ejercicio, y primero los de otra familia: así no se repiten sus errores.
// comprobar.mjs exige que lo resuelva al menos uno de otra familia.
function solucionadores(creador, yaUsados = []) {
  const otros = [...groq.slice(0, 5), ...openrouter.slice(0, 4)].filter(m => m !== creador);
  const ajenos = otros.filter(m => familia(m) !== familia(creador)), nuevos = lista => lista.filter(m => !yaUsados.includes(m));
  return [...new Set([...nuevos(ajenos), ...nuevos(otros), ...ajenos, ...otros])];
}

// ===== Pedidos =====
const ESFUERZO = {
  "Fácil": "3 to 6 lines, one idea",
  "Media": "4 to 10 lines, two ideas combined",
  "Difícil": "7 to 14 lines, needs a well chosen idea or data structure"
};
// Los títulos del mismo lenguaje, para que no repita la idea; y el modelo, con otra forma de lo mismo.
function mensajesCrear(plan) {
  const L = LENGUAJES[plan.lenguaje], modelo = todos.find(e => e.id === plan.modelo);
  const titulos = todos.filter(e => lenguajeDe(e) === plan.lenguaje).map(e => e.title).join("; ");
  return [
    { role: "system", content: L.sistema(plan) },
    { role: "user", content: "An exercise already in the app that practices the same thing. Use it only for the level and the style: the new one needs another statement, another situation and other data, and the solution of this one must not solve it.\n" + JSON.stringify(comoSePide(modelo)) +
      "\n\nTitles that already exist, do not repeat their idea: " + titulos +
      "\n\nCreate one new exercise.\nDifficulty: " + plan.dificultad + " (" + ESFUERZO[plan.dificultad] + ").\nIt has to practice: " + plan.practica +
      ". Whoever solves it knows only this and the basics, so it must not need anything more advanced.\nSetting: " + plan.ambiente + ", only if it feels natural" + (plan.base ? " with the tables of the database" : "") + ".\n\nThe JSON object must have all these keys: " + L.claves.join(", ") + ". \"pistas\" has exactly 3 strings." }
  ];
}
const mensajesReparar = c => [
  { role: "system", content: LENGUAJES[c.plan.lenguaje].sistema(c.plan) },
  { role: "user", content: "This exercise was checked by running it and has problems:\n" + JSON.stringify(c.crudo) + "\n\nProblems:\n- " + c.fallos.join("\n- ") +
    "\n\nFix them, changing as little as possible, and keep difficulty " + c.plan.dificultad + " (" + ESFUERZO[c.plan.dificultad] + "). If a test and the solution disagree, decide from the statement which one is wrong. Answer with the complete JSON object, with all these keys: " + LENGUAJES[c.plan.lenguaje].claves.join(", ") + "." }
];
// Quien resuelve ve lo mismo que una persona en la app: ni solución, ni tests.
function mensajesResolver(e) {
  const [sistema, datos] = LENGUAJES[lenguajeDe(e)].resolver(e);
  return [{ role: "system", content: sistema }, { role: "user", content: e.description + "\n\n" + datos }];
}

// ===== De la respuesta al formato de la app =====
const sinRazonar = texto => texto.replace(/<think>[\s\S]*?(?:<\/think>|$)/g, "").trim();
function soloCodigo(texto) {
  const bloque = sinRazonar(texto).match(/```(?:\w+)?\s*\n([\s\S]*?)```/);
  return (bloque ? bloque[1] : sinRazonar(texto)).trim().replace(/^export\s+(default\s+)?/, "").slice(0, 4000);
}
const ids = new Set(todos.map(e => e.id));
function nuevoId(titulo, propio) {
  const base = titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "ejercicio";
  let id = base;
  for (let n = 2; ids.has(id) && id !== propio; n++) id = base + "-" + n;
  ids.add(id);
  return id;
}
function armar(crudo, plan, since, propio) {
  const { ejercicio, ...resto } = convertir(crudo, plan), { conceptos, origen, ...campos } = ejercicio;
  return { ejercicio: { id: nuevoId(ejercicio.title, propio), since, origen, conceptos, ...campos }, ...resto };
}

function leerJson(texto) {
  const limpio = sinRazonar(texto), desde = limpio.indexOf("{"), hasta = limpio.lastIndexOf("}");
  try { return JSON.parse(limpio.slice(desde, hasta + 1)); } catch { return null; }
}

// Pide el ejercicio y, si le falta algo que se ve sin ejecutarlo, pide la corrección en el
// momento. Lo que aun así queda mal se vuelve a intentar en la etapa de reparar.
async function crear(plan, mensajes, since, i, propio) {
  let c = { plan, estado: "sin-crear", fallos: ["ningún modelo respondió"] }, pedido = mensajes, modelos = creadores(i);
  for (let intento = 0; intento < 4; intento++) {
    const r = await cola.pedir(modelos, pedido, { largo: 3000, temperatura: intento ? 0.4 : 0.8, esfuerzo: "medium" });
    if (!r) break;
    const crudo = leerJson(r.texto), fallos = revisarRespuesta(crudo, plan);
    if (!fallos.length) return { plan, creador: r.modelo, crudo, ...armar(crudo, plan, since, propio), ciegas: [] };
    console.log("  · " + r.modelo + " tiene que corregir: " + fallos.join(" | ").replace(/\s+/g, " ").slice(0, 300));
    if (crudo) {
      c = { plan, creador: r.modelo, crudo, estado: "corregible", fallos };
      pedido = mensajesReparar(c);
    } else if (!c.crudo) c.fallos = fallos;
    modelos = [...modelos.filter(m => m !== r.modelo), r.modelo]; // que lo mire otro
  }
  return c;
}
async function resolver(c, veces) {
  for (let i = 0; i < veces; i++) {
    const usados = c.ciegas.map(x => x.modelo), ajeno = m => familia(m) !== familia(c.creador);
    // Si en el último turno todavía no hubo uno de otra familia, se espera a que quede libre.
    const obligado = i === veces - 1 && !usados.some(ajeno);
    const r = await cola.pedir(solucionadores(c.creador, usados).filter(m => !obligado || ajeno(m)), mensajesResolver(c.ejercicio), { largo: 3000, json: false, temperatura: c.ciegas.length > 1 ? 0.6 : 0.2 });
    const codigo = r && soloCodigo(r.texto);
    if (codigo) c.ciegas.push({ modelo: r.modelo, codigo });
  }
}

// ===== Recorrido =====
const archivo = join(carpeta, "candidatos.json"), revisado = join(carpeta, "resultado.json");
let lote;
if (process.argv.includes("--reparar")) {
  if (!existsSync(revisado)) { console.error("✗ Falta " + revisado); process.exit(1); }
  lote = JSON.parse(readFileSync(revisado, "utf8"));
  for (const c of lote.candidatos) if (c.ejercicio) ids.add(c.ejercicio.id);
  for (const [i, c] of lote.candidatos.entries()) {
    if (c.estado === "falta-ciega") {
      console.log("Otra resolución: " + c.ejercicio.title);
      await resolver(c, Math.max(1, 3 - c.ciegas.length));
      delete c.estado;
    } else if (c.estado === "sin-crear") {
      console.log("Creando: " + LENGUAJES[c.plan.lenguaje].nombre + ", " + c.plan.practica);
      const nuevo = await crear(c.plan, mensajesCrear(c.plan), lote.since, i);
      if (nuevo.ejercicio) await resolver(nuevo, 2);
      lote.candidatos[i] = nuevo;
    } else if (c.estado === "corregible") {
      console.log("Reparando: " + (c.ejercicio ? c.ejercicio.title : c.plan.practica) + " (" + c.fallos[0] + ")");
      const nuevo = await crear(c.plan, mensajesReparar(c), lote.since, i, c.ejercicio && c.ejercicio.id);
      if (nuevo.ejercicio) await resolver(nuevo, 2);
      lote.candidatos[i] = nuevo;
    }
  }
} else {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
  const plan = planificar(hoy, Math.max(0, Math.floor(Number(process.env.CANTIDAD)) || 0), (process.env.LENGUAJE || "").trim().toLowerCase());
  lote = { since: plan.since, necesarios: plan.necesarios, candidatos: [] };
  console.log("Entran desde el " + plan.since + ". Conceptos con pocos ejercicios: " + plan.escasos + ". Se buscan " + plan.necesarios + " ejercicios.");
  for (const [i, p] of plan.candidatos.entries()) {
    console.log((i + 1) + "/" + plan.candidatos.length + " " + LENGUAJES[p.lenguaje].nombre + ", " + p.dificultad + ": " + p.practica);
    const c = await crear(p, mensajesCrear(p), plan.since, i);
    if (c.ejercicio) await resolver(c, 2);
    lote.candidatos.push(c);
  }
}
lote.uso = [...(lote.uso || []), cola.uso];
writeFileSync(archivo, JSON.stringify(lote, null, 1));
console.log("✓ " + lote.candidatos.filter(c => c.ejercicio && !c.estado).length + " candidatos por comprobar. Uso: " + JSON.stringify(cola.uso));
