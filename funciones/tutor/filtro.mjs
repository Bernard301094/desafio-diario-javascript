/* Revisa lo que contestó el modelo antes de mostrarlo. Pedirle que no revele la
   solución no alcanza: aquí se compara la respuesta con la solución real. */

const MAX_PALABRAS = 95;     // se piden 60; hasta aquí se tolera
const MAX_CODIGO_LARGO = 40; // caracteres de código citado
const TOKENS_IGUALES = 6;
const MAX_LINEAS_EJEMPLO = 9, MAX_EJEMPLO = 420;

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
// Lo mismo, en los lenguajes que no se parecen a JavaScript.
const SENTENCIAS = {
  html: /<([a-z][\w-]*)\b[^>]*>(?!\s+[yo]\s+<)[^<]+<\/\1>|<[a-z][\w-]*\s+[\w-]+=[^>]*>/gi,
  css: /[\w-]+\s*:\s*[^;:\n]+;|[.#]?[\w-]+\s*\{[^}]*\}/g,
  sql: /\bselect\b[^?¿]{4,}?\bfrom\b\s+\w+|\b(?:where|having|on|set)\b\s+[\w.]+\s*(?:[<>=!]+|like|in|is)\s*\S+|\binsert\s+into\s+\w+\s*\(|\bcreate\s+(?:table|view)\s+\w+\s*\(?/gi,
  git: /\bgit\s+[a-z-]+\s+(?:-|[\w./"'-]*[./"'~^-])\S*/g
};
SENTENCIAS.jsx = SENTENCIAS.tsx = SENTENCIAS.html;
// Código nuevo: el que no estaba en el enunciado ni en lo que escribió la persona.
function traeCodigo(texto, conocido, lang) {
  const visto = juntar(conocido);
  const citas = [...texto.matchAll(/`([^`]+)`/g)].map(m => m[1]);
  if (citas.some(c => c.length > MAX_CODIGO_LARGO && !visto.includes(juntar(c)))) return true;
  const sentencias = texto.match(/(?:\b(?:const|let|var)\s+[\w${[]+\s*=[^,.;]*|\bfunction\b\s*\w*\s*\(|\w*\)?\s*=>\s*\S+|\breturn\s+[\w$[({!-][^\s,.;`]*[([.+*/%-][^\s`]*|\b(?:for|while|if)\s*\([^)]*\)|\b[\w$.\]]+\s*(?:[-+*/%]|\*\*)?=(?![=>])\s*[\w$["'({-]+)/g) || [];
  if (SENTENCIAS[lang]) sentencias.push(...(texto.match(SENTENCIAS[lang]) || []));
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
  return { ayuda: { acierto, mejora, codigo }, rechazo: null };
}

// El ejemplo parecido lleva código, pero de otro problema: ni una línea de la solución, ni
// el nombre de la función que se pide.
function revisarEjemplo(ejemplo, ejercicio, conocido) {
  if (typeof ejemplo !== "string") return null;
  const codigo = ejemplo.replace(/^```\w*\n?|\n?```$/g, "").replace(/\s+$/, "").replace(/^\n+/, "");
  if (!codigo.trim() || codigo.length > MAX_EJEMPLO || codigo.split("\n").length > MAX_LINEAS_EJEMPLO) return null;
  if (ejercicio.fn && new RegExp("(?<![\\w$])" + ejercicio.fn + "(?![\\w$])").test(codigo)) return null;
  const { solution } = ejercicio, base = [ejercicio.description, ejercicio.example, ejercicio.starter].join("\n");
  if (copiaLinea(codigo, solution, base) || repite(codigo, solution, conocido, TOKENS_IGUALES + 2, l => l)) return null;
  return codigo;
}

export function revisar(respuesta, ejercicio, pedido) {
  let r;
  try { r = leerJSON(respuesta); } catch { return mal("json"); }
  if (!r || typeof r.observacion !== "string" || typeof r.pregunta !== "string") return mal("formato");
  const observacion = r.observacion.trim(), pregunta = pedido.nivel > 1 ? r.pregunta.trim() : "";
  if (!observacion || (pedido.nivel > 1 && !pregunta)) return mal("formato");
  const concepto = typeof r.concepto === "string" && r.concepto.trim().length <= 60 ? r.concepto.trim() : "";
  const lineas = pedido.codigo.split("\n").length;
  const linea = Number.isInteger(r.linea) && r.linea >= 1 && r.linea <= lineas ? r.linea : null;

  const texto = [observacion, pregunta, concepto].join("\n");
  if (texto.split(/\s+/).length > MAX_PALABRAS || texto.length > 700) return mal("largo");
  if (/```/.test(texto)) return mal("codigo");
  const conocido = [ejercicio.description, ejercicio.example, ejercicio.starter, pedido.codigo, ...ejercicio.hints.slice(0, pedido.pistas), pedido.test ? Object.values(pedido.test).join("\n") : "", pedido.duda].join("\n");
  if (traeCodigo(texto, conocido, ejercicio.lang)) return mal("codigo");
  if (copiaLinea(texto, ejercicio.solution, conocido)) return mal("solucion");
  if (repite(texto, ejercicio.solution, conocido, TOKENS_IGUALES, l => l)) return mal("solucion");
  if (repite(texto, ejercicio.solution, conocido, TOKENS_IGUALES + 2, forma)) return mal("solucion");
  // Sin el ejemplo, la ayuda sigue sirviendo: se quita solo eso.
  const ejemplo = pedido.nivel >= 3 ? revisarEjemplo(r.ejemplo, ejercicio, conocido) : null;
  const ejemploTexto = ejemplo && typeof r.ejemplo_texto === "string" && !traeCodigo(r.ejemplo_texto, ejemplo, ejercicio.lang) ? r.ejemplo_texto.trim().slice(0, 200) : "";
  return { ayuda: { observacion, pregunta, linea, concepto: concepto || null, ejemplo, ejemploTexto: ejemploTexto || null }, rechazo: null };
}

const leerObjeto = respuesta => {
  const limpio = String(respuesta || "").replace(/<think>[\s\S]*?(?:<\/think>|$)/g, "").trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  const desde = limpio.indexOf("{"), hasta = limpio.lastIndexOf("}");
  if (desde < 0 || hasta <= desde) throw new Error("no-json");
  return JSON.parse(limpio.slice(desde, hasta + 1));
};
const limpiarBloques = s => String(s || "").replace(/```[\w-]*\n?([\s\S]*?)```/g, "$1").trim();

// Evita falsos positivos en etiquetas HTML cortas (como <li>Pera</li>), pero bloquea spoilers reales.
function revelaBloqueSolucion(texto, solucion, conocido) {
  if (!solucion) return false;
  const visto = juntar(conocido), dicho = juntar(texto);
  const simpleTag = /^<[a-z][\w-]*>[^<]{0,30}<\/[a-z][\w-]*>$/i;
  const lineas = solucion.split("\n")
    .map(l => juntar(l).replace(/[;{}]+$/, ""))
    .filter(l => l.length >= 16 && !visto.includes(l) && !simpleTag.test(l));
  if (lineas.some(l => l.length >= 28 && dicho.includes(l))) return true;
  return lineas.filter(l => dicho.includes(l)).length >= 2;
}

export function revisarExplicacionEnunciado(respuesta, ejercicio) {
  let r;
  try { r = leerObjeto(respuesta); } catch { return mal("json"); }
  if (!r || typeof r !== "object") return mal("formato");
  const resumenRaw = r.resumen || r.summary || r.objetivo || "";
  const resumen = typeof resumenRaw === "string" ? limpiarBloques(resumenRaw).slice(0, 500) : "";
  const pasosRaw = Array.isArray(r.pasos) ? r.pasos : typeof r.pasos === "string" ? r.pasos.split(/\n+/).map(s => s.replace(/^[-*•\d.)\s]+/, "")) : [];
  const pasos = pasosRaw.filter(p => typeof p === "string" && p.trim()).map(p => limpiarBloques(p).slice(0, 260)).slice(0, 5);
  const ejemplo = typeof r.ejemplo === "string" ? limpiarBloques(r.ejemplo).slice(0, 420) : "";
  const cuidado = typeof (r.cuidado || r.nota) === "string" ? limpiarBloques(r.cuidado || r.nota).slice(0, 280) : "";
  if (!resumen) return mal("formato");
  const texto = [resumen, ...pasos, ejemplo, cuidado].join("\n");
  const conocido = [ejercicio.description || "", ejercicio.example || "", ejercicio.starter || ""].join("\n");
  if (revelaBloqueSolucion(texto, ejercicio.solution, conocido)) return mal("solucion");
  return { ayuda: { resumen, pasos, ejemplo, cuidado }, rechazo: null };
}

export function revisarExplicacionSolucion(respuesta) {
  let r;
  try { r = leerObjeto(respuesta); } catch { return mal("json"); }
  if (!r || typeof r !== "object") return mal("formato");
  const porque = typeof (r.porque || r.explicacion) === "string" ? limpiarBloques(r.porque || r.explicacion).slice(0, 750) : "";
  const clave = typeof (r.clave || r.idea_clave || r.concepto) === "string" ? limpiarBloques(r.clave || r.idea_clave || r.concepto).slice(0, 420) : "";
  const enLaPractica = typeof (r.enLaPractica || r.en_la_practica || r.practica) === "string" ? limpiarBloques(r.enLaPractica || r.en_la_practica || r.practica).slice(0, 420) : "";
  const errores = typeof (r.errores || r.error_comun) === "string" ? limpiarBloques(r.errores || r.error_comun).slice(0, 420) : "";
  if (!porque) return mal("formato");
  return { ayuda: { porque, clave: clave || porque.split(/(?<=[.!?])\s+/)[0], enLaPractica, errores }, rechazo: null };
}

export function revisarExplicacionLeccion(respuesta) {
  let r;
  try { r = leerObjeto(respuesta); } catch { return mal("json"); }
  if (!r || typeof r !== "object") return mal("formato");
  const analogia = typeof (r.analogia || r.explicacion || r.resumen) === "string" ? limpiarBloques(r.analogia || r.explicacion || r.resumen).slice(0, 750) : "";
  const rawSteps = r.lineaPorLinea || r.linea_por_linea || r.pasos;
  const list = Array.isArray(rawSteps) ? rawSteps : typeof rawSteps === "string" ? rawSteps.split(/\n+/).map(s => s.replace(/^[-*•\d.)\s]+/, "")) : [];
  const lineaPorLinea = list.filter(s => typeof s === "string" && s.trim()).map(s => limpiarBloques(s).slice(0, 280)).slice(0, 5);
  const practica = typeof (r.practica || r.enLaPractica || r.cuidado) === "string" ? limpiarBloques(r.practica || r.enLaPractica || r.cuidado).slice(0, 450) : "";
  if (!analogia) return mal("formato");
  return { ayuda: { analogia, lineaPorLinea, practica }, rechazo: null };
}

const stripFence = s => String(s || "").replace(/^```[\w-]*\n?|\n?```$/g, "").trim();
export function revisarCreacion(respuesta, { lenguaje, dificultad }) {
  let r;
  try { r = leerObjeto(respuesta); } catch { return mal("json"); }
  if (!r || typeof r !== "object") return mal("formato");
  const title = typeof (r.title || r.titulo) === "string" ? (r.title || r.titulo).trim().slice(0, 90) : "";
  const topicRaw = r.topic || r.tema;
  const topic = typeof topicRaw === "string" && topicRaw.trim() ? topicRaw.trim().slice(0, 40) : "Práctica IA";
  const description = typeof (r.description || r.enunciado) === "string" ? (r.description || r.enunciado).trim().slice(0, 1200) : "";
  const starter = stripFence(r.starter || r.codigo_inicial);
  const solution = stripFence(r.solution || r.solucion);
  const explanation = typeof (r.explanation || r.explicacion) === "string" ? (r.explanation || r.explicacion).trim().slice(0, 900) : "";
  const exampleRaw = r.example ?? r.ejemplo;
  const example = typeof exampleRaw === "string" ? stripFence(exampleRaw).slice(0, 600) : "";
  const hintsRaw = Array.isArray(r.hints) ? r.hints : Array.isArray(r.pistas) ? r.pistas : [];
  const hints = hintsRaw.filter(h => typeof h === "string" && h.trim()).map(h => h.trim().slice(0, 260)).slice(0, 3);
  const testsRaw = Array.isArray(r.tests) ? r.tests : Array.isArray(r.pruebas) ? r.pruebas : [];
  const tests = testsRaw.filter(t => t && typeof t === "object" && Object.hasOwn(t, "expected")).slice(0, 6);
  const inferredFn = (/function\s+([\w$]+)\s*\(/.exec(starter) || /const\s+([\w$]+)\s*=/.exec(starter) || (lenguaje === "python" ? /def\s+([a-zA-Z_]\w*)\s*\(/.exec(starter) : null) || [])[1] || "";
  const fn = lenguaje === "jsx" ? (r.fn || "App") : (typeof r.fn === "string" && r.fn.trim() ? r.fn.trim() : inferredFn);
  if (!title || !description || !starter || !solution || !explanation || hints.length < 2 || tests.length < 1) return mal("formato");
  if ((lenguaje === "js" || lenguaje === "ts" || lenguaje === "node") && !fn) return mal("formato");
  if (lenguaje === "sql" && !tests.every(t => Array.isArray(t.expected))) return mal("formato");
  const ejercicio = {
    title, topic, difficulty: dificultad,
    ...(lenguaje !== "js" ? { lang: lenguaje } : {}),
    fn,
    ...(lenguaje === "sql" ? { base: r.base === "deposito" ? "deposito" : "tienda", ordered: !!r.ordered } : {}),
    ...(lenguaje === "bash" ? { base: r.base === "vacio" ? "vacio" : "proyecto" } : {}),
    ...(lenguaje === "css" && typeof r.html === "string" ? { html: stripFence(r.html) } : {}),
    ...(lenguaje === "jsx" ? { preview: typeof r.preview === "string" && r.preview.trim() ? r.preview.trim() : "<App />" } : {}),
    ...(lenguaje === "java" && typeof r.try === "string" ? { try: stripFence(r.try) } : {}),
    description, example, starter, hints, explanation, solution, tests, origen: "ia-app"
  };
  return { ayuda: { ejercicio }, rechazo: null };
}
