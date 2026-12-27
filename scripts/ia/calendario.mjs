// Comprueba que un cambio en los ejercicios no altere el desafío de ningún día
// anterior a su fecha. Uso: node scripts/ia/calendario.mjs [versión de git]
// Sin versión, compara los archivos actuales con el último commit.
import { leerApp } from "./catalogo.mjs";

const INICIO = "2026-12-20", DIAS = 500;
const version = process.argv[2] || "HEAD";
const antes = leerApp(version), ahora = leerApp();
const problemas = [];

const porId = new Map(ahora.ejercicios.map(e => [e.id, e]));
const viejos = new Map(antes.ejercicios.map(e => [e.id, e]));
// Desde qué fecha puede cambiar el calendario: la primera de lo que se agrega o retira.
let desde = "9999";
for (const e of ahora.ejercicios) {
  const viejo = viejos.get(e.id);
  if (!viejo && !e.lang && !e.varianteDe) {
    if (!e.since) problemas.push(e.id + ": es nuevo y le falta since");
    else if (e.since < desde) desde = e.since;
  }
  if (viejo && viejo.retirado !== e.retirado && (e.retirado || "") < desde) desde = e.retirado || "";
}
for (const e of antes.ejercicios) {
  const nuevo = porId.get(e.id);
  if (!nuevo) problemas.push(e.id + ": se borró. Para que deje de salir, usa retirado: \"AAAA-MM-DD\"");
  else for (const campo of ["difficulty", "lang", "since", "fn", "varianteDe"]) {
    if (e[campo] !== nuevo[campo]) problemas.push(e.id + ": cambió " + campo);
  }
}
for (let i = 0; i < DIAS; i++) {
  const dia = ahora.sumarDias(INICIO, i);
  if (dia >= desde) break;
  const a = antes.ejercicioDel(dia), b = ahora.ejercicioDel(dia);
  if (a !== b) {
    problemas.push("El desafío del " + dia + " pasaría de " + a + " a " + b);
    break;
  }
}
if (problemas.length) {
  console.error("✗ Calendario:\n  - " + problemas.join("\n  - "));
  process.exit(1);
}
console.log("✓ Calendario sin cambios " + (desde === "9999" ? "en los próximos " + DIAS + " días" : "antes del " + desde) + " (comparado con " + version + ")");
