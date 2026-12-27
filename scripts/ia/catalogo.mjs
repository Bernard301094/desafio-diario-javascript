// Lee los ejercicios y el calendario de la app sin navegador. Los archivos y su
// orden salen de index.html, para que haya una sola lista.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

export const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// version: vacía para los archivos actuales, o una de git ("HEAD~1", un commit…).
export function leerApp(version = "") {
  const leer = nombre => (version
    ? execFileSync("git", ["show", version + ":" + nombre], { cwd: raiz, encoding: "utf8", maxBuffer: 1e8 })
    : readFileSync(join(raiz, nombre), "utf8"));
  const archivos = [...leer("index.html").matchAll(/<script src="(exercises[\w-]*\.js)">/g)].map(m => m[1]);
  const app = leer("app.js");
  const desde = app.indexOf("function dayNumber("), hasta = app.indexOf("// ===== Progreso guardado");
  if (!archivos.length || desde < 0 || hasta < desde) throw new Error("No encontré los ejercicios o el calendario en la app");
  const contexto = vm.createContext({ Intl });
  vm.runInContext(archivos.map(leer).join("\n") + "\n" + app.slice(desde, hasta) +
    "\nglobalThis.salida = { ejercicios: EXERCISES, ejercicioDel: d => exerciseForDate(d).id, sumarDias: shiftDate };", contexto);
  const { ejercicios, ejercicioDel, sumarDias } = contexto.salida;
  return { ejercicios: JSON.parse(JSON.stringify(ejercicios)), ejercicioDel, sumarDias };
}
