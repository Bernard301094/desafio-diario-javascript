/* Revisa lo que contestó el modelo antes de mostrarlo. Pedirle que no revele la
   solución no alcanza: aquí se compara la respuesta con la solución real. */

const MAX_PALABRAS = 80;     // se piden 50; hasta aquí se tolera
const MAX_CODIGO_LARGO = 40; // caracteres de código citado
const TOKENS_IGUALES = 6;

const tokens = texto => texto.match(/[\p{L}_$][\p{L}\p{N}_$]*|\d+(?:\.\d+)?|=>|[=!]==?|[<>]=|&&|\|\||\+\+|--|\*\*|\.{3}|[-+*/%]=|\S/gu) || [];
const esPalabra = t => /^[\p{L}_$]/u.test(t);
const esSigno = t => !esPalabra(t) && !/^[.,;:"'¿?¡!«»\d]$/.test(t) && !/^\d/.test(t); // de código, no de una frase
const PROPIAS = new Set("const let var function return for while if else of in new typeof class extends await async break continue null undefined true false".split(" "));
// Sin nombres propios, para reconocer la solución aunque cambie las variables.
const forma = lista => lista.map(t => (esPalabra(t) && !PROPIAS.has(t) ? "x" : t));

function tramos(lista, largo) {
  const encontrados = new Set();
  for (let i = 0; i + largo <= lista.length; i++) {
    const tramo = lista.slice(i, i + largo);
    if (tramo.filter(esSigno).length >= 2) encontrados.add(tramo.join(" "));
  }
  return encontrados;
}
function repite(texto, prohibido, permitido, largo, preparar) {
  const malos = tramos(preparar(tokens(prohibido)), largo);
  const buenos = tramos(preparar(tokens(permitido)), largo);
  return [...tramos(preparar(tokens(texto)), largo)].some(t => malos.has(t) && !buenos.has(t));
}

const juntar = texto => texto.replace(/\s+/g, "");
// Código nuevo: el que no estaba en el enunciado ni en lo que escribió la persona.
function traeCodigo(texto, conocido) {
  const visto = juntar(conocido);
  const citas = [...texto.matchAll(/`([^`]+)`/g)].map(m => m[1]);
  if (citas.some(c => c.length > MAX_CODIGO_LARGO && !visto.includes(juntar(c)))) return true;
  const sentencias = texto.match(/(?:\b(?:const|let|var)\s+[\w${[]+\s*=[^,.;]*|\bfunction\b\s*\w*\s*\(|\w*\)?\s*=>\s*\S+|\breturn\s+[\w$[({!-][^\s,.;`]*[([.+*/%-][^\s`]*|\b(?:for|while|if)\s*\([^)]*\)|\b[\w$.\]]+\s*(?:[-+*/%]|\*\*)?=(?![=>])\s*[\w$["'({-]+)/g) || [];
  return sentencias.some(s => !visto.includes(juntar(s)));
}

// Una línea entera de la solución. "return resultado" no revela nada.
function copiaLinea(texto, solucion, conocido) {
  const visto = juntar(conocido), dicho = juntar(texto);
  return solucion.split("\n").map(l => juntar(l).replace(/[;{}]+$/, ""))
    .some(l => l.length >= 8 && !/^return\w+$/.test(l) && !visto.includes(l) && dicho.includes(l));
}

// Para las pistas de los ejercicios nuevos (scripts/ia/comprobar.mjs).
export const revelaSolucion = (texto, solucion, conocido) => copiaLinea(texto, solucion, conocido) || repite(texto, solucion, conocido, 8, l => l);

const mal = rechazo => ({ rechazo });
const leerJSON = respuesta => JSON.parse(respuesta.replace(/<think>[\s\S]*?<\/think>/g, "").trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));

// La revisión de un ejercicio ya resuelto: aquí no hay nada que ocultar. El
// código propuesto lo ejecuta la app antes de mostrarlo.
export function revisarMejora(respuesta, ejercicio) {
  let r;
  try { r = leerJSON(respuesta); } catch { return mal("json"); }
  if (!r || typeof r.acierto !== "string" || typeof r.mejora !== "string") return mal("formato");
  const acierto = r.acierto.trim(), mejora = r.mejora.trim();
  if (!acierto || !mejora) return mal("formato");
  if ((acierto + mejora).length > 900) return mal("largo");
  const codigo = !ejercicio.lang && typeof r.codigo === "string" && r.codigo.length <= 2000 && r.codigo.includes(ejercicio.fn) ? r.codigo.replace(/^```\w*\n|\n?```$/g, "").trim() : null;
  const complejidad = typeof r.complejidad === "string" && /^O\(.{1,20}\)$/.test(r.complejidad.trim()) ? r.complejidad.trim() : null;
  return { ayuda: { acierto, mejora, codigo, complejidad }, rechazo: null };
}

export function revisar(respuesta, ejercicio, pedido) {
  let r;
  try { r = leerJSON(respuesta); } catch { return mal("json"); }
  if (!r || typeof r.observacion !== "string" || typeof r.pregunta !== "string") return mal("formato");
  const observacion = r.observacion.trim(), pregunta = r.pregunta.trim();
  if (!observacion || !pregunta) return mal("formato");
  const concepto = pedido.nivel >= 3 && typeof r.concepto === "string" && r.concepto.trim().length <= 60 ? r.concepto.trim() : "";
  const lineas = pedido.codigo.split("\n").length;
  const linea = pedido.nivel >= 2 && Number.isInteger(r.linea) && r.linea >= 1 && r.linea <= lineas ? r.linea : null;

  const texto = [observacion, pregunta, concepto].join("\n");
  if (texto.split(/\s+/).length > MAX_PALABRAS || texto.length > 700) return mal("largo");
  if (/```/.test(texto)) return mal("codigo");
  const conocido = [ejercicio.description, ejercicio.example, ejercicio.starter, pedido.codigo, ...ejercicio.hints.slice(0, pedido.pistas), pedido.test ? Object.values(pedido.test).join("\n") : ""].join("\n");
  if (traeCodigo(texto, conocido)) return mal("codigo");
  if (copiaLinea(texto, ejercicio.solution, conocido)) return mal("solucion");
  if (repite(texto, ejercicio.solution, conocido, TOKENS_IGUALES, l => l)) return mal("solucion");
  if (repite(texto, ejercicio.solution, conocido, TOKENS_IGUALES + 2, forma)) return mal("solucion");
  return { ayuda: { observacion, pregunta, linea, concepto: concepto || null }, rechazo: null };
}
