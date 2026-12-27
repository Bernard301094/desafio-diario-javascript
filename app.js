"use strict";
/* Desafío Diario JavaScript — versión independiente, sin dependencias.
   El desafío del día se elige por fecha (America/Sao_Paulo) y el progreso
   se guarda en localStorage. Modo tutor: pistas progresivas, sin solución
   completa de entrada. */

const EXERCISES = [
  {
    id: "suma-pares", title: "Suma de números pares", topic: "Arrays y bucles", difficulty: "Fácil",
    fn: "sumaPares",
    description: "Escribí una función sumaPares(numeros) que reciba un array de números y devuelva la suma de solo los números pares. Si no hay pares, devolvé 0.",
    example: "sumaPares([1, 2, 3, 4, 6])  // 12\nsumaPares([1, 3, 5])        // 0",
    starter: "function sumaPares(numeros) {\n  // Tu código acá\n}\n",
    hints: [
      "Recorré el array con un for...of y acumulá en una variable que empiece en 0.",
      "Un número es par si numero % 2 === 0. El operador % devuelve el resto de la división.",
      "Estructura: let total = 0; por cada n, si n % 2 === 0, total += n; al final return total."
    ],
    explanation: "Se recorre el array una sola vez acumulando solo los valores cuyo resto al dividir por 2 es 0. Complejidad O(n).",
    solution: "function sumaPares(numeros) {\n  let total = 0;\n  for (const n of numeros) {\n    if (n % 2 === 0) total += n;\n  }\n  return total;\n}",
    tests: [
      { args: [[1, 2, 3, 4, 6]], expected: 12 },
      { args: [[1, 3, 5]], expected: 0 },
      { args: [[]], expected: 0 },
      { args: [[-2, -3, 10]], expected: 8 }
    ]
  },
  {
    id: "contar-vocales", title: "Contar vocales", topic: "Strings", difficulty: "Fácil",
    fn: "contarVocales",
    description: "Escribí contarVocales(texto) que devuelva cuántas vocales (a, e, i, o, u, sin importar mayúsculas) tiene el texto.",
    example: "contarVocales(\"Hola Mundo\")  // 4\ncontarVocales(\"xyz\")         // 0",
    starter: "function contarVocales(texto) {\n  // Tu código acá\n}\n",
    hints: [
      "Pasá el texto a minúsculas con toLowerCase() para no duplicar comparaciones.",
      "Guardá las vocales en un string \"aeiou\" y usá includes() por cada letra.",
      "Recorré cada carácter, y si \"aeiou\".includes(letra), sumá 1 al contador."
    ],
    explanation: "Al normalizar a minúsculas, alcanza con verificar cada carácter contra el conjunto de vocales. Complejidad O(n).",
    solution: "function contarVocales(texto) {\n  let total = 0;\n  for (const letra of texto.toLowerCase()) {\n    if (\"aeiou\".includes(letra)) total++;\n  }\n  return total;\n}",
    tests: [
      { args: ["Hola Mundo"], expected: 4 },
      { args: ["xyz"], expected: 0 },
      { args: ["AEIOU"], expected: 5 },
      { args: [""], expected: 0 }
    ]
  },
  {
    id: "invertir-texto", title: "Invertir un texto", topic: "Strings", difficulty: "Fácil",
    fn: "invertirTexto",
    description: "Escribí invertirTexto(texto) que devuelva el texto al revés, carácter por carácter.",
    example: "invertirTexto(\"hola\")       // \"aloh\"\ninvertirTexto(\"JavaScript\") // \"tpircSavaJ\"",
    starter: "function invertirTexto(texto) {\n  // Tu código acá\n}\n",
    hints: [
      "Un string se puede convertir en array de caracteres con split(\"\").",
      "Los arrays tienen un método reverse() que invierte el orden.",
      "Combiná: split(\"\") → reverse() → join(\"\") para volver a unir en un string."
    ],
    explanation: "split separa en caracteres, reverse invierte el array y join lo vuelve a unir. También se puede hacer con un bucle desde el final.",
    solution: "function invertirTexto(texto) {\n  return texto.split(\"\").reverse().join(\"\");\n}",
    tests: [
      { args: ["hola"], expected: "aloh" },
      { args: ["JavaScript"], expected: "tpircSavaJ" },
      { args: [""], expected: "" },
      { args: ["a"], expected: "a" }
    ]
  },
  {
    id: "es-palindromo", title: "¿Es palíndromo?", topic: "Strings", difficulty: "Fácil",
    fn: "esPalindromo",
    description: "Escribí esPalindromo(texto) que devuelva true si el texto se lee igual de izquierda a derecha que al revés. Ignorá mayúsculas y espacios.",
    example: "esPalindromo(\"Anita lava la tina\") // true\nesPalindromo(\"hola\")               // false",
    starter: "function esPalindromo(texto) {\n  // Tu código acá\n}\n",
    hints: [
      "Primero limpiá el texto: minúsculas y sin espacios (replaceAll(\" \", \"\") o una expresión regular).",
      "Compará el texto limpio con su versión invertida.",
      "Si limpio === limpio.split(\"\").reverse().join(\"\"), es palíndromo."
    ],
    explanation: "Se normaliza el texto (minúsculas, sin espacios) y se compara con su inverso. Si coinciden, se lee igual en ambos sentidos.",
    solution: "function esPalindromo(texto) {\n  const limpio = texto.toLowerCase().replaceAll(\" \", \"\");\n  return limpio === limpio.split(\"\").reverse().join(\"\");\n}",
    tests: [
      { args: ["Anita lava la tina"], expected: true },
      { args: ["hola"], expected: false },
      { args: ["oso"], expected: true },
      { args: ["Reconocer"], expected: true }
    ]
  },
  {
    id: "numero-mayor", title: "El número mayor", topic: "Arrays y bucles", difficulty: "Fácil",
    fn: "numeroMayor",
    description: "Escribí numeroMayor(numeros) que devuelva el número más grande del array. Podés asumir que el array tiene al menos un elemento. No uses Math.max con spread: hacelo con un bucle.",
    example: "numeroMayor([3, 9, 2, 7]) // 9\nnumeroMayor([-5, -1, -8]) // -1",
    starter: "function numeroMayor(numeros) {\n  // Tu código acá\n}\n",
    hints: [
      "Empezá suponiendo que el mayor es el primer elemento: let mayor = numeros[0].",
      "Recorré el resto y, si un número supera al mayor actual, actualizalo.",
      "Al terminar el bucle, mayor guarda el valor más grande. Devolvelo."
    ],
    rules: [
      { type: "forbid", pattern: "Math\\s*\\.\\s*max\\s*(\\(\\s*\\.\\.\\.|\\.\\s*apply)", message: "No uses Math.max con spread." },
      { type: "loop", message: "Resolvelo con un bucle (for, while o forEach)." }
    ],
    explanation: "Se mantiene un 'campeón' provisional y se lo reemplaza cada vez que aparece un valor mayor. Una sola pasada: O(n).",
    solution: "function numeroMayor(numeros) {\n  let mayor = numeros[0];\n  for (const n of numeros) {\n    if (n > mayor) mayor = n;\n  }\n  return mayor;\n}",
    tests: [
      { args: [[3, 9, 2, 7]], expected: 9 },
      { args: [[-5, -1, -8]], expected: -1 },
      { args: [[42]], expected: 42 },
      { args: [[1, 2, 3, 4]], expected: 4 }
    ]
  },
  {
    id: "filtrar-positivos", title: "Filtrar positivos", topic: "Arrays y métodos", difficulty: "Fácil",
    fn: "filtrarPositivos",
    description: "Escribí filtrarPositivos(numeros) que devuelva un nuevo array solo con los números mayores que 0, en el mismo orden.",
    example: "filtrarPositivos([-2, 0, 5, -1, 3]) // [5, 3]",
    starter: "function filtrarPositivos(numeros) {\n  // Tu código acá\n}\n",
    hints: [
      "El método filter() crea un array nuevo con los elementos que cumplen una condición.",
      "filter recibe una función que devuelve true o false por cada elemento.",
      "Probá: return numeros.filter(n => n > 0);"
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devolvé uno nuevo." }],
    explanation: "filter recorre el array y conserva los elementos para los que la función devuelve true, sin modificar el original.",
    solution: "function filtrarPositivos(numeros) {\n  return numeros.filter(n => n > 0);\n}",
    tests: [
      { args: [[-2, 0, 5, -1, 3]], expected: [5, 3] },
      { args: [[-1, -2]], expected: [] },
      { args: [[1, 2]], expected: [1, 2] }
    ]
  },
  {
    id: "frecuencia", title: "Contar frecuencias", topic: "Objetos", difficulty: "Media",
    fn: "contarFrecuencias",
    description: "Escribí contarFrecuencias(items) que devuelva un objeto donde cada clave es un elemento del array y su valor es cuántas veces aparece.",
    example: "contarFrecuencias([\"a\", \"b\", \"a\"]) // { a: 2, b: 1 }",
    starter: "function contarFrecuencias(items) {\n  // Tu código acá\n}\n",
    hints: [
      "Empezá con un objeto vacío: const conteo = {};",
      "Por cada item, si todavía no existe la clave, vale undefined: usá (conteo[item] || 0) + 1.",
      "Asigná conteo[item] = (conteo[item] || 0) + 1 en cada vuelta y devolvé conteo."
    ],
    explanation: "El objeto actúa como tabla de conteo: cada clave acumula sus apariciones. Es la base de muchos algoritmos con hash.",
    solution: "function contarFrecuencias(items) {\n  const conteo = {};\n  for (const item of items) {\n    conteo[item] = (conteo[item] || 0) + 1;\n  }\n  return conteo;\n}",
    tests: [
      { args: [["a", "b", "a"]], expected: { a: 2, b: 1 } },
      { args: [[]], expected: {} },
      { args: [[1, 1, 1]], expected: { "1": 3 } }
    ]
  },
  {
    id: "fizzbuzz", title: "FizzBuzz", topic: "Condicionales", difficulty: "Fácil",
    fn: "fizzBuzz",
    description: "Escribí fizzBuzz(n) que devuelva un array con los números del 1 al n, pero reemplazando los múltiplos de 3 por \"Fizz\", los de 5 por \"Buzz\" y los de ambos por \"FizzBuzz\".",
    example: "fizzBuzz(5) // [1, 2, \"Fizz\", 4, \"Buzz\"]",
    starter: "function fizzBuzz(n) {\n  // Tu código acá\n}\n",
    hints: [
      "Un número es múltiplo de 3 si i % 3 === 0; lo mismo con 5.",
      "Ojo con el orden: revisá primero el caso de ambos múltiplos (15), porque también cumple las otras dos.",
      "Bucle de 1 a n con if / else if / else y push() del valor que corresponda."
    ],
    explanation: "El orden de las condiciones importa: el caso combinado va primero, o nunca se alcanzaría. Clásico ejercicio de entrevistas.",
    solution: "function fizzBuzz(n) {\n  const resultado = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 15 === 0) resultado.push(\"FizzBuzz\");\n    else if (i % 3 === 0) resultado.push(\"Fizz\");\n    else if (i % 5 === 0) resultado.push(\"Buzz\");\n    else resultado.push(i);\n  }\n  return resultado;\n}",
    tests: [
      { args: [5], expected: [1, 2, "Fizz", 4, "Buzz"] },
      { args: [15], expected: [1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz", 13, 14, "FizzBuzz"] },
      { args: [1], expected: [1] }
    ]
  },
  {
    id: "factorial", title: "Factorial", topic: "Bucles y recursión", difficulty: "Fácil",
    fn: "factorial",
    description: "Escribí factorial(n) que devuelva n! (el producto de 1 hasta n). Por definición, factorial(0) es 1.",
    example: "factorial(5) // 120\nfactorial(0) // 1",
    starter: "function factorial(n) {\n  // Tu código acá\n}\n",
    hints: [
      "Acumulá un producto que empiece en 1 (no en 0, o todo daría 0).",
      "Multiplicá por cada número de 2 a n.",
      "También sale con recursión: si n <= 1 devolvé 1; si no, n * factorial(n - 1)."
    ],
    explanation: "El acumulador empieza en 1 porque es el elemento neutro de la multiplicación. La versión recursiva expresa la misma idea.",
    solution: "function factorial(n) {\n  let resultado = 1;\n  for (let i = 2; i <= n; i++) resultado *= i;\n  return resultado;\n}",
    tests: [
      { args: [5], expected: 120 },
      { args: [0], expected: 1 },
      { args: [1], expected: 1 },
      { args: [6], expected: 720 }
    ]
  },
  {
    id: "es-primo", title: "¿Es primo?", topic: "Matemática y bucles", difficulty: "Media",
    fn: "esPrimo",
    description: "Escribí esPrimo(n) que devuelva true si n es un número primo (mayor que 1 y divisible solo por 1 y por sí mismo).",
    example: "esPrimo(7)  // true\nesPrimo(9)  // false\nesPrimo(1)  // false",
    starter: "function esPrimo(n) {\n  // Tu código acá\n}\n",
    hints: [
      "Los números menores que 2 no son primos: devolvé false de entrada.",
      "Probá dividir n por cada número desde 2: si alguno da resto 0, no es primo.",
      "Solo hace falta probar hasta la raíz cuadrada de n: i * i <= n."
    ],
    explanation: "Si n tiene un divisor, uno de los dos factores es menor o igual que √n, así que basta probar hasta ahí. Mucho más rápido que probar todo.",
    solution: "function esPrimo(n) {\n  if (n < 2) return false;\n  for (let i = 2; i * i <= n; i++) {\n    if (n % i === 0) return false;\n  }\n  return true;\n}",
    tests: [
      { args: [7], expected: true },
      { args: [9], expected: false },
      { args: [1], expected: false },
      { args: [2], expected: true },
      { args: [29], expected: true }
    ]
  },
  {
    id: "fibonacci", title: "Fibonacci", topic: "Bucles y recursión", difficulty: "Media",
    fn: "fibonacci",
    description: "Escribí fibonacci(n) que devuelva el n-ésimo número de la secuencia de Fibonacci, donde fibonacci(0) = 0 y fibonacci(1) = 1. Cada número es la suma de los dos anteriores.",
    example: "fibonacci(6) // 8   (0,1,1,2,3,5,8)\nfibonacci(10) // 55",
    starter: "function fibonacci(n) {\n  // Tu código acá\n}\n",
    hints: [
      "Guardá los dos últimos valores en variables a y b, empezando en 0 y 1.",
      "En cada paso: const siguiente = a + b; después a = b y b = siguiente.",
      "Repetí el paso n veces y devolvé a. Evitá la recursión ingenua: es exponencial."
    ],
    explanation: "Con dos variables se avanza la secuencia en O(n) sin recalcular. La recursión directa repite cálculos y se vuelve lentísima.",
    solution: "function fibonacci(n) {\n  let a = 0, b = 1;\n  for (let i = 0; i < n; i++) {\n    const siguiente = a + b;\n    a = b;\n    b = siguiente;\n  }\n  return a;\n}",
    tests: [
      { args: [0], expected: 0 },
      { args: [1], expected: 1 },
      { args: [6], expected: 8 },
      { args: [10], expected: 55 }
    ]
  },
  {
    id: "sin-duplicados", title: "Eliminar duplicados", topic: "Arrays y Set", difficulty: "Fácil",
    fn: "eliminarDuplicados",
    description: "Escribí eliminarDuplicados(items) que devuelva un array nuevo sin elementos repetidos, conservando el orden de primera aparición.",
    example: "eliminarDuplicados([1, 2, 2, 3, 1]) // [1, 2, 3]",
    starter: "function eliminarDuplicados(items) {\n  // Tu código acá\n}\n",
    hints: [
      "Un Set guarda valores únicos: los repetidos se ignoran solos.",
      "new Set(items) crea el conjunto; falta convertirlo de nuevo a array.",
      "El spread [...] convierte el Set en array: return [...new Set(items)];"
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devolvé uno nuevo." }],
    explanation: "Set elimina duplicados automáticamente y conserva el orden de inserción; el spread lo vuelve a convertir en array.",
    solution: "function eliminarDuplicados(items) {\n  return [...new Set(items)];\n}",
    tests: [
      { args: [[1, 2, 2, 3, 1]], expected: [1, 2, 3] },
      { args: [["a", "a", "b"]], expected: ["a", "b"] },
      { args: [[]], expected: [] }
    ]
  },
  {
    id: "capitalizar", title: "Capitalizar palabras", topic: "Strings", difficulty: "Media",
    fn: "capitalizarPalabras",
    description: "Escribí capitalizarPalabras(texto) que devuelva el texto con la primera letra de cada palabra en mayúscula y el resto en minúscula.",
    example: "capitalizarPalabras(\"hola MUNDO\") // \"Hola Mundo\"",
    starter: "function capitalizarPalabras(texto) {\n  // Tu código acá\n}\n",
    hints: [
      "Separá el texto en palabras con split(\" \").",
      "Para cada palabra: primera letra con charAt(0).toUpperCase() y el resto con slice(1).toLowerCase().",
      "Transformá cada palabra con map() y uní todo con join(\" \")."
    ],
    explanation: "split + map + join es el patrón clásico para transformar texto palabra por palabra sin mutar el original.",
    solution: "function capitalizarPalabras(texto) {\n  return texto.split(\" \").map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join(\" \");\n}",
    tests: [
      { args: ["hola MUNDO"], expected: "Hola Mundo" },
      { args: ["javascript es genial"], expected: "Javascript Es Genial" },
      { args: ["hola"], expected: "Hola" }
    ]
  },
  {
    id: "suma-digitos", title: "Suma de dígitos", topic: "Matemática y strings", difficulty: "Fácil",
    fn: "sumaDigitos",
    description: "Escribí sumaDigitos(n) que devuelva la suma de los dígitos de un número entero positivo.",
    example: "sumaDigitos(123) // 6\nsumaDigitos(907) // 16",
    starter: "function sumaDigitos(n) {\n  // Tu código acá\n}\n",
    hints: [
      "Convertí el número a string con String(n) y recorré cada carácter.",
      "Cada carácter se vuelve número con Number(caracter).",
      "O con matemática: el último dígito es n % 10 y se descarta con Math.floor(n / 10)."
    ],
    explanation: "Ambos caminos sirven: convertir a string es más legible; el de % 10 y división entera evita crear strings.",
    solution: "function sumaDigitos(n) {\n  let total = 0;\n  for (const digito of String(n)) total += Number(digito);\n  return total;\n}",
    tests: [
      { args: [123], expected: 6 },
      { args: [907], expected: 16 },
      { args: [0], expected: 0 },
      { args: [555], expected: 15 }
    ]
  },
  {
    id: "buscar-indice", title: "Buscar el índice", topic: "Arrays y bucles", difficulty: "Fácil",
    fn: "buscarIndice",
    description: "Escribí buscarIndice(items, buscado) que devuelva la posición de la primera aparición de buscado, o -1 si no está. No uses indexOf: hacelo con un bucle.",
    example: "buscarIndice([\"a\", \"b\", \"c\"], \"b\") // 1\nbuscarIndice([1, 2], 9)               // -1",
    starter: "function buscarIndice(items, buscado) {\n  // Tu código acá\n}\n",
    hints: [
      "Necesitás el índice, así que usá un for clásico con i desde 0.",
      "Si items[i] === buscado, devolvé i en el momento (return corta el bucle).",
      "Si el bucle termina sin encontrarlo, devolvé -1."
    ],
    rules: [
      { type: "forbid", pattern: "\\.\\s*indexOf\\b", message: "No uses indexOf." },
      { type: "loop", message: "Resolvelo con un bucle (for, while o forEach)." }
    ],
    explanation: "Es una búsqueda lineal: se devuelve apenas aparece el elemento. En el peor caso recorre todo el array: O(n).",
    solution: "function buscarIndice(items, buscado) {\n  for (let i = 0; i < items.length; i++) {\n    if (items[i] === buscado) return i;\n  }\n  return -1;\n}",
    tests: [
      { args: [["a", "b", "c"], "b"], expected: 1 },
      { args: [[1, 2], 9], expected: -1 },
      { args: [[5, 5, 5], 5], expected: 0 }
    ]
  },
  {
    id: "pares-impares", title: "Separar pares e impares", topic: "Objetos y arrays", difficulty: "Media",
    fn: "separarParesImpares",
    description: "Escribí separarParesImpares(numeros) que devuelva un objeto { pares: [...], impares: [...] } con los números separados, en el orden original.",
    example: "separarParesImpares([1, 2, 3, 4]) // { pares: [2, 4], impares: [1, 3] }",
    starter: "function separarParesImpares(numeros) {\n  // Tu código acá\n}\n",
    hints: [
      "Creá el objeto resultado con dos arrays vacíos desde el principio.",
      "Por cada número, decidí con % 2 a qué array va con push().",
      "Devolvé el objeto completo al final."
    ],
    explanation: "Una sola pasada clasifica cada número en su grupo. Este patrón de 'agrupar por criterio' aparece en código real todo el tiempo.",
    solution: "function separarParesImpares(numeros) {\n  const resultado = { pares: [], impares: [] };\n  for (const n of numeros) {\n    if (n % 2 === 0) resultado.pares.push(n);\n    else resultado.impares.push(n);\n  }\n  return resultado;\n}",
    tests: [
      { args: [[1, 2, 3, 4]], expected: { pares: [2, 4], impares: [1, 3] } },
      { args: [[]], expected: { pares: [], impares: [] } },
      { args: [[2, 4]], expected: { pares: [2, 4], impares: [] } }
    ]
  },
  {
    id: "rotar-array", title: "Rotar un array", topic: "Arrays y métodos", difficulty: "Media",
    fn: "rotarArray",
    description: "Escribí rotarArray(items, k) que devuelva un array nuevo rotado k posiciones a la derecha. Si k es mayor que el largo, la rotación da la vuelta completa.",
    example: "rotarArray([1, 2, 3, 4], 1) // [4, 1, 2, 3]\nrotarArray([1, 2, 3], 4)    // [3, 1, 2]",
    starter: "function rotarArray(items, k) {\n  // Tu código acá\n}\n",
    hints: [
      "Si el array está vacío, devolvé un array vacío para evitar dividir por cero.",
      "La rotación efectiva es k % items.length.",
      "slice(-r) trae los últimos r elementos y slice(0, -r) el resto; unilos con spread o concat."
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devolvé uno nuevo." }],
    explanation: "Rotar más que el largo equivale a rotar el resto de la división. slice separa las dos mitades sin mutar el original.",
    solution: "function rotarArray(items, k) {\n  if (items.length === 0) return [];\n  const r = k % items.length;\n  if (r === 0) return [...items];\n  return [...items.slice(-r), ...items.slice(0, -r)];\n}",
    tests: [
      { args: [[1, 2, 3, 4], 1], expected: [4, 1, 2, 3] },
      { args: [[1, 2, 3], 4], expected: [3, 1, 2] },
      { args: [[], 3], expected: [] },
      { args: [[1, 2], 2], expected: [1, 2] }
    ]
  },
  {
    id: "parentesis", title: "Paréntesis balanceados", topic: "Pilas (stacks)", difficulty: "Media",
    fn: "parentesisBalanceados",
    description: "Escribí parentesisBalanceados(texto) que devuelva true si los paréntesis (), corchetes [] y llaves {} están bien abiertos y cerrados en orden.",
    example: "parentesisBalanceados(\"{[()]}\") // true\nparentesisBalanceados(\"{[(])}\") // false",
    starter: "function parentesisBalanceados(texto) {\n  // Tu código acá\n}\n",
    hints: [
      "Usá un array como pila: push al abrir, pop al cerrar.",
      "Guardá en un objeto qué apertura corresponde a cada cierre: { \")\": \"(\", \"]\": \"[\", \"}\": \"{\" }.",
      "Si al cerrar la pila está vacía o el tope no coincide, devolvé false. Al final, la pila debe quedar vacía."
    ],
    explanation: "La pila recuerda el último símbolo abierto, que es el primero que debe cerrarse. Es la estructura detrás de los editores de código.",
    solution: "function parentesisBalanceados(texto) {\n  const pares = { \")\": \"(\", \"]\": \"[\", \"}\": \"{\" };\n  const pila = [];\n  for (const c of texto) {\n    if (c === \"(\" || c === \"[\" || c === \"{\") pila.push(c);\n    else if (pares[c]) {\n      if (pila.pop() !== pares[c]) return false;\n    }\n  }\n  return pila.length === 0;\n}",
    tests: [
      { args: ["{[()]}"], expected: true },
      { args: ["{[(])}"], expected: false },
      { args: ["((("], expected: false },
      { args: [""], expected: true },
      { args: ["a(b)c"], expected: true }
    ]
  },
  {
    id: "contar-palabras", title: "Contar palabras", topic: "Strings", difficulty: "Fácil",
    fn: "contarPalabras",
    description: "Escribí contarPalabras(texto) que devuelva cuántas palabras hay. Las palabras se separan por espacios; puede haber espacios de más al principio, al final o entre palabras.",
    example: "contarPalabras(\"  hola   mundo  \") // 2\ncontarPalabras(\"\")                  // 0",
    starter: "function contarPalabras(texto) {\n  // Tu código acá\n}\n",
    hints: [
      "trim() quita los espacios de los extremos; si queda vacío, son 0 palabras.",
      "split(/\\s+/) separa por uno o más espacios seguidos.",
      "El largo del array resultante es la cantidad de palabras."
    ],
    explanation: "La expresión regular \\s+ trata cualquier racha de espacios como un solo separador, evitando palabras vacías fantasma.",
    solution: "function contarPalabras(texto) {\n  const limpio = texto.trim();\n  if (limpio === \"\") return 0;\n  return limpio.split(/\\s+/).length;\n}",
    tests: [
      { args: ["  hola   mundo  "], expected: 2 },
      { args: [""], expected: 0 },
      { args: ["una"], expected: 1 },
      { args: ["a b c d"], expected: 4 }
    ]
  },
  {
    id: "promedio", title: "Promedio", topic: "Arrays y reduce", difficulty: "Fácil",
    fn: "promedio",
    description: "Escribí promedio(numeros) que devuelva el promedio (media aritmética). Si el array está vacío, devolvé 0.",
    example: "promedio([2, 4, 6]) // 4\npromedio([])        // 0",
    starter: "function promedio(numeros) {\n  // Tu código acá\n}\n",
    hints: [
      "Primero sumá todos los números; reduce() es ideal para eso.",
      "numeros.reduce((acc, n) => acc + n, 0) da la suma total.",
      "Dividí la suma por numeros.length, cuidando el caso vacío."
    ],
    explanation: "reduce condensa el array en un solo valor. El 0 inicial evita errores con arrays vacíos.",
    solution: "function promedio(numeros) {\n  if (numeros.length === 0) return 0;\n  const suma = numeros.reduce((acc, n) => acc + n, 0);\n  return suma / numeros.length;\n}",
    tests: [
      { args: [[2, 4, 6]], expected: 4 },
      { args: [[]], expected: 0 },
      { args: [[10]], expected: 10 },
      { args: [[1, 2]], expected: 1.5 }
    ]
  },
  {
    id: "rango", title: "Rango entre mayor y menor", topic: "Arrays y bucles", difficulty: "Fácil",
    fn: "rangoNumeros",
    description: "Escribí rangoNumeros(numeros) que devuelva la diferencia entre el número mayor y el menor del array.",
    example: "rangoNumeros([3, 9, 2, 7]) // 7  (9 - 2)",
    starter: "function rangoNumeros(numeros) {\n  // Tu código acá\n}\n",
    hints: [
      "Seguí dos variables en la misma pasada: mayor y menor, ambas desde el primer elemento.",
      "Actualizá cada una cuando corresponda.",
      "Al final devolvé mayor - menor."
    ],
    explanation: "Una sola pasada alcanza para encontrar ambos extremos; no hace falta ordenar el array.",
    solution: "function rangoNumeros(numeros) {\n  let mayor = numeros[0], menor = numeros[0];\n  for (const n of numeros) {\n    if (n > mayor) mayor = n;\n    if (n < menor) menor = n;\n  }\n  return mayor - menor;\n}",
    tests: [
      { args: [[3, 9, 2, 7]], expected: 7 },
      { args: [[5, 5, 5]], expected: 0 },
      { args: [[-10, 10]], expected: 20 }
    ]
  },
  {
    id: "aplanar", title: "Aplanar un nivel", topic: "Arrays anidados", difficulty: "Media",
    fn: "aplanar",
    description: "Escribí aplanar(items) que reciba un array que puede contener arrays adentro y devuelva uno nuevo con un solo nivel de profundidad.",
    example: "aplanar([1, [2, 3], 4, [5]]) // [1, 2, 3, 4, 5]",
    starter: "function aplanar(items) {\n  // Tu código acá\n}\n",
    hints: [
      "Array.isArray(x) te dice si un elemento es un array.",
      "Si es array, agregá cada uno de sus elementos; si no, agregá el elemento.",
      "También existe items.flat() — pero intentá primero la versión con bucle."
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devolvé uno nuevo." }],
    explanation: "Se recorre el array y cada sub-array se 'desarma' elemento por elemento en el resultado. flat() hace lo mismo de forma nativa.",
    solution: "function aplanar(items) {\n  const resultado = [];\n  for (const item of items) {\n    if (Array.isArray(item)) resultado.push(...item);\n    else resultado.push(item);\n  }\n  return resultado;\n}",
    tests: [
      { args: [[1, [2, 3], 4, [5]]], expected: [1, 2, 3, 4, 5] },
      { args: [[[], [1]]], expected: [1] },
      { args: [[1, 2, 3]], expected: [1, 2, 3] }
    ]
  },
  {
    id: "anagrama", title: "¿Son anagramas?", topic: "Strings y objetos", difficulty: "Media",
    fn: "esAnagrama",
    description: "Escribí esAnagrama(a, b) que devuelva true si ambas palabras usan exactamente las mismas letras (ignorando mayúsculas y espacios).",
    example: "esAnagrama(\"amor\", \"roma\") // true\nesAnagrama(\"hola\", \"halo\") // true\nesAnagrama(\"hola\", \"holaa\") // false",
    starter: "function esAnagrama(a, b) {\n  // Tu código acá\n}\n",
    hints: [
      "Si los largos (sin espacios) difieren, ya no pueden ser anagramas.",
      "Ordenar las letras de ambas y comparar es el camino más corto: split, sort, join.",
      "Normalizá antes: minúsculas y sin espacios en las dos."
    ],
    explanation: "Dos anagramas tienen el mismo multiconjunto de letras; al ordenarlas, quedan idénticas. Costo O(n log n) por el ordenamiento.",
    solution: "function esAnagrama(a, b) {\n  const normalizar = t => t.toLowerCase().replaceAll(\" \", \"\").split(\"\").sort().join(\"\");\n  return normalizar(a) === normalizar(b);\n}",
    tests: [
      { args: ["amor", "roma"], expected: true },
      { args: ["hola", "halo"], expected: true },
      { args: ["hola", "holaa"], expected: false },
      { args: ["Listen", "Silent"], expected: true }
    ]
  },
  {
    id: "mcd", title: "Máximo común divisor", topic: "Matemática", difficulty: "Media",
    fn: "mcd",
    description: "Escribí mcd(a, b) que devuelva el máximo común divisor de dos enteros positivos.",
    example: "mcd(12, 18) // 6\nmcd(7, 5)   // 1",
    starter: "function mcd(a, b) {\n  // Tu código acá\n}\n",
    hints: [
      "El algoritmo de Euclides: mcd(a, b) es igual a mcd(b, a % b).",
      "Repetí hasta que el resto sea 0; el último divisor es la respuesta.",
      "Con while (b !== 0) { const resto = a % b; a = b; b = resto; } y devolvé a."
    ],
    explanation: "Euclides reduce el problema en cada paso usando el resto de la división; es uno de los algoritmos más antiguos y eficientes.",
    solution: "function mcd(a, b) {\n  while (b !== 0) {\n    const resto = a % b;\n    a = b;\n    b = resto;\n  }\n  return a;\n}",
    tests: [
      { args: [12, 18], expected: 6 },
      { args: [7, 5], expected: 1 },
      { args: [100, 10], expected: 10 },
      { args: [48, 36], expected: 12 }
    ]
  },
  {
    id: "suma-cuadrados", title: "Suma de cuadrados", topic: "Arrays y métodos", difficulty: "Fácil",
    fn: "sumaCuadrados",
    description: "Escribí sumaCuadrados(numeros) que devuelva la suma de cada número elevado al cuadrado.",
    example: "sumaCuadrados([1, 2, 3]) // 14  (1 + 4 + 9)",
    starter: "function sumaCuadrados(numeros) {\n  // Tu código acá\n}\n",
    hints: [
      "El cuadrado de n es n * n (o n ** 2).",
      "reduce() puede acumular sumando el cuadrado de cada elemento.",
      "numeros.reduce((acc, n) => acc + n * n, 0)"
    ],
    explanation: "reduce combina transformación y acumulación en una sola pasada, sin crear arrays intermedios.",
    solution: "function sumaCuadrados(numeros) {\n  return numeros.reduce((acc, n) => acc + n * n, 0);\n}",
    tests: [
      { args: [[1, 2, 3]], expected: 14 },
      { args: [[]], expected: 0 },
      { args: [[-2, 2]], expected: 8 }
    ]
  },
  {
    id: "ordenar-longitud", title: "Ordenar por longitud", topic: "Arrays y sort", difficulty: "Media",
    fn: "ordenarPorLongitud",
    description: "Escribí ordenarPorLongitud(palabras) que devuelva un array nuevo con las palabras ordenadas de la más corta a la más larga. No modifiques el array original.",
    example: "ordenarPorLongitud([\"sol\", \"luna\", \"a\"]) // [\"a\", \"sol\", \"luna\"]",
    starter: "function ordenarPorLongitud(palabras) {\n  // Tu código acá\n}\n",
    hints: [
      "sort() ordena en el lugar: copiá primero con [...palabras] para no mutar el original.",
      "sort recibe una función comparadora que devuelve un número negativo, cero o positivo.",
      "Compará largos: (a, b) => a.length - b.length."
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devolvé uno nuevo." }],
    explanation: "La función comparadora le dice a sort qué elemento va primero según el signo del resultado. Copiar antes evita efectos secundarios.",
    solution: "function ordenarPorLongitud(palabras) {\n  return [...palabras].sort((a, b) => a.length - b.length);\n}",
    tests: [
      { args: [["sol", "luna", "a"]], expected: ["a", "sol", "luna"] },
      { args: [["bb", "a", "ccc"]], expected: ["a", "bb", "ccc"] },
      { args: [[]], expected: [] }
    ]
  },
  {
    id: "interseccion", title: "Intersección de arrays", topic: "Arrays y Set", difficulty: "Media",
    fn: "interseccion",
    description: "Escribí interseccion(a, b) que devuelva los elementos que están en ambos arrays, sin duplicados y en el orden en que aparecen en a.",
    example: "interseccion([1, 2, 3, 2], [2, 4]) // [2]",
    starter: "function interseccion(a, b) {\n  // Tu código acá\n}\n",
    hints: [
      "Convertí b en un Set para consultar pertenencia en tiempo constante: setB.has(x).",
      "Filtrá a quedándote con los que estén en el Set.",
      "Para evitar duplicados en el resultado, pasá el filtro por un Set o controlá con includes."
    ],
    explanation: "Con un Set, cada consulta es O(1) en vez de recorrer b entero; el total baja de O(n·m) a O(n + m).",
    solution: "function interseccion(a, b) {\n  const setB = new Set(b);\n  return [...new Set(a.filter(x => setB.has(x)))];\n}",
    tests: [
      { args: [[1, 2, 3, 2], [2, 4]], expected: [2] },
      { args: [[1, 2], [3, 4]], expected: [] },
      { args: [["a", "b"], ["b", "a"]], expected: ["a", "b"] }
    ]
  },
  {
    id: "primera-no-repetida", title: "Primera letra que no se repite", topic: "Strings y objetos", difficulty: "Media",
    fn: "primeraNoRepetida",
    description: "Escribí primeraNoRepetida(texto) que devuelva el primer carácter que aparece una sola vez. Si todos se repiten, devolvé null.",
    example: "primeraNoRepetida(\"aabbcdd\") // \"c\"\nprimeraNoRepetida(\"aabb\")    // null",
    starter: "function primeraNoRepetida(texto) {\n  // Tu código acá\n}\n",
    hints: [
      "Primera pasada: contá cuántas veces aparece cada carácter en un objeto.",
      "Segunda pasada: recorré el texto en orden y devolvé el primero cuyo conteo sea 1.",
      "Si ninguno cumple, devolvé null."
    ],
    explanation: "Dos pasadas lineales: contar y luego buscar. El objeto de conteo evita comparar cada letra contra todas las demás.",
    solution: "function primeraNoRepetida(texto) {\n  const conteo = {};\n  for (const c of texto) conteo[c] = (conteo[c] || 0) + 1;\n  for (const c of texto) {\n    if (conteo[c] === 1) return c;\n  }\n  return null;\n}",
    tests: [
      { args: ["aabbcdd"], expected: "c" },
      { args: ["aabb"], expected: null },
      { args: ["javascript"], expected: "j" },
      { args: [""], expected: null }
    ]
  },
  {
    id: "comprimir", title: "Comprimir texto (RLE)", topic: "Strings y bucles", difficulty: "Difícil",
    fn: "comprimirTexto",
    description: "Escribí comprimirTexto(texto) que comprima rachas de caracteres repetidos: cada racha se escribe como el carácter seguido de cuántas veces aparece.",
    example: "comprimirTexto(\"aaabbc\") // \"a3b2c1\"\ncomprimirTexto(\"abc\")    // \"a1b1c1\"",
    starter: "function comprimirTexto(texto) {\n  // Tu código acá\n}\n",
    hints: [
      "Recorré el texto contando cuántas veces seguidas aparece el mismo carácter.",
      "Cuando el carácter cambia (o se acaba el texto), agregá carácter + cantidad al resultado.",
      "Un truco: compará texto[i] con texto[i + 1]; si difieren, se cerró una racha."
    ],
    explanation: "Es la compresión RLE (run-length encoding), la misma idea que usan formatos de imagen simples. Una pasada, O(n).",
    solution: "function comprimirTexto(texto) {\n  let resultado = \"\";\n  let cantidad = 1;\n  for (let i = 0; i < texto.length; i++) {\n    if (texto[i] === texto[i + 1]) {\n      cantidad++;\n    } else {\n      resultado += texto[i] + cantidad;\n      cantidad = 1;\n    }\n  }\n  return resultado;\n}",
    tests: [
      { args: ["aaabbc"], expected: "a3b2c1" },
      { args: ["abc"], expected: "a1b1c1" },
      { args: [""], expected: "" },
      { args: ["aaaa"], expected: "a4" }
    ]
  },
  {
    id: "suma-maxima", title: "Subarray de suma máxima", topic: "Algoritmos (Kadane)", difficulty: "Difícil",
    fn: "sumaMaximaSubarray",
    description: "Escribí sumaMaximaSubarray(numeros) que devuelva la mayor suma posible de un subarray contiguo (al menos un elemento).",
    example: "sumaMaximaSubarray([-2, 1, -3, 4, -1, 2, 1]) // 6  ([4, -1, 2, 1])",
    starter: "function sumaMaximaSubarray(numeros) {\n  // Tu código acá\n}\n",
    hints: [
      "Mantené la mejor suma que termina en la posición actual: actual = Math.max(n, actual + n).",
      "La idea: si la suma acumulada resta, conviene empezar de nuevo desde el número actual.",
      "Guardá también el máximo global visto y devolvelo al final."
    ],
    explanation: "El algoritmo de Kadane decide en cada paso si conviene extender el subarray o empezar uno nuevo. Resuelve en O(n) un problema que a fuerza bruta es O(n²).",
    solution: "function sumaMaximaSubarray(numeros) {\n  let actual = numeros[0];\n  let mejor = numeros[0];\n  for (let i = 1; i < numeros.length; i++) {\n    actual = Math.max(numeros[i], actual + numeros[i]);\n    mejor = Math.max(mejor, actual);\n  }\n  return mejor;\n}",
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1]], expected: 6 },
      { args: [[-5, -1, -8]], expected: -1 },
      { args: [[5]], expected: 5 },
      { args: [[1, 2, 3]], expected: 6 }
    ]
  },
  {
    id: "dias-entre", title: "Días entre fechas", topic: "Fechas", difficulty: "Media",
    fn: "diasEntre",
    description: "Escribí diasEntre(desde, hasta) que reciba dos fechas en formato \"AAAA-MM-DD\" y devuelva cuántos días hay entre ellas (siempre positivo).",
    example: "diasEntre(\"2026-12-24\", \"2026-12-31\") // 7",
    starter: "function diasEntre(desde, hasta) {\n  // Tu código acá\n}\n",
    hints: [
      "Date.parse(\"2026-12-24\") devuelve milisegundos desde 1970 (en UTC para este formato).",
      "La diferencia en milisegundos dividida por (1000 * 60 * 60 * 24) da los días.",
      "Usá Math.abs() para que el resultado sea positivo sin importar el orden, y Math.round() por seguridad."
    ],
    explanation: "Al trabajar en UTC con el formato ISO, no hay sorpresas de zona horaria ni de horario de verano en la resta.",
    solution: "function diasEntre(desde, hasta) {\n  const ms = Math.abs(Date.parse(hasta) - Date.parse(desde));\n  return Math.round(ms / (1000 * 60 * 60 * 24));\n}",
    tests: [
      { args: ["2026-12-24", "2026-12-31"], expected: 7 },
      { args: ["2026-01-01", "2026-01-01"], expected: 0 },
      { args: ["2026-12-31", "2026-12-24"], expected: 7 },
      { args: ["2026-02-01", "2026-03-01"], expected: 28 }
    ]
  },
  {
    id: "segundo-mayor", title: "El segundo mayor", topic: "Arrays y bucles", difficulty: "Media",
    fn: "segundoMayor",
    description: "Escribí segundoMayor(numeros) que devuelva el segundo valor más grande del array, sin contar repetidos del mayor. Podés asumir que hay al menos dos valores distintos.",
    example: "segundoMayor([3, 9, 2, 9, 7]) // 7",
    starter: "function segundoMayor(numeros) {\n  // Tu código acá\n}\n",
    hints: [
      "Seguí dos variables: mayor y segundo, ambas empezando en -Infinity.",
      "Si un número supera al mayor, el mayor anterior pasa a ser el segundo.",
      "Si no supera al mayor pero sí al segundo (y no es igual al mayor), actualizá el segundo."
    ],
    explanation: "Una sola pasada mantiene los dos valores más grandes distintos, sin ordenar el array: O(n) en vez de O(n log n).",
    solution: "function segundoMayor(numeros) {\n  let mayor = -Infinity, segundo = -Infinity;\n  for (const n of numeros) {\n    if (n > mayor) { segundo = mayor; mayor = n; }\n    else if (n < mayor && n > segundo) segundo = n;\n  }\n  return segundo;\n}",
    tests: [
      { args: [[3, 9, 2, 9, 7]], expected: 7 },
      { args: [[1, 2]], expected: 1 },
      { args: [[10, 10, 5]], expected: 5 },
      { args: [[-1, -5, -3]], expected: -3 }
    ]
  }
];

const RUTA = [
  {
    stage: "Etapa 1 · JavaScript",
    goal: "Dominar el lenguaje: pensar en datos, funciones y flujo de control.",
    topics: [
      "Variables, tipos y operadores", "Condicionales y bucles",
      "Funciones y arrow functions", "Arrays: map, filter, reduce",
      "Objetos y destructuring", "Strings y métodos útiles",
      "DOM y eventos", "Fetch y promesas (async/await)",
      "Módulos ES", "Errores y depuración"
    ]
  },
  {
    stage: "Etapa 2 · TypeScript",
    goal: "Agregar tipos para detectar errores antes de ejecutar y trabajar en proyectos grandes.",
    topics: [
      "Tipos básicos e inferencia", "Interfaces y type aliases",
      "Uniones y tipos literales", "Genéricos",
      "Enums y tuplas", "Tipar funciones y objetos",
      "Utility types (Partial, Pick…)", "Configuración con tsconfig"
    ]
  },
  {
    stage: "Etapa 3 · React",
    goal: "Construir interfaces con componentes, estado y datos reales.",
    topics: [
      "Componentes y JSX", "Props y composición",
      "Estado con useState", "Efectos con useEffect",
      "Listas y formularios", "Consumir APIs con fetch",
      "React Router", "Hooks personalizados",
      "React + TypeScript", "Proyecto final y despliegue"
    ]
  }
];

const STORAGE_KEY = "desafio-diario-javascript-v1";

function todayInSaoPaulo() {
  // Fecha calendario en America/Sao_Paulo como "AAAA-MM-DD".
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  const get = t => parts.find(p => p.type === t).value;
  return get("year") + "-" + get("month") + "-" + get("day");
}

function exerciseForDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  return EXERCISES[((dayNumber % EXERCISES.length) + EXERCISES.length) % EXERCISES.length];
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return Object.assign(defaultState(), parsed);
    }
  } catch (e) { /* almacenamiento no disponible: se sigue en memoria */ }
  return defaultState();
}
function defaultState() {
  return { completed: {}, drafts: {}, hintsUsed: {}, attempts: 0, history: [] };
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* sin persistencia */ }
}

