// Comprueba conceptos.js y dice de qué conceptos hay menos ejercicios: npm run conceptos
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { leerApp, raiz } from "./ia/catalogo.mjs";

export function leerConceptos() {
  const { ejercicios, variantes } = leerApp();
  const { CONCEPTOS, CONCEPTOS_DE } = vm.runInNewContext("const VARIANTES = {}, MAS_VARIANTES = [];" + readFileSync(join(raiz, "conceptos.js"), "utf8") + "\n;({ CONCEPTOS, CONCEPTOS_DE })");
  const todos = [...ejercicios.map(e => ({ id: e.id, lang: e.lang, original: e.varianteDe, de: e.conceptos || CONCEPTOS_DE[e.id] })), ...variantes.map(v => ({ id: v.id, lang: v.lang, original: v.original, de: v.conceptos || CONCEPTOS_DE[v.original] }))];
  return { CONCEPTOS, CONCEPTOS_DE, todos, ids: new Set(ejercicios.map(e => e.id)) };
}

if (/conceptos\.mjs$/.test(process.argv[1] || "")) {
  const { CONCEPTOS, CONCEPTOS_DE, todos, ids } = leerConceptos(), mal = [], cuenta = Object.fromEntries(Object.keys(CONCEPTOS).map(c => [c, 0]));
  for (const { id, de } of todos) {
    if (!de || !de.length) { mal.push(id + ": no tiene conceptos"); continue; }
    if (de.length > 3 || new Set(de).size !== de.length) mal.push(id + ": de 1 a 3 conceptos, sin repetir");
    for (const c of de) if (c in cuenta) cuenta[c]++; else mal.push(id + ": no existe el concepto " + c);
  }
  for (const id of Object.keys(CONCEPTOS_DE)) if (!ids.has(id)) mal.push(id + ": no es un ejercicio");
  for (const [c, n] of Object.entries(cuenta)) if (!n) mal.push(c + ": ningún ejercicio lo practica");
  if (mal.length) { console.error("✗ Conceptos:\n  - " + mal.join("\n  - ")); process.exit(1); }
  console.log("✓ " + todos.length + " ejercicios y variantes, " + Object.keys(CONCEPTOS).length + " conceptos");
  for (let n = 1; n <= 3; n++) { const lista = Object.keys(cuenta).filter(c => cuenta[c] === n); console.log("  Con " + n + ": " + lista.length + (process.argv.includes("--todo") ? " (" + lista.join(", ") + ")" : "")); }
}
