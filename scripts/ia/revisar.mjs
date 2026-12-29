/* Lo que se puede revisar sin ejecutar nada. Lo usan generar.mjs, para pedir la corrección
   en el momento, y comprobar.mjs, que no confía en que ya se haya hecho. */
import { revelaSolucion } from "../../funciones/tutor/filtro.mjs";
import { leerConceptos } from "../conceptos.mjs";
import { conceptosUsados, convertir, lenguajeDe, LENGUAJES } from "./lenguajes.mjs";
import { armarRegla } from "./reglas.mjs";

const { CONCEPTOS } = leerConceptos();
const LARGOS = { title: [4, 45], description: [50, 420], explanation: [30, 260] };
const ESFUERZO = { "Fácil": [1, 9], "Media": [3, 15], "Difícil": [5, 22] }; // líneas + decisiones; ver los ejercicios actuales
const NO_NEUTRO = /(?<![\p{L}])(vos|tenés|podés|querés|sabés|hacés|debés|usá|escribí|devolvé|recorré|probá|fijate|acordate|acá|vosotros|habéis|podéis|debéis|tenéis|haced|escribid|usad|coged?|ordenador|fichero|arreglos?|retorna)(?![\p{L}])/iu;
const lineas = codigo => codigo.split("\n").filter(l => l.trim() && !/^[\s})\];]*$/.test(l)).length - 1;
const decisiones = codigo => (codigo.match(/\b(if|for|while|forEach|map|filter|reduce|sort|some|every|find)\b|\?(?!\.)|&&|\|\|/g) || []).length;
const esJSON = v => v === null || ["string", "boolean"].includes(typeof v) || Number.isFinite(v) || (typeof v === "object" && Object.values(v).every(esJSON));

// c: lo que devuelve convertir() (lenguajes.mjs). Puede corregir la dificultad y sumar conceptos.
export function revisarTexto(c) {
  const { ejercicio: e, reglas } = c, L = LENGUAJES[lenguajeDe(e)], fallos = [];
  for (const [campo, [min, max]] of Object.entries(LARGOS)) if (e[campo].length < min || e[campo].length > max) fallos.push(campo + " must have " + min + " to " + max + " characters, it has " + e[campo].length);
  if (e.hints.some(h => h.length < 15 || h.length > 200)) fallos.push("each hint must have 15 to 200 characters");
  if (!L.calculado && e.tests.length < 4) fallos.push("at least 5 tests are needed");
  if (!L.calculado && !e.tests.every(t => esJSON(t.args) && (e.lang === "ts" && !("expected" in t) || esJSON(t.expected)))) fallos.push("args and expected must be plain JSON values");
  if (e.fn && !e.description.includes(e.fn)) fallos.push("descripcion must name the function " + e.fn);
  const malo = [e.title, e.description, ...e.hints, e.explanation, ...c.errores.map(x => x.pregunta), ...e.tests.map(t => t.text || "")].join(" \n").match(NO_NEUTRO);
  if (malo) fallos.push("not neutral Spanish: \"" + malo[0] + "\"");
  const veto = e.solution.match(L.prohibido);
  if (veto) fallos.push("solucion cannot contain " + veto[0].trim());
  const largo = e.solution.split("\n").filter(l => l.trim()).length;
  if (e.lang) {
    if (largo > L.lineas) fallos.push("solucion is too long: at most " + L.lineas + " lines");
  } else {
    // Si salió más corto o más largo de lo pedido, se cambia la dificultad, no el ejercicio.
    const esfuerzo = lineas(e.solution) + decisiones(e.solution);
    const niveles = Object.keys(ESFUERZO), cabe = n => esfuerzo >= ESFUERZO[n][0] && esfuerzo <= ESFUERZO[n][1];
    if (!cabe(e.difficulty)) {
      const nivel = esfuerzo < ESFUERZO[e.difficulty][0] ? niveles.filter(cabe).at(-1) : niveles.find(cabe);
      if (nivel) e.difficulty = nivel;
      else fallos.push("solucion is too long: at most 14 lines inside the function");
    }
  }
  const { faltan, sobran } = conceptosUsados(e);
  if (faltan.length) fallos.push("the solution has to use what the exercise practices: " + faltan.map(c => CONCEPTOS[c]).join(", "));
  else if (sobran.length && e.conceptos.length + sobran.length > 3) fallos.push("it needs too many different things: " + sobran.map(c => CONCEPTOS[c]).join(", ") + ". Make it simpler");
  else if (sobran.length) e.conceptos = [...e.conceptos, ...sobran];
  for (const nombre of reglas) if (!armarRegla(nombre).menciona.test(e.description)) fallos.push("descripcion must state the rule " + nombre + " in words");
  if (reglas.length && !c.trampa) fallos.push("trampa is missing for the rule");
  const raro = JSON.stringify([e.solution, e.tests, e.description]).match(/[^\x20-\x7EáéíóúüñÁÉÍÓÚÜÑ¿¡°€«»“”…]/u);
  if (raro) fallos.push("this character is hard to type on a phone: " + raro[0]);
  // Los dos primeros tests son los ejemplos que se ven.
  if (!L.calculado && e.tests[0].args.every(a => a === null || a === "" || (typeof a === "object" && !Object.keys(a).length))) fallos.push("the first test must be a normal case, not an empty one: it is shown as the example");
  if (/[\w$]\(|\b(?:split|join|map|filter|reduce|slice|find|sort|includes|trim|replace)\b|\b(?:SELECT|WHERE|LIMIT|HAVING|GROUP BY|ORDER BY|DISTINCT|JOIN|COALESCE|CASE|UNION|INTERSECT|EXCEPT)\b/.test(e.hints[0])) fallos.push("hint 1 must be a guiding question or a general idea, without naming methods, functions or SQL keywords");
  const visto = [e.description, e.example, e.starter, e.html].join("\n");
  e.hints.slice(0, 2).forEach((h, i) => { if (revelaSolucion(h, e.solution, visto) || /```|;\s*$/.test(h)) fallos.push("hint " + (i + 1) + " reveals code of the solution"); });
  return fallos;
}

// Todo lo que le falta a la respuesta de la IA, de una vez, para que lo corrija en un solo pedido.
export function revisarRespuesta(crudo, plan) {
  if (!crudo || typeof crudo !== "object" || Array.isArray(crudo)) return ["the answer is not a JSON object"];
  const vacio = v => typeof v !== "string" || !v.trim(), fallos = [];
  for (const clave of LENGUAJES[plan.lenguaje].claves) {
    const v = crudo[clave];
    if (["titulo", "fn", "descripcion", "solucion", "explicacion", "pagina", "probar"].includes(clave) && vacio(v)) fallos.push("\"" + clave + "\" is missing");
    if (clave === "pistas" && (!Array.isArray(v) || v.length !== 3 || v.some(vacio))) fallos.push("\"pistas\" must be an array of exactly 3 strings" + (Array.isArray(v) ? ", it has " + v.length : ""));
    if (["tests", "casos", "pruebas", "tipos"].includes(clave) && !Array.isArray(v)) fallos.push("\"" + clave + "\" must be an array");
  }
  if (fallos.length) return fallos;
  try { return revisarTexto(convertir(crudo, plan)); } catch (e) { return [e.message]; }
}