function shiftDate(dateStr, days) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}
function currentStreak(today) {
  let streak = 0;
  let cursor = state.completed[today] ? today : shiftDate(today, -1);
  while (state.completed[cursor]) {
    streak++;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

// "today" es la fecha del desafío que se está mostrando. Al cambiar el día la
// actualiza checkDay(); la racha siempre se calcula con la fecha real.
let today = todayInSaoPaulo();
let exercise = exerciseForDate(today);
const state = loadState();
let hintsShown = state.hintsUsed[today] || 0;

const $ = id => document.getElementById(id);
const editor = $("codeEditor");

function renderHeader() {
  const label = new Intl.DateTimeFormat("es", {
    timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long", year: "numeric"
  }).format(new Date());
  $("todayLabel").textContent = label;
  const streak = currentStreak(todayInSaoPaulo());
  $("streakCount").textContent = streak;
  $("statStreak").textContent = streak;
  $("statCompleted").textContent = Object.keys(state.completed).length;
  $("statAttempts").textContent = state.attempts;
  $("challengeStatus").textContent = state.completed[today] ? "✓ Completado" : "";
}

function renderChallenge() {
  $("challengeTopic").textContent = exercise.topic;
  $("challengeDifficulty").textContent = "Dificultad: " + exercise.difficulty;
  $("challengeTitle").textContent = exercise.title;
  $("challengeDescription").textContent = exercise.description;
  $("challengeExample").textContent = exercise.example;
  editor.value = state.drafts[today] != null ? state.drafts[today] : exercise.starter;
  updateLineNumbers();
  renderHints();
  updateHintButton();
}

function updateLineNumbers() {
  const lines = editor.value.split("\n").length;
  $("lineNumbers").textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
  $("lineNumbers").scrollTop = editor.scrollTop;
}

function renderHints() {
  const box = $("hintsBox");
  box.innerHTML = "";
  for (let i = 0; i < hintsShown && i < exercise.hints.length; i++) {
    const div = document.createElement("div");
    div.className = "hint";
    div.textContent = "Pista " + (i + 1) + ": " + exercise.hints[i];
    box.appendChild(div);
  }
}
function updateHintButton() {
  const left = exercise.hints.length - hintsShown;
  $("hintCount").textContent = left > 0 ? "(" + left + " restantes)" : "(sin más pistas)";
  $("hintBtn").disabled = left <= 0;
}

function showExplanation() {
  const box = $("explanationBox");
  box.hidden = false;
  box.innerHTML = "";
  const h = document.createElement("h3");
  h.textContent = "Explicación";
  const p = document.createElement("p");
  p.textContent = exercise.explanation;
  const pre = document.createElement("pre");
  pre.textContent = exercise.solution;
  box.append(h, p, pre);
}

// ===== Ejecución del código del usuario =====
const TEST_TIMEOUT_MS = 2000;
const MAX_CONSOLE_LINES = 200;

// Esta función no se ejecuta en la página: su texto se convierte en el código
// del Web Worker, por eso no puede usar nada definido fuera de ella.
function workerMain(maxLines) {
  const send = self.postMessage.bind(self);
  let currentTest = -1;
  let lines = 0;

  function format(v, depth, seen) {
    if (typeof v === "string") return JSON.stringify(v);
    if (typeof v === "bigint") return v + "n";
    if (typeof v === "function") return "[función " + (v.name || "anónima") + "]";
    if (v === null || typeof v !== "object") return String(v);
    if (v instanceof Error) return v.name + ": " + v.message;
    if (v instanceof Date) return isNaN(v) ? "Fecha inválida" : v.toISOString();
    if (v instanceof RegExp) return String(v);
    if (v instanceof Promise) return "Promise (¿usaste async?)";
    if (seen.includes(v)) return "[circular]";
    if (depth > 4) return Array.isArray(v) ? "[…]" : "{…}";
    const next = seen.concat([v]);
    const f = x => format(x, depth + 1, next);
    const list = items => {
      const shown = items.slice(0, 100);
      return shown.join(", ") + (items.length > 100 ? ", … (" + items.length + " en total)" : "");
    };
    if (Array.isArray(v)) return "[" + list(Array.from(v, f)) + "]";
    if (v instanceof Set) return "Set {" + list([...v].map(f)) + "}";
    if (v instanceof Map) return "Map {" + list([...v].map(([k, x]) => f(k) + " => " + f(x))) + "}";
    const keys = Object.keys(v);
    return keys.length ? "{ " + list(keys.map(k => k + ": " + f(v[k]))) + " }" : "{}";
  }
  const show = v => {
    try { return format(v, 0, []).slice(0, 2000); } catch (e) { return "[valor no imprimible]"; }
  };

  function deepEqual(a, b) {
    if (a === b || Object.is(a, b)) return true;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a) && a.length !== b.length) return false;
    const ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
  }

  function describeError(err) {
    if (!(err instanceof Error)) return show(err);
    // new Function agrega dos líneas antes del código del usuario.
    const m = /(?:<anonymous>|> Function):(\d+):\d+/.exec(err.stack || "");
    const line = m ? Number(m[1]) - 2 : 0;
    const inUserCode = line > 0 && !(err instanceof SyntaxError);
    return err.name + ": " + err.message + (inUserCode ? " (línea " + line + ")" : "");
  }

  for (const level of ["log", "info", "debug", "warn", "error"]) {
    console[level] = (...args) => {
      lines++;
      if (lines > maxLines + 1) return;
      if (lines === maxLines + 1) {
        send({ type: "console", level: "warn", test: currentTest, text: "… se ocultó el resto (más de " + maxLines + " líneas)" });
        return;
      }
      const text = args.map(a => (typeof a === "string" ? a.slice(0, 2000) : show(a))).join(" ");
      send({ type: "console", level, test: currentTest, text });
    };
  }

  self.onmessage = event => {
    const { code, fnName, tests, checkMutation } = event.data;
    let fn;
    try {
      fn = new Function(code + "\n;return typeof " + fnName + " === 'function' ? " + fnName + " : undefined;")();
    } catch (err) {
      send({ type: "load-error", message: describeError(err) });
      return;
    }
    if (typeof fn !== "function") {
      send({ type: "missing" });
      return;
    }
    let mutated = false;
    tests.forEach((test, i) => {
      currentTest = i;
      send({ type: "test-start", index: i });
      const args = structuredClone(test.args);
      let row;
      try {
        const actual = fn(...args);
        row = {
          ok: deepEqual(actual, test.expected),
          actual: show(actual),
          noReturn: actual === undefined && test.expected !== undefined
        };
      } catch (err) {
        row = { ok: false, error: describeError(err) };
      }
      if (checkMutation && !deepEqual(args, test.args)) mutated = true;
      send({ type: "test-end", index: i, row });
    });
    send({ type: "done", mutated });
  };
  send({ type: "ready" });
}

