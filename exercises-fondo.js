"use strict";
/* Ejercicios de la etapa «JavaScript a fondo». El formato es el de exercises.js. */

EXERCISES.push(
  {
    id: "a-numero", title: "Convertir con cuidado", topic: "Conversión", difficulty: "Fácil", since: "2027-01-25",
    fn: "aNumero",
    description: "Escribe aNumero(texto), que convierte un texto en número. Si el texto está vacío, tiene solo espacios o no es un número completo, devuelve null.",
    example: "aNumero(\"42\")   // 42\naNumero(\"42px\") // null\naNumero(\"\")     // null",
    starter: "function aNumero(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Number(\"42px\") da NaN, y eso es lo que buscas: no aceptar textos a medias.",
      "Number(\"\") da 0. Ese caso hay que revisarlo antes de convertir.",
      "texto.trim() quita los espacios: si queda \"\", devuelve null. Después, Number.isNaN dice si la conversión falló."
    ],
    explanation: "Number es estricto, salvo con el texto vacío, que convierte en 0. Separar «vacío» de «cero» evita que un campo sin contestar se guarde como 0.",
    solution: "function aNumero(texto) {\n  if (texto.trim() === \"\") return null;\n  const numero = Number(texto);\n  return Number.isNaN(numero) ? null : numero;\n}",
    tests: [
      { args: ["42"], expected: 42 },
      { args: ["42px"], expected: null },
      { args: [""], expected: null },
      { args: ["   "], expected: null },
      { args: ["0"], expected: 0 },
      { args: [" -3.5 "], expected: -3.5 }
    ]
  },
  {
    id: "sumar-mezcla", title: "Sumar lo que se pueda", topic: "Conversión", difficulty: "Media", since: "2027-01-25",
    fn: "sumarMezcla",
    description: "Escribe sumarMezcla(lista), que suma los números y los textos que son números, como \"2\" o \"3.5\". Ignora todo lo demás: textos vacíos o con letras, null, true, arrays.",
    example: "sumarMezcla([1, \"2\", \"x\", null]) // 3",
    starter: "function sumarMezcla(lista) {\n  // Tu código aquí\n}\n",
    hints: [
      "Number(true) es 1 y Number(null) es 0: convertir todo sin mirar el tipo suma cosas que no son números.",
      "typeof te dice si es \"number\" o \"string\". Lo demás se ignora.",
      "Si es texto, comprueba que trim() no esté vacío y que Number(texto) no sea NaN antes de sumarlo."
    ],
    explanation: "Primero se decide si el valor sirve, y solo después se convierte. Al revés, true sumaría 1 y [5] sumaría 5 sin que nadie lo note.",
    solution: "function sumarMezcla(lista) {\n  let total = 0;\n  for (const valor of lista) {\n    const sirve = typeof valor === \"number\" || (typeof valor === \"string\" && valor.trim() !== \"\");\n    const numero = sirve ? Number(valor) : NaN;\n    if (!Number.isNaN(numero)) total += numero;\n  }\n  return total;\n}",
    tests: [
      { args: [[1, "2", "x", null]], expected: 3 },
      { args: [[]], expected: 0 },
      { args: [[true, 5, false]], expected: 5 },
      { args: [["3.5", "", " ", "1.5"]], expected: 5 },
      { args: [[[4], "10", -3]], expected: 7 }
    ]
  },
  {
    id: "una-vez", title: "Solo una vez", topic: "Alcance", difficulty: "Media", since: "2027-01-25",
    fn: "unaVez",
    description: "Escribe unaVez(fn), que devuelve otra función. La primera vez que la llames ejecuta fn con los mismos argumentos. Las siguientes no la ejecuta: devuelve el resultado de la primera, aunque sea undefined.",
    example: "const iniciar = unaVez(() => Math.random());\niniciar() === iniciar() // true",
    starter: "function unaVez(fn) {\n  // Tu código aquí\n}\n",
    hints: [
      "Necesitas recordar algo entre una llamada y otra: variables de unaVez, fuera de la función que devuelves.",
      "Son dos datos: si ya se ejecutó y qué devolvió.",
      "No uses el resultado para saber si ya corrió: fn puede devolver undefined o 0."
    ],
    explanation: "La función devuelta recuerda las variables de unaVez. Es la misma idea que evita iniciar dos veces una conexión o cobrar dos veces.",
    solution: "function unaVez(fn) {\n  let hecha = false;\n  let resultado;\n  return (...args) => {\n    if (!hecha) {\n      hecha = true;\n      resultado = fn(...args);\n    }\n    return resultado;\n  };\n}",
    tests: [
      { text: "Llama tres veces y solo se ejecuta la primera", run: "let n = 0;\nconst f = unaVez(() => ++n);\nreturn [f(), f(), f(), n];", expected: [1, 1, 1, 1] },
      { text: "Usa los argumentos de la primera llamada", run: "const f = unaVez((a, b) => a + b);\nreturn [f(2, 3), f(10, 10)];", expected: [5, 5] },
      { text: "No se repite aunque devuelva undefined", run: "let veces = 0;\nconst f = unaVez(() => { veces++; });\nf();\nf();\nreturn veces;", expected: 1 },
      { text: "Cada función creada recuerda lo suyo", run: "const a = unaVez(() => 1), b = unaVez(() => 2);\nreturn [a(), b(), a()];", expected: [1, 2, 1] }
    ]
  },
  {
    id: "atar", title: "Tu propio bind", topic: "Alcance", difficulty: "Media", since: "2027-01-25",
    fn: "atar",
    description: "Escribe atar(fn, objeto), que devuelve una función. Al llamarla, ejecuta fn con this igual a objeto, le pasa todos los argumentos y devuelve su resultado. No uses bind.",
    example: "const ana = { nombre: \"Ana\" };\nfunction saludar(s) { return s + \", \" + this.nombre; }\natar(saludar, ana)(\"Hola\") // \"Hola, Ana\"",
    starter: "function atar(fn, objeto) {\n  // Tu código aquí\n}\n",
    hints: [
      "fn(...args) la llama sin objeto. Hace falta una forma de decir quién es this.",
      "Todas las funciones tienen call(objeto, a, b) y apply(objeto, [a, b]).",
      "Devuelve (...args) => fn.apply(objeto, args)."
    ],
    rules: [{ type: "forbid", pattern: "\\.\\s*bind\\s*\\(", message: "Resuélvelo sin usar bind." }],
    explanation: "call y apply llaman a una función eligiendo su this. bind es esta misma idea: una función que recuerda a qué objeto pertenece.",
    solution: "function atar(fn, objeto) {\n  return (...args) => fn.apply(objeto, args);\n}",
    tests: [
      { text: "Una función suelta usa el objeto que le das", run: "const ana = { nombre: \"Ana\" };\nfunction saludar(s) { return s + \", \" + this.nombre; }\nreturn atar(saludar, ana)(\"Hola\");", expected: "Hola, Ana" },
      { text: "Un método guardado aparte sigue cambiando su objeto", run: "const caja = { total: 1, sumar(a, b) { this.total += a + b; return this.total; } };\nconst sumar = atar(caja.sumar, caja);\nsumar(2, 3);\nreturn [sumar(1, 1), caja.total];", expected: [8, 8] },
      { text: "No cambia de objeto aunque la llames desde otro", run: "function ver() { return this.n; }\nconst uno = atar(ver, { n: 1 });\nreturn { n: 2, uno }.uno();", expected: 1 }
    ]
  },
  {
    id: "contar-seguro", title: "Contar cualquier palabra", topic: "Prototipos", difficulty: "Fácil", since: "2027-01-25",
    fn: "contarSeguro",
    description: "Escribe contarSeguro(palabras), que devuelve un array de pares [palabra, veces], en el orden en que aparece cada una por primera vez. Tiene que funcionar con cualquier palabra, también \"constructor\".",
    example: "contarSeguro([\"si\", \"no\", \"si\"]) // [[\"si\", 2], [\"no\", 1]]",
    starter: "function contarSeguro(palabras) {\n  // Tu código aquí\n}\n",
    hints: [
      "Con un objeto normal, cuentas[\"constructor\"] ya existe antes de empezar: lo hereda.",
      "Un Map solo tiene lo que tú guardas, y recuerda el orden.",
      "Convertir un Map en array de pares es [...mapa]."
    ],
    explanation: "Todo objeto hereda nombres como constructor o toString. Cuando las claves vienen de fuera, un Map evita sorpresas.",
    solution: "function contarSeguro(palabras) {\n  const cuenta = new Map();\n  for (const p of palabras) cuenta.set(p, (cuenta.get(p) ?? 0) + 1);\n  return [...cuenta];\n}",
    tests: [
      { args: [["si", "no", "si"]], expected: [["si", 2], ["no", 1]] },
      { args: [["constructor", "toString", "constructor"]], expected: [["constructor", 2], ["toString", 1]] },
      { args: [["b", "2", "1", "2"]], expected: [["b", 1], ["2", 2], ["1", 1]] },
      { args: [[]], expected: [] }
    ]
  },
  {
    id: "saltos-cadena", title: "¿De quién es?", topic: "Prototipos", difficulty: "Media", since: "2027-01-25",
    fn: "saltos",
    description: "Escribe saltos(objeto, clave), que dice a cuántos pasos está la propiedad en la cadena de prototipos: 0 si es del propio objeto, 1 si es de su prototipo, 2 si es del siguiente... Si no está en ninguno, devuelve -1.",
    example: "const base = { a: 1 };\nconst hijo = Object.create(base);\nhijo.b = 2;\nsaltos(hijo, \"b\") // 0\nsaltos(hijo, \"a\") // 1",
    starter: "function saltos(objeto, clave) {\n  // Tu código aquí\n}\n",
    hints: [
      "Object.hasOwn(objeto, clave) dice si la propiedad es de ese objeto y no heredada.",
      "Object.getPrototypeOf(objeto) da el siguiente de la cadena, y null cuando se acaba.",
      "Repite mientras el objeto no sea null: si la tiene, devuelve la cuenta; si no, sube un paso."
    ],
    explanation: "Es lo que hace JavaScript cada vez que lees una propiedad. La cadena termina en Object.prototype, y después viene null.",
    solution: "function saltos(objeto, clave) {\n  let pasos = 0;\n  for (let o = objeto; o !== null; o = Object.getPrototypeOf(o)) {\n    if (Object.hasOwn(o, clave)) return pasos;\n    pasos++;\n  }\n  return -1;\n}",
    tests: [
      { text: "Una propiedad propia y una del prototipo", run: "const base = { a: 1 };\nconst hijo = Object.create(base);\nhijo.b = 2;\nreturn [saltos(hijo, \"b\"), saltos(hijo, \"a\")];", expected: [0, 1] },
      { text: "Lo que heredan los objetos y los arrays", run: "return [saltos({}, \"toString\"), saltos([], \"map\"), saltos([], \"toString\")];", expected: [1, 1, 1] },
      { text: "Un método de la clase padre", run: "class A { ver() {} }\nclass B extends A {}\nreturn saltos(new B(), \"ver\");", expected: 2 },
      { text: "Una propiedad propia que vale undefined", run: "return saltos({ x: undefined }, \"x\");", expected: 0 },
      { text: "Una propiedad que no existe", run: "return saltos({}, \"nada\");", expected: -1 }
    ]
  },
  {
    id: "generar-rango", title: "Un rango bajo demanda", topic: "Iteradores", difficulty: "Fácil", since: "2027-01-25",
    fn: "generarRango",
    description: "Escribe el generador generarRango(desde, hasta, paso), que entrega los números desde el primero hasta el último incluido, avanzando de a paso. Si no se indica, paso vale 1.",
    example: "[...generarRango(1, 4)]     // [1, 2, 3, 4]\n[...generarRango(0, 10, 5)] // [0, 5, 10]",
    starter: "function* generarRango(desde, hasta, paso) {\n  // Tu código aquí\n}\n",
    hints: [
      "El valor por defecto va en el propio parámetro: paso = 1.",
      "Un for como cualquier otro, de desde a hasta.",
      "En cada vuelta, yield n entrega el número y deja la función en pausa."
    ],
    rules: [{ type: "require", pattern: "\\byield\\b", message: "Usa yield para entregar cada número." }],
    explanation: "El generador no arma ningún array: calcula cada número cuando se lo piden. Un rango de mil millones ocupa lo mismo que uno de tres.",
    solution: "function* generarRango(desde, hasta, paso = 1) {\n  for (let n = desde; n <= hasta; n += paso) yield n;\n}",
    tests: [
      { text: "Del 1 al 4", run: "return [...generarRango(1, 4)];", expected: [1, 2, 3, 4] },
      { text: "Del 0 al 10, de 5 en 5", run: "return [...generarRango(0, 10, 5)];", expected: [0, 5, 10] },
      { text: "Si el final es menor que el principio, no da nada", run: "return [...generarRango(3, 2)];", expected: [] },
      { text: "Un rango enorme responde al instante", run: "const r = generarRango(1, 1e12);\nr.next();\nreturn r.next().value;", expected: 2 }
    ]
  },
  {
    id: "tomar", title: "Tomar solo unos pocos", topic: "Iteradores", difficulty: "Media", since: "2027-01-25",
    fn: "tomar",
    description: "Escribe tomar(iterable, n), que devuelve un array con los primeros n elementos. Tiene que servir para cualquier cosa que se pueda recorrer, también para un generador que no termina nunca. Si hay menos de n, devuelve los que haya.",
    example: "tomar(\"hola\", 2)          // [\"h\", \"o\"]\ntomar(new Set([5, 6]), 9) // [5, 6]",
    starter: "function tomar(iterable, n) {\n  // Tu código aquí\n}\n",
    hints: [
      "[...iterable].slice(0, n) no sirve: con una lista infinita no terminaría.",
      "for...of pide los valores de a uno, y break deja de pedir.",
      "Revisa el límite antes de agregar, para que con n igual a 0 devuelva un array vacío."
    ],
    explanation: "Recorrer con for...of y cortar a tiempo es lo que permite trabajar con listas infinitas o muy grandes: solo se calcula lo que se usa.",
    solution: "function tomar(iterable, n) {\n  const lista = [];\n  if (n <= 0) return lista;\n  for (const valor of iterable) {\n    lista.push(valor);\n    if (lista.length === n) break;\n  }\n  return lista;\n}",
    tests: [
      { args: ["hola", 2], expected: ["h", "o"] },
      { args: [[1, 2, 3], 9], expected: [1, 2, 3] },
      { args: [[1, 2, 3], 0], expected: [] },
      { text: "Tres de un generador que no termina", run: "function* naturales() { let n = 1; while (n < 1e6) yield n++; throw new Error(\"pediste demasiados\"); }\nreturn tomar(naturales(), 3);", expected: [1, 2, 3] },
      { text: "Con 2, no pide más de 2 valores", run: "let pedidos = 0;\nfunction* contar() { while (pedidos < 99) yield ++pedidos; }\ntomar(contar(), 2);\nreturn pedidos;", expected: 2 }
    ]
  },
  {
    id: "clase-paginas", title: "Páginas para recorrer", topic: "Iteradores", difficulty: "Difícil", since: "2027-01-25",
    fn: "Paginas",
    description: "Crea la clase Paginas. Su constructor recibe una lista y cuántos elementos van por página. La propiedad total dice cuántas páginas hay, y el objeto se puede recorrer con for...of: cada vuelta da una página, que es un array. Se tiene que poder recorrer más de una vez.",
    example: "const p = new Paginas([1, 2, 3, 4, 5], 2);\np.total // 3\n[...p]  // [[1, 2], [3, 4], [5]]",
    starter: "class Paginas {\n  // Tu código aquí\n}\n",
    hints: [
      "total se calcula: Math.ceil(cantidad / porPagina). Un getter evita guardarlo.",
      "Para que se pueda recorrer, la clase necesita un método llamado [Symbol.iterator].",
      "Puede ser un generador: *[Symbol.iterator]() { ... yield una parte con slice ... }."
    ],
    explanation: "Un generador se gasta: cuando termina, no vuelve a empezar. Pero cada for...of le pide uno nuevo al objeto, llamando a [Symbol.iterator]. Por eso puedes recorrer Paginas todas las veces que quieras.",
    solution: "class Paginas {\n  constructor(items, porPagina) {\n    this.items = items;\n    this.porPagina = porPagina;\n  }\n\n  get total() {\n    return Math.ceil(this.items.length / this.porPagina);\n  }\n\n  *[Symbol.iterator]() {\n    for (let i = 0; i < this.items.length; i += this.porPagina) {\n      yield this.items.slice(i, i + this.porPagina);\n    }\n  }\n}",
    tests: [
      { text: "Reparte los elementos en páginas", run: "return [...new Paginas([1, 2, 3, 4, 5], 2)];", expected: [[1, 2], [3, 4], [5]] },
      { text: "total cuenta las páginas", run: "return [new Paginas([1, 2, 3, 4, 5], 2).total, new Paginas([], 3).total, new Paginas([1, 2], 2).total];", expected: [3, 0, 1] },
      { text: "Se puede recorrer más de una vez", run: "const p = new Paginas([\"a\", \"b\"], 1);\n[...p];\nreturn [...p];", expected: [["a"], ["b"]] },
      { text: "Sin elementos no hay páginas", run: "return [...new Paginas([], 5)];", expected: [] }
    ]
  },
  {
    id: "dias-del-mes", title: "Días del mes", topic: "Fechas", difficulty: "Fácil", since: "2027-01-25",
    fn: "diasDelMes",
    description: "Escribe diasDelMes(anio, mes), que devuelve cuántos días tiene ese mes. Enero es 1 y diciembre es 12. No escribas una lista con los días de cada mes.",
    example: "diasDelMes(2027, 2) // 28\ndiasDelMes(2028, 2) // 29",
    starter: "function diasDelMes(anio, mes) {\n  // Tu código aquí\n}\n",
    hints: [
      "Date conoce los años bisiestos: déjale la cuenta a él.",
      "El día 0 de un mes es el último del mes anterior.",
      "En Date enero es 0, así que new Date(anio, mes, 0) ya es el último día del mes que buscas."
    ],
    explanation: "Los meses de Date empiezan en 0, por eso el número mes, contado desde 1, señala al mes siguiente. Su día 0 es el último del que querías.",
    solution: "function diasDelMes(anio, mes) {\n  return new Date(anio, mes, 0).getDate();\n}",
    tests: [
      { args: [2027, 2], expected: 28 },
      { args: [2028, 2], expected: 29 },
      { args: [2027, 1], expected: 31 },
      { args: [2027, 4], expected: 30 },
      { args: [2027, 12], expected: 31 }
    ]
  },
  {
    id: "sumar-dias", title: "Sumar días a una fecha", topic: "Fechas", difficulty: "Media", since: "2027-01-25",
    fn: "sumarDias",
    description: "Escribe sumarDias(fecha, dias). Recibe una fecha como texto, \"AAAA-MM-DD\", y devuelve en el mismo formato la fecha que resulta de sumar esos días. Si dias es negativo, resta. Tiene que dar lo mismo en cualquier país.",
    example: "sumarDias(\"2027-01-30\", 3)  // \"2027-02-02\"\nsumarDias(\"2027-01-01\", -1) // \"2026-12-31\"",
    starter: "function sumarDias(fecha, dias) {\n  // Tu código aquí\n}\n",
    hints: [
      "new Date(\"2027-01-30\") es la medianoche en UTC. Trabaja siempre en UTC y el país no importa.",
      "setUTCDate acepta números que se pasan del mes: f.setUTCDate(f.getUTCDate() + dias).",
      "toISOString() da \"2027-02-02T00:00:00.000Z\": los primeros 10 caracteres son lo que buscas."
    ],
    explanation: "Mezclar la hora local con UTC es la causa del clásico «sale el día anterior». Con todo en UTC, la cuenta es la misma en todas partes.",
    solution: "function sumarDias(fecha, dias) {\n  const f = new Date(fecha);\n  f.setUTCDate(f.getUTCDate() + dias);\n  return f.toISOString().slice(0, 10);\n}",
    tests: [
      { args: ["2027-01-30", 3], expected: "2027-02-02" },
      { args: ["2027-01-01", -1], expected: "2026-12-31" },
      { args: ["2028-02-28", 1], expected: "2028-02-29" },
      { args: ["2027-05-09", 0], expected: "2027-05-09" },
      { args: ["2027-01-01", 365], expected: "2028-01-01" }
    ]
  },
  {
    id: "calcular-edad", title: "Calcular la edad", topic: "Fechas", difficulty: "Media", since: "2027-01-25",
    fn: "calcularEdad",
    description: "Escribe calcularEdad(nacimiento, hoy), que devuelve los años cumplidos. Las dos fechas son textos \"AAAA-MM-DD\". El día del cumpleaños ya cuenta.",
    example: "calcularEdad(\"2000-06-15\", \"2027-06-14\") // 26\ncalcularEdad(\"2000-06-15\", \"2027-06-15\") // 27",
    starter: "function calcularEdad(nacimiento, hoy) {\n  // Tu código aquí\n}\n",
    hints: [
      "Restar los años casi alcanza. Falta saber si este año ya cumplió.",
      "Dividir los días por 365 falla por los años bisiestos.",
      "El mes y el día son los caracteres del 5 en adelante, \"06-15\", y se pueden comparar como texto."
    ],
    explanation: "La edad es la resta de los años, menos uno si todavía no llegó el cumpleaños. Con fechas en formato AAAA-MM-DD, comparar textos es comparar fechas.",
    solution: "function calcularEdad(nacimiento, hoy) {\n  const anios = Number(hoy.slice(0, 4)) - Number(nacimiento.slice(0, 4));\n  const yaCumplio = hoy.slice(5) >= nacimiento.slice(5);\n  return yaCumplio ? anios : anios - 1;\n}",
    tests: [
      { args: ["2000-06-15", "2027-06-14"], expected: 26 },
      { args: ["2000-06-15", "2027-06-15"], expected: 27 },
      { args: ["2000-06-15", "2027-07-01"], expected: 27 },
      { args: ["1999-12-31", "2000-01-01"], expected: 0 },
      { args: ["2004-02-29", "2027-02-28"], expected: 22 }
    ]
  },
  {
    id: "leer-config", title: "Leer una configuración", topic: "JSON", difficulty: "Media", since: "2027-01-25",
    fn: "leerConfig",
    description: "Escribe leerConfig(texto, porDefecto). texto debería ser el JSON de un objeto. Devuelve un objeto con los valores de porDefecto reemplazados por los del texto. Si el texto está dañado o no es un objeto (null, un número, un array), devuelve los valores por defecto.",
    example: "leerConfig('{\"tema\":\"oscuro\"}', { tema: \"claro\", letra: 14 })\n// { tema: \"oscuro\", letra: 14 }",
    starter: "function leerConfig(texto, porDefecto) {\n  // Tu código aquí\n}\n",
    hints: [
      "JSON.parse lanza un error si el texto está mal: necesitas try y catch.",
      "{ ...porDefecto, ...datos } combina los dos, y gana el segundo.",
      "typeof null y typeof [] dan \"object\": hay que descartarlos aparte, con === null y Array.isArray."
    ],
    explanation: "Que el JSON se pueda leer no quiere decir que tenga la forma que esperas. Lo que llega de fuera se comprueba dos veces: que se lea y que sirva.",
    solution: "function leerConfig(texto, porDefecto) {\n  try {\n    const datos = JSON.parse(texto);\n    if (typeof datos !== \"object\" || datos === null || Array.isArray(datos)) return porDefecto;\n    return { ...porDefecto, ...datos };\n  } catch {\n    return porDefecto;\n  }\n}",
    tests: [
      { args: ["{\"tema\":\"oscuro\"}", { tema: "claro", letra: 14 }], expected: { tema: "oscuro", letra: 14 } },
      { args: ["{tema: oscuro}", { tema: "claro" }], expected: { tema: "claro" } },
      { args: ["null", { a: 1 }], expected: { a: 1 } },
      { args: ["[1, 2]", { a: 1 }], expected: { a: 1 } },
      { args: ["\"hola\"", { a: 1 }], expected: { a: 1 } },
      { args: ["{\"sonido\":false}", { sonido: true }], expected: { sonido: false } }
    ]
  },
  {
    id: "iguales-profundo", title: "Iguales por dentro", topic: "JSON", difficulty: "Difícil", since: "2027-01-25",
    fn: "sonIguales",
    description: "Escribe sonIguales(a, b), que dice si dos valores tienen el mismo contenido. Pueden ser textos, números, booleanos, null, arrays u objetos, unos dentro de otros. El orden de las propiedades de un objeto no importa; el de un array, sí. No uses JSON.",
    example: "sonIguales({ a: 1, b: [2] }, { b: [2], a: 1 }) // true\nsonIguales([1, 2], [2, 1])                    // false",
    starter: "function sonIguales(a, b) {\n  // Tu código aquí\n}\n",
    hints: [
      "Si a === b, ya son iguales. Si alguno no es un objeto, o es null, y no son ===, son distintos.",
      "Dos objetos son iguales si tienen la misma cantidad de claves y cada clave de uno está en el otro con un valor igual.",
      "Para comparar los valores de dentro, la función se llama a sí misma. Un array y un objeto nunca son iguales, aunque tengan las mismas claves."
    ],
    rules: [{ type: "forbid", pattern: "\\bJSON\\b", message: "Resuélvelo comparando los valores, sin JSON." }],
    explanation: "Con JSON.stringify, { a: 1, b: 2 } y { b: 2, a: 1 } dan textos distintos aunque tengan lo mismo. Comparar propiedad por propiedad ignora el orden, y se detiene en cuanto encuentra una diferencia.",
    solution: "function sonIguales(a, b) {\n  if (a === b) return true;\n  if (typeof a !== \"object\" || typeof b !== \"object\" || a === null || b === null) return false;\n  if (Array.isArray(a) !== Array.isArray(b)) return false;\n  const claves = Object.keys(a);\n  if (claves.length !== Object.keys(b).length) return false;\n  return claves.every(k => Object.hasOwn(b, k) && sonIguales(a[k], b[k]));\n}",
    tests: [
      { args: [{ a: 1, b: [2] }, { b: [2], a: 1 }], expected: true },
      { args: [[1, 2], [2, 1]], expected: false },
      { args: [null, {}], expected: false },
      { args: [{ a: 1 }, { a: 1, b: 2 }], expected: false },
      { args: [[], {}], expected: false },
      { args: [{ x: { y: { z: "ok" } } }, { x: { y: { z: "ok" } } }], expected: true },
      { args: [{ x: { y: { z: 1 } } }, { x: { y: { z: "1" } } }], expected: false }
    ]
  },
  {
    id: "en-calma", title: "Esperar la calma", topic: "Bucle de eventos", difficulty: "Difícil", since: "2027-01-25",
    fn: "enCalma", async: true,
    description: "Escribe enCalma(fn, ms), que devuelve una función. Al llamarla varias veces seguidas, fn se ejecuta una sola vez: cuando pasan ms milisegundos sin llamadas nuevas, y con los argumentos de la última.",
    example: "const buscar = enCalma(pedirDatos, 300);\nbuscar(\"j\"); buscar(\"ja\"); buscar(\"jav\");\n// 300 ms después: pedirDatos(\"jav\"), una vez",
    starter: "function enCalma(fn, ms) {\n  // Tu código aquí\n}\n",
    hints: [
      "Cada llamada pone un temporizador con setTimeout.",
      "Antes de poner uno nuevo hay que cancelar el anterior, con clearTimeout.",
      "El número del temporizador se guarda en una variable de enCalma, para recordarlo entre llamadas."
    ],
    explanation: "Se llama debounce, y está en casi todos los buscadores. Cada llamada cancela la anterior: solo sobrevive la que nadie interrumpe.",
    solution: "function enCalma(fn, ms) {\n  let id;\n  return (...args) => {\n    clearTimeout(id);\n    id = setTimeout(() => fn(...args), ms);\n  };\n}",
    tests: [
      { text: "Tres llamadas seguidas: solo cuenta la última", run: "const vistos = [];\nconst f = enCalma(x => vistos.push(x), 20);\nf(\"j\");\nf(\"ja\");\nf(\"jav\");\nawait new Promise(r => setTimeout(r, 80));\nreturn vistos;", expected: ["jav"] },
      { text: "No se ejecuta al momento", run: "const vistos = [];\nconst f = enCalma(x => vistos.push(x), 10);\nf(1);\nreturn vistos;", expected: [] },
      { text: "Dos llamadas separadas se ejecutan las dos", run: "const vistos = [];\nconst f = enCalma((a, b) => vistos.push(a + b), 10);\nf(1, 2);\nawait new Promise(r => setTimeout(r, 60));\nf(3, 4);\nawait new Promise(r => setTimeout(r, 60));\nreturn vistos;", expected: [3, 7] },
      { text: "Cada función creada espera por su cuenta", run: "const vistos = [];\nconst a = enCalma(() => vistos.push(\"a\"), 10), b = enCalma(() => vistos.push(\"b\"), 25);\na();\nb();\nawait new Promise(r => setTimeout(r, 80));\nreturn vistos;", expected: ["a", "b"] }
    ]
  },
  {
    id: "compartir-pedido", title: "Un solo pedido a la vez", topic: "Bucle de eventos", difficulty: "Difícil", since: "2027-01-25",
    fn: "compartir", async: true,
    description: "Escribe compartir(pedir). pedir es una función que devuelve una promesa. compartir devuelve otra función: si la llaman mientras un pedido sigue en marcha, no hace otro, sino que devuelve el mismo. Cuando termina, bien o mal, la próxima llamada vuelve a pedir.",
    example: "const cargar = compartir(() => fetch(\"/perfil\"));\ncargar(); cargar(); // un solo fetch",
    starter: "function compartir(pedir) {\n  // Tu código aquí\n}\n",
    hints: [
      "Guarda la promesa en marcha en una variable. Si hay una, devuélvela.",
      "Cuando termine hay que olvidarla, y también si falla.",
      "finally se ejecuta en los dos casos: enCurso = pedir().finally(() => { enCurso = null; })."
    ],
    explanation: "Una promesa se puede esperar desde varios lugares a la vez, y todos reciben el mismo resultado. Así, tres partes de una pantalla que piden lo mismo hacen un solo viaje.",
    solution: "function compartir(pedir) {\n  let enCurso = null;\n  return () => {\n    if (!enCurso) {\n      enCurso = pedir().finally(() => { enCurso = null; });\n    }\n    return enCurso;\n  };\n}",
    tests: [
      { text: "Tres llamadas a la vez hacen un solo pedido", run: "let veces = 0;\nconst cargar = compartir(async () => { veces++; await new Promise(r => setTimeout(r, 10)); return \"ok\"; });\nconst todos = await Promise.all([cargar(), cargar(), cargar()]);\nreturn [todos, veces];", expected: [["ok", "ok", "ok"], 1] },
      { text: "Cuando termina, la próxima vuelve a pedir", run: "let veces = 0;\nconst cargar = compartir(async () => ++veces);\nconst primero = await cargar();\nconst segundo = await cargar();\nreturn [primero, segundo];", expected: [1, 2] },
      { text: "Si falla, la próxima también vuelve a pedir", run: "let veces = 0;\nconst cargar = compartir(async () => { if (++veces === 1) throw new Error(\"sin red\"); return \"ok\"; });\nconst primero = await cargar().catch(e => e.message);\nreturn [primero, await cargar()];", expected: ["sin red", "ok"] }
    ]
  },
  {
    id: "primer-fallo", title: "El primer caso que falla", topic: "Pruebas", difficulty: "Fácil", since: "2027-01-25",
    fn: "primerFallo",
    description: "Escribe primerFallo(fn, casos). Cada caso es { entrada, esperado }. Prueba fn con cada entrada y devuelve la primera cuyo resultado no es el esperado. Si todas están bien, devuelve null.",
    example: "const doble = n => n + n;\nprimerFallo(doble, [{ entrada: 2, esperado: 4 }]) // null",
    starter: "function primerFallo(fn, casos) {\n  // Tu código aquí\n}\n",
    hints: [
      "Recorre los casos y compara fn(caso.entrada) con caso.esperado.",
      "En cuanto uno no coincide, devuelve su entrada: return corta el bucle.",
      "El return null va después del bucle, no dentro."
    ],
    explanation: "Es el corazón de cualquier herramienta de test: entradas conocidas, resultados esperados y una comparación. Devolver la entrada que falla ahorra buscarla.",
    solution: "function primerFallo(fn, casos) {\n  for (const { entrada, esperado } of casos) {\n    if (fn(entrada) !== esperado) return entrada;\n  }\n  return null;\n}",
    tests: [
      { text: "Todos los casos están bien", run: "return primerFallo(n => n + n, [{ entrada: 2, esperado: 4 }, { entrada: 5, esperado: 10 }]);", expected: null },
      { text: "Devuelve la entrada del primero que falla", run: "return primerFallo(n => n * n, [{ entrada: 2, esperado: 4 }, { entrada: 3, esperado: 6 }, { entrada: 4, esperado: 8 }]);", expected: 3 },
      { text: "Se detiene en el primer fallo", run: "let veces = 0;\nprimerFallo(() => { veces++; return 0; }, [{ entrada: 1, esperado: 1 }, { entrada: 2, esperado: 2 }]);\nreturn veces;", expected: 1 },
      { text: "Sin casos no hay fallos", run: "return primerFallo(t => t.length, []);", expected: null }
    ]
  },
  {
    id: "mini-tests", title: "Tu propio corredor de tests", topic: "Pruebas", difficulty: "Media", since: "2027-01-25",
    fn: "correr",
    description: "Escribe correr(tests). Cada test es { nombre, fn }. Un test pasa si fn termina, y falla si lanza un error. Devuelve { pasaron, fallaron }: pasaron es cuántos pasaron, y fallaron, un array de textos \"nombre: mensaje del error\". Un test que falla no detiene a los demás.",
    example: "correr([{ nombre: \"suma\", fn: () => {} }])\n// { pasaron: 1, fallaron: [] }",
    starter: "function correr(tests) {\n  // Tu código aquí\n}\n",
    hints: [
      "El try y el catch van dentro del bucle, para que cada test falle por separado.",
      "Si fn() no lanza nada, suma uno.",
      "En el catch, agrega nombre + \": \" + error.message."
    ],
    explanation: "Así funcionan por dentro Vitest o Jest: ejecutan cada función y miran si lanzó un error. El try dentro del bucle es lo que permite ver todos los fallos juntos.",
    solution: "function correr(tests) {\n  let pasaron = 0;\n  const fallaron = [];\n  for (const { nombre, fn } of tests) {\n    try {\n      fn();\n      pasaron++;\n    } catch (error) {\n      fallaron.push(nombre + \": \" + error.message);\n    }\n  }\n  return { pasaron, fallaron };\n}",
    tests: [
      { text: "Dos tests que pasan, devuelvan lo que devuelvan", run: "return correr([{ nombre: \"a\", fn: () => {} }, { nombre: \"b\", fn: () => 5 }]);", expected: { pasaron: 2, fallaron: [] } },
      { text: "Uno falla y el siguiente se ejecuta igual", run: "return correr([{ nombre: \"mal\", fn: () => { throw new Error(\"daba 3\"); } }, { nombre: \"bien\", fn: () => {} }]);", expected: { pasaron: 1, fallaron: ["mal: daba 3"] } },
      { text: "Sin tests", run: "return correr([]);", expected: { pasaron: 0, fallaron: [] } },
      { text: "Dos que fallan se cuentan los dos", run: "return correr([{ nombre: \"x\", fn: () => null.y }, { nombre: \"z\", fn: () => { throw new Error(\"no\"); } }]).fallaron.length;", expected: 2 }
    ]
  },
  {
    id: "crear-historial", title: "Deshacer y rehacer", topic: "Pilas y grafos", difficulty: "Media", since: "2027-01-25",
    fn: "crearHistorial",
    description: "Escribe crearHistorial(inicial), que devuelve un objeto con cuatro métodos: ver() da el texto actual, escribir(texto) lo reemplaza, deshacer() vuelve al anterior y rehacer() recupera lo que se deshizo. Si no hay nada que deshacer o rehacer, no pasa nada. Al escribir algo nuevo ya no se puede rehacer.",
    example: "const h = crearHistorial(\"\");\nh.escribir(\"a\"); h.escribir(\"ab\");\nh.deshacer();\nh.ver() // \"a\"",
    starter: "function crearHistorial(inicial) {\n  // Tu código aquí\n}\n",
    hints: [
      "Son dos pilas: lo anterior y lo deshecho. Y una variable con el texto actual.",
      "Al deshacer, el actual pasa a la pila de rehacer y se saca el último de la de anteriores. Rehacer es lo mismo al revés.",
      "Antes de sacar, comprueba que la pila no esté vacía. Al escribir, vacía la de rehacer."
    ],
    explanation: "Dos pilas alcanzan para el Ctrl+Z de cualquier editor. Escribir vacía la de rehacer porque ese futuro ya no existe.",
    solution: "function crearHistorial(inicial) {\n  let actual = inicial;\n  const antes = [];\n  let despues = [];\n  return {\n    ver: () => actual,\n    escribir(texto) {\n      antes.push(actual);\n      actual = texto;\n      despues = [];\n    },\n    deshacer() {\n      if (!antes.length) return;\n      despues.push(actual);\n      actual = antes.pop();\n    },\n    rehacer() {\n      if (!despues.length) return;\n      antes.push(actual);\n      actual = despues.pop();\n    }\n  };\n}",
    tests: [
      { text: "Deshacer vuelve al texto anterior", run: "const h = crearHistorial(\"\");\nh.escribir(\"a\");\nh.escribir(\"ab\");\nh.deshacer();\nreturn h.ver();", expected: "a" },
      { text: "Sin nada que deshacer, no cambia", run: "const h = crearHistorial(\"x\");\nh.deshacer();\nconst igual = h.ver();\nh.rehacer();\nreturn [igual, h.ver()];", expected: ["x", "x"] },
      { text: "Deshacer dos veces y rehacer una", run: "const h = crearHistorial(1);\nh.escribir(2);\nh.escribir(3);\nh.deshacer();\nh.deshacer();\nh.rehacer();\nreturn h.ver();", expected: 2 },
      { text: "Después de escribir ya no se puede rehacer", run: "const h = crearHistorial(\"a\");\nh.escribir(\"b\");\nh.deshacer();\nh.escribir(\"c\");\nh.rehacer();\nreturn h.ver();", expected: "c" },
      { text: "Funciona también con un texto vacío", run: "const h = crearHistorial(\"a\");\nh.escribir(\"\");\nh.escribir(\"b\");\nh.deshacer();\nh.deshacer();\nreturn h.ver();", expected: "a" }
    ]
  },
  {
    id: "amigos-de-amigos", title: "Personas que quizá conozcas", topic: "Pilas y grafos", difficulty: "Media", since: "2027-01-25",
    fn: "sugerencias",
    description: "red es un objeto: para cada persona, la lista de sus amistades. Escribe sugerencias(red, persona), que devuelve quiénes son amigos de sus amigos, pero todavía no suyos. Sin repetidos, sin incluir a la propia persona y en orden alfabético.",
    example: "const red = { ana: [\"leo\"], leo: [\"ana\", \"eva\"], eva: [\"leo\"] };\nsugerencias(red, \"ana\") // [\"eva\"]",
    starter: "function sugerencias(red, persona) {\n  // Tu código aquí\n}\n",
    hints: [
      "Son dos bucles: por cada amigo, por cada amigo de ese amigo.",
      "Un Set evita los repetidos: dos amigos pueden conocer a la misma persona.",
      "Antes de agregar, descarta a la propia persona y a quienes ya son sus amigos."
    ],
    explanation: "Son los vecinos a dos pasos en un grafo. Las redes sociales ordenan además por cuántos amigos en común hay.",
    solution: "function sugerencias(red, persona) {\n  const amigos = new Set(red[persona]);\n  const encontrados = new Set();\n  for (const amigo of amigos) {\n    for (const otro of red[amigo]) {\n      if (otro !== persona && !amigos.has(otro)) encontrados.add(otro);\n    }\n  }\n  return [...encontrados].sort();\n}",
    tests: [
      { args: [{ ana: ["leo"], leo: ["ana", "eva"], eva: ["leo"] }, "ana"], expected: ["eva"] },
      { args: [{ a: ["b", "c"], b: ["a", "c", "e", "d"], c: ["a", "b", "d"], d: ["b", "c"], e: ["b"] }, "a"], expected: ["d", "e"] },
      { args: [{ sola: [] }, "sola"], expected: [] },
      { args: [{ a: ["b", "c"], b: ["a", "c"], c: ["a", "b"] }, "a"], expected: [] }
    ]
  },
  {
    id: "camino-corto", title: "El camino más corto", topic: "Pilas y grafos", difficulty: "Difícil", since: "2027-01-25",
    fn: "caminoCorto",
    description: "mapa es un objeto: para cada lugar, los lugares a los que se puede ir. Escribe caminoCorto(mapa, desde, hasta), que devuelve un array con el recorrido de menos paradas, incluidos el principio y el final. Si no se puede llegar, devuelve null.",
    example: "caminoCorto({ a: [\"b\"], b: [\"c\"], c: [] }, \"a\", \"c\")\n// [\"a\", \"b\", \"c\"]",
    starter: "function caminoCorto(mapa, desde, hasta) {\n  // Tu código aquí\n}\n",
    hints: [
      "Guarda en una cola los recorridos por explorar. El primero es [desde].",
      "Saca el primero con shift. Si termina en hasta, es la respuesta. Si no, agrega uno nuevo por cada vecino.",
      "Un Set con los lugares ya vistos evita dar vueltas para siempre. Si la cola se vacía, no hay camino."
    ],
    explanation: "Es la búsqueda en anchura: explora primero todo lo que está a un paso, después a dos, y así. Por eso el primer recorrido que llega es el más corto.",
    solution: "function caminoCorto(mapa, desde, hasta) {\n  const cola = [[desde]];\n  const vistos = new Set([desde]);\n  while (cola.length) {\n    const ruta = cola.shift();\n    const lugar = ruta.at(-1);\n    if (lugar === hasta) return ruta;\n    for (const vecino of mapa[lugar]) {\n      if (vistos.has(vecino)) continue;\n      vistos.add(vecino);\n      cola.push([...ruta, vecino]);\n    }\n  }\n  return null;\n}",
    tests: [
      { args: [{ a: ["b"], b: ["c"], c: [] }, "a", "c"], expected: ["a", "b", "c"] },
      { args: [{ a: ["b", "z"], b: ["c"], c: ["z"], z: [] }, "a", "z"], expected: ["a", "z"] },
      { args: [{ a: ["b", "c"], b: ["d"], c: ["e"], e: ["d"], d: [] }, "a", "d"], expected: ["a", "b", "d"] },
      { args: [{ a: ["b"], b: ["a"], x: [] }, "a", "x"], expected: null },
      { args: [{ a: ["b"], b: ["a"] }, "a", "a"], expected: ["a"] },
      { args: [{ a: ["b", "c"], b: ["a", "c", "d"], c: ["a", "b", "e"], d: ["b", "f"], e: ["c"], f: ["d"] }, "a", "f"], expected: ["a", "b", "d", "f"] }
    ]
  },
  {
    id: "negritas", title: "Texto con negritas", topic: "Regex avanzadas", difficulty: "Fácil", since: "2027-02-01",
    fn: "negritas",
    description: "En muchos chats, **así** se escribe en negrita. Escribe negritas(texto), que cambia cada par de asteriscos dobles por las etiquetas <b> y </b>.",
    example: "negritas(\"**a** y **b**\") // \"<b>a</b> y <b>b</b>\"",
    starter: "function negritas(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "El asterisco tiene significado en un patrón: para buscar uno de verdad escribe \\*.",
      "Entre los asteriscos va un grupo, (.+), que en replace se usa como $1.",
      "Con dos negritas en el texto, .+ llega hasta la última. Con .+? se detiene en la primera."
    ],
    explanation: "Por defecto + toma lo más que puede: iría desde los primeros asteriscos hasta los últimos del texto y saldría una sola negrita enorme. Con +? toma lo menos posible y se detiene en el primer cierre.",
    solution: "function negritas(texto) {\n  return texto.replace(/\\*\\*(.+?)\\*\\*/g, \"<b>$1</b>\");\n}",
    tests: [
      { args: ["un **gran** día"], expected: "un <b>gran</b> día" },
      { args: ["**a** y **b**"], expected: "<b>a</b> y <b>b</b>" },
      { args: ["2 * 3 * 4"], expected: "2 * 3 * 4" },
      { args: ["**sin cerrar"], expected: "**sin cerrar" },
      { args: [""], expected: "" }
    ]
  },
  {
    id: "plantilla", title: "Rellenar una plantilla", topic: "Regex avanzadas", difficulty: "Media", since: "2027-02-01",
    fn: "rellenar",
    description: "Escribe rellenar(plantilla, datos), que cambia cada {nombre} por el valor de esa propiedad de datos. Si datos no la tiene, deja el hueco como está.",
    example: "rellenar(\"Hola, {nombre}\", { nombre: \"Ana\" }) // \"Hola, Ana\"",
    starter: "function rellenar(plantilla, datos) {\n  // Tu código aquí\n}\n",
    hints: [
      "El patrón /\\{(\\w+)\\}/g encuentra cada hueco y guarda su nombre en un grupo.",
      "replace acepta una función: recibe todo lo encontrado y después cada grupo.",
      "Un 0 o un texto vacío son valores válidos. Usa Object.hasOwn para saber si la propiedad existe."
    ],
    explanation: "replace acepta una función: la llama con cada hueco que encuentra y usa lo que devuelva. Así puedes mirar si el dato existe antes de decidir. Las herramientas de traducción rellenan sus textos de esta manera.",
    solution: "function rellenar(plantilla, datos) {\n  return plantilla.replace(/\\{(\\w+)\\}/g, (hueco, nombre) =>\n    Object.hasOwn(datos, nombre) ? datos[nombre] : hueco);\n}",
    tests: [
      { args: ["Hola, {nombre}", {"nombre": "Ana"}], expected: "Hola, Ana" },
      { args: ["{a}+{b}={a}{b}", {"a": 1, "b": 2}], expected: "1+2=12" },
      { args: ["Quedan {n}", {"n": 0}], expected: "Quedan 0" },
      { args: ["Hola, {nombre}", {}], expected: "Hola, {nombre}" },
      { args: ["{toString}", {}], expected: "{toString}" }
    ]
  },
  {
    id: "clave-segura", title: "Una clave segura", topic: "Regex avanzadas", difficulty: "Media", since: "2027-02-01",
    fn: "esSegura",
    description: "Escribe esSegura(clave) con una sola expresión regular. Una clave es segura si tiene 8 caracteres o más, al menos una mayúscula de la A a la Z, al menos un número y ningún espacio.",
    example: "esSegura(\"Abcdefg1\") // true\nesSegura(\"abcdefg1\") // false",
    starter: "function esSegura(clave) {\n  // Tu código aquí\n}\n",
    hints: [
      "El orden no importa: la mayúscula y el número pueden estar en cualquier parte. Para eso sirve mirar sin tomar.",
      "(?=.*\\d) comprueba que más adelante haya un número, y vuelve al punto de partida.",
      "Pon las dos comprobaciones después de ^, y al final \\S{8,}$ para el largo y los espacios."
    ],
    explanation: "Cada (?=...) mira hacia delante y comprueba una condición sin moverse del lugar. Por eso se pueden poner varias seguidas, y todas revisan el texto completo. Solo la última parte avanza y comprueba el largo.",
    solution: "function esSegura(clave) {\n  return /^(?=.*[A-Z])(?=.*\\d)\\S{8,}$/.test(clave);\n}",
    tests: [
      { args: ["Abcdefg1"], expected: true },
      { args: ["1aaaaaaZ"], expected: true },
      { args: ["abcdefg1"], expected: false },
      { args: ["Abcdefgh"], expected: false },
      { args: ["Abcd 1efg"], expected: false },
      { args: ["Abc1"], expected: false }
    ]
  },
  {
    id: "separar-miles", title: "Separar los miles", topic: "Regex avanzadas", difficulty: "Difícil", since: "2027-02-01",
    fn: "separarMiles",
    description: "Escribe separarMiles(numero), que recibe un entero y devuelve un texto con un punto cada tres cifras, contando desde el final. Hazlo con una expresión regular, sin toLocaleString ni Intl.",
    example: "separarMiles(1234567) // \"1.234.567\"",
    starter: "function separarMiles(numero) {\n  // Tu código aquí\n}\n",
    hints: [
      "Se trata de insertar un punto en ciertos lugares, no de cambiar cifras. Un patrón puede encontrar un lugar vacío.",
      "Un lugar sirve si lo que sigue, hasta el final, son grupos completos de tres cifras: (?=(\\d{3})+$).",
      "Con /\\B(?=(\\d{3})+$)/g no se inserta al principio: \\B es lo contrario de \\b, un lugar que no es borde de palabra."
    ],
    rules: [{ type: "forbid", pattern: "toLocaleString|\\bIntl\\b", message: "Resuélvelo con una expresión regular, sin toLocaleString ni Intl." }],
    explanation: "El patrón encuentra posiciones, no caracteres: por eso replace inserta sin borrar nada. En una app real, toLocaleString ya lo hace por ti.",
    solution: "function separarMiles(numero) {\n  return String(numero).replace(/\\B(?=(\\d{3})+$)/g, \".\");\n}",
    tests: [
      { args: [1234567], expected: "1.234.567" },
      { args: [999], expected: "999" },
      { args: [1000], expected: "1.000" },
      { args: [-123456], expected: "-123.456" },
      { args: [0], expected: "0" },
      { args: [100200300], expected: "100.200.300" }
    ]
  },
  {
    id: "contar-palabra", title: "Contar una palabra exacta", topic: "Regex avanzadas", difficulty: "Difícil", since: "2027-02-01",
    fn: "contarPalabra",
    description: "Escribe contarPalabra(texto, palabra), que devuelve cuántas veces aparece la palabra completa, sin importar mayúsculas. \"sol\" no cuenta en \"girasol\" ni \"ser\" en \"será\". La palabra puede tener símbolos, como \"c++\".",
    example: "contarPalabra(\"Sol, girasol y sol\", \"sol\") // 2",
    starter: "function contarPalabra(texto, palabra) {\n  // Tu código aquí\n}\n",
    hints: [
      "La palabra llega en una variable: hace falta new RegExp. Antes, pon una barra delante de los símbolos: replace(/[.*+?^${}()|[\\]\\\\]/g, \"\\\\$&\").",
      "\\b no conoce las tildes: para él, \"será\" es \"ser\" y algo más. En su lugar, comprueba que al lado no haya una letra: \\p{L}, con la bandera u.",
      "El patrón es (?<!\\p{L}) + la palabra + (?!\\p{L}), con las banderas \"giu\". Si match no encuentra nada, devuelve null."
    ],
    explanation: "Hay tres trampas: símbolos como + tienen otro significado en una regex y hay que escaparlos, \\b no reconoce las letras con tilde, y match da null cuando no hay ninguna. Un buscador tiene que funcionar con lo que escriba cualquiera.",
    solution: "function contarPalabra(texto, palabra) {\n  const segura = palabra.replace(/[.*+?^${}()|[\\]\\\\]/g, \"\\\\$&\");\n  const patron = new RegExp(\"(?<!\\\\p{L})\" + segura + \"(?!\\\\p{L})\", \"giu\");\n  return (texto.match(patron) ?? []).length;\n}",
    tests: [
      { args: ["Sol, girasol y sol", "sol"], expected: 2 },
      { args: ["será o no ser", "ser"], expected: 1 },
      { args: ["C++ no es C, es c++", "c++"], expected: 2 },
      { args: ["nada", "todo"], expected: 0 },
      { args: ["1x5 y 1.5", "1.5"], expected: 1 }
    ]
  },
  {
    id: "mover-ficha", title: "Mover la ficha", topic: "switch y do…while", difficulty: "Fácil", since: "2027-02-08",
    fn: "moverFicha",
    description: "Una ficha está en un tablero de 5 por 5, con columnas y filas de 0 a 4. Escribe moverFicha(lugar, tecla), que devuelve un objeto nuevo con su columna y su fila. \"ArrowUp\" y \"w\" suben una fila (la 0 es la de arriba), \"ArrowDown\" y \"s\" bajan, \"ArrowLeft\" y \"a\" van a la izquierda y \"ArrowRight\" y \"d\", a la derecha. Si saldría del tablero, o la tecla es otra, se queda donde está. No cambies el objeto que recibes.",
    example: "moverFicha({ columna: 2, fila: 2 }, \"w\") // { columna: 2, fila: 1 }",
    starter: "function moverFicha(lugar, tecla) {\n  // Tu código aquí\n}\n",
    hints: [
      "Dos teclas que hacen lo mismo son dos case seguidos, sin nada entre ellos.",
      "Saca los datos a variables: let { columna, fila } = lugar. Cada case suma o resta 1 y termina con break.",
      "Después del switch, Math.min(4, Math.max(0, fila)) deja el número entre 0 y 4."
    ],
    rules: [{ type: "require", pattern: "\\bswitch\\b", message: "Elige el movimiento con switch." }, { type: "no-mutate", message: "No cambies el objeto lugar: devuelve uno nuevo." }],
    explanation: "Los case seguidos juntan las teclas que hacen lo mismo. Poner el límite una sola vez, al final, evita repetir cuatro comprobaciones casi iguales.",
    solution: "function moverFicha(lugar, tecla) {\n  let { columna, fila } = lugar;\n  switch (tecla) {\n    case \"ArrowUp\":\n    case \"w\":\n      fila--;\n      break;\n    case \"ArrowDown\":\n    case \"s\":\n      fila++;\n      break;\n    case \"ArrowLeft\":\n    case \"a\":\n      columna--;\n      break;\n    case \"ArrowRight\":\n    case \"d\":\n      columna++;\n      break;\n  }\n  const dentro = n => Math.min(4, Math.max(0, n));\n  return { columna: dentro(columna), fila: dentro(fila) };\n}",
    tests: [
      { args: [{"columna":2,"fila":2},"w"], expected: {"columna":2,"fila":1} },
      { args: [{"columna":2,"fila":2},"ArrowDown"], expected: {"columna":2,"fila":3} },
      { args: [{"columna":2,"fila":2},"a"], expected: {"columna":1,"fila":2} },
      { args: [{"columna":2,"fila":2},"ArrowRight"], expected: {"columna":3,"fila":2} },
      { args: [{"columna":1,"fila":3},"ArrowUp"], expected: {"columna":1,"fila":2} },
      { args: [{"columna":1,"fila":3},"s"], expected: {"columna":1,"fila":4} },
      { args: [{"columna":1,"fila":3},"ArrowLeft"], expected: {"columna":0,"fila":3} },
      { args: [{"columna":1,"fila":3},"d"], expected: {"columna":2,"fila":3} },
      { args: [{"columna":0,"fila":0},"ArrowUp"], expected: {"columna":0,"fila":0} },
      { args: [{"columna":0,"fila":1},"a"], expected: {"columna":0,"fila":1} },
      { args: [{"columna":4,"fila":4},"d"], expected: {"columna":4,"fila":4} },
      { args: [{"columna":3,"fila":4},"s"], expected: {"columna":3,"fila":4} },
      { args: [{"columna":3,"fila":1},"Enter"], expected: {"columna":3,"fila":1} }
    ]
  },
  {
    id: "a-binario", title: "Pasar a binario", topic: "switch y do…while", difficulty: "Media", since: "2027-02-08",
    fn: "aBinario",
    description: "Escribe aBinario(n), que recibe un entero de 0 en adelante y devuelve un texto con ese número en binario. Se divide por 2 una y otra vez: los restos, leídos del último al primero, son las cifras. Hazlo sin toString(2).",
    example: "aBinario(6) // \"110\"\naBinario(0) // \"0\"",
    starter: "function aBinario(n) {\n  // Tu código aquí\n}\n",
    hints: [
      "6 dividido 2 da 3 y resto 0; 3 da 1 y resto 1; 1 da 0 y resto 1. Al revés: 110.",
      "El 0 tiene que dar \"0\": hace falta una vuelta aunque n ya sea 0. Para eso está do…while.",
      "En cada vuelta: texto = (n % 2) + texto, y después n = Math.floor(n / 2). Se repite mientras n sea mayor que 0."
    ],
    rules: [{ type: "forbid", pattern: "toString", message: "Hazlo con divisiones, sin toString." }],
    explanation: "Con while, el 0 no daría ninguna vuelta y saldría un texto vacío. Poner cada cifra delante, y no detrás, ahorra dar vuelta el texto al final.",
    solution: "function aBinario(n) {\n  let texto = \"\";\n  do {\n    texto = (n % 2) + texto;\n    n = Math.floor(n / 2);\n  } while (n > 0);\n  return texto;\n}",
    tests: [
      { args: [6], expected: "110" },
      { args: [0], expected: "0" },
      { args: [1], expected: "1" },
      { args: [255], expected: "11111111" },
      { args: [1024], expected: "10000000000" },
      { args: [5000000000], expected: "100101010000001011111001000000000" }
    ]
  },
  {
    id: "congelar-todo", title: "Congelar hasta el fondo", topic: "Propiedades a fondo", difficulty: "Media", since: "2027-02-08",
    fn: "congelarTodo",
    description: "Object.freeze protege solo el primer nivel. Escribe congelarTodo(objeto), que congela el objeto y todos los objetos y arrays que contiene, a cualquier profundidad, y lo devuelve. Un objeto puede contenerse a sí mismo: no debe quedarse dando vueltas.",
    example: "const c = congelarTodo({ colores: [\"azul\"] });\nObject.isFrozen(c.colores) // true",
    starter: "function congelarTodo(objeto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Es un problema que se contiene a sí mismo: congelar un objeto es congelarlo a él y a cada uno de sus valores.",
      "Solo hay que entrar en los valores que son objetos: typeof valor === \"object\" y distinto de null.",
      "Congela primero y recorre después. Si un valor ya está congelado (Object.isFrozen), no vuelvas a entrar: así se cortan los círculos."
    ],
    explanation: "Congelar antes de bajar es lo que evita el bucle infinito: al volver a encontrar el mismo objeto, ya está congelado y se saltea.",
    solution: "function congelarTodo(objeto) {\n  Object.freeze(objeto);\n  for (const valor of Object.values(objeto)) {\n    if (typeof valor === \"object\" && valor !== null && !Object.isFrozen(valor)) {\n      congelarTodo(valor);\n    }\n  }\n  return objeto;\n}",
    tests: [
      { text: "Congela el objeto y lo devuelve", run: "const o = { a: 1 };\nreturn [congelarTodo(o) === o, Object.isFrozen(o)];", expected: [true,true] },
      { text: "También lo que hay dentro", run: "const o = congelarTodo({ a: { b: { c: [1, { d: 2 }] } } });\nreturn [o.a, o.a.b, o.a.b.c, o.a.b.c[1]].map(Object.isFrozen);", expected: [true,true,true,true] },
      { text: "Acepta null y valores simples", run: "const o = congelarTodo({ a: null, b: \"x\", c: 3, d: undefined });\nreturn Object.keys(o);", expected: ["a","b","c","d"] },
      { text: "No se queda dando vueltas en un círculo", run: "const o = { nombre: \"Ana\", amigos: [] };\no.amigos.push(o);\ncongelarTodo(o);\nreturn Object.isFrozen(o.amigos);", expected: true },
      { text: "Un array también", run: "return Object.isFrozen(congelarTodo([[1], [2]])[1]);", expected: true }
    ]
  },
  {
    id: "vigilar-cambios", title: "Avisar de cada cambio", topic: "Propiedades a fondo", difficulty: "Difícil", since: "2027-02-08",
    fn: "vigilar",
    description: "Escribe vigilar(objeto, avisar), que devuelve un Proxy del objeto. Al asignar una propiedad, la guarda y llama a avisar(clave, antes, despues). Si el valor es el mismo que ya tenía, no avisa. Al borrar una propiedad que existía, avisa con despues en undefined. Leer funciona como siempre.",
    example: "const p = vigilar({ puntos: 0 }, (k, a, d) => console.log(k, a, d));\np.puntos = 5; // puntos 0 5",
    starter: "function vigilar(objeto, avisar) {\n  // Tu código aquí\n}\n",
    hints: [
      "new Proxy(objeto, { set(destino, clave, valor) { … } }) atiende las escrituras, y deleteProperty(destino, clave), los borrados.",
      "Guarda el valor anterior antes de escribir. Object.is compara dos valores, también NaN.",
      "Las dos funciones tienen que hacer la operación de verdad y devolver true: usa Reflect.set y Reflect.deleteProperty."
    ],
    explanation: "El Proxy intercepta, pero no hace nada por su cuenta: hay que escribir en el objeto. Si set no devolviera true, en modo estricto la asignación lanzaría un error. Así saben varias librerías qué parte de la pantalla volver a dibujar.",
    solution: "function vigilar(objeto, avisar) {\n  return new Proxy(objeto, {\n    set(destino, clave, valor) {\n      const antes = destino[clave];\n      const bien = Reflect.set(destino, clave, valor);\n      if (!Object.is(antes, valor)) avisar(clave, antes, valor);\n      return bien;\n    },\n    deleteProperty(destino, clave) {\n      const estaba = Object.hasOwn(destino, clave);\n      const antes = destino[clave];\n      const bien = Reflect.deleteProperty(destino, clave);\n      if (estaba) avisar(clave, antes, undefined);\n      return bien;\n    }\n  });\n}",
    tests: [
      { text: "Guarda y avisa", run: "const avisos = [], datos = { puntos: 0 };\nconst p = vigilar(datos, (...a) => avisos.push(a));\np.puntos = 5;\np.puntos += 2;\nreturn [avisos, p.puntos, datos.puntos];", expected: [[["puntos",0,5],["puntos",5,7]],7,7] },
      { text: "Si no cambia, no avisa", run: "let n = 0;\nconst p = vigilar({ a: 1, b: NaN }, () => n++);\np.a = 1;\np.b = NaN;\nreturn n;", expected: 0 },
      { text: "También con propiedades nuevas", run: "const avisos = [];\nconst p = vigilar({}, (...a) => avisos.push(a));\np.nombre = \"Ana\";\nreturn [avisos[0][0], avisos[0][1] === undefined, avisos[0][2]];", expected: ["nombre",true,"Ana"] },
      { text: "Avisa al borrar, solo si existía", run: "const avisos = [];\nconst p = vigilar({ a: 1 }, (k, antes) => avisos.push([k, antes]));\ndelete p.a;\ndelete p.zzz;\nreturn [avisos, \"a\" in p];", expected: [[["a",1]],false] },
      { text: "Se puede usar en modo estricto", run: "\"use strict\";\nconst p = vigilar({ a: 1 }, () => {});\nreturn (() => { \"use strict\"; p.a = 2; p.b = 0; delete p.b; return p; })().a;", expected: 2 }
    ]
  },
  {
    id: "paso-pelota", title: "Una pelota que rebota", topic: "Animación", difficulty: "Media", since: "2027-02-08",
    fn: "paso",
    description: "Escribe paso(pelota, ms, ancho, alto), que devuelve cómo queda la pelota después de ms milisegundos. Tiene x, y y sus velocidades vx, vy en píxeles por segundo. Si se pasa de un borde (menos de 0, o más de ancho o alto), queda justo en ese borde y su velocidad apunta hacia dentro. Devuelve un objeto nuevo.",
    example: "paso({ x: 0, y: 0, vx: 100, vy: 50 }, 100, 300, 200)\n// { x: 10, y: 5, vx: 100, vy: 50 }",
    starter: "function paso({ x, y, vx, vy }, ms, ancho, alto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Distancia = velocidad × tiempo. La velocidad está en segundos y el tiempo llega en milisegundos: divide por 1000.",
      "Lo que pasa en x y en y es lo mismo: escribe una función que reciba posición, velocidad y límite, y úsala dos veces.",
      "Pasado el 0, la velocidad es Math.abs(v); pasado el límite, -Math.abs(v)."
    ],
    explanation: "Tratar cada eje por separado deja una sola regla para los cuatro bordes. Fijar la dirección, en lugar de cambiar el signo, evita que la pelota quede temblando contra la pared.",
    solution: "function paso({ x, y, vx, vy }, ms, ancho, alto) {\n  const avanzar = (lugar, v, limite) => {\n    const nuevo = lugar + v * ms / 1000;\n    if (nuevo < 0) return [0, Math.abs(v)];\n    if (nuevo > limite) return [limite, -Math.abs(v)];\n    return [nuevo, v];\n  };\n  const [x2, vx2] = avanzar(x, vx, ancho);\n  const [y2, vy2] = avanzar(y, vy, alto);\n  return { x: x2, y: y2, vx: vx2, vy: vy2 };\n}",
    tests: [
      { args: [{"x":0,"y":0,"vx":100,"vy":50},100,300,200], expected: {"x":10,"y":5,"vx":100,"vy":50} },
      { args: [{"x":295,"y":50,"vx":100,"vy":0},100,300,200], expected: {"x":300,"y":50,"vx":-100,"vy":0} },
      { args: [{"x":4,"y":50,"vx":-100,"vy":0},100,300,200], expected: {"x":0,"y":50,"vx":100,"vy":0} },
      { args: [{"x":50,"y":198,"vx":0,"vy":40},500,300,200], expected: {"x":50,"y":200,"vx":0,"vy":-40} },
      { args: [{"x":299,"y":1,"vx":80,"vy":-80},1000,300,200], expected: {"x":300,"y":0,"vx":-80,"vy":80} },
      { args: [{"x":330,"y":50,"vx":-10,"vy":0},1000,300,200], expected: {"x":300,"y":50,"vx":-10,"vy":0} },
      { args: [{"x":290,"y":1,"vx":100,"vy":-50}, 100, 300, 200], expected: {"x":300,"y":0,"vx":100,"vy":50} },
      { args: [{"x":1,"y":190,"vx":-50,"vy":100}, 10, 300, 200], expected: {"x":0.5,"y":191,"vx":-50,"vy":100} },
      { args: [{"x":10,"y":190,"vx":-100,"vy":100}, 100, 300, 200], expected: {"x":0,"y":200,"vx":-100,"vy":100} }
    ]
  },
  {
    id: "leer-filtros", title: "Filtros en la dirección", topic: "Direcciones", difficulty: "Media", since: "2027-02-08",
    fn: "leerFiltros",
    description: "Escribe leerFiltros(busqueda), que recibe la parte de una dirección que empieza con ? y devuelve { texto, pagina, tallas }. texto es q sin espacios a los lados, o \"\". pagina es pag si es un entero mayor que 0; si no, 1. tallas es un array con todas las veces que aparece talla, solo S, M o L y sin repetir.",
    example: "leerFiltros(\"?q=camisa+azul&pag=2&talla=M&talla=L\")\n// { texto: \"camisa azul\", pagina: 2, tallas: [\"M\", \"L\"] }",
    starter: "function leerFiltros(busqueda) {\n  // Tu código aquí\n}\n",
    hints: [
      "new URLSearchParams(busqueda) entiende los + y los % por ti. get devuelve null si no está.",
      "Number(null) es 0 y Number(\"abc\"), NaN: ninguno de los dos es un entero mayor que 0. Number.isInteger ayuda.",
      "getAll(\"talla\") da un array. Quédate con las que estén en [\"S\", \"M\", \"L\"] y pásalas por un Set."
    ],
    explanation: "Cualquiera puede escribir cualquier cosa en la barra de direcciones. Al comprobar todo en una sola función, el resto de la app recibe siempre datos que tienen sentido.",
    solution: "function leerFiltros(busqueda) {\n  const p = new URLSearchParams(busqueda);\n  const pagina = Number(p.get(\"pag\"));\n  const tallas = p.getAll(\"talla\").filter(t => [\"S\", \"M\", \"L\"].includes(t));\n  return {\n    texto: (p.get(\"q\") ?? \"\").trim(),\n    pagina: Number.isInteger(pagina) && pagina > 0 ? pagina : 1,\n    tallas: [...new Set(tallas)]\n  };\n}",
    tests: [
      { args: ["?q=camisa+azul&pag=2&talla=M&talla=L"], expected: {"texto":"camisa azul","pagina":2,"tallas":["M","L"]} },
      { args: [""], expected: {"texto":"","pagina":1,"tallas":[]} },
      { args: ["?pag=-2&q=%20pan%20%26%20queso%20"], expected: {"texto":"pan & queso","pagina":1,"tallas":[]} },
      { args: ["?pag=2.5&talla=XL&talla=S&talla=S"], expected: {"texto":"","pagina":1,"tallas":["S"]} },
      { args: ["?pag=dos"], expected: {"texto":"","pagina":1,"tallas":[]} },
      { args: ["?pag=1&q="], expected: {"texto":"","pagina":1,"tallas":[]} }
    ]
  },
  {
    id: "tareas-con-corte", title: "Una tarea que se puede parar", topic: "Cancelar", difficulty: "Media", since: "2027-02-08",
    fn: "procesarTodo",
    async: true,
    description: "Escribe procesarTodo(lista, tarea, signal). Llama a tarea(elemento), que devuelve una promesa, de a un elemento por vez y en orden. Devuelve { hechos, cancelado }: los resultados conseguidos y si se cortó antes de terminar. Si la señal ya está cancelada, no empieza el siguiente elemento, pero sí deja terminar el que está en marcha.",
    example: "const control = new AbortController();\nawait procesarTodo([1, 2], async n => n * 2, control.signal)\n// { hechos: [2, 4], cancelado: false }",
    starter: "async function procesarTodo(lista, tarea, signal) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un for...of con await dentro hace una cosa después de la otra.",
      "signal.aborted dice si ya se pidió cancelar. Míralo al principio de cada vuelta.",
      "Si está cancelada, devuelve en ese momento lo que tengas, con cancelado en true. Al terminar el bucle, con false."
    ],
    explanation: "Cancelar es un aviso, no un corte de luz: tu función elige dónde es seguro parar. Si se canceló durante el último elemento, el trabajo quedó completo y no hay nada que lamentar.",
    solution: "async function procesarTodo(lista, tarea, signal) {\n  const hechos = [];\n  for (const elemento of lista) {\n    if (signal.aborted) return { hechos, cancelado: true };\n    hechos.push(await tarea(elemento));\n  }\n  return { hechos, cancelado: false };\n}",
    tests: [
      { text: "Sin cancelar, hace todo en orden", run: "const orden = [];\nconst r = await procesarTodo([3, 1, 2], async n => {\n  orden.push(\"empieza \" + n);\n  await new Promise(ok => setTimeout(ok, n));\n  orden.push(\"termina \" + n);\n  return n * 2;\n}, new AbortController().signal);\nreturn [r, orden];", expected: [{"hechos":[6,2,4],"cancelado":false},["empieza 3","termina 3","empieza 1","termina 1","empieza 2","termina 2"]] },
      { text: "Al cancelar, termina el que está en marcha y para", run: "const control = new AbortController();\nreturn await procesarTodo([1, 2, 3, 4], async n => {\n  if (n === 2) control.abort();\n  await null;\n  return n;\n}, control.signal);", expected: {"hechos":[1,2],"cancelado":true} },
      { text: "Cancelado desde antes, no hace nada", run: "const control = new AbortController();\ncontrol.abort();\nlet n = 0;\nconst r = await procesarTodo([1, 2], async () => n++, control.signal);\nreturn [r, n];", expected: [{"hechos":[],"cancelado":true},0] },
      { text: "Si se cancela en el último, está completo", run: "const control = new AbortController();\nreturn await procesarTodo([1, 2], async n => {\n  if (n === 2) control.abort();\n  return n;\n}, control.signal);", expected: {"hechos":[1,2],"cancelado":false} },
      { text: "Un error de la tarea llega a quien llamó", run: "try {\n  await procesarTodo([1], async () => { throw new Error(\"falló\"); }, new AbortController().signal);\n  return \"nada\";\n} catch (e) { return e.message; }", expected: "falló" }
    ]
  },
  {
    id: "leer-cookie", title: "Buscar una cookie", topic: "Cookies", difficulty: "Media", since: "2027-02-08",
    fn: "leerCookie",
    description: "Escribe leerCookie(cookies, nombre). cookies es un texto como el de document.cookie: pares nombre=valor separados por \"; \". Devuelve el valor de esa cookie, ya decodificado, o null si no está. El nombre tiene que coincidir entero, y el valor puede tener un =.",
    example: "leerCookie(\"tema=oscuro; ciudad=S%C3%A3o%20Paulo\", \"ciudad\") // \"São Paulo\"",
    starter: "function leerCookie(cookies, nombre) {\n  // Tu código aquí\n}\n",
    hints: [
      "Separa los pares con split(\"; \") y busca el que empieza por nombre + \"=\".",
      "Buscar el nombre en el texto entero falla: \"tema\" también está dentro de \"subtema=…\".",
      "El valor es lo que sigue a ese =: par.slice(nombre.length + 1). Después, decodeURIComponent."
    ],
    explanation: "startsWith con el = incluido evita confundir nombres parecidos, y cortar por la posición conserva los = que haya en el valor.",
    solution: "function leerCookie(cookies, nombre) {\n  const inicio = nombre + \"=\";\n  const par = cookies.split(\"; \").find(p => p.startsWith(inicio));\n  return par === undefined ? null : decodeURIComponent(par.slice(inicio.length));\n}",
    tests: [
      { args: ["tema=oscuro; ciudad=S%C3%A3o%20Paulo","ciudad"], expected: "São Paulo" },
      { args: ["tema=oscuro; ciudad=Lima","tema"], expected: "oscuro" },
      { args: ["subtema=uno; tema=dos","tema"], expected: "dos" },
      { args: ["tema2=uno","tema"], expected: null },
      { args: ["codigo=abc==; otra=1","codigo"], expected: "abc==" },
      { args: ["vacia=","vacia"], expected: "" },
      { args: ["","tema"], expected: null },
      { args: ["ultima=tema=1","tema"], expected: null }
    ]
  },
  {
    id: "esperas-reconexion", title: "Cuánto esperar para reconectar", topic: "Tiempo real", difficulty: "Fácil", since: "2027-02-08",
    fn: "esperas",
    description: "Al cortarse la conexión se intenta otra vez, esperando cada vez el doble. Escribe esperas(intentos, primera, maximo), que devuelve un array con los milisegundos de espera antes de cada intento. Ninguna espera supera el máximo.",
    example: "esperas(5, 500, 3000) // [500, 1000, 2000, 3000, 3000]",
    starter: "function esperas(intentos, primera, maximo) {\n  // Tu código aquí\n}\n",
    hints: [
      "Cada espera es la anterior por 2, y la primera ya la tienes.",
      "Array.from({ length: intentos }, (_, i) => …) arma la lista. La espera i es primera por 2 elevado a i.",
      "Math.min entre esa cuenta y el máximo."
    ],
    explanation: "Duplicar la espera da intentos rápidos si el corte fue un instante, y no insiste en vano si el servidor está caído. El máximo evita que, tras una hora, la siguiente espera sea de otra hora.",
    solution: "function esperas(intentos, primera, maximo) {\n  return Array.from({ length: intentos }, (_, i) => Math.min(primera * 2 ** i, maximo));\n}",
    tests: [
      { args: [5,500,3000], expected: [500,1000,2000,3000,3000] },
      { args: [0,500,3000], expected: [] },
      { args: [1,100,1000], expected: [100] },
      { args: [4,250,2000], expected: [250,500,1000,2000] },
      { args: [2,5000,1000], expected: [1000,1000] }
    ]
  },
  {
    id: "js-modulos-registro", title: "Resolver importaciones entre módulos", topic: "Módulos ES", difficulty: "Media", since: "2027-02-09",
    fn: "ordenDeCarga",
    conceptos: ["objetos-recorrer", "recursion"],
    description: "Un empaquetador de módulos ES recibe un mapa `dependencias` donde cada clave es un módulo y su valor es la lista de módulos que importa. Escribe `ordenDeCarga(dependencias, entrada)` que devuelva un array con los módulos en el orden en que deben cargarse (primero las dependencias, al final `entrada`, sin repetidos). Si detecta un ciclo de importación, devuelve `null`.",
    example: "ordenDeCarga({ app: ['api'], api: ['config'], config: [] }, 'app') // ['config', 'api', 'app']",
    starter: "function ordenDeCarga(dependencias, entrada) {\n  // Tu código aquí\n}\n",
    hints: [
      "Usa dos conjuntos: uno para módulos ya cargados (visitados) y otro para los que están actualmente en curso (enCurso).",
      "Si al recorrer una dependencia ya está en enCurso, existe una importación circular y debes devolver null.",
      "Después de cargar todas las dependencias de un módulo, sácalo de enCurso, agrégalo a visitados y añádelo al array resultado."
    ],
    explanation: "Los bundlers y cargadores de módulos ES construyen un grafo de dependencias en orden post-orden para evaluar cada archivo antes que los que lo importan, y detectan ciclos con el conjunto de nodos activos.",
    solution: "function ordenDeCarga(dependencias, entrada) {\n  const orden = [], visitados = new Set(), enCurso = new Set();\n  function cargar(mod) {\n    if (enCurso.has(mod)) return false;\n    if (visitados.has(mod)) return true;\n    enCurso.add(mod);\n    for (const dep of dependencias[mod] || []) {\n      if (!cargar(dep)) return false;\n    }\n    enCurso.delete(mod);\n    visitados.add(mod);\n    orden.push(mod);\n    return true;\n  }\n  return cargar(entrada) ? orden : null;\n}",
    tests: [
      { args: [{ app: ["api"], api: ["config"], config: [] }, "app"], expected: ["config", "api", "app"] },
      { args: [{ app: ["ui", "api"], ui: ["tema"], api: ["tema"], tema: [] }, "app"], expected: ["tema", "ui", "api", "app"] },
      { args: [{ a: ["b"], b: ["a"] }, "a"], expected: null },
      { args: [{ solo: [] }, "solo"], expected: ["solo"] }
    ]
  },
  {
    id: "js-dispositivo-estado", title: "Adaptar la app al teléfono", topic: "Usar el teléfono", difficulty: "Fácil", since: "2027-02-09",
    fn: "perfilDispositivo",
    conceptos: ["condiciones", "valores-por-defecto"],
    description: "Las APIs del dispositivo devuelven un objeto `info` con campos opcionales: `bateria` (0 a 1), `cargando` (boolean), `enLinea` (boolean) y `movimientoReducido` (boolean). Escribe `perfilDispositivo(info)` que devuelva `{ ahorroEnergia, animaciones, sincronizar }`: `ahorroEnergia` es `true` si `bateria < 0.2` y no está cargando; `animaciones` es `false` si `movimientoReducido` o `ahorroEnergia`; `sincronizar` es `true` solo si `enLinea` es `true` y no está en `ahorroEnergia`. Valores omitidos se asumen favorables (`bateria = 1`, `cargando = false`, `enLinea = true`, `movimientoReducido = false`).",
    example: "perfilDispositivo({ bateria: 0.15, cargando: false }) // { ahorroEnergia: true, animaciones: false, sincronizar: false }",
    starter: "function perfilDispositivo(info = {}) {\n  // Tu código aquí\n}\n",
    hints: [
      "Desestructura info con valores por defecto: const { bateria = 1, cargando = false, enLinea = true, movimientoReducido = false } = info || {};",
      "Calcula primero ahorroEnergia = bateria < 0.2 && !cargando.",
      "Con ahorroEnergia ya resuelto, animaciones y sincronizar son dos expresiones booleanas directas."
    ],
    explanation: "Leer capacidades del dispositivo de forma defensiva permite degradar animaciones y descargas en segundo plano cuando falta batería o el usuario prefiere menos movimiento, sin fallar si alguna API no está disponible.",
    solution: "function perfilDispositivo(info = {}) {\n  const { bateria = 1, cargando = false, enLinea = true, movimientoReducido = false } = info || {};\n  const ahorroEnergia = bateria < 0.2 && !cargando;\n  const animaciones = !movimientoReducido && !ahorroEnergia;\n  const sincronizar = enLinea && !ahorroEnergia;\n  return { ahorroEnergia, animaciones, sincronizar };\n}",
    tests: [
      { args: [{ bateria: 0.15, cargando: false }], expected: { ahorroEnergia: true, animaciones: false, sincronizar: false } },
      { args: [{ bateria: 0.1, cargando: true, enLinea: true }], expected: { ahorroEnergia: false, animaciones: true, sincronizar: true } },
      { args: [{ movimientoReducido: true, enLinea: false }], expected: { ahorroEnergia: false, animaciones: false, sincronizar: false } },
      { args: [{}], expected: { ahorroEnergia: false, animaciones: true, sincronizar: true } }
    ]
  }
);
