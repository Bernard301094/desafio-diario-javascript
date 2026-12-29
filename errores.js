"use strict";
/* Errores frecuentes: si el primer test que falla da justo ese resultado, la app
   muestra la pregunta, sin IA ni conexión (ver tutor.js). Lo genera "npm run
   errores" a partir de scripts/ia/errores-fuente.mjs: no lo edites a mano. */

const ERRORES = {
  "suma-pares": [
    {"test":0,"obtenido":"4","pregunta":"Tu total coincide con la suma de los otros números. ¿Qué resto deja un número par al dividirlo por 2?"},
    {"test":0,"obtenido":"3","pregunta":"¿El enunciado pide cuántos pares hay o cuánto suman?"},
    {"test":0,"obtenido":"16","pregunta":"Estás sumando todos los números. ¿Qué condición tiene que cumplir uno para entrar en la suma?"}
  ],
  "contar-vocales": [
    {"test":2,"obtenido":"0","pregunta":"\"AEIOU\" también son vocales. ¿Tu comparación distingue mayúsculas de minúsculas?"},
    {"test":0,"obtenido":"10","pregunta":"¿Qué letras deberían quedar fuera de la cuenta?"},
    {"test":0,"obtenido":"true","pregunta":"¿El resultado tiene que ser una cantidad o un sí/no?"}
  ],
  "invertir-texto": [
    {"test":0,"obtenido":"[\"a\", \"l\", \"o\", \"h\"]","pregunta":"Tienes las letras en el orden correcto, pero ¿de qué tipo es lo que devuelves?"},
    {"test":0,"obtenido":"\"a,l,o,h\"","pregunta":"¿De dónde salen esas comas entre las letras?"},
    {"test":0,"obtenido":"\"hola\"","pregunta":"El texto vuelve igual que entró. ¿En qué paso cambia el orden?"}
  ],
  "es-palindromo": [
    {"test":0,"obtenido":"false","pregunta":"Para tu código, ¿\"A\" y \"a\" son iguales? ¿Y qué hace con los espacios?"},
    {"test":1,"obtenido":"true","pregunta":"\"hola\" no es palíndromo. ¿Contra qué estás comparando el texto?"}
  ],
  "numero-mayor": [
    {"test":1,"obtenido":"0","pregunta":"Con todos los números negativos devuelves 0, que no está en el array. ¿Qué valor tiene tu variable antes de mirar el primero?"},
    {"test":0,"obtenido":"2","pregunta":"Devuelves el más chico. ¿Cuándo debería cambiar tu candidato?"},
    {"test":0,"obtenido":"7","pregunta":"Devuelves siempre el último. ¿Qué debería pasar cuando el número que miras es menor que tu candidato?"}
  ],
  "filtrar-positivos": [
    {"test":0,"obtenido":"[0, 5, 3]","pregunta":"¿El 0 es mayor que 0?"},
    {"test":0,"obtenido":"[false, false, true, false, true]","pregunta":"Te aparecen valores true y false. ¿Qué diferencia hay entre transformar cada elemento y elegir cuáles se quedan?"},
    {"test":0,"obtenido":"[-2, -1]","pregunta":"Te quedaste con los que había que descartar. ¿Qué responde tu condición para el 5?"}
  ],
  "frecuencia": [
    {"test":0,"obtenido":"{ a: NaN, b: NaN }","pregunta":"Aparece NaN. ¿Cuánto vale el contador de un elemento la primera vez que lo ves?"},
    {"test":0,"obtenido":"{ a: 1, b: 1 }","pregunta":"\"a\" está dos veces y cuentas una. ¿Qué pasa con la cuenta anterior al volver a encontrarlo?"},
    {"test":0,"obtenido":"{ a: 3, b: 2 }","pregunta":"Cada cuenta te da uno de más. ¿Con qué número empieza?"}
  ],
  "fizzbuzz": [
    {"test":1,"obtenido":"[1, 2, \"Fizz\", 4, \"Buzz\", \"Fizz\", 7, 8, \"Fizz\", \"Buzz\", 11, \"Fizz\", 13, 14, \"Fizz\"]","pregunta":"En la posición del 15 sale \"Fizz\". ¿Cuál de tus condiciones se revisa primero para ese número?"},
    {"test":0,"obtenido":"[1, 2, \"Fizz\", 4]","pregunta":"Falta el último número. ¿Hasta dónde llega tu bucle?"},
    {"test":0,"obtenido":"[\"FizzBuzz\", 1, 2, \"Fizz\", 4, \"Buzz\"]","pregunta":"Tu lista empieza antes de lo pedido. ¿Desde qué número hay que contar?"},
    {"test":0,"obtenido":"[\"1\", \"2\", \"Fizz\", \"4\", \"Buzz\"]","pregunta":"Los números salen como texto. ¿Qué tipo pide el enunciado?"}
  ],
  "factorial": [
    {"test":0,"obtenido":"0","pregunta":"Da 0 para cualquier número. ¿Qué pasa al multiplicar por el valor inicial que elegiste?"},
    {"test":0,"obtenido":"24","pregunta":"Te falta multiplicar por un número. ¿El propio n entra en el producto?"},
    {"test":0,"obtenido":"15","pregunta":"¿El factorial suma o multiplica?"},
    {"test":1,"obtenido":"0","pregunta":"El caso del 0 falla. ¿Cuánto vale factorial(0) según el enunciado?"}
  ],
  "es-primo": [
    {"test":1,"obtenido":"true","pregunta":"9 es 3 × 3. ¿Tu bucle llega a probar con el 3?"},
    {"test":2,"obtenido":"true","pregunta":"¿El 1 cumple la definición de primo del enunciado?"},
    {"test":0,"obtenido":"false","pregunta":"Todos los números se dividen por 1. ¿Desde qué divisor tiene sentido probar?"}
  ],
  "fibonacci": [
    {"test":0,"obtenido":"1","pregunta":"Para fibonacci(0) devuelves 1. ¿Con qué dos números empieza la secuencia, y cuántos pasos das cuando n es 0?"},
    {"test":2,"obtenido":"32","pregunta":"Mira el orden: cuando calculas el segundo valor, ¿el primero todavía es el viejo?"}
  ],
  "sin-duplicados": [
    {"test":0,"obtenido":"Set {1, 2, 3}","pregunta":"Los elementos son correctos, pero ¿de qué tipo es lo que devuelves?"},
    {"test":0,"obtenido":"[3]","pregunta":"Quitaste por completo los que se repetían. ¿Cuántas copias de cada uno tienen que quedar?"},
    {"test":0,"obtenido":"[1, 2, 3, 1]","pregunta":"Solo detectas repetidos que están juntos. ¿Qué pasa con el 1 del principio y el del final?"}
  ],
  "capitalizar": [
    {"test":0,"obtenido":"\"Hola MUNDO\"","pregunta":"\"MUNDO\" sigue en mayúsculas. ¿Qué dice el enunciado sobre el resto de la palabra?"},
    {"test":0,"obtenido":"\"Hhola Mmundo\"","pregunta":"La primera letra aparece dos veces. ¿Desde dónde empieza el resto de la palabra?"},
    {"test":0,"obtenido":"\"HolaMundo\"","pregunta":"Las palabras quedaron pegadas. ¿Qué se perdió al separarlas?"},
    {"test":0,"obtenido":"\"Hola mundo\"","pregunta":"Solo cambia la primera palabra. ¿Cómo aplicas lo mismo a cada una?"}
  ],
  "suma-digitos": [
    {"test":0,"obtenido":"\"0123\"","pregunta":"Los dígitos quedaron pegados en un texto. ¿Qué hace + cuando uno de los dos lados es texto?"},
    {"test":0,"obtenido":"5","pregunta":"Falta un dígito en la suma. ¿Por cuál empiezas?"}
  ],
  "buscar-indice": [
    {"test":0,"obtenido":"\"b\"","pregunta":"Devuelves el elemento. ¿Qué pide el enunciado: el elemento o su posición?"},
    {"test":1,"obtenido":"0","pregunta":"9 no está en el array y dices que está en la posición 0. ¿Cómo se indica que no se encontró?"},
    {"test":2,"obtenido":"1","pregunta":"La primera aparición está al principio y no la ves. ¿Cuál es la posición del primer elemento?"},
    {"test":2,"obtenido":"2","pregunta":"Devuelves la última aparición. ¿Qué pasa en tu bucle después de encontrar la primera?"},
    {"test":0,"obtenido":"-1","pregunta":"Dices que no está sin haber mirado todo el array. ¿En qué momento puedes estar seguro de que falta?"}
  ],
  "pares-impares": [
    {"test":0,"obtenido":"{ pares: [1, 3], impares: [2, 4] }","pregunta":"Los dos grupos están cambiados. ¿Qué resto deja un número par?"},
    {"test":0,"obtenido":"{ pares: [1, 2, 3, 4], impares: [] }","pregunta":"Un grupo quedó vacío. ¿A dónde van los números que no cumplen la condición?"}
  ],
  "rotar-array": [
    {"test":0,"obtenido":"[2, 3, 4, 1]","pregunta":"Rotaste hacia el otro lado. ¿Qué elementos pasan al principio al girar a la derecha?"},
    {"test":1,"obtenido":"[1, 2, 3]","pregunta":"Con k mayor que el largo no cambia nada. ¿A cuántas posiciones equivale dar una vuelta completa y un poco más?"}
  ],
  "parentesis": [
    {"test":2,"obtenido":"true","pregunta":"En \"(((\" no se cierra nada. ¿Qué queda en tu pila al terminar?"},
    {"test":1,"obtenido":"true","pregunta":"En \"{[(])}\" las cantidades coinciden. ¿Alcanza con contar, o también importa cuál se abrió último?"}
  ],
  "contar-palabras": [
    {"test":0,"obtenido":"4","pregunta":"Cuentas palabras de más. ¿Qué trozos salen de los espacios del principio, del final y de los que están juntos?"},
    {"test":1,"obtenido":"1","pregunta":"Un texto vacío te da 1. ¿Qué devuelve split cuando no hay nada para cortar?"}
  ],
  "promedio": [
    {"test":1,"obtenido":"NaN","pregunta":"Con el array vacío sale NaN. ¿Cuánto da 0 dividido 0?"},
    {"test":0,"obtenido":"12","pregunta":"Eso es la suma. ¿Qué falta para que sea el promedio?"},
    {"test":3,"obtenido":"2","pregunta":"El promedio de 1 y 2 no es entero. ¿El enunciado pide redondear?"}
  ],
  "rango": [
    {"test":0,"obtenido":"9","pregunta":"9 es el mayor del array. ¿Le restas el menor, y con qué valor empieza tu menor?"},
    {"test":0,"obtenido":"-7","pregunta":"El número es correcto, pero negativo. ¿En qué orden restas?"},
    {"test":0,"obtenido":"4","pregunta":"Usas el primero y el último. ¿El array viene ordenado?"}
  ],
  "aplanar": [
    {"test":0,"obtenido":"[1, [2, 3], 4, [5]]","pregunta":"Los arrays de adentro siguen enteros. ¿Qué diferencia hay entre agregar un array y agregar sus elementos?"},
    {"test":0,"obtenido":"[2, 3, 5]","pregunta":"Se perdieron los números sueltos. ¿Qué haces con los elementos que no son arrays?"}
  ],
  "anagrama": [
    {"test":3,"obtenido":"false","pregunta":"\"Listen\" y \"Silent\" usan las mismas letras. ¿Qué pasa con las mayúsculas en tu comparación?"},
    {"test":0,"obtenido":"false","pregunta":"\"amor\" y \"roma\" tienen las mismas letras en otro orden. ¿Cómo comparas sin que importe el orden?"},
    {"test":2,"obtenido":"true","pregunta":"\"holaa\" tiene una letra de más. ¿Tu código cuenta cuántas veces aparece cada una?"}
  ],
  "mcd": [
    {"test":0,"obtenido":"0","pregunta":"Al terminar, una de las dos variables vale 0. ¿Cuál guarda el resultado?"},
    {"test":0,"obtenido":"2","pregunta":"Devuelves el primer divisor común que encuentras. ¿Es el más grande?"},
    {"test":0,"obtenido":"216","pregunta":"¿El divisor de un número puede ser más grande que el número?"}
  ],
  "suma-cuadrados": [
    {"test":0,"obtenido":"6","pregunta":"Estás sumando los números tal cual. ¿Qué hay que hacer con cada uno antes de sumarlo?"},
    {"test":0,"obtenido":"12","pregunta":"¿Elevar al cuadrado es lo mismo que multiplicar por 2? Prueba con el 3."},
    {"test":0,"obtenido":"36","pregunta":"¿Qué va primero: sumar o elevar al cuadrado?"}
  ],
  "ordenar-longitud": [
    {"test":0,"obtenido":"[\"a\", \"luna\", \"sol\"]","pregunta":"Eso es orden alfabético. ¿Qué tiene que comparar sort para fijarse en el largo?"},
    {"test":0,"obtenido":"[\"luna\", \"sol\", \"a\"]","pregunta":"Va de la más larga a la más corta. ¿Qué signo tiene que dar la comparación cuando la primera es más corta?"},
    {"test":0,"obtenido":"[\"sol\", \"luna\", \"a\"]","pregunta":"La comparación de sort espera un número. ¿Qué le estás devolviendo?"}
  ],
  "interseccion": [
    {"test":0,"obtenido":"[2, 2]","pregunta":"El 2 aparece dos veces. ¿Qué pide el enunciado sobre los duplicados?"},
    {"test":2,"obtenido":"[\"b\", \"a\"]","pregunta":"Los elementos están bien, pero en el orden de b. ¿Qué array tendrías que recorrer?"},
    {"test":0,"obtenido":"[1, 3]","pregunta":"Te quedaste con los que no están en los dos. ¿Qué pregunta le haces a cada elemento?"}
  ],
  "primera-no-repetida": [
    {"test":1,"obtenido":"\"\"","pregunta":"¿Qué valor pide el enunciado cuando todos se repiten?"},
    {"test":0,"obtenido":"\"a\"","pregunta":"La \"a\" se repite. ¿Comparas cada letra solo con la vecina, o cuentas cuántas veces está en todo el texto?"}
  ],
  "comprimir": [
    {"test":0,"obtenido":"\"a2b2c1\"","pregunta":"La primera racha queda con uno menos. ¿Cuántas letras hay ya cuando empieza una racha?"},
    {"test":0,"obtenido":"\"a3b4c4\"","pregunta":"Los números crecen de una racha a la otra. ¿Qué pasa con la cuenta cuando cambia la letra?"},
    {"test":0,"obtenido":"\"a3b2c\"","pregunta":"¿El enunciado hace una excepción con las letras que aparecen una sola vez?"}
  ],
  "suma-maxima": [
    {"test":1,"obtenido":"0","pregunta":"Con todos negativos el tramo necesita al menos un elemento. ¿Puede dar 0?"},
    {"test":1,"obtenido":"-8","pregunta":"Devuelves la suma del último tramo. ¿Dónde guardas la mejor que viste?"},
    {"test":0,"obtenido":"2","pregunta":"Sumaste todo el array. ¿Conviene arrastrar una suma negativa hacia los números que siguen?"},
    {"test":0,"obtenido":"8","pregunta":"Sumaste positivos que no están juntos. ¿Qué significa que el tramo sea contiguo?"}
  ],
  "dias-entre": [
    {"test":2,"obtenido":"-7","pregunta":"Con las fechas al revés da negativo. ¿Qué dice el enunciado sobre el signo?"},
    {"test":0,"obtenido":"604800000","pregunta":"Ese número son milisegundos. ¿Cuántos tiene un día?"},
    {"test":0,"obtenido":"8","pregunta":"Entre un día y él mismo hay 0 días. ¿De dónde sale el que te sobra?"}
  ],
  "segundo-mayor": [
    {"test":0,"obtenido":"9","pregunta":"El mayor está repetido y lo tomas como segundo. ¿Qué dice el enunciado de los repetidos?"},
    {"test":0,"obtenido":"3","pregunta":"Solo cambias el segundo cuando aparece un nuevo mayor. ¿Y si el segundo viene después?"},
    {"test":3,"obtenido":"0","pregunta":"Con números negativos devuelves 0, que no está en el array. ¿Con qué valores empiezas?"}
  ],
  "temperatura": [
    {"test":0,"obtenido":"0","pregunta":"Con 0 grados devuelves 0. ¿En qué momento se suma el 32: antes o después de multiplicar y dividir?"},
    {"test":1,"obtenido":"87.55555555555556","pregunta":"¿Por cuál de los dos números se multiplica y por cuál se divide?"},
    {"test":0,"obtenido":"57.6","pregunta":"Sumas antes de multiplicar. ¿En qué orden están los pasos del enunciado?"}
  ],
  "bisiesto": [
    {"test":1,"obtenido":"true","pregunta":"1900 se divide por 4, pero no fue bisiesto. ¿Qué excepción falta?"},
    {"test":2,"obtenido":"false","pregunta":"2000 se divide por 100 y sí fue bisiesto. ¿Qué dice el enunciado de los que se dividen por 400?"}
  ],
  "aplicar-operacion": [
    {"test":0,"obtenido":"[función anónima]","pregunta":"Devuelves la función misma. ¿Qué falta para ejecutarla?"},
    {"test":1,"obtenido":"5","pregunta":"Siempre sumas. ¿Quién decide qué se hace con los dos valores?"},
    {"test":2,"obtenido":"-6","pregunta":"El orden de los argumentos importa al restar. ¿Cuál va primero?"}
  ],
  "presentar": [
    {"test":1,"obtenido":"\"Leo vive en undefined\"","pregunta":"Leo no tiene ciudad y sale \"undefined\". ¿Dónde puedes indicar un valor por defecto?"},
    {"test":2,"obtenido":"\"Fortaleza vive en Bia\"","pregunta":"Dependes del orden de las propiedades. ¿Cómo pides cada una por su nombre?"}
  ],
  "dividir": [
    {"test":2,"obtenido":"\"no lanzó ningún error\"","pregunta":"Dividiste por 0 y no se lanzó ningún error. ¿Compruebas b antes de dividir? ¿Y es lo mismo devolver un mensaje que lanzarlo?"},
    {"test":1,"obtenido":"Error: No se puede dividir por cero (línea 2)","pregunta":"0 dividido 5 sí se puede hacer. ¿Cuál de los dos números no puede ser 0?"}
  ],
  "contador": [
    {"test":0,"obtenido":"[5, 6, 7]","pregunta":"La primera llamada devuelve el valor viejo. ¿Qué ocurre antes: sumar o devolver?"},
    {"test":0,"obtenido":"[6, 6, 6]","pregunta":"Siempre da lo mismo. ¿Cuándo se crea la variable: una sola vez o en cada llamada?"},
    {"test":1,"obtenido":"NaN","pregunta":"Sin argumento sale NaN. ¿Cuánto vale un parámetro que nadie pasa?"}
  ],
  "mi-map": [
    {"test":1,"obtenido":"[\"aundefined\", \"bundefined\"]","pregunta":"La función también espera el índice. ¿Se lo estás pasando?"},
    {"test":0,"obtenido":"[1, 2, 3]","pregunta":"Los elementos salen sin cambios. ¿En qué momento llamas a transformar?"},
    {"test":0,"obtenido":"[0, 2, 4]","pregunta":"¿Qué recibe primero la función: el elemento o el índice?"}
  ],
  "agrupar-por": [
    {"test":0,"obtenido":"{ a: [{ t: \"a\", n: 3 }], b: [{ t: \"b\", n: 2 }] }","pregunta":"Cada grupo tiene un solo elemento. ¿Qué pasa con lo que ya habías guardado?"},
    {"test":0,"obtenido":"{ undefined: [{ t: \"a\", n: 1 }, { t: \"b\", n: 2 }, { t: \"a\", n: 3 }] }","pregunta":"Todo cae en \"undefined\". ¿Buscas la propiedad que indica la variable, o una llamada literalmente \"clave\"?"},
    {"test":0,"obtenido":"{ a: [\"a\", \"a\"], b: [\"b\"] }","pregunta":"Guardas solo el valor. ¿Qué tiene que haber en cada grupo?"}
  ],
  "invertir-objeto": [
    {"test":0,"obtenido":"{ a: \"x\", b: \"y\" }","pregunta":"Es una copia igual. ¿Qué va entre corchetes: la clave vieja o el valor viejo?"},
    {"test":0,"obtenido":"{ valor: \"b\" }","pregunta":"Queda una sola propiedad. ¿Usas el contenido de la variable, o una propiedad llamada \"valor\"?"}
  ],
  "carrito": [
    {"test":0,"obtenido":"NaN","pregunta":"Un producto no trae cantidad y sale NaN. ¿Qué indica el enunciado para ese caso?"},
    {"test":1,"obtenido":"103","pregunta":"Hay un producto con cantidad 0 y lo cobras. ¿Qué diferencia hay entre 0 y \"no indica cantidad\"?"},
    {"test":0,"obtenido":"15","pregunta":"¿Qué pasa cuando se llevan dos unidades del mismo producto?"}
  ],
  "slug": [
    {"test":1,"obtenido":"\"qu-d-a-genial\"","pregunta":"Las letras con tilde desaparecieron. ¿Qué hay que hacer con la tilde antes de quitar los signos?"},
    {"test":1,"obtenido":"\"-que-dia-genial-\"","pregunta":"Sobra un guion en una punta. ¿De dónde sale?"},
    {"test":1,"obtenido":"\"que-dia--genial\"","pregunta":"Hay varios guiones seguidos. ¿Reemplazas cada signo por separado, o el grupo entero?"}
  ],
  "mover-ceros": [
    {"test":0,"obtenido":"[1, 3, 12]","pregunta":"Los ceros desaparecieron. ¿Dónde deberían quedar?"},
    {"test":0,"obtenido":"[12, 3, 1, 0, 0]","pregunta":"Los ceros quedaron al final, pero los demás cambiaron de orden. ¿Qué pide el enunciado?"},
    {"test":0,"obtenido":"[0, 0, 1, 3, 12]","pregunta":"Los ceros quedaron adelante. ¿Qué grupo va primero?"}
  ],
  "parsear-json": [
    {"test":3,"obtenido":"true","pregunta":"\"false\" es un JSON válido. ¿Qué hace tu código con los valores falsos?"},
    {"test":1,"obtenido":"null","pregunta":"Ya no falla, pero ¿qué valor pidió quien llamó a la función?"},
    {"test":0,"obtenido":"\"{\\\"a\\\":1}\"","pregunta":"Devuelves el mismo texto. ¿Qué lo convierte en un objeto?"}
  ],
  "nombre-async": [
    {"test":0,"obtenido":"\"Ana\"","pregunta":"El nombre está bien, pero ¿cómo lo pide el enunciado?"},
    {"test":2,"obtenido":"\"Invitado\"","pregunta":"¿Está escrito igual que en el enunciado?"}
  ],
  "dos-sumas": [
    {"test":0,"obtenido":"[1, 0]","pregunta":"Los índices son correctos. ¿Cuál tiene que ir primero?"},
    {"test":0,"obtenido":"[2, 7]","pregunta":"Devuelves los números. ¿Qué pide el enunciado: los valores o sus posiciones?"},
    {"test":1,"obtenido":"[0, 0]","pregunta":"Usas dos veces el mismo elemento. ¿Desde dónde debería empezar la segunda búsqueda?"}
  ],
  "aplanar-profundo": [
    {"test":0,"obtenido":"[1, 2, [3, [4]]]","pregunta":"Solo se abre un nivel. ¿Qué pasa si lo que hay adentro también es un array?"},
    {"test":0,"obtenido":"[1, [2, [3, [4]]]]","pregunta":"Aplanas el array de adentro, pero ¿cómo lo agregas al resultado: entero o elemento por elemento?"}
  ],
  "busqueda-binaria": [
    {"test":3,"obtenido":"-1","pregunta":"No llegas a mirar cuando queda un solo elemento. ¿Qué pasa si inicio y fin son iguales?"},
    {"test":1,"obtenido":"2","pregunta":"4 no está en el array. ¿Qué se devuelve cuando no se encuentra?"},
    {"test":0,"obtenido":"7","pregunta":"Devuelves el número. ¿Qué pide el enunciado?"}
  ],
  "componer": [
    {"test":0,"obtenido":"12","pregunta":"El orden de las funciones está al revés. ¿Cuál se aplica primero al leer de derecha a izquierda?"}
  ],
  "clonar": [
    {"test":1,"obtenido":"2","pregunta":"Cambiar la copia cambió el original. ¿Qué pasa con los objetos que están dentro de otros: se copian o se comparten?"}
  ],
  "romanos": [
    {"test":1,"obtenido":"16","pregunta":"En \"XIV\" la I va antes de una letra mayor. ¿Se suma o se resta?"},
    {"test":0,"obtenido":"-1","pregunta":"\"III\" es 3. ¿Qué haces cuando la letra siguiente vale lo mismo?"},
    {"test":0,"obtenido":"-3","pregunta":"Mira la última letra: después no hay nada. ¿Qué signo le estás dando?"}
  ],
  "memoizar": [
    {"test":1,"obtenido":"3","pregunta":"La función se ejecutó otra vez con el mismo argumento. ¿Dónde guardas los resultados, y dura eso de una llamada a la siguiente?"},
    {"test":2,"obtenido":"2","pregunta":"El resultado guardado puede ser undefined. ¿Cómo sabes si ya lo calculaste sin mirar su valor?"}
  ],
  "cargar-todos": [
    {"test":2,"obtenido":"1","pregunta":"Nunca hay más de un pedido a la vez. ¿Qué hace await dentro del bucle?"},
    {"test":1,"obtenido":"[5, 40]","pregunta":"El orden depende de cuál termina antes. ¿Cómo conservas el lugar de cada id?"},
    {"test":0,"obtenido":"[Promise (¿usaste async?), Promise (¿usaste async?), Promise (¿usaste async?)]","pregunta":"Devuelves promesas, no resultados. ¿Quién espera a que se cumplan todas?"}
  ],
  "fusionar": [
    {"test":0,"obtenido":"[1, 2, 4, 5]","pregunta":"Faltan elementos. ¿Qué queda sin copiar cuando uno de los arrays se termina?"},
    {"test":0,"obtenido":"[1, 4, 6, 2, 5]","pregunta":"Los pusiste uno detrás del otro. ¿Qué dos números tienes que comparar en cada paso?"},
    {"test":0,"obtenido":"[2, 5, 1, 4, 6]","pregunta":"Agregas primero el mayor de los dos. ¿Cuál debería ir antes?"}
  ],
  "cesar": [
    {"test":0,"obtenido":"\"def undefinedundefinedundefined\"","pregunta":"Después de la z aparece \"undefined\". ¿Cómo vuelves a la a?"},
    {"test":4,"obtenido":"\"undefined\"","pregunta":"Con salto negativo el resto también da negativo. ¿Qué posición es la -1 en el abecedario?"},
    {"test":1,"obtenido":"\"abc\"","pregunta":"Las mayúsculas se perdieron. ¿Cómo sabes si la letra original lo era?"}
  ],
  "rotar-matriz": [
    {"test":0,"obtenido":"[[1, 3], [2, 4]]","pregunta":"Cambiaste filas por columnas, pero sin girar. ¿Qué fila tiene que quedar primero?"},
    {"test":0,"obtenido":"[[2, 4], [1, 3]]","pregunta":"Giraste hacia el otro lado. ¿Qué esquina pasa arriba a la izquierda?"},
    {"test":0,"obtenido":"[[3, 4], [1, 2]]","pregunta":"Diste vuelta las filas. ¿Y las columnas?"}
  ],
  "sin-repetir": [
    {"test":4,"obtenido":"3","pregunta":"En \"abba\", la última a hace retroceder el inicio. ¿Puede el tramo volver hacia atrás?"},
    {"test":0,"obtenido":"2","pregunta":"Te da uno menos. ¿Cuántas letras hay de la posición 0 a la 2?"},
    {"test":3,"obtenido":"4","pregunta":"Eso cuenta las letras distintas de todo el texto. ¿Están una al lado de la otra?"}
  ],
  "reintentar": [
    {"test":2,"obtenido":"\"no lanzó ningún error\"","pregunta":"Todos los intentos fallaron y no se entera nadie. ¿Qué pide el enunciado en ese caso?"},
    {"test":2,"obtenido":"\"falla 3\"","pregunta":"Haces un intento de más. ¿Cuántas vueltas da tu bucle?"},
    {"test":2,"obtenido":"\"falla 1\"","pregunta":"Lanzas el primer error. ¿Cuál pide el enunciado?"}
  ],
  "permutaciones": [
    {"test":3,"obtenido":"[\"ba\", \"ab\"]","pregunta":"Están todas. ¿En qué orden las pide el enunciado?"},
    {"test":2,"obtenido":"[\"aab\", \"aab\", \"aba\", \"aba\", \"baa\", \"baa\"]","pregunta":"Con letras repetidas salen resultados repetidos. ¿Cómo te quedas con uno de cada uno?"}
  ],
  "leer-ciudad": [
    {"test":1,"obtenido":"undefined","pregunta":"No falla, pero sale undefined. ¿Qué texto pide el enunciado cuando falta el dato?"}
  ],
  "validar-edad": [
    {"test":2,"obtenido":"\"no lanzó\"","pregunta":"NaN es de tipo \"number\". ¿Cómo lo detectas aparte?"},
    {"test":0,"obtenido":"RangeError: La edad debe estar entre 0 y 120 (línea 6)","pregunta":"0 y 120 son edades válidas. ¿Tus límites las dejan fuera?"},
    {"test":3,"obtenido":"\"no lanzó\"","pregunta":"¿Puede un número ser menor que 0 y mayor que 120 a la vez?"},
    {"test":1,"obtenido":"\"Error\"","pregunta":"El tipo de error también importa. ¿Cuál pide el enunciado cuando no es un número?"},
    {"test":3,"obtenido":"\"Error\"","pregunta":"¿Qué tipo de error pide el enunciado cuando el número está fuera de los límites?"}
  ],
  "con-limpieza": [
    {"test":1,"obtenido":"[\"falla\", false]","pregunta":"Si la tarea falla, no llegas a limpiar. ¿Qué bloque se ejecuta pase lo que pase?"},
    {"test":0,"obtenido":"[2, [\"tarea\", \"limpiar\"]]","pregunta":"El resultado es el de limpiar. ¿Qué hace un return dentro de finally?"},
    {"test":1,"obtenido":"\"no lanzó\"","pregunta":"El error se pierde en el camino. ¿Qué pide el enunciado que pase con él?"}
  ],
  "validar-todos": [
    {"test":0,"obtenido":"{ validos: [1, 3], errores: [Error: -2 es negativo] }","pregunta":"Guardas el error entero. ¿Qué parte pide el enunciado?"},
    {"test":0,"obtenido":"{ validos: [1], errores: [\"-2 es negativo\"] }","pregunta":"Después del primer error no sigues. ¿Dónde está el try: alrededor de todo el recorrido o de cada valor?"},
    {"test":0,"obtenido":"{ validos: [1, -2, 3], errores: [\"-2 es negativo\"] }","pregunta":"Los valores malos también quedan entre los buenos. ¿Qué haces antes: guardar o validar?"}
  ],
  "error-propio": [
    {"test":0,"obtenido":"[\"email\", \"Falta el email\", \"Error\"]","pregunta":"El nombre sigue siendo \"Error\". ¿Quién lo cambia?"},
    {"test":0,"obtenido":"[\"email\", \"\", \"ErrorDeCampo\"]","pregunta":"El mensaje quedó vacío. ¿Cómo se lo pasas a la clase Error?"},
    {"test":0,"obtenido":"[undefined, \"Falta el email\", \"ErrorDeCampo\"]","pregunta":"Falta la propiedad campo. ¿Dónde se guarda lo que recibe el constructor?"}
  ],
  "esperar": [
    {"test":0,"obtenido":"undefined","pregunta":"La promesa se cumple, pero sin nada. ¿Con qué valor tiene que cumplirse?"},
    {"test":1,"obtenido":"false","pregunta":"Se cumple sin esperar. ¿Quién cuenta el tiempo? ¿Le pasas una función, o el resultado de haberla llamado?"}
  ],
  "en-orden": [
    {"test":1,"obtenido":"3","pregunta":"Empiezan todos a la vez. ¿Qué tiene que pasar antes de empezar el siguiente?"},
    {"test":0,"obtenido":"[Promise (¿usaste async?), Promise (¿usaste async?), Promise (¿usaste async?)]","pregunta":"Guardas promesas, no resultados. ¿Qué falta para esperar a cada una?"}
  ],
  "solo-exitosos": [
    {"test":2,"obtenido":"[]","pregunta":"0 y null son resultados válidos. ¿Cómo sabes si una promesa se cumplió sin mirar su valor?"},
    {"test":0,"obtenido":"[{ status: \"fulfilled\", value: 1 }, { status: \"fulfilled\", value: 3 }]","pregunta":"Devuelves los informes completos. ¿Qué parte de cada uno interesa?"},
    {"test":0,"obtenido":"[1, undefined, 3]","pregunta":"Las que fallaron aparecen como undefined. ¿En qué momento las descartas?"}
  ],
  "tiempo-limite": [
    {"test":1,"obtenido":"\"tarde\"","pregunta":"La lenta termina igual. ¿Contra qué tiene que competir la promesa?"},
    {"test":1,"obtenido":"\"tiempo agotado\"","pregunta":"¿El mensaje está escrito igual que en el enunciado?"}
  ],
  "en-tandas": [
    {"test":0,"obtenido":"[[10, 20], [30]]","pregunta":"Cada grupo quedó en su propio array. ¿Cómo agregas los elementos sueltos?"},
    {"test":1,"obtenido":"5","pregunta":"Pides todo junto. ¿Cuántos puede haber a la vez?"},
    {"test":1,"obtenido":"1","pregunta":"Vas de uno en uno. ¿Cuántos deberían empezar juntos en cada grupo?"},
    {"test":0,"obtenido":"[10, 20, 20, 30, 30]","pregunta":"Hay ids que se piden más de una vez. ¿Cuánto avanzas en cada vuelta?"}
  ],
  "intercambiar": [
    {"test":0,"obtenido":"[1, 2]","pregunta":"Vuelven en el mismo orden. ¿Cuál va primero en el resultado?"},
    {"test":0,"obtenido":"[2, 2]","pregunta":"Un valor se perdió por el camino. ¿Qué contiene la primera posición cuando la lees por segunda vez?"}
  ],
  "dividir-cuenta": [
    {"test":0,"obtenido":"{ cadaUna: 33, sobra: -1 }","pregunta":"Con ese reparto no se llega al total. ¿Hacia dónde pide redondear el enunciado?"},
    {"test":0,"obtenido":"{ cadaUna: 34, sobra: -2 }","pregunta":"Lo que sobra da negativo. ¿Qué es mayor: lo que se junta o la cuenta?"},
    {"test":0,"obtenido":"{ cadaUna: 34, sobra: 1 }","pregunta":"Eso es el resto de la división. ¿Cuánto dinero se junta en total y cuánto costaba?"}
  ],
  "clase-rectangulo": [
    {"test":0,"obtenido":"[12, 7]","pregunta":"¿Cuántos lados tiene un rectángulo?"},
    {"test":0,"obtenido":"[12, 10]","pregunta":"Solo duplicas uno de los lados. ¿Cuántas veces cuenta cada uno?"}
  ],
  "clase-pila": [
    {"test":0,"obtenido":"[\"a\", \"b\"]","pregunta":"Sale el primero que entró. ¿Cuál tiene que salir en una pila?"},
    {"test":1,"obtenido":"[1, undefined, 0]","pregunta":"Mirar no debería cambiar la pila. ¿Qué hace pop además de devolver el valor?"},
    {"test":2,"obtenido":"[false, 0]","pregunta":"Las pilas comparten los datos. ¿Dónde se guarda lo de cada una?"}
  ],
  "clase-cuenta": [
    {"test":1,"obtenido":"\"no lanzó\"","pregunta":"Retiraste más de lo que había. ¿Qué hay que comprobar antes de restar?"},
    {"test":3,"obtenido":"Error: Saldo insuficiente (línea 13)","pregunta":"Retirar exactamente todo el saldo sí se puede. ¿Tu comparación lo permite?"},
    {"test":1,"obtenido":"[\"Saldo insuficiente\", -1]","pregunta":"Lanzas el error, pero el saldo ya cambió. ¿Qué va primero?"},
    {"test":2,"obtenido":"1000","pregunta":"Alguien cambió el saldo desde afuera. ¿Cómo haces que una propiedad solo se vea dentro de la clase?"}
  ],
  "clase-animales": [
    {"test":1,"obtenido":"TypeError: (intermediate value).hablar is not a function (línea 14)","pregunta":"¿Cómo le dices a Perro que también es un Animal?"},
    {"test":1,"obtenido":"\"¡guau!\"","pregunta":"Perdiste la primera parte de la frase. ¿Cómo aprovechas lo que ya hace el padre?"}
  ],
  "diferencia": [
    {"test":0,"obtenido":"[2, 4]","pregunta":"Te quedaste con los que sí están en b. ¿Cuáles pide el enunciado?"},
    {"test":2,"obtenido":"[1]","pregunta":"El 1 estaba dos veces. ¿El enunciado pide quitar los repetidos?"}
  ],
  "mas-frecuente": [
    {"test":3,"obtenido":"\"y\"","pregunta":"Hay empate y devuelves el último. ¿Cuál tiene que ganar?"},
    {"test":2,"obtenido":"\"1\"","pregunta":"Para tu código, 1 y \"1\" son lo mismo. ¿De qué tipo son siempre las claves de un objeto?"},
    {"test":0,"obtenido":"2","pregunta":"Eso es cuántas veces aparece. ¿Qué pide el enunciado?"},
    {"test":5,"obtenido":"undefined","pregunta":"¿Qué devuelves cuando el array está vacío?"}
  ],
  "cache-lru": [
    {"test":2,"obtenido":"[undefined, false]","pregunta":"Leíste \"a\" y aun así se borró. ¿Leerla la convierte en la usada más recientemente?"},
    {"test":1,"obtenido":"[false, 2, 3]","pregunta":"Nada se borra al pasar el límite. ¿Cuándo hay que quitar una clave?"},
    {"test":1,"obtenido":"[true, undefined, 3]","pregunta":"Borras antes de tiempo. ¿Cuántas claves caben?"}
  ],
  "es-pin": [
    {"test":2,"obtenido":"true","pregunta":"Aceptas \"12345\", que tiene cinco dígitos. ¿Cómo exiges que sean cuatro y nada más?"},
    {"test":1,"obtenido":"true","pregunta":"\"12a4\" tiene cuatro caracteres. ¿Son todos dígitos?"},
    {"test":4,"obtenido":"true","pregunta":"Hay un espacio al principio. ¿Qué hace Number con los espacios?"}
  ],
  "hashtags": [
    {"test":0,"obtenido":"[\"#javascript\", \"#react_19\"]","pregunta":"El signo # sigue ahí. ¿Qué parte de cada coincidencia te interesa?"},
    {"test":0,"obtenido":"[\"JavaScript\", \"React_19\"]","pregunta":"¿Cómo pide el enunciado las letras del resultado?"},
    {"test":2,"obtenido":"[\"uno#dos\", \"\"]","pregunta":"Hay hashtags pegados y un # suelto. ¿Alcanza con cortar por espacios?"}
  ],
  "ocultar-correo": [
    {"test":1,"obtenido":"\"l***@x.com, bia@y.com.br\"","pregunta":"Solo cambia el primer correo. ¿Qué le falta a la expresión para buscar todos?"},
    {"test":0,"obtenido":"\"Escribe a ana.r***@mail.com\"","pregunta":"\"ana.ruiz\" tiene un punto en el medio. ¿Tu expresión lo incluye en el nombre?"},
    {"test":0,"obtenido":"\"Escribe a ***@mail.com\"","pregunta":"¿Qué letra del nombre hay que conservar?"}
  ],
  "cuenta-atras": [
    {"test":0,"obtenido":"[3, 2, 1]","pregunta":"Falta el último número. ¿Qué devuelve tu caso base?"},
    {"test":0,"obtenido":"[0, 1, 2, 3]","pregunta":"Está al revés. ¿Dónde pones n respecto de lo que falta contar?"},
    {"test":0,"obtenido":"[3, [2, [1, [0]]]]","pregunta":"Quedaron arrays dentro de arrays. ¿Agregas la lista entera o sus elementos?"}
  ],
  "contar-archivos": [
    {"test":0,"obtenido":"4","pregunta":"Estás contando también las carpetas. ¿Con qué número empieza la cuenta de una carpeta?"},
    {"test":0,"obtenido":"1","pregunta":"Solo miras el primer nivel. ¿Qué haces cuando un hijo también es una carpeta?"},
    {"test":2,"obtenido":"2","pregunta":"Cuentas todo lo que hay en la carpeta principal. ¿Cuáles de esos son archivos?"},
    {"test":1,"obtenido":"1","pregunta":"Una carpeta vacía no es un archivo. ¿Cómo los distingues?"}
  ],
  "combinaciones": [
    {"test":0,"obtenido":"[[1, 2], [1], [2], []]","pregunta":"Están todos los grupos. ¿En qué orden los pide el enunciado?"},
    {"test":0,"obtenido":"[]","pregunta":"No sale ningún grupo. ¿Cuántos se pueden formar con una lista vacía?"},
    {"test":0,"obtenido":"[[], [2], [1], [1, 2]]","pregunta":"Con igual tamaño, el orden no es el de items. ¿Qué grupos van antes: los que tienen el primer elemento o los que no?"}
  ],
  "a-numero": [
    {"test":1,"obtenido":"42","pregunta":"Con \"42px\" devolviste un número. ¿Tu conversión acepta un texto que solo empieza bien?"},
    {"test":2,"obtenido":"0","pregunta":"¿Qué número da JavaScript cuando el texto está vacío? ¿Es lo mismo que no haber contestado?"}
  ],
  "sumar-mezcla": [
    {"test":2,"obtenido":"6","pregunta":"Convertiste un valor que no era un número ni un texto. ¿En qué número se transforma true?"},
    {"test":0,"obtenido":"\"12\"","pregunta":"Tu total parece un texto pegado. ¿De qué tipo es lo que sumas cuando llega \"2\"?"}
  ],
  "una-vez": [
    {"test":0,"obtenido":"[1, 2, 3, 3]","pregunta":"La función volvió a ejecutarse. ¿Cómo sabe tu código que ya corrió antes?"},
    {"test":2,"obtenido":"2","pregunta":"Una función también puede devolver undefined. ¿Sirve el resultado para saber si ya corrió?"}
  ],
  "contar-seguro": [
    {"test":1,"obtenido":"[[\"constructor\", \"function Object() { [native code] }11\"], [\"toString\", \"function toString() { [native code] }1\"]]","pregunta":"Mira qué valor tenía \"constructor\" antes de contar nada. ¿De dónde salió?"}
  ],
  "saltos-cadena": [
    {"test":0,"obtenido":"[0, 0]","pregunta":"Siempre encuentras la propiedad en el primer objeto. ¿Tu comparación distingue lo propio de lo heredado?"},
    {"test":0,"obtenido":"[1, 2]","pregunta":"Estás un paso por encima. ¿Cuánto vale una propiedad que es del propio objeto?"}
  ],
  "generar-rango": [
    {"test":0,"obtenido":"[1, 2, 3]","pregunta":"Falta el último número. ¿El enunciado dice que se incluye?"},
    {"test":0,"obtenido":"[1]","pregunta":"¿Cuánto vale paso cuando nadie lo indica? ¿Qué da un número más eso?"}
  ],
  "clase-paginas": [
    {"test":1,"obtenido":"[2, 0, 1]","pregunta":"Falta una página. ¿Qué pasa con los elementos que sobran al dividir?"}
  ],
  "dias-del-mes": [
    {"test":0,"obtenido":"31","pregunta":"Te dio los días de otro mes. ¿A cuál pertenece el día 0 que pediste?"},
    {"test":0,"obtenido":"1","pregunta":"Siempre obtienes el primer día. ¿Qué día está justo antes del primero de un mes?"}
  ],
  "sumar-dias": [
    {"test":0,"obtenido":"\"2027-02-02T00:00:00.000Z\"","pregunta":"La fecha es correcta, pero sobra texto. ¿Qué parte del resultado pide el enunciado?"}
  ],
  "calcular-edad": [
    {"test":0,"obtenido":"27","pregunta":"Restaste los años. ¿Y si este año el cumpleaños todavía no llegó?"},
    {"test":1,"obtenido":"26","pregunta":"Mira el caso del mismo día del cumpleaños. ¿Ese día ya cuenta?"}
  ],
  "leer-config": [
    {"test":3,"obtenido":"{ 0: 1, 1: 2, a: 1 }","pregunta":"Mezclaste un array con la configuración. ¿Qué responde typeof cuando le das un array?"},
    {"test":0,"obtenido":"{ tema: \"claro\", letra: 14 }","pregunta":"El tema elegido se perdió. Si los dos tienen la misma propiedad, ¿cuál gana?"},
    {"test":0,"obtenido":"{ tema: \"oscuro\" }","pregunta":"Faltan propiedades. ¿Qué pasa con las que el texto no menciona?"}
  ],
  "iguales-profundo": [
    {"test":4,"obtenido":"true","pregunta":"Dijiste que una lista vacía y un objeto vacío son iguales. ¿Tus comparaciones miran de qué clase es cada uno?"},
    {"test":0,"obtenido":"false","pregunta":"Dos listas con lo mismo te dieron distintas. ¿Cómo comparas lo que está adentro?"}
  ],
  "en-calma": [
    {"test":0,"obtenido":"[\"j\", \"ja\", \"jav\"]","pregunta":"Se ejecutaron todas las llamadas. ¿Qué pasa con el temporizador anterior cuando llega una nueva?"},
    {"test":0,"obtenido":"[undefined]","pregunta":"La función se ejecutó, pero sin datos. ¿Le llegan los de la última llamada?"}
  ],
  "compartir-pedido": [
    {"test":0,"obtenido":"[[\"ok\", \"ok\", \"ok\"], 3]","pregunta":"Se hizo más de un pedido. ¿Qué debería recibir quien llama cuando ya hay uno en marcha?"},
    {"test":1,"obtenido":"[1, 1]","pregunta":"La segunda vez no volvió a pedir. ¿En qué momento olvidas el pedido que ya terminó?"}
  ],
  "primer-fallo": [
    {"test":0,"obtenido":"2","pregunta":"Devolviste un caso que está bien. ¿Qué tiene que pasar para que un caso cuente como fallo?"},
    {"test":1,"obtenido":"9","pregunta":"Devolviste el resultado. ¿Qué parte del caso pide el enunciado?"}
  ],
  "mini-tests": [
    {"test":1,"obtenido":"{ pasaron: 1, fallaron: [\"mal\"] }","pregunta":"Falta una parte del texto. ¿Qué más pide el enunciado sobre cada fallo?"},
    {"test":0,"obtenido":"{ pasaron: 1, fallaron: [] }","pregunta":"Un test que no devuelve nada también pasa. ¿Qué es lo que indica un fallo?"}
  ],
  "crear-historial": [
    {"test":1,"obtenido":"[undefined, \"x\"]","pregunta":"Deshiciste sin tener nada guardado. ¿Qué da pop() con una pila vacía?"},
    {"test":3,"obtenido":"\"b\"","pregunta":"Pudiste rehacer algo después de escribir. ¿Ese futuro sigue existiendo?"}
  ],
  "amigos-de-amigos": [
    {"test":0,"obtenido":"[\"ana\", \"eva\"]","pregunta":"La propia persona aparece en la lista. ¿Quién está siempre entre los amigos de tus amigos?"},
    {"test":1,"obtenido":"[\"b\", \"c\", \"d\", \"e\"]","pregunta":"Sugieres a alguien que ya es su amistad. ¿Dónde lo descartas?"},
    {"test":1,"obtenido":"[\"e\", \"d\"]","pregunta":"Están todos, pero en otro orden. ¿Cómo pide el enunciado la lista?"}
  ],
  "camino-corto": [
    {"test":2,"obtenido":"[\"a\", \"c\", \"e\", \"d\"]","pregunta":"Llegaste, pero con más paradas. ¿Qué recorrido sacas de la lista: el primero que entró o el último?"},
    {"test":0,"obtenido":"3","pregunta":"Diste una cantidad. ¿Qué pide el enunciado que devuelvas?"}
  ],
  "negritas": [
    {"test":1,"obtenido":"\"<b>a** y **b</b>\"","pregunta":"Con dos negritas marcaste una sola, muy larga. ¿Hasta dónde llega tu patrón antes de detenerse?"},
    {"test":1,"obtenido":"\"<b>a</b> y **b**\"","pregunta":"Solo cambió la primera. ¿Qué le falta al patrón para seguir buscando?"}
  ],
  "plantilla": [
    {"test":3,"obtenido":"\"Hola, undefined\"","pregunta":"Quedó escrito undefined. ¿Qué pide el enunciado si el dato no está?"},
    {"test":2,"obtenido":"\"Quedan {n}\"","pregunta":"El 0 es un valor válido. ¿Qué hace || cuando lo de la izquierda vale 0?"}
  ],
  "clave-segura": [
    {"test":0,"obtenido":"false","pregunta":"La mayúscula puede estar en cualquier parte. ¿Tu patrón la acepta solo al principio?"},
    {"test":4,"obtenido":"true","pregunta":"Aceptaste una clave con un espacio. ¿Qué caracteres deja pasar el punto?"}
  ],
  "separar-miles": [
    {"test":1,"obtenido":"\".999\"","pregunta":"Mira el principio del resultado. ¿Qué lugar no debería llevar un punto?"},
    {"test":0,"obtenido":"\"1.2.3.4.567\"","pregunta":"Aparecen puntos de más. ¿Desde dónde hay que contar los grupos de tres?"}
  ],
  "contar-palabra": [
    {"test":3,"obtenido":"TypeError: Cannot read properties of null (reading 'length') (línea 4)","pregunta":"¿Qué devuelve match cuando no encuentra nada?"},
    {"test":0,"obtenido":"3","pregunta":"Contaste la palabra dentro de otra. ¿Qué puede haber justo antes y justo después?"}
  ],
  "node-contar-lineas": [
    {"test":0,"obtenido":"4","pregunta":"Contaste de más. ¿Qué elementos da split cuando hay dos saltos seguidos o uno al final?"},
    {"test":1,"obtenido":"5","pregunta":"Quitaste las vacías, pero quedó alguna que solo tiene espacios. ¿Tu condición la distingue?"}
  ],
  "node-registro": [
    {"test":1,"obtenido":"[1, \"\\\"hola\\\"\\n\"]","pregunta":"Se perdió lo que había. ¿Qué hace writeFile con el contenido anterior?"},
    {"test":0,"obtenido":"[1, \"{\\\"km\\\":3}\"]","pregunta":"Todo quedó en la misma línea. ¿Qué separa un registro del siguiente?"}
  ],
  "node-leer-o-crear": [
    {"test":2,"obtenido":"[\"ninguno\", \"{}\"]","pregunta":"Reemplazaste un archivo dañado. ¿Todos los errores significan que el archivo no existe?"},
    {"test":1,"obtenido":"[{ tema: \"claro\" }, \"{\\\"tema\\\":\\\"claro\\\"}\"]","pregunta":"El contenido es correcto, pero no su forma. ¿Qué pide el enunciado sobre la sangría?"}
  ],
  "node-por-extension": [
    {"test":1,"obtenido":"[\"tres.jpg\"]","pregunta":"Falta un archivo. ¿Tu comparación distingue mayúsculas de minúsculas?"},
    {"test":2,"obtenido":"[\"a.jpg\", \"viejas.jpg\"]","pregunta":"Hay un nombre de más. ¿Es un archivo?"}
  ],
  "node-hola": [
    {"test":1,"obtenido":"{ estado: 200, tipo: \"text/plain; charset=utf-8\", cuerpo: \"No encontrado\" }","pregunta":"El texto es correcto. ¿Con qué código sale una respuesta si no lo cambias?"}
  ],
  "node-version": [
    {"test":0,"obtenido":"false","pregunta":"Como texto, ¿qué va antes: \"10\" o \"2\"?"}
  ],
  "sql-economicos": [
    {"test":1,"obtenido":"nombre | precio\nArroz | 4\nZumo | 4\nAvena | 5\nPan integral | 5\nGalletas | 6\nTé verde | 8\nChocolate | 9\nJugo | 10","pregunta":"Entró un producto de más. ¿El enunciado incluye los que cuestan justo 10?"},
    {"test":1,"obtenido":"nombre | precio\nArroz | 4\nZumo | 4\nPan integral | 5\nAvena | 5\nGalletas | 6\nTé verde | 8\nChocolate | 9","pregunta":"Las filas están, pero hay empates en otro orden. ¿Qué decide cuál va primero si cuestan lo mismo?"}
  ],
  "sql-valor-stock": [
    {"test":0,"obtenido":"nombre | valor\nAceite | 20\nMiel | 15\nCafé | 12","pregunta":"Mostraste cuánto cuesta uno. ¿Cuántas unidades hay de cada producto?"},
    {"test":0,"obtenido":"nombre | valor\nTé verde | 0\nPan integral | 125\nAceite | 160","pregunta":"Salieron los de menos valor. ¿En qué sentido ordena la base si no le dices nada?"}
  ],
  "sql-reponer": [
    {"test":0,"obtenido":"nombre | stock\nCafé | 40\nTé verde | 0\nMiel | 12\nArroz | 100\nAceite | 8\nChocolate | 30","pregunta":"Hay demasiadas filas. ¿Alcanza con cumplir una condición o hacen falta las dos?"}
  ],
  "sql-por-vencer": [
    {"test":1,"obtenido":"codigo | producto | vence\nP200 | Cera | 2027-02-01\nP106 | Desengrasante | 2027-02-10\nP203 | Cera | 2027-02-15\nP103 | Shampoo | 2027-03-01\nP101 | Detergente | 2027-03-15\nP201 | Cera | 2027-03-31","pregunta":"Apareció un pallet que todavía no tiene lugar. ¿Qué pide el enunciado sobre la ubicación?"}
  ],
  "sql-oferta": [
    {"test":1,"obtenido":"nombre | categoria | precio\nArroz | despensa | 4\nChocolate | despensa | 9","pregunta":"Salió un producto agotado. ¿Con cuál de las dos opciones se comprueba el stock?"}
  ],
  "sql-clientes-fieles": [
    {"test":1,"obtenido":"cliente_id | pedidos\n1 | 3\n2 | 2\n3 | 2\n4 | 2\n5 | 2","pregunta":"Contaste de más. ¿Qué pedidos dice el enunciado que no cuentan?"}
  ],
  "sql-ventas-mes": [
    {"test":0,"obtenido":"mes | pedidos | clientes\n2027-01 | 3 | 3\n2027-02 | 3 | 3","pregunta":"Un cliente con dos pedidos contó dos veces. ¿Cómo se cuentan valores distintos?"}
  ],
  "sql-saldo": [
    {"test":0,"obtenido":"pallet | saldo\nP100 | 60\nP102 | 60\nP103 | 60\nP105 | 48","pregunta":"Las salidas están sumando. ¿Qué columna dice si unas cajas entran o salen?"}
  ],
  "sql-nunca-vendidos": [
    {"test":0,"obtenido":"nombre","pregunta":"No salió ninguno. ¿Qué productos conserva la unión que elegiste?"}
  ],
  "sql-lugar-libre": [
    {"test":0,"obtenido":"codigo | libres\nB-02 | 2\nA-02 | 1\nB-01 | 1\nC-01 | 0","pregunta":"A una ubicación vacía le descontaste un pallet. ¿Qué cuenta el asterisco cuando no hay coincidencia?"}
  ],
  "sql-total-cliente": [
    {"test":0,"obtenido":"nombre | total\nAna Torres | 119\nPedro Sosa | 48\nMarta Ríos | 20\nLuis Vega | 12\nJulia Paz | 10\nRaúl Mena | 0","pregunta":"Alguien suma de más. ¿Qué pedidos no tienen que entrar en el total?"},
    {"test":0,"obtenido":"nombre | total\nAna Torres | 119\nPedro Sosa | 48\nLuis Vega | 12\nJulia Paz | 10\nMarta Ríos | NULL\nRaúl Mena | NULL","pregunta":"Quien no compró aparece sin total. ¿Cuánto da la suma de ninguna fila?"},
    {"test":0,"obtenido":"nombre | total\nAna Torres | 119\nPedro Sosa | 48\nLuis Vega | 12\nJulia Paz | 10","pregunta":"Desaparecieron los que no compraron. ¿Una fila sin pedido cumple esa condición sobre el estado?"}
  ],
  "sql-aumento": [
    {"test":0,"obtenido":"nombre | precio\nCafé | 12\nTé verde | 8\nPan integral | 5\nMiel | 16.5\nArroz | 4.4\nGalletas | 6\nAceite | 22\nChocolate | 9.9","pregunta":"Subieron precios que no correspondían. ¿Tu condición tiene las dos partes?"}
  ],
  "sql-salida": [
    {"test":0,"obtenido":"codigo | cajas | tipo | movidas | fecha\nP102 | 60 | NULL | NULL | NULL\nP103 | 36 | NULL | NULL | NULL","pregunta":"Los datos quedaron como al principio. ¿Qué pasa con una transacción que nadie confirma?"}
  ],
  "sql-sobre-promedio": [
    {"test":0,"obtenido":"nombre | categoria | precio\nChocolate | despensa | 9\nTé verde | bebidas | 8\nGalletas | panadería | 6\nPan integral | panadería | 5\nArroz | despensa | 4","pregunta":"Salen los que están por debajo. ¿Hacia qué lado tiene que mirar la comparación?"},
    {"test":0,"obtenido":"nombre | categoria | precio\nCafé | bebidas | 12\nMiel | despensa | 15\nAceite | despensa | 20","pregunta":"Son los productos correctos. ¿Cuál pide el enunciado que vaya primero?"}
  ],
  "sql-vacias": [
    {"test":0,"obtenido":"codigo | pasillo","pregunta":"No sale ninguna fila. ¿Qué valor especial hay entre las ubicaciones de los pallets?"}
  ],
  "sql-mas-caro": [
    {"test":1,"obtenido":"categoria | nombre | precio\nbebidas | Café | 12\ndespensa | Aceite | 20\nhogar | Vela | 3\npanadería | Galletas | 6","pregunta":"Falta uno de los que empatan. ¿Tu función puede dar el mismo puesto a dos filas?"}
  ],
  "sql-proveedores": [
    {"test":2,"obtenido":"nombre | ciudad\nAndes | Lima\nAndes | Quito","pregunta":"Entró dos veces el mismo proveedor. ¿Qué regla lo impide?"},
    {"test":1,"obtenido":"Falta un valor: proveedores.activo no puede quedar vacío (NOT NULL constraint failed: proveedores.activo).","pregunta":"Al agregar uno sin decir si está activo, la base lo rechaza. ¿De dónde podría salir ese valor?"}
  ],
  "sql-compras": [
    {"test":2,"obtenido":"compra_id | producto_id | cantidad\n1 | 1 | 10\n1 | 2 | 0\n1 | 4 | -2\n2 | 1 | 7","pregunta":"Se guardaron cantidades de 0 o menos. ¿Qué regla las rechaza?"}
  ],
  "arreglar-paginas": [
    {"test":0,"obtenido":"{ items: [\"a\", \"b\"], paginas: 2 }","pregunta":"Los elementos están bien, pero falta una página. ¿Qué pasa con los que sobran en la división?"},
    {"test":0,"obtenido":"{ items: [\"c\", \"d\"], paginas: 3 }","pregunta":"Estás mostrando la página siguiente. ¿Dónde empieza la número 1?"}
  ],
  "arreglar-total": [
    {"test":0,"obtenido":"22.5","pregunta":"Con un descuento de 0 igual descuentas. ¿Qué valores cuentan como «falta»?"},
    {"test":0,"obtenido":"205","pregunta":"Los números se pegan en lugar de sumarse. ¿De qué tipo es total al empezar?"}
  ],
  "arreglar-ranking": [
    {"test":0,"obtenido":"[\"Ana\", \"Leo\"]","pregunta":"El de menos puntos quedó primero. ¿Qué signo tiene que dar la comparación?"},
    {"test":2,"obtenido":"[\"Leo\", \"Zoe\", \"Bea\"]","pregunta":"Los puntos están bien ordenados. ¿Qué pasa cuando dos empatan?"}
  ],
  "arreglar-agenda": [
    {"test":1,"obtenido":"true","pregunta":"Una empieza justo cuando termina la otra. ¿Se superponen?"},
    {"test":2,"obtenido":"true","pregunta":"Una termina justo cuando empieza la otra. ¿Se superponen?"}
  ],
  "arreglar-guardado": [
    {"test":0,"obtenido":"[{ guardadas: 3, fallidas: [] }, []]","pregunta":"Las cuentas como guardadas antes de saber si se guardaron. ¿Qué devuelve guardar?"}
  ],
  "arreglar-cache": [
    {"test":3,"obtenido":"[\"number\", \"number\"]","pregunta":"Dos llamadas distintas dan el mismo resultado. ¿Qué clave produce cada una?"},
    {"test":1,"obtenido":"3","pregunta":"Vuelve a calcular lo que ya sabía. ¿Qué pasa si el resultado guardado es 0?"}
  ],
  "mejorar-acceso": [
    {"test":2,"obtenido":"\"tiene deuda\"","pregunta":"El administrador también tiene que pagar. ¿Qué parte de la regla original se perdió?"},
    {"test":3,"obtenido":"\"es menor\"","pregunta":"¿Qué responde el código original a quien tiene justo 18?"}
  ],
  "js-consulta-segura": [
    {"test":3,"obtenido":"{ sql: \"SELECT * FROM productos\", datos: [] }","pregunta":"Un precio máximo de 0 también es un filtro. ¿Qué pregunta hace tu condición?"},
    {"test":2,"obtenido":"{ sql: \"SELECT * FROM productos WHERE nombre LIKE ?\", datos: [\"pan\"] }","pregunta":"Así solo encuentra nombres idénticos. ¿Qué significa % en LIKE?"}
  ],
  "js-agrupar-filas": [
    {"test":3,"obtenido":"[{ id: 4, cliente: \"Eva\", productos: [null], total: 0 }]","pregunta":"El pedido sin productos muestra uno que no existe. ¿Qué trae el LEFT JOIN en esa fila?"},
    {"test":0,"obtenido":"[{ id: 1, cliente: \"Ana\", productos: [\"Café\", \"Pan\"], total: 17 }]","pregunta":"El total no tiene en cuenta algo que está en cada fila. ¿Qué es?"}
  ],
  "ja-presentar": [
    {"test":0,"obtenido":"Soy Ana\nEl año que viene cumplo 301","pregunta":"A los 30 años dice que cumple 301. ¿Qué hace + cuando a la izquierda ya hay un texto?"}
  ],
  "ja-cuenta-atras": [
    {"test":0,"obtenido":"3\n2\n1\n0\n¡Despegue!","pregunta":"Sale un 0 que nadie pidió. ¿En qué número tiene que parar el bucle?"}
  ],
  "ja-promedio": [
    {"test":1,"obtenido":"7.0","pregunta":"El promedio pierde los decimales. ¿De qué tipo son los dos lados de la división?"}
  ],
  "ja-duracion": [
    {"test":0,"obtenido":"1h 62m 5s","pregunta":"3725 segundos no son 62 minutos además de una hora. ¿Qué parte ya contaste en las horas?"}
  ],
  "ja-total-grande": [
    {"test":1,"obtenido":"1410065408","pregunta":"El total grande sigue mal. ¿La conversión llega antes o después de multiplicar?"}
  ],
  "ja-dias-mes": [
    {"test":0,"obtenido":"28\n28","pregunta":"¿Para qué recibe el método el segundo dato?"}
  ],
  "ja-primo": [
    {"test":0,"obtenido":"0 1 2 3 5 7 11 13 17 19 ","pregunta":"¿Qué responde tu método con el 0, el 1 y los negativos?"},
    {"test":0,"obtenido":"2 3 4 5 7 9 11 13 17 19 ","pregunta":"Dice que 25 es primo. ¿Llegas a probar el 5?"}
  ],
  "ja-mayor": [
    {"test":1,"obtenido":"0","pregunta":"Con todos negativos devuelve un número que nadie pasó. ¿Con qué valor empiezas a comparar?"}
  ],
  "ja-precio-final": [
    {"test":1,"obtenido":"160.0","pregunta":"Con descuento desaparece el impuesto. ¿Quién sabe sumarlo?"}
  ],
  "ja-invertir": [
    {"test":0,"obtenido":"[3, 2, 3]","pregunta":"El array de quien te llamó también cambió. ¿Cuántos arrays hay en tu código?"}
  ],
  "ja-sin-repetidos": [
    {"test":0,"obtenido":"[3, 1, 3, 2, 1]","pregunta":"Siguen saliendo repetidos. ¿Qué tendrías que preguntar antes de agregar?"}
  ],
  "ja-segundo-mayor": [
    {"test":2,"obtenido":"9","pregunta":"Con el mayor repetido, el segundo sale igual al primero. ¿Un número igual al mayor cuenta como segundo?"},
    {"test":1,"obtenido":"3","pregunta":"Cuando aparece un número nuevo más grande, ¿qué pasa con el que iba primero?"}
  ],
  "ja-palindromo": [
    {"test":0,"obtenido":"false","pregunta":"Todo da false, aunque diga lo mismo. ¿Qué compara == entre dos textos?"}
  ],
  "ja-iniciales": [
    {"test":2,"obtenido":"java.lang.StringIndexOutOfBoundsException. Esa posición no existe en el texto.","pregunta":"Con espacios al principio se rompe. ¿Qué hay antes del primer nombre?"},
    {"test":0,"obtenido":"a.m.t.","pregunta":"Las iniciales salen en minúscula. ¿Qué te falta hacer con cada letra?"}
  ],
  "ja-ticket": [
    {"test":0,"obtenido":"Pan         2    4.50","pregunta":"En la última columna va el total de la línea. ¿Qué estás mostrando?"}
  ],
  "ja-termo": [
    {"test":1,"obtenido":"250 -150","pregunta":"Salió más café del que había. ¿Cuánto puede salir como máximo?"}
  ],
  "ja-cuenta": [
    {"test":3,"obtenido":"Monto inválido\n5","pregunta":"Retirar un monto negativo aumenta el saldo. ¿Qué revisa depositar que aquí falta?"},
    {"test":1,"obtenido":"java.lang.IllegalStateException: Saldo insuficiente","pregunta":"No deja retirar todo lo que hay. ¿Ese caso debería fallar?"}
  ],
  "ja-carrito": [
    {"test":3,"obtenido":"[]","pregunta":"Alguien vació el carrito desde afuera. ¿Qué le entregas a quien pide los productos?"},
    {"test":1,"obtenido":"java.lang.UnsupportedOperationException. Esa colección no se puede modificar: List.of y toList() dan listas fijas.","pregunta":"El carrito cambia cuando cambia la lista de otro. ¿Es una copia o la misma?"}
  ],
  "ja-historial": [
    {"test":1,"obtenido":"b 2","pregunta":"Se olvida la página que acabas de visitar. ¿Cuál es la más vieja?"}
  ],
  "ja-empleados": [
    {"test":0,"obtenido":"Ana 150.0","pregunta":"El vendedor perdió su sueldo base. ¿Qué calculaba el método original?"}
  ],
  "ja-figuras": [
    {"test":1,"obtenido":"15.0","pregunta":"Eso es el área de un rectángulo. ¿Qué parte ocupa el triángulo?"}
  ],
  "ja-envio-barato": [
    {"test":2,"obtenido":"B","pregunta":"En un empate gana el último. ¿Qué pide el enunciado?"}
  ],
  "ja-contar-palabras": [
    {"test":1,"obtenido":"{SOL=1, Sol=1, luna=1, sol=1}","pregunta":"«Sol» y «SOL» se cuentan por separado. ¿Qué dice el enunciado de las mayúsculas?"}
  ],
  "ja-ordenar-productos": [
    {"test":0,"obtenido":"java.lang.UnsupportedOperationException. Esa colección no se puede modificar: List.of y toList() dan listas fijas.","pregunta":"La lista de quien te llamó quedó en otro orden, o no se deja cambiar. ¿Sobre qué lista llamas a sort?"},
    {"test":0,"obtenido":"[Pan, Té, Miel]","pregunta":"Salen del más barato al más caro. ¿Cómo se da vuelta un Comparator?"}
  ],
  "ja-cola-turnos": [
    {"test":1,"obtenido":"Ana Eva","pregunta":"El urgente quedó al final. ¿Por qué punta tiene que entrar?"}
  ],
  "ja-cadena": [
    {"test":0,"obtenido":"10","pregunta":"El resultado no depende del número que recibe. ¿Con qué valor empieza la cadena?"}
  ],
  "ja-ventas-vendedor": [
    {"test":1,"obtenido":"{Ana=149}","pregunta":"Hay ventas de más en el total. ¿Cuáles no tenían que contar?"}
  ],
  "ja-mas-vendidos": [
    {"test":1,"obtenido":"[Pan x2, Sal x1]","pregunta":"Salen en orden alfabético. ¿Qué se compara primero?"}
  ],
  "ja-leer-edad": [
    {"test":3,"obtenido":"Fuera de rango: 200\nFuera de rango: 131","pregunta":"Aceptas una edad negativa. ¿Qué bordes tiene el rango?"}
  ],
  "ja-reintentar": [
    {"test":2,"obtenido":"java.lang.NullPointerException. Usaste algo que vale null: no apunta a ningún objeto.","pregunta":"Falta saber por qué falló. ¿Qué se puede agregar al crear una excepción?"}
  ],
  "ja-sumar-archivo": [
    {"test":1,"obtenido":"112","pregunta":"Estás sumando un comentario. ¿Cómo empiezan esas líneas?"}
  ],
  "ja-bitacora": [
    {"test":0,"obtenido":"[fin]","pregunta":"Solo queda la última línea. ¿Qué pasa con lo que ya tenía el archivo?"}
  ],
  "ja-stock-seguro": [
    {"test":0,"obtenido":"true true -1","pregunta":"El stock quedó negativo. ¿Qué hay que comprobar antes de descontar?"}
  ],
  "ja-rango": [
    {"test":2,"obtenido":"java.lang.IllegalArgumentException: Al revés","pregunta":"Un rango de un solo número debería valer. ¿Qué compara tu condición?"},
    {"test":0,"obtenido":"true false false false","pregunta":"¿El borde de la derecha está incluido?"}
  ],
  "ja-semaforo": [
    {"test":2,"obtenido":"ROJO","pregunta":"Después del rojo no avanza. ¿Qué color sigue?"}
  ],
  "ja-calculadora": [
    {"test":2,"obtenido":"(2 * (3 + 4)) = 9","pregunta":"2 × (3 + 4) no da 9. ¿Qué operación hace cada caso?"}
  ],
  "ja-termometro": [
    {"test":2,"obtenido":"nada","pregunta":"Una primera medición de 0 grados no avisa. ¿Qué valor significa «todavía no medí»?"}
  ],
  "ja-deshacer": [
    {"test":3,"obtenido":"acb","pregunta":"Después de escribir algo nuevo reaparece lo que habías deshecho. ¿Qué hay que olvidar al escribir?"}
  ],
  "sql-etiquetas": [
    {"test":0,"obtenido":"etiqueta\nCaf-1\nPan-3\nMie-4\nArr-5\nGal-6\nAce-7\nCho-8","pregunta":"La clave va en mayúsculas. ¿Qué función las cambia?"},
    {"test":0,"obtenido":"etiqueta\nCAF-1\nTé -2\nPAN-3\nMIE-4\nARR-5\nGAL-6\nACE-7\nCHO-8","pregunta":"Hay una etiqueta de un producto agotado. ¿Cuáles se imprimen?"}
  ],
  "sql-dias-para-vencer": [
    {"test":0,"obtenido":"codigo | producto | dias\nP101 | Detergente | 14\nP100 | Detergente | 121\nP105 | Shampoo | 203\nP104 | Cera | 279\nP102 | Cera | 315","pregunta":"Falta el que vence hoy. ¿Qué dice el enunciado sobre los 0 días?"}
  ],
  "sql-pais": [
    {"test":0,"obtenido":"nombre | pais\nAna Torres | Perú\nLuis Vega | Ecuador\nMarta Ríos | Perú\nPedro Sosa | Perú\nJulia Paz | Ecuador\nRaúl Mena | Perú","pregunta":"Los de Bogotá aparecen en Perú. ¿Qué cambio falta?"}
  ],
  "sql-agenda": [
    {"test":1,"obtenido":"codigo | motivo\nP050 | pocas cajas\nP050 | sin lugar\nP051 | pocas cajas\nP101 | pocas cajas\nP104 | pocas cajas\nP104 | sin lugar","pregunta":"Entró uno con 25 cajas justas. ¿«Menos de 25» lo incluye?"}
  ],
  "sql-mismo-lugar": [
    {"test":0,"obtenido":"uno | otro | ubicacion\nP100 | P101 | A-01\nP101 | P100 | A-01\nP102 | P103 | B-01\nP103 | P102 | B-01","pregunta":"Cada pareja sale dos veces. ¿Cómo eliges un solo orden?"}
  ],
  "sql-dejaron-de-comprar": [
    {"test":0,"obtenido":"nombre\nAna Torres\nJulia Paz\nLuis Vega\nMarta Ríos\nPedro Sosa","pregunta":"Salen también los que siguieron comprando. ¿Quieres sumar las dos listas o restarlas?"}
  ],
  "sql-vista-saldo": [
    {"test":0,"obtenido":"codigo | capacidad | usados | libres\nA-01 | 2 | 2 | 0\nA-02 | 2 | 1 | 1\nB-01 | 3 | 2 | 1\nB-02 | 3 | 1 | 2","pregunta":"Falta la ubicación vacía. ¿Qué filas pierde un JOIN?"},
    {"test":0,"obtenido":"codigo | capacidad | usados | libres\nA-01 | 2 | 2 | 0\nA-02 | 2 | 1 | 1\nB-01 | 3 | 2 | 1\nB-02 | 3 | 1 | 2\nC-01 | 1 | 1 | 1","pregunta":"La ubicación vacía dice que tiene un pallet. ¿Qué cuenta COUNT(*)?"}
  ],
  "ts-inventario": [
    {"test":0,"obtenido":"{ pan: 3, miel: 1 }","pregunta":"Si un producto aparece dos veces, se pierde lo anterior. ¿Qué había guardado?"}
  ],
  "ts-ordenar-por": [
    {"test":3,"obtenido":"1","pregunta":"El array original quedó ordenado también. ¿Qué hace sort con el array que recibe?"}
  ],
  "ts-a-lista": [
    {"test":1,"obtenido":"[[\"a\", \"b\"]]","pregunta":"Un array queda dentro de otro. ¿Qué pasa cuando ya recibes una lista?"}
  ],
  "ts-ruta-con-datos": [
    {"test":1,"obtenido":"\"/clientes/7/pedidos/:pedido\"","pregunta":"Solo se reemplaza el primer parámetro. ¿Qué le falta a la expresión regular?"}
  ],
  "rx-carpetas": [
    {"test":3,"obtenido":"true","pregunta":"Una carpeta vacía dibuja una lista vacía. ¿Qué diferencia hay entre no tener hijos y tener cero?"}
  ],
  "rx-estrellas": [
    {"test":0,"obtenido":"\"★★☆☆☆\"","pregunta":"Falta una estrella llena. ¿La que coincide con valor cuenta?"}
  ],
  "rx-dos-monedas": [
    {"test":0,"obtenido":"\"0.25\"","pregunta":"Un dólar no vale menos de un peso con esa tasa. ¿Qué cuenta corresponde a cada campo?"}
  ],
  "rx-lista-flexible": [
    {"test":1,"obtenido":"[null, true]","pregunta":"Con la lista vacía no se ve nada. ¿Qué texto te pasaron para ese caso?"}
  ],
  "rx-a-texto": [
    {"test":3,"obtenido":"\"<p></p>\"","pregunta":"Desapareció un 0. ¿Qué valores son falsos en JavaScript además de null y false?"},
    {"test":5,"obtenido":"\"<p><script> & más</p>\"","pregunta":"Un texto con < se convierte en una etiqueta de verdad. ¿Qué pasaría si lo escribiera un desconocido?"}
  ],
  "cambiar-dentro": [
    {"test":0,"obtenido":"{ pago: { cuotas: 3 } }","pregunta":"Se perdieron las demás propiedades. ¿Qué más tiene que tener la copia?"}
  ],
  "tubo-de-pasos": [
    {"test":0,"obtenido":"22.5","pregunta":"El orden de los pasos está al revés. ¿Cuál tiene que correr después del primero?"}
  ],
  "tienda-de-estado": [
    {"test":3,"obtenido":"1","pregunta":"Avisas aunque nada haya cambiado. ¿Cómo sabes si el estado es otro?"}
  ],
  "html-anidar": [
    {"test":0,"obtenido":"2","pregunta":"Te quedaron dos listas separadas. ¿Dónde tendrías que cerrar el li de Frutas para que Pera y Uva queden dentro?"},
    {"test":1,"obtenido":"[\"Frutas\", \"Pera\", \"Uva\", \"Verduras\"]","pregunta":"Pera y Uva están al mismo nivel que Frutas. ¿Qué etiqueta hace falta alrededor de las dos, y dentro de qué li va?"},
    {"test":1,"obtenido":"[\"Frutas\", \"Verduras\", \"(vacío)\"]","pregunta":"Sobra un elemento vacío al final. ¿Qué diferencia hay entre <li> y </li>?"}
  ]
};
