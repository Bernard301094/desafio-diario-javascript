// exercises-ia.js: los ejercicios aprobados. Entre los corchetes hay JSON puro,
// para poder leerlo y escribirlo sin ejecutar nada.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { extraer } from "../../funciones/tutor/catalogo.mjs";
import { raiz } from "./catalogo.mjs";

const RUTA = join(raiz, "exercises-ia.js");
const CABECERA = `"use strict";
/* Ejercicios creados con IA, verificados por scripts/ia/comprobar.mjs y aprobados
   en un pull request. Los escribe scripts/ia/proponer.mjs: los nuevos van siempre
   al final. Entre los corchetes solo puede haber JSON. Además de los campos de
   exercises.js tienen origen: "ia" y errores: respuestas equivocadas frecuentes,
   { test, obtenido, pregunta }, que la app reconoce sin conexión (ver tutor.js). */

EXERCISES.push(...`;

export const leerIA = () => extraer(readFileSync(RUTA, "utf8"));
export function escribirIA(lista) {
  writeFileSync(RUTA, CABECERA + "[" + lista.map(e => "\n" + JSON.stringify(e, null, 1)).join(",") + "\n]);\n");
}
