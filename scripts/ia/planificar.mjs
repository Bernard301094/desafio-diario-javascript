// Decide qué ejercicios hacen falta antes de gastar un solo pedido: los de los conceptos que
// menos tienen (conceptos.js), de los lenguajes que la fábrica sabe comprobar (lenguajes.mjs).
// Así «Hoy» tiene con qué repasar sin repetir.
import { leerApp } from "./catalogo.mjs";
import { leerConceptos } from "../conceptos.mjs";
import { lenguajeDe, LENGUAJES } from "./lenguajes.mjs";

const MARGEN_DIAS = 21;      // para que la web instalada y el APK reciban los ejercicios
const META = 5;              // ejercicios por concepto: con menos, hace falta otro
export const MAXIMO = 7;     // por lote: es lo que hay que leer para aprobarlo
const POR_LENGUAJE = 2;      // por lote, para que haya variedad
const CANDIDATOS = 2;        // por cada uno que hace falta: muchos no van a pasar los controles

// Conceptos que no se pueden comprobar solo con un resultado: siguen siendo a mano.
const A_MANO = new Set(`leer-codigo escribir-tests depurar simplificar css-ancho css-centrar css-crecer css-grid css-grid-auto css-fluido css-desborde css-transiciones css-foco
  ts-clases ts-contratos sql-transacciones sql-crear sql-reglas sql-disenar sql-desde-js ja-archivos ja-hilos`.split(/\s+/));
const AMBIENTES = ["una biblioteca", "el pronóstico del tiempo", "recetas de cocina", "un torneo deportivo", "una lista de canciones", "el transporte público", "una tienda", "mensajes de un chat", "un huerto", "un museo", "reservas de un cine", "una carrera", "un juego de mesa", "el consumo de energía"];

// Sirve de modelo si sus tests son de los que la fábrica sabe pedir.
const deModelo = e => !e.retirado && LENGUAJES[lenguajeDe(e)] && !e.async && !e.stdin && (e.lang === "sql" || e.lang === "java" || e.lang === "html" || e.lang === "css" || e.tests.every(t => t.args));

export function planificar(hoy, pedidos = 0, soloLenguaje = "") {
  if (soloLenguaje && !Object.hasOwn(LENGUAJES, soloLenguaje)) throw new Error("La fábrica no hace ejercicios de " + soloLenguaje + ". Sabe hacer: " + Object.keys(LENGUAJES).join(", "));
  const { ejercicios, sumarDias } = leerApp(), { CONCEPTOS, CONCEPTOS_DE, todos } = leerConceptos();
  let since = sumarDias(hoy, MARGEN_DIAS);
  while (new Date(since + "T12:00:00Z").getUTCDay() !== 1) since = sumarDias(since, 1);

  const cuenta = Object.fromEntries(Object.keys(CONCEPTOS).map(c => [c, 0]));
  for (const { de } of todos) for (const c of de) cuenta[c]++;
  // Los modelos de cada concepto: primero los que lo tienen como concepto principal.
  const conceptosDe = e => e.conceptos || CONCEPTOS_DE[e.id], versiones = {};
  for (const e of todos) if (e.original) versiones[e.original] = (versiones[e.original] || 0) + 1;
  const modelos = {};
  for (const e of ejercicios.filter(deModelo)) {
    const suyos = conceptosDe(e);
    if (e.origen !== "ia" && !suyos.some(c => A_MANO.has(c))) for (const c of suyos) (modelos[c] ??= []).push(e);
  }
  for (const c in modelos) modelos[c].sort((a, b) => (conceptosDe(b)[0] === c) - (conceptosDe(a)[0] === c) || (versiones[a.id] || 0) - (versiones[b.id] || 0));
  const orden = Object.keys(CONCEPTOS).filter(c => modelos[c] && (!soloLenguaje || modelos[c].some(e => lenguajeDe(e) === soloLenguaje)));
  const escasos = orden.filter(c => cuenta[c] < META);
  const cupo = Math.min(MAXIMO, pedidos || escasos.length);

  const semana = Math.floor(Date.parse(since) / (7 * 86400000)), usados = {}, candidatos = [];
  const lugar = c => (orden.indexOf(c) + semana * 7) % orden.length; // a igual cantidad, cada semana empieza en otro
  for (let i = 0; i < cupo; i++) {
    const sirven = c => modelos[c].filter(e => soloLenguaje ? lenguajeDe(e) === soloLenguaje : (usados[lenguajeDe(e)] || 0) < POR_LENGUAJE);
    const [concepto] = orden.filter(c => sirven(c).length).sort((a, b) => cuenta[a] - cuenta[b]
      || (usados[lenguajeDe(sirven(a)[0])] || 0) - (usados[lenguajeDe(sirven(b)[0])] || 0) || lugar(a) - lugar(b));
    if (!concepto) break;
    const posibles = sirven(concepto), lang = lenguajeDe(posibles[0]);
    usados[lang] = (usados[lang] || 0) + 1;
    for (const c of conceptosDe(posibles[0])) cuenta[c]++;
    for (let n = 0; n < CANDIDATOS; n++) {
      const e = posibles[(n % 2) && posibles[1] && lenguajeDe(posibles[1]) === lang ? 1 : 0], conceptos = conceptosDe(e);
      candidatos.push({
        puesto: i, lenguaje: lang, concepto, dificultad: e.difficulty, tema: e.topic, conceptos, practica: conceptos.map(c => CONCEPTOS[c]).join(", "),
        modelo: e.id, ...(e.base && { base: e.base }), ambiente: AMBIENTES[(semana * 5 + candidatos.length) % AMBIENTES.length]
      });
    }
  }
  return { hoy, since, escasos: escasos.length, necesarios: new Set(candidatos.map(c => c.puesto)).size, candidatos };
}