// Ejecuta el código en un Worker y lo corta si un paso supera TEST_TIMEOUT_MS.
function executeCode(code, ex) {
  return new Promise(resolve => {
    const out = { status: "done", rows: [], logs: [], mutated: false, message: "", stuckTest: -1 };
    const url = URL.createObjectURL(new Blob(["(" + workerMain + ")(" + MAX_CONSOLE_LINES + ");"], { type: "text/javascript" }));
    let worker, timer;
    const finish = status => {
      clearTimeout(timer);
      if (worker) worker.terminate();
      URL.revokeObjectURL(url);
      out.status = status;
      resolve(out);
    };
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => finish("timeout"), TEST_TIMEOUT_MS);
    };
    try {
      worker = new Worker(url);
    } catch (err) {
      finish("no-worker");
      return;
    }
    worker.onerror = event => {
      event.preventDefault();
      out.message = event.message || "Error desconocido";
      finish("load-error");
    };
    worker.onmessage = ({ data }) => {
      switch (data.type) {
        case "ready":
          worker.postMessage({
            code, fnName: ex.fn, tests: ex.tests,
            checkMutation: (ex.rules || []).some(r => r.type === "no-mutate")
          });
          arm();
          break;
        case "console": out.logs.push(data); break;
        case "test-start": out.stuckTest = data.index; arm(); break;
        case "test-end": out.rows[data.index] = data.row; out.stuckTest = -1; break;
        case "load-error": out.message = data.message; finish("load-error"); break;
        case "missing": finish("missing"); break;
        case "done": out.mutated = data.mutated; finish("done"); break;
      }
    };
  });
}

