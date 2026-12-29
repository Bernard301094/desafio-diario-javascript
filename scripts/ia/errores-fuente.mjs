/* Errores frecuentes de los ejercicios escritos a mano. Cada uno es un cambio en
   la solución, [qué se busca, qué se pone, pregunta], o el código completo,
   [null, código, pregunta]. "npm run errores" los ejecuta y escribe en errores.js
   qué resultado producen: con ese resultado los reconoce la app.
   La pregunta parte de lo que se ve en el test y no dice cómo arreglarlo. */
export const ERRORES = {
  "suma-pares": [
    ["=== 0", "!== 0", "Tu total coincide con la suma de los otros números. ¿Qué resto deja un número par al dividirlo por 2?"],
    ["total += n", "total++", "¿El enunciado pide cuántos pares hay o cuánto suman?"],
    [" if (n % 2 === 0)", "", "Estás sumando todos los números. ¿Qué condición tiene que cumplir uno para entrar en la suma?"]
  ],
  "contar-vocales": [
    [".toLowerCase()", "", "\"AEIOU\" también son vocales. ¿Tu comparación distingue mayúsculas de minúsculas?"],
    ["if (\"aeiou\".includes(letra)) total++", "total++", "¿Qué letras deberían quedar fuera de la cuenta?"],
    ["return total", "return total > 0", "¿El resultado tiene que ser una cantidad o un sí/no?"]
  ],
  "invertir-texto": [
    [".join(\"\")", "", "Tienes las letras en el orden correcto, pero ¿de qué tipo es lo que devuelves?"],
    [".join(\"\")", ".join()", "¿De dónde salen esas comas entre las letras?"],
    [".reverse()", "", "El texto vuelve igual que entró. ¿En qué paso cambia el orden?"]
  ],
  "es-palindromo": [
    [".toLowerCase()", "", "Para tu código, ¿\"A\" y \"a\" son iguales? ¿Y qué hace con los espacios?"],
    ["limpio.split(\"\").reverse()", "limpio.split(\"\")", "\"hola\" no es palíndromo. ¿Contra qué estás comparando el texto?"]
  ],
  "numero-mayor": [
    ["numeros[0]", "0", "Con todos los números negativos devuelves 0, que no está en el array. ¿Qué valor tiene tu variable antes de mirar el primero?"],
    ["n > mayor", "n < mayor", "Devuelves el más chico. ¿Cuándo debería cambiar tu candidato?"],
    ["if (n > mayor) mayor = n", "mayor = n", "Devuelves siempre el último. ¿Qué debería pasar cuando el número que miras es menor que tu candidato?"]
  ],
  "filtrar-positivos": [
    ["n > 0", "n >= 0", "¿El 0 es mayor que 0?"],
    [".filter(", ".map(", "Te aparecen valores true y false. ¿Qué diferencia hay entre transformar cada elemento y elegir cuáles se quedan?"],
    ["n > 0", "n < 0", "Te quedaste con los que había que descartar. ¿Qué responde tu condición para el 5?"]
  ],
  "frecuencia": [
    ["(conteo[item] || 0) + 1", "conteo[item] + 1", "Aparece NaN. ¿Cuánto vale el contador de un elemento la primera vez que lo ves?"],
    ["(conteo[item] || 0) + 1", "1", "\"a\" está dos veces y cuentas una. ¿Qué pasa con la cuenta anterior al volver a encontrarlo?"],
    ["(conteo[item] || 0) + 1", "(conteo[item] || 1) + 1", "Cada cuenta te da uno de más. ¿Con qué número empieza?"]
  ],
  "fizzbuzz": [
    [null, "function fizzBuzz(n) {\n  const resultado = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 3 === 0) resultado.push('Fizz');\n    else if (i % 5 === 0) resultado.push('Buzz');\n    else if (i % 15 === 0) resultado.push('FizzBuzz');\n    else resultado.push(i);\n  }\n  return resultado;\n}", "En la posición del 15 sale \"Fizz\". ¿Cuál de tus condiciones se revisa primero para ese número?"],
    ["i <= n", "i < n", "Falta el último número. ¿Hasta dónde llega tu bucle?"],
    ["let i = 1", "let i = 0", "Tu lista empieza antes de lo pedido. ¿Desde qué número hay que contar?"],
    ["resultado.push(i);", "resultado.push(String(i));", "Los números salen como texto. ¿Qué tipo pide el enunciado?"]
  ],
  "factorial": [
    ["let resultado = 1", "let resultado = 0", "Da 0 para cualquier número. ¿Qué pasa al multiplicar por el valor inicial que elegiste?"],
    ["i <= n", "i < n", "Te falta multiplicar por un número. ¿El propio n entra en el producto?"],
    ["resultado *= i", "resultado += i", "¿El factorial suma o multiplica?"],
    [null, "function factorial(n) {\n  let resultado = n;\n  for (let i = 2; i < n; i++) resultado *= i;\n  return resultado;\n}", "El caso del 0 falla. ¿Cuánto vale factorial(0) según el enunciado?"]
  ],
  "es-primo": [
    ["i * i <= n", "i * i < n", "9 es 3 × 3. ¿Tu bucle llega a probar con el 3?"],
    ["if (n < 2) return false;", "", "¿El 1 cumple la definición de primo del enunciado?"],
    ["let i = 2", "let i = 1", "Todos los números se dividen por 1. ¿Desde qué divisor tiene sentido probar?"]
  ],
  "fibonacci": [
    ["return a", "return b", "Para fibonacci(0) devuelves 1. ¿Con qué dos números empieza la secuencia, y cuántos pasos das cuando n es 0?"],
    ["b = siguiente", "b = a + b", "Mira el orden: cuando calculas el segundo valor, ¿el primero todavía es el viejo?"]
  ],
  "sin-duplicados": [
    ["[...new Set(items)]", "new Set(items)", "Los elementos son correctos, pero ¿de qué tipo es lo que devuelves?"],
    [null, "function eliminarDuplicados(items) {\n  return items.filter(x => items.indexOf(x) === items.lastIndexOf(x));\n}", "Quitaste por completo los que se repetían. ¿Cuántas copias de cada uno tienen que quedar?"],
    [null, "function eliminarDuplicados(items) {\n  return items.filter((x, i) => x !== items[i + 1]);\n}", "Solo detectas repetidos que están juntos. ¿Qué pasa con el 1 del principio y el del final?"]
  ],
  "capitalizar": [
    [".toLowerCase()", "", "\"MUNDO\" sigue en mayúsculas. ¿Qué dice el enunciado sobre el resto de la palabra?"],
    ["p.slice(1)", "p", "La primera letra aparece dos veces. ¿Desde dónde empieza el resto de la palabra?"],
    [".join(\" \")", ".join(\"\")", "Las palabras quedaron pegadas. ¿Qué se perdió al separarlas?"],
    [null, "function capitalizarPalabras(texto) {\n  return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();\n}", "Solo cambia la primera palabra. ¿Cómo aplicas lo mismo a cada una?"]
  ],
  "suma-digitos": [
    ["Number(digito)", "digito", "Los dígitos quedaron pegados en un texto. ¿Qué hace + cuando uno de los dos lados es texto?"],
    ["String(n)", "String(n).slice(1)", "Falta un dígito en la suma. ¿Por cuál empiezas?"]
  ],
  "buscar-indice": [
    ["return i;", "return items[i];", "Devuelves el elemento. ¿Qué pide el enunciado: el elemento o su posición?"],
    ["return -1", "return 0", "9 no está en el array y dices que está en la posición 0. ¿Cómo se indica que no se encontró?"],
    ["let i = 0", "let i = 1", "La primera aparición está al principio y no la ves. ¿Cuál es la posición del primer elemento?"],
    [null, "function buscarIndice(items, buscado) {\n  let pos = -1;\n  for (let i = 0; i < items.length; i++) {\n    if (items[i] === buscado) pos = i;\n  }\n  return pos;\n}", "Devuelves la última aparición. ¿Qué pasa en tu bucle después de encontrar la primera?"],
    [null, "function buscarIndice(items, buscado) {\n  for (let i = 0; i < items.length; i++) {\n    if (items[i] === buscado) return i;\n    else return -1;\n  }\n}", "Dices que no está sin haber mirado todo el array. ¿En qué momento puedes estar seguro de que falta?"]
  ],
  "pares-impares": [
    ["=== 0", "=== 1", "Los dos grupos están cambiados. ¿Qué resto deja un número par?"],
    ["resultado.impares.push(n)", "resultado.pares.push(n)", "Un grupo quedó vacío. ¿A dónde van los números que no cumplen la condición?"]
  ],
  "rotar-array": [
    ["[...items.slice(-r), ...items.slice(0, -r)]", "[...items.slice(r), ...items.slice(0, r)]", "Rotaste hacia el otro lado. ¿Qué elementos pasan al principio al girar a la derecha?"],
    ["k % items.length", "k", "Con k mayor que el largo no cambia nada. ¿A cuántas posiciones equivale dar una vuelta completa y un poco más?"]
  ],
  "parentesis": [
    ["return pila.length === 0", "return true", "En \"(((\" no se cierra nada. ¿Qué queda en tu pila al terminar?"],
    [null, "function parentesisBalanceados(texto) {\n  const n = c => texto.split(c).length;\n  return n('(') === n(')') && n('[') === n(']') && n('{') === n('}');\n}", "En \"{[(])}\" las cantidades coinciden. ¿Alcanza con contar, o también importa cuál se abrió último?"]
  ],
  "contar-palabras": [
    ["/\\s+/", "\" \"", "Cuentas palabras de más. ¿Qué trozos salen de los espacios del principio, del final y de los que están juntos?"],
    ["if (limpio === \"\") return 0;", "", "Un texto vacío te da 1. ¿Qué devuelve split cuando no hay nada para cortar?"]
  ],
  "promedio": [
    ["if (numeros.length === 0) return 0;", "", "Con el array vacío sale NaN. ¿Cuánto da 0 dividido 0?"],
    [" / numeros.length", "", "Eso es la suma. ¿Qué falta para que sea el promedio?"],
    ["return suma / numeros.length", "return Math.round(suma / numeros.length)", "El promedio de 1 y 2 no es entero. ¿El enunciado pide redondear?"]
  ],
  "rango": [
    ["menor = numeros[0]", "menor = 0", "9 es el mayor del array. ¿Le restas el menor, y con qué valor empieza tu menor?"],
    ["mayor - menor", "menor - mayor", "El número es correcto, pero negativo. ¿En qué orden restas?"],
    [null, "function rangoNumeros(numeros) {\n  return numeros[numeros.length - 1] - numeros[0];\n}", "Usas el primero y el último. ¿El array viene ordenado?"]
  ],
  "aplanar": [
    ["resultado.push(...item)", "resultado.push(item)", "Los arrays de adentro siguen enteros. ¿Qué diferencia hay entre agregar un array y agregar sus elementos?"],
    ["else resultado.push(item);", "", "Se perdieron los números sueltos. ¿Qué haces con los elementos que no son arrays?"]
  ],
  "anagrama": [
    [".toLowerCase()", "", "\"Listen\" y \"Silent\" usan las mismas letras. ¿Qué pasa con las mayúsculas en tu comparación?"],
    [".sort()", "", "\"amor\" y \"roma\" tienen las mismas letras en otro orden. ¿Cómo comparas sin que importe el orden?"],
    [null, "function esAnagrama(a, b) {\n  const x = a.toLowerCase(), y = b.toLowerCase();\n  return [...x].every(c => y.includes(c));\n}", "\"holaa\" tiene una letra de más. ¿Tu código cuenta cuántas veces aparece cada una?"]
  ],
  "mcd": [
    ["return a", "return b", "Al terminar, una de las dos variables vale 0. ¿Cuál guarda el resultado?"],
    [null, "function mcd(a, b) {\n  for (let i = 2; i <= a; i++) if (a % i === 0 && b % i === 0) return i;\n  return 1;\n}", "Devuelves el primer divisor común que encuentras. ¿Es el más grande?"],
    [null, "function mcd(a, b) {\n  return a * b;\n}", "¿El divisor de un número puede ser más grande que el número?"]
  ],
  "suma-cuadrados": [
    ["n * n", "n", "Estás sumando los números tal cual. ¿Qué hay que hacer con cada uno antes de sumarlo?"],
    ["n * n", "n * 2", "¿Elevar al cuadrado es lo mismo que multiplicar por 2? Prueba con el 3."],
    [null, "function sumaCuadrados(numeros) {\n  return numeros.reduce((a, n) => a + n, 0) ** 2;\n}", "¿Qué va primero: sumar o elevar al cuadrado?"]
  ],
  "ordenar-longitud": [
    [".sort((a, b) => a.length - b.length)", ".sort()", "Eso es orden alfabético. ¿Qué tiene que comparar sort para fijarse en el largo?"],
    ["a.length - b.length", "b.length - a.length", "Va de la más larga a la más corta. ¿Qué signo tiene que dar la comparación cuando la primera es más corta?"],
    ["a.length - b.length", "a.length > b.length", "La comparación de sort espera un número. ¿Qué le estás devolviendo?"]
  ],
  "interseccion": [
    ["[...new Set(a.filter(x => setB.has(x)))]", "a.filter(x => setB.has(x))", "El 2 aparece dos veces. ¿Qué pide el enunciado sobre los duplicados?"],
    [null, "function interseccion(a, b) {\n  return b.filter(x => a.includes(x));\n}", "Los elementos están bien, pero en el orden de b. ¿Qué array tendrías que recorrer?"],
    ["setB.has(x)", "!setB.has(x)", "Te quedaste con los que no están en los dos. ¿Qué pregunta le haces a cada elemento?"]
  ],
  "primera-no-repetida": [
    ["return null", "return \"\"", "¿Qué valor pide el enunciado cuando todos se repiten?"],
    ["=== 1", "> 1", "La \"a\" se repite. ¿Comparas cada letra solo con la vecina, o cuentas cuántas veces está en todo el texto?"]
  ],
  "comprimir": [
    ["let cantidad = 1", "let cantidad = 0", "La primera racha queda con uno menos. ¿Cuántas letras hay ya cuando empieza una racha?"],
    ["cantidad = 1;\n    }", "}", "Los números crecen de una racha a la otra. ¿Qué pasa con la cuenta cuando cambia la letra?"],
    ["resultado += texto[i] + cantidad", "resultado += texto[i] + (cantidad > 1 ? cantidad : \"\")", "¿El enunciado hace una excepción con las letras que aparecen una sola vez?"]
  ],
  "suma-maxima": [
    ["let actual = numeros[0];\n  let mejor = numeros[0]", "let actual = 0;\n  let mejor = 0", "Con todos negativos el tramo necesita al menos un elemento. ¿Puede dar 0?"],
    ["return mejor", "return actual", "Devuelves la suma del último tramo. ¿Dónde guardas la mejor que viste?"],
    [null, "function sumaMaximaSubarray(numeros) {\n  return numeros.reduce((a, n) => a + n, 0);\n}", "Sumaste todo el array. ¿Conviene arrastrar una suma negativa hacia los números que siguen?"],
    [null, "function sumaMaximaSubarray(numeros) {\n  return numeros.filter(n => n > 0).reduce((a, n) => a + n, 0);\n}", "Sumaste positivos que no están juntos. ¿Qué significa que el tramo sea contiguo?"]
  ],
  "dias-entre": [
    ["Math.abs(Date.parse(hasta) - Date.parse(desde))", "Date.parse(hasta) - Date.parse(desde)", "Con las fechas al revés da negativo. ¿Qué dice el enunciado sobre el signo?"],
    [" / (1000 * 60 * 60 * 24)", "", "Ese número son milisegundos. ¿Cuántos tiene un día?"],
    ["/ (1000 * 60 * 60 * 24))", "/ (1000 * 60 * 60 * 24)) + 1", "Entre un día y él mismo hay 0 días. ¿De dónde sale el que te sobra?"]
  ],
  "segundo-mayor": [
    ["n < mayor && n > segundo", "n > segundo", "El mayor está repetido y lo tomas como segundo. ¿Qué dice el enunciado de los repetidos?"],
    ["else if (n < mayor && n > segundo) segundo = n;", "", "Solo cambias el segundo cuando aparece un nuevo mayor. ¿Y si el segundo viene después?"],
    ["mayor = -Infinity, segundo = -Infinity", "mayor = 0, segundo = 0", "Con números negativos devuelves 0, que no está en el array. ¿Con qué valores empiezas?"]
  ],
  "temperatura": [
    ["celsius * 9 / 5 + 32", "celsius * 9 / (5 + 32)", "Con 0 grados devuelves 0. ¿En qué momento se suma el 32: antes o después de multiplicar y dividir?"],
    ["celsius * 9 / 5 + 32", "celsius * 5 / 9 + 32", "¿Por cuál de los dos números se multiplica y por cuál se divide?"],
    ["celsius * 9 / 5 + 32", "(celsius + 32) * 9 / 5", "Sumas antes de multiplicar. ¿En qué orden están los pasos del enunciado?"]
  ],
  "bisiesto": [
    [null, "function esBisiesto(anio) {\n  return anio % 4 === 0;\n}", "1900 se divide por 4, pero no fue bisiesto. ¿Qué excepción falta?"],
    [null, "function esBisiesto(anio) {\n  return anio % 4 === 0 && anio % 100 !== 0;\n}", "2000 se divide por 100 y sí fue bisiesto. ¿Qué dice el enunciado de los que se dividen por 400?"]
  ],
  "aplicar-operacion": [
    ["operacion(a, b)", "operacion", "Devuelves la función misma. ¿Qué falta para ejecutarla?"],
    ["operacion(a, b)", "a + b", "Siempre sumas. ¿Quién decide qué se hace con los dos valores?"],
    ["operacion(a, b)", "operacion(b, a)", "El orden de los argumentos importa al restar. ¿Cuál va primero?"]
  ],
  "presentar": [
    [" = \"un lugar secreto\"", "", "Leo no tiene ciudad y sale \"undefined\". ¿Dónde puedes indicar un valor por defecto?"],
    [null, "function presentar(persona) {\n  const [nombre, ciudad = 'un lugar secreto'] = Object.values(persona);\n  return `${nombre} vive en ${ciudad}`;\n}", "Dependes del orden de las propiedades. ¿Cómo pides cada una por su nombre?"]
  ],
  "dividir": [
    [null, "function dividir(a, b) {\n  return a / b;\n}", "Dividiste por 0 y no se lanzó ningún error. ¿Compruebas b antes de dividir? ¿Y es lo mismo devolver un mensaje que lanzarlo?"],
    ["b === 0", "a === 0", "0 dividido 5 sí se puede hacer. ¿Cuál de los dos números no puede ser 0?"]
  ],
  "contador": [
    ["valor++;\n    return valor;", "return valor++;", "La primera llamada devuelve el valor viejo. ¿Qué ocurre antes: sumar o devolver?"],
    ["let valor = inicio;\n  return () => {", "return () => {\n    let valor = inicio;", "Siempre da lo mismo. ¿Cuándo se crea la variable: una sola vez o en cada llamada?"],
    ["inicio = 0", "inicio", "Sin argumento sale NaN. ¿Cuánto vale un parámetro que nadie pasa?"]
  ],
  "mi-map": [
    ["transformar(items[i], i)", "transformar(items[i])", "La función también espera el índice. ¿Se lo estás pasando?"],
    ["transformar(items[i], i)", "items[i]", "Los elementos salen sin cambios. ¿En qué momento llamas a transformar?"],
    ["transformar(items[i], i)", "transformar(i, items[i])", "¿Qué recibe primero la función: el elemento o el índice?"]
  ],
  "agrupar-por": [
    ["if (!grupos[valor]) grupos[valor] = [];", "grupos[valor] = [];", "Cada grupo tiene un solo elemento. ¿Qué pasa con lo que ya habías guardado?"],
    ["item[clave]", "item.clave", "Todo cae en \"undefined\". ¿Buscas la propiedad que indica la variable, o una llamada literalmente \"clave\"?"],
    ["grupos[valor].push(item)", "grupos[valor].push(item[clave])", "Guardas solo el valor. ¿Qué tiene que haber en cada grupo?"]
  ],
  "invertir-objeto": [
    ["resultado[valor] = clave", "resultado[clave] = valor", "Es una copia igual. ¿Qué va entre corchetes: la clave vieja o el valor viejo?"],
    ["resultado[valor] = clave", "resultado.valor = clave", "Queda una sola propiedad. ¿Usas el contenido de la variable, o una propiedad llamada \"valor\"?"]
  ],
  "carrito": [
    ["cantidad = 1", "cantidad", "Un producto no trae cantidad y sale NaN. ¿Qué indica el enunciado para ese caso?"],
    [null, "function totalCarrito(productos) {\n  return productos.reduce((t, p) => t + p.precio * (p.cantidad || 1), 0);\n}", "Hay un producto con cantidad 0 y lo cobras. ¿Qué diferencia hay entre 0 y \"no indica cantidad\"?"],
    ["precio * cantidad", "precio", "¿Qué pasa cuando se llevan dos unidades del mismo producto?"]
  ],
  "slug": [
    ["\n    .normalize(\"NFD\")\n    .replace(/[\\u0300-\\u036f]/g, \"\")", "", "Las letras con tilde desaparecieron. ¿Qué hay que hacer con la tilde antes de quitar los signos?"],
    ["\n    .replace(/^-|-$/g, \"\")", "", "Sobra un guion en una punta. ¿De dónde sale?"],
    ["+/g, \"-\")", "/g, \"-\")", "Hay varios guiones seguidos. ¿Reemplazas cada signo por separado, o el grupo entero?"]
  ],
  "mover-ceros": [
    [", ...numeros.filter(n => n === 0)", "", "Los ceros desaparecieron. ¿Dónde deberían quedar?"],
    [null, "function moverCeros(numeros) {\n  return [...numeros].sort((a, b) => b - a);\n}", "Los ceros quedaron al final, pero los demás cambiaron de orden. ¿Qué pide el enunciado?"],
    ["[...numeros.filter(n => n !== 0), ...numeros.filter(n => n === 0)]", "[...numeros.filter(n => n === 0), ...numeros.filter(n => n !== 0)]", "Los ceros quedaron adelante. ¿Qué grupo va primero?"]
  ],
  "parsear-json": [
    [null, "function parsearJSON(texto, porDefecto) {\n  try {\n    return JSON.parse(texto) || porDefecto;\n  } catch {\n    return porDefecto;\n  }\n}", "\"false\" es un JSON válido. ¿Qué hace tu código con los valores falsos?"],
    ["return porDefecto", "return null", "Ya no falla, pero ¿qué valor pidió quien llamó a la función?"],
    ["return JSON.parse(texto)", "return texto", "Devuelves el mismo texto. ¿Qué lo convierte en un objeto?"]
  ],
  "nombre-async": [
    [".toUpperCase()", "", "El nombre está bien, pero ¿cómo lo pide el enunciado?"],
    ["\"INVITADO\"", "\"Invitado\"", "¿Está escrito igual que en el enunciado?"]
  ],
  "dos-sumas": [
    ["[vistos.get(falta), i]", "[i, vistos.get(falta)]", "Los índices son correctos. ¿Cuál tiene que ir primero?"],
    ["[vistos.get(falta), i]", "[falta, numeros[i]]", "Devuelves los números. ¿Qué pide el enunciado: los valores o sus posiciones?"],
    [null, "function dosSumas(numeros, objetivo) {\n  for (let i = 0; i < numeros.length; i++) {\n    for (let j = 0; j < numeros.length; j++) {\n      if (numeros[i] + numeros[j] === objetivo) return [i, j];\n    }\n  }\n}", "Usas dos veces el mismo elemento. ¿Desde dónde debería empezar la segunda búsqueda?"]
  ],
  "aplanar-profundo": [
    ["...aplanarProfundo(item)", "...item", "Solo se abre un nivel. ¿Qué pasa si lo que hay adentro también es un array?"],
    ["resultado.push(...aplanarProfundo(item))", "resultado.push(aplanarProfundo(item))", "Aplanas el array de adentro, pero ¿cómo lo agregas al resultado: entero o elemento por elemento?"]
  ],
  "busqueda-binaria": [
    ["inicio <= fin", "inicio < fin", "No llegas a mirar cuando queda un solo elemento. ¿Qué pasa si inicio y fin son iguales?"],
    ["return -1", "return inicio", "4 no está en el array. ¿Qué se devuelve cuando no se encuentra?"],
    ["return medio", "return ordenados[medio]", "Devuelves el número. ¿Qué pide el enunciado?"]
  ],
  "componer": [
    ["reduceRight", "reduce", "El orden de las funciones está al revés. ¿Cuál se aplica primero al leer de derecha a izquierda?"]
  ],
  "clonar": [
    [null, "function clonarProfundo(valor) {\n  return valor;\n}", "Cambiar la copia cambió el original. ¿Qué pasa con los objetos que están dentro de otros: se copian o se comparten?"]
  ],
  "romanos": [
    ["actual < siguiente ? -actual : actual", "actual", "En \"XIV\" la I va antes de una letra mayor. ¿Se suma o se resta?"],
    ["actual < siguiente", "actual <= siguiente", "\"III\" es 3. ¿Qué haces cuando la letra siguiente vale lo mismo?"],
    ["|| 0;\n    total += actual < siguiente ? -actual : actual", ";\n    total += actual > siguiente ? actual : -actual", "Mira la última letra: después no hay nada. ¿Qué signo le estás dando?"]
  ],
  "memoizar": [
    [null, "function memoizar(fn) {\n  return arg => fn(arg);\n}", "La función se ejecutó otra vez con el mismo argumento. ¿Dónde guardas los resultados, y dura eso de una llamada a la siguiente?"],
    [null, "function memoizar(fn) {\n  const cache = new Map();\n  return arg => {\n    if (cache.get(arg) === undefined) cache.set(arg, fn(arg));\n    return cache.get(arg);\n  };\n}", "El resultado guardado puede ser undefined. ¿Cómo sabes si ya lo calculaste sin mirar su valor?"]
  ],
  "cargar-todos": [
    [null, "async function cargarTodos(ids, cargar) {\n  const r = [];\n  for (const id of ids) r.push(await cargar(id));\n  return r;\n}", "Nunca hay más de un pedido a la vez. ¿Qué hace await dentro del bucle?"],
    [null, "async function cargarTodos(ids, cargar) {\n  const r = [];\n  await Promise.all(ids.map(async id => { r.push(await cargar(id)); }));\n  return r;\n}", "El orden depende de cuál termina antes. ¿Cómo conservas el lugar de cada id?"],
    ["Promise.all(ids.map(id => cargar(id)))", "ids.map(id => cargar(id))", "Devuelves promesas, no resultados. ¿Quién espera a que se cumplan todas?"]
  ],
  "fusionar": [
    ["[...resultado, ...a.slice(i), ...b.slice(j)]", "resultado", "Faltan elementos. ¿Qué queda sin copiar cuando uno de los arrays se termina?"],
    [null, "function fusionarOrdenados(a, b) {\n  return [...a, ...b];\n}", "Los pusiste uno detrás del otro. ¿Qué dos números tienes que comparar en cada paso?"],
    ["a[i] <= b[j]", "a[i] >= b[j]", "Agregas primero el mayor de los dos. ¿Cuál debería ir antes?"]
  ],
  "cesar": [
    ["((pos + salto) % 26 + 26) % 26", "pos + salto", "Después de la z aparece \"undefined\". ¿Cómo vuelves a la a?"],
    ["((pos + salto) % 26 + 26) % 26", "(pos + salto) % 26", "Con salto negativo el resto también da negativo. ¿Qué posición es la -1 en el abecedario?"],
    ["c === c.toLowerCase() ? nueva : nueva.toUpperCase()", "nueva", "Las mayúsculas se perdieron. ¿Cómo sabes si la letra original lo era?"]
  ],
  "rotar-matriz": [
    ["let f = matriz.length - 1; f >= 0; f--", "let f = 0; f < matriz.length; f++", "Cambiaste filas por columnas, pero sin girar. ¿Qué fila tiene que quedar primero?"],
    [null, "function rotarMatriz(matriz) {\n  const r = [];\n  for (let c = matriz[0].length - 1; c >= 0; c--) r.push(matriz.map(f => f[c]));\n  return r;\n}", "Giraste hacia el otro lado. ¿Qué esquina pasa arriba a la izquierda?"],
    [null, "function rotarMatriz(matriz) {\n  return [...matriz].reverse();\n}", "Diste vuelta las filas. ¿Y las columnas?"]
  ],
  "sin-repetir": [
    ["Math.max(inicio, ultima.get(c) + 1)", "ultima.get(c) + 1", "En \"abba\", la última a hace retroceder el inicio. ¿Puede el tramo volver hacia atrás?"],
    ["fin - inicio + 1", "fin - inicio", "Te da uno menos. ¿Cuántas letras hay de la posición 0 a la 2?"],
    [null, "function tramoSinRepetir(texto) {\n  return new Set(texto).size;\n}", "Eso cuenta las letras distintas de todo el texto. ¿Están una al lado de la otra?"]
  ],
  "reintentar": [
    ["throw ultimoError", "return undefined", "Todos los intentos fallaron y no se entera nadie. ¿Qué pide el enunciado en ese caso?"],
    ["i < intentos", "i <= intentos", "Haces un intento de más. ¿Cuántas vueltas da tu bucle?"],
    ["ultimoError = error", "ultimoError ??= error", "Lanzas el primer error. ¿Cuál pide el enunciado?"]
  ],
  "permutaciones": [
    ["[...resultado].sort()", "[...resultado]", "Están todas. ¿En qué orden las pide el enunciado?"],
    [null, "function permutaciones(texto) {\n  if (texto.length <= 1) return [texto];\n  const r = [];\n  for (let i = 0; i < texto.length; i++) for (const p of permutaciones(texto.slice(0, i) + texto.slice(i + 1))) r.push(texto[i] + p);\n  return r.sort();\n}", "Con letras repetidas salen resultados repetidos. ¿Cómo te quedas con uno de cada uno?"]
  ],
  "leer-ciudad": [
    [" ?? \"Sin ciudad\"", "", "No falla, pero sale undefined. ¿Qué texto pide el enunciado cuando falta el dato?"]
  ],
  "validar-edad": [
    [" || Number.isNaN(edad)", "", "NaN es de tipo \"number\". ¿Cómo lo detectas aparte?"],
    ["edad < 0 || edad > 120", "edad <= 0 || edad >= 120", "0 y 120 son edades válidas. ¿Tus límites las dejan fuera?"],
    ["edad < 0 || edad > 120", "edad < 0 && edad > 120", "¿Puede un número ser menor que 0 y mayor que 120 a la vez?"],
    ["throw new TypeError", "throw new Error", "El tipo de error también importa. ¿Cuál pide el enunciado cuando no es un número?"],
    ["throw new RangeError", "throw new Error", "¿Qué tipo de error pide el enunciado cuando el número está fuera de los límites?"]
  ],
  "con-limpieza": [
    [null, "function conLimpieza(tarea, limpiar) {\n  const r = tarea();\n  limpiar();\n  return r;\n}", "Si la tarea falla, no llegas a limpiar. ¿Qué bloque se ejecuta pase lo que pase?"],
    ["limpiar();\n  }", "return limpiar();\n  }", "El resultado es el de limpiar. ¿Qué hace un return dentro de finally?"],
    [null, "function conLimpieza(tarea, limpiar) {\n  try { return tarea(); } catch { } finally { limpiar(); }\n}", "El error se pierde en el camino. ¿Qué pide el enunciado que pase con él?"]
  ],
  "validar-todos": [
    ["errores.push(error.message)", "errores.push(error)", "Guardas el error entero. ¿Qué parte pide el enunciado?"],
    [null, "function validarTodos(valores, validar) {\n  const validos = [], errores = [];\n  try {\n    for (const v of valores) { validar(v); validos.push(v); }\n  } catch (e) { errores.push(e.message); }\n  return { validos, errores };\n}", "Después del primer error no sigues. ¿Dónde está el try: alrededor de todo el recorrido o de cada valor?"],
    ["validar(valor);\n      validos.push(valor);", "validos.push(valor);\n      validar(valor);", "Los valores malos también quedan entre los buenos. ¿Qué haces antes: guardar o validar?"]
  ],
  "error-propio": [
    ["this.name = \"ErrorDeCampo\";", "", "El nombre sigue siendo \"Error\". ¿Quién lo cambia?"],
    ["super(mensaje)", "super()", "El mensaje quedó vacío. ¿Cómo se lo pasas a la clase Error?"],
    ["this.campo = campo;", "", "Falta la propiedad campo. ¿Dónde se guarda lo que recibe el constructor?"]
  ],
  "esperar": [
    ["resolver(valor)", "resolver()", "La promesa se cumple, pero sin nada. ¿Con qué valor tiene que cumplirse?"],
    ["setTimeout(() => resolver(valor), ms)", "resolver(valor)", "Se cumple sin esperar. ¿Quién cuenta el tiempo? ¿Le pasas una función, o el resultado de haberla llamado?"]
  ],
  "en-orden": [
    [null, "async function procesarEnOrden(items, procesar) {\n  return Promise.all(items.map(procesar));\n}", "Empiezan todos a la vez. ¿Qué tiene que pasar antes de empezar el siguiente?"],
    ["await procesar(item)", "procesar(item)", "Guardas promesas, no resultados. ¿Qué falta para esperar a cada una?"]
  ],
  "solo-exitosos": [
    [".filter(r => r.status === \"fulfilled\")", ".filter(r => r.value)", "0 y null son resultados válidos. ¿Cómo sabes si una promesa se cumplió sin mirar su valor?"],
    ["\n    .map(r => r.value)", "", "Devuelves los informes completos. ¿Qué parte de cada uno interesa?"],
    ["\n    .filter(r => r.status === \"fulfilled\")", "", "Las que fallaron aparecen como undefined. ¿En qué momento las descartas?"]
  ],
  "tiempo-limite": [
    [null, "function conTiempoLimite(promesa, ms) {\n  return promesa;\n}", "La lenta termina igual. ¿Contra qué tiene que competir la promesa?"],
    ["\"Tiempo agotado\"", "\"tiempo agotado\"", "¿El mensaje está escrito igual que en el enunciado?"]
  ],
  "en-tandas": [
    ["resultados.push(...await Promise.all(", "resultados.push(await Promise.all(", "Cada grupo quedó en su propio array. ¿Cómo agregas los elementos sueltos?"],
    [null, "async function cargarEnTandas(ids, tamano, cargar) {\n  return Promise.all(ids.map(cargar));\n}", "Pides todo junto. ¿Cuántos puede haber a la vez?"],
    [null, "async function cargarEnTandas(ids, tamano, cargar) {\n  const r = [];\n  for (const id of ids) r.push(await cargar(id));\n  return r;\n}", "Vas de uno en uno. ¿Cuántos deberían empezar juntos en cada grupo?"],
    ["i += tamano", "i++", "Hay ids que se piden más de una vez. ¿Cuánto avanzas en cada vuelta?"]
  ],
  "intercambiar": [
    ["[b, a]", "[a, b]", "Vuelven en el mismo orden. ¿Cuál va primero en el resultado?"],
    [null, "function intercambiar(par) {\n  const r = [...par];\n  r[0] = r[1];\n  r[1] = r[0];\n  return r;\n}", "Un valor se perdió por el camino. ¿Qué contiene la primera posición cuando la lees por segunda vez?"]
  ],
  "dividir-cuenta": [
    ["Math.ceil", "Math.floor", "Con ese reparto no se llega al total. ¿Hacia dónde pide redondear el enunciado?"],
    ["cadaUna * personas - total", "total - cadaUna * personas", "Lo que sobra da negativo. ¿Qué es mayor: lo que se junta o la cuenta?"],
    ["cadaUna * personas - total", "total % personas", "Eso es el resto de la división. ¿Cuánto dinero se junta en total y cuánto costaba?"]
  ],
  "clase-rectangulo": [
    ["2 * (this.ancho + this.alto)", "this.ancho + this.alto", "¿Cuántos lados tiene un rectángulo?"],
    ["2 * (this.ancho + this.alto)", "2 * this.ancho + this.alto", "Solo duplicas uno de los lados. ¿Cuántas veces cuenta cada uno?"]
  ],
  "clase-pila": [
    [".pop()", ".shift()", "Sale el primero que entró. ¿Cuál tiene que salir en una pila?"],
    ["return this.#items.at(-1)", "return this.#items.pop()", "Mirar no debería cambiar la pila. ¿Qué hace pop además de devolver el valor?"],
    [null, "const compartido = [];\nclass Pila {\n  agregar(x) { compartido.push(x); }\n  quitar() { return compartido.pop(); }\n  ver() { return compartido.at(-1); }\n  get tamano() { return compartido.length; }\n}", "Las pilas comparten los datos. ¿Dónde se guarda lo de cada una?"]
  ],
  "clase-cuenta": [
    ["if (monto > this.#saldo) throw new Error(\"Saldo insuficiente\");", "", "Retiraste más de lo que había. ¿Qué hay que comprobar antes de restar?"],
    ["monto > this.#saldo", "monto >= this.#saldo", "Retirar exactamente todo el saldo sí se puede. ¿Tu comparación lo permite?"],
    ["if (monto > this.#saldo) throw new Error(\"Saldo insuficiente\");\n    this.#saldo -= monto;", "this.#saldo -= monto;\n    if (this.#saldo < 0) throw new Error(\"Saldo insuficiente\");", "Lanzas el error, pero el saldo ya cambió. ¿Qué va primero?"],
    [null, "class Cuenta {\n  saldo = 0;\n  depositar(m) { this.saldo += m; }\n  retirar(m) {\n    if (m > this.saldo) throw new Error('Saldo insuficiente');\n    this.saldo -= m;\n  }\n}", "Alguien cambió el saldo desde afuera. ¿Cómo haces que una propiedad solo se vea dentro de la clase?"]
  ],
  "clase-animales": [
    [" extends Animal", "", "¿Cómo le dices a Perro que también es un Animal?"],
    ["super.hablar() + \": ¡guau!\"", "\"¡guau!\"", "Perdiste la primera parte de la frase. ¿Cómo aprovechas lo que ya hace el padre?"]
  ],
  "diferencia": [
    ["!enB.has(x)", "enB.has(x)", "Te quedaste con los que sí están en b. ¿Cuáles pide el enunciado?"],
    ["return a.filter(x => !enB.has(x))", "return [...new Set(a.filter(x => !enB.has(x)))]", "El 1 estaba dos veces. ¿El enunciado pide quitar los repetidos?"]
  ],
  "mas-frecuente": [
    ["n > veces", "n >= veces", "Hay empate y devuelves el último. ¿Cuál tiene que ganar?"],
    [null, "function masFrecuente(items) {\n  const conteo = {};\n  for (const x of items) conteo[x] = (conteo[x] || 0) + 1;\n  let mejor = null, veces = 0;\n  for (const x in conteo) if (conteo[x] > veces) { mejor = x; veces = conteo[x]; }\n  return mejor;\n}", "Para tu código, 1 y \"1\" son lo mismo. ¿De qué tipo son siempre las claves de un objeto?"],
    ["return mejor", "return veces", "Eso es cuántas veces aparece. ¿Qué pide el enunciado?"],
    ["let mejor = null", "let mejor", "¿Qué devuelves cuando el array está vacío?"]
  ],
  "cache-lru": [
    ["usar(clave, valor);\n      return valor;", "return valor;", "Leíste \"a\" y aun así se borró. ¿Leerla la convierte en la usada más recientemente?"],
    ["if (datos.size > limite) datos.delete(datos.keys().next().value);", "", "Nada se borra al pasar el límite. ¿Cuándo hay que quitar una clave?"],
    ["datos.size > limite", "datos.size >= limite", "Borras antes de tiempo. ¿Cuántas claves caben?"]
  ],
  "es-pin": [
    ["^\\d{4}$", "\\d{4}", "Aceptas \"12345\", que tiene cinco dígitos. ¿Cómo exiges que sean cuatro y nada más?"],
    [null, "function esPin(texto) {\n  return texto.length === 4;\n}", "\"12a4\" tiene cuatro caracteres. ¿Son todos dígitos?"],
    [null, "function esPin(texto) {\n  return Number(texto) >= 1000 && Number(texto) <= 9999;\n}", "Hay un espacio al principio. ¿Qué hace Number con los espacios?"]
  ],
  "hashtags": [
    ["m[1]", "m[0]", "El signo # sigue ahí. ¿Qué parte de cada coincidencia te interesa?"],
    [".toLowerCase()", "", "¿Cómo pide el enunciado las letras del resultado?"],
    [null, "function extraerHashtags(texto) {\n  return texto.split(' ').filter(p => p.startsWith('#')).map(p => p.slice(1).toLowerCase());\n}", "Hay hashtags pegados y un # suelto. ¿Alcanza con cortar por espacios?"]
  ],
  "ocultar-correo": [
    ["/g, ", "/, ", "Solo cambia el primer correo. ¿Qué le falta a la expresión para buscar todos?"],
    ["(\\w)[\\w.-]*", "(\\w)\\w*", "\"ana.ruiz\" tiene un punto en el medio. ¿Tu expresión lo incluye en el nombre?"],
    ["$1***$2", "***$2", "¿Qué letra del nombre hay que conservar?"]
  ],
  "cuenta-atras": [
    ["return [0]", "return []", "Falta el último número. ¿Qué devuelve tu caso base?"],
    ["[n, ...cuentaAtras(n - 1)]", "[...cuentaAtras(n - 1), n]", "Está al revés. ¿Dónde pones n respecto de lo que falta contar?"],
    ["[n, ...cuentaAtras(n - 1)]", "[n, cuentaAtras(n - 1)]", "Quedaron arrays dentro de arrays. ¿Agregas la lista entera o sus elementos?"]
  ],
  "contar-archivos": [
    ["let total = 0", "let total = 1", "Estás contando también las carpetas. ¿Con qué número empieza la cuenta de una carpeta?"],
    [null, "function contarArchivos(nodo) {\n  return nodo.hijos.filter(h => !h.hijos).length;\n}", "Solo miras el primer nivel. ¿Qué haces cuando un hijo también es una carpeta?"],
    [null, "function contarArchivos(nodo) {\n  return nodo.hijos.length;\n}", "Cuentas todo lo que hay en la carpeta principal. ¿Cuáles de esos son archivos?"],
    ["if (!nodo.hijos) return 1", "if (!nodo.hijos || !nodo.hijos.length) return 1", "Una carpeta vacía no es un archivo. ¿Cómo los distingues?"]
  ],
  "combinaciones": [
    [".sort((a, b) => a.length - b.length)", "", "Están todos los grupos. ¿En qué orden los pide el enunciado?"],
    ["if (lista.length === 0) return [[]]", "if (lista.length === 0) return []", "No sale ningún grupo. ¿Cuántos se pueden formar con una lista vacía?"],
    ["[...con, ...sin]", "[...sin, ...con]", "Con igual tamaño, el orden no es el de items. ¿Qué grupos van antes: los que tienen el primer elemento o los que no?"]
  ],
  "a-numero": [
    ["Number(texto);", "parseFloat(texto);", "Con \"42px\" devolviste un número. ¿Tu conversión acepta un texto que solo empieza bien?"],
    ["  if (texto.trim() === \"\") return null;\n", "", "¿Qué número da JavaScript cuando el texto está vacío? ¿Es lo mismo que no haber contestado?"]
  ],
  "sumar-mezcla": [
    ["const sirve = typeof valor === \"number\" || (typeof valor === \"string\" && valor.trim() !== \"\");", "const sirve = true;", "Convertiste un valor que no era un número ni un texto. ¿En qué número se transforma true?"],
    ["total += numero", "total += valor", "Tu total parece un texto pegado. ¿De qué tipo es lo que sumas cuando llega \"2\"?"]
  ],
  "una-vez": [
    ["if (!hecha)", "if (true)", "La función volvió a ejecutarse. ¿Cómo sabe tu código que ya corrió antes?"],
    ["if (!hecha)", "if (resultado === undefined)", "Una función también puede devolver undefined. ¿Sirve el resultado para saber si ya corrió?"]
  ],
  "contar-seguro": [
    [null, "function contarSeguro(palabras) {\n  const cuenta = {};\n  for (const p of palabras) cuenta[p] = (cuenta[p] ?? 0) + 1;\n  return Object.entries(cuenta);\n}", "Mira qué valor tenía \"constructor\" antes de contar nada. ¿De dónde salió?"]
  ],
  "saltos-cadena": [
    ["Object.hasOwn(o, clave)", "clave in o", "Siempre encuentras la propiedad en el primer objeto. ¿Tu comparación distingue lo propio de lo heredado?"],
    ["let pasos = 0;", "let pasos = 1;", "Estás un paso por encima. ¿Cuánto vale una propiedad que es del propio objeto?"]
  ],
  "generar-rango": [
    ["n <= hasta", "n < hasta", "Falta el último número. ¿El enunciado dice que se incluye?"],
    ["paso = 1", "paso", "¿Cuánto vale paso cuando nadie lo indica? ¿Qué da un número más eso?"]
  ],
  "clase-paginas": [
    ["Math.ceil", "Math.floor", "Falta una página. ¿Qué pasa con los elementos que sobran al dividir?"]
  ],
  "dias-del-mes": [
    ["mes, 0", "mes - 1, 0", "Te dio los días de otro mes. ¿A cuál pertenece el día 0 que pediste?"],
    ["mes, 0", "mes, 1", "Siempre obtienes el primer día. ¿Qué día está justo antes del primero de un mes?"]
  ],
  "sumar-dias": [
    [".slice(0, 10)", "", "La fecha es correcta, pero sobra texto. ¿Qué parte del resultado pide el enunciado?"]
  ],
  "calcular-edad": [
    ["yaCumplio ? anios : anios - 1", "anios", "Restaste los años. ¿Y si este año el cumpleaños todavía no llegó?"],
    [">= nacimiento", "> nacimiento", "Mira el caso del mismo día del cumpleaños. ¿Ese día ya cuenta?"]
  ],
  "leer-config": [
    [" || Array.isArray(datos)", "", "Mezclaste un array con la configuración. ¿Qué responde typeof cuando le das un array?"],
    ["{ ...porDefecto, ...datos }", "{ ...datos, ...porDefecto }", "El tema elegido se perdió. Si los dos tienen la misma propiedad, ¿cuál gana?"],
    ["{ ...porDefecto, ...datos }", "datos", "Faltan propiedades. ¿Qué pasa con las que el texto no menciona?"]
  ],
  "iguales-profundo": [
    ["  if (Array.isArray(a) !== Array.isArray(b)) return false;\n", "", "Dijiste que una lista vacía y un objeto vacío son iguales. ¿Tus comparaciones miran de qué clase es cada uno?"],
    ["sonIguales(a[k], b[k])", "a[k] === b[k]", "Dos listas con lo mismo te dieron distintas. ¿Cómo comparas lo que está adentro?"]
  ],
  "en-calma": [
    ["    clearTimeout(id);\n", "", "Se ejecutaron todas las llamadas. ¿Qué pasa con el temporizador anterior cuando llega una nueva?"],
    ["fn(...args)", "fn()", "La función se ejecutó, pero sin datos. ¿Le llegan los de la última llamada?"]
  ],
  "compartir-pedido": [
    ["if (!enCurso)", "if (true)", "Se hizo más de un pedido. ¿Qué debería recibir quien llama cuando ya hay uno en marcha?"],
    [".finally(() => { enCurso = null; })", "", "La segunda vez no volvió a pedir. ¿En qué momento olvidas el pedido que ya terminó?"]
  ],
  "primer-fallo": [
    ["!== esperado", "=== esperado", "Devolviste un caso que está bien. ¿Qué tiene que pasar para que un caso cuente como fallo?"],
    ["return entrada;", "return fn(entrada);", "Devolviste el resultado. ¿Qué parte del caso pide el enunciado?"]
  ],
  "mini-tests": [
    ["nombre + \": \" + error.message", "nombre", "Falta una parte del texto. ¿Qué más pide el enunciado sobre cada fallo?"],
    ["      fn();\n      pasaron++;", "      if (fn()) pasaron++;", "Un test que no devuelve nada también pasa. ¿Qué es lo que indica un fallo?"]
  ],
  "crear-historial": [
    ["      if (!antes.length) return;\n", "", "Deshiciste sin tener nada guardado. ¿Qué da pop() con una pila vacía?"],
    ["      despues = [];\n", "", "Pudiste rehacer algo después de escribir. ¿Ese futuro sigue existiendo?"]
  ],
  "amigos-de-amigos": [
    ["otro !== persona && ", "", "La propia persona aparece en la lista. ¿Quién está siempre entre los amigos de tus amigos?"],
    [" && !amigos.has(otro)", "", "Sugieres a alguien que ya es su amistad. ¿Dónde lo descartas?"],
    [".sort()", "", "Están todos, pero en otro orden. ¿Cómo pide el enunciado la lista?"]
  ],
  "camino-corto": [
    ["cola.shift()", "cola.pop()", "Llegaste, pero con más paradas. ¿Qué recorrido sacas de la lista: el primero que entró o el último?"],
    ["return ruta;", "return ruta.length;", "Diste una cantidad. ¿Qué pide el enunciado que devuelvas?"]
  ],
  "negritas": [
    [".+?", ".+", "Con dos negritas marcaste una sola, muy larga. ¿Hasta dónde llega tu patrón antes de detenerse?"],
    ["/g", "/", "Solo cambió la primera. ¿Qué le falta al patrón para seguir buscando?"]
  ],
  "plantilla": [
    ["Object.hasOwn(datos, nombre) ? datos[nombre] : hueco", "datos[nombre]", "Quedó escrito undefined. ¿Qué pide el enunciado si el dato no está?"],
    ["Object.hasOwn(datos, nombre) ? datos[nombre] : hueco", "datos[nombre] || hueco", "El 0 es un valor válido. ¿Qué hace || cuando lo de la izquierda vale 0?"]
  ],
  "clave-segura": [
    ["(?=.*[A-Z])", "[A-Z]", "La mayúscula puede estar en cualquier parte. ¿Tu patrón la acepta solo al principio?"],
    ["\\S{8,}", ".{8,}", "Aceptaste una clave con un espacio. ¿Qué caracteres deja pasar el punto?"]
  ],
  "separar-miles": [
    ["\\B", "", "Mira el principio del resultado. ¿Qué lugar no debería llevar un punto?"],
    ["+$", "+", "Aparecen puntos de más. ¿Desde dónde hay que contar los grupos de tres?"]
  ],
  "contar-palabra": [
    [" ?? []).length", ").length", "¿Qué devuelve match cuando no encuentra nada?"],
    ["new RegExp(\"(?<!\\\\p{L})\" + segura + \"(?!\\\\p{L})\", \"giu\")", "new RegExp(segura, \"giu\")", "Contaste la palabra dentro de otra. ¿Qué puede haber justo antes y justo después?"]
  ],
  "node-contar-lineas": [
    [".filter(linea => linea.trim())", "", "Contaste de más. ¿Qué elementos da split cuando hay dos saltos seguidos o uno al final?"],
    [".filter(linea => linea.trim())", ".filter(linea => linea)", "Quitaste las vacías, pero quedó alguna que solo tiene espacios. ¿Tu condición la distingue?"]
  ],
  "node-registro": [
    [null, "import { readFile, writeFile } from \"node:fs/promises\";\n\nasync function registrar(ruta, dato) {\n  await writeFile(ruta, JSON.stringify(dato) + \"\\n\");\n  const texto = await readFile(ruta, \"utf8\");\n  return texto.trim().split(\"\\n\").length;\n}", "Se perdió lo que había. ¿Qué hace writeFile con el contenido anterior?"],
    [" + \"\\n\"", "", "Todo quedó en la misma línea. ¿Qué separa un registro del siguiente?"]
  ],
  "node-leer-o-crear": [
    ["    if (error.code !== \"ENOENT\") throw error;\n", "", "Reemplazaste un archivo dañado. ¿Todos los errores significan que el archivo no existe?"],
    ["JSON.stringify(porDefecto, null, 2)", "JSON.stringify(porDefecto)", "El contenido es correcto, pero no su forma. ¿Qué pide el enunciado sobre la sangría?"]
  ],
  "node-por-extension": [
    [".toLowerCase()", "", "Falta un archivo. ¿Tu comparación distingue mayúsculas de minúsculas?"],
    ["e.isFile() && ", "", "Hay un nombre de más. ¿Es un archivo?"]
  ],
  "node-hola": [
    ["res.statusCode = existe ? 200 : 404;", "", "El texto es correcto. ¿Con qué código sale una respuesta si no lo cambias?"]
  ],
  "node-version": [
    [".map(Number)", "", "Como texto, ¿qué va antes: \"10\" o \"2\"?"]
  ],
  "sql-economicos": [
    ["< 10", "<= 10", "Entró un producto de más. ¿El enunciado incluye los que cuestan justo 10?"],
    ["precio, nombre;", "precio;", "Las filas están, pero hay empates en otro orden. ¿Qué decide cuál va primero si cuestan lo mismo?"]
  ],
  "sql-valor-stock": [
    ["precio * stock AS valor", "precio AS valor", "Mostraste cuánto cuesta uno. ¿Cuántas unidades hay de cada producto?"],
    [" DESC", "", "Salieron los de menos valor. ¿En qué sentido ordena la base si no le dices nada?"]
  ],
  "sql-reponer": [
    ["  AND", "  OR", "Hay demasiadas filas. ¿Alcanza con cumplir una condición o hacen falta las dos?"]
  ],
  "sql-por-vencer": [
    ["\n  AND ubicacion IS NOT NULL", "", "Apareció un pallet que todavía no tiene lugar. ¿Qué pide el enunciado sobre la ubicación?"]
  ],
  "sql-oferta": [
    ["(nombre LIKE 'A%' OR (categoria = 'despensa' AND precio < 15))", "nombre LIKE 'A%' OR categoria = 'despensa' AND precio < 15", "Salió un producto agotado. ¿Con cuál de las dos opciones se comprueba el stock?"]
  ],
  "sql-clientes-fieles": [
    ["WHERE estado <> 'cancelado'\n", "", "Contaste de más. ¿Qué pedidos dice el enunciado que no cuentan?"]
  ],
  "sql-ventas-mes": [
    ["COUNT(DISTINCT cliente_id)", "COUNT(cliente_id)", "Un cliente con dos pedidos contó dos veces. ¿Cómo se cuentan valores distintos?"]
  ],
  "sql-saldo": [
    ["SUM(CASE WHEN tipo = 'entrada' THEN cajas ELSE -cajas END) AS saldo", "SUM(cajas) AS saldo", "Las salidas están sumando. ¿Qué columna dice si unas cajas entran o salen?"]
  ],
  "sql-nunca-vendidos": [
    ["LEFT JOIN", "JOIN", "No salió ninguno. ¿Qué productos conserva la unión que elegiste?"]
  ],
  "sql-lugar-libre": [
    ["u.capacidad - COUNT(p.codigo) AS libres", "u.capacidad - COUNT(*) AS libres", "A una ubicación vacía le descontaste un pallet. ¿Qué cuenta el asterisco cuando no hay coincidencia?"]
  ],
  "sql-total-cliente": [
    [" AND p.estado <> 'cancelado'", "", "Alguien suma de más. ¿Qué pedidos no tienen que entrar en el total?"],
    ["COALESCE(SUM(d.cantidad * d.precio), 0)", "SUM(d.cantidad * d.precio)", "Quien no compró aparece sin total. ¿Cuánto da la suma de ninguna fila?"],
    ["\n  ON p.cliente_id = c.id AND p.estado <> 'cancelado'\nLEFT JOIN detalles d ON d.pedido_id = p.id", "\n  ON p.cliente_id = c.id\nLEFT JOIN detalles d ON d.pedido_id = p.id\nWHERE p.estado <> 'cancelado'", "Desaparecieron los que no compraron. ¿Una fila sin pedido cumple esa condición sobre el estado?"]
  ],
  "sql-aumento": [
    ["\n  AND precio < 15", "", "Subieron precios que no correspondían. ¿Tu condición tiene las dos partes?"]
  ],
  "sql-salida": [
    ["\n\nCOMMIT;", "", "Los datos quedaron como al principio. ¿Qué pasa con una transacción que nadie confirma?"]
  ],
  "sql-sobre-promedio": [
    ["> (SELECT", ">= (SELECT MIN(precio) FROM productos) AND precio < (SELECT", "Salen los que están por debajo. ¿Hacia qué lado tiene que mirar la comparación?"],
    ["precio DESC", "precio", "Son los productos correctos. ¿Cuál pide el enunciado que vaya primero?"]
  ],
  "sql-vacias": [
    [null, "SELECT codigo, pasillo FROM ubicaciones WHERE codigo NOT IN (SELECT ubicacion FROM pallets);", "No sale ninguna fila. ¿Qué valor especial hay entre las ubicaciones de los pallets?"]
  ],
  "sql-mas-caro": [
    ["RANK()", "ROW_NUMBER()", "Falta uno de los que empatan. ¿Tu función puede dar el mismo puesto a dos filas?"]
  ],
  "sql-proveedores": [
    [" UNIQUE", "", "Entró dos veces el mismo proveedor. ¿Qué regla lo impide?"],
    [" DEFAULT 1", "", "Al agregar uno sin decir si está activo, la base lo rechaza. ¿De dónde podría salir ese valor?"]
  ],
  "sql-compras": [
    [" CHECK (cantidad > 0)", "", "Se guardaron cantidades de 0 o menos. ¿Qué regla las rechaza?"]
  ],
  "arreglar-paginas": [
    ["Math.ceil", "Math.floor", "Los elementos están bien, pero falta una página. ¿Qué pasa con los que sobran en la división?"],
    ["(pagina - 1) * porPagina", "pagina * porPagina", "Estás mostrando la página siguiente. ¿Dónde empieza la número 1?"]
  ],
  "arreglar-total": [
    ["descuento = 10) {", "descuento) {\n  descuento = descuento || 10;", "Con un descuento de 0 igual descuentas. ¿Qué valores cuentan como «falta»?"],
    ["let total = 0", "let total = \"\"", "Los números se pegan en lugar de sumarse. ¿De qué tipo es total al empezar?"]
  ],
  "arreglar-ranking": [
    ["b.puntos - a.puntos", "a.puntos - b.puntos", "El de menos puntos quedó primero. ¿Qué signo tiene que dar la comparación?"],
    [" || a.nombre.localeCompare(b.nombre)", "", "Los puntos están bien ordenados. ¿Qué pasa cuando dos empatan?"]
  ],
  "arreglar-agenda": [
    ["nueva.desde < r.hasta", "nueva.desde <= r.hasta", "Una empieza justo cuando termina la otra. ¿Se superponen?"],
    ["nueva.hasta > r.desde", "nueva.hasta >= r.desde", "Una termina justo cuando empieza la otra. ¿Se superponen?"]
  ],
  "arreglar-guardado": [
    ["await guardar(nota)", "guardar(nota)", "Las cuentas como guardadas antes de saber si se guardaron. ¿Qué devuelve guardar?"]
  ],
  "arreglar-cache": [
    ["JSON.stringify(args)", "args.join()", "Dos llamadas distintas dan el mismo resultado. ¿Qué clave produce cada una?"],
    ["!memoria.has(clave)", "!memoria.get(clave)", "Vuelve a calcular lo que ya sabía. ¿Qué pasa si el resultado guardado es 0?"]
  ],
  "mejorar-acceso": [
    ["persona.rol !== \"admin\" && ", "", "El administrador también tiene que pagar. ¿Qué parte de la regla original se perdió?"],
    ["persona.edad < 18", "persona.edad <= 18", "¿Qué responde el código original a quien tiene justo 18?"]
  ],
  "js-consulta-segura": [
    ["precioMax !== undefined", "precioMax", "Un precio máximo de 0 también es un filtro. ¿Qué pregunta hace tu condición?"],
    ["\"%\" + texto + \"%\"", "texto", "Así solo encuentra nombres idénticos. ¿Qué significa % en LIKE?"]
  ],
  "js-agrupar-filas": [
    ["    if (producto === null) continue;\n", "", "El pedido sin productos muestra uno que no existe. ¿Qué trae el LEFT JOIN en esa fila?"],
    ["cantidad * precio", "precio", "El total no tiene en cuenta algo que está en cada fila. ¿Qué es?"]
  ],
  "ja-presentar": [
    ["(edad + 1)", "edad + 1", "A los 30 años dice que cumple 301. ¿Qué hace + cuando a la izquierda ya hay un texto?"]
  ],
  "ja-cuenta-atras": [
    ["n > 0", "n >= 0", "Sale un 0 que nadie pidió. ¿En qué número tiene que parar el bucle?"]
  ],
  "ja-promedio": [
    ["3.0", "3", "El promedio pierde los decimales. ¿De qué tipo son los dos lados de la división?"]
  ],
  "ja-duracion": [
    ["segundos % 3600 / 60", "segundos / 60", "3725 segundos no son 62 minutos además de una hora. ¿Qué parte ya contaste en las horas?"]
  ],
  "ja-total-grande": [
    ["(long) precio * cantidad", "(long) (precio * cantidad)", "El total grande sigue mal. ¿La conversión llega antes o después de multiplicar?"]
  ],
  "ja-dias-mes": [
    ["bisiesto ? 29 : 28", "28", "¿Para qué recibe el método el segundo dato?"]
  ],
  "ja-primo": [
    ["if (n < 2) return false;", "", "¿Qué responde tu método con el 0, el 1 y los negativos?"],
    ["i * i <= n", "i * i < n", "Dice que 25 es primo. ¿Llegas a probar el 5?"]
  ],
  "ja-mayor": [
    ["int max = primero", "int max = 0", "Con todos negativos devuelve un número que nadie pasó. ¿Con qué valor empiezas a comparar?"]
  ],
  "ja-precio-final": [
    ["return precioFinal(precio * (100 - descuento) / 100)", "return precio * (100 - descuento) / 100", "Con descuento desaparece el impuesto. ¿Quién sabe sumarlo?"]
  ],
  "ja-invertir": [
    ["int[] nuevo = new int[datos.length];", "int[] nuevo = datos;", "El array de quien te llamó también cambió. ¿Cuántos arrays hay en tu código?"]
  ],
  "ja-sin-repetidos": [
    ["if (!nueva.contains(n)) nueva.add(n)", "nueva.add(n)", "Siguen saliendo repetidos. ¿Qué tendrías que preguntar antes de agregar?"]
  ],
  "ja-segundo-mayor": [
    ["v < mayor && v > segundo", "v > segundo", "Con el mayor repetido, el segundo sale igual al primero. ¿Un número igual al mayor cuenta como segundo?"],
    ["      segundo = mayor;\n", "", "Cuando aparece un número nuevo más grande, ¿qué pasa con el que iba primero?"]
  ],
  "ja-palindromo": [
    ["limpio.equals(reves)", "limpio == reves", "Todo da false, aunque diga lo mismo. ¿Qué compara == entre dos textos?"]
  ],
  "ja-iniciales": [
    ["nombre.strip().split", "nombre.split", "Con espacios al principio se rompe. ¿Qué hay antes del primer nombre?"],
    [".toUpperCase()", "", "Las iniciales salen en minúscula. ¿Qué te falta hacer con cada letra?"]
  ],
  "ja-ticket": [
    ["cantidad * precio)", "precio)", "En la última columna va el total de la línea. ¿Qué estás mostrando?"]
  ],
  "ja-termo": [
    ["Math.min(cuanto, ml)", "cuanto", "Salió más café del que había. ¿Cuánto puede salir como máximo?"]
  ],
  "ja-cuenta": [
    ["    revisar(monto);\n    if (monto > saldo)", "    if (monto > saldo)", "Retirar un monto negativo aumenta el saldo. ¿Qué revisa depositar que aquí falta?"],
    ["monto > saldo", "monto >= saldo", "No deja retirar todo lo que hay. ¿Ese caso debería fallar?"]
  ],
  "ja-carrito": [
    ["return List.copyOf(items)", "return items", "Alguien vació el carrito desde afuera. ¿Qué le entregas a quien pide los productos?"],
    ["new ArrayList<>(iniciales)", "iniciales", "El carrito cambia cuando cambia la lista de otro. ¿Es una copia o la misma?"]
  ],
  "ja-historial": [
    ["paginas.remove(0)", "paginas.remove(paginas.size() - 1)", "Se olvida la página que acabas de visitar. ¿Cuál es la más vieja?"]
  ],
  "ja-empleados": [
    ["super.sueldo() + ventas * 50", "ventas * 50", "El vendedor perdió su sueldo base. ¿Qué calculaba el método original?"]
  ],
  "ja-figuras": [
    ["base * altura / 2", "base * altura", "Eso es el área de un rectángulo. ¿Qué parte ocupa el triángulo?"]
  ],
  "ja-envio-barato": [
    ["t.costo(kilos) < mejor.costo(kilos)", "t.costo(kilos) <= mejor.costo(kilos)", "En un empate gana el último. ¿Qué pide el enunciado?"]
  ],
  "ja-contar-palabras": [
    [".toLowerCase()", "", "«Sol» y «SOL» se cuentan por separado. ¿Qué dice el enunciado de las mayúsculas?"]
  ],
  "ja-ordenar-productos": [
    ["new ArrayList<>(productos)", "productos", "La lista de quien te llamó quedó en otro orden, o no se deja cambiar. ¿Sobre qué lista llamas a sort?"],
    [".reversed()", "", "Salen del más barato al más caro. ¿Cómo se da vuelta un Comparator?"]
  ],
  "ja-cola-turnos": [
    ["cola.addFirst(quien)", "cola.addLast(quien)", "El urgente quedó al final. ¿Por qué punta tiene que entrar?"]
  ],
  "ja-cadena": [
    ["int valor = n;", "int valor = 0;", "El resultado no depende del número que recibe. ¿Con qué valor empieza la cadena?"]
  ],
  "ja-ventas-vendedor": [
    ["    .filter(v -> !v.anulada())\n", "", "Hay ventas de más en el total. ¿Cuáles no tenían que contar?"]
  ],
  "ja-mas-vendidos": [
    ["return c != 0 ? c : a.getKey().compareTo(b.getKey());", "return a.getKey().compareTo(b.getKey());", "Salen en orden alfabético. ¿Qué se compara primero?"]
  ],
  "ja-leer-edad": [
    ["edad < 0 || edad > 130", "edad > 130", "Aceptas una edad negativa. ¿Qué bordes tiene el rango?"]
  ],
  "ja-reintentar": [
    ["\" veces\", ultimo", "\" veces\"", "Falta saber por qué falló. ¿Qué se puede agregar al crear una excepción?"]
  ],
  "ja-sumar-archivo": [
    [" || linea.startsWith(\"#\")", "", "Estás sumando un comentario. ¿Cómo empiezan esas líneas?"]
  ],
  "ja-bitacora": [
    ["StandardOpenOption.CREATE, StandardOpenOption.APPEND", "StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING", "Solo queda la última línea. ¿Qué pasa con lo que ya tenía el archivo?"]
  ],
  "ja-stock-seguro": [
    ["if (unidades == 0) return false;", "", "El stock quedó negativo. ¿Qué hay que comprobar antes de descontar?"]
  ],
  "ja-rango": [
    ["desde > hasta", "desde >= hasta", "Un rango de un solo número debería valer. ¿Qué compara tu condición?"],
    ["n <= hasta", "n < hasta", "¿El borde de la derecha está incluido?"]
  ],
  "ja-semaforo": [
    ["case ROJO -> VERDE", "case ROJO -> ROJO", "Después del rojo no avanza. ¿Qué color sigue?"]
  ],
  "ja-calculadora": [
    ["case Por(Expr a, Expr b) -> calcular(a) * calcular(b)", "case Por(Expr a, Expr b) -> calcular(a) + calcular(b)", "2 × (3 + 4) no da 9. ¿Qué operación hace cada caso?"]
  ],
  "ja-termometro": [
    ["private Integer ultima = null", "private Integer ultima = 0", "Una primera medición de 0 grados no avisa. ¿Qué valor significa «todavía no medí»?"]
  ],
  "ja-deshacer": [
    ["    deshechas.clear();\n", "", "Después de escribir algo nuevo reaparece lo que habías deshecho. ¿Qué hay que olvidar al escribir?"]
  ],
  "sql-etiquetas": [
    ["UPPER(SUBSTR(nombre, 1, 3))", "SUBSTR(nombre, 1, 3)", "La clave va en mayúsculas. ¿Qué función las cambia?"],
    ["WHERE stock > 0\n", "", "Hay una etiqueta de un producto agotado. ¿Cuáles se imprimen?"]
  ],
  "sql-dias-para-vencer": [
    ["WHERE vence >=", "WHERE vence >", "Falta el que vence hoy. ¿Qué dice el enunciado sobre los 0 días?"]
  ],
  "sql-pais": [
    ["\n\nUPDATE clientes SET pais = 'Colombia'\nWHERE ciudad = 'Bogotá';", "", "Los de Bogotá aparecen en Perú. ¿Qué cambio falta?"]
  ],
  "sql-agenda": [
    ["cajas < 25", "cajas <= 25", "Entró uno con 25 cajas justas. ¿«Menos de 25» lo incluye?"]
  ],
  "sql-mismo-lugar": [
    ["a.codigo < b.codigo", "a.codigo <> b.codigo", "Cada pareja sale dos veces. ¿Cómo eliges un solo orden?"]
  ],
  "sql-dejaron-de-comprar": [
    ["  EXCEPT\n", "  UNION\n", "Salen también los que siguieron comprando. ¿Quieres sumar las dos listas o restarlas?"]
  ],
  "sql-vista-saldo": [
    ["LEFT JOIN", "JOIN", "Falta la ubicación vacía. ¿Qué filas pierde un JOIN?"],
    ["COUNT(p.codigo) AS usados", "COUNT(*) AS usados", "La ubicación vacía dice que tiene un pallet. ¿Qué cuenta COUNT(*)?"]
  ],
  "ts-inventario": [
    ["(total[producto] ?? 0) + cantidad", "cantidad", "Si un producto aparece dos veces, se pierde lo anterior. ¿Qué había guardado?"]
  ],
  "ts-ordenar-por": [
    ["[...items].sort", "items.sort", "El array original quedó ordenado también. ¿Qué hace sort con el array que recibe?"]
  ],
  "ts-a-lista": [
    ["Array.isArray(valor) ? valor : [valor]", "[valor]", "Un array queda dentro de otro. ¿Qué pasa cuando ya recibes una lista?"]
  ],
  "ts-ruta-con-datos": [
    ["/:(\\w+)/g", "/:(\\w+)/", "Solo se reemplaza el primer parámetro. ¿Qué le falta a la expresión regular?"]
  ],
  "rx-carpetas": [
    ["nodo.hijos?.length > 0 &&", "nodo.hijos &&", "Una carpeta vacía dibuja una lista vacía. ¿Qué diferencia hay entre no tener hijos y tener cero?"]
  ],
  "rx-estrellas": [
    ["n <= valor", "n < valor", "Falta una estrella llena. ¿La que coincide con valor cuenta?"]
  ],
  "rx-dos-monedas": [
    ["n * tasa : n / tasa", "n / tasa : n * tasa", "Un dólar no vale menos de un peso con esa tasa. ¿Qué cuenta corresponde a cada campo?"]
  ],
  "rx-lista-flexible": [
    ["  if (items.length === 0) return <p>{vacio}</p>;\n", "", "Con la lista vacía no se ve nada. ¿Qué texto te pasaron para ese caso?"]
  ],
  "rx-a-texto": [
    ["elemento == null || typeof elemento === \"boolean\"", "!elemento || elemento === true", "Desapareció un 0. ¿Qué valores son falsos en JavaScript además de null y false?"],
    [".replaceAll(\"&\", \"&amp;\").replaceAll(\"<\", \"&lt;\")", "", "Un texto con < se convierte en una etiqueta de verdad. ¿Qué pasaría si lo escribiera un desconocido?"]
  ],
  "cambiar-dentro": [
    ["{ ...objeto, [clave]:", "{ [clave]:", "Se perdieron las demás propiedades. ¿Qué más tiene que tener la copia?"]
  ],
  "tubo-de-pasos": [
    ["resto.reduce(", "resto.reduceRight(", "El orden de los pasos está al revés. ¿Cuál tiene que correr después del primero?"]
  ],
  "tienda-de-estado": [
    ["      if (nuevo === estado) return;\n", "", "Avisas aunque nada haya cambiado. ¿Cómo sabes si el estado es otro?"]
  ],
  "html-anidar": [
    ["    <ul>\n      <li>Pera</li>\n      <li>Uva</li>\n    </ul>\n  </li>\n", "  </li>\n  <li>Pera</li>\n  <li>Uva</li>\n</ul>\n<ul>\n", "Te quedaron dos listas separadas. ¿Dónde tendrías que cerrar el li de Frutas para que Pera y Uva queden dentro?"],
    ["    <ul>\n      <li>Pera</li>\n      <li>Uva</li>\n    </ul>\n  </li>\n", "  </li>\n  <li>Pera</li>\n  <li>Uva</li>\n", "Pera y Uva están al mismo nivel que Frutas. ¿Qué etiqueta hace falta alrededor de las dos, y dentro de qué li va?"],
    ["<li>Verduras</li>", "<li>Verduras<li>", "Sobra un elemento vacío al final. ¿Qué diferencia hay entre <li> y </li>?"]
  ]
};
