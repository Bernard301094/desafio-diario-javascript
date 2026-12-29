"use strict";
/* Variantes para el repaso: el mismo concepto con otro enunciado, para comprobar
   que se entendió y no que se recuerda la solución. Salen en el repaso de los 7
   días en lugar del original (ver repaso.js), y el progreso se anota en él.
   variante(original, id, título, enunciado, solución, pistas, explicación, tests).
   Tema y dificultad son los del original; el código inicial sale de la solución
   y el ejemplo, de los dos primeros tests, salvo que extra indique otro. */

const VARIANTES = {};
{
  const literal = v => {
    if (Array.isArray(v)) return "[" + v.map(literal).join(", ") + "]";
    if (v && typeof v === "object") return Object.keys(v).length ? "{ " + Object.entries(v).map(([k, x]) => (/^[a-z_$][\w$]*$/i.test(k) ? k : JSON.stringify(k)) + ": " + literal(x)).join(", ") + " }" : "{}";
    return JSON.stringify(v);
  };
  const variante = (original, id, title, description, solution, hints, explanation, tests, extra = {}) => {
    const { topic, difficulty } = EXERCISES.find(e => e.id === original);
    const [, header, fn] = solution.match(/^((?:async )?function (\w+)\([^\n]*\)) \{/);
    const lines = extra.example ? [] : tests.slice(0, 2).map(t => [fn + "(" + t.args.map(literal).join(", ") + ")", literal(t.expected)]);
    const width = Math.max(0, ...lines.map(l => l[0].length));
    VARIANTES[original] = {
      id: original, variante: id, title, topic, difficulty, fn, description, hints, explanation, solution, tests,
      example: lines.map(([call, value]) => call.padEnd(width) + " // " + value).join("\n"),
      starter: header + " {\n  // Tu código aquí\n}\n", ...extra
    };
  };
  const t = (expected, ...args) => ({ args, expected });
  const run = (expected, code) => ({ run: code, expected });

  // ===== Fáciles =====
  variante("suma-pares", "contar-largas", "Canciones largas",
    "Escribe cancionesLargas(segundos) que reciba las duraciones de una lista de canciones y devuelva cuántas pasan de 240 segundos. Si no hay ninguna, devuelve 0.",
    "function cancionesLargas(segundos) {\n  let total = 0;\n  for (const s of segundos) {\n    if (s > 240) total++;\n  }\n  return total;\n}",
    ["Recorre la lista con un acumulador, igual que al sumar.", "Esta vez no interesa el valor de cada elemento, sino si cumple la condición.", "Empieza en 0, avanza de uno en uno solo cuando la duración pasa el límite y devuelve la cuenta al final."],
    "Es el mismo recorrido que al sumar, pero aquí no importa cuánto dura cada canción, sino si pasa el límite. Por eso se suma 1 y no el valor.",
    [t(2, [200, 300, 250]), t(0, [240]), t(0, []), t(1, [241, 100]), t(3, [500, 600, 700])]);
  variante("contar-vocales", "contar-mayusculas", "Contar mayúsculas",
    "Escribe contarMayusculas(texto) que devuelva cuántas letras mayúsculas tiene el texto. Los números, los espacios y los signos no cuentan.",
    "function contarMayusculas(texto) {\n  let total = 0;\n  for (const c of texto) {\n    if (c !== c.toLowerCase()) total++;\n  }\n  return total;\n}",
    ["Recorre el texto carácter por carácter con un contador.", "¿Qué cambia en una letra mayúscula al pasarla a minúscula? ¿Y en un número?", "Una mayúscula es distinta de su versión en minúscula; un signo o un número quedan igual."],
    "Comparar cada carácter con su minúscula funciona con cualquier letra, también con tilde, y descarta números y signos.",
    [t(2, "Hola Mundo"), t(0, "abc 123"), t(0, ""), t(3, "ÁRbOl"), t(1, "¡Ya!")]);
  variante("es-palindromo", "lista-simetrica", "Lista simétrica",
    "Escribe esSimetrica(items) que devuelva true si la lista se lee igual de adelante hacia atrás que al revés. Una lista vacía es simétrica.",
    "function esSimetrica(items) {\n  for (let i = 0; i < items.length / 2; i++) {\n    if (items[i] !== items[items.length - 1 - i]) return false;\n  }\n  return true;\n}",
    ["Compara el primero con el último, el segundo con el penúltimo, y así.", "Dos arrays distintos nunca son iguales con ===, aunque tengan lo mismo: compara sus elementos.", "La pareja de la posición i está en items.length - 1 - i. Basta con llegar a la mitad."],
    "Se comparan parejas desde las puntas hacia el centro y se corta en la primera diferencia.",
    [t(true, [1, 2, 1]), t(false, [1, 2]), t(true, []), t(false, ["a", "b", "b", "c"]), t(true, ["a", "b", "b", "a"]), t(false, [1, "1"])]);
  variante("numero-mayor", "palabra-larga", "La palabra más larga",
    "Escribe palabraMasLarga(palabras) que devuelva la palabra con más letras. Si hay empate, la que aparece primero. Puedes asumir que hay al menos una.",
    "function palabraMasLarga(palabras) {\n  let mejor = palabras[0];\n  for (const p of palabras) {\n    if (p.length > mejor.length) mejor = p;\n  }\n  return mejor;\n}",
    ["Guarda la mejor candidata hasta el momento, empezando por la primera.", "¿Qué propiedad de cada palabra tienes que comparar?", "Solo se cambia la candidata cuando la nueva es estrictamente más larga: así gana la primera en un empate."],
    "Es buscar el mayor, pero comparando largos. El signo decide los empates: con > la segunda tiene que ser más larga para ganar, así que se queda la primera; con >= ganaría la última.",
    [t("luna", ["sol", "luna", "mar"]), t("casa", ["casa", "mesa"]), t("a", ["a"]), t("invierno", ["otoño", "verano", "invierno"]), t("", [""])]);
  variante("contar-palabras", "iniciales", "Iniciales de un nombre",
    "Escribe iniciales(nombre) que devuelva la primera letra de cada palabra, en mayúscula y sin separarlas. Puede haber espacios de más. Con un texto vacío devuelve \"\".",
    "function iniciales(nombre) {\n  return nombre.split(\" \").filter(p => p !== \"\").map(p => p[0].toUpperCase()).join(\"\");\n}",
    ["Primero separa el nombre en palabras.", "Los espacios de más dejan trozos vacíos: descártalos antes de buscar la primera letra.", "Separar, quitar los vacíos, quedarse con la primera letra en mayúscula y unir."],
    "Al cortar por espacios quedan textos vacíos entre los repetidos; filtrarlos evita leer la primera letra de algo que no la tiene.",
    [t("AMR", "ana maría ruiz"), t("LP", "  Leo   Paz "), t("", ""), t("B", "bia"), t("", "   ")]);
  variante("sin-duplicados", "asistentes-nuevos", "Asistentes nuevos",
    "Escribe asistentesNuevos(ayer, hoy) que devuelva los nombres de hoy que no estuvieron ayer, sin repetir y en el orden en que aparecen hoy.",
    "function asistentesNuevos(ayer, hoy) {\n  const vistos = new Set(ayer);\n  const nuevos = [];\n  for (const nombre of hoy) {\n    if (!vistos.has(nombre)) {\n      vistos.add(nombre);\n      nuevos.push(nombre);\n    }\n  }\n  return nuevos;\n}",
    ["Necesitas recordar qué nombres ya viste.", "Los de ayer cuentan como vistos desde el principio.", "Un Set que empieza con los de ayer; cada nombre nuevo se guarda en el resultado y también en el Set."],
    "El Set responde al instante si un nombre ya apareció, ayer o antes en la misma lista.",
    [t(["Leo"], ["Ana"], ["Ana", "Leo", "Leo"]), t([], ["Ana"], ["Ana"]), t(["Bia", "Ana"], [], ["Bia", "Ana", "Bia"]), t([], ["Ana"], []), t(["C", "A"], ["B"], ["C", "B", "A", "C"])]);
  variante("bisiesto", "envio-gratis", "Envío gratis",
    "Escribe envioGratis(total, esSocio, pais) que devuelva true si el envío no se cobra: siempre para compras de 100 o más, y para socios desde 50, pero solo si el país es \"BR\". El resto paga.",
    "function envioGratis(total, esSocio, pais) {\n  return total >= 100 || (esSocio && total >= 50 && pais === \"BR\");\n}",
    ["Hay dos caminos distintos para que sea gratis: escríbelos por separado.", "Uno de los caminos pide tres condiciones a la vez.", "Une los caminos con || y las condiciones de cada uno con &&, agrupadas entre paréntesis."],
    "Basta con que se cumpla un camino, y dentro del segundo tienen que cumplirse todas las condiciones.",
    [t(true, 120, false, "AR"), t(false, 60, true, "PE"), t(true, 60, true, "BR"), t(false, 60, false, "BR"), t(true, 100, false, "MX"), t(true, 50, true, "BR"), t(false, 49, true, "BR"), t(false, 99, false, "BR")]);
  variante("buscar-indice", "ultimo-indice", "La última vez",
    "Escribe ultimaVez(items, buscado) que devuelva la posición de la última aparición de buscado, o -1 si no está. No uses lastIndexOf ni indexOf: hazlo con un bucle.",
    "function ultimaVez(items, buscado) {\n  for (let i = items.length - 1; i >= 0; i--) {\n    if (items[i] === buscado) return i;\n  }\n  return -1;\n}",
    ["¿Por qué extremo conviene empezar a buscar?", "Si recorres desde el final, la primera coincidencia ya es la que buscas.", "Un for que empieza en items.length - 1 y baja hasta 0; si termina sin encontrar, -1."],
    "Al recorrer desde el final se puede cortar en la primera coincidencia.",
    [t(3, ["a", "b", "c", "b"], "b"), t(-1, [1, 2], 9), t(0, ["x"], "x"), t(2, [5, 5, 5], 5), t(-1, [], 1), t(0, [7, 1, 2], 7)],
    { rules: [{ type: "forbid", pattern: "\\.\\s*(lastIndexOf|indexOf|findLastIndex|findIndex)\\b", message: "No uses lastIndexOf ni parecidos." }, { type: "loop", message: "Resuélvelo con un bucle (for, while o forEach)." }] });

  // ===== Medias =====
  variante("frecuencia", "votos", "Ganadores de la votación",
    "Escribe ganadores(votos) que reciba una lista de nombres y devuelva un array con el o los más votados, en el orden en que aparecieron. Sin votos devuelve [].",
    "function ganadores(votos) {\n  const conteo = new Map();\n  for (const v of votos) conteo.set(v, (conteo.get(v) || 0) + 1);\n  const maximo = Math.max(...conteo.values());\n  return [...conteo.keys()].filter(v => conteo.get(v) === maximo);\n}",
    ["Primero cuenta cuántos votos tiene cada nombre.", "Después busca cuál es la cantidad más alta.", "Con el máximo en la mano, quédate con todos los nombres que lo alcanzan."],
    "Hasta que no terminas de contar no sabes cuál es la cantidad más alta. Por eso son dos pasos: contar todo y después elegir a los que llegan a ese número. Un Map conserva el orden de llegada.",
    [t(["Ana"], ["Ana", "Leo", "Ana"]), t(["Leo", "Ana"], ["Leo", "Ana"]), t([], []), t(["B", "A"], ["B", "A", "C", "A", "B"]), t(["Z"], ["Z"])]);
  variante("capitalizar", "camel-case", "Nombre de variable",
    "Escribe aCamelCase(texto) que convierta un texto de varias palabras en un nombre de variable: la primera en minúsculas y las demás con la inicial en mayúscula, todo junto. Las palabras van separadas por un solo espacio.",
    "function aCamelCase(texto) {\n  return texto.toLowerCase().split(\" \").map((p, i) => i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1)).join(\"\");\n}",
    ["Separa en palabras y transforma cada una.", "La primera palabra tiene un trato distinto: map también te da la posición.", "Todo en minúsculas; desde la segunda palabra, inicial en mayúscula más el resto; unir sin espacios."],
    "map le pasa a tu función el elemento y también su posición. Con la posición sabes cuál es la primera palabra, que es la única que se trata distinto.",
    [t("precioTotal", "Precio Total"), t("nombre", "NOMBRE"), t("fechaDeInicio", "fecha de inicio"), t("", ""), t("aBC", "a b c")]);
  variante("pares-impares", "notas", "Aprobados y desaprobados",
    "Escribe separarNotas(alumnos) que reciba objetos { nombre, nota } y devuelva { aprobados, desaprobados } con los nombres de cada grupo, en orden. Se aprueba con 6 o más.",
    "function separarNotas(alumnos) {\n  const resultado = { aprobados: [], desaprobados: [] };\n  for (const { nombre, nota } of alumnos) {\n    if (nota >= 6) resultado.aprobados.push(nombre);\n    else resultado.desaprobados.push(nombre);\n  }\n  return resultado;\n}",
    ["Empieza con un objeto que tenga los dos grupos vacíos.", "Cada alumno va a uno de los dos: la nota decide a cuál.", "Agrega el nombre, no el objeto completo, al grupo que corresponda."],
    "Un solo recorrido reparte cada elemento en su grupo. Dos filter también sirven, pero recorren dos veces.",
    [t({ aprobados: ["Ana"], desaprobados: ["Leo"] }, [{ nombre: "Ana", nota: 8 }, { nombre: "Leo", nota: 4 }]), t({ aprobados: [], desaprobados: [] }, []), t({ aprobados: ["Bia"], desaprobados: [] }, [{ nombre: "Bia", nota: 6 }]), t({ aprobados: [], desaprobados: ["Z", "A"] }, [{ nombre: "Z", nota: 5.9 }, { nombre: "A", nota: 0 }])]);
  variante("parentesis", "deshacer", "Deshacer acciones",
    "Escribe aplicarAcciones(acciones) que reciba una lista de textos. Cada uno se agrega al historial, salvo \"deshacer\", que quita el último agregado. Devuelve el historial final. Deshacer sin nada que quitar no hace nada.",
    "function aplicarAcciones(acciones) {\n  const historial = [];\n  for (const accion of acciones) {\n    if (accion === \"deshacer\") historial.pop();\n    else historial.push(accion);\n  }\n  return historial;\n}",
    ["Lo último que entra es lo primero que sale: es una pila.", "¿Qué métodos de un array agregan y quitan por el final?", "push para cada acción normal y pop para deshacer; pop en un array vacío no falla."],
    "Una pila guarda el orden de lo pendiente, igual que con los paréntesis.",
    [t(["a", "c"], ["a", "b", "deshacer", "c"]), t([], ["a", "deshacer"]), t([], []), t(["x"], ["deshacer", "x"]), t(["a"], ["a", "b", "c", "deshacer", "deshacer"])]);
  variante("rotar-array", "turno-siguiente", "Turnos rotativos",
    "Escribe turnosDesde(personas, nombre) que devuelva la lista girada para que empiece por esa persona, sin cambiar el orden de la ronda. Si el nombre no está, devuelve una copia igual.",
    "function turnosDesde(personas, nombre) {\n  const i = personas.indexOf(nombre);\n  if (i === -1) return [...personas];\n  return [...personas.slice(i), ...personas.slice(0, i)];\n}",
    ["Encuentra en qué posición está esa persona.", "La lista se corta en dos en ese punto.", "Primero va el trozo desde esa persona hasta el final y después el que quedó antes."],
    "Rotar es cortar en un punto e intercambiar los dos trozos, sin tocar la lista original. El caso -1 hay que tratarlo aparte: slice(-1) tomaría el último.",
    [t(["Leo", "Bia", "Ana"], ["Ana", "Leo", "Bia"], "Leo"), t(["Ana", "Leo"], ["Ana", "Leo"], "Zoe"), t(["Ana", "Leo"], ["Ana", "Leo"], "Ana"), t(["C", "A", "B"], ["A", "B", "C"], "C"), t([], [], "Ana")],
    { rules: [{ type: "no-mutate", message: "No modifiques los datos recibidos." }] });
  variante("anagrama", "alcanza-con-letras", "Letras de imán",
    "Escribe sePuedeArmar(palabra, letras) que devuelva true si la palabra se puede formar con esas letras, usando cada una una sola vez. Pueden sobrar letras.",
    "function sePuedeArmar(palabra, letras) {\n  const quedan = [...letras];\n  for (const c of palabra) {\n    const i = quedan.indexOf(c);\n    if (i === -1) return false;\n    quedan.splice(i, 1);\n  }\n  return true;\n}",
    ["Piensa en imanes: cada letra que usas ya no está disponible.", "No alcanza con saber si la letra está: importa cuántas hay.", "Recorre la palabra, busca cada letra entre las que quedan y quítala; si falta una, no se puede."],
    "Quitar cada letra usada evita contarla dos veces. Contar con un objeto también sirve y es más rápido con textos largos.",
    [t(true, "sol", "losa"), t(false, "oso", "sol"), t(true, "", "abc"), t(false, "a", ""), t(true, "casa", "sacas"), t(false, "casas", "casa")]);
  variante("ordenar-longitud", "ordenar-ranking", "Tabla de posiciones",
    "Escribe ordenarRanking(jugadores) que reciba objetos { nombre, puntos } y devuelva un array nuevo de mayor a menor puntaje. Con igual puntaje, por nombre en orden alfabético. No modifiques el original.",
    "function ordenarRanking(jugadores) {\n  return [...jugadores].sort((a, b) => b.puntos - a.puntos || a.nombre.localeCompare(b.nombre));\n}",
    ["Copia antes de ordenar: sort cambia el array original.", "La función de comparación puede mirar un segundo criterio cuando el primero empata.", "Restar los puntos da 0 en un empate; en ese caso decide la comparación de los nombres."],
    "Cuando la resta da 0, || pasa al segundo criterio. localeCompare ordena bien los textos en español.",
    [t([{ nombre: "Leo", puntos: 9 }, { nombre: "Ana", puntos: 5 }], [{ nombre: "Ana", puntos: 5 }, { nombre: "Leo", puntos: 9 }]), t([{ nombre: "Ana", puntos: 7 }, { nombre: "Zoe", puntos: 7 }], [{ nombre: "Zoe", puntos: 7 }, { nombre: "Ana", puntos: 7 }]), t([], []), t([{ nombre: "C", puntos: 10 }, { nombre: "A", puntos: 9 }, { nombre: "B", puntos: 9 }], [{ nombre: "B", puntos: 9 }, { nombre: "C", puntos: 10 }, { nombre: "A", puntos: 9 }])],
    { rules: [{ type: "no-mutate", message: "No modifiques los datos recibidos." }] });
  variante("interseccion", "gustos-en-comun", "Lo que todos eligieron",
    "Escribe enTodas(listas) que reciba un array de listas y devuelva los elementos que están en todas, sin repetir y en el orden de la primera. Sin listas devuelve [].",
    "function enTodas(listas) {\n  if (listas.length === 0) return [];\n  const [primera, ...otras] = listas;\n  return [...new Set(primera)].filter(x => otras.every(lista => lista.includes(x)));\n}",
    ["Lo que esté en todas tiene que estar en la primera: parte de ella.", "Para cada elemento, pregunta si las demás listas lo contienen.", "every responde si una condición se cumple en todas; quita los repetidos con un Set."],
    "Para estar en todas las listas, un elemento tiene que estar al menos en la primera. Por eso basta con recorrer esa y preguntar a las demás.",
    [t(["té"], [["té", "café"], ["jugo", "té"]]), t([2, 3], [[1, 2, 3, 2], [3, 2], [2, 3, 4]]), t([], []), t(["a"], [["a", "a"]]), t([], [["a"], []])]);
  variante("primera-no-repetida", "numero-solitario", "El calcetín sin pareja",
    "Escribe sinPareja(colores) que reciba los colores de una bolsa de calcetines y devuelva los que quedan sueltos: los que aparecen una cantidad impar de veces. Un solo elemento por color, en orden de aparición.",
    "function sinPareja(colores) {\n  const conteo = new Map();\n  for (const c of colores) conteo.set(c, (conteo.get(c) || 0) + 1);\n  return [...conteo.keys()].filter(c => conteo.get(c) % 2 === 1);\n}",
    ["Cuenta cuántos hay de cada color antes de decidir.", "Con tres iguales se arma una pareja y sobra uno.", "Después de contar, quédate con los colores cuya cantidad es impar."],
    "Contar primero y consultar después: el mismo plan que para buscar la letra que no se repite.",
    [t(["rojo"], ["azul", "rojo", "azul"]), t([], ["verde", "verde"]), t(["gris"], ["gris", "gris", "gris"]), t([], []), t(["b", "a"], ["b", "a", "c", "c"])]);
  variante("segundo-mayor", "podio-tres", "Las dos ofertas más bajas",
    "Escribe dosMasBaratas(precios) que devuelva los dos precios distintos más bajos, de menor a mayor. Si solo hay un precio distinto, devuelve un array con ese; si no hay ninguno, [].",
    "function dosMasBaratas(precios) {\n  let menor = Infinity, segundo = Infinity;\n  for (const p of precios) {\n    if (p < menor) {\n      segundo = menor;\n      menor = p;\n    } else if (p > menor && p < segundo) segundo = p;\n  }\n  return [menor, segundo].filter(p => p !== Infinity);\n}",
    ["Lleva dos candidatos a la vez: el menor y el que le sigue.", "Cuando aparece un nuevo menor, ¿qué pasa con el que lo era hasta ahora?", "El menor anterior pasa a ser el segundo; un repetido del menor no cambia nada."],
    "Cuando aparece uno menor, el que estaba primero pasa a ser el segundo. Se empieza con Infinity porque cualquier número es más pequeño, y si nadie lo reemplaza sabes que ese lugar quedó vacío.",
    [t([10, 20], [30, 10, 20]), t([5], [5, 5]), t([], []), t([1, 2], [2, 1, 1, 3]), t([10, 40], [10, 10, 40]), t([3, 4], [3, 9, 4])]);
  variante("agrupar-por", "indice-inicial", "Agenda por inicial",
    "Escribe agendaPorInicial(nombres) que devuelva un objeto con una clave por cada inicial en mayúscula y la lista de nombres que empiezan con ella, en orden alfabético.",
    "function agendaPorInicial(nombres) {\n  const agenda = {};\n  for (const nombre of [...nombres].sort()) {\n    const letra = nombre[0].toUpperCase();\n    if (!agenda[letra]) agenda[letra] = [];\n    agenda[letra].push(nombre);\n  }\n  return agenda;\n}",
    ["La clave de cada grupo no viene en los datos: tienes que calcularla.", "Si el grupo todavía no existe, créalo antes de agregar.", "Ordena una copia primero; así cada grupo queda ordenado solo."],
    "Se agrupa por un dato que se calcula con cada elemento. Si ordenas todo antes, cada grupo se llena ya en orden y no hay que ordenarlos uno por uno.",
    [t({ A: ["Ana", "Azul"], B: ["Bia"] }, ["Bia", "Azul", "Ana"]), t({}, []), t({ L: ["leo"] }, ["leo"]), t({ M: ["Mar", "Max"], Z: ["Zoe"] }, ["Zoe", "Max", "Mar"])],
    { rules: [{ type: "no-mutate", message: "No modifiques los datos recibidos." }] });
  variante("invertir-objeto", "filtrar-objeto", "Solo lo que hay en stock",
    "Escribe conStock(productos) que reciba un objeto { producto: cantidad } y devuelva otro solo con los que tienen al menos una unidad.",
    "function conStock(productos) {\n  return Object.fromEntries(Object.entries(productos).filter(([, cantidad]) => cantidad > 0));\n}",
    ["Los objetos no tienen filter, pero los arrays sí.", "Object.entries convierte el objeto en una lista de pares.", "Pares, filtrar por la cantidad y volver a objeto con Object.fromEntries."],
    "Un objeto no tiene map ni filter. Object.entries lo convierte en una lista de pares, que sí los tiene, y Object.fromEntries lo devuelve a su forma. Sirve para cualquier cambio.",
    [t({ pan: 3 }, { pan: 3, leche: 0 }), t({}, {}), t({ a: 1, b: 2 }, { a: 1, b: 2 }), t({}, { x: 0, y: 0 }), t({ y: 5 }, { x: -1, y: 5 })]);
  variante("carrito", "horas-extra", "Sueldo de la semana",
    "Escribe sueldoSemanal(dias) que reciba objetos { horas, valor, bono } y sume horas por valor más el bono de cada día. Si un día no indica bono, cuéntalo como 0.",
    "function sueldoSemanal(dias) {\n  return dias.reduce((total, { horas, valor, bono = 0 }) => total + horas * valor + bono, 0);\n}",
    ["Es una suma acumulada: cada día aporta su propio cálculo.", "Un dato que falta vale undefined, y sumarlo da NaN.", "Con destructuring puedes dar un valor por defecto al bono."],
    "Al desarmar cada objeto puedes decir cuánto vale un dato que falta. Los días sin bono suman 0 sin escribir un if para ellos.",
    [t(90, [{ horas: 4, valor: 10, bono: 10 }, { horas: 4, valor: 10 }]), t(0, []), t(50, [{ horas: 5, valor: 10 }]), t(7, [{ horas: 0, valor: 10, bono: 7 }]), t(32, [{ horas: 2, valor: 5, bono: 1 }, { horas: 3, valor: 7, bono: 0 }])]);
  variante("mover-ceros", "urgentes-primero", "Urgentes primero",
    "Escribe urgentesPrimero(tareas) que reciba objetos { texto, urgente } y devuelva una lista con los textos: primero los urgentes y después el resto, cada grupo en su orden original.",
    "function urgentesPrimero(tareas) {\n  return [...tareas.filter(t => t.urgente), ...tareas.filter(t => !t.urgente)].map(t => t.texto);\n}",
    ["Son dos grupos que conservan su orden.", "Puedes armar cada grupo por separado y después unirlos.", "Filtra los urgentes, filtra los demás, une y quédate con el texto."],
    "Dos filtros con condiciones opuestas parten la lista sin cambiar el orden dentro de cada parte.",
    [t(["pagar", "leer"], [{ texto: "leer", urgente: false }, { texto: "pagar", urgente: true }]), t([], []), t(["a", "c", "b"], [{ texto: "a", urgente: true }, { texto: "b", urgente: false }, { texto: "c", urgente: true }]), t(["x", "y"], [{ texto: "x", urgente: false }, { texto: "y", urgente: false }])]);
  variante("mas-frecuente", "letra-comun", "La letra más usada",
    "Escribe letraMasUsada(texto) que devuelva la letra que más aparece, en minúscula y sin contar espacios. Si hay empate, la que apareció primero. Sin letras devuelve null.",
    "function letraMasUsada(texto) {\n  const conteo = new Map();\n  for (const c of texto.toLowerCase()) {\n    if (c !== \" \") conteo.set(c, (conteo.get(c) || 0) + 1);\n  }\n  let mejor = null, veces = 0;\n  for (const [letra, n] of conteo) {\n    if (n > veces) {\n      mejor = letra;\n      veces = n;\n    }\n  }\n  return mejor;\n}",
    ["Cuenta primero y busca el máximo después.", "Los espacios no entran en la cuenta y las mayúsculas valen lo mismo que las minúsculas.", "Al buscar el máximo, cambia de candidata solo si la cuenta es mayor, no si es igual."],
    "El Map recuerda el orden de llegada, así que comparar con > resuelve el empate.",
    [t("a", "Ana va"), t("s", "sol"), t(null, ""), t(null, "   "), t("o", "Coco oso"), t("b", "a bB")]);
  variante("contador", "acumulador", "Alcancía",
    "Escribe crearAlcancia(meta) que devuelva una función. Cada vez que se la llama con un monto, lo suma a lo ahorrado y devuelve cuánto falta para la meta, nunca menos de 0. Cada alcancía es independiente.",
    "function crearAlcancia(meta) {\n  let ahorrado = 0;\n  return monto => {\n    ahorrado += monto;\n    return Math.max(0, meta - ahorrado);\n  };\n}",
    ["La función devuelta tiene que recordar lo ahorrado entre llamadas.", "¿Dónde vive esa variable para que no se reinicie en cada llamada?", "Declárala fuera de la función interna; en cada llamada suma y calcula lo que falta."],
    "La función interna conserva acceso a la variable: es un closure. Cada llamada a crearAlcancia crea una distinta.",
    [run([70, 20, 0], "const a = crearAlcancia(100);\nreturn [a(30), a(50), a(20)];"), run(0, "const a = crearAlcancia(10);\nreturn a(25);"), run([9, 95], "const a = crearAlcancia(10);\nconst b = crearAlcancia(100);\nreturn [a(1), b(5)];"), run([5, 5], "const a = crearAlcancia(5);\nreturn [a(0), a(0)];")],
    { example: "const ahorrar = crearAlcancia(100);\nahorrar(30)  // 70\nahorrar(50)  // 20" });
  variante("mi-map", "mi-filter", "Tu propio filter",
    "Escribe miFilter(items, cumple) que devuelva un array nuevo con los elementos para los que cumple devuelve un valor verdadero. La función recibe el elemento y su índice. No uses filter().",
    "function miFilter(items, cumple) {\n  const resultado = [];\n  for (let i = 0; i < items.length; i++) {\n    if (cumple(items[i], i)) resultado.push(items[i]);\n  }\n  return resultado;\n}",
    ["Igual que en map, recorres y llamas a la función con cada elemento.", "Esta vez lo que devuelve la función no va al resultado: solo decide.", "Si la respuesta es verdadera, agrega el elemento original."],
    "filter guarda el elemento original según la respuesta de la función; map guarda la respuesta.",
    [run([2, 4], "return miFilter([1, 2, 3, 4], n => n % 2 === 0);"), run(["a", "c"], "return miFilter([\"a\", \"b\", \"c\"], (x, i) => i !== 1);"), run([], "return miFilter([], () => true);"), run([1, "x"], "return miFilter([0, 1, \"\", \"x\", null], v => v);")],
    { example: "miFilter([1, 2, 3, 4], n => n % 2 === 0)  // [2, 4]\nmiFilter([\"a\", \"b\"], (x, i) => i === 0)     // [\"a\"]", rules: [{ type: "forbid", pattern: "\\.\\s*filter\\s*\\(", message: "No uses filter()." }] });
  variante("contar-archivos", "sumar-tamanos", "Peso de una carpeta",
    "Un archivo es { peso } y una carpeta es { hijos: [...] }. Escribe pesoTotal(nodo) que devuelva la suma del peso de todos los archivos, en cualquier nivel. Una carpeta vacía pesa 0.",
    "function pesoTotal(nodo) {\n  if (!nodo.hijos) return nodo.peso;\n  return nodo.hijos.reduce((total, hijo) => total + pesoTotal(hijo), 0);\n}",
    ["Hay dos tipos de nodo: decide primero cuál tienes.", "¿Qué devuelve la función cuando recibe un archivo?", "El peso de una carpeta es la suma de lo que da la misma función con cada hijo."],
    "Un archivo ya sabe su respuesta. Una carpeta suma lo que respondan sus hijos, que hacen lo mismo con los suyos. No hace falta saber cuántos niveles hay.",
    [t(7, { hijos: [{ peso: 2 }, { hijos: [{ peso: 5 }] }] }), t(0, { hijos: [] }), t(9, { peso: 9 }), t(6, { hijos: [{ hijos: [{ hijos: [{ peso: 1 }, { peso: 2 }] }] }, { peso: 3 }] })]);
  variante("hashtags", "menciones", "Precios en un texto",
    "Escribe extraerPrecios(texto) que devuelva un array con los precios como números. Un precio es $ seguido de dígitos y, opcionalmente, un punto y dos decimales. Si no hay ninguno, devuelve [].",
    "function extraerPrecios(texto) {\n  return [...texto.matchAll(/\\$(\\d+(?:\\.\\d{2})?)/g)].map(m => Number(m[1]));\n}",
    ["El signo $ tiene un significado especial en una expresión regular: hay que escaparlo.", "Un grupo entre paréntesis te deja quedarte solo con el número.", "Los decimales son opcionales: van en un grupo seguido de ?. Al final, convierte a número."],
    "matchAll con la marca g recorre todas las coincidencias, y el grupo 1 trae el número sin el signo.",
    [t([10, 5.5], "Pan $10 y leche $5.50"), t([], "gratis"), t([3], "solo $3."), t([1, 2], "$1$2"), t([], "10 pesos o $")]);
  variante("validar-todos", "sumar-validos", "Sumar textos numéricos",
    "Escribe sumarTextos(textos) que sume los que se puedan convertir en número y devuelva { suma, ignorados }, donde ignorados es la lista de los que no. Un texto vacío o con solo espacios también se ignora.",
    "function sumarTextos(textos) {\n  let suma = 0;\n  const ignorados = [];\n  for (const texto of textos) {\n    if (texto.trim() === \"\" || Number.isNaN(Number(texto))) ignorados.push(texto);\n    else suma += Number(texto);\n  }\n  return { suma, ignorados };\n}",
    ["Cada texto va a uno de dos lugares: la suma o la lista de ignorados.", "Number convierte un texto vacío en 0: ese caso hay que mirarlo antes.", "Comprueba si está vacío o si la conversión da NaN; si no, súmalo."],
    "Si se comprueba cada dato por separado, uno malo no detiene a los demás. Number(\"\") es 0, por eso el vacío se revisa aparte.",
    [t({ suma: 7, ignorados: ["x"] }, ["3", "x", "4"]), t({ suma: 0, ignorados: [""] }, [""]), t({ suma: 0, ignorados: [] }, []), t({ suma: 1.5, ignorados: [" "] }, ["-1", "2.5", " "]), t({ suma: 0, ignorados: ["1a"] }, ["1a", "0"])]);

  // ===== Difíciles =====
  variante("comprimir", "descomprimir", "Descomprimir texto",
    "Escribe descomprimir(texto) que haga lo contrario de comprimir: cada letra va seguida de cuántas veces se repite, y la cantidad puede tener más de una cifra. \"a3b1\" da \"aaab\".",
    "function descomprimir(texto) {\n  let resultado = \"\";\n  let i = 0;\n  while (i < texto.length) {\n    const letra = texto[i++];\n    let cantidad = \"\";\n    while (texto[i] >= \"0\" && texto[i] <= \"9\") cantidad += texto[i++];\n    resultado += letra.repeat(Number(cantidad));\n  }\n  return resultado;\n}",
    ["Lee un grupo cada vez: una letra y todas las cifras que la siguen.", "La cantidad puede tener varias cifras: júntalas antes de convertirlas.", "Un bucle para los grupos y otro dentro que avanza mientras encuentre cifras; repeat hace el resto."],
    "Se avanza con un solo índice que consume la letra y luego sus cifras. Una expresión regular también lo resuelve.",
    [t("aaab", "a3b1"), t("", ""), t("xxxxxxxxxxxx", "x12"), t("zzy", "z2y1"), t("ab", "a1b1"), t("bbbbbbbbbbc", "b10c1")]);
  variante("suma-maxima", "mejor-venta", "El mejor momento para vender",
    "Escribe mayorGanancia(precios) que reciba el precio de cada día y devuelva la mayor ganancia posible comprando un día y vendiendo otro posterior. Si nunca conviene, devuelve 0.",
    "function mayorGanancia(precios) {\n  let minimo = Infinity, mejor = 0;\n  for (const p of precios) {\n    minimo = Math.min(minimo, p);\n    mejor = Math.max(mejor, p - minimo);\n  }\n  return mejor;\n}",
    ["No hace falta probar todos los pares de días.", "Si vendes hoy, ¿qué día anterior convenía comprar?", "Recorre una vez recordando el precio más bajo visto y la mejor diferencia hasta ahora."],
    "Para vender hoy, lo mejor habría sido comprar en el día más barato hasta ahora. Si guardas ese precio mientras avanzas, no hace falta volver a mirar los días anteriores.",
    [t(5, [7, 1, 5, 3, 6]), t(0, [5, 4, 3]), t(0, []), t(4, [1, 5]), t(6, [2, 8, 1, 4]), t(0, [9])]);
  variante("dos-sumas", "pares-que-suman", "Cuántas parejas",
    "Escribe contarParejas(numeros, objetivo) que devuelva cuántas parejas de posiciones distintas suman el objetivo. Resuélvelo en una sola pasada.",
    "function contarParejas(numeros, objetivo) {\n  const vistos = new Map();\n  let parejas = 0;\n  for (const n of numeros) {\n    parejas += vistos.get(objetivo - n) || 0;\n    vistos.set(n, (vistos.get(n) || 0) + 1);\n  }\n  return parejas;\n}",
    ["Para cada número, ¿qué otro necesitas para llegar al objetivo?", "Ahora puede haber varios iguales: recuerda cuántos viste, no solo si estaban.", "Suma cuántas veces apareció el que falta y solo después anota el número actual."],
    "Cada número forma pareja con todos los anteriores que lo completan. Por eso no basta con recordar si apareció: hay que saber cuántas veces.",
    [t(2, [1, 3, 2, 2], 4), t(0, [1, 2], 9), t(3, [5, 5, 5], 10), t(0, [], 1), t(4, [1, 1, 3, 3], 4), t(0, [2], 4)]);
  variante("aplanar-profundo", "profundidad", "Qué tan profundo es",
    "Escribe profundidad(items) que devuelva cuántos niveles de arrays hay. Un array sin otros dentro, incluso vacío, tiene profundidad 1.",
    "function profundidad(items) {\n  let maxima = 0;\n  for (const item of items) {\n    if (Array.isArray(item)) maxima = Math.max(maxima, profundidad(item));\n  }\n  return maxima + 1;\n}",
    ["La profundidad de un array depende de la de los que tiene dentro.", "¿Cuánto vale si no hay ninguno dentro?", "Calcula la mayor profundidad entre los hijos que son arrays y suma 1 por el nivel actual."],
    "Cada array pregunta a los que tiene dentro qué tan profundos son, se queda con el mayor y suma 1 por sí mismo. Uno sin arrays dentro responde 1, y ahí termina.",
    [t(3, [1, [2, [3]]]), t(1, []), t(1, [1, 2]), t(2, [[], [1]]), t(4, [[[[]]], [1]]), t(3, [[1], [[2]], 3])]);
  variante("busqueda-binaria", "primer-dia", "Primera versión con el error",
    "Escribe primeraMala(versiones) que reciba un array de false y true, con todos los false antes que los true, y devuelva la posición del primer true, o -1 si no hay. Descarta la mitad en cada paso: no uses indexOf, findIndex ni includes.",
    "function primeraMala(versiones) {\n  let inicio = 0, fin = versiones.length;\n  while (inicio < fin) {\n    const medio = Math.floor((inicio + fin) / 2);\n    if (versiones[medio]) fin = medio;\n    else inicio = medio + 1;\n  }\n  return inicio < versiones.length ? inicio : -1;\n}",
    ["Mira la del medio: te dice en qué mitad está el cambio.", "Si la del medio es true, la primera puede ser esa o una anterior: no la descartes.", "Achica el intervalo hasta que inicio y fin se junten; si quedó fuera del array, no había ninguna."],
    "Aquí no se busca un valor exacto, sino el lugar donde la respuesta cambia. Como la lista está ordenada, cada pregunta descarta la mitad, igual que en la búsqueda binaria.",
    [t(2, [false, false, true, true]), t(-1, [false, false]), t(0, [true]), t(-1, []), t(0, [true, true, true]), t(4, [false, false, false, false, true])],
    { rules: [{ type: "forbid", pattern: "\\.\\s*(indexOf|lastIndexOf|findIndex|findLastIndex|includes)\\b", message: "No uses indexOf, findIndex ni includes." }] });
  variante("romanos", "a-romanos", "De número a romano",
    "Escribe aRomano(n) que convierta un entero de 1 a 3999 en número romano. Recuerda los casos especiales: 4 es IV, 9 es IX, 40 es XL, 90 es XC, 400 es CD y 900 es CM.",
    "function aRomano(n) {\n  const valores = [[1000, \"M\"], [900, \"CM\"], [500, \"D\"], [400, \"CD\"], [100, \"C\"], [90, \"XC\"], [50, \"L\"], [40, \"XL\"], [10, \"X\"], [9, \"IX\"], [5, \"V\"], [4, \"IV\"], [1, \"I\"]];\n  let resultado = \"\";\n  for (const [valor, letras] of valores) {\n    while (n >= valor) {\n      resultado += letras;\n      n -= valor;\n    }\n  }\n  return resultado;\n}",
    ["Piensa en cómo devuelves cambio: siempre con el billete más grande que cabe.", "Si incluyes IV, IX y los demás en la tabla, dejan de ser casos especiales.", "Recorre los valores de mayor a menor y, mientras quepan, agrega sus letras y réstalos."],
    "Si pones IV, IX, XL y los demás en la tabla, dejan de ser excepciones: en cada paso se resta el valor más grande que entre, y nada más.",
    [t("XIV", 14), t("IX", 9), t("III", 3), t("MCMXCIV", 1994), t("MMMCMXCIX", 3999), t("XL", 40), t("I", 1)]);
  variante("fusionar", "unir-agendas", "Intervalos que se tocan",
    "Escribe unirIntervalos(intervalos) que reciba pares [desde, hasta] ordenados por desde y una los que se superponen o se tocan. Devuelve la lista resultante.",
    "function unirIntervalos(intervalos) {\n  const resultado = [];\n  for (const [desde, hasta] of intervalos) {\n    const ultimo = resultado.at(-1);\n    if (ultimo && desde <= ultimo[1]) ultimo[1] = Math.max(ultimo[1], hasta);\n    else resultado.push([desde, hasta]);\n  }\n  return resultado;\n}",
    ["Como vienen ordenados, basta con comparar cada uno con el último que guardaste.", "Se unen cuando el nuevo empieza antes de que termine el anterior, o justo ahí.", "Al unir, el final es el mayor de los dos: uno puede estar dentro del otro."],
    "Con los intervalos ordenados por su inicio, uno nuevo solo puede tocar al último que guardaste. Sin ordenar habría que compararlo con todos.",
    [t([[1, 5], [7, 9]], [[1, 3], [2, 5], [7, 9]]), t([[1, 4]], [[1, 2], [2, 4]]), t([], []), t([[1, 10]], [[1, 10], [3, 4]]), t([[1, 2], [3, 4]], [[1, 2], [3, 4]]), t([[0, 9]], [[0, 5], [1, 2], [4, 9]])],
    { rules: [{ type: "no-mutate", message: "No modifiques los datos recibidos." }] });
  variante("cesar", "teclado-numerico", "Contraseña desplazada",
    "Escribe girarDigitos(texto, salto) que reemplace cada dígito por el que está salto lugares después, volviendo al 0 al pasar el 9. Deja igual todo lo demás. El salto puede ser negativo.",
    "function girarDigitos(texto, salto) {\n  let resultado = \"\";\n  for (const c of texto) {\n    if (c >= \"0\" && c <= \"9\") resultado += ((Number(c) + salto) % 10 + 10) % 10;\n    else resultado += c;\n  }\n  return resultado;\n}",
    ["Separa los dos casos: dígito u otro carácter.", "El resto de dividir por 10 da la vuelta, pero en JavaScript puede ser negativo.", "Suma el salto, toma el resto, suma 10 y vuelve a tomar el resto."],
    "((x % n) + n) % n siempre queda entre 0 y n - 1, también con negativos: es el mismo giro del cifrado César.",
    [t("a45", "a12", 3), t("90", "01", -1), t("sin", "sin", 5), t("0", "9", 1), t("5-5", "5-5", 20), t("8", "9", -11)]);
  variante("sin-repetir", "tramo-con-dos", "Como mucho dos distintos",
    "Escribe tramoDosTipos(items) que devuelva el largo del tramo continuo más largo que tiene, como mucho, dos valores distintos.",
    "function tramoDosTipos(items) {\n  const conteo = new Map();\n  let inicio = 0, mejor = 0;\n  for (let fin = 0; fin < items.length; fin++) {\n    conteo.set(items[fin], (conteo.get(items[fin]) || 0) + 1);\n    while (conteo.size > 2) {\n      const sale = items[inicio++];\n      conteo.set(sale, conteo.get(sale) - 1);\n      if (conteo.get(sale) === 0) conteo.delete(sale);\n    }\n    mejor = Math.max(mejor, fin - inicio + 1);\n  }\n  return mejor;\n}",
    ["Usa una ventana que crece por la derecha y se reduce por la izquierda.", "Lleva la cuenta de cuántos hay de cada valor dentro de la ventana.", "Mientras haya más de dos distintos, saca elementos del principio y borra los que lleguen a cero."],
    "El tramo crece por el final y se reduce por el principio solo cuando deja de cumplir la condición. Así no hay que probar todos los tramos desde cero.",
    [t(4, ["a", "b", "a", "a", "c"]), t(2, [1, 2, 3]), t(0, []), t(3, [7, 7, 7]), t(6, [1, 2, 3, 2, 2, 3, 2, 1]), t(4, [1, 2, 3, 3, 2, 1]), t(3, [1, 2, 3, 2, 4, 3, 4, 1])]);
  variante("rotar-matriz", "transponer", "Cambiar filas por columnas",
    "Escribe transponer(tabla) que devuelva una tabla nueva donde cada columna pasa a ser una fila. Puede no ser cuadrada, pero tiene al menos una fila.",
    "function transponer(tabla) {\n  return tabla[0].map((_, c) => tabla.map(fila => fila[c]));\n}",
    ["¿Cuántas filas va a tener el resultado?", "La primera fila nueva se arma con el primer elemento de cada fila vieja.", "Recorre las columnas y, para cada una, junta el elemento de esa posición en todas las filas."],
    "Hay tantas filas nuevas como columnas viejas. Rotar una matriz es transponerla y después invertir cada fila.",
    [t([[1, 4], [2, 5], [3, 6]], [[1, 2, 3], [4, 5, 6]]), t([[1, 3], [2, 4]], [[1, 2], [3, 4]]), t([[7]], [[7]]), t([["a"], ["b"]], [["a", "b"]])]);
  variante("componer", "tuberia", "Una tubería de funciones",
    "Escribe tuberia(valor, ...pasos) que pase el valor por cada función, de izquierda a derecha, y devuelva el resultado final. Si alguna devuelve null, se detiene ahí y devuelve null.",
    "function tuberia(valor, ...pasos) {\n  for (const paso of pasos) {\n    valor = paso(valor);\n    if (valor === null) return null;\n  }\n  return valor;\n}",
    ["Cada función recibe lo que devolvió la anterior.", "Un bucle te permite cortar antes del final; reduce no.", "Actualiza el valor en cada paso y, si quedó en null, devuélvelo de inmediato."],
    "El resultado de cada paso entra en el siguiente. Como hay que poder parar a mitad de camino, conviene un bucle: reduce siempre llega hasta el final.",
    [run(11, "return tuberia(5, x => x * 2, x => x + 1);"), run(null, "return tuberia(1, () => null, x => x + 1);"), run(7, "return tuberia(7);"), run(0, "let llamadas = 0;\ntuberia(1, () => null, () => { llamadas++; });\nreturn llamadas;"), run(1, "return tuberia(3, x => x - 3, x => x + 1);")],
    { example: "tuberia(5, x => x * 2, x => x + 1)  // 11\ntuberia(1, () => null, x => x + 1)  // null" });
  variante("memoizar", "una-sola-vez", "Una sola vez",
    "Escribe unaVez(fn) que devuelva una función que ejecuta fn solo la primera vez que se la llama. Las siguientes devuelven el mismo resultado, con cualquier argumento.",
    "function unaVez(fn) {\n  let lista = false;\n  let resultado;\n  return (...args) => {\n    if (!lista) {\n      lista = true;\n      resultado = fn(...args);\n    }\n    return resultado;\n  };\n}",
    ["Hay que recordar dos cosas entre llamadas: si ya se ejecutó y qué dio.", "No uses el resultado para saber si ya se ejecutó: puede ser undefined.", "Una bandera y un resultado fuera de la función interna; dentro, ejecuta solo si la bandera está en false."],
    "La bandera separada del resultado funciona aunque la función devuelva undefined.",
    [run([4, 4], "const f = unaVez(n => n * 2);\nreturn [f(2), f(9)];"), run(1, "let veces = 0;\nconst f = unaVez(() => { veces++; });\nf(); f(); f();\nreturn veces;"), run([1, 2], "let n = 0;\nconst a = unaVez(() => ++n);\nconst b = unaVez(() => ++n);\nreturn [a(), b()];"), run(5, "const f = unaVez((a, b) => a + b);\nreturn f(2, 3);")],
    { example: "const iniciar = unaVez(n => n * 2);\niniciar(2)  // 4\niniciar(9)  // 4, no se vuelve a ejecutar" });
  variante("cargar-todos", "sumar-pedidos", "Total de varios pedidos",
    "Escribe la función asíncrona totalStock(tiendas, consultar). consultar(tienda) devuelve una promesa con un número. Pide todas a la vez y devuelve la suma. Si una falla, cuenta como 0.",
    "async function totalStock(tiendas, consultar) {\n  const cantidades = await Promise.all(tiendas.map(t => consultar(t).catch(() => 0)));\n  return cantidades.reduce((a, b) => a + b, 0);\n}",
    ["Lanza todos los pedidos antes de esperar.", "Promise.all falla si falla uno: resuelve cada error antes de juntarlas.", "Cada pedido puede tener su propio catch que devuelva 0; después suma los resultados."],
    "El catch de cada promesa la convierte en una que siempre se cumple, y así Promise.all no se corta.",
    [run(6, "return await totalStock([1, 2, 3], async n => n);"), run(4, "return await totalStock([1, 2, 3], async n => {\n  if (n === 2) throw new Error(\"cerrada\");\n  return n;\n});"), run(0, "return await totalStock([], async () => 9);"), run(3, "// cuántos pedidos hubo a la vez\nlet activos = 0, maximo = 0;\nawait totalStock([1, 2, 3], async () => {\n  activos++;\n  maximo = Math.max(maximo, activos);\n  await new Promise(ok => setTimeout(ok, 15));\n  activos--;\n  return 1;\n});\nreturn maximo;")],
    { async: true, example: "await totalStock([\"centro\", \"norte\"], consultar)\n// 8 si dan 5 y 3; 5 si \"norte\" falla" });
  variante("reintentar", "primero-que-funcione", "El primero que funcione",
    "Escribe la función asíncrona primeroQueFuncione(tareas). Ejecuta las funciones una por una, en orden, y devuelve el resultado de la primera que no falle. Si fallan todas, lanza un Error con el mensaje \"Ninguna funcionó\".",
    "async function primeroQueFuncione(tareas) {\n  for (const tarea of tareas) {\n    try {\n      return await tarea();\n    } catch {\n      // se prueba con la siguiente\n    }\n  }\n  throw new Error(\"Ninguna funcionó\");\n}",
    ["Recorre las tareas y prueba cada una dentro de un try.", "Sin await, el catch no se entera de que la promesa falló.", "Devuelve en cuanto una funcione; si el bucle termina, lanza el error."],
    "return await dentro del try corta el bucle en el primer éxito y deja pasar los fallos al siguiente intento.",
    [run("b", "return await primeroQueFuncione([async () => { throw new Error(\"no\"); }, async () => \"b\"]);"), run(0, "let llamadas = 0;\nawait primeroQueFuncione([async () => 1, async () => { llamadas++; }]);\nreturn llamadas;"), run("Ninguna funcionó", "try {\n  await primeroQueFuncione([async () => { throw new Error(\"x\"); }]);\n  return \"no lanzó\";\n} catch (e) {\n  return e.message;\n}"), run("Ninguna funcionó", "try {\n  await primeroQueFuncione([]);\n  return \"no lanzó\";\n} catch (e) {\n  return e.message;\n}")],
    { async: true, example: "await primeroQueFuncione([servidorA, servidorB])\n// el resultado de servidorB si servidorA falla" });
}
