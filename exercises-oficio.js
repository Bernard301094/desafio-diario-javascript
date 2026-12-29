"use strict";
/* Ejercicios de «El oficio»: leer código, encontrar errores, mejorarlo y probarlo. Los
   que piden arreglar traen el código con el error en starter. Van también los dos de
   SQL que se resuelven en JavaScript. El formato es el de exercises.js. */

EXERCISES.push(
  {
    id: "leer-filtro", title: "¿Qué hay que darle?", topic: "Leer código", difficulty: "Fácil", since: "2027-02-08",
    fn: "entrada",
    description: "Lee la función misterio, sin cambiarla. Después completa entrada() para que devuelva un array de textos con el que misterio devuelva \"SOL\".\n\nHay muchas respuestas correctas.",
    example: "misterio(entrada()) // \"SOL\"",
    starter: "function misterio(palabras) {\n  let r = \"\";\n  for (const p of palabras) {\n    if (p.length < 3) continue;\n    r += p[p.length - 1];\n  }\n  return r.toUpperCase();\n}\n\nfunction entrada() {\n  return [];\n}\n",
    hints: [
      "Mira qué se agrega a r en cada vuelta: ¿qué letra de cada palabra es?",
      "p[p.length - 1] es la última letra. Las palabras de menos de 3 letras se saltan.",
      "Hacen falta tres palabras de 3 letras o más: una que termine en s, otra en o y otra en l."
    ],
    explanation: "Para saber qué darle tuviste que entender qué hace, y el nombre no ayudaba. Con uno como ultimasLetras se habría visto en un segundo. Por eso un buen nombre ahorra más tiempo que un comentario.",
    solution: "function misterio(palabras) {\n  let r = \"\";\n  for (const p of palabras) {\n    if (p.length < 3) continue;\n    r += p[p.length - 1];\n  }\n  return r.toUpperCase();\n}\n\nfunction entrada() {\n  return [\"meses\", \"gato\", \"papel\"];\n}",
    tests: [
      { text: "entrada() devuelve un array de textos", run: "const e = entrada();\nreturn Array.isArray(e) && e.every(p => typeof p === \"string\");", expected: true },
      { text: "misterio(entrada()) da SOL", run: "const original = palabras => palabras.filter(p => p.length >= 3).map(p => p[p.length - 1]).join(\"\").toUpperCase();\nreturn original(entrada());", expected: "SOL" }
    ]
  },
  {
    id: "leer-pasos", title: "Al revés", topic: "Leer código", difficulty: "Media", since: "2027-02-08",
    fn: "entrada",
    description: "Lee la función misterio, sin cambiarla. Después completa entrada() para que devuelva un array de números con el que misterio devuelva [1, 3, 6].",
    example: "misterio(entrada()) // [1, 3, 6]",
    starter: "function misterio(ns) {\n  const s = new Set();\n  let t = 0;\n  for (const n of ns) {\n    if (n % 2 === 0) t += n / 2;\n    else t += n;\n    s.add(t);\n  }\n  return [...s];\n}\n\nfunction entrada() {\n  return [];\n}\n",
    hints: [
      "t va sumando. ¿Qué suma si n es impar? ¿Y si es par?",
      "Para pasar de 1 a 3 hay que sumar 2, y 2 solo se puede sumar con un número par.",
      "Un impar suma lo que vale y un par, su mitad: 1 suma 1, 4 suma 2 y 3 suma 3."
    ],
    explanation: "Es una suma acumulada, donde los pares cuentan la mitad y los repetidos se pierden en el Set. Resolver hacia atrás obliga a entender cada línea.",
    solution: "function misterio(ns) {\n  const s = new Set();\n  let t = 0;\n  for (const n of ns) {\n    if (n % 2 === 0) t += n / 2;\n    else t += n;\n    s.add(t);\n  }\n  return [...s];\n}\n\nfunction entrada() {\n  return [1, 4, 3];\n}",
    tests: [
      { text: "entrada() devuelve un array de números", run: "const e = entrada();\nreturn Array.isArray(e) && e.length > 0 && e.every(n => typeof n === \"number\");", expected: true },
      { text: "misterio(entrada()) da [1, 3, 6]", run: "const vistos = [];\nlet t = 0;\nfor (const n of entrada()) {\n  t += n % 2 === 0 ? n / 2 : n;\n  if (!vistos.includes(t)) vistos.push(t);\n}\nreturn vistos;", expected: [1, 3, 6] }
    ]
  },
  {
    id: "arreglar-paginas", title: "Falta la última página", topic: "Depurar", difficulty: "Fácil", since: "2027-02-08",
    fn: "paginar",
    description: "Informe de error: «Tengo 5 productos y muestro 2 por página. La página 3 no existe, y la 2 repite uno de la 1».\n\npaginar(lista, pagina, porPagina) devuelve { items, paginas }: los elementos de esa página, contando desde 1, y cuántas páginas hay. Arregla el código. Con una lista vacía hay 0 páginas.",
    example: "paginar([\"a\", \"b\", \"c\", \"d\", \"e\"], 3, 2)\n// { items: [\"e\"], paginas: 3 }",
    starter: "function paginar(lista, pagina, porPagina) {\n  const paginas = Math.floor(lista.length / porPagina);\n  const inicio = pagina * porPagina - 1;\n  const items = lista.slice(inicio, inicio + porPagina);\n  return { items, paginas };\n}\n",
    hints: [
      "Son dos errores. Prueba con la página 1 y mira qué vale inicio.",
      "La página 1 empieza en la posición 0; la 2, en porPagina. ¿Qué cuenta da eso?",
      "inicio es (pagina - 1) * porPagina. Y si sobran elementos hace falta una página más: Math.ceil."
    ],
    explanation: "Los dos son errores «por uno», los más comunes de todos. Se encuentran probando los extremos: la primera página, la última y una que quede incompleta.",
    solution: "function paginar(lista, pagina, porPagina) {\n  const paginas = Math.ceil(lista.length / porPagina);\n  const inicio = (pagina - 1) * porPagina;\n  const items = lista.slice(inicio, inicio + porPagina);\n  return { items, paginas };\n}",
    tests: [
      { args: [["a", "b", "c", "d", "e"], 1, 2], expected: { items: ["a", "b"], paginas: 3 } },
      { args: [["a", "b", "c", "d", "e"], 3, 2], expected: { items: ["e"], paginas: 3 } },
      { args: [["a", "b", "c", "d"], 2, 2], expected: { items: ["c", "d"], paginas: 2 } },
      { args: [[], 1, 10], expected: { items: [], paginas: 0 } },
      { args: [[1, 2, 3], 4, 1], expected: { items: [], paginas: 3 } }
    ]
  },
  {
    id: "arreglar-total", title: "El total que no cierra", topic: "Depurar", difficulty: "Media", since: "2027-02-08",
    fn: "calcularTotal",
    description: "Informe de error: «Con un producto funciona bien. Con dos, el total es enorme. Y si pongo descuento 0, igual me descuenta».\n\ncalcularTotal(lineas, descuento) recibe lo que llega de un formulario: precio y cantidad son textos. descuento es un porcentaje; si no se indica, es 10. Arregla el código sin cambiar lo que recibe.",
    example: "calcularTotal([{ precio: \"10\", cantidad: \"2\" }, { precio: \"5\", cantidad: \"1\" }], 0)\n// 25",
    starter: "function calcularTotal(lineas, descuento) {\n  let total = lineas.length === 1 ? 0 : \"\";\n  for (const linea of lineas) {\n    total += linea.precio * linea.cantidad;\n  }\n  descuento = descuento || 10;\n  return total - total * descuento / 100;\n}\n",
    hints: [
      "Imprime total dentro del bucle: ¿de qué tipo es cuando hay dos líneas?",
      "Empieza siempre en 0. Un \"\" convierte la suma en una unión de textos.",
      "descuento || 10 toma el 0 como si faltara. Con ?? solo se reemplaza undefined o null; también sirve un valor por defecto en el parámetro."
    ],
    explanation: "El informe tenía las dos pistas: «con dos» señala lo que cambia en la segunda vuelta, y «con 0», una comparación que confunde cero con vacío.",
    solution: "function calcularTotal(lineas, descuento = 10) {\n  let total = 0;\n  for (const linea of lineas) {\n    total += linea.precio * linea.cantidad;\n  }\n  return total - total * descuento / 100;\n}",
    tests: [
      { args: [[{ precio: "10", cantidad: "2" }, { precio: "5", cantidad: "1" }], 0], expected: 25 },
      { args: [[{ precio: "10", cantidad: "2" }], 50], expected: 10 },
      { args: [[{ precio: "100", cantidad: "1" }]], expected: 90 },
      { args: [[], 0], expected: 0 },
      { args: [[{ precio: "1", cantidad: "1" }, { precio: "2", cantidad: "2" }, { precio: "3", cantidad: "5" }], 0], expected: 20 }
    ]
  },
  {
    id: "arreglar-ranking", title: "El ranking imposible", topic: "Depurar", difficulty: "Media", since: "2027-02-08",
    fn: "podio",
    description: "Informe de error: «El podio pone 9 puntos por encima de 100. Y después de abrirlo, la lista de jugadores de la otra pantalla aparece cambiada».\n\npodio(jugadores) recibe un array de { nombre, puntos } y devuelve los nombres de los tres mejores, del primero al tercero. Si empatan, por nombre. Arregla el código.",
    example: "podio([{ nombre: \"Ana\", puntos: 9 }, { nombre: \"Leo\", puntos: 100 }])\n// [\"Leo\", \"Ana\"]",
    starter: "function podio(jugadores) {\n  jugadores.sort((a, b) => {\n    if (String(a.puntos) === String(b.puntos)) {\n      return a.nombre < b.nombre ? -1 : 1;\n    }\n    return String(a.puntos) < String(b.puntos) ? 1 : -1;\n  });\n  return jugadores.splice(0, 3).map(j => j.nombre);\n}\n",
    hints: [
      "Como textos, \"9\" va después de \"100\". ¿Por qué se convierten a texto?",
      "Son tres cosas: la comparación, y dos métodos que cambian el array que recibes.",
      "Ordena una copia, [...jugadores], compara con b.puntos - a.puntos y usa slice en lugar de splice."
    ],
    rules: [{ type: "no-mutate", message: "No cambies el array que recibes: así empezó el problema de la otra pantalla." }],
    explanation: "El segundo síntoma estaba en otra pantalla, lejos de la causa. Cuando un dato cambia «solo», busca quién lo recibió y usó sort, splice o push.",
    solution: "function podio(jugadores) {\n  return [...jugadores]\n    .sort((a, b) => b.puntos - a.puntos || a.nombre.localeCompare(b.nombre))\n    .slice(0, 3)\n    .map(j => j.nombre);\n}",
    tests: [
      { args: [[{ nombre: "Ana", puntos: 9 }, { nombre: "Leo", puntos: 100 }]], expected: ["Leo", "Ana"] },
      { args: [[{ nombre: "A", puntos: 1 }, { nombre: "B", puntos: 20 }, { nombre: "C", puntos: 3 }, { nombre: "D", puntos: 100 }]], expected: ["D", "B", "C"] },
      { args: [[{ nombre: "Zoe", puntos: 5 }, { nombre: "Bea", puntos: 5 }, { nombre: "Leo", puntos: 7 }]], expected: ["Leo", "Bea", "Zoe"] },
      { args: [[]], expected: [] }
    ]
  },
  {
    id: "arreglar-agenda", title: "Dos reuniones a la vez", topic: "Depurar", difficulty: "Media", since: "2027-02-08",
    fn: "hayChoque",
    description: "Informe de error: «Me dejó reservar de 9 a 12 aunque ya había una reunión de 10 a 11. Y no me deja reservar de 11 a 12, cuando esa ya terminó».\n\nhayChoque(reuniones, nueva) dice si la reunión nueva se superpone con alguna. Cada una es { desde, hasta }, en horas. Arregla el código.",
    example: "hayChoque([{ desde: 10, hasta: 11 }], { desde: 9, hasta: 12 }) // true\nhayChoque([{ desde: 10, hasta: 11 }], { desde: 11, hasta: 12 }) // false",
    starter: "function hayChoque(reuniones, nueva) {\n  return reuniones.some(r =>\n    (nueva.desde >= r.desde && nueva.desde <= r.hasta) ||\n    (nueva.hasta >= r.desde && nueva.hasta <= r.hasta)\n  );\n}\n",
    hints: [
      "Dibuja las dos reuniones como barras. El código solo mira si una punta de la nueva cae dentro.",
      "Es más fácil decir cuándo NO chocan: una termina antes de que empiece la otra, o justo cuando empieza.",
      "Chocan si nueva.desde < r.hasta y además nueva.hasta > r.desde. Alcanza con eso para todos los casos."
    ],
    explanation: "Dos reuniones no se pisan solo si una termina antes de que empiece la otra. Decir cuándo no chocan son dos comparaciones; decir cuándo sí, muchas más, y es fácil olvidar el caso en que una contiene a la otra.",
    solution: "function hayChoque(reuniones, nueva) {\n  return reuniones.some(r => nueva.desde < r.hasta && nueva.hasta > r.desde);\n}",
    tests: [
      { args: [[{ desde: 10, hasta: 11 }], { desde: 9, hasta: 12 }], expected: true },
      { args: [[{ desde: 10, hasta: 11 }], { desde: 11, hasta: 12 }], expected: false },
      { args: [[{ desde: 10, hasta: 11 }], { desde: 9, hasta: 10 }], expected: false },
      { args: [[{ desde: 10, hasta: 12 }], { desde: 10.5, hasta: 11 }], expected: true },
      { args: [[{ desde: 8, hasta: 9 }, { desde: 14, hasta: 15 }], { desde: 14.5, hasta: 16 }], expected: true },
      { args: [[{ desde: 10, hasta: 11 }], { desde: 10, hasta: 11 }], expected: true },
      { args: [[], { desde: 1, hasta: 2 }], expected: false }
    ]
  },
  {
    id: "arreglar-guardado", title: "Dice guardado, pero no guardó", topic: "Depurar", difficulty: "Difícil", since: "2027-02-08",
    fn: "guardarTodos", async: true,
    description: "Informe de error: «Aparece “Se guardaron 3” al instante, aunque después faltan notas. Y cuando no hay conexión, dice lo mismo».\n\nguardarTodos(notas, guardar) recibe un array y una función guardar(nota), que devuelve una promesa. Tiene que guardarlas de a una, en orden, y devolver { guardadas, fallidas }: cuántas se guardaron y un array con las notas que dieron error. Una que falla no detiene a las demás. Arregla el código.",
    example: "await guardarTodos([\"a\", \"b\"], guardar)\n// { guardadas: 2, fallidas: [] }",
    starter: "async function guardarTodos(notas, guardar) {\n  let guardadas = 0;\n  const fallidas = [];\n  notas.forEach(async nota => {\n    try {\n      guardar(nota);\n      guardadas++;\n    } catch (error) {\n      fallidas.push(nota);\n    }\n  });\n  return { guardadas, fallidas };\n}\n",
    hints: [
      "Hay dos esperas que faltan: una dentro del try y otra en el bucle.",
      "Sin await, guardar(nota) devuelve una promesa y sigue: el catch nunca se entera del error.",
      "forEach no espera a las funciones async. Usa for (const nota of notas) con await guardar(nota) dentro."
    ],
    explanation: "try y catch solo atrapan lo que se espera con await. Y forEach ignora las promesas que recibe: por eso la función terminaba antes de guardar nada.",
    solution: "async function guardarTodos(notas, guardar) {\n  let guardadas = 0;\n  const fallidas = [];\n  for (const nota of notas) {\n    try {\n      await guardar(nota);\n      guardadas++;\n    } catch (error) {\n      fallidas.push(nota);\n    }\n  }\n  return { guardadas, fallidas };\n}",
    tests: [
      { text: "Espera a que se guarden todas", run: "const base = [];\nconst guardar = n => new Promise(r => setTimeout(() => { base.push(n); r(); }, 5));\nconst dio = await guardarTodos([\"a\", \"b\", \"c\"], guardar);\nreturn [dio, base];", expected: [{ guardadas: 3, fallidas: [] }, ["a", "b", "c"]] },
      { text: "Cuenta las que fallan y sigue", run: "const guardar = async n => { if (n === \"b\") throw new Error(\"sin conexión\"); };\nreturn await guardarTodos([\"a\", \"b\", \"c\"], guardar);", expected: { guardadas: 2, fallidas: ["b"] } },
      { text: "De a una: no empieza otra hasta terminar", run: "let ahora = 0, maximo = 0;\nconst guardar = async () => { maximo = Math.max(maximo, ++ahora); await new Promise(r => setTimeout(r, 3)); ahora--; };\nawait guardarTodos([1, 2, 3], guardar);\nreturn maximo;", expected: 1 },
      { text: "Sin notas", run: "return await guardarTodos([], async () => {});", expected: { guardadas: 0, fallidas: [] } }
    ]
  },
  {
    id: "arreglar-cache", title: "La memoria confundida", topic: "Depurar", difficulty: "Difícil", since: "2027-02-08",
    fn: "conMemoria",
    description: "Informe de error: «Desde que usamos conMemoria, buscar(1, 23) y buscar(12, 3) dan lo mismo. Y cuando el resultado es 0, igual lo vuelve a calcular».\n\nconMemoria(fn) devuelve una función que recuerda los resultados: con los mismos argumentos no vuelve a llamar a fn. Los argumentos son números, textos o booleanos, y 1 no es lo mismo que \"1\". Arregla el código.",
    example: "const suma = conMemoria((a, b) => a + b);\nsuma(1, 23) // 24\nsuma(12, 3) // 15",
    starter: "function conMemoria(fn) {\n  const memoria = {};\n  return (...args) => {\n    const clave = args.join(\"\");\n    if (memoria[clave]) return memoria[clave];\n    memoria[clave] = fn(...args);\n    return memoria[clave];\n  };\n}\n",
    hints: [
      "Imprime la clave de (1, 23) y la de (12, 3).",
      "JSON.stringify(args) separa los argumentos y distingue 1 de \"1\".",
      "Un 0 guardado cuenta como falso. Con un Map y has(clave) preguntas si está, no cuánto vale."
    ],
    explanation: "Una clave tiene que ser distinta para datos distintos. Y «¿ya lo tengo?» no es la misma pregunta que «¿es verdadero lo que tengo?».",
    solution: "function conMemoria(fn) {\n  const memoria = new Map();\n  return (...args) => {\n    const clave = JSON.stringify(args);\n    if (!memoria.has(clave)) memoria.set(clave, fn(...args));\n    return memoria.get(clave);\n  };\n}",
    tests: [
      { text: "No confunde (1, 23) con (12, 3)", run: "const suma = conMemoria((a, b) => a + b);\nreturn [suma(1, 23), suma(12, 3)];", expected: [24, 15] },
      { text: "Recuerda también un 0", run: "let veces = 0;\nconst f = conMemoria(n => { veces++; return n * 0; });\nf(5); f(5); f(5);\nreturn veces;", expected: 1 },
      { text: "Y un undefined", run: "let veces = 0;\nconst f = conMemoria(() => { veces++; });\nf(\"a\"); f(\"a\");\nreturn veces;", expected: 1 },
      { text: "1 no es lo mismo que \"1\"", run: "const tipo = conMemoria(x => typeof x);\nreturn [tipo(1), tipo(\"1\")];", expected: ["number", "string"] },
      { text: "Una coma en el texto no la confunde", run: "const juntar = conMemoria((...x) => x.length);\nreturn [juntar(\"a,b\"), juntar(\"a\", \"b\")];", expected: [1, 2] },
      { text: "Cada función tiene su memoria", run: "const a = conMemoria(n => n + 1), b = conMemoria(n => n + 2);\nreturn [a(1), b(1)];", expected: [2, 3] }
    ]
  },
  {
    id: "mejorar-envio", title: "Una tabla disfrazada", topic: "Mejorar código", difficulty: "Fácil", since: "2027-02-08",
    fn: "costoEnvio",
    description: "Este código funciona. Ordénalo sin cambiar lo que hace: los datos en un objeto y, como mucho, un if.",
    example: "costoEnvio(\"quito\", false) // 8\ncostoEnvio(\"quito\", true)  // 16",
    starter: "function costoEnvio(ciudad, urgente) {\n  if (ciudad === \"lima\") {\n    if (urgente) {\n      return 10;\n    } else {\n      return 5;\n    }\n  } else if (ciudad === \"quito\") {\n    if (urgente) {\n      return 16;\n    } else {\n      return 8;\n    }\n  } else if (ciudad === \"cusco\") {\n    if (urgente) {\n      return 20;\n    } else {\n      return 10;\n    }\n  } else {\n    if (urgente) {\n      return 30;\n    } else {\n      return 15;\n    }\n  }\n}\n",
    hints: [
      "¿Qué relación hay entre el precio urgente y el normal, en todas las ciudades?",
      "Escribe un objeto con el precio normal de cada ciudad y usa ?? 15 para las demás.",
      "return urgente ? normal * 2 : normal. Con el operador ternario no hace falta ningún if."
    ],
    rules: [{ type: "forbid", pattern: "\\bif\\b[^]*\\bif\\b", message: "Como mucho un if: los precios van en un objeto." }],
    explanation: "Eran 25 líneas para dos ideas: un precio por ciudad y el doble si es urgente. Escondidas entre tantos if, ninguna de las dos se veía.",
    solution: "const ENVIO = { lima: 5, quito: 8, cusco: 10 };\n\nfunction costoEnvio(ciudad, urgente) {\n  const normal = ENVIO[ciudad] ?? 15;\n  return urgente ? normal * 2 : normal;\n}",
    tests: [
      { args: ["lima", false], expected: 5 }, { args: ["lima", true], expected: 10 }, { args: ["quito", false], expected: 8 }, { args: ["quito", true], expected: 16 },
      { args: ["cusco", true], expected: 20 }, { args: ["bogotá", false], expected: 15 }, { args: ["bogotá", true], expected: 30 }
    ]
  },
  {
    id: "mejorar-acceso", title: "La pirámide", topic: "Mejorar código", difficulty: "Media", since: "2027-02-08",
    fn: "puedeEntrar",
    description: "Este código funciona, pero hay que leerlo entero para entender cualquier regla. Ordénalo sin cambiar lo que hace: que cada regla salga con su propio return, sin ningún else.",
    example: "puedeEntrar({ activo: true, edad: 20, rol: \"socio\", deuda: 0 }) // \"adelante\"",
    starter: "function puedeEntrar(persona) {\n  let mensaje;\n  if (persona) {\n    if (persona.activo) {\n      if (persona.edad >= 18) {\n        if (persona.rol === \"admin\" || persona.deuda === 0) {\n          mensaje = \"adelante\";\n        } else {\n          mensaje = \"tiene deuda\";\n        }\n      } else {\n        mensaje = \"es menor\";\n      }\n    } else {\n      mensaje = \"cuenta inactiva\";\n    }\n  } else {\n    mensaje = \"no existe\";\n  }\n  return mensaje;\n}\n",
    hints: [
      "Empieza por lo de fuera: si no hay persona, return \"no existe\" y listo.",
      "Dale la vuelta a cada condición: if (!persona.activo) return ...",
      "La última regla, negada: if (persona.rol !== \"admin\" && persona.deuda !== 0) return \"tiene deuda\"."
    ],
    rules: [{ type: "forbid", pattern: "\\belse\\b", message: "Resuélvelo sin else: cada regla sale con su return." }],
    explanation: "Ahora las reglas se leen en una columna, y agregar una es agregar una línea. Ojo al negar: «o» se convierte en «y».",
    solution: "function puedeEntrar(persona) {\n  if (!persona) return \"no existe\";\n  if (!persona.activo) return \"cuenta inactiva\";\n  if (persona.edad < 18) return \"es menor\";\n  if (persona.rol !== \"admin\" && persona.deuda !== 0) return \"tiene deuda\";\n  return \"adelante\";\n}",
    tests: [
      { args: [{ activo: true, edad: 20, rol: "socio", deuda: 0 }], expected: "adelante" },
      { args: [{ activo: true, edad: 20, rol: "socio", deuda: 5 }], expected: "tiene deuda" },
      { args: [{ activo: true, edad: 20, rol: "admin", deuda: 5 }], expected: "adelante" },
      { args: [{ activo: true, edad: 18, rol: "socio", deuda: 0 }], expected: "adelante" },
      { args: [{ activo: true, edad: 17, rol: "admin", deuda: 0 }], expected: "es menor" },
      { args: [{ activo: false, edad: 10, rol: "socio", deuda: 5 }], expected: "cuenta inactiva" },
      { args: [null], expected: "no existe" }
    ]
  },
  {
    id: "mejorar-resumen", title: "Tres veces lo mismo", topic: "Mejorar código", difficulty: "Media", since: "2027-02-08",
    fn: "resumen",
    description: "Este código funciona. Ordénalo sin cambiar lo que hace: que el cálculo de un total y el formato del dinero estén escritos una sola vez cada uno.",
    example: "resumen([{ tipo: \"venta\", monto: 10 }, { tipo: \"gasto\", monto: 2.5 }])\n// \"Ventas: $10.00 | Gastos: $2.50 | Queda: $7.50\"",
    starter: "function resumen(movimientos) {\n  let ventas = 0;\n  for (const m of movimientos) {\n    if (m.tipo === \"venta\") {\n      ventas = ventas + m.monto;\n    }\n  }\n  let gastos = 0;\n  for (const m of movimientos) {\n    if (m.tipo === \"gasto\") {\n      gastos = gastos + m.monto;\n    }\n  }\n  return \"Ventas: $\" + ventas.toFixed(2) + \" | Gastos: $\" + gastos.toFixed(2) + \" | Queda: $\" + (ventas - gastos).toFixed(2);\n}\n",
    hints: [
      "Los dos bucles son iguales y cambia una palabra: esa palabra es un parámetro.",
      "Una función total(tipo) que filtre y sume, y otra dinero(n) que dé el texto con $ y dos decimales.",
      "const total = tipo => movimientos.filter(m => m.tipo === tipo).reduce((t, m) => t + m.monto, 0)."
    ],
    rules: [
      { type: "forbid", pattern: "toFixed[^]*toFixed", message: "Escribe toFixed una sola vez, en una función." },
      { type: "forbid", pattern: "(?:\\bfor\\b|\\.reduce\\b|\\.forEach\\b)[^]*(?:\\bfor\\b|\\.reduce\\b|\\.forEach\\b)", message: "La suma tiene que estar escrita una sola vez." }
    ],
    explanation: "Si mañana hay que ignorar los movimientos anulados, el cambio va en total. Con dos bucles, tarde o temprano alguien corrige uno solo.",
    solution: "const dinero = n => \"$\" + n.toFixed(2);\n\nfunction resumen(movimientos) {\n  const total = tipo => movimientos\n    .filter(m => m.tipo === tipo)\n    .reduce((suma, m) => suma + m.monto, 0);\n  const ventas = total(\"venta\");\n  const gastos = total(\"gasto\");\n  return `Ventas: ${dinero(ventas)} | Gastos: ${dinero(gastos)} | Queda: ${dinero(ventas - gastos)}`;\n}",
    tests: [
      { args: [[{ tipo: "venta", monto: 10 }, { tipo: "gasto", monto: 2.5 }]], expected: "Ventas: $10.00 | Gastos: $2.50 | Queda: $7.50" },
      { args: [[]], expected: "Ventas: $0.00 | Gastos: $0.00 | Queda: $0.00" },
      { args: [[{ tipo: "gasto", monto: 5 }, { tipo: "gasto", monto: 1.255 }, { tipo: "otro", monto: 99 }]], expected: "Ventas: $0.00 | Gastos: $6.25 | Queda: $-6.25" }
    ]
  },
  {
    id: "probar-maximo", title: "Un test que no se deje engañar", topic: "Escribir tests", difficulty: "Fácil", since: "2027-02-08",
    fn: "probar",
    description: "Aquí escribes el test. maximo(lista) devuelve el número más grande de un array, o null si está vacío.\n\nEscribe probar(maximo), que recibe una versión de esa función y devuelve true si cumple y false si no. La vamos a llamar con una correcta y con varias equivocadas: tiene que descubrirlas a todas.",
    example: "probar(lista => (lista.length ? Math.max(...lista) : null)) // true\nprobar(lista => lista[0]) // false",
    starter: "function probar(maximo) {\n  return maximo([1, 5, 3]) === 5;\n}\n",
    hints: [
      "Piensa cómo se equivocaría alguien: devolver el primero, el último, o empezar a comparar desde 0.",
      "Prueba el mayor al principio, en el medio y al final. Prueba también una lista con todos negativos.",
      "Une las comprobaciones con &&. No olvides la lista vacía: maximo([]) === null."
    ],
    explanation: "Cada caso que agregaste existe porque descarta un error posible. Es la forma de elegir tests: pensar en quién se equivoca, y no en llenar una lista.",
    solution: "function probar(maximo) {\n  return maximo([1, 5, 3]) === 5\n    && maximo([9, 2, 4]) === 9\n    && maximo([1, 2, 7]) === 7\n    && maximo([-5, -2, -8]) === -2\n    && maximo([4]) === 4\n    && maximo([]) === null;\n}",
    tests: [
      { text: "Acepta dos versiones correctas", run: "const una = l => (l.length ? Math.max(...l) : null);\nconst otra = l => { let m = null; for (const n of l) if (m === null || n > m) m = n; return m; };\nreturn [probar(una), probar(otra)];", expected: [true, true] },
      { text: "Descubre la que devuelve el primero", run: "return probar(l => l[0] ?? null);", expected: false },
      { text: "Descubre la que devuelve el último", run: "return probar(l => l.at(-1) ?? null);", expected: false },
      { text: "Descubre la que empieza a comparar desde 0", run: "return probar(l => { if (!l.length) return null; let m = 0; for (const n of l) if (n > m) m = n; return m; });", expected: false },
      { text: "Descubre la que olvida la lista vacía", run: "return probar(l => Math.max(...l));", expected: false },
      { text: "Descubre la que se salta el primero", run: "return probar(l => (l.length > 1 ? Math.max(...l.slice(1)) : l[0] ?? null));", expected: false },
      { text: "Descubre la que se salta el último", run: "return probar(l => (l.length > 1 ? Math.max(...l.slice(0, -1)) : l[0] ?? null));", expected: false }
    ]
  },
  {
    id: "probar-cuenta", title: "Probar algo que cambia", topic: "Escribir tests", difficulty: "Media", since: "2027-02-08",
    fn: "probar",
    description: "crearCuenta() devuelve un objeto con tres métodos. Escribe probar(crearCuenta), que devuelve true si la versión que recibe cumple todo esto, y false si no.\n\n- `saldo()` da el dinero que hay. Empieza en 0.\n- `depositar(monto)` lo suma.\n- `retirar(monto)` lo resta y devuelve `true`. Si no alcanza, no cambia nada y devuelve `false`. Se puede retirar todo.\n- Cada cuenta es independiente.",
    example: "probar(crearCuentaCorrecta) // true\nprobar(crearCuentaConError) // false",
    starter: "function probar(crearCuenta) {\n  const cuenta = crearCuenta();\n  cuenta.depositar(100);\n  return cuenta.saldo() === 100;\n}\n",
    hints: [
      "Sigue la lista del enunciado: cada punto necesita por lo menos una comprobación.",
      "El límite es retirar justo todo: tiene que poder. Y un centavo más, no.",
      "Para ver si son independientes, crea dos cuentas, deposita en una y mira la otra."
    ],
    explanation: "Los enunciados y los tests dicen lo mismo en dos idiomas. Recorrer uno para escribir el otro asegura que no quede nada sin comprobar.",
    solution: "function probar(crearCuenta) {\n  const a = crearCuenta();\n  const b = crearCuenta();\n  if (a.saldo() !== 0) return false;\n  a.depositar(100);\n  a.depositar(50);\n  if (a.saldo() !== 150 || b.saldo() !== 0) return false;\n  if (a.retirar(151) !== false || a.saldo() !== 150) return false;\n  if (a.retirar(30) !== true || a.saldo() !== 120) return false;\n  return a.retirar(120) === true && a.saldo() === 0;\n}",
    tests: [
      { text: "Acepta una versión correcta", run: "return probar(() => { let s = 0; return { saldo: () => s, depositar: m => { s += m; }, retirar: m => { if (m > s) return false; s -= m; return true; } }; });", expected: true },
      { text: "Descubre la que no empieza en 0", run: "return probar(() => { let s = 1; return { saldo: () => s, depositar: m => { s = s === 1 ? m : s + m; }, retirar: m => { if (m > s) return false; s -= m; return true; } }; });", expected: false },
      { text: "Descubre la que reemplaza en lugar de sumar", run: "return probar(() => { let s = 0; return { saldo: () => s, depositar: m => { s = m; }, retirar: m => { if (m > s) return false; s -= m; return true; } }; });", expected: false },
      { text: "Descubre la que deja el saldo negativo", run: "return probar(() => { let s = 0; return { saldo: () => s, depositar: m => { s += m; }, retirar: m => { s -= m; return true; } }; });", expected: false },
      { text: "Descubre la que resta aunque no alcance", run: "return probar(() => { let s = 0; return { saldo: () => s, depositar: m => { s += m; }, retirar: m => { const ok = m <= s; s -= m; return ok; } }; });", expected: false },
      { text: "Descubre la que no deja retirar todo", run: "return probar(() => { let s = 0; return { saldo: () => s, depositar: m => { s += m; }, retirar: m => { if (m >= s) return false; s -= m; return true; } }; });", expected: false },
      { text: "Descubre la que no avisa si pudo", run: "return probar(() => { let s = 0; return { saldo: () => s, depositar: m => { s += m; }, retirar: m => { if (m > s) return false; s -= m; } }; });", expected: false },
      { text: "Descubre la que comparte el dinero", run: "let s = 0;\nreturn probar(() => ({ saldo: () => s, depositar: m => { s += m; }, retirar: m => { if (m > s) return false; s -= m; return true; } }));", expected: false }
    ]
  },
  {
    id: "probar-usuario", title: "Probar lo que tiene que fallar", topic: "Escribir tests", difficulty: "Difícil", since: "2027-02-08",
    fn: "probar",
    description: "crearUsuario(nombre) devuelve { nombre } con el nombre sin espacios en los extremos. Si después de quitarlos queda vacío, lanza un error con el mensaje \"Nombre vacío\".\n\nEscribe probar(crearUsuario), que devuelve true si la versión que recibe cumple y false si no. probar nunca tiene que lanzar un error, reciba lo que reciba.",
    example: "probar(crearUsuarioCorrecto) // true\nprobar(crearUsuarioConError) // false",
    starter: "function probar(crearUsuario) {\n  return crearUsuario(\"Ana\").nombre === \"Ana\";\n}\n",
    hints: [
      "Para comprobar que lanza un error hace falta try y catch. Si la línea siguiente llega a ejecutarse, no lanzó nada: return false.",
      "Compara error.message: que haya fallado por otra razón no cuenta.",
      "Una versión equivocada puede romperse también en el caso normal. Pon todo dentro de un try que devuelva false."
    ],
    explanation: "Es la parte de los tests que más se olvida: que algo falle, y que falle por la razón correcta. Las herramientas lo resumen en assert.throws.",
    solution: "function lanza(fn, mensaje) {\n  try {\n    fn();\n    return false;\n  } catch (error) {\n    return error.message === mensaje;\n  }\n}\n\nfunction probar(crearUsuario) {\n  try {\n    return crearUsuario(\"Ana\").nombre === \"Ana\"\n      && crearUsuario(\"  Ana Paz \").nombre === \"Ana Paz\"\n      && lanza(() => crearUsuario(\"\"), \"Nombre vacío\")\n      && lanza(() => crearUsuario(\"   \"), \"Nombre vacío\");\n  } catch {\n    return false;\n  }\n}",
    tests: [
      { text: "Acepta una versión correcta", run: "return probar(n => { const nombre = n.trim(); if (!nombre) throw new Error(\"Nombre vacío\"); return { nombre }; });", expected: true },
      { text: "Descubre la que no quita los espacios", run: "return probar(n => { if (!n.trim()) throw new Error(\"Nombre vacío\"); return { nombre: n }; });", expected: false },
      { text: "Descubre la que quita también los del medio", run: "return probar(n => { const nombre = n.replaceAll(\" \", \"\"); if (!nombre) throw new Error(\"Nombre vacío\"); return { nombre }; });", expected: false },
      { text: "Descubre la que acepta un nombre vacío", run: "return probar(n => ({ nombre: n.trim() }));", expected: false },
      { text: "Descubre la que acepta solo espacios", run: "return probar(n => { if (n === \"\") throw new Error(\"Nombre vacío\"); return { nombre: n.trim() }; });", expected: false },
      { text: "Descubre la que lanza otro error", run: "return probar(n => { const nombre = n.trim(); if (!nombre) throw new Error(\"Error\"); return { nombre }; });", expected: false },
      { text: "No se rompe si la función siempre falla", run: "try { return probar(() => { throw new Error(\"Nombre vacío\"); }); } catch { return \"probar lanzó un error\"; }", expected: false },
      { text: "Ni si no devuelve nada", run: "try { return probar(() => undefined); } catch { return \"probar lanzó un error\"; }", expected: false }
    ]
  },
  {
    id: "js-consulta-segura", title: "Un buscador sin agujeros", topic: "SQL y JavaScript", difficulty: "Media", since: "2027-02-08",
    fn: "armarConsulta",
    description: "Escribe armarConsulta(filtros), que devuelve { sql, datos } para buscar productos. filtros puede tener categoria, precioMax y texto; los que falten no se usan.\n\n- `sql` empieza con `SELECT * FROM productos`. Si hay filtros, sigue ` WHERE ` y las condiciones unidas con ` AND `, en este orden: `categoria = ?`, `precio <= ?` y `nombre LIKE ?`.\n- `datos` tiene los valores, en el mismo orden. El del texto lleva un % a cada lado.\n- Ningún valor puede aparecer escrito dentro del sql.",
    example: "armarConsulta({ categoria: \"bebidas\", precioMax: 10 })\n// { sql: \"SELECT * FROM productos WHERE categoria = ? AND precio <= ?\",\n//   datos: [\"bebidas\", 10] }",
    starter: "function armarConsulta(filtros) {\n  // Tu código aquí\n}\n",
    hints: [
      "Lleva dos arrays: condiciones y datos. Cada filtro agrega algo a los dos.",
      "Un precioMax de 0 es un filtro válido: compara con undefined.",
      "Al final, une: condiciones.length ? \" WHERE \" + condiciones.join(\" AND \") : \"\"."
    ],
    explanation: "El SQL lo escribes tú, entero; de fuera solo llegan valores, y van aparte. Así funcionan por dentro las herramientas que arman consultas.",
    solution: "function armarConsulta({ categoria, precioMax, texto }) {\n  const condiciones = [];\n  const datos = [];\n  const agregar = (condicion, dato) => {\n    condiciones.push(condicion);\n    datos.push(dato);\n  };\n  if (categoria !== undefined) agregar(\"categoria = ?\", categoria);\n  if (precioMax !== undefined) agregar(\"precio <= ?\", precioMax);\n  if (texto !== undefined) agregar(\"nombre LIKE ?\", \"%\" + texto + \"%\");\n  const donde = condiciones.length ? \" WHERE \" + condiciones.join(\" AND \") : \"\";\n  return { sql: \"SELECT * FROM productos\" + donde, datos };\n}",
    tests: [
      { args: [{ categoria: "bebidas", precioMax: 10 }], expected: { sql: "SELECT * FROM productos WHERE categoria = ? AND precio <= ?", datos: ["bebidas", 10] } },
      { args: [{}], expected: { sql: "SELECT * FROM productos", datos: [] } },
      { args: [{ texto: "pan" }], expected: { sql: "SELECT * FROM productos WHERE nombre LIKE ?", datos: ["%pan%"] } },
      { args: [{ precioMax: 0 }], expected: { sql: "SELECT * FROM productos WHERE precio <= ?", datos: [0] } },
      { args: [{ texto: "x", categoria: "' OR '1'='1" }], expected: { sql: "SELECT * FROM productos WHERE categoria = ? AND nombre LIKE ?", datos: ["' OR '1'='1", "%x%"] } }
    ]
  },
  {
    id: "js-agrupar-filas", title: "De filas a objetos", topic: "SQL y JavaScript", difficulty: "Media", since: "2027-02-08",
    fn: "agruparPedidos",
    description: "Un JOIN de pedidos con sus productos repite el pedido en cada fila. Escribe agruparPedidos(filas), que devuelve un array con un objeto por pedido: { id, cliente, productos, total }.\n\nproductos es un array de nombres, y total, la suma de cantidad por precio. Respeta el orden en que aparecen. Un pedido sin productos llega, por el LEFT JOIN, en una sola fila con producto, cantidad y precio en null: su lista va vacía y su total es 0.",
    example: "agruparPedidos([\n  { id: 1, cliente: \"Ana\", producto: \"Café\", cantidad: 2, precio: 12 },\n  { id: 1, cliente: \"Ana\", producto: \"Pan\", cantidad: 1, precio: 5 }\n])\n// [{ id: 1, cliente: \"Ana\", productos: [\"Café\", \"Pan\"], total: 29 }]",
    starter: "function agruparPedidos(filas) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un Map con el id del pedido como clave te dice si ya lo empezaste.",
      "La primera vez, crea { id, cliente, productos: [], total: 0 }. Después, busca el que ya existe y agrégale.",
      "Si producto es null, no agregues nada. Al final, [...mapa.values()]."
    ],
    explanation: "Una consulta y un recorrido, en lugar de una consulta por pedido. Un Map conserva el orden de llegada; un objeto con ids numéricos los reordenaría.",
    solution: "function agruparPedidos(filas) {\n  const pedidos = new Map();\n  for (const { id, cliente, producto, cantidad, precio } of filas) {\n    if (!pedidos.has(id)) pedidos.set(id, { id, cliente, productos: [], total: 0 });\n    if (producto === null) continue;\n    const pedido = pedidos.get(id);\n    pedido.productos.push(producto);\n    pedido.total += cantidad * precio;\n  }\n  return [...pedidos.values()];\n}",
    tests: [
      { args: [[{ id: 1, cliente: "Ana", producto: "Café", cantidad: 2, precio: 12 }, { id: 1, cliente: "Ana", producto: "Pan", cantidad: 1, precio: 5 }]], expected: [{ id: 1, cliente: "Ana", productos: ["Café", "Pan"], total: 29 }] },
      { args: [[]], expected: [] },
      { args: [[{ id: 9, cliente: "Leo", producto: "Té", cantidad: 1, precio: 8 }, { id: 2, cliente: "Ana", producto: "Pan", cantidad: 3, precio: 5 }, { id: 9, cliente: "Leo", producto: "Miel", cantidad: 1, precio: 15 }]], expected: [{ id: 9, cliente: "Leo", productos: ["Té", "Miel"], total: 23 }, { id: 2, cliente: "Ana", productos: ["Pan"], total: 15 }] },
      { args: [[{ id: 4, cliente: "Eva", producto: null, cantidad: null, precio: null }]], expected: [{ id: 4, cliente: "Eva", productos: [], total: 0 }] }
    ]
  },
  {
    id: "cambiar-dentro", title: "Cambiar sin modificar", topic: "Programación funcional", difficulty: "Media", since: "2027-02-08",
    fn: "cambiarEn",
    description: "Escribe cambiarEn(objeto, camino, valor), que devuelve una copia con un valor cambiado en el lugar que dice camino, un array de claves. El original no cambia, y las partes que no están en el camino se comparten, sin copiarlas. Si falta un nivel, se crea.",
    example: "cambiarEn({ pago: { cuotas: 1 }, id: 7 }, [\"pago\", \"cuotas\"], 3)\n// { pago: { cuotas: 3 }, id: 7 }",
    starter: "function cambiarEn(objeto, camino, valor) {\n  // Tu código aquí\n}\n",
    hints: [
      "Es una función que se llama a sí misma: resuelve la primera clave y deja el resto del camino para la llamada siguiente.",
      "Si el camino está vacío, el resultado es valor.",
      "const [clave, ...resto] = camino; y devuelve { ...objeto, [clave]: cambiarEn(objeto?.[clave], resto, valor) }."
    ],
    explanation: "Se copia solo lo que está en el camino, un nivel a la vez. Lo demás se comparte: es rápido, y permite saber con === qué partes cambiaron. React se apoya en eso.",
    solution: "function cambiarEn(objeto, camino, valor) {\n  if (camino.length === 0) return valor;\n  const [clave, ...resto] = camino;\n  return { ...objeto, [clave]: cambiarEn(objeto?.[clave], resto, valor) };\n}",
    tests: [
      { args: [{"pago":{"cuotas":1},"id":7},["pago","cuotas"],3], expected: {"pago":{"cuotas":3},"id":7} },
      { args: [{"a":1},["a"],2], expected: {"a":2} },
      { args: [{},["x","y"],1], expected: {"x":{"y":1}} },
      { text: "El original no cambia", run: "const o = { a: { b: 1 } };\ncambiarEn(o, [\"a\", \"b\"], 9);\nreturn o;", expected: {"a":{"b":1}} },
      { text: "Lo que no está en el camino se comparte", run: "const o = { a: { b: 1 }, c: { d: 2 } };\nconst n = cambiarEn(o, [\"a\", \"b\"], 9);\nreturn [n.c === o.c, n.a === o.a];", expected: [true,false] }
    ]
  },
  {
    id: "tubo-de-pasos", title: "Un tubo de pasos", topic: "Programación funcional", difficulty: "Media", since: "2027-02-08",
    fn: "tubo",
    description: "Escribe tubo(...pasos), que devuelve una función. Esa función pasa sus argumentos al primer paso, el resultado al segundo, y así hasta el final. Solo el primero puede recibir más de un dato. Sin pasos, devuelve lo mismo que recibe.",
    example: "const precio = tubo((p, n) => p * n, x => x * 1.5, Math.round);\nprecio(3, 5) // 23",
    starter: "function tubo(...pasos) {\n  // Tu código aquí\n}\n",
    hints: [
      "Lo que devuelves es una función que recibe (...datos).",
      "Separa el primero: const [primero, ...resto] = pasos.",
      "resto.reduce((valor, paso) => paso(valor), primero(...datos)). Y el caso sin pasos, aparte."
    ],
    explanation: "tubo no calcula nada cuando lo llamas: arma una función nueva a partir de otras. Cada paso es pequeño, tiene nombre y se puede probar solo.",
    solution: "function tubo(...pasos) {\n  if (pasos.length === 0) return dato => dato;\n  const [primero, ...resto] = pasos;\n  return (...datos) => resto.reduce((valor, paso) => paso(valor), primero(...datos));\n}",
    tests: [
      { text: "Tres pasos", run: "return tubo((p, n) => p * n, x => x * 1.5, Math.round)(3, 5);", expected: 23 },
      { text: "El orden importa", run: "return [tubo(x => x + 1, x => x * 2)(5), tubo(x => x * 2, x => x + 1)(5)];", expected: [12,11] },
      { text: "Un solo paso", run: "return tubo(s => s.trim())(\" a \");", expected: "a" },
      { text: "Sin pasos", run: "return tubo()(7);", expected: 7 },
      { text: "Se puede usar varias veces", run: "const f = tubo(x => x + 1);\nreturn [f(1), f(1)];", expected: [2,2] }
    ]
  },
  {
    id: "tienda-de-estado", title: "Una tienda en miniatura", topic: "Programación funcional", difficulty: "Difícil", since: "2027-02-08",
    fn: "crearTienda",
    description: "Escribe crearTienda(reductor, inicial), que devuelve { leer, enviar, escuchar }.\n\n- leer() da el estado.\n- enviar(accion) lo cambia por reductor(estado, accion) y avisa a quienes escuchan, solo si el estado es otro.\n- escuchar(fn) agrega a alguien y devuelve una función para dejar de avisarle.",
    example: "const t = crearTienda((n, a) => n + a.cuanto, 0);\nt.escuchar(() => console.log(t.leer()));\nt.enviar({ cuanto: 5 }); // 5",
    starter: "function crearTienda(reductor, inicial) {\n  // Tu código aquí\n}\n",
    hints: [
      "El estado y los oyentes son variables de dentro: nadie de fuera puede tocarlas.",
      "Guarda a los oyentes en un Set: agregar y quitar es inmediato.",
      "En enviar, compara antes de avisar: if (nuevo === estado) return;"
    ],
    explanation: "Es el corazón de Redux. La clausura protege el estado: la única forma de cambiarlo es una acción. Y como el reductor crea copias, comparar con === alcanza para saber si hubo un cambio.",
    solution: "function crearTienda(reductor, inicial) {\n  let estado = inicial;\n  const oyentes = new Set();\n  return {\n    leer: () => estado,\n    enviar(accion) {\n      const nuevo = reductor(estado, accion);\n      if (nuevo === estado) return;\n      estado = nuevo;\n      oyentes.forEach(avisar => avisar());\n    },\n    escuchar(fn) {\n      oyentes.add(fn);\n      return () => { oyentes.delete(fn); };\n    }\n  };\n}",
    tests: [
      { text: "Empieza con el valor inicial", run: "return crearTienda(n => n, 7).leer();", expected: 7 },
      { text: "Enviar cambia el estado", run: "const t = crearTienda((n, a) => n + a, 0);\nt.enviar(5);\nt.enviar(2);\nreturn t.leer();", expected: 7 },
      { text: "Avisa después del cambio", run: "const visto = [];\nconst t = crearTienda((n, a) => n + a, 0);\nt.escuchar(() => visto.push(t.leer()));\nt.enviar(1);\nt.enviar(1);\nreturn visto;", expected: [1,2] },
      { text: "Si nada cambia, no avisa", run: "let n = 0;\nconst t = crearTienda(e => e, { a: 1 });\nt.escuchar(() => n++);\nt.enviar(\"x\");\nreturn n;", expected: 0 },
      { text: "Se puede dejar de escuchar", run: "let a = 0, b = 0;\nconst t = crearTienda((n, x) => n + x, 0);\nconst dejar = t.escuchar(() => a++);\nt.escuchar(() => b++);\nt.enviar(1);\ndejar();\nt.enviar(1);\nreturn [a, b];", expected: [1,2] }
    ]
  }
);
