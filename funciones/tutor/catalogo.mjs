/* Ejercicios que conoce el tutor: los que se publicaron con la función
   (catalogo.json) y los nuevos de cada semana, que se leen del repositorio. Así
   no hay que volver a publicarla con cada lote. tablas.json: las tablas de cada base de SQL. */
import { readFileSync } from "node:fs";

const CADA_MS = 10 * 60000;
let conocidos = null, revisadoEl = 0;

// exercises-ia.js tiene JSON puro entre los corchetes: se lee sin ejecutar nada.
export function extraer(texto) {
  const desde = texto.indexOf("EXERCISES.push(...["), hasta = texto.lastIndexOf("]);");
  if (desde < 0 || hasta < desde) throw new Error("exercises-ia.js no tiene el formato esperado");
  return JSON.parse(texto.slice(desde + "EXERCISES.push(...".length, hasta + 1));
}

export async function buscarEjercicio(id, log) {
  conocidos ??= new Map(JSON.parse(readFileSync(new URL("./catalogo.json", import.meta.url), "utf8")).map(e => [e.id, e]));
  if (!conocidos.has(id) && process.env.CATALOGO_URL && Date.now() - revisadoEl > CADA_MS) {
    revisadoEl = Date.now();
    try {
      const r = await fetch(process.env.CATALOGO_URL, { signal: AbortSignal.timeout(4000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const tablas = JSON.parse(readFileSync(new URL("./tablas.json", import.meta.url), "utf8"));
      for (const e of extraer(await r.text())) conocidos.set(e.id, e.base ? { ...e, description: e.description + (tablas[e.base] || "") } : e);
    } catch (e) {
      log("No pude leer los ejercicios nuevos: " + e.message);
    }
  }
  return conocidos.get(id);
}
