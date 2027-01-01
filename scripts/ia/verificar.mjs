// Verifica los ejercicios con el motor de tests de la propia app, en un navegador
// sin red. Uso: npm run verificar [-- id-1 id-2 …]
// Necesita: npm install --no-save playwright-core (ver motor.mjs).
import { leerApp } from "./catalogo.mjs";
import { abrirMotor } from "./motor.mjs";

const { ejercicios, variantes } = leerApp();
const todos = [...ejercicios, ...variantes];
const pedidos = process.argv.slice(2);
const lista = pedidos.length ? todos.filter(e => pedidos.includes(e.id)) : todos;
const problemas = [], avisos = [];
const mal = (e, texto) => problemas.push(e.id + ": " + texto);

// ===== Formato =====
const CAMPOS = new Set("id title topic difficulty wide fn description example starter hints explanation solution tests async rules since lang html typeTests preview previewSetup css base files ordered columns retirado varianteDe origen errores variante original conceptos extra try stdin visible network".split(" "));
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const ids = new Set();
for (const e of todos) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id) || e.id.length > 64) mal(e, "id no válido");
  if (ids.has(e.id)) mal(e, "id repetido");
  ids.add(e.id);
  for (const campo of Object.keys(e)) if (!CAMPOS.has(campo)) mal(e, "campo desconocido " + campo);
  // Los del DOM actúan sobre una página: no tienen función ni ejemplo de llamada.
  for (const campo of ["title", "topic", "description", "explanation", "solution"].concat(e.lang === "git" || e.lang === "bash" ? [] : "starter", ["dom", "html", "css", "web", "sql", "git", "bash", "java", "python"].includes(e.lang) ? [] : ["fn", "example"])) {
    if (typeof e[campo] !== "string" || !e[campo].trim()) mal(e, "falta " + campo);
  }
  if (typeof e.fn !== "string" || typeof e.example !== "string") mal(e, "fn y example tienen que estar, aunque sea vacíos");
  if (!["Fácil", "Media", "Difícil"].includes(e.difficulty)) mal(e, "dificultad no válida");
  if (/x$/.test(e.lang) && !e.preview) mal(e, "falta preview");
  if (!Array.isArray(e.hints) || e.hints.length !== 3) mal(e, "tiene que haber 3 pistas");
  if (!Array.isArray(e.tests) || !e.tests.length) mal(e, "no tiene tests");
  for (const campo of ["since", "retirado"]) if (e[campo] !== undefined && !FECHA.test(e[campo])) mal(e, campo + " no es una fecha");
  for (const regla of e.rules || []) if (!["forbid", "require", "loop", "no-mutate"].includes(regla.type) || !regla.message) mal(e, "regla no válida");
}

// ===== Ejecución =====
const motor = await abrirMotor();
let cambios = 0, notados = 0;
for (const v of variantes) await motor.agregar(v);
for (const e of lista) {
  // Una variante que se resuelve con lo mismo que el original no sirve de repaso.
  if (e.original && !e.async) {
    const { solution, fn } = ejercicios.find(o => o.id === e.original);
    const o = await motor.ejecutar(e.id, solution + (fn === e.fn ? "" : "\nfunction " + e.fn + "(...datos) { return " + fn + "(...datos); }"));
    if (o.estado === "done" && !o.malos.length) mal(e, "la solución de " + e.original + " también la resuelve");
  }
  const r = await motor.ejecutar(e.id, e.solution);
  if (!r.ok) mal(e, "la solución no pasa (" + [r.estado, r.malos.length && "tests " + r.malos.map(i => i + 1), ...r.reglas, ...r.tipos, r.mensaje].filter(Boolean).join("; ") + ")");
  if ((await motor.ejecutar(e.id, e.starter)).ok) mal(e, "el código inicial ya pasa los tests");
  // En Git, cada orden tiene que hacer falta.
  if (e.lang === "git") {
    const ordenes = e.solution.split("\n");
    for (const [i, orden] of ordenes.entries()) if (!/^(?:git (?:status|log|diff|show|reflog)|cat|ls)\b/.test(orden)) {
      cambios++;
      if ((await motor.ejecutar(e.id, ordenes.filter((_, j) => j !== i).join("\n"))).ok) avisos.push(e.id + ": los tests no notan si falta «" + orden + "»");
      else notados++;
    }
  }
  if (e.lang && e.lang !== "node") continue; // los de tipos y los de React se revisan a mano
  const { total, vivos } = await motor.mutar(e.id);
  cambios += total;
  notados += total - vivos.length;
  if (total && vivos.length / total > 0.2) avisos.push(e.id + ": los tests no notan " + vivos.length + " de " + total + " errores (" + vivos.slice(0, 4).join(", ") + ")");
}
await motor.cerrar();

if (avisos.length) console.log("• Tests por reforzar:\n  - " + avisos.join("\n  - "));
if (problemas.length) {
  console.error("✗ Problemas:\n  - " + problemas.join("\n  - "));
  process.exit(1);
}
console.log("✓ " + lista.filter(e => !e.original).length + " ejercicios y " + lista.filter(e => e.original).length + " variantes correctos" + (cambios ? "; los tests notan el " + Math.round(100 * notados / cambios) + " % de " + cambios + " errores introducidos" : ""));
