"use strict";
/* Ejercicios. Campos de cada uno:
   - id, title, topic, difficulty ("Fácil" | "Media" | "Difícil"), fn (nombre de la función)
   - description, example, starter, hints (3), explanation, solution
   - tests: { args: [...], expected } o { run: "código que usa la función y hace return", expected }
   - async: true (opcional) si la función devuelve una promesa
   - rules (opcional): restricciones del enunciado
   - since (obligatorio en los que se agreguen): "AAAA-MM-DD", una fecha futura desde la
     que entra en la rotación diaria. Así no cambian los desafíos de días ya pasados. */

const EXERCISES = [
  {
    id: "suma-pares", title: "Suma de números pares", topic: "Arrays y bucles", difficulty: "Fácil",
    fn: "sumaPares",
    description: "Escribe una función sumaPares(numeros) que reciba un array de números y devuelva la suma de solo los números pares. Si no hay pares, devuelve 0.",
    example: "sumaPares([1, 2, 3, 4, 6])  // 12\nsumaPares([1, 3, 5])        // 0",
    starter: "function sumaPares(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "Recorre el array con un for...of y acumula en una variable que empiece en 0.",
      "Un número es par si numero % 2 === 0. El operador % devuelve el resto de la división.",
      "Estructura: let total = 0; por cada n, si n % 2 === 0, total += n; al final return total."
    ],
    explanation: "Un número es par cuando al dividirlo entre 2 no sobra nada. La suma empieza en 0 por dos razones: sumarle algo no la altera, y si no hay ningún par ya tiene la respuesta correcta.",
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
    description: "Escribe contarVocales(texto) que devuelva cuántas vocales (a, e, i, o, u, sin importar mayúsculas) tiene el texto.",
    example: "contarVocales(\"Hola Mundo\")  // 4\ncontarVocales(\"xyz\")         // 0",
    starter: "function contarVocales(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Pasa el texto a minúsculas con toLowerCase() para no duplicar comparaciones.",
      "Guarda las vocales en un string \"aeiou\" y usa includes() por cada letra.",
      "Recorre cada carácter, y si \"aeiou\".includes(letra), suma 1 al contador."
    ],
    explanation: "Pasar todo a minúsculas primero deja solo cinco letras para comparar, en vez de diez. Preguntar si \"aeiou\" incluye la letra reemplaza cinco comparaciones unidas con ||, y es más fácil de leer.",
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
    description: "Escribe invertirTexto(texto) que devuelva el texto al revés, carácter por carácter.",
    example: "invertirTexto(\"hola\")       // \"aloh\"\ninvertirTexto(\"JavaScript\") // \"tpircSavaJ\"",
    starter: "function invertirTexto(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un string se puede convertir en array de caracteres con split(\"\").",
      "Los arrays tienen un método reverse() que invierte el orden.",
      "Combina: split(\"\") → reverse() → join(\"\") para volver a unir en un string."
    ],
    explanation: "Los textos no tienen reverse, pero los arrays sí. Por eso se convierte a array, se invierte y se vuelve a unir. También sirve un bucle que empiece por la última letra.",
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
    description: "Escribe esPalindromo(texto) que devuelva true si el texto se lee igual de izquierda a derecha que al revés. Ignora mayúsculas y espacios.",
    example: "esPalindromo(\"Anita lava la tina\") // true\nesPalindromo(\"hola\")               // false",
    starter: "function esPalindromo(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Primero limpia el texto: minúsculas y sin espacios (replaceAll(\" \", \"\") o una expresión regular).",
      "Compara el texto limpio con su versión invertida.",
      "Si limpio === limpio.split(\"\").reverse().join(\"\"), es palíndromo."
    ],
    explanation: "Hay que limpiar antes de comparar: si no, «Anita lava la tina» fallaría por los espacios y la mayúscula, aunque las letras coincidan. Con el texto limpio, basta con ver si es igual a su versión al revés.",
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
    description: "Escribe numeroMayor(numeros) que devuelva el número más grande del array. Puedes asumir que el array tiene al menos un elemento. No uses Math.max con spread: hazlo con un bucle.",
    example: "numeroMayor([3, 9, 2, 7]) // 9\nnumeroMayor([-5, -1, -8]) // -1",
    starter: "function numeroMayor(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "Empieza suponiendo que el mayor es el primer elemento: let mayor = numeros[0].",
      "Recorre el resto y, si un número supera al mayor actual, actualízalo.",
      "Al terminar el bucle, mayor guarda el valor más grande. Devuélvelo."
    ],
    rules: [
      { type: "forbid", pattern: "Math\\s*\\.\\s*max\\s*(\\(\\s*\\.\\.\\.|\\.\\s*apply)", message: "No uses Math.max con spread." },
      { type: "loop", message: "Resuélvelo con un bucle (for, while o forEach)." }
    ],
    explanation: "Se guarda el mayor visto hasta ahora y se cambia cuando aparece uno más grande. Empieza con el primer elemento y no con 0, porque con todos los números negativos el 0 ganaría sin estar en el array.",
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
    description: "Escribe filtrarPositivos(numeros) que devuelva un nuevo array solo con los números mayores que 0, en el mismo orden.",
    example: "filtrarPositivos([-2, 0, 5, -1, 3]) // [5, 3]",
    starter: "function filtrarPositivos(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "El método filter() crea un array nuevo con los elementos que cumplen una condición.",
      "filter recibe una función que devuelve true o false por cada elemento.",
      "Prueba: return numeros.filter(n => n > 0);"
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devuelve uno nuevo." }],
    explanation: "filter llama a tu función una vez por elemento y se queda con los que dan true. Devuelve un array nuevo, así que quien tenga el original no se lleva ninguna sorpresa.",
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
    description: "Escribe contarFrecuencias(items), que cuenta cuántas veces aparece cada elemento de un array. Devuelve un objeto: la clave es el elemento y el valor, su cantidad.",
    example: "contarFrecuencias([\"a\", \"b\", \"a\"]) // { a: 2, b: 1 }",
    starter: "function contarFrecuencias(items) {\n  // Tu código aquí\n}\n",
    hints: [
      "Empieza con un objeto vacío: const conteo = {};",
      "Por cada item, si todavía no existe la clave, vale undefined: usa (conteo[item] || 0) + 1.",
      "Asigna conteo[item] = (conteo[item] || 0) + 1 en cada vuelta y devuelve conteo."
    ],
    explanation: "La primera vez que aparece un elemento, su clave no existe y vale undefined. Sumarle 1 daría NaN: por eso se usa || 0. Contar así recorre la lista una sola vez, en lugar de volver a empezar por cada elemento.",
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
    description: "Escribe fizzBuzz(n) que devuelva un array con los números del 1 al n, pero reemplazando los múltiplos de 3 por \"Fizz\", los de 5 por \"Buzz\" y los de ambos por \"FizzBuzz\".",
    example: "fizzBuzz(5) // [1, 2, \"Fizz\", 4, \"Buzz\"]",
    starter: "function fizzBuzz(n) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un número es múltiplo de 3 si i % 3 === 0; lo mismo con 5.",
      "Cuidado con el orden: revisa primero el caso de ambos múltiplos (15), porque también cumple las otras dos.",
      "Bucle de 1 a n con if / else if / else y push() del valor que corresponda."
    ],
    explanation: "El 15 cumple las tres condiciones, y un if con else se queda con la primera que se cumple. Si el caso de 3 va antes, el 15 dará «Fizz» y nunca «FizzBuzz». De lo más específico a lo más general.",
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
    description: "Escribe factorial(n) que devuelva n! (el producto de 1 hasta n). Por definición, factorial(0) es 1.",
    example: "factorial(5) // 120\nfactorial(0) // 1",
    starter: "function factorial(n) {\n  // Tu código aquí\n}\n",
    hints: [
      "Acumula un producto que empiece en 1 (no en 0, o todo daría 0).",
      "Multiplica por cada número de 2 a n.",
      "También se puede con recursión: si n <= 1 devuelve 1; si no, n * factorial(n - 1)."
    ],
    explanation: "El producto empieza en 1 porque multiplicar por 1 no cambia nada; con 0, todo daría 0. Además resuelve solo el caso de factorial(0): el bucle no da ninguna vuelta y queda el 1.",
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
    description: "Escribe esPrimo(n) que devuelva true si n es un número primo (mayor que 1 y divisible solo por 1 y por sí mismo).",
    example: "esPrimo(7)  // true\nesPrimo(9)  // false\nesPrimo(1)  // false",
    starter: "function esPrimo(n) {\n  // Tu código aquí\n}\n",
    hints: [
      "Los números menores que 2 no son primos: devuelve false desde el principio.",
      "Prueba dividir n por cada número desde 2: si alguno da resto 0, no es primo.",
      "Solo hace falta probar hasta la raíz cuadrada de n: i * i <= n."
    ],
    explanation: "Los divisores vienen en parejas: si 36 se divide entre 9, también se divide entre 4. Uno de los dos es siempre menor o igual que la raíz, así que si no apareció ninguno hasta ahí, ya no va a aparecer.",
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
    description: "Escribe fibonacci(n) que devuelva el n-ésimo número de la secuencia de Fibonacci, donde fibonacci(0) = 0 y fibonacci(1) = 1. Cada número es la suma de los dos anteriores.",
    example: "fibonacci(6) // 8   (0,1,1,2,3,5,8)\nfibonacci(10) // 55",
    starter: "function fibonacci(n) {\n  // Tu código aquí\n}\n",
    hints: [
      "Guarda los dos últimos valores en variables a y b, empezando en 0 y 1.",
      "En cada paso: const siguiente = a + b; después a = b y b = siguiente.",
      "Repite el paso n veces y devuelve a. La recursión directa también funciona, pero repite tantas cuentas que con números grandes no termina."
    ],
    explanation: "Para el próximo número solo hacen falta los dos últimos: no hay que guardar el resto. Con recursión directa se calcula lo mismo una y otra vez: fibonacci(40) hace más de 300 millones de llamadas.",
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
    description: "Escribe eliminarDuplicados(items), que devuelve un array nuevo sin elementos repetidos. Cada uno queda en el lugar donde apareció por primera vez.",
    example: "eliminarDuplicados([1, 2, 2, 3, 1]) // [1, 2, 3]",
    starter: "function eliminarDuplicados(items) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un Set guarda valores únicos: los repetidos se ignoran solos.",
      "new Set(items) crea el conjunto; falta convertirlo de nuevo a array.",
      "El spread [...] convierte el Set en array: return [...new Set(items)];"
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devuelve uno nuevo." }],
    explanation: "Un Set no admite repetidos y recuerda el orden en que llegó cada valor. Hace justo lo que pide el enunciado, así que solo falta volver a convertirlo en array con [...].",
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
    description: "Escribe capitalizarPalabras(texto) que devuelva el texto con la primera letra de cada palabra en mayúscula y el resto en minúscula.",
    example: "capitalizarPalabras(\"hola MUNDO\") // \"Hola Mundo\"",
    starter: "function capitalizarPalabras(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Separa el texto en palabras con split(\" \").",
      "Para cada palabra: primera letra con charAt(0).toUpperCase() y el resto con slice(1).toLowerCase().",
      "Transforma cada palabra con map() y une todo con join(\" \")."
    ],
    explanation: "Se separa en palabras, se transforma cada una y se vuelven a unir. Hay que pasar el resto a minúsculas a propósito: si no, «ANA» quedaría igual en lugar de «Ana».",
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
    description: "Escribe sumaDigitos(n) que devuelva la suma de los dígitos de un número entero positivo.",
    example: "sumaDigitos(123) // 6\nsumaDigitos(907) // 16",
    starter: "function sumaDigitos(n) {\n  // Tu código aquí\n}\n",
    hints: [
      "Convierte el número a string con String(n) y recorre cada carácter.",
      "Cada carácter se vuelve número con Number(caracter).",
      "O con matemática: el último dígito es n % 10 y se descarta con Math.floor(n / 10)."
    ],
    explanation: "Como texto, un número es una lista de cifras fácil de recorrer. Pero cada cifra sigue siendo texto: sin Number, \"1\" + \"2\" da \"12\" y no 3.",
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
    description: "Escribe buscarIndice(items, buscado) que devuelva la posición de la primera aparición de buscado, o -1 si no está. No uses indexOf: hazlo con un bucle.",
    example: "buscarIndice([\"a\", \"b\", \"c\"], \"b\") // 1\nbuscarIndice([1, 2], 9)               // -1",
    starter: "function buscarIndice(items, buscado) {\n  // Tu código aquí\n}\n",
    hints: [
      "Necesitas el índice, así que usa un for clásico con i desde 0.",
      "Si items[i] === buscado, devuelve i en el momento (return corta el bucle).",
      "Si el bucle termina sin encontrarlo, devuelve -1."
    ],
    rules: [
      { type: "forbid", pattern: "\\.\\s*indexOf\\b", message: "No uses indexOf." },
      { type: "loop", message: "Resuélvelo con un bucle (for, while o forEach)." }
    ],
    explanation: "El return corta el bucle en cuanto aparece el valor, y por eso da la primera posición y no la última. Si el bucle termina sin haber salido, es que no estaba: solo entonces tiene sentido el -1.",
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
    description: "Escribe separarParesImpares(numeros) que devuelva un objeto { pares: [...], impares: [...] } con los números separados, en el orden original.",
    example: "separarParesImpares([1, 2, 3, 4]) // { pares: [2, 4], impares: [1, 3] }",
    starter: "function separarParesImpares(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "Crea el objeto resultado con dos arrays vacíos desde el principio.",
      "Por cada número, decide con % 2 a qué array va con push().",
      "Devuelve el objeto completo al final."
    ],
    explanation: "Se crean los dos grupos vacíos desde el principio, para que existan aunque no llegue ningún número. Con dos filter también funciona, pero la condición queda escrita dos veces.",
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
    description: "Escribe rotarArray(items, k), que devuelve un array nuevo con los elementos corridos k lugares a la derecha. Los que se salen por el final vuelven a entrar por el principio. k puede ser mayor que el largo.",
    example: "rotarArray([1, 2, 3, 4], 1) // [4, 1, 2, 3]\nrotarArray([1, 2, 3], 4)    // [3, 1, 2]",
    starter: "function rotarArray(items, k) {\n  // Tu código aquí\n}\n",
    hints: [
      "Si el array está vacío, devuelve un array vacío para evitar dividir por cero.",
      "La rotación efectiva es k % items.length.",
      "slice(-r) trae los últimos r elementos y slice(0, -r) el resto; únelos con spread o concat."
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devuelve uno nuevo." }],
    explanation: "Girar 7 lugares una lista de 5 es lo mismo que girar 2: por eso se usa el resto de la división. slice copia los dos trozos sin tocar el original, y solo falta unirlos al revés.",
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
    description: "Escribe parentesisBalanceados(texto), que devuelve true si cada (, [ y { se cierra con su pareja y en el orden correcto. \"([])\" está bien; \"([)]\" no.",
    example: "parentesisBalanceados(\"{[()]}\") // true\nparentesisBalanceados(\"{[(])}\") // false",
    starter: "function parentesisBalanceados(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Usa un array como pila: push al abrir, pop al cerrar.",
      "Guarda en un objeto qué apertura corresponde a cada cierre: { \")\": \"(\", \"]\": \"[\", \"}\": \"{\" }.",
      "Si al cerrar la pila está vacía o el tope no coincide, devuelve false. Al final, la pila debe quedar vacía."
    ],
    explanation: "El último que se abre es el primero que se tiene que cerrar, y una pila funciona así. Contar cuántos hay de cada uno no alcanza: «(]» y «)(» tendrían las cantidades bien y el orden mal.",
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
    description: "Escribe contarPalabras(texto) que devuelva cuántas palabras hay. Las palabras se separan por espacios; puede haber espacios de más al principio, al final o entre palabras.",
    example: "contarPalabras(\"  hola   mundo  \") // 2\ncontarPalabras(\"\")                  // 0",
    starter: "function contarPalabras(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "trim() quita los espacios de los extremos; si queda vacío, son 0 palabras.",
      "split(/\\s+/) separa por uno o más espacios seguidos.",
      "El largo del array resultante es la cantidad de palabras."
    ],
    explanation: "Separar por un solo espacio crea palabras vacías cuando hay dos seguidos. \\s+ toma todos los espacios juntos como un único separador. El texto vacío se revisa aparte porque split devuelve [\"\"], que tiene un elemento.",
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
    description: "Escribe promedio(numeros) que devuelva el promedio (media aritmética). Si el array está vacío, devuelve 0.",
    example: "promedio([2, 4, 6]) // 4\npromedio([])        // 0",
    starter: "function promedio(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "Primero suma todos los números; reduce() es ideal para eso.",
      "numeros.reduce((acc, n) => acc + n, 0) da la suma total.",
      "Divide la suma por numeros.length, cuidando el caso vacío."
    ],
    explanation: "El array vacío va aparte porque 0 dividido 0 da NaN, que después se contagia a cualquier cuenta. El 0 inicial de reduce también importa: sin él, con un array vacío lanza un error.",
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
    description: "Escribe rangoNumeros(numeros), que devuelve la diferencia entre el número mayor y el menor del array. Puedes asumir que hay al menos uno.",
    example: "rangoNumeros([3, 9, 2, 7]) // 7  (9 - 2)",
    starter: "function rangoNumeros(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "Sigue dos variables en la misma pasada: mayor y menor, ambas desde el primer elemento.",
      "Actualiza cada una cuando corresponda.",
      "Al final devuelve mayor - menor."
    ],
    explanation: "Se pueden buscar los dos extremos en el mismo recorrido. Ordenar también serviría, pero hace mucho más trabajo del necesario y sort cambiaría el array de quien te llamó.",
    solution: "function rangoNumeros(numeros) {\n  let mayor = numeros[0], menor = numeros[0];\n  for (const n of numeros) {\n    if (n > mayor) mayor = n;\n    if (n < menor) menor = n;\n  }\n  return mayor - menor;\n}",
    tests: [
      { args: [[3, 9, 2, 7]], expected: 7 },
      { args: [[5, 5, 5]], expected: 0 },
      { args: [[-10, 10]], expected: 20 },
      { args: [[10]], expected: 0 }
    ]
  },
  {
    id: "aplanar", title: "Aplanar un nivel", topic: "Arrays anidados", difficulty: "Media",
    fn: "aplanar",
    description: "Escribe aplanar(items), que recibe un array donde algunos elementos pueden ser otros arrays, y devuelve uno solo con todo junto. Solo tienes que abrir el primer nivel.",
    example: "aplanar([1, [2, 3], 4, [5]]) // [1, 2, 3, 4, 5]",
    starter: "function aplanar(items) {\n  // Tu código aquí\n}\n",
    hints: [
      "Array.isArray(x) te dice si un elemento es un array.",
      "Si es array, agrega cada uno de sus elementos; si no, agrega el elemento.",
      "También existe items.flat() — pero intenta primero la versión con bucle."
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devuelve uno nuevo." }],
    explanation: "Array.isArray distingue los dos casos: un elemento suelto se agrega tal cual; un array se abre y se agrega su contenido. typeof no sirve para esto, porque para un array responde \"object\".",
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
    description: "Dos palabras son anagramas si usan exactamente las mismas letras, la misma cantidad de veces, como \"roma\" y \"amor\". Escribe esAnagrama(a, b), que devuelve true si lo son. Ignora mayúsculas y espacios.",
    example: "esAnagrama(\"amor\", \"roma\") // true\nesAnagrama(\"hola\", \"halo\") // true\nesAnagrama(\"hola\", \"holaa\") // false",
    starter: "function esAnagrama(a, b) {\n  // Tu código aquí\n}\n",
    hints: [
      "Si los largos (sin espacios) difieren, ya no pueden ser anagramas.",
      "Ordenar las letras de ambas y comparar es el camino más corto: split, sort, join.",
      "Antes de comparar, deja las dos iguales de limpias: en minúsculas y sin espacios."
    ],
    explanation: "Dos palabras con las mismas letras quedan idénticas al ordenarlas, sin importar cómo estaban. Es un buen truco: llevar los dos datos a una misma forma y después comparar es más simple que ir letra por letra.",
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
    description: "Escribe mcd(a, b), que devuelve el máximo común divisor de dos enteros positivos: el número más grande que divide a los dos sin que sobre nada.",
    example: "mcd(12, 18) // 6\nmcd(7, 5)   // 1",
    starter: "function mcd(a, b) {\n  // Tu código aquí\n}\n",
    hints: [
      "El algoritmo de Euclides: mcd(a, b) es igual a mcd(b, a % b).",
      "Repite hasta que el resto sea 0; el último divisor es la respuesta.",
      "Con while (b !== 0) { const resto = a % b; a = b; b = resto; } y devuelve a."
    ],
    explanation: "Todo número que divide a los dos divide también al resto de su división. Por eso se pueden cambiar por otros más pequeños sin perder la respuesta, hasta que el resto es 0. Tiene más de dos mil años y se sigue usando.",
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
    description: "Escribe sumaCuadrados(numeros) que devuelva la suma de cada número elevado al cuadrado.",
    example: "sumaCuadrados([1, 2, 3]) // 14  (1 + 4 + 9)",
    starter: "function sumaCuadrados(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "El cuadrado de n es n * n (o n ** 2).",
      "reduce() puede acumular sumando el cuadrado de cada elemento.",
      "numeros.reduce((acc, n) => acc + n * n, 0)"
    ],
    explanation: "reduce lleva el total de una vuelta a la siguiente. También se puede con map y después sumar; aquí se hace todo junto, y no se crea un array que nadie más va a usar.",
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
    description: "Escribe ordenarPorLongitud(palabras) que devuelva un array nuevo con las palabras ordenadas de la más corta a la más larga. No modifiques el array original.",
    example: "ordenarPorLongitud([\"sol\", \"luna\", \"a\"]) // [\"a\", \"sol\", \"luna\"]",
    starter: "function ordenarPorLongitud(palabras) {\n  // Tu código aquí\n}\n",
    hints: [
      "sort() ordena en el lugar: copia primero con [...palabras] para no mutar el original.",
      "sort recibe una función comparadora que devuelve un número negativo, cero o positivo.",
      "Compara largos: (a, b) => a.length - b.length."
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devuelve uno nuevo." }],
    explanation: "sort mira solo el signo de lo que devuelves: negativo deja a primero, positivo pone a b. Al restar los largos sale justo eso. Se copia antes porque sort cambia el mismo array que recibe.",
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
    description: "Escribe interseccion(a, b) que devuelva los elementos que están en ambos arrays, sin duplicados y en el orden en que aparecen en a.",
    example: "interseccion([1, 2, 3, 2], [2, 4]) // [2]",
    starter: "function interseccion(a, b) {\n  // Tu código aquí\n}\n",
    hints: [
      "Convierte b en un Set: preguntarle setB.has(x) es inmediato, sin recorrer la lista.",
      "Filtra a quedándote con los que estén en el Set.",
      "Para evitar duplicados en el resultado, pasa el filtro por un Set o controla con includes."
    ],
    explanation: "Preguntarle a un Set si tiene un valor es inmediato, tenga diez elementos o un millón. Con b.includes se recorrería b entero por cada elemento de a: con dos listas de mil, un millón de comparaciones.",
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
    description: "Escribe primeraNoRepetida(texto) que devuelva el primer carácter que aparece una sola vez. Si todos se repiten, devuelve null.",
    example: "primeraNoRepetida(\"aabbcdd\") // \"c\"\nprimeraNoRepetida(\"aabb\")    // null",
    starter: "function primeraNoRepetida(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Primera pasada: cuenta cuántas veces aparece cada carácter en un objeto.",
      "Segunda pasada: recorre el texto en orden y devuelve el primero cuyo conteo sea 1.",
      "Si ninguno cumple, devuelve null."
    ],
    explanation: "Mientras recorres no puedes saber si una letra volverá a aparecer. Por eso hacen falta dos vueltas: la primera cuenta todo, y la segunda busca en orden la primera que quedó en 1.",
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
    description: "Escribe comprimirTexto(texto), que acorta las repeticiones seguidas: cada carácter se escribe una vez, con cuántas veces aparece seguido. Si solo está una vez, lleva un 1.",
    example: "comprimirTexto(\"aaabbc\") // \"a3b2c1\"\ncomprimirTexto(\"abc\")    // \"a1b1c1\"",
    starter: "function comprimirTexto(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Recorre el texto contando cuántas veces seguidas aparece el mismo carácter.",
      "Cuando el carácter cambia (o se acaba el texto), agrega carácter + cantidad al resultado.",
      "Un truco: compara texto[i] con texto[i + 1]; si difieren, se cerró una racha."
    ],
    explanation: "Una racha termina cuando el carácter siguiente es distinto, o cuando no hay siguiente. Comparar con texto[i + 1] cubre los dos casos: pasado el final da undefined, que nunca es igual a una letra.",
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
    description: "Un tramo es un grupo de elementos seguidos de un array. Escribe sumaMaximaSubarray(numeros), que devuelve la suma más grande que se puede conseguir con un tramo de al menos un elemento.",
    example: "sumaMaximaSubarray([-2, 1, -3, 4, -1, 2, 1]) // 6  ([4, -1, 2, 1])",
    starter: "function sumaMaximaSubarray(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "Lleva la mejor suma que termina en el número actual: actual = Math.max(n, actual + n).",
      "La idea: si la suma acumulada resta, conviene empezar de nuevo desde el número actual.",
      "Guarda también el máximo global visto y devuélvelo al final."
    ],
    explanation: "En cada número hay una sola decisión: seguir con lo acumulado o empezar de nuevo desde aquí. Si lo que traes es negativo, solo resta, y conviene soltarlo. Así se evita probar todos los tramos posibles. Se conoce como algoritmo de Kadane.",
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
    description: "Escribe diasEntre(desde, hasta) que reciba dos fechas en formato \"AAAA-MM-DD\" y devuelva cuántos días hay entre ellas (siempre positivo).",
    example: "diasEntre(\"2026-12-24\", \"2026-12-31\") // 7",
    starter: "function diasEntre(desde, hasta) {\n  // Tu código aquí\n}\n",
    hints: [
      "Date.parse(\"2026-12-24\") devuelve milisegundos desde 1970 (en UTC para este formato).",
      "La diferencia en milisegundos dividida por (1000 * 60 * 60 * 24) da los días.",
      "Usa Math.abs() para que el resultado sea positivo sin importar el orden, y Math.round() por seguridad."
    ],
    explanation: "Una fecha AAAA-MM-DD se interpreta en UTC, donde todos los días duran 24 horas. Con la hora local, un día de cambio de horario tiene 23 o 25, y la división no daría un número entero.",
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
    description: "Escribe segundoMayor(numeros) que devuelva el segundo valor más grande del array, sin contar repetidos del mayor. Puedes asumir que hay al menos dos valores distintos.",
    example: "segundoMayor([3, 9, 2, 9, 7]) // 7",
    starter: "function segundoMayor(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "Sigue dos variables: mayor y segundo, ambas empezando en -Infinity.",
      "Si un número supera al mayor, el mayor anterior pasa a ser el segundo.",
      "Si no supera al mayor pero sí al segundo (y no es igual al mayor), actualiza el segundo."
    ],
    explanation: "Cuando aparece un nuevo mayor, el anterior no se pierde: pasa a ser el segundo. Por eso se guarda antes de reemplazarlo. Los iguales al mayor se ignoran, o el segundo terminaría repitiéndolo.",
    solution: "function segundoMayor(numeros) {\n  let mayor = -Infinity, segundo = -Infinity;\n  for (const n of numeros) {\n    if (n > mayor) { segundo = mayor; mayor = n; }\n    else if (n < mayor && n > segundo) segundo = n;\n  }\n  return segundo;\n}",
    tests: [
      { args: [[3, 9, 2, 9, 7]], expected: 7 },
      { args: [[1, 2]], expected: 1 },
      { args: [[10, 10, 5]], expected: 5 },
      { args: [[-1, -5, -3]], expected: -3 },
      { args: [[10, 10, 5, 1]], expected: 5 }
    ]
  },
  // ===== Ejercicios nuevos (desde 2026-12-28) =====
  {
    id: "temperatura", title: "De Celsius a Fahrenheit", topic: "Operadores", difficulty: "Fácil",
    fn: "celsiusAFahrenheit",
    description: "Escribe celsiusAFahrenheit(celsius) que convierta una temperatura. La fórmula es: multiplicar por 9, dividir por 5 y sumar 32.",
    example: "celsiusAFahrenheit(0)   // 32\ncelsiusAFahrenheit(100) // 212",
    starter: "function celsiusAFahrenheit(celsius) {\n  // Tu código aquí\n}\n",
    hints: [
      "Basta con una sola línea: una cuenta y un return.",
      "La multiplicación y la división se hacen antes que la suma, así que no necesitas paréntesis.",
      "Traduce la fórmula en orden: celsius * 9 / 5 + 32."
    ],
    explanation: "JavaScript hace primero * y /, y después +, igual que en matemáticas. Por eso la fórmula se escribe tal como se lee. Si dudas del orden, los paréntesis no molestan y ayudan a quien lee.",
    solution: "function celsiusAFahrenheit(celsius) {\n  return celsius * 9 / 5 + 32;\n}",
    tests: [
      { args: [0], expected: 32 },
      { args: [100], expected: 212 },
      { args: [-40], expected: -40 },
      { args: [25], expected: 77 }
    ]
  },
  {
    id: "bisiesto", title: "¿Es bisiesto?", topic: "Condicionales", difficulty: "Fácil",
    fn: "esBisiesto",
    description: "Escribe esBisiesto(anio) que devuelva true si el año es bisiesto. Lo es si es divisible por 4, salvo los divisibles por 100, que solo lo son si también son divisibles por 400.",
    example: "esBisiesto(2024) // true\nesBisiesto(1900) // false\nesBisiesto(2000) // true",
    starter: "function esBisiesto(anio) {\n  // Tu código aquí\n}\n",
    hints: [
      "Divisible por 4 se escribe anio % 4 === 0.",
      "Hay dos caminos para ser bisiesto: divisible por 400, o divisible por 4 pero no por 100.",
      "Une los dos caminos con || y, dentro del segundo, usa &&."
    ],
    explanation: "La regla tiene una excepción y una excepción de la excepción, y cada una es una parte de la condición. Una comparación ya da true o false: escribir if (…) return true; else return false; no agrega nada.",
    solution: "function esBisiesto(anio) {\n  return anio % 400 === 0 || (anio % 4 === 0 && anio % 100 !== 0);\n}",
    tests: [
      { args: [2024], expected: true },
      { args: [1900], expected: false },
      { args: [2000], expected: true },
      { args: [2023], expected: false }
    ]
  },
  {
    id: "aplicar-operacion", title: "Aplicar una operación", topic: "Funciones", difficulty: "Fácil",
    fn: "aplicarOperacion",
    description: "Escribe aplicarOperacion(a, b, operacion), donde operacion es una función. Devuelve el resultado de llamarla con a y b.",
    example: "aplicarOperacion(2, 3, (x, y) => x + y) // 5\naplicarOperacion(2, 3, (x, y) => x * y) // 6",
    starter: "function aplicarOperacion(a, b, operacion) {\n  // Tu código aquí\n}\n",
    hints: [
      "En JavaScript una función es un valor más: se puede recibir como parámetro.",
      "Para ejecutar la función recibida, pon paréntesis después de su nombre.",
      "Pásale a y b, y no te olvides del return."
    ],
    explanation: "Sin paréntesis, operacion es la función misma, como cualquier otro valor. Con paréntesis, se ejecuta. Poder pasarla sin ejecutarla es lo que hace posible map, filter y los eventos de un botón.",
    solution: "function aplicarOperacion(a, b, operacion) {\n  return operacion(a, b);\n}",
    tests: [
      { run: "return aplicarOperacion(2, 3, (x, y) => x + y);", expected: 5 },
      { run: "return aplicarOperacion(2, 3, (x, y) => x * y);", expected: 6 },
      { run: "return aplicarOperacion(10, 4, (x, y) => x - y);", expected: 6 },
      { run: "return aplicarOperacion(\"a\", \"b\", (x, y) => y + x);", expected: "ba" }
    ]
  },
  {
    id: "presentar", title: "Presentar a una persona", topic: "Objetos y destructuring", difficulty: "Fácil",
    fn: "presentar",
    description: "Escribe presentar(persona) que reciba un objeto con nombre y ciudad, y devuelva \"Ana vive en Lima\". Si no tiene ciudad, usa \"un lugar secreto\".",
    example: "presentar({ nombre: \"Ana\", ciudad: \"Lima\" }) // \"Ana vive en Lima\"\npresentar({ nombre: \"Leo\" }) // \"Leo vive en un lugar secreto\"",
    starter: "function presentar(persona) {\n  // Tu código aquí\n}\n",
    hints: [
      "Con destructuring sacas propiedades a variables: const { nombre } = persona;",
      "El destructuring acepta valores por defecto: { ciudad = \"...\" }.",
      "Arma el texto con una plantilla entre comillas invertidas y ${nombre}."
    ],
    explanation: "El valor por defecto entra solo cuando la propiedad es undefined, es decir, cuando falta. Escrito junto al nombre, quien lee la función ve enseguida qué espera y qué pasa si no llega.",
    solution: "function presentar(persona) {\n  const { nombre, ciudad = \"un lugar secreto\" } = persona;\n  return `${nombre} vive en ${ciudad}`;\n}",
    tests: [
      { args: [{ nombre: "Ana", ciudad: "Lima" }], expected: "Ana vive en Lima" },
      { args: [{ nombre: "Leo" }], expected: "Leo vive en un lugar secreto" },
      { args: [{ ciudad: "Fortaleza", nombre: "Bia" }], expected: "Bia vive en Fortaleza" }
    ]
  },
  {
    id: "dividir", title: "División con error", topic: "Errores", difficulty: "Fácil",
    fn: "dividir",
    description: "Escribe dividir(a, b) que devuelva a dividido b. Si b es 0, lanza un Error con el mensaje \"No se puede dividir por cero\".",
    example: "dividir(10, 2) // 5\ndividir(1, 0)  // Error: No se puede dividir por cero",
    starter: "function dividir(a, b) {\n  // Tu código aquí\n}\n",
    hints: [
      "Revisa primero el caso inválido, antes de hacer la cuenta.",
      "Un error se crea con new Error(\"mensaje\").",
      "Crear el error no basta: hay que lanzarlo con throw."
    ],
    explanation: "En JavaScript 1 / 0 da Infinity sin avisar, y ese valor puede llegar lejos antes de que alguien lo note. Lanzar un error en el lugar donde ocurre ahorra buscar la causa después.",
    solution: "function dividir(a, b) {\n  if (b === 0) throw new Error(\"No se puede dividir por cero\");\n  return a / b;\n}",
    tests: [
      { args: [10, 2], expected: 5 },
      { args: [0, 5], expected: 0 },
      { run: "try {\n  dividir(1, 0);\n  return \"no lanzó ningún error\";\n} catch (e) {\n  return e.message;\n}", expected: "No se puede dividir por cero" }
    ]
  },
  {
    id: "contador", title: "Fábrica de contadores", topic: "Closures", difficulty: "Media",
    fn: "crearContador",
    description: "Escribe crearContador(inicio) que devuelva una función. Cada vez que se la llama, suma 1 y devuelve el valor nuevo. Cada contador es independiente; si no se pasa inicio, empieza en 0.",
    example: "const c = crearContador(5);\nc(); // 6\nc(); // 7",
    starter: "function crearContador(inicio) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un parámetro puede tener valor por defecto: function f(x = 0).",
      "Guarda el valor en una variable dentro de crearContador, pero fuera de la función que devuelves.",
      "La función devuelta recuerda esa variable: le suma 1 y la devuelve."
    ],
    explanation: "La función que devuelves sigue viendo la variable aunque crearContador ya haya terminado: eso es un closure. Cada llamada a crearContador crea una variable nueva, y por eso los contadores no se mezclan.",
    solution: "function crearContador(inicio = 0) {\n  let valor = inicio;\n  return () => {\n    valor++;\n    return valor;\n  };\n}",
    tests: [
      { run: "const c = crearContador(5);\nreturn [c(), c(), c()];", expected: [6, 7, 8] },
      { run: "const c = crearContador();\nreturn c();", expected: 1 },
      { run: "const a = crearContador(0);\nconst b = crearContador(100);\na(); a();\nreturn [a(), b()];", expected: [3, 101] }
    ]
  },
  {
    id: "mi-map", title: "Tu propio map", topic: "Funciones y arrays", difficulty: "Media",
    fn: "miMap",
    description: "Escribe miMap(items, transformar) que devuelva un array nuevo con el resultado de aplicar transformar a cada elemento. La función recibe el elemento y su índice. No uses map().",
    example: "miMap([1, 2, 3], n => n * 2) // [2, 4, 6]",
    starter: "function miMap(items, transformar) {\n  // Tu código aquí\n}\n",
    hints: [
      "Empieza con un array vacío para el resultado.",
      "Necesitas el índice, así que conviene un for clásico.",
      "En cada vuelta, agrega con push lo que devuelve transformar(items[i], i)."
    ],
    rules: [{ type: "forbid", pattern: "\\.\\s*map\\s*\\(", message: "No uses map(): ármalo con un bucle." }],
    explanation: "map no hace nada especial: recorre, llama a tu función con cada elemento y guarda lo que devuelve. El recorrido es siempre igual y lo que cambia lo pone quien llama. Todos los métodos con callback funcionan así.",
    solution: "function miMap(items, transformar) {\n  const resultado = [];\n  for (let i = 0; i < items.length; i++) {\n    resultado.push(transformar(items[i], i));\n  }\n  return resultado;\n}",
    tests: [
      { run: "return miMap([1, 2, 3], n => n * 2);", expected: [2, 4, 6] },
      { run: "return miMap([\"a\", \"b\"], (x, i) => x + i);", expected: ["a0", "b1"] },
      { run: "return miMap([], n => n);", expected: [] }
    ]
  },
  {
    id: "agrupar-por", title: "Agrupar por propiedad", topic: "Objetos", difficulty: "Media",
    fn: "agruparPor",
    description: "Escribe agruparPor(items, clave) que agrupe un array de objetos según el valor de una propiedad. Devuelve un objeto donde cada clave tiene el array de sus elementos.",
    example: "agruparPor([{ t: \"a\", n: 1 }, { t: \"b\", n: 2 }, { t: \"a\", n: 3 }], \"t\")\n// { a: [{ t: \"a\", n: 1 }, { t: \"a\", n: 3 }], b: [{ t: \"b\", n: 2 }] }",
    starter: "function agruparPor(items, clave) {\n  // Tu código aquí\n}\n",
    hints: [
      "Se parece a contar frecuencias, pero cada valor es un array en lugar de un número.",
      "Como la clave está en una variable, accede con corchetes: item[clave].",
      "Si el grupo todavía no existe, créalo como [] antes de hacer push."
    ],
    explanation: "Con item.clave buscarías una propiedad que se llame «clave». Los corchetes usan el valor de la variable, que solo se conoce al ejecutar. Y el array se crea la primera vez, porque push no existe en undefined.",
    solution: "function agruparPor(items, clave) {\n  const grupos = {};\n  for (const item of items) {\n    const valor = item[clave];\n    if (!grupos[valor]) grupos[valor] = [];\n    grupos[valor].push(item);\n  }\n  return grupos;\n}",
    tests: [
      { args: [[{ t: "a", n: 1 }, { t: "b", n: 2 }, { t: "a", n: 3 }], "t"], expected: { a: [{ t: "a", n: 1 }, { t: "a", n: 3 }], b: [{ t: "b", n: 2 }] } },
      { args: [[{ edad: 20 }, { edad: 30 }], "edad"], expected: { "20": [{ edad: 20 }], "30": [{ edad: 30 }] } },
      { args: [[], "x"], expected: {} }
    ]
  },
  {
    id: "invertir-objeto", title: "Invertir claves y valores", topic: "Objetos", difficulty: "Media",
    fn: "invertirObjeto",
    description: "Escribe invertirObjeto(objeto) que devuelva un objeto nuevo donde los valores pasan a ser claves y las claves pasan a ser valores.",
    example: "invertirObjeto({ a: \"x\", b: \"y\" }) // { x: \"a\", y: \"b\" }",
    starter: "function invertirObjeto(objeto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Object.entries(objeto) devuelve pares [clave, valor].",
      "Puedes desarmar cada par en el bucle: for (const [clave, valor] of ...).",
      "En el objeto nuevo, asigna resultado[valor] = clave."
    ],
    explanation: "Un objeto no se puede recorrer con for...of, pero Object.entries lo convierte en una lista de pares. Atención: si dos claves tienen el mismo valor, al invertir queda solo la última, porque las claves no se repiten.",
    solution: "function invertirObjeto(objeto) {\n  const resultado = {};\n  for (const [clave, valor] of Object.entries(objeto)) {\n    resultado[valor] = clave;\n  }\n  return resultado;\n}",
    tests: [
      { args: [{ a: "x", b: "y" }], expected: { x: "a", y: "b" } },
      { args: [{ uno: 1, dos: 2 }], expected: { "1": "uno", "2": "dos" } },
      { args: [{}], expected: {} }
    ]
  },
  {
    id: "carrito", title: "Total del carrito", topic: "Objetos y reduce", difficulty: "Media",
    fn: "totalCarrito",
    description: "Escribe totalCarrito(productos) que sume precio por cantidad de cada producto. Si un producto no indica cantidad, cuéntalo como 1.",
    example: "totalCarrito([{ precio: 10, cantidad: 2 }, { precio: 5 }]) // 25",
    starter: "function totalCarrito(productos) {\n  // Tu código aquí\n}\n",
    hints: [
      "Es una acumulación: sirve un bucle o reduce().",
      "Cuidado: una cantidad 0 es válida, así que || 1 daría un total equivocado.",
      "Usa un valor por defecto al desarmar el objeto: { precio, cantidad = 1 }."
    ],
    explanation: "Un valor por defecto se usa solo si falta el dato. || lo usa también con 0, y un producto con cantidad 0 se cobraría una vez. Es uno de los errores más comunes al trabajar con cantidades.",
    solution: "function totalCarrito(productos) {\n  return productos.reduce((total, { precio, cantidad = 1 }) => total + precio * cantidad, 0);\n}",
    tests: [
      { args: [[{ precio: 10, cantidad: 2 }, { precio: 5 }]], expected: 25 },
      { args: [[{ precio: 100, cantidad: 0 }, { precio: 1, cantidad: 3 }]], expected: 3 },
      { args: [[]], expected: 0 }
    ]
  },
  {
    id: "slug", title: "Crear un slug", topic: "Strings", difficulty: "Media",
    fn: "crearSlug",
    description: "Escribe crearSlug(titulo) para usar un título en una dirección web: en minúsculas, sin tildes, sin signos y con las palabras unidas por un solo guion.",
    example: "crearSlug(\"Hola Mundo\")        // \"hola-mundo\"\ncrearSlug(\"¡Qué día  genial!\") // \"que-dia-genial\"",
    starter: "function crearSlug(titulo) {\n  // Tu código aquí\n}\n",
    hints: [
      "normalize(\"NFD\") separa cada letra de su tilde; las tildes se quitan con replace(/[\\u0300-\\u036f]/g, \"\").",
      "Reemplaza todo grupo de caracteres que no sean letras ni números por un guion: /[^a-z0-9]+/g.",
      "Al final, quita los guiones que hayan quedado en los extremos: /^-|-$/g."
    ],
    explanation: "Cada paso deja el texto más simple para el siguiente, y el orden importa: si quitaras los signos antes que las tildes, la «á» desaparecería en lugar de convertirse en «a».",
    solution: "function crearSlug(titulo) {\n  return titulo\n    .normalize(\"NFD\")\n    .replace(/[\\u0300-\\u036f]/g, \"\")\n    .toLowerCase()\n    .replace(/[^a-z0-9]+/g, \"-\")\n    .replace(/^-|-$/g, \"\");\n}",
    tests: [
      { args: ["Hola Mundo"], expected: "hola-mundo" },
      { args: ["¡Qué día  genial!"], expected: "que-dia-genial" },
      { args: ["  JavaScript 2026  "], expected: "javascript-2026" },
      { args: ["Año nuevo"], expected: "ano-nuevo" }
    ]
  },
  {
    id: "mover-ceros", title: "Ceros al final", topic: "Arrays y métodos", difficulty: "Media",
    fn: "moverCeros",
    description: "Escribe moverCeros(numeros) que devuelva un array nuevo con todos los ceros al final, conservando el orden de los demás. No modifiques el original.",
    example: "moverCeros([0, 1, 0, 3, 12]) // [1, 3, 12, 0, 0]",
    starter: "function moverCeros(numeros) {\n  // Tu código aquí\n}\n",
    hints: [
      "Piénsalo como dos grupos: los que no son cero y los que sí.",
      "filter() te da cada grupo sin tocar el original.",
      "Une los dos grupos con spread: [...unos, ...otros]."
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devuelve uno nuevo." }],
    explanation: "Separar en dos grupos y unirlos dice exactamente lo que pide el enunciado. filter conserva el orden, así que nadie cambia de lugar dentro de su grupo, y el array original no se toca.",
    solution: "function moverCeros(numeros) {\n  return [...numeros.filter(n => n !== 0), ...numeros.filter(n => n === 0)];\n}",
    tests: [
      { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
      { args: [[0, 0]], expected: [0, 0] },
      { args: [[4, 2]], expected: [4, 2] },
      { args: [[]], expected: [] }
    ]
  },
  {
    id: "parsear-json", title: "JSON sin sustos", topic: "Errores (try/catch)", difficulty: "Media",
    fn: "parsearJSON",
    description: "Escribe parsearJSON(texto, porDefecto) que convierta un texto JSON en un valor. Si el texto no es JSON válido, devuelve porDefecto en lugar de fallar.",
    example: "parsearJSON('{\"a\":1}', null) // { a: 1 }\nparsearJSON(\"{mal}\", {})      // {}",
    starter: "function parsearJSON(texto, porDefecto) {\n  // Tu código aquí\n}\n",
    hints: [
      "JSON.parse(texto) hace la conversión, pero lanza un error si el texto es inválido.",
      "Lo que puede fallar va dentro de try { ... }.",
      "En catch, devuelve el valor por defecto."
    ],
    explanation: "Un texto que llega de fuera puede venir mal, y JSON.parse responde con un error. Como es algo esperable, se atrapa y se sigue con otro valor. Deja dentro del try solo esa línea: así no escondes otros errores.",
    solution: "function parsearJSON(texto, porDefecto) {\n  try {\n    return JSON.parse(texto);\n  } catch {\n    return porDefecto;\n  }\n}",
    tests: [
      { args: ["{\"a\":1}", null], expected: { a: 1 } },
      { args: ["{mal}", {}], expected: {} },
      { args: ["", 0], expected: 0 },
      { args: ["false", true], expected: false }
    ]
  },
  {
    id: "nombre-async", title: "Esperar un usuario", topic: "Promesas (async/await)", difficulty: "Media",
    fn: "obtenerNombre", async: true,
    description: "Escribe la función asíncrona obtenerNombre(cargarUsuario). cargarUsuario() devuelve una promesa con un objeto { nombre }. Devuelve el nombre en mayúsculas; si la promesa falla, devuelve \"INVITADO\".",
    example: "await obtenerNombre(async () => ({ nombre: \"Ana\" })) // \"ANA\"",
    starter: "async function obtenerNombre(cargarUsuario) {\n  // Tu código aquí\n}\n",
    hints: [
      "Dentro de una función async, await espera el resultado de una promesa.",
      "Primero espera el usuario; después usa su nombre con toUpperCase().",
      "Cuando una promesa falla, await lanza el error: lo atrapas con try/catch."
    ],
    explanation: "await espera el resultado sin bloquear el resto de la página, y si la promesa falla lanza el error en esa línea. Por eso un try/catch común sirve igual que en el código sin promesas.",
    solution: "async function obtenerNombre(cargarUsuario) {\n  try {\n    const usuario = await cargarUsuario();\n    return usuario.nombre.toUpperCase();\n  } catch {\n    return \"INVITADO\";\n  }\n}",
    tests: [
      { run: "return await obtenerNombre(async () => ({ nombre: \"Ana\" }));", expected: "ANA" },
      { run: "return await obtenerNombre(\n  () => new Promise(ok => setTimeout(() => ok({ nombre: \"leo\" }), 30))\n);", expected: "LEO" },
      { run: "return await obtenerNombre(async () => {\n  throw new Error(\"sin conexión\");\n});", expected: "INVITADO" }
    ]
  },
  {
    id: "dos-sumas", title: "Dos que suman", topic: "Algoritmos (Map)", difficulty: "Difícil",
    fn: "dosSumas",
    description: "Escribe dosSumas(numeros, objetivo) que devuelva los índices [i, j], con i menor que j, de los dos números que suman el objetivo. Siempre hay exactamente una solución.",
    example: "dosSumas([2, 7, 11, 15], 9) // [0, 1]",
    starter: "function dosSumas(numeros, objetivo) {\n  // Tu código aquí\n}\n",
    hints: [
      "Con dos bucles, uno dentro de otro, funciona, pero compara todos los pares. Se puede en un solo recorrido.",
      "Para cada número ya sabes cuál le falta: objetivo - numero.",
      "Guarda en un Map cada número visto con su índice, y consulta si el que falta ya apareció."
    ],
    explanation: "Para cada número ya sabes cuál le falta. En lugar de volver a buscarlo en toda la lista, se le pregunta a un Map que recuerda lo ya visto y responde al instante. Se usa un poco de memoria para ahorrar mucho tiempo.",
    solution: "function dosSumas(numeros, objetivo) {\n  const vistos = new Map();\n  for (let i = 0; i < numeros.length; i++) {\n    const falta = objetivo - numeros[i];\n    if (vistos.has(falta)) return [vistos.get(falta), i];\n    vistos.set(numeros[i], i);\n  }\n}",
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-1, 5, 8, -3], 5], expected: [2, 3] }
    ]
  },
  {
    id: "aplanar-profundo", title: "Aplanar sin límite", topic: "Recursión", difficulty: "Difícil",
    fn: "aplanarProfundo",
    description: "Escribe aplanarProfundo(items) que aplane un array con cualquier cantidad de niveles. No uses flat().",
    example: "aplanarProfundo([1, [2, [3, [4]]]]) // [1, 2, 3, 4]",
    starter: "function aplanarProfundo(items) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un array dentro de otro es el mismo problema, más pequeño: piensa en recursión.",
      "Si el elemento es un array, aplánalo llamando a la misma función.",
      "Agrega al resultado cada elemento del array ya aplanado, con spread."
    ],
    rules: [{ type: "forbid", pattern: "\\.\\s*flat(Map)?\\s*\\(", message: "No uses flat()." }],
    explanation: "No sabes cuántos niveles hay, así que un bucle por nivel no alcanza. La función resuelve uno y, si encuentra otro array, se llama a sí misma. Termina porque cada vez queda un nivel menos.",
    solution: "function aplanarProfundo(items) {\n  const resultado = [];\n  for (const item of items) {\n    if (Array.isArray(item)) resultado.push(...aplanarProfundo(item));\n    else resultado.push(item);\n  }\n  return resultado;\n}",
    tests: [
      { args: [[1, [2, [3, [4]]]]], expected: [1, 2, 3, 4] },
      { args: [[[[[]]], 1]], expected: [1] },
      { args: [[1, 2]], expected: [1, 2] },
      { args: [[["a", ["b"]], [["c"]]]], expected: ["a", "b", "c"] }
    ]
  },
  {
    id: "busqueda-binaria", title: "Búsqueda binaria", topic: "Algoritmos", difficulty: "Difícil",
    fn: "busquedaBinaria",
    description: "Escribe busquedaBinaria(ordenados, buscado) que devuelva el índice del número en un array ordenado sin repetidos, o -1 si no está. Descarta la mitad en cada paso: no uses indexOf, findIndex ni includes.",
    example: "busquedaBinaria([1, 3, 5, 7, 9], 7) // 3\nbusquedaBinaria([1, 3, 5], 4)       // -1",
    starter: "function busquedaBinaria(ordenados, buscado) {\n  // Tu código aquí\n}\n",
    hints: [
      "Mantén dos límites, inicio y fin, que marcan la zona donde todavía puede estar.",
      "Mira el elemento del medio: Math.floor((inicio + fin) / 2). ¿Es mayor o menor que el buscado?",
      "Si el del medio es menor, inicio = medio + 1; si es mayor, fin = medio - 1. Repite mientras inicio <= fin."
    ],
    rules: [{ type: "forbid", pattern: "\\.\\s*(indexOf|lastIndexOf|findIndex|findLastIndex|includes)\\b", message: "No uses indexOf, findIndex ni includes." }],
    explanation: "Como está ordenado, mirar el del medio dice en qué mitad puede estar, y la otra se descarta entera. En un millón de elementos basta con unas 20 comparaciones. Es como buscar una palabra en un diccionario.",
    solution: "function busquedaBinaria(ordenados, buscado) {\n  let inicio = 0, fin = ordenados.length - 1;\n  while (inicio <= fin) {\n    const medio = Math.floor((inicio + fin) / 2);\n    if (ordenados[medio] === buscado) return medio;\n    if (ordenados[medio] < buscado) inicio = medio + 1;\n    else fin = medio - 1;\n  }\n  return -1;\n}",
    tests: [
      { args: [[1, 3, 5, 7, 9], 7], expected: 3 },
      { args: [[1, 3, 5], 4], expected: -1 },
      { args: [[2, 4], 2], expected: 0 },
      { args: [[2, 4], 4], expected: 1 },
      { args: [[], 1], expected: -1 }
    ]
  },
  {
    id: "componer", title: "Componer funciones", topic: "Funciones", difficulty: "Difícil",
    fn: "componer",
    description: "Escribe componer(...funciones), que devuelve una función nueva. Al llamarla con un valor, aplica la última función, le pasa el resultado a la anterior y así hasta la primera. Sin funciones, devuelve el mismo valor.",
    example: "const f = componer(x => x + 1, x => x * 2);\nf(5); // 11  (primero 5 * 2, después + 1)",
    starter: "function componer(...funciones) {\n  // Tu código aquí\n}\n",
    hints: [
      "...funciones junta todos los argumentos en un array.",
      "Tienes que devolver una función que reciba el valor inicial.",
      "reduceRight recorre de derecha a izquierda: el acumulador es el valor que va pasando de función en función."
    ],
    explanation: "Lo que devuelve una función entra en la siguiente. Va de derecha a izquierda porque así se lee f(g(x)): primero g. El valor inicial de reduceRight es el dato, y por eso sin funciones sale tal cual.",
    solution: "function componer(...funciones) {\n  return valor => funciones.reduceRight((acc, f) => f(acc), valor);\n}",
    tests: [
      { run: "return componer(x => x + 1, x => x * 2)(5);", expected: 11 },
      { run: "return componer(x => x + \"!\", x => x.trim())(\" hola \");", expected: "hola!" },
      { run: "return componer()(7);", expected: 7 },
      { run: "return componer(x => x - 1, x => x * x, x => x + 2)(1);", expected: 8 }
    ]
  },
  {
    id: "clonar", title: "Copia profunda", topic: "Objetos y recursión", difficulty: "Difícil",
    fn: "clonarProfundo",
    description: "Escribe clonarProfundo(valor) que copie objetos y arrays con todos sus niveles, de modo que cambiar la copia no afecte al original. No uses structuredClone ni JSON.",
    example: "const a = { x: { y: 1 } };\nconst b = clonarProfundo(a);\nb.x.y = 2;\na.x.y; // 1",
    starter: "function clonarProfundo(valor) {\n  // Tu código aquí\n}\n",
    hints: [
      "El spread { ...obj } copia solo el primer nivel: los objetos internos siguen compartidos.",
      "Si el valor no es un objeto (o es null), se devuelve tal cual. Ese es el caso base.",
      "Para arrays, map con la misma función. Para objetos, recorre Object.entries y clona cada valor."
    ],
    rules: [{ type: "forbid", pattern: "\\bstructuredClone\\b|\\bJSON\\b", message: "No uses structuredClone ni JSON." }],
    explanation: "Una variable no guarda el objeto, sino cómo llegar a él. Copiar solo el primer nivel deja los de dentro compartidos: por eso hay que crear uno nuevo en cada nivel. Cuidado con null, porque typeof null también es \"object\".",
    solution: "function clonarProfundo(valor) {\n  if (valor === null || typeof valor !== \"object\") return valor;\n  if (Array.isArray(valor)) return valor.map(clonarProfundo);\n  const copia = {};\n  for (const [clave, v] of Object.entries(valor)) copia[clave] = clonarProfundo(v);\n  return copia;\n}",
    tests: [
      { args: [{ x: { y: 1 }, z: [1, { w: 2 }] }], expected: { x: { y: 1 }, z: [1, { w: 2 }] } },
      { run: "const a = { x: { y: 1 } };\nconst b = clonarProfundo(a);\nb.x.y = 2;\nreturn a.x.y;", expected: 1 },
      { run: "const a = [[1], [2]];\nconst b = clonarProfundo(a);\nb[0].push(9);\nreturn a;", expected: [[1], [2]] },
      { args: [null], expected: null },
      { args: [5], expected: 5 }
    ]
  },
  {
    id: "romanos", title: "Números romanos", topic: "Strings y objetos", difficulty: "Difícil",
    fn: "romanoANumero",
    description: "Escribe romanoANumero(romano) que convierta un número romano válido (I, V, X, L, C, D, M) en un entero. Recuerda que IV es 4 y IX es 9.",
    example: "romanoANumero(\"XIV\")     // 14\nromanoANumero(\"MCMXCIV\") // 1994",
    starter: "function romanoANumero(romano) {\n  // Tu código aquí\n}\n",
    hints: [
      "Guarda el valor de cada letra en un objeto: { I: 1, V: 5, X: 10, ... }.",
      "En general se suman los valores. ¿Cuándo hay que restar?",
      "Si una letra vale menos que la que le sigue, se resta; si no, se suma."
    ],
    explanation: "IV, IX, XL y los demás parecen seis casos especiales, pero son uno solo: una letra menor delante de una mayor se resta. Encontrar la regla que los une evita escribirlos todos.",
    solution: "function romanoANumero(romano) {\n  const valores = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };\n  let total = 0;\n  for (let i = 0; i < romano.length; i++) {\n    const actual = valores[romano[i]];\n    const siguiente = valores[romano[i + 1]] || 0;\n    total += actual < siguiente ? -actual : actual;\n  }\n  return total;\n}",
    tests: [
      { args: ["III"], expected: 3 },
      { args: ["XIV"], expected: 14 },
      { args: ["IX"], expected: 9 },
      { args: ["LVIII"], expected: 58 },
      { args: ["MCMXCIV"], expected: 1994 }
    ]
  },
  {
    id: "memoizar", title: "Recordar resultados", topic: "Closures", difficulty: "Difícil",
    fn: "memoizar",
    description: "Escribe memoizar(fn). fn recibe un argumento y puede ser lenta. Devuelve otra función que da lo mismo, pero que recuerda los resultados: si la llaman dos veces con el mismo argumento, fn se ejecuta solo la primera.",
    example: "const rapido = memoizar(lento);\nrapido(4); // calcula\nrapido(4); // devuelve lo guardado",
    starter: "function memoizar(fn) {\n  // Tu código aquí\n}\n",
    hints: [
      "Hace falta un lugar donde guardar resultados que sobreviva entre llamadas: un closure.",
      "Un Map sirve como caché: la clave es el argumento y el valor es el resultado.",
      "Pregunta con has(), no por el valor: el resultado guardado podría ser 0, false o undefined."
    ],
    explanation: "El Map queda en el closure: se conserva entre llamadas y nadie de fuera puede tocarlo. Se pregunta con has y no por el valor, porque un resultado 0 o false parecería que falta y se calcularía de nuevo.",
    solution: "function memoizar(fn) {\n  const cache = new Map();\n  return arg => {\n    if (!cache.has(arg)) cache.set(arg, fn(arg));\n    return cache.get(arg);\n  };\n}",
    tests: [
      { run: "const doble = memoizar(n => n * 2);\nreturn [doble(2), doble(5), doble(2)];", expected: [4, 10, 4] },
      { run: "let llamadas = 0;\nconst f = memoizar(n => { llamadas++; return n; });\nf(1); f(1); f(2);\nreturn llamadas;", expected: 2 },
      { run: "let llamadas = 0;\nconst f = memoizar(() => { llamadas++; return undefined; });\nf(1); f(1);\nreturn llamadas;", expected: 1 }
    ]
  },
  {
    id: "cargar-todos", title: "Cargar en paralelo", topic: "Promesas (Promise.all)", difficulty: "Difícil",
    fn: "cargarTodos", async: true,
    description: "Escribe la función asíncrona cargarTodos(ids, cargar). cargar(id) devuelve una promesa. Pide todos a la vez, no uno detrás de otro, y devuelve los resultados en el orden de ids.",
    example: "await cargarTodos([1, 2], async id => id * 10) // [10, 20]",
    starter: "async function cargarTodos(ids, cargar) {\n  // Tu código aquí\n}\n",
    hints: [
      "Con await dentro de un for, cada pedido espera al anterior. Aquí no sirve.",
      "Llama a cargar para cada id sin await: obtienes un array de promesas.",
      "Promise.all espera a todas y respeta el orden del array."
    ],
    explanation: "Llamar a cargar ya pone en marcha el pedido; await solo espera. Si primero los lanzas todos y después esperas, avanzan juntos: tres pedidos de un segundo tardan uno, y no tres.",
    solution: "async function cargarTodos(ids, cargar) {\n  return Promise.all(ids.map(id => cargar(id)));\n}",
    tests: [
      { run: "return await cargarTodos([1, 2, 3], async id => id * 10);", expected: [10, 20, 30] },
      { run: "// el primero tarda más, pero va primero\nconst esperar = ms => new Promise(ok => setTimeout(ok, ms));\nreturn await cargarTodos([40, 5], async ms => {\n  await esperar(ms);\n  return ms;\n});", expected: [40, 5] },
      { run: "// cuántos pedidos hubo a la vez\nlet activos = 0, maximo = 0;\nawait cargarTodos([1, 2, 3], async () => {\n  activos++;\n  maximo = Math.max(maximo, activos);\n  await new Promise(ok => setTimeout(ok, 20));\n  activos--;\n});\nreturn maximo;", expected: 3 }
    ]
  },
  {
    id: "fusionar", title: "Fusionar arrays ordenados", topic: "Algoritmos (dos punteros)", difficulty: "Difícil",
    fn: "fusionarOrdenados",
    description: "Escribe fusionarOrdenados(a, b) que una dos arrays ya ordenados en uno solo, también ordenado. No uses sort(): aprovecha que ya vienen en orden.",
    example: "fusionarOrdenados([1, 4, 6], [2, 5]) // [1, 2, 4, 5, 6]",
    starter: "function fusionarOrdenados(a, b) {\n  // Tu código aquí\n}\n",
    hints: [
      "Usa dos índices, uno para cada array, que empiecen en 0.",
      "Compara los dos elementos actuales, agrega el menor y avanza solo ese índice.",
      "Cuando un array se termina, agrega todo lo que quede del otro."
    ],
    rules: [{ type: "forbid", pattern: "\\.\\s*(sort|toSorted)\\s*\\(", message: "No uses sort()." }],
    explanation: "Como los dos ya vienen en orden, el próximo valor es siempre el primero de uno de ellos: basta con comparar esos dos. Unirlos y usar sort daría lo mismo, pero desaprovecha un trabajo que ya estaba hecho.",
    solution: "function fusionarOrdenados(a, b) {\n  const resultado = [];\n  let i = 0, j = 0;\n  while (i < a.length && j < b.length) {\n    if (a[i] <= b[j]) resultado.push(a[i++]);\n    else resultado.push(b[j++]);\n  }\n  return [...resultado, ...a.slice(i), ...b.slice(j)];\n}",
    tests: [
      { args: [[1, 4, 6], [2, 5]], expected: [1, 2, 4, 5, 6] },
      { args: [[], [1, 2]], expected: [1, 2] },
      { args: [[1, 1], [1]], expected: [1, 1, 1] },
      { args: [[10, 20], [1, 2, 3]], expected: [1, 2, 3, 10, 20] }
    ]
  },
  {
    id: "cesar", title: "Cifrado César", topic: "Strings", difficulty: "Difícil",
    fn: "cifrarCesar",
    description: "Escribe cifrarCesar(texto, salto) que reemplace cada letra de la a a la z por la que está salto lugares después, volviendo a la a al pasar la z. Conserva mayúsculas y deja igual todo lo demás. El salto puede ser negativo.",
    example: "cifrarCesar(\"abc xyz\", 3) // \"def abc\"\ncifrarCesar(\"Def\", -3)    // \"Abc\"",
    starter: "function cifrarCesar(texto, salto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Trabaja con la posición de cada letra en \"abcdefghijklmnopqrstuvwxyz\".",
      "El módulo hace la vuelta: (posicion + salto) % 26. Pero con negativos, % puede dar negativo.",
      "Para que siempre sea positivo: ((posicion + salto) % 26 + 26) % 26."
    ],
    explanation: "El resto de la división convierte una línea en un círculo: después de la posición 25 viene la 0. En JavaScript el resto de un número negativo es negativo, y por eso se suma 26 y se vuelve a aplicar.",
    solution: "function cifrarCesar(texto, salto) {\n  const abc = \"abcdefghijklmnopqrstuvwxyz\";\n  let resultado = \"\";\n  for (const c of texto) {\n    const pos = abc.indexOf(c.toLowerCase());\n    if (pos === -1) {\n      resultado += c;\n      continue;\n    }\n    const nueva = abc[((pos + salto) % 26 + 26) % 26];\n    resultado += c === c.toLowerCase() ? nueva : nueva.toUpperCase();\n  }\n  return resultado;\n}",
    tests: [
      { args: ["abc xyz", 3], expected: "def abc" },
      { args: ["Def", -3], expected: "Abc" },
      { args: ["Hola, Mundo!", 1], expected: "Ipmb, Nvoep!" },
      { args: ["abc", 52], expected: "abc" },
      { args: ["a", -27], expected: "z" }
    ]
  },
  {
    id: "rotar-matriz", title: "Rotar una matriz", topic: "Arrays anidados", difficulty: "Difícil",
    fn: "rotarMatriz",
    description: "Escribe rotarMatriz(matriz) que devuelva una matriz nueva girada 90 grados en el sentido de las manecillas del reloj. Puede no ser cuadrada, pero tiene al menos una fila.",
    example: "rotarMatriz([[1, 2], [3, 4]]) // [[3, 1], [4, 2]]",
    starter: "function rotarMatriz(matriz) {\n  // Tu código aquí\n}\n",
    hints: [
      "Dibújala en papel: ¿qué columna se convierte en la primera fila?",
      "La primera columna, leída de abajo hacia arriba, es la primera fila del resultado.",
      "Para cada columna, recorre las filas desde la última hasta la primera."
    ],
    explanation: "Lo que era una columna pasa a ser una fila. Hay que leerla de abajo hacia arriba: de arriba hacia abajo saldría reflejada, no girada. Dibujar una de 2 por 3 aclara más que pensar en índices.",
    solution: "function rotarMatriz(matriz) {\n  const resultado = [];\n  for (let c = 0; c < matriz[0].length; c++) {\n    const fila = [];\n    for (let f = matriz.length - 1; f >= 0; f--) fila.push(matriz[f][c]);\n    resultado.push(fila);\n  }\n  return resultado;\n}",
    tests: [
      { args: [[[1, 2], [3, 4]]], expected: [[3, 1], [4, 2]] },
      { args: [[[1, 2, 3], [4, 5, 6]]], expected: [[4, 1], [5, 2], [6, 3]] },
      { args: [[[7]]], expected: [[7]] },
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] }
    ]
  },
  {
    id: "sin-repetir", title: "Tramo más largo sin repetir", topic: "Algoritmos (ventana deslizante)", difficulty: "Difícil",
    fn: "tramoSinRepetir",
    description: "Escribe tramoSinRepetir(texto) que devuelva el largo del tramo continuo más largo sin caracteres repetidos.",
    example: "tramoSinRepetir(\"abcabcbb\") // 3  (\"abc\")\ntramoSinRepetir(\"bbbb\")     // 1",
    starter: "function tramoSinRepetir(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Piensa en una ventana con inicio y fin que se mueve sobre el texto.",
      "Avanza el fin de uno en uno. Si el carácter ya está en la ventana, hay que mover el inicio.",
      "Guarda en un Map la última posición de cada carácter; el inicio salta a esa posición + 1, pero nunca hacia atrás."
    ],
    explanation: "Si aparece un repetido, no hace falta empezar de cero: alcanza con mover el inicio hasta dejar fuera al primero de los dos. Los extremos solo avanzan, así que se recorre el texto una vez. Se llama ventana deslizante.",
    solution: "function tramoSinRepetir(texto) {\n  const ultima = new Map();\n  let inicio = 0, mejor = 0;\n  for (let fin = 0; fin < texto.length; fin++) {\n    const c = texto[fin];\n    if (ultima.has(c)) inicio = Math.max(inicio, ultima.get(c) + 1);\n    ultima.set(c, fin);\n    mejor = Math.max(mejor, fin - inicio + 1);\n  }\n  return mejor;\n}",
    tests: [
      { args: ["abcabcbb"], expected: 3 },
      { args: ["bbbb"], expected: 1 },
      { args: [""], expected: 0 },
      { args: ["pwwkew"], expected: 3 },
      { args: ["abba"], expected: 2 }
    ]
  },
  {
    id: "reintentar", title: "Reintentar si falla", topic: "Promesas y errores", difficulty: "Difícil",
    fn: "reintentar", async: true,
    description: "Escribe la función asíncrona reintentar(tarea, intentos). tarea() devuelve una promesa. Ejecútala hasta que funcione y devuelve su resultado, con un máximo de intentos (1 o más). Si fallan todos, lanza el último error.",
    example: "await reintentar(pedidoInestable, 3) // el resultado del primer intento que funcione",
    starter: "async function reintentar(tarea, intentos) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un bucle for cuenta los intentos; dentro va un try/catch.",
      "Si await tarea() funciona, devuelve el resultado: el return corta el bucle.",
      "En catch, guarda el error en una variable. Si el bucle termina, lánzala con throw."
    ],
    explanation: "Una red puede fallar una vez y funcionar a la siguiente. El await dentro del try es imprescindible: con return tarea() a secas, la promesa sale de la función antes de fallar y el catch nunca se entera.",
    solution: "async function reintentar(tarea, intentos) {\n  let ultimoError;\n  for (let i = 0; i < intentos; i++) {\n    try {\n      return await tarea();\n    } catch (error) {\n      ultimoError = error;\n    }\n  }\n  throw ultimoError;\n}",
    tests: [
      { run: "return await reintentar(async () => \"ok\", 3);", expected: "ok" },
      { run: "let n = 0;\nreturn await reintentar(async () => {\n  n++;\n  if (n < 3) throw new Error(\"falla\");\n  return n;\n}, 5);", expected: 3 },
      { run: "let n = 0;\ntry {\n  await reintentar(async () => {\n    n++;\n    throw new Error(\"falla \" + n);\n  }, 2);\n  return \"no lanzó ningún error\";\n} catch (e) {\n  return e.message;\n}", expected: "falla 2" }
    ]
  },
  {
    id: "permutaciones", title: "Todas las permutaciones", topic: "Recursión", difficulty: "Difícil",
    fn: "permutaciones",
    description: "Escribe permutaciones(texto) que devuelva todas las formas de ordenar sus letras, sin repetidos y en orden alfabético.",
    example: "permutaciones(\"abc\") // [\"abc\", \"acb\", \"bac\", \"bca\", \"cab\", \"cba\"]",
    starter: "function permutaciones(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Caso base: un texto de 0 o 1 letras tiene una sola permutación, él mismo.",
      "Fija una letra como primera y combínala con todas las permutaciones del resto.",
      "Guarda los resultados en un Set para evitar repetidos y ordena al final."
    ],
    explanation: "Cada letra toma su turno al frente y la misma función ordena las demás. Si quedan 3 letras, se resuelve el problema de 2, y así hasta 1. El resultado crece muy rápido: con 10 letras distintas ya son 3.628.800.",
    solution: "function permutaciones(texto) {\n  if (texto.length <= 1) return [texto];\n  const resultado = new Set();\n  for (let i = 0; i < texto.length; i++) {\n    const resto = texto.slice(0, i) + texto.slice(i + 1);\n    for (const p of permutaciones(resto)) resultado.add(texto[i] + p);\n  }\n  return [...resultado].sort();\n}",
    tests: [
      { args: ["abc"], expected: ["abc", "acb", "bac", "bca", "cab", "cba"] },
      { args: ["a"], expected: ["a"] },
      { args: ["aab"], expected: ["aab", "aba", "baa"] },
      { args: ["ba"], expected: ["ab", "ba"] }
    ]
  },
  // ===== Errores y promesas (desde 2027-01-04) =====
  {
    id: "leer-ciudad", title: "Leer sin romper", topic: "Errores (optional chaining)", difficulty: "Fácil", since: "2027-01-04",
    fn: "leerCiudad",
    description: "Escribe leerCiudad(usuario) que devuelva usuario.direccion.ciudad. Si falta el usuario, la dirección o la ciudad, devuelve \"Sin ciudad\" en lugar de fallar.",
    example: "leerCiudad({ direccion: { ciudad: \"Lima\" } }) // \"Lima\"\nleerCiudad({})   // \"Sin ciudad\"\nleerCiudad(null) // \"Sin ciudad\"",
    starter: "function leerCiudad(usuario) {\n  // Tu código aquí\n}\n",
    hints: [
      "Leer una propiedad de undefined o null lanza un TypeError: es el error más común en JavaScript.",
      "El operador ?. corta la lectura y da undefined si lo de la izquierda no existe.",
      "El operador ?? da un valor alternativo solo si lo de la izquierda es null o undefined."
    ],
    explanation: "?. se detiene y da undefined en cuanto falta algo, en lugar de lanzar un error. ?? pone entonces el valor por defecto. A diferencia de ||, respeta un 0 o un texto vacío, que son datos válidos.",
    solution: "function leerCiudad(usuario) {\n  return usuario?.direccion?.ciudad ?? \"Sin ciudad\";\n}",
    tests: [
      { args: [{ direccion: { ciudad: "Lima" } }], expected: "Lima" },
      { args: [{ direccion: {} }], expected: "Sin ciudad" },
      { args: [{}], expected: "Sin ciudad" },
      { args: [null], expected: "Sin ciudad" }
    ]
  },
  {
    id: "validar-edad", title: "Validar una edad", topic: "Errores (tipos de error)", difficulty: "Media", since: "2027-01-04",
    fn: "validarEdad",
    description: "Escribe validarEdad(edad) que devuelva la edad si es válida. Si no es un número (o es NaN), lanza un TypeError. Si es menor que 0 o mayor que 120, lanza un RangeError.",
    example: "validarEdad(30)   // 30\nvalidarEdad(\"30\") // TypeError\nvalidarEdad(-1)   // RangeError",
    starter: "function validarEdad(edad) {\n  // Tu código aquí\n}\n",
    hints: [
      "TypeError y RangeError se crean igual que Error: new TypeError(\"mensaje\").",
      "typeof NaN es \"number\", así que NaN necesita su propia comprobación: Number.isNaN(edad).",
      "Revisa primero el tipo y después el rango. Si nada falla, devuelve la edad."
    ],
    explanation: "Un error con su propio tipo le permite a quien llama decidir qué hacer en cada caso. Y al comprobar todo al principio, el resto de la función ya no tiene que desconfiar del dato. NaN hay que revisarlo aparte: su tipo es \"number\".",
    solution: "function validarEdad(edad) {\n  if (typeof edad !== \"number\" || Number.isNaN(edad)) {\n    throw new TypeError(\"La edad debe ser un número\");\n  }\n  if (edad < 0 || edad > 120) {\n    throw new RangeError(\"La edad debe estar entre 0 y 120\");\n  }\n  return edad;\n}",
    tests: [
      { run: "return [validarEdad(30), validarEdad(0), validarEdad(120)];", expected: [30, 0, 120] },
      { run: "try { validarEdad(\"30\"); return \"no lanzó\"; }\ncatch (e) { return e.name; }", expected: "TypeError" },
      { run: "try { validarEdad(NaN); return \"no lanzó\"; }\ncatch (e) { return e.name; }", expected: "TypeError" },
      { run: "try { validarEdad(-1); return \"no lanzó\"; }\ncatch (e) { return e.name; }", expected: "RangeError" },
      { run: "try { validarEdad(121); return \"no lanzó\"; }\ncatch (e) { return e.name; }", expected: "RangeError" }
    ]
  },
  {
    id: "con-limpieza", title: "Limpiar siempre", topic: "Errores (finally)", difficulty: "Media", since: "2027-01-04",
    fn: "conLimpieza",
    description: "Escribe conLimpieza(tarea, limpiar). Ejecuta tarea() y devuelve su resultado. limpiar() se tiene que ejecutar siempre después, incluso si la tarea falla; en ese caso, el error tiene que seguir su camino.",
    example: "conLimpieza(() => 42, () => console.log(\"listo\")) // muestra \"listo\" y devuelve 42",
    starter: "function conLimpieza(tarea, limpiar) {\n  // Tu código aquí\n}\n",
    hints: [
      "try puede ir acompañado de finally, con o sin catch.",
      "Lo que está en finally se ejecuta aunque haya un return o un error antes.",
      "Sin catch, el error no se pierde: sigue hacia quien llamó a la función."
    ],
    explanation: "finally corre si todo sale bien, si algo falla y también si hay un return antes. Es el lugar para quitar un «Cargando…» o cerrar un archivo. Si no puedes resolver el error, no lo atrapes: déjalo pasar.",
    solution: "function conLimpieza(tarea, limpiar) {\n  try {\n    return tarea();\n  } finally {\n    limpiar();\n  }\n}",
    tests: [
      { run: "let pasos = [];\nconst r = conLimpieza(() => { pasos.push(\"tarea\"); return 42; }, () => pasos.push(\"limpiar\"));\nreturn [r, pasos];", expected: [42, ["tarea", "limpiar"]] },
      { run: "let limpio = false;\ntry {\n  conLimpieza(() => { throw new Error(\"falla\"); }, () => { limpio = true; });\n  return \"no lanzó\";\n} catch (e) {\n  return [e.message, limpio];\n}", expected: ["falla", true] },
      { run: "return conLimpieza(() => \"valor\", () => \"otro\");", expected: "valor" }
    ]
  },
  {
    id: "validar-todos", title: "Juntar los errores", topic: "Errores (try/catch)", difficulty: "Media", since: "2027-01-04",
    fn: "validarTodos",
    description: "Escribe validarTodos(valores, validar). validar(valor) lanza un error si el valor es malo. Devuelve { validos, errores }: los valores buenos y los mensajes de error, en orden.",
    example: "// validar falla con los negativos\nvalidarTodos([1, -2, 3], validar) // { validos: [1, 3], errores: [\"-2 es negativo\"] }",
    starter: "function validarTodos(valores, validar) {\n  // Tu código aquí\n}\n",
    hints: [
      "Si el try rodea todo el bucle, el primer error lo corta. ¿Dónde conviene ponerlo?",
      "Pon el try/catch dentro del bucle: así cada valor se valida por separado.",
      "Agrega el valor a validos después de llamar a validar; en catch, agrega error.message a errores."
    ],
    explanation: "El lugar del try decide qué se interrumpe. Fuera del bucle, el primer fallo termina con todo. Dentro, afecta solo a ese valor, y puedes mostrar todos los errores juntos, como en un buen formulario.",
    solution: "function validarTodos(valores, validar) {\n  const validos = [];\n  const errores = [];\n  for (const valor of valores) {\n    try {\n      validar(valor);\n      validos.push(valor);\n    } catch (error) {\n      errores.push(error.message);\n    }\n  }\n  return { validos, errores };\n}",
    tests: [
      { run: "const validar = n => { if (n < 0) throw new Error(n + \" es negativo\"); };\nreturn validarTodos([1, -2, 3], validar);", expected: { validos: [1, 3], errores: ["-2 es negativo"] } },
      { run: "const validar = t => { if (!t) throw new Error(\"vacío\"); };\nreturn validarTodos([\"\", \"a\", \"\"], validar);", expected: { validos: ["a"], errores: ["vacío", "vacío"] } },
      { run: "return validarTodos([], () => {});", expected: { validos: [], errores: [] } }
    ]
  },
  {
    id: "error-propio", title: "Tu propio tipo de error", topic: "Errores (clases)", difficulty: "Difícil", since: "2027-01-04",
    fn: "ErrorDeCampo",
    description: "Escribe la clase ErrorDeCampo, que extiende Error. Su constructor recibe (campo, mensaje). El error debe tener message, name igual a \"ErrorDeCampo\" y una propiedad campo.",
    example: "const e = new ErrorDeCampo(\"email\", \"Falta el email\");\ne.campo;            // \"email\"\ne.message;          // \"Falta el email\"\ne instanceof Error; // true",
    starter: "class ErrorDeCampo {\n  // Tu código aquí\n}\n",
    hints: [
      "Una clase hereda de otra con extends.",
      "En el constructor, super(mensaje) llama al constructor de Error, que guarda message. Tiene que ir antes de usar this.",
      "Después de super, asigna this.name y this.campo."
    ],
    explanation: "Un error propio lleva datos extra, y con instanceof se atrapa solo ese caso. Así el programa distingue un dato mal cargado de un fallo inesperado.",
    solution: "class ErrorDeCampo extends Error {\n  constructor(campo, mensaje) {\n    super(mensaje);\n    this.name = \"ErrorDeCampo\";\n    this.campo = campo;\n  }\n}",
    tests: [
      { run: "const e = new ErrorDeCampo(\"email\", \"Falta el email\");\nreturn [e.campo, e.message, e.name];", expected: ["email", "Falta el email", "ErrorDeCampo"] },
      { run: "const e = new ErrorDeCampo(\"edad\", \"Inválida\");\nreturn [e instanceof ErrorDeCampo, e instanceof Error];", expected: [true, true] },
      { run: "try {\n  throw new ErrorDeCampo(\"clave\", \"Muy corta\");\n} catch (e) {\n  return String(e);\n}", expected: "ErrorDeCampo: Muy corta" }
    ]
  },
  {
    id: "esperar", title: "Una pausa con promesas", topic: "Promesas", difficulty: "Fácil", since: "2027-01-04",
    fn: "esperar", async: true,
    description: "Escribe esperar(ms, valor) que devuelva una promesa que se cumple con valor después de ms milisegundos.",
    example: "await esperar(500, \"listo\") // medio segundo después: \"listo\"",
    starter: "function esperar(ms, valor) {\n  // Tu código aquí\n}\n",
    hints: [
      "setTimeout(funcion, ms) ejecuta una función más tarde, pero no devuelve una promesa.",
      "new Promise(resolver => { ... }) crea una promesa: se cumple cuando llamas a resolver.",
      "Llama a resolver(valor) dentro del setTimeout y devuelve la promesa."
    ],
    explanation: "setTimeout no se puede esperar con await, porque no devuelve una promesa. new Promise lo envuelve: cuando pasa el tiempo se llama a resolver y quien esperaba continúa. Casi solo hace falta para adaptar funciones con callback.",
    solution: "function esperar(ms, valor) {\n  return new Promise(resolver => {\n    setTimeout(() => resolver(valor), ms);\n  });\n}",
    tests: [
      { run: "return await esperar(10, \"listo\");", expected: "listo" },
      { run: "// ¿espera de verdad?\nconst inicio = Date.now();\nawait esperar(60);\nreturn Date.now() - inicio >= 50;", expected: true },
      { run: "// el más corto termina primero\nconst orden = [];\nawait Promise.all([\n  esperar(60, \"b\").then(x => orden.push(x)),\n  esperar(5, \"a\").then(x => orden.push(x))\n]);\nreturn orden;", expected: ["a", "b"] }
    ]
  },
  {
    id: "en-orden", title: "Uno detrás de otro", topic: "Promesas (async/await)", difficulty: "Media", since: "2027-01-04",
    fn: "procesarEnOrden", async: true,
    description: "Escribe la función asíncrona procesarEnOrden(items, procesar). procesar(item) devuelve una promesa. Procésalos de uno en uno, empezando cada item cuando termina el anterior, y devuelve los resultados en orden.",
    example: "await procesarEnOrden([1, 2], async n => n * 2) // [2, 4]",
    starter: "async function procesarEnOrden(items, procesar) {\n  // Tu código aquí\n}\n",
    hints: [
      "Aquí no sirve Promise.all con map: empezaría todo a la vez.",
      "await dentro de un for...of sí frena el bucle hasta que la promesa termina.",
      "Cuidado con forEach: no espera a las funciones async."
    ],
    explanation: "await dentro de for...of detiene el bucle hasta que termina cada uno. Con forEach no funcionaría: lanza todos sin esperar. Es más lento que pedirlos juntos, pero necesario si el orden importa o el servidor limita los pedidos.",
    solution: "async function procesarEnOrden(items, procesar) {\n  const resultados = [];\n  for (const item of items) {\n    resultados.push(await procesar(item));\n  }\n  return resultados;\n}",
    tests: [
      { run: "return await procesarEnOrden([1, 2, 3], async n => n * 2);", expected: [2, 4, 6] },
      { run: "// cuántos hubo a la vez\nlet activos = 0, maximo = 0;\nawait procesarEnOrden([1, 2, 3], async () => {\n  activos++;\n  maximo = Math.max(maximo, activos);\n  await new Promise(ok => setTimeout(ok, 10));\n  activos--;\n});\nreturn maximo;", expected: 1 },
      { run: "return await procesarEnOrden([], async n => n);", expected: [] }
    ]
  },
  {
    id: "solo-exitosos", title: "Quedarse con lo que funcionó", topic: "Promesas (allSettled)", difficulty: "Media", since: "2027-01-04",
    fn: "soloExitosos", async: true,
    description: "Escribe la función asíncrona soloExitosos(promesas) que espere a todas y devuelva, en orden, los valores de las que se cumplieron. Las que fallan se ignoran.",
    example: "await soloExitosos([Promise.resolve(1), Promise.reject(new Error()), Promise.resolve(3)]) // [1, 3]",
    starter: "async function soloExitosos(promesas) {\n  // Tu código aquí\n}\n",
    hints: [
      "Promise.all falla entera si falla una sola. Necesitas otra función.",
      "Promise.allSettled espera a todas y nunca falla: da objetos con status.",
      "Filtra los que tienen status \"fulfilled\" y quédate con su value."
    ],
    explanation: "Con Promise.all, si falla una se pierden todas. allSettled espera a cada una y dice cómo terminó. Es lo que quieres cuando las partes son independientes, como las secciones de una pantalla.",
    solution: "async function soloExitosos(promesas) {\n  const resultados = await Promise.allSettled(promesas);\n  return resultados\n    .filter(r => r.status === \"fulfilled\")\n    .map(r => r.value);\n}",
    tests: [
      { run: "return await soloExitosos([\n  Promise.resolve(1),\n  Promise.reject(new Error(\"no\")),\n  Promise.resolve(3)\n]);", expected: [1, 3] },
      { run: "return await soloExitosos([Promise.reject(new Error(\"no\"))]);", expected: [] },
      { run: "// un valor falso también es un éxito\nreturn await soloExitosos([Promise.resolve(0), Promise.resolve(null)]);", expected: [0, null] }
    ]
  },
  {
    id: "tiempo-limite", title: "Con tiempo límite", topic: "Promesas (race)", difficulty: "Difícil", since: "2027-01-04",
    fn: "conTiempoLimite", async: true,
    description: "Escribe conTiempoLimite(promesa, ms). Si la promesa termina antes de ms milisegundos, da su mismo resultado o su mismo error. Si no, falla con un Error de mensaje \"Tiempo agotado\".",
    example: "await conTiempoLimite(pedidoLento, 1000) // Error: Tiempo agotado",
    starter: "function conTiempoLimite(promesa, ms) {\n  // Tu código aquí\n}\n",
    hints: [
      "Piénsalo como una carrera entre la promesa original y un reloj.",
      "Crea una segunda promesa que falle después de ms: new Promise((_, rechazar) => setTimeout(...)).",
      "Promise.race se queda con la primera que termina, sea éxito o error."
    ],
    explanation: "race se queda con la primera que termina, sea un resultado o un error. No cancela a la otra: solo deja de esperarla. Por eso, en una app real, conviene detener el reloj con clearTimeout si gana la promesa.",
    solution: "function conTiempoLimite(promesa, ms) {\n  let reloj;\n  const limite = new Promise((_, rechazar) => {\n    reloj = setTimeout(() => rechazar(new Error(\"Tiempo agotado\")), ms);\n  });\n  return Promise.race([promesa, limite]).finally(() => clearTimeout(reloj));\n}",
    tests: [
      { run: "return await conTiempoLimite(Promise.resolve(\"ok\"), 200);", expected: "ok" },
      { run: "const lenta = new Promise(ok => setTimeout(() => ok(\"tarde\"), 400));\ntry {\n  return await conTiempoLimite(lenta, 20);\n} catch (e) {\n  return e.message;\n}", expected: "Tiempo agotado" },
      { run: "try {\n  return await conTiempoLimite(Promise.reject(new Error(\"otro error\")), 200);\n} catch (e) {\n  return e.message;\n}", expected: "otro error" }
    ]
  },
  {
    id: "en-tandas", title: "Cargar en tandas", topic: "Promesas (concurrencia)", difficulty: "Difícil", since: "2027-01-04",
    fn: "cargarEnTandas", async: true,
    description: "Escribe la función asíncrona cargarEnTandas(ids, tamano, cargar). Pide los ids en grupos de tamano: todo un grupo a la vez, y el siguiente cuando termina el anterior. Devuelve todos los resultados en un solo array, en orden.",
    example: "// primero 1 y 2 juntos; después, 3\nawait cargarEnTandas([1, 2, 3], 2, async id => id * 10) // [10, 20, 30]",
    starter: "async function cargarEnTandas(ids, tamano, cargar) {\n  // Tu código aquí\n}\n",
    hints: [
      "Combina dos ideas: un bucle con await entre tandas y Promise.all dentro de cada una.",
      "Un for puede avanzar de a varios: i += tamano. Y slice(i, i + tamano) te da la tanda.",
      "Agrega los resultados de cada tanda con push(...resultadosDeLaTanda)."
    ],
    explanation: "Es el punto medio entre todo a la vez y uno por uno: va rápido sin saturar el servidor. slice no falla si la última tanda queda incompleta.",
    solution: "async function cargarEnTandas(ids, tamano, cargar) {\n  const resultados = [];\n  for (let i = 0; i < ids.length; i += tamano) {\n    const tanda = ids.slice(i, i + tamano);\n    resultados.push(...await Promise.all(tanda.map(id => cargar(id))));\n  }\n  return resultados;\n}",
    tests: [
      { run: "return await cargarEnTandas([1, 2, 3], 2, async id => id * 10);", expected: [10, 20, 30] },
      { run: "// cuántos hubo a la vez\nlet activos = 0, maximo = 0;\nawait cargarEnTandas([1, 2, 3, 4, 5], 2, async () => {\n  activos++;\n  maximo = Math.max(maximo, activos);\n  await new Promise(ok => setTimeout(ok, 10));\n  activos--;\n});\nreturn maximo;", expected: 2 },
      { run: "return await cargarEnTandas([], 3, async id => id);", expected: [] }
    ]
  },
  // ===== Clases, colecciones, expresiones regulares y recursión (desde 2027-01-11) =====
  {
    id: "intercambiar", title: "Intercambiar dos valores", topic: "Destructuring", difficulty: "Fácil", since: "2027-01-11",
    fn: "intercambiar",
    description: "Escribe intercambiar(par), que recibe un array de dos elementos y devuelve uno nuevo con el orden cambiado. No modifiques el original.",
    example: "intercambiar([1, 2])     // [2, 1]\nintercambiar([\"a\", \"b\"]) // [\"b\", \"a\"]",
    starter: "function intercambiar(par) {\n  // Tu código aquí\n}\n",
    hints: [
      "Puedes leer cada posición con par[0] y par[1].",
      "El destructuring también funciona con arrays: const [a, b] = par;",
      "Devuelve un array nuevo con las variables al revés: [b, a]."
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el array original: devuelve uno nuevo." }],
    explanation: "El destructuring de arrays asigna por posición. Con la misma idea se intercambian dos variables sin una auxiliar: [a, b] = [b, a].",
    solution: "function intercambiar([a, b]) {\n  return [b, a];\n}",
    tests: [
      { args: [[1, 2]], expected: [2, 1] },
      { args: [["a", "b"]], expected: ["b", "a"] },
      { args: [[null, 0]], expected: [0, null] }
    ]
  },
  {
    id: "dividir-cuenta", title: "Dividir la cuenta", topic: "Números", difficulty: "Fácil", since: "2027-01-11",
    fn: "dividirCuenta",
    description: "Escribe dividirCuenta(total, personas), que devuelve cuánto paga cada una, redondeado hacia arriba al entero siguiente, y cuánto sobra: { cadaUna, sobra }.",
    example: "dividirCuenta(100, 3) // { cadaUna: 34, sobra: 2 }\ndividirCuenta(90, 3)  // { cadaUna: 30, sobra: 0 }",
    starter: "function dividirCuenta(total, personas) {\n  // Tu código aquí\n}\n",
    hints: [
      "Math.ceil redondea hacia arriba, Math.floor hacia abajo y Math.round al más cercano.",
      "Lo que sobra es lo que pagan entre todas menos el total.",
      "Si la variable y la propiedad se llaman igual, basta con { cadaUna, sobra }."
    ],
    explanation: "Redondear no tiene una única respuesta correcta: aquí, hacia abajo faltaría dinero para pagar. Y se trabaja con enteros porque los decimales no son exactos: 0.1 + 0.2 da 0.30000000000000004.",
    solution: "function dividirCuenta(total, personas) {\n  const cadaUna = Math.ceil(total / personas);\n  const sobra = cadaUna * personas - total;\n  return { cadaUna, sobra };\n}",
    tests: [
      { args: [100, 3], expected: { cadaUna: 34, sobra: 2 } },
      { args: [90, 3], expected: { cadaUna: 30, sobra: 0 } },
      { args: [1, 4], expected: { cadaUna: 1, sobra: 3 } }
    ]
  },
  {
    id: "clase-rectangulo", title: "Tu primera clase", topic: "Clases", difficulty: "Fácil", since: "2027-01-11",
    fn: "Rectangulo",
    description: "Escribe la clase Rectangulo. Su constructor recibe ancho y alto, y los guarda. Tiene dos métodos: area() y perimetro().",
    example: "const r = new Rectangulo(3, 4);\nr.area();      // 12\nr.perimetro(); // 14",
    starter: "class Rectangulo {\n  // Tu código aquí\n}\n",
    hints: [
      "El método constructor se ejecuta al escribir new Rectangulo(3, 4).",
      "Guarda los datos en el objeto con this: this.ancho = ancho;",
      "En los métodos lee esos datos también con this: return this.ancho * this.alto;"
    ],
    explanation: "Una clase es un molde: cada new crea un objeto con sus propios datos y los mismos métodos. this es el objeto sobre el que se llamó al método.",
    solution: "class Rectangulo {\n  constructor(ancho, alto) {\n    this.ancho = ancho;\n    this.alto = alto;\n  }\n\n  area() {\n    return this.ancho * this.alto;\n  }\n\n  perimetro() {\n    return 2 * (this.ancho + this.alto);\n  }\n}",
    tests: [
      { run: "const r = new Rectangulo(3, 4);\nreturn [r.area(), r.perimetro()];", expected: [12, 14] },
      { run: "const r = new Rectangulo(5, 2);\nreturn [r.ancho, r.alto];", expected: [5, 2] },
      { run: "const a = new Rectangulo(1, 1);\nconst b = new Rectangulo(2, 2);\nreturn [a.area(), b.area()];", expected: [1, 4] }
    ]
  },
  {
    id: "clase-pila", title: "Una pila", topic: "Clases", difficulty: "Media", since: "2027-01-11",
    fn: "Pila",
    description: "Escribe la clase Pila: el último en entrar es el primero en salir. Métodos: agregar(x), quitar() (devuelve el último, o undefined si está vacía) y ver() (lo devuelve sin quitarlo). La propiedad tamano dice cuántos hay.",
    example: "const p = new Pila();\np.agregar(\"a\");\np.agregar(\"b\");\np.quitar(); // \"b\"\np.tamano;   // 1",
    starter: "class Pila {\n  // Tu código aquí\n}\n",
    hints: [
      "Guarda los elementos en un array dentro del objeto.",
      "push agrega al final, pop quita del final y at(-1) lee el último.",
      "tamano se usa sin paréntesis: escríbelo como getter, get tamano() { ... }."
    ],
    explanation: "Quien usa la pila no necesita saber que por dentro hay un array: mañana podrías cambiarlo sin que nadie lo note. tamano es un getter, que se calcula al leerlo. Si fuera un número guardado, habría que acordarse de actualizarlo.",
    solution: "class Pila {\n  #items = [];\n\n  agregar(x) {\n    this.#items.push(x);\n  }\n\n  quitar() {\n    return this.#items.pop();\n  }\n\n  ver() {\n    return this.#items.at(-1);\n  }\n\n  get tamano() {\n    return this.#items.length;\n  }\n}",
    tests: [
      { run: "const p = new Pila();\np.agregar(\"a\");\np.agregar(\"b\");\nreturn [p.quitar(), p.quitar()];", expected: ["b", "a"] },
      { run: "const p = new Pila();\np.agregar(1);\nreturn [p.ver(), p.ver(), p.tamano];", expected: [1, 1, 1] },
      { run: "const p = new Pila();\nreturn [p.quitar() === undefined, p.tamano];", expected: [true, 0] },
      { run: "const a = new Pila();\nconst b = new Pila();\na.agregar(1);\nreturn b.tamano;", expected: 0 }
    ]
  },
  {
    id: "clase-cuenta", title: "Una cuenta protegida", topic: "Clases (campos privados)", difficulty: "Media", since: "2027-01-11",
    fn: "Cuenta",
    description: "Escribe la clase Cuenta, que empieza con saldo 0. depositar(monto) suma y retirar(monto) resta. Si no hay saldo suficiente, retirar lanza un Error con el mensaje \"Saldo insuficiente\". El saldo se lee con cuenta.saldo, pero no se puede cambiar desde fuera.",
    example: "const c = new Cuenta();\nc.depositar(100);\nc.retirar(30);\nc.saldo; // 70",
    starter: "class Cuenta {\n  // Tu código aquí\n}\n",
    hints: [
      "Un campo que empieza con # es privado: solo se usa dentro de la clase.",
      "Declara #saldo = 0; al principio de la clase.",
      "Para leerlo desde fuera, agrega un getter: get saldo() { return this.#saldo; }."
    ],
    explanation: "Con el saldo privado, la única forma de cambiarlo es usar los métodos, que comprueban las reglas. Eso se llama encapsulación.",
    solution: "class Cuenta {\n  #saldo = 0;\n\n  get saldo() {\n    return this.#saldo;\n  }\n\n  depositar(monto) {\n    this.#saldo += monto;\n  }\n\n  retirar(monto) {\n    if (monto > this.#saldo) throw new Error(\"Saldo insuficiente\");\n    this.#saldo -= monto;\n  }\n}",
    tests: [
      { run: "const c = new Cuenta();\nc.depositar(100);\nc.retirar(30);\nreturn c.saldo;", expected: 70 },
      { run: "const c = new Cuenta();\nc.depositar(10);\ntry {\n  c.retirar(11);\n  return \"no lanzó\";\n} catch (e) {\n  return [e.message, c.saldo];\n}", expected: ["Saldo insuficiente", 10] },
      { run: "// intentar cambiarlo desde fuera\nconst c = new Cuenta();\nc.depositar(5);\ntry { c.saldo = 1000; } catch {}\nreturn c.saldo;", expected: 5 },
      { run: "const c = new Cuenta();\nc.depositar(5);\nc.retirar(5);\nreturn c.saldo;", expected: 0 }
    ]
  },
  {
    id: "clase-animales", title: "Heredar y ampliar", topic: "Clases (herencia)", difficulty: "Difícil", since: "2027-01-11",
    fn: "crearClases",
    description: "Dentro de crearClases define dos clases y devuélvelas en un objeto { Animal, Perro }. Animal recibe nombre y su método hablar() devuelve \"Luna hace un ruido\". Perro extiende Animal y su hablar() devuelve \"Luna hace un ruido: ¡guau!\", aprovechando el del padre.",
    example: "const { Animal, Perro } = crearClases();\nnew Animal(\"Luna\").hablar(); // \"Luna hace un ruido\"\nnew Perro(\"Luna\").hablar();  // \"Luna hace un ruido: ¡guau!\"",
    starter: "function crearClases() {\n  class Animal {\n    // Tu código aquí\n  }\n\n  // Define aquí la clase Perro\n\n  return { Animal, Perro };\n}\n",
    hints: [
      "Una clase hereda de otra con extends: class Perro extends Animal { ... }.",
      "Si Perro no define constructor, usa el de Animal.",
      "Dentro de un método, super.hablar() llama a la versión del padre."
    ],
    rules: [{ type: "require", pattern: "super\\s*\\.\\s*hablar", message: "Usa super.hablar() para aprovechar el método del padre." }],
    explanation: "super permite ampliar un método sin copiarlo: si cambia el mensaje de Animal, Perro se actualiza solo. Úsalo cuando la relación \"es un\" sea cierta.",
    solution: "function crearClases() {\n  class Animal {\n    constructor(nombre) {\n      this.nombre = nombre;\n    }\n\n    hablar() {\n      return `${this.nombre} hace un ruido`;\n    }\n  }\n\n  class Perro extends Animal {\n    hablar() {\n      return super.hablar() + \": ¡guau!\";\n    }\n  }\n\n  return { Animal, Perro };\n}",
    tests: [
      { run: "const { Animal } = crearClases();\nreturn new Animal(\"Luna\").hablar();", expected: "Luna hace un ruido" },
      { run: "const { Perro } = crearClases();\nreturn new Perro(\"Rex\").hablar();", expected: "Rex hace un ruido: ¡guau!" },
      { run: "const { Animal, Perro } = crearClases();\nreturn new Perro(\"Rex\") instanceof Animal;", expected: true }
    ]
  },
  {
    id: "diferencia", title: "Lo que falta en la otra lista", topic: "Set", difficulty: "Fácil", since: "2027-01-11",
    fn: "diferencia",
    description: "Escribe diferencia(a, b), que devuelve los elementos de a que no están en b, en su orden original.",
    example: "diferencia([1, 2, 3, 4], [2, 4]) // [1, 3]",
    starter: "function diferencia(a, b) {\n  // Tu código aquí\n}\n",
    hints: [
      "Es un filtro sobre a.",
      "Con b.includes(x) funciona, pero recorre b en cada vuelta.",
      "Crea un Set con b y pregunta con has(): la respuesta es inmediata."
    ],
    explanation: "Un Set responde si tiene un valor sin recorrerlo. Con includes, cada pregunta revisa la lista entera. Con diez elementos no se nota; con diez mil en cada lista son cien millones de comparaciones.",
    solution: "function diferencia(a, b) {\n  const enB = new Set(b);\n  return a.filter(x => !enB.has(x));\n}",
    tests: [
      { args: [[1, 2, 3, 4], [2, 4]], expected: [1, 3] },
      { args: [["a", "b"], []], expected: ["a", "b"] },
      { args: [[1, 1, 2], [2]], expected: [1, 1] },
      { args: [[], [1]], expected: [] }
    ]
  },
  {
    id: "mas-frecuente", title: "El más repetido", topic: "Map", difficulty: "Media", since: "2027-01-11",
    fn: "masFrecuente",
    description: "Escribe masFrecuente(items), que devuelve el elemento que más se repite. Si hay empate, el que apareció primero. Si el array está vacío, devuelve null. Atención: 1 y \"1\" son elementos distintos.",
    example: "masFrecuente([\"a\", \"b\", \"b\"]) // \"b\"\nmasFrecuente([1, \"1\", \"1\"])   // \"1\"",
    starter: "function masFrecuente(items) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un objeto no sirve aquí: convierte las claves en texto, así que 1 y \"1\" se mezclan.",
      "Un Map acepta claves de cualquier tipo: conteo.set(x, (conteo.get(x) ?? 0) + 1).",
      "Un Map recuerda el orden de llegada. Recórrelo y quédate con el mayor usando > y no >=, para respetar el empate."
    ],
    explanation: "En un objeto todas las claves se vuelven texto, así que 1 y \"1\" se mezclarían. Un Map los distingue. Y como recuerda el orden de llegada, en un empate gana solo el que apareció primero.",
    solution: "function masFrecuente(items) {\n  const conteo = new Map();\n  for (const x of items) conteo.set(x, (conteo.get(x) ?? 0) + 1);\n\n  let mejor = null;\n  let veces = 0;\n  for (const [x, n] of conteo) {\n    if (n > veces) {\n      mejor = x;\n      veces = n;\n    }\n  }\n  return mejor;\n}",
    tests: [
      { args: [["a", "b", "b"]], expected: "b" },
      { args: [[1, "1", "1"]], expected: "1" },
      { args: [[1, 1, "1"]], expected: 1 },
      { args: [["x", "y", "y", "x"]], expected: "x" },
      { args: [["z"]], expected: "z" },
      { args: [[]], expected: null }
    ]
  },
  {
    id: "cache-lru", title: "Una caché con límite", topic: "Map", difficulty: "Difícil", since: "2027-01-11",
    fn: "crearCache",
    description: "Una caché guarda pocos datos para tenerlos a mano. Escribe crearCache(limite), que devuelve un objeto con guardar(clave, valor) y leer(clave), que da undefined si no está. Al pasar el límite, borra la clave que lleva más tiempo sin usarse. Leer y guardar cuentan como uso.",
    example: "const c = crearCache(2);\nc.guardar(\"a\", 1);\nc.guardar(\"b\", 2);\nc.leer(\"a\");       // 1, ahora la menos usada es b\nc.guardar(\"c\", 3); // borra b",
    starter: "function crearCache(limite) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un Map recuerda el orden en que se agregaron las claves: la primera es la más antigua.",
      "Para marcar una clave como la última usada, bórrala y vuelve a agregarla: pasa al final.",
      "La más antigua se obtiene con mapa.keys().next().value."
    ],
    explanation: "Al leer una clave se borra y se vuelve a guardar: así queda al final del Map. La primera es entonces la que lleva más tiempo sin usarse, y no hace falta anotar fechas. Los navegadores deciden qué olvidar de una forma parecida.",
    solution: "function crearCache(limite) {\n  const datos = new Map();\n\n  function usar(clave, valor) {\n    datos.delete(clave);\n    datos.set(clave, valor);\n  }\n\n  return {\n    guardar(clave, valor) {\n      usar(clave, valor);\n      if (datos.size > limite) datos.delete(datos.keys().next().value);\n    },\n    leer(clave) {\n      if (!datos.has(clave)) return undefined;\n      const valor = datos.get(clave);\n      usar(clave, valor);\n      return valor;\n    }\n  };\n}",
    tests: [
      { run: "const c = crearCache(2);\nc.guardar(\"a\", 1);\nreturn [c.leer(\"a\"), c.leer(\"z\") === undefined];", expected: [1, true] },
      { run: "const c = crearCache(2);\nc.guardar(\"a\", 1);\nc.guardar(\"b\", 2);\nc.guardar(\"c\", 3);\nreturn [c.leer(\"a\") === undefined, c.leer(\"b\"), c.leer(\"c\")];", expected: [true, 2, 3] },
      { run: "// leer cuenta como uso\nconst c = crearCache(2);\nc.guardar(\"a\", 1);\nc.guardar(\"b\", 2);\nc.leer(\"a\");\nc.guardar(\"c\", 3);\nreturn [c.leer(\"a\"), c.leer(\"b\") === undefined];", expected: [1, true] },
      { run: "// actualizar también, y no ocupa más lugar\nconst c = crearCache(2);\nc.guardar(\"a\", 1);\nc.guardar(\"b\", 2);\nc.guardar(\"a\", 9);\nc.guardar(\"c\", 3);\nreturn [c.leer(\"a\"), c.leer(\"b\") === undefined];", expected: [9, true] }
    ]
  },
  {
    id: "es-pin", title: "Validar un PIN", topic: "Expresiones regulares", difficulty: "Fácil", since: "2027-01-11",
    fn: "esPin",
    description: "Escribe esPin(texto), que devuelve true si el texto tiene exactamente 4 dígitos y nada más.",
    example: "esPin(\"1234\")  // true\nesPin(\"12a4\")  // false\nesPin(\"12345\") // false",
    starter: "function esPin(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "\\d representa un dígito y {4} significa \"cuatro veces\".",
      "Sin más, /\\d{4}/ también acepta \"12345\", porque busca en cualquier parte.",
      "^ marca el principio y $ el final. Usa expresion.test(texto) para obtener true o false."
    ],
    explanation: "Sin ^ y $ solo se comprueba que haya cuatro dígitos en algún lugar, y «abc12345» pasaría. ^ es el principio del texto y $, el final: juntos dicen «esto y nada más».",
    solution: "function esPin(texto) {\n  return /^\\d{4}$/.test(texto);\n}",
    tests: [
      { args: ["1234"], expected: true },
      { args: ["12a4"], expected: false },
      { args: ["12345"], expected: false },
      { args: ["123"], expected: false },
      { args: [" 1234"], expected: false }
    ]
  },
  {
    id: "hashtags", title: "Encontrar hashtags", topic: "Expresiones regulares", difficulty: "Media", since: "2027-01-11",
    fn: "extraerHashtags",
    description: "Escribe extraerHashtags(texto), que devuelve un array con los hashtags sin el signo #, en minúsculas. Un hashtag es # seguido de letras sin tilde, números o guion bajo. Si no hay ninguno, devuelve [].",
    example: "extraerHashtags(\"Aprendo #JavaScript y #React_19\") // [\"javascript\", \"react_19\"]",
    starter: "function extraerHashtags(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "\\w representa una letra sin tilde, un número o un guion bajo, y + significa \"uno o más\".",
      "Los paréntesis capturan una parte: /#(\\w+)/g captura lo que va después de #.",
      "texto.matchAll(expresion) da todas las coincidencias; en cada una, la posición 1 es lo capturado."
    ],
    explanation: "El paréntesis separa la parte que te interesa, sin el #. matchAll siempre da algo que se puede recorrer, aunque esté vacío. match, en cambio, da null si no encuentra nada, y habría que revisarlo.",
    solution: "function extraerHashtags(texto) {\n  return [...texto.matchAll(/#(\\w+)/g)].map(m => m[1].toLowerCase());\n}",
    tests: [
      { args: ["Aprendo #JavaScript y #React_19"], expected: ["javascript", "react_19"] },
      { args: ["sin etiquetas"], expected: [] },
      { args: ["#uno#dos # tres"], expected: ["uno", "dos"] }
    ]
  },
  {
    id: "ocultar-correo", title: "Ocultar un correo", topic: "Expresiones regulares", difficulty: "Media", since: "2027-01-11",
    fn: "ocultarCorreos",
    description: "Escribe ocultarCorreos(texto), que reemplaza el nombre de cada correo por su primera letra y tres asteriscos, y conserva el dominio. Un correo tiene letras, números, puntos o guiones, después @, y luego un dominio con al menos un punto.",
    example: "ocultarCorreos(\"Escribe a ana.ruiz@mail.com\") // \"Escribe a a***@mail.com\"",
    starter: "function ocultarCorreos(texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un conjunto entre corchetes acepta uno de varios caracteres: [\\w.-].",
      "Captura la primera letra y el dominio por separado: /(\\w)[\\w.-]*(@[\\w-]+(?:\\.[\\w-]+)+)/g.",
      "En el texto de replace, $1 y $2 son lo que capturaron los paréntesis: \"$1***$2\"."
    ],
    explanation: "Lo que va entre paréntesis se guarda y se puede volver a poner en el reemplazo: así conservas la primera letra y el dominio. Sin la letra g del final, solo se cambiaría el primer correo.",
    solution: "function ocultarCorreos(texto) {\n  return texto.replace(/(\\w)[\\w.-]*(@[\\w-]+(?:\\.[\\w-]+)+)/g, \"$1***$2\");\n}",
    tests: [
      { args: ["Escribe a ana.ruiz@mail.com"], expected: "Escribe a a***@mail.com" },
      { args: ["leo@x.com, bia@y.com.br"], expected: "l***@x.com, b***@y.com.br" },
      { args: ["sin correos @ aquí"], expected: "sin correos @ aquí" },
      { args: ["a@b.co"], expected: "a***@b.co" }
    ]
  },
  {
    id: "cuenta-atras", title: "Cuenta atrás", topic: "Recursión", difficulty: "Fácil", since: "2027-01-11",
    fn: "cuentaAtras",
    description: "Escribe cuentaAtras(n), que devuelve un array desde n hasta 0. Hazlo con recursión, sin bucles.",
    example: "cuentaAtras(3) // [3, 2, 1, 0]",
    starter: "function cuentaAtras(n) {\n  // Tu código aquí\n}\n",
    hints: [
      "Toda recursión necesita un caso base que no se llame a sí misma. Aquí, cuando n es 0.",
      "La cuenta atrás de 3 es el 3 seguido de la cuenta atrás de 2.",
      "En código: [n, ...cuentaAtras(n - 1)]."
    ],
    rules: [{ type: "forbid", pattern: "\\b(for|while)\\s*\\(|\\.\\s*(forEach|map|from|reduce)\\s*\\(", message: "Resuélvelo con recursión, sin bucles ni métodos de arrays." }],
    explanation: "Cada llamada resuelve un paso y confía el resto a una llamada más pequeña. Sin el caso base nunca terminaría: daría \"Maximum call stack size exceeded\".",
    solution: "function cuentaAtras(n) {\n  if (n === 0) return [0];\n  return [n, ...cuentaAtras(n - 1)];\n}",
    tests: [
      { args: [3], expected: [3, 2, 1, 0] },
      { args: [0], expected: [0] },
      { args: [5], expected: [5, 4, 3, 2, 1, 0] }
    ]
  },
  {
    id: "contar-archivos", title: "Contar archivos", topic: "Recursión", difficulty: "Media", since: "2027-01-11",
    fn: "contarArchivos",
    description: "Una carpeta es { nombre, hijos: [...] } y un archivo es { nombre }, sin hijos. Escribe contarArchivos(carpeta), que devuelve cuántos archivos hay en total, en cualquier nivel. Las carpetas no cuentan.",
    example: "contarArchivos({ nombre: \"src\", hijos: [\n  { nombre: \"a.js\" },\n  { nombre: \"img\", hijos: [{ nombre: \"b.png\" }] }\n] }) // 2",
    starter: "function contarArchivos(carpeta) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un archivo se reconoce porque no tiene la propiedad hijos: ese es el caso base y vale 1.",
      "Una carpeta vale la suma de lo que valen sus hijos.",
      "Recorre hijos y suma contarArchivos(hijo) de cada uno."
    ],
    explanation: "Una carpeta puede tener carpetas, que pueden tener carpetas. La función hace lo mismo que los datos: si es un archivo, vale 1; si es una carpeta, suma lo que dé cada hijo. Así se recorren también el DOM y los menús.",
    solution: "function contarArchivos(nodo) {\n  if (!nodo.hijos) return 1;\n  let total = 0;\n  for (const hijo of nodo.hijos) total += contarArchivos(hijo);\n  return total;\n}",
    tests: [
      { args: [{ nombre: "src", hijos: [{ nombre: "a.js" }, { nombre: "img", hijos: [{ nombre: "b.png" }] }] }], expected: 2 },
      { args: [{ nombre: "vacía", hijos: [] }], expected: 0 },
      { args: [{ nombre: "x", hijos: [{ nombre: "y", hijos: [{ nombre: "z", hijos: [{ nombre: "1" }, { nombre: "2" }] }] }, { nombre: "3" }] }], expected: 3 }
    ]
  },
  {
    id: "combinaciones", title: "Todos los subconjuntos", topic: "Recursión", difficulty: "Difícil", since: "2027-01-11",
    fn: "subconjuntos",
    description: "Escribe subconjuntos(items), que devuelve todos los grupos que se pueden formar con los elementos, desde el vacío hasta el que los tiene todos. Ordénalos del más pequeño al más grande y, con igual tamaño, en el orden de items.",
    example: "subconjuntos([1, 2]) // [[], [1], [2], [1, 2]]",
    starter: "function subconjuntos(items) {\n  // Tu código aquí\n}\n",
    hints: [
      "Caso base: con una lista vacía hay un solo subconjunto, el vacío: [[]].",
      "Separa el primero del resto: const [primero, ...resto] = items. Los subconjuntos del resto se repiten dos veces: con y sin el primero.",
      "Pon los que llevan al primero antes que los que no, y al final ordena por tamaño: sort conserva el orden entre los que empatan."
    ],
    explanation: "Para cada elemento hay dos opciones: va o no va. Por eso cada uno duplica la cantidad de grupos: con 3 son 8, y con 20, más de un millón. La recursión decide sobre el primero y repite con los demás.",
    solution: "function subconjuntos(items) {\n  function generar(lista) {\n    if (lista.length === 0) return [[]];\n    const [primero, ...resto] = lista;\n    const sin = generar(resto);\n    const con = sin.map(grupo => [primero, ...grupo]);\n    return [...con, ...sin];\n  }\n  return generar(items).sort((a, b) => a.length - b.length);\n}",
    tests: [
      { args: [[1, 2]], expected: [[], [1], [2], [1, 2]] },
      { args: [[]], expected: [[]] },
      { args: [["a", "b", "c"]], expected: [[], ["a"], ["b"], ["c"], ["a", "b"], ["a", "c"], ["b", "c"], ["a", "b", "c"]] }
    ]
  }
];
