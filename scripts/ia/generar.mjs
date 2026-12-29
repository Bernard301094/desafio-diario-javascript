/* Pide los candidatos de la semana y sus resoluciones a ciegas. Tiene las claves
   de IA y por eso no ejecuta nada de lo que recibe: solo lo guarda.
   Uso: node scripts/ia/generar.mjs CARPETA             planifica y genera
        node scripts/ia/generar.mjs CARPETA --reparar   corrige lo que falló
   Con CANTIDAD=n se piden n ejercicios aunque no hagan falta. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { leerApp } from "./catalogo.mjs";
import { abrirCola, disponibles, familia } from "./modelos.mjs";
import { planificar } from "./planificar.mjs";
import { armarRegla, NOMBRES } from "./reglas.mjs";

const TIEMPO_MS = 35 * 60000;
const carpeta = process.argv[2];
if (!carpeta) { console.error("✗ Falta la carpeta de trabajo"); process.exit(1); }
mkdirSync(carpeta, { recursive: true });
const { ejercicios } = leerApp();
const cola = abrirCola({ fin: Date.now() + TIEMPO_MS });

// ===== Modelos =====
const groq = await disponibles("groq"), openrouter = await disponibles("openrouter");
// Crear pide variedad y no apuro: OpenRouter primero, turnando los modelos.
// Resolver a ciegas, Groq.
const variados = openrouter.slice(0, 4);
const creadores = i => [...variados.slice(i % (variados.length || 1)), ...variados.slice(0, i % (variados.length || 1)), ...groq.slice(0, 2)];
if (!creadores(0).length) { console.error("✗ Ningún proveedor de IA disponible: revisa los secretos GROQ_API_KEY y OPENROUTER_API_KEY"); process.exit(1); }
// De otra familia que quien creó el ejercicio: así no repite sus mismos errores.
function solucionadores(creador, yaUsados = []) {
  const todos = [...groq, ...openrouter.slice(0, 4)];
  const distintos = todos.filter(m => familia(m) !== familia(creador));
  const nuevos = distintos.filter(m => !yaUsados.includes(m));
  return nuevos.length ? nuevos : distintos.length ? distintos : todos;
}

// ===== Pedidos =====
const ESFUERZO = {
  "Fácil": "3 to 6 lines inside the function, one idea, one loop or one or two array/string methods",
  "Media": "4 to 9 lines inside the function, two ideas combined",
  "Difícil": "7 to 14 lines inside the function, needs an algorithm or a well chosen data structure"
};
const SISTEMA = `You write exercises for a JavaScript learning app. All texts in neutral Spanish, using "tú" (never "vos" or "vosotros"); code identifiers in Spanish without accents.
Answer only with a JSON object:
{
 "titulo": "max 40 characters, not a question",
 "fn": "camelCase function name",
 "descripcion": "80 to 240 characters. Starts with 'Escribe fn(params) que...'. States input, output, ties and edge cases (empty input, not found) without ambiguity. No code blocks, no hints on how to solve it.",
 "solucion": "function fn(params) {\\n  ...\\n}",
 "pistas": ["general idea or a guiding question, without naming operators or methods", "the next step, no code", "the structure in words, may name methods"],
 "explicacion": "why it works, in plain words for a beginner, max 260 characters: say why this way and what would go wrong otherwise; no jargon, no Big O",
 "tests": [{"args": [..], "expected": ..}],
 "reglas": [],
 "trampa": null,
 "errores": [{"codigo": "function fn(params) {...}", "pregunta": "..."}]
}
Rules:
- "solucion": one top level function declaration, 2 space indentation, clear names, no comments, no console, no Date, no Math.random, no async, no imports. It must be deterministic.
- "tests": 5 or 6. args and expected are plain JSON values (no undefined, NaN, functions or dates). Cover the normal case, the edge cases of the statement and ties. The first two are shown as examples: make them short and representative. Compute every expected value step by step before writing it.
- Do not let the test data be conveniently ordered: the maximum, the match or the answer must not always be the last or the first element.
- Only characters that are easy to type on a phone keyboard: no emojis or unusual symbols in code, tests or expected texts.
- Say "array" (not "arreglo") and "devuelve" (not "retorna"). "titulo" must sound natural, like "La racha más larga".
- Every behavior checked by a test must be stated in "descripcion", and every edge case stated there must have a test.
- "reglas": usually []. Only if it helps learning, one of: ${NOMBRES.join(", ")}. Then "descripcion" must say it in words, and "trampa" must be a working solution that breaks that rule.
- "errores": 2 wrong versions that a beginner would really write, each failing at least one test without throwing, and a short question (max 25 words) for the student, who only sees the wrong result: start from that result, no code, no variable names, do not reveal the fix. Example: "Con todos negativos devuelves 0, que no está en el array. ¿Qué valor tiene tu máximo al empezar?"`;

const limpiar = ({ title, description, difficulty, hints, explanation, solution, tests, fn }) =>
  ({ titulo: title, fn, dificultad: difficulty, descripcion: description, solucion: solution, pistas: hints, explicacion: explanation, tests });
function mensajesCrear(plan, i) {
  const parecidos = ejercicios.filter(e => !e.lang && !e.async && !e.rules && e.difficulty === plan.dificultad && e.tests.every(t => t.args));
  const modelo = parecidos[(i * 7) % parecidos.length];
  const titulos = ejercicios.filter(e => !e.lang).map(e => e.title).join("; ");
  return [
    { role: "system", content: SISTEMA },
    { role: "user", content: "Style reference, an exercise already in the app (do not copy its idea):\n" + JSON.stringify(limpiar(modelo)) +
      "\n\nTitles that already exist, do not repeat their idea: " + titulos +
      "\n\nCreate one new exercise.\nDifficulty: " + plan.dificultad + " (" + ESFUERZO[plan.dificultad] + ").\nTopic: " + plan.tema +
      "\nWhat to practice: " + plan.practica + "\nSetting: " + plan.ambiente + ", only if it feels natural." }
  ];
}
const mensajesReparar = c => [
  { role: "system", content: SISTEMA },
  { role: "user", content: "This exercise was checked by running it and has problems:\n" + JSON.stringify(c.crudo) + "\n\nProblems:\n- " + c.fallos.join("\n- ") +
    "\n\nFix them, changing as little as possible, and keep difficulty " + c.plan.dificultad + " (" + ESFUERZO[c.plan.dificultad] + "). If a test and the solution disagree, decide from the statement which one is wrong. Answer with the complete JSON object." }
];
// Quien resuelve ve lo mismo que una persona en la app: ni solución, ni tests.
const mensajesResolver = e => [
  { role: "system", content: "Solve this JavaScript exercise exactly as stated. Answer only with the code of the function, no explanation and no markdown." },
  { role: "user", content: e.description + "\n\nEjemplos:\n" + e.example + "\n\n" + e.starter }
];

// ===== De la respuesta al formato de la app =====
const sinRazonar = texto => texto.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
function soloCodigo(texto) {
  const bloque = sinRazonar(texto).match(/```(?:\w+)?\s*\n([\s\S]*?)```/);
  return (bloque ? bloque[1] : sinRazonar(texto)).trim().replace(/^export\s+(default\s+)?/, "").slice(0, 4000);
}
export function literal(v) {
  if (Array.isArray(v)) return "[" + v.map(literal).join(", ") + "]";
  if (v && typeof v === "object") return Object.keys(v).length ? "{ " + Object.entries(v).map(([k, x]) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ": " + literal(x)).join(", ") + " }" : "{}";
  return JSON.stringify(v);
}
const ids = new Set(ejercicios.map(e => e.id));
function nuevoId(titulo, propio) {
  const base = titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "ejercicio";
  let id = base;
  for (let n = 2; ids.has(id) && id !== propio; n++) id = base + "-" + n;
  ids.add(id);
  return id;
}
const texto = (v, largo) => (typeof v === "string" ? v.trim().slice(0, largo) : "");
// Lo que se deduce de lo demás (código inicial, ejemplo, id) no se le pide a la IA.
function convertir(crudo, plan, since, propio) {
  const solution = texto(crudo.solucion, 4000).replace(/\r/g, "");
  const firma = solution.match(/^function\s+([A-Za-z_$][\w$]*)\s*(\([^{]*\))\s*\{/);
  if (!firma) throw new Error("la solución no empieza con function nombre(parámetros) {");
  if (!Array.isArray(crudo.tests) || crudo.tests.length < 2 || !crudo.tests.every(t => t && Array.isArray(t.args) && "expected" in t)) throw new Error("los tests no tienen args y expected");
  if (!Array.isArray(crudo.pistas) || crudo.pistas.length !== 3) throw new Error("tienen que ser 3 pistas");
  const tests = crudo.tests.slice(0, 8).map(t => ({ args: t.args, expected: t.expected }));
  const lineas = tests.slice(0, 2).map(t => [firma[1] + "(" + t.args.map(literal).join(", ") + ")", literal(t.expected)]);
  const ancho = Math.max(...lineas.map(l => l[0].length));
  const reglas = (Array.isArray(crudo.reglas) ? crudo.reglas : []).slice(0, 2).map(String);
  const armadas = reglas.map(armarRegla);
  if (armadas.includes(null)) throw new Error("regla desconocida: " + reglas.join(", "));
  const title = texto(crudo.titulo, 60);
  return {
    ejercicio: {
      id: nuevoId(title, propio), title, topic: plan.tema, difficulty: plan.dificultad, fn: firma[1], since, origen: "ia",
      description: texto(crudo.descripcion, 600), example: lineas.map(([a, b]) => a.padEnd(ancho) + " // " + b).join("\n"),
      starter: "function " + firma[1] + firma[2] + " {\n  // Tu código aquí\n}\n",
      hints: crudo.pistas.map(p => texto(p, 400)), explanation: texto(crudo.explicacion, 500), solution,
      ...(armadas.length && { rules: armadas.map(a => a.regla) }), tests
    },
    reglas, trampa: texto(crudo.trampa, 4000),
    errores: (Array.isArray(crudo.errores) ? crudo.errores : []).slice(0, 3).map(e => ({ codigo: texto(e && e.codigo, 4000), pregunta: texto(e && e.pregunta, 300) })).filter(e => e.codigo && e.pregunta)
  };
}

async function crear(plan, mensajes, since, i, propio) {
  let modelos = creadores(i), r, crudo;
  for (let intento = 0; intento < 2 && !crudo; intento++) {
    r = await cola.pedir(modelos, mensajes, { largo: 3500, temperatura: 0.8 });
    if (!r) return { plan, estado: "descartado", fallos: ["ningún modelo respondió"] };
    try { crudo = JSON.parse(sinRazonar(r.texto).replace(/^```(?:json)?\s*|\s*```$/g, "")); } catch { /* se prueba con otro */ }
    if (!crudo || typeof crudo !== "object") crudo = null;
    modelos = modelos.filter(m => m !== r.modelo);
  }
  if (!crudo) return { plan, creador: r.modelo, estado: "descartado", fallos: ["no devolvió un JSON válido"] };
  try {
    return { plan, creador: r.modelo, crudo, ...convertir(crudo, plan, since, propio), ciegas: [] };
  } catch (e) {
    return { plan, creador: r.modelo, crudo, estado: "corregible", fallos: [e.message] };
  }
}
async function resolver(c, veces) {
  for (let i = 0; i < veces; i++) {
    const r = await cola.pedir(solucionadores(c.creador, c.ciegas.map(x => x.modelo)), mensajesResolver(c.ejercicio), { largo: 1200, json: false, temperatura: 0.2 });
    if (r) c.ciegas.push({ modelo: r.modelo, codigo: soloCodigo(r.texto) });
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
      console.log("Tercera resolución: " + c.ejercicio.title);
      await resolver(c, 1);
      delete c.estado;
    } else if (c.estado === "corregible") {
      console.log("Reparando: " + (c.ejercicio ? c.ejercicio.title : c.plan.practica) + " (" + c.fallos[0] + ")");
      const nuevo = await crear(c.plan, mensajesReparar(c), lote.since, i, c.ejercicio && c.ejercicio.id);
      if (nuevo.ejercicio) await resolver(nuevo, 2);
      lote.candidatos[i] = nuevo;
    }
  }
} else {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
  const plan = planificar(hoy, Math.max(0, Math.floor(Number(process.env.CANTIDAD)) || 0));
  lote = { since: plan.since, reserva: plan.reserva, necesarios: plan.necesarios, candidatos: [] };
  console.log("Entran desde el " + plan.since + ". Sin estrenar para entonces: " + JSON.stringify(plan.reserva) + ". Hacen falta: " + JSON.stringify(plan.necesarios));
  for (const [i, p] of plan.candidatos.entries()) {
    console.log((i + 1) + "/" + plan.candidatos.length + " " + p.dificultad + ", " + p.tema + ": " + p.practica);
    const c = await crear(p, mensajesCrear(p, i), plan.since, i);
    if (c.ejercicio) await resolver(c, 2);
    lote.candidatos.push(c);
  }
}
lote.uso = [...(lote.uso || []), cola.uso];
writeFileSync(archivo, JSON.stringify(lote, null, 1));
console.log("✓ " + lote.candidatos.filter(c => c.ejercicio && !c.estado).length + " candidatos por comprobar. Uso: " + JSON.stringify(cola.uso));
