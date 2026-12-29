/* Ejecuta los errores frecuentes de errores-fuente.mjs con el motor de la app y
   escribe errores.js. Uso: npm run errores   (con --revisar solo comprueba que
   errores.js esté al día). Hay que repetirlo si cambian los tests. */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { revisar } from "../../funciones/tutor/filtro.mjs";
import { leerApp, raiz } from "./catalogo.mjs";
import { ERRORES } from "./errores-fuente.mjs";
import { abrirMotor } from "./motor.mjs";

const { ejercicios } = leerApp();
const porId = new Map(ejercicios.map(e => [e.id, e]));
const motor = await abrirMotor();
const problemas = [], salida = {};
let total = 0;
for (const [id, lista] of Object.entries(ERRORES)) {
  const e = porId.get(id);
  if (!e) { problemas.push(id + ": no existe"); continue; }
  salida[id] = [];
  for (const [busca, pone, pregunta] of lista) {
    const mal = texto => problemas.push(id + " («" + pregunta.slice(0, 50) + "…»): " + texto);
    if (busca !== null && !e.solution.includes(busca)) { mal("no encuentro ese trozo en la solución"); continue; }
    const code = busca === null ? pone : e.solution.replace(busca, () => pone);
    const r = await motor.ejecutar(id, code), i = r.malos[0];
    if (r.estado !== "done" || i === undefined) { mal(r.estado === "done" ? "los tests no lo notan" : "no termina: " + r.estado + " " + r.mensaje); continue; }
    if (!r.dio[i] || r.dio[i].length > 200) { mal("resultado vacío o muy largo"); continue; }
    if (salida[id].some(x => x.test === i && x.obtenido === r.dio[i])) { mal("da el mismo resultado que otro (test " + (i + 1) + ": " + r.dio[i] + ")"); continue; }
    const { rechazo } = revisar(JSON.stringify({ observacion: "Mira el resultado.", pregunta }), e, { codigo: code, nivel: 2, pistas: 0, test: null });
    if (rechazo) { mal("la pregunta revela demasiado (" + rechazo + ")"); continue; }
    salida[id].push({ test: i, obtenido: r.dio[i], pregunta });
    total++;
  }
}
await motor.cerrar();
if (problemas.length) {
  console.error("✗ Errores frecuentes:\n  - " + problemas.join("\n  - "));
  process.exit(1);
}
const texto = `"use strict";
/* Errores frecuentes: si el primer test que falla da justo ese resultado, la app
   muestra la pregunta, sin IA ni conexión (ver tutor.js). Lo genera "npm run
   errores" a partir de scripts/ia/errores-fuente.mjs: no lo edites a mano. */

const ERRORES = {
${Object.entries(salida).map(([id, l]) => "  " + JSON.stringify(id) + ": [\n" + l.map(x => "    " + JSON.stringify(x)).join(",\n") + "\n  ]").join(",\n")}
};
`;
const ruta = join(raiz, "errores.js");
if (process.argv.includes("--revisar")) {
  if (readFileSync(ruta, "utf8") !== texto) { console.error("✗ errores.js no está al día: ejecuta npm run errores"); process.exit(1); }
} else writeFileSync(ruta, texto);
console.log("✓ " + total + " errores frecuentes en " + Object.keys(salida).length + " ejercicios");