// Quita comentarios, textos y expresiones regulares, para que las reglas miren
// solo el código: "// sin indexOf" no debe contar como usar indexOf.
function stripCode(code) {
  const token = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|([=(,:;!&|?{}\[]\s*|\breturn\s+)\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n\[])+\/[a-z]*/g;
  return code.replace(token, (m, before) => (before || "") + " ");
}
function brokenRules(code, ex, mutated) {
  const clean = stripCode(code);
  return (ex.rules || []).filter(rule => {
    if (rule.type === "forbid") return new RegExp(rule.pattern).test(clean);
    if (rule.type === "loop") return !/\b(for|while)\s*\(|\.\s*forEach\s*\(/.test(clean);
    return rule.type === "no-mutate" && mutated;
  }).map(rule => rule.message);
}

function formatValue(v) {
  return v === undefined ? "undefined" : JSON.stringify(v);
}
function addLine(parent, className, text) {
  const div = document.createElement("div");
  div.className = className;
  div.textContent = text;
  parent.appendChild(div);
  return div;
}
function clearResults() {
  $("results").innerHTML = "";
  $("consoleLines").innerHTML = "";
  $("consoleBox").hidden = true;
}

function renderConsole(logs, ex) {
  const box = $("consoleLines");
  box.innerHTML = "";
  $("consoleBox").hidden = false;
  if (!logs.length) {
    addLine(box, "console-group", "Usá console.log(...) en tu código para ver valores acá.");
    return;
  }
  let group = null;
  for (const log of logs) {
    if (log.test !== group) {
      group = log.test;
      addLine(box, "console-group", group < 0 ? "Al cargar tu código" : "Test " + (group + 1) + ": " + callText(ex, group));
    }
    addLine(box, "console-line " + log.level, log.text);
  }
}
function callText(ex, i) {
  return ex.fn + "(" + ex.tests[i].args.map(formatValue).join(", ") + ")";
}

let running = false;
async function runTests() {
  if (running) return;
  checkDay();
  running = true;
  // Se guarda qué desafío se ejecuta, por si el día cambia mientras corre.
  const date = today, ex = exercise, code = editor.value;
  state.drafts[date] = code;
  state.attempts++;
  saveState();
  renderHeader();
  clearResults();
  const button = $("runTests");
  button.disabled = true;
  button.textContent = "Ejecutando…";
  const out = await executeCode(code, ex);
  running = false;
  button.disabled = false;
  button.textContent = "▶ Ejecutar tests";
  if (date === today) showOutcome(out, code, ex, date);
}

function showOutcome(out, code, ex, date) {
  const results = $("results");
  const summary = addLine(results, "result-summary fail", "");
  if (out.status === "no-worker") {
    summary.textContent = "⚠️ Este navegador no permite ejecutar el código de forma segura. Probá con Chrome actualizado.";
    return;
  }
  renderConsole(out.logs, ex);
  if (out.status === "load-error") {
    summary.textContent = "⚠️ Error de sintaxis o al cargar tu código:";
    addLine(results, "test fail", out.message);
    return;
  }
  if (out.status === "missing") {
    summary.textContent = "⚠️ No encontré la función " + ex.fn + "(). Revisá el nombre.";
    return;
  }

  const timedOut = out.status === "timeout";
  const passed = out.rows.filter(r => r && r.ok).length;
  const testsOk = !timedOut && passed === ex.tests.length;
  const broken = brokenRules(code, ex, out.mutated);
  const allOk = testsOk && broken.length === 0;

  if (allOk) {
    summary.className = "result-summary ok";
    summary.textContent = "🎉 ¡Todos los tests pasaron! Desafío completado.";
  } else if (timedOut) {
    summary.textContent = "⏱️ Tu código tardó más de " + TEST_TIMEOUT_MS / 1000 + " segundos y lo detuve.";
    addLine(results, "test-note", "Suele ser un bucle infinito: revisá que la condición del bucle llegue a ser falsa.");
  } else if (testsOk) {
    summary.textContent = "Los tests pasan, pero falta cumplir una regla del enunciado:";
  } else {
    summary.textContent = "Pasaron " + passed + " de " + ex.tests.length + " tests. Revisá los que fallaron y volvé a intentar.";
  }

  for (const message of broken) addLine(results, "test fail", "✗ Regla: " + message);

  ex.tests.forEach((test, i) => {
    const row = out.rows[i];
    const text = callText(ex, i) + " → esperado " + formatValue(test.expected);
    if (!row) {
      if (timedOut && i === out.stuckTest) addLine(results, "test fail", "⏱ " + text + ", no terminó");
      return;
    }
    const div = addLine(results, "test " + (row.ok ? "pass" : "fail"), (row.ok ? "✓ " : "✗ ") + text +
      (row.ok ? "" : ", obtuviste " + (row.error || row.actual)));
    if (row.noReturn) addLine(div, "test-note", "La función no devolvió nada: ¿falta un return?");
  });

  if (allOk) {
    if (!state.completed[date]) {
      state.completed[date] = { exerciseId: ex.id, title: ex.title };
      state.history.unshift({ date, title: ex.title, topic: ex.topic });
      saveState();
    }
    renderHeader();
    renderHistory();
    showExplanation();
  }
}

// ===== Cambio de día =====
const IDLE_MS = 10 * 60 * 1000;
let lastActivity = 0;

function checkDay() {
  if (running || todayInSaoPaulo() === today) return;
  // Si se está trabajando en el desafío, no se lo cambia de golpe: se avisa.
  const working = Date.now() - lastActivity < IDLE_MS;
  if (working) {
    $("dayBanner").hidden = false;
    renderHeader();
  } else {
    goToToday();
  }
}
function goToToday() {
  today = todayInSaoPaulo();
  exercise = exerciseForDate(today);
  hintsShown = state.hintsUsed[today] || 0;
  lastActivity = 0;
  $("dayBanner").hidden = true;
  $("explanationBox").hidden = true;
  hideToast();
  clearResults();
  renderHeader();
  renderChallenge();
  if (state.completed[today]) showExplanation();
}

function renderRuta() {
  const wrap = $("rutaStages");
  wrap.innerHTML = "";
  for (const stage of RUTA) {
    const div = document.createElement("div");
    div.className = "stage";
    const h = document.createElement("h3");
    const [etapa, nombre] = stage.stage.split(" · ");
    h.innerHTML = "";
    h.append(document.createTextNode(etapa + " · "));
    const span = document.createElement("span");
    span.textContent = nombre;
    h.appendChild(span);
    const p = document.createElement("p");
    p.textContent = stage.goal;
    const ul = document.createElement("ul");
    for (const topic of stage.topics) {
      const li = document.createElement("li");
      li.textContent = topic;
      ul.appendChild(li);
    }
    div.append(h, p, ul);
    wrap.appendChild(div);
  }
}

function renderHistory() {
  const list = $("historyList");
  list.innerHTML = "";
  $("historyEmpty").style.display = state.history.length ? "none" : "";
  for (const item of state.history) {
    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = "✓ " + item.title;
    const right = document.createElement("span");
    right.className = "when";
    right.textContent = item.date + " · " + item.topic;
    li.append(left, right);
    list.appendChild(li);
  }
}

// Tabs
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("is-active", t === tab));
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("is-active", v.id === "view-" + tab.dataset.view));
  });
});

