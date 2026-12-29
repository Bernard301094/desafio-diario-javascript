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
  // Una versión anterior puede no tener todos los archivos.
  const opcional = (nombre, sin) => (!version || leer("index.html").includes('"' + nombre + '"') ? leer(nombre) : sin);
  vm.runInContext(archivos.map(leer).join("\n") + "\n" + opcional("variantes.js", "const VARIANTES = {};") + "\n" + opcional("alternativos.js", "const MAS_VARIANTES = [];") + "\n" + app.slice(desde, hasta) +
    "\nglobalThis.salida = { variantes: [...Object.values(VARIANTES), ...MAS_VARIANTES], ejercicios: EXERCISES, ejercicioDel: d => (typeof calendarExercise === \"function\" ? calendarExercise : exerciseForDate)(d).id, sumarDias: shiftDate };", contexto);
  const { ejercicios, variantes, ejercicioDel, sumarDias } = contexto.salida;
  const copiar = datos => JSON.parse(JSON.stringify(datos));
  // En la app una variante usa el id del original; aquí, el suyo.
  return { ejercicios: copiar(ejercicios), variantes: copiar(variantes).map(v => ({ ...v, original: v.id, id: v.variante })), ejercicioDel, sumarDias };
}
