// Decide cuántos ejercicios hacen falta, de qué dificultad y sobre qué, antes de
// gastar un solo pedido. Repartir los temas evita diez versiones de lo mismo.
import { leerApp } from "./catalogo.mjs";

const MARGEN_DIAS = 21;     // para que la web instalada y el APK reciban los ejercicios
const RESERVA_SEMANAS = 5;  // de estrenos, contando desde que entra el lote
const POR_SEMANA = { "Fácil": 2, "Media": 3, "Difícil": 2 };
export const MAXIMO = 7;    // por lote: es lo que hay que leer para aprobarlo

// Temas que se prueban bien con argumentos y resultado, y qué practicar en cada uno.
const TEMAS = [
  ["Arrays y bucles", { "Fácil": ["contar los elementos que cumplen una condición", "sumar o promediar una parte de la lista", "encontrar el primer elemento que cumple algo"], "Media": ["comparar cada elemento con el anterior", "la racha consecutiva más larga", "sumas acumuladas"] }],
  ["Strings", { "Fácil": ["dar formato a un texto", "contar o reemplazar caracteres", "comparar el principio o el final de textos"], "Media": ["comprimir o expandir caracteres repetidos", "validar un formato sencillo carácter por carácter", "reordenar palabras"], "Difícil": ["buscar el tramo más largo que cumple una condición", "interpretar un texto con una notación simple"] }],
  ["Arrays y métodos", { "Fácil": ["transformar una lista con map", "filtrar y transformar", "comprobar con some o every"], "Media": ["encadenar filter, map y reduce sobre objetos", "ordenar por dos criterios"] }],
  ["Objetos", { "Fácil": ["leer propiedades con valores por defecto", "contar claves que cumplen algo"], "Media": ["combinar dos objetos con una regla", "comparar qué cambió entre dos objetos", "transformar claves o valores"] }],
  ["Condicionales", { "Fácil": ["clasificar un valor en rangos", "decidir con dos o tres condiciones combinadas"] }],
  ["Objetos y arrays", { "Media": ["agrupar una lista por una propiedad", "cruzar dos listas por un identificador", "resumir una lista de registros"], "Difícil": ["armar una estructura anidada a partir de una lista plana", "aplicar una lista de operaciones a un estado inicial"] }],
  ["Arrays anidados", { "Media": ["recorrer una matriz por filas y columnas", "sumar diagonales o bordes"], "Difícil": ["recorrer una matriz en un orden especial", "contar vecinos en una cuadrícula"] }],
  ["Recursión", { "Media": ["recorrer una estructura anidada", "repetir una reducción hasta un caso base"], "Difícil": ["generar combinaciones", "buscar un camino en un objeto anidado"] }],
  ["Matemática", { "Fácil": ["trabajar con divisores o múltiplos", "redondear y repartir cantidades"], "Media": ["convertir entre unidades o bases", "descomponer un número"] }],
  ["Algoritmos", { "Difícil": ["dos punteros", "ventana deslizante", "intervalos que se superponen", "una pila para emparejar elementos", "búsqueda binaria de un límite", "programación dinámica sencilla"] }],
  ["Set", { "Fácil": ["detectar repetidos", "elementos en común"], "Media": ["comparar varias colecciones"] }],
  ["Map", { "Media": ["contar frecuencias y elegir la mayor", "recordar la última posición de cada elemento"], "Difícil": ["resolver en una pasada recordando lo visto"] }],
  ["Expresiones regulares", { "Media": ["extraer partes de un texto", "validar un formato conocido"] }]
];
const AMBIENTES = ["una biblioteca", "el pronóstico del tiempo", "recetas de cocina", "un torneo deportivo", "una lista de canciones", "el transporte público", "una tienda", "mensajes de un chat", "un huerto", "un museo", "reservas de un cine", "una carrera", "un juego de mesa", "el consumo de energía"];

const sumar = o => Object.values(o).reduce((a, b) => a + b, 0);

export function planificar(hoy, pedidos = 0) {
  const { ejercicios, ejercicioDel, sumarDias } = leerApp();
  let since = sumarDias(hoy, MARGEN_DIAS);
  while (new Date(since + "T12:00:00Z").getUTCDay() !== 1) since = sumarDias(since, 1);

  // Lo que quedará sin estrenar cuando entre el lote.
  const vistos = new Set();
  for (let dia = "2026-11-26"; dia < since; dia = sumarDias(dia, 1)) vistos.add(ejercicioDel(dia));
  const diarios = ejercicios.filter(e => !e.lang && !e.varianteDe && !e.retirado);
  const faltan = {}, reserva = {};
  for (const [nivel, porSemana] of Object.entries(POR_SEMANA)) {
    reserva[nivel] = diarios.filter(e => e.difficulty === nivel && !vistos.has(e.id)).length;
    faltan[nivel] = Math.max(0, porSemana * RESERVA_SEMANAS - reserva[nivel]);
  }
  // Primero lo que se acaba antes. Con una cantidad pedida a mano, hasta completarla.
  const cupo = Math.min(MAXIMO, pedidos || sumar(faltan));
  const necesarios = { "Fácil": 0, "Media": 0, "Difícil": 0 };
  while (sumar(necesarios) < cupo) {
    const semanas = nivel => (reserva[nivel] + necesarios[nivel]) / POR_SEMANA[nivel];
    const nivel = Object.keys(POR_SEMANA).filter(n => pedidos || necesarios[n] < faltan[n]).sort((a, b) => semanas(a) - semanas(b))[0];
    necesarios[nivel]++;
  }

  // El doble de candidatos: muchos no van a pasar los controles.
  const semana = Math.floor(Date.parse(since) / (7 * 86400000));
  const cuantos = (tema, nivel) => ejercicios.filter(e => !e.lang && e.topic === tema && e.difficulty === nivel).length;
  const usados = new Map();
  const candidatos = [];
  for (const [nivel, n] of Object.entries(necesarios)) {
    const temas = TEMAS.filter(([, ideas]) => ideas[nivel]);
    for (let i = 0; i < n * 2; i++) {
      const peso = ([tema]) => cuantos(tema, nivel) + 3 * (usados.get(tema) || 0);
      const orden = temas.map((t, j) => [t, (j + semana) % temas.length]).sort((a, b) => peso(a[0]) - peso(b[0]) || a[1] - b[1]);
      const [tema, ideas] = orden[0][0];
      const vez = usados.get(tema) || 0;
      usados.set(tema, vez + 1);
      candidatos.push({ dificultad: nivel, tema, practica: ideas[nivel][(semana + vez) % ideas[nivel].length], ambiente: AMBIENTES[(semana * 5 + candidatos.length) % AMBIENTES.length] });
    }
  }
  return { hoy, since, reserva, necesarios, candidatos };
}