editor.addEventListener("input", () => {
  lastActivity = Date.now();
  updateLineNumbers();
  state.drafts[today] = editor.value;
  saveState();
});
editor.addEventListener("scroll", updateLineNumbers);
editor.addEventListener("keydown", e => {
  if (e.key === "Tab") {
    e.preventDefault();
    insertAtCursor("  ");
  }
});

$("runTests").addEventListener("click", runTests);
$("hintBtn").addEventListener("click", () => {
  if (hintsShown < exercise.hints.length) {
    hintsShown++;
    state.hintsUsed[today] = hintsShown;
    saveState();
    renderHints();
    updateHintButton();
  }
});
$("goToday").addEventListener("click", () => {
  goToToday();
  window.scrollTo({ top: 0 });
});

// ===== Aviso con acción (deshacer) =====
let toastTimer;
function showToast(text, actionLabel, action) {
  $("toastText").textContent = text;
  $("toastAction").textContent = actionLabel;
  $("toastAction").onclick = () => { hideToast(); action(); };
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 10000);
}
function hideToast() {
  clearTimeout(toastTimer);
  $("toast").hidden = true;
}

function setCode(code) {
  editor.value = code;
  state.drafts[today] = code;
  saveState();
  updateLineNumbers();
}
$("resetCode").addEventListener("click", () => {
  const previous = editor.value;
  if (previous === exercise.starter) return;
  setCode(exercise.starter);
  showToast("Código reiniciado.", "Deshacer", () => setCode(previous));
});

// ===== Barra de símbolos =====
// Los pares dejan el cursor en el medio o envuelven el texto seleccionado.
const SYMBOLS = [
  ["{ }", "{", "}"], ["( )", "(", ")"], ["[ ]", "[", "]"], ["=>", "=> "], [";", ";"], ["=", "="],
  ['" "', '"', '"'], ["` `", "`", "`"], [".", "."], [",", ","], ["<", "<"], [">", ">"], ["+", "+"], ["-", "-"],
  ["*", "*"], ["/", "/"], ["%", "%"], ["!", "!"], ["&&", "&& "], ["||", "|| "], ["$", "$"]
];
function insertAtCursor(before, after = "") {
  const { selectionStart: start, selectionEnd: end } = editor;
  const text = before + editor.value.slice(start, end) + after;
  editor.focus({ preventScroll: true });
  // execCommand mantiene el "deshacer" del teclado; setRangeText es la alternativa.
  if (!document.execCommand("insertText", false, text)) {
    editor.setRangeText(text, start, end, "end");
    editor.dispatchEvent(new Event("input"));
  }
  if (after) editor.setSelectionRange(start + before.length, end + before.length);
}
function moveCursor(delta) {
  const base = delta < 0 ? editor.selectionStart : editor.selectionEnd;
  const pos = Math.max(0, Math.min(editor.value.length, base + delta));
  editor.focus({ preventScroll: true });
  editor.setSelectionRange(pos, pos);
}
function addSymbol(label, name, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "symbol";
  button.textContent = label;
  button.setAttribute("aria-label", name);
  // Evita que el editor pierda el foco y se cierre el teclado del celular.
  button.addEventListener("mousedown", e => e.preventDefault());
  button.addEventListener("click", action);
  $("symbolBar").appendChild(button);
}
addSymbol("←", "Mover el cursor a la izquierda", () => moveCursor(-1));
addSymbol("→", "Mover el cursor a la derecha", () => moveCursor(1));
addSymbol("Tab", "Insertar sangría", () => insertAtCursor("  "));
for (const [label, before, after] of SYMBOLS) {
  addSymbol(label, "Insertar " + label, () => insertAtCursor(before, after));
}

renderHeader();
renderChallenge();
renderRuta();
renderHistory();
if (state.completed[today]) showExplanation();
setInterval(checkDay, 30000);
window.addEventListener("focus", checkDay);
window.addEventListener("pageshow", checkDay);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkDay(); });
