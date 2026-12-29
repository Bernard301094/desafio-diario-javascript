"use strict";
/* Ejercicios de Java. El código puede ser un programa entero o solo sus métodos y clases:
   java.js agrega lo que falta. tests: { text, run, expected }, donde run son las
   instrucciones que usan tu código y expected es lo que tienen que imprimir. try es lo
   que aparece escrito en «Probar con». Lo esperado sale de ejecutar la solución con el
   JDK de verdad: npm run java:real lo vuelve a comprobar. */

EXERCISES.push(...[
  {
    id: "ja-presentar", title: "Presentarse", topic: "Primeros pasos", difficulty: "Fácil", lang: "java",
    description: "Escribe `presentar`, que imprime dos líneas: `Soy Ana` y `El año que viene cumplo 31`, con el nombre y la edad que reciba.",
    starter: "static void presentar(String nombre, int edad) {\n  // Tu código aquí\n}",
    hints: [
      "Hay que imprimir dos veces: una línea cada `println`.",
      "Un texto y un número se unen con `+`.",
      "Cuidado al unir: `\"cumplo \" + edad + 1` pega el 1 al final. La suma va entre paréntesis."
    ],
    explanation: "Java une de izquierda a derecha: en cuanto hay un texto, todo lo que sigue se convierte en texto. Los paréntesis hacen que la suma ocurra antes.",
    solution: "static void presentar(String nombre, int edad) {\n  System.out.println(\"Soy \" + nombre);\n  System.out.println(\"El año que viene cumplo \" + (edad + 1));\n}",
    try: "presentar(\"Ana\", 30);",
    tests: [
      { text: "Ana, de 30", run: "presentar(\"Ana\", 30);", expected: "Soy Ana\nEl año que viene cumplo 31" },
      { text: "Alguien de 9 años", run: "presentar(\"Luis\", 9);", expected: "Soy Luis\nEl año que viene cumplo 10" },
      { text: "Con dos personas", run: "presentar(\"Eva\", 99);\npresentar(\"Teo\", 0);", expected: "Soy Eva\nEl año que viene cumplo 100\nSoy Teo\nEl año que viene cumplo 1" }
    ]
  },
  {
    id: "ja-cuenta-atras", title: "Cuenta atrás", topic: "Primeros pasos", difficulty: "Fácil", lang: "java",
    description: "Escribe `cuentaAtras`: imprime cada número desde `n` hasta 1, uno por línea, y al final `¡Despegue!`. Con 0 imprime solo el final.",
    starter: "static void cuentaAtras(int n) {\n  // Tu código aquí\n}",
    hints: [
      "Un `while` repite mientras la condición sea cierta.",
      "En cada vuelta imprimes `n` y después le restas 1.",
      "`¡Despegue!` va después del bucle, no dentro."
    ],
    explanation: "while pregunta antes de cada vuelta: con 0 no entra nunca, y sale solo el final. Cambiar n dentro del método no afecta a quien lo llamó, porque recibió una copia del número.",
    solution: "static void cuentaAtras(int n) {\n  while (n > 0) {\n    System.out.println(n);\n    n = n - 1;\n  }\n  System.out.println(\"¡Despegue!\");\n}",
    try: "cuentaAtras(3);",
    tests: [
      { text: "Desde 3", run: "cuentaAtras(3);", expected: "3\n2\n1\n¡Despegue!" },
      { text: "Desde 1", run: "cuentaAtras(1);", expected: "1\n¡Despegue!" },
      { text: "Desde 0", run: "cuentaAtras(0);", expected: "¡Despegue!" }
    ]
  },
  {
    id: "ja-promedio", title: "Promedio con decimales", topic: "Tipos y números", difficulty: "Fácil", lang: "java",
    description: "Escribe `promedio`, que devuelve el promedio de tres notas enteras, con sus decimales.",
    starter: "static double promedio(int a, int b, int c) {\n  return 0;\n}",
    hints: [
      "Se suman las tres y se divide entre 3.",
      "Entre dos `int`, la división pierde los decimales.",
      "Divide entre `3.0`: con un `double`, el resultado también lo es."
    ],
    explanation: "Devolver double no alcanza: la división ocurre antes, y entre dos int pierde los decimales. Con 3.0, uno de los lados ya es double y la cuenta se hace con decimales desde el principio.",
    solution: "static double promedio(int a, int b, int c) {\n  return (a + b + c) / 3.0;\n}",
    try: "System.out.println(promedio(7, 8, 8));",
    tests: [
      { text: "Un promedio exacto", run: "System.out.println(promedio(6, 7, 8));", expected: "7.0" },
      { text: "Con decimales", run: "System.out.println(promedio(7, 7, 8));", expected: "7.333333333333333" },
      { text: "Menor que 1", run: "System.out.println(promedio(1, 1, 0));", expected: "0.6666666666666666" }
    ]
  },
  {
    id: "ja-duracion", title: "Segundos en palabras", topic: "Tipos y números", difficulty: "Fácil", lang: "java",
    description: "Escribe `duracion`: convierte segundos en un texto como `1h 2m 5s`. Muestra siempre las tres partes.",
    starter: "static String duracion(int segundos) {\n  return \"\";\n}",
    hints: [
      "Una hora son 3600 segundos.",
      "La división entera dice cuántas horas completas hay; `%` dice cuánto sobra.",
      "Los minutos salen de lo que sobra de las horas: `segundos % 3600 / 60`."
    ],
    explanation: "Aquí la división que corta es justo lo que hace falta: `/` y `%` trabajan juntos para repartir una cantidad.",
    solution: "static String duracion(int segundos) {\n  int horas = segundos / 3600;\n  int minutos = segundos % 3600 / 60;\n  return horas + \"h \" + minutos + \"m \" + segundos % 60 + \"s\";\n}",
    try: "System.out.println(duracion(3725));",
    tests: [
      { text: "3725 segundos", run: "System.out.println(duracion(3725));", expected: "1h 2m 5s" },
      { text: "Menos de un minuto", run: "System.out.println(duracion(59));", expected: "0h 0m 59s" },
      { text: "Justo una hora", run: "System.out.println(duracion(3600));", expected: "1h 0m 0s" },
      { text: "Varias horas", run: "System.out.println(duracion(86399));", expected: "23h 59m 59s" }
    ]
  },
  {
    id: "ja-total-grande", title: "Un total que no cabe", topic: "Tipos y números", difficulty: "Media", lang: "java",
    description: "Escribe `total`: multiplica un precio en centavos por una cantidad. El resultado puede pasar el límite de un `int`, así que devuelve un `long` correcto.",
    starter: "static long total(int precio, int cantidad) {\n  return precio * cantidad;\n}",
    hints: [
      "Prueba con 2 000 000 y 5 000: el resultado sale negativo.",
      "La multiplicación se hace como `int`, y solo después se convierte en `long`.",
      "Convierte uno de los dos antes de multiplicar: `(long) precio`."
    ],
    explanation: "El tipo de una cuenta lo deciden sus números, no dónde se guarda. Con un `long` de un lado, toda la multiplicación se hace como `long`.",
    solution: "static long total(int precio, int cantidad) {\n  return (long) precio * cantidad;\n}",
    try: "System.out.println(total(2000000, 5000));",
    tests: [
      { text: "Un total pequeño", run: "System.out.println(total(250, 4));", expected: "1000" },
      { text: "Pasa el límite de un int", run: "System.out.println(total(2000000, 5000));", expected: "10000000000" },
      { text: "Lo más grande posible", run: "System.out.println(total(Integer.MAX_VALUE, Integer.MAX_VALUE));", expected: "4611686014132420609" },
      { text: "Con una devolución", run: "System.out.println(total(-2000000, 5000));", expected: "-10000000000" }
    ]
  },
  {
    id: "ja-dias-mes", title: "Los días de un mes", topic: "Condiciones y bucles", difficulty: "Fácil", lang: "java",
    description: "Escribe `dias`: recibe un mes del 1 al 12 y si el año es bisiesto, y devuelve cuántos días tiene. Usa un `switch` con flechas. Si el mes no existe, devuelve 0.",
    starter: "static int dias(int mes, boolean bisiesto) {\n  return 0;\n}",
    hints: [
      "`return switch (mes) { … };` devuelve lo que dé el caso.",
      "Un caso acepta varios valores: `case 4, 6, 9, 11 -> 30;`",
      "Febrero decide con el otro dato: `bisiesto ? 29 : 28`. Lo que no existe va en `default`."
    ],
    explanation: "Como el `switch` da un valor, Java revisa que siempre haya uno: sin `default` no compila.",
    solution: "static int dias(int mes, boolean bisiesto) {\n  return switch (mes) {\n    case 2 -> bisiesto ? 29 : 28;\n    case 4, 6, 9, 11 -> 30;\n    case 1, 3, 5, 7, 8, 10, 12 -> 31;\n    default -> 0;\n  };\n}",
    try: "System.out.println(dias(2, true));",
    tests: [
      { text: "Febrero", run: "System.out.println(dias(2, false));\nSystem.out.println(dias(2, true));", expected: "28\n29" },
      { text: "Todos los meses", run: "int suma = 0;\nfor (int m = 1; m <= 12; m++) suma += dias(m, false);\nSystem.out.println(suma);", expected: "365" },
      { text: "Los de 30 y los de 31", run: "for (int m = 3; m <= 12; m++) System.out.print(dias(m, true) + \" \");\nSystem.out.println();", expected: "31 30 31 30 31 31 30 31 30 31 " },
      { text: "Un mes que no existe", run: "System.out.println(dias(13, false));\nSystem.out.println(dias(0, true));", expected: "0\n0" }
    ]
  },
  {
    id: "ja-primo", title: "¿Es primo?", topic: "Condiciones y bucles", difficulty: "Media", lang: "java",
    description: "Escribe `esPrimo`: dice si un número se divide solo entre 1 y él mismo. El 0, el 1 y los negativos no son primos.",
    starter: "static boolean esPrimo(int n) {\n  return false;\n}",
    hints: [
      "Prueba a dividirlo entre 2, 3, 4… Si alguna división es exacta, no es primo.",
      "Exacta quiere decir que `n % i == 0`.",
      "No hace falta llegar a `n`: alcanza con mientras `i * i <= n`."
    ],
    explanation: "Si un número tiene un divisor mayor que su raíz, también tiene uno menor. Por eso se puede parar antes, y con números grandes se nota mucho.",
    solution: "static boolean esPrimo(int n) {\n  if (n < 2) return false;\n  for (int i = 2; i * i <= n; i++) {\n    if (n % i == 0) return false;\n  }\n  return true;\n}",
    try: "System.out.println(esPrimo(97));",
    tests: [
      { text: "Los primeros", run: "for (int i = 0; i < 20; i++) if (esPrimo(i)) System.out.print(i + \" \");\nSystem.out.println();", expected: "2 3 5 7 11 13 17 19 " },
      { text: "Cuadrados", run: "System.out.println(esPrimo(25));\nSystem.out.println(esPrimo(49));", expected: "false\nfalse" },
      { text: "Uno grande", run: "System.out.println(esPrimo(999983));", expected: "true" },
      { text: "Negativos", run: "System.out.println(esPrimo(-7));", expected: "false" }
    ]
  },
  {
    id: "ja-mayor", title: "El mayor de cualquier cantidad", topic: "Métodos", difficulty: "Fácil", lang: "java",
    description: "Escribe `mayor`: acepta uno o más números y devuelve el más grande. El primero va aparte para que no se pueda llamar sin ninguno.",
    starter: "static int mayor(int primero, int... otros) {\n  return 0;\n}",
    hints: [
      "`otros` es un array: se recorre con un `for` corto.",
      "Empieza con una variable que vale `primero`.",
      "Si empiezas en 0, falla cuando todos son negativos."
    ],
    explanation: "Pedir el primero aparte es un truco útil: el compilador garantiza que hay al menos uno, y no tienes que decidir qué devolver con cero números.",
    solution: "static int mayor(int primero, int... otros) {\n  int max = primero;\n  for (int n : otros) {\n    if (n > max) max = n;\n  }\n  return max;\n}",
    try: "System.out.println(mayor(3, 9, 4));",
    tests: [
      { text: "Tres números", run: "System.out.println(mayor(3, 9, 4));", expected: "9" },
      { text: "Uno solo", run: "System.out.println(mayor(5));", expected: "5" },
      { text: "Todos negativos", run: "System.out.println(mayor(-8, -3, -20));", expected: "-3" },
      { text: "El primero es el mayor", run: "System.out.println(mayor(10, 2));", expected: "10" }
    ]
  },
  {
    id: "ja-precio-final", title: "Dos formas de cobrar", topic: "Métodos", difficulty: "Media", lang: "java",
    description: "Escribe dos métodos `precioFinal`. Con un precio, le suma un 25 % de impuesto. Con un precio y un descuento en porcentaje, primero descuenta y después suma el impuesto. El segundo tiene que usar al primero.",
    starter: "static double precioFinal(double precio) {\n  return 0;\n}\n// Agrega aquí la otra versión\n",
    hints: [
      "El primero devuelve `precio * 1.25`.",
      "El segundo se llama igual y recibe además `int descuento`.",
      "Un 10 % menos es `precio * (100 - descuento) / 100`. Eso se lo pasas al primero."
    ],
    explanation: "Que una versión llame a la otra deja la regla del impuesto en un solo lugar: si cambia, se cambia una vez.",
    solution: "static double precioFinal(double precio) {\n  return precio * 1.25;\n}\n\nstatic double precioFinal(double precio, int descuento) {\n  return precioFinal(precio * (100 - descuento) / 100);\n}",
    try: "System.out.println(precioFinal(100));\nSystem.out.println(precioFinal(100, 50));",
    tests: [
      { text: "Sin descuento", run: "System.out.println(precioFinal(100));", expected: "125.0" },
      { text: "Con 20 % de descuento", run: "System.out.println(precioFinal(200, 20));", expected: "200.0" },
      { text: "Descuento 0", run: "System.out.println(precioFinal(8, 0));", expected: "10.0" },
      { text: "Gratis", run: "System.out.println(precioFinal(50, 100));", expected: "0.0" }
    ]
  },
  {
    id: "ja-invertir", title: "Al revés", topic: "Arrays y listas", difficulty: "Fácil", lang: "java",
    description: "Escribe `invertido`: devuelve un array nuevo con los mismos números en orden contrario. El que recibe no tiene que cambiar.",
    starter: "static int[] invertido(int[] datos) {\n  return datos;\n}",
    hints: [
      "Crea uno del mismo tamaño: `new int[datos.length]`.",
      "La última posición es `datos.length - 1`.",
      "En la posición `i` va `datos[datos.length - 1 - i]`."
    ],
    explanation: "Como los arrays se comparten, cambiar el que recibes sería cambiar el de quien te llamó. Devolver uno nuevo evita esa sorpresa.",
    solution: "static int[] invertido(int[] datos) {\n  int[] nuevo = new int[datos.length];\n  for (int i = 0; i < datos.length; i++) {\n    nuevo[i] = datos[datos.length - 1 - i];\n  }\n  return nuevo;\n}",
    try: "System.out.println(Arrays.toString(invertido(new int[]{1, 2, 3})));",
    tests: [
      { text: "Tres números", run: "System.out.println(Arrays.toString(invertido(new int[]{1, 2, 3})));", expected: "[3, 2, 1]" },
      { text: "Una cantidad par", run: "System.out.println(Arrays.toString(invertido(new int[]{4, 5, 6, 7})));", expected: "[7, 6, 5, 4]" },
      { text: "Vacío", run: "System.out.println(Arrays.toString(invertido(new int[0])));", expected: "[]" },
      { text: "El original no cambia", run: "int[] d = {1, 2};\ninvertido(d);\nSystem.out.println(Arrays.toString(d));", expected: "[1, 2]" }
    ]
  },
  {
    id: "ja-sin-repetidos", title: "Sin repetidos", topic: "Arrays y listas", difficulty: "Media", lang: "java",
    description: "Escribe `sinRepetidos`: devuelve una lista nueva con cada número una sola vez, en el orden en que aparecieron.",
    starter: "static List<Integer> sinRepetidos(List<Integer> datos) {\n  return datos;\n}",
    hints: [
      "Empieza con un `ArrayList` vacío.",
      "Agrega cada número solo si la nueva lista todavía no lo tiene.",
      "`lista.contains(n)` dice si ya está."
    ],
    explanation: "`contains` mira uno por uno: con miles de datos se vuelve lento. Para eso está `new ArrayList<>(new LinkedHashSet<>(datos))`, que vas a entender en el tema de colecciones.",
    solution: "static List<Integer> sinRepetidos(List<Integer> datos) {\n  List<Integer> nueva = new ArrayList<>();\n  for (Integer n : datos) {\n    if (!nueva.contains(n)) nueva.add(n);\n  }\n  return nueva;\n}",
    try: "System.out.println(sinRepetidos(List.of(3, 1, 3, 2, 1)));",
    tests: [
      { text: "Con repetidos", run: "System.out.println(sinRepetidos(List.of(3, 1, 3, 2, 1)));", expected: "[3, 1, 2]" },
      { text: "Todos iguales", run: "System.out.println(sinRepetidos(List.of(7, 7, 7)));", expected: "[7]" },
      { text: "Vacía", run: "System.out.println(sinRepetidos(List.of()));", expected: "[]" },
      { text: "Números grandes", run: "System.out.println(sinRepetidos(List.of(1000, 1000, 2000)));", expected: "[1000, 2000]" }
    ]
  },
  {
    id: "ja-segundo-mayor", title: "El segundo más vendido", topic: "Arrays y listas", difficulty: "Media", lang: "java",
    description: "Escribe `segundo`: devuelve el segundo número más grande del array. Los repetidos cuentan una vez. Si no hay segundo, devuelve -1. Las ventas nunca son negativas.",
    starter: "static int segundo(int[] ventas) {\n  return -1;\n}",
    hints: [
      "Lleva dos variables: la mayor y la segunda, las dos en -1.",
      "Si aparece una más grande que la mayor, la mayor pasa a ser la segunda.",
      "Si no, pero está entre las dos, reemplaza a la segunda. Un número igual a la mayor no cuenta."
    ],
    explanation: "Recorrer una vez con dos variables alcanza. Ordenar todo también funciona, pero hace más trabajo del necesario y cambia el array.",
    solution: "static int segundo(int[] ventas) {\n  int mayor = -1, segundo = -1;\n  for (int v : ventas) {\n    if (v > mayor) {\n      segundo = mayor;\n      mayor = v;\n    } else if (v < mayor && v > segundo) {\n      segundo = v;\n    }\n  }\n  return segundo;\n}",
    try: "System.out.println(segundo(new int[]{5, 9, 7}));",
    tests: [
      { text: "El segundo viene después", run: "System.out.println(segundo(new int[]{5, 9, 7}));", expected: "7" },
      { text: "El segundo viene antes", run: "System.out.println(segundo(new int[]{8, 3, 9}));", expected: "8" },
      { text: "El mayor repetido", run: "System.out.println(segundo(new int[]{9, 4, 9}));", expected: "4" },
      { text: "No hay segundo", run: "System.out.println(segundo(new int[]{6, 6}));\nSystem.out.println(segundo(new int[0]));", expected: "-1\n-1" }
    ]
  },
  {
    id: "ja-palindromo", title: "Se lee igual al revés", topic: "Textos", difficulty: "Fácil", lang: "java",
    description: "Escribe `esPalindromo`: dice si un texto se lee igual en los dos sentidos, sin contar espacios ni mayúsculas.",
    starter: "static boolean esPalindromo(String texto) {\n  return false;\n}",
    hints: [
      "Primero limpia: `toLowerCase()` y `replace(\" \", \"\")`.",
      "`new StringBuilder(limpio).reverse().toString()` lo da vuelta.",
      "Compara con `equals`, no con `==`."
    ],
    explanation: "Con `==` daría `false` siempre: el texto invertido es otro objeto, aunque diga lo mismo.",
    solution: "static boolean esPalindromo(String texto) {\n  String limpio = texto.toLowerCase().replace(\" \", \"\");\n  String reves = new StringBuilder(limpio).reverse().toString();\n  return limpio.equals(reves);\n}",
    try: "System.out.println(esPalindromo(\"Anita lava la tina\"));",
    tests: [
      { text: "Una frase", run: "System.out.println(esPalindromo(\"Anita lava la tina\"));", expected: "true" },
      { text: "Una palabra", run: "System.out.println(esPalindromo(\"Reconocer\"));", expected: "true" },
      { text: "Una que no", run: "System.out.println(esPalindromo(\"Java\"));", expected: "false" },
      { text: "Un texto vacío", run: "System.out.println(esPalindromo(\"\"));", expected: "true" }
    ]
  },
  {
    id: "ja-iniciales", title: "Iniciales", topic: "Textos", difficulty: "Fácil", lang: "java",
    description: "Escribe `iniciales`: de `ana maría torres` devuelve `A.M.T.`. Puede haber espacios de más.",
    starter: "static String iniciales(String nombre) {\n  return \"\";\n}",
    hints: [
      "`strip()` quita los espacios de los extremos.",
      "`split(\"\\\\s+\")` corta por uno o más espacios.",
      "De cada palabra toma `charAt(0)`, o `substring(0, 1).toUpperCase()`."
    ],
    explanation: "strip va primero porque, con un espacio al principio, split daría una palabra vacía, y pedirle su primera letra falla. StringBuilder va juntando las partes sin crear un texto nuevo en cada vuelta.",
    solution: "static String iniciales(String nombre) {\n  StringBuilder sb = new StringBuilder();\n  for (String parte : nombre.strip().split(\"\\\\s+\")) {\n    sb.append(parte.substring(0, 1).toUpperCase()).append(\".\");\n  }\n  return sb.toString();\n}",
    try: "System.out.println(iniciales(\"ana maría torres\"));",
    tests: [
      { text: "Tres nombres", run: "System.out.println(iniciales(\"ana maría torres\"));", expected: "A.M.T." },
      { text: "Uno solo", run: "System.out.println(iniciales(\"Luis\"));", expected: "L." },
      { text: "Con espacios de más", run: "System.out.println(iniciales(\"  eva   sol \"));", expected: "E.S." },
      { text: "Con acento", run: "System.out.println(iniciales(\"ángel ruiz\"));", expected: "Á.R." }
    ]
  },
  {
    id: "ja-ticket", title: "Una línea de ticket", topic: "Textos", difficulty: "Media", lang: "java",
    description: "Escribe `linea`: arma una línea con el producto a la izquierda en 10 lugares, la cantidad a la derecha en 3 y el total a la derecha en 8 con dos decimales. Por ejemplo: `Pan         2    9.00`.",
    starter: "static String linea(String producto, int cantidad, double precio) {\n  return \"\";\n}",
    hints: [
      "`\"…\".formatted(…)` completa el modelo.",
      "`%-10s` es un texto a la izquierda en 10 lugares, y `%3d` un entero a la derecha en 3.",
      "El total es `cantidad * precio`, con `%8.2f`."
    ],
    explanation: "Un formato con anchos fijos alinea las columnas aunque cambien los datos. Los decimales salen con punto o coma según el idioma del sistema; para elegirlo se usa `String.format(Locale.US, …)`.",
    solution: "static String linea(String producto, int cantidad, double precio) {\n  return \"%-10s%3d%8.2f\".formatted(producto, cantidad, cantidad * precio);\n}",
    try: "System.out.println(linea(\"Pan\", 2, 4.5));",
    tests: [
      { text: "Un producto", run: "System.out.println(linea(\"Pan\", 2, 4.5));", expected: "Pan         2    9.00" },
      { text: "Un nombre de 10 letras", run: "System.out.println(linea(\"Mermeladas\", 10, 12));", expected: "Mermeladas 10  120.00" },
      { text: "Se redondea", run: "System.out.println(linea(\"Té\", 1, 3.456));", expected: "Té          1    3.46" },
      { text: "Dos líneas alineadas", run: "System.out.println(linea(\"Sal\", 1, 1));\nSystem.out.println(linea(\"Harina\", 100, 2.25));", expected: "Sal         1    1.00\nHarina    100  225.00" }
    ]
  },
  {
    id: "ja-termo", title: "Un termo de café", topic: "Clases y objetos", difficulty: "Fácil", lang: "java",
    description: "Completa la clase `Termo`. Empieza lleno con los mililitros que recibe. `servir` descuenta lo pedido y devuelve cuánto salió: si no alcanza, lo que quedaba. `queda` dice cuánto hay.",
    starter: "class Termo {\n  int ml;\n\n  Termo(int ml) {\n    // Tu código aquí\n  }\n\n  int servir(int cuanto) {\n    return 0;\n  }\n\n  int queda() {\n    return 0;\n  }\n}",
    hints: [
      "En el constructor, el campo es `this.ml` y lo que llega es `ml`.",
      "Lo que sale es el menor entre lo pedido y lo que hay: `Math.min(cuanto, ml)`.",
      "Guarda ese número, descuéntalo de `ml` y devuélvelo."
    ],
    explanation: "Sin `this`, `ml = ml` asigna el parámetro a sí mismo y el campo queda en 0. Es un error silencioso que todos cometen una vez.",
    solution: "class Termo {\n  int ml;\n\n  Termo(int ml) {\n    this.ml = ml;\n  }\n\n  int servir(int cuanto) {\n    int sale = Math.min(cuanto, ml);\n    ml -= sale;\n    return sale;\n  }\n\n  int queda() {\n    return ml;\n  }\n}",
    try: "Termo t = new Termo(500);\nSystem.out.println(t.servir(200));\nSystem.out.println(t.queda());",
    tests: [
      { text: "Servir una vez", run: "Termo t = new Termo(500);\nSystem.out.println(t.servir(200) + \" \" + t.queda());", expected: "200 300" },
      { text: "No alcanza", run: "Termo t = new Termo(100);\nSystem.out.println(t.servir(250) + \" \" + t.queda());", expected: "100 0" },
      { text: "Vacío", run: "Termo t = new Termo(50);\nt.servir(50);\nSystem.out.println(t.servir(10) + \" \" + t.queda());", expected: "0 0" },
      { text: "Dos termos no se mezclan", run: "Termo a = new Termo(300), b = new Termo(300);\na.servir(100);\nSystem.out.println(a.queda() + \" \" + b.queda());", expected: "200 300" }
    ]
  },
  {
    id: "ja-numerar", title: "Numerar pedidos", topic: "Clases y objetos", difficulty: "Media", lang: "java",
    description: "Cada `Pedido` nuevo recibe el número siguiente, empezando en 1. Al imprimirlo se ve `#1 Ana`. `Pedido.cuantos()` dice cuántos se crearon en total.",
    starter: "class Pedido {\n  // Tu código aquí\n\n  Pedido(String cliente) {\n  }\n\n  static int cuantos() {\n    return 0;\n  }\n}",
    hints: [
      "Hace falta un contador de la clase, no de cada objeto: `static int creados = 0;`",
      "En el constructor: súmale 1 y guarda ese valor en el campo del pedido.",
      "Para que se vea bien al imprimirlo, escribe `public String toString()`."
    ],
    explanation: "`creados` hay uno solo y lo comparten todos; `numero` y `cliente` son de cada pedido. Si `numero` también fuera `static`, todos tendrían el último número.",
    solution: "class Pedido {\n  private static int creados = 0;\n  private final int numero;\n  private final String cliente;\n\n  Pedido(String cliente) {\n    creados++;\n    this.numero = creados;\n    this.cliente = cliente;\n  }\n\n  static int cuantos() {\n    return creados;\n  }\n\n  @Override\n  public String toString() {\n    return \"#\" + numero + \" \" + cliente;\n  }\n}",
    try: "System.out.println(new Pedido(\"Ana\"));\nSystem.out.println(new Pedido(\"Luis\"));",
    tests: [
      { text: "Los dos primeros", run: "Pedido a = new Pedido(\"Ana\"), b = new Pedido(\"Luis\");\nSystem.out.println(a);\nSystem.out.println(b);", expected: "#1 Ana\n#2 Luis" },
      { text: "Cada uno conserva su número", run: "Pedido p = new Pedido(\"Eva\");\nString antes = p.toString();\nnew Pedido(\"Teo\");\nSystem.out.println(antes.equals(p.toString()));", expected: "true" },
      { text: "El total avanza de a uno", run: "int n = Pedido.cuantos();\nnew Pedido(\"x\");\nnew Pedido(\"y\");\nSystem.out.println(Pedido.cuantos() - n);", expected: "2" }
    ]
  },
  {
    id: "ja-cuenta", title: "Una cuenta que se cuida", topic: "Encapsular", difficulty: "Media", lang: "java",
    description: "Completa `Cuenta`, que empieza en 0. `depositar` y `retirar` lanzan `IllegalArgumentException` con el mensaje `Monto inválido` si el monto es 0 o negativo. `retirar` lanza `IllegalStateException` con `Saldo insuficiente` si no alcanza. El saldo va en centavos, en un campo privado.",
    starter: "class Cuenta {\n  // Tu código aquí\n\n  void depositar(long monto) {\n  }\n\n  void retirar(long monto) {\n  }\n\n  long getSaldo() {\n    return 0;\n  }\n}",
    hints: [
      "`throw new IllegalArgumentException(\"Monto inválido\");` corta el método ahí.",
      "Los dos métodos revisan el monto: ponlo en un método privado y llámalo desde los dos.",
      "Comprueba todo antes de cambiar el saldo: si algo falla, la cuenta queda como estaba."
    ],
    explanation: "El orden importa: primero se revisa y después se cambia. Así un error nunca deja el objeto a medias.",
    solution: "class Cuenta {\n  private long saldo = 0;\n\n  private void revisar(long monto) {\n    if (monto <= 0) throw new IllegalArgumentException(\"Monto inválido\");\n  }\n\n  void depositar(long monto) {\n    revisar(monto);\n    saldo += monto;\n  }\n\n  void retirar(long monto) {\n    revisar(monto);\n    if (monto > saldo) throw new IllegalStateException(\"Saldo insuficiente\");\n    saldo -= monto;\n  }\n\n  long getSaldo() {\n    return saldo;\n  }\n}",
    try: "Cuenta c = new Cuenta();\nc.depositar(1000);\nc.retirar(300);\nSystem.out.println(c.getSaldo());",
    tests: [
      { text: "Depositar y retirar", run: "Cuenta c = new Cuenta();\nc.depositar(1000);\nc.retirar(300);\nSystem.out.println(c.getSaldo());", expected: "700" },
      { text: "Retirar todo", run: "Cuenta c = new Cuenta();\nc.depositar(50);\nc.retirar(50);\nSystem.out.println(c.getSaldo());", expected: "0" },
      { text: "No alcanza", run: "Cuenta c = new Cuenta();\nc.depositar(50);\ntry { c.retirar(51); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }\nSystem.out.println(c.getSaldo());", expected: "Saldo insuficiente\n50" },
      { text: "Montos inválidos", run: "Cuenta c = new Cuenta();\ntry { c.depositar(0); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }\ntry { c.retirar(-5); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }\nSystem.out.println(c.getSaldo());", expected: "Monto inválido\nMonto inválido\n0" }
    ]
  },
  {
    id: "ja-carrito", title: "Un carrito sin fugas", topic: "Encapsular", difficulty: "Media", lang: "java",
    description: "Completa `Carrito`: `agregar` suma un producto y `productos` devuelve la lista. Quien reciba esa lista no tiene que poder cambiar el carrito. Tampoco quien le dio la lista inicial al constructor.",
    starter: "class Carrito {\n  private final List<String> items;\n\n  Carrito(List<String> iniciales) {\n    this.items = iniciales;\n  }\n\n  void agregar(String producto) {\n    items.add(producto);\n  }\n\n  List<String> productos() {\n    return items;\n  }\n}",
    hints: [
      "Hay dos fugas: lo que entra por el constructor y lo que sale por `productos`.",
      "Al entrar, copia: `new ArrayList<>(iniciales)`.",
      "Al salir, entrega una copia fija: `List.copyOf(items)`."
    ],
    explanation: "Se llama copia defensiva: se copia lo que entra y lo que sale. Si no, `private` cuida la variable pero no la lista.",
    solution: "class Carrito {\n  private final List<String> items;\n\n  Carrito(List<String> iniciales) {\n    this.items = new ArrayList<>(iniciales);\n  }\n\n  void agregar(String producto) {\n    items.add(producto);\n  }\n\n  List<String> productos() {\n    return List.copyOf(items);\n  }\n}",
    try: "Carrito c = new Carrito(List.of(\"Pan\"));\nc.agregar(\"Miel\");\nSystem.out.println(c.productos());",
    tests: [
      { text: "Agregar", run: "Carrito c = new Carrito(new ArrayList<>(List.of(\"Pan\")));\nc.agregar(\"Miel\");\nSystem.out.println(c.productos());", expected: "[Pan, Miel]" },
      { text: "Empezar con una lista fija", run: "Carrito c = new Carrito(List.of(\"Pan\"));\nc.agregar(\"Sal\");\nSystem.out.println(c.productos());", expected: "[Pan, Sal]" },
      { text: "Cambiar la lista inicial no afecta", run: "List<String> mia = new ArrayList<>(List.of(\"Pan\"));\nCarrito c = new Carrito(mia);\nmia.clear();\nSystem.out.println(c.productos());", expected: "[Pan]" },
      { text: "Cambiar la que devuelve tampoco", run: "Carrito c = new Carrito(new ArrayList<>(List.of(\"Pan\")));\ntry { c.productos().clear(); } catch (UnsupportedOperationException e) { }\nSystem.out.println(c.productos());", expected: "[Pan]" }
    ]
  },
  {
    id: "ja-empleados", title: "Cada uno cobra distinto", topic: "Herencia", difficulty: "Media", lang: "java",
    description: "`Empleado` tiene un nombre y un sueldo base. Escribe `Vendedor`, que suma 50 por venta, y `Gerente`, que cobra un 50 % más que la base. Las dos heredan de `Empleado` y reemplazan `sueldo`.",
    starter: "class Empleado {\n  protected final String nombre;\n  protected final double base;\n\n  Empleado(String nombre, double base) {\n    this.nombre = nombre;\n    this.base = base;\n  }\n\n  double sueldo() {\n    return base;\n  }\n}\n\n// Vendedor(nombre, base, ventas)\n\n// Gerente(nombre, base)\n",
    hints: [
      "`class Gerente extends Empleado { … }`, con su propio constructor.",
      "La primera línea del constructor llama al de arriba: `super(nombre, base);`",
      "`super.sueldo()` da la base: a eso le sumas o le multiplicas lo que toque."
    ],
    explanation: "Usar `super.sueldo()` en lugar de `base` tiene una ventaja: si mañana todos cobran un bono, se cambia solo en `Empleado`.",
    solution: "class Empleado {\n  protected final String nombre;\n  protected final double base;\n\n  Empleado(String nombre, double base) {\n    this.nombre = nombre;\n    this.base = base;\n  }\n\n  double sueldo() {\n    return base;\n  }\n}\n\nclass Vendedor extends Empleado {\n  private final int ventas;\n\n  Vendedor(String nombre, double base, int ventas) {\n    super(nombre, base);\n    this.ventas = ventas;\n  }\n\n  @Override\n  double sueldo() {\n    return super.sueldo() + ventas * 50;\n  }\n}\n\nclass Gerente extends Empleado {\n  Gerente(String nombre, double base) {\n    super(nombre, base);\n  }\n\n  @Override\n  double sueldo() {\n    return super.sueldo() * 1.5;\n  }\n}",
    try: "Empleado v = new Vendedor(\"Ana\", 1000, 3);\nSystem.out.println(v.nombre + \" \" + v.sueldo());",
    tests: [
      { text: "Un vendedor", run: "Empleado v = new Vendedor(\"Ana\", 1000, 3);\nSystem.out.println(v.nombre + \" \" + v.sueldo());", expected: "Ana 1150.0" },
      { text: "Un gerente", run: "Empleado g = new Gerente(\"Luis\", 2000);\nSystem.out.println(g.nombre + \" \" + g.sueldo());", expected: "Luis 3000.0" },
      { text: "Todos en una lista", run: "double total = 0;\nfor (Empleado e : List.of(new Empleado(\"Eva\", 800), new Vendedor(\"Ana\", 1000, 0), new Gerente(\"Teo\", 100))) total += e.sueldo();\nSystem.out.println(total);", expected: "1950.0" }
    ]
  },
  {
    id: "ja-historial", title: "Un historial con límite", topic: "Herencia", difficulty: "Media", lang: "java",
    description: "Completa `Historial`, que recuerda las últimas páginas visitadas. Si pasa el límite, olvida la más vieja. `ultima` devuelve la más reciente, o `null` si no hay. No heredes de `ArrayList`: tiene que ser un campo.",
    starter: "class Historial {\n  // Tu código aquí\n\n  Historial(int limite) {\n  }\n\n  void visitar(String pagina) {\n  }\n\n  String ultima() {\n    return null;\n  }\n\n  int cuantas() {\n    return 0;\n  }\n}",
    hints: [
      "Dos campos: la lista y el límite.",
      "En `visitar`, agrega al final y, si `size()` pasa el límite, quita la posición 0.",
      "La última está en `size() - 1`, pero solo si no está vacía."
    ],
    explanation: "Como la lista es un campo privado, nadie puede agregar sin pasar por `visitar`: el límite se cumple siempre. Heredando de `ArrayList`, cualquiera podría llamar a `add`.",
    solution: "class Historial {\n  private final List<String> paginas = new ArrayList<>();\n  private final int limite;\n\n  Historial(int limite) {\n    this.limite = limite;\n  }\n\n  void visitar(String pagina) {\n    paginas.add(pagina);\n    if (paginas.size() > limite) paginas.remove(0);\n  }\n\n  String ultima() {\n    if (paginas.isEmpty()) return null;\n    return paginas.get(paginas.size() - 1);\n  }\n\n  int cuantas() {\n    return paginas.size();\n  }\n}",
    try: "Historial h = new Historial(2);\nh.visitar(\"inicio\");\nh.visitar(\"ruta\");\nSystem.out.println(h.ultima() + \" \" + h.cuantas());",
    tests: [
      { text: "Dos páginas", run: "Historial h = new Historial(5);\nh.visitar(\"inicio\");\nh.visitar(\"ruta\");\nSystem.out.println(h.ultima() + \" \" + h.cuantas());", expected: "ruta 2" },
      { text: "Pasa el límite", run: "Historial h = new Historial(2);\nfor (String p : List.of(\"a\", \"b\", \"c\", \"d\")) h.visitar(p);\nSystem.out.println(h.ultima() + \" \" + h.cuantas());", expected: "d 2" },
      { text: "Vacío", run: "Historial h = new Historial(3);\nSystem.out.println(h.ultima() + \" \" + h.cuantas());", expected: "null 0" },
      { text: "Es composición, no herencia", run: "Object h = new Historial(1);\nSystem.out.println(h instanceof List);", expected: "false" }
    ]
  },
  {
    id: "ja-figuras", title: "Áreas", topic: "Interfaces", difficulty: "Fácil", lang: "java",
    description: "La interfaz `Figura` pide un `area()`. Escribe `Cuadrado` (con su lado) y `Triangulo` (con base y altura), y `areaTotal`, que suma las de una lista.",
    starter: "interface Figura {\n  double area();\n}\n\n// Cuadrado(lado)\n\n// Triangulo(base, altura)\n\nstatic double areaTotal(List<Figura> figuras) {\n  return 0;\n}",
    hints: [
      "`class Cuadrado implements Figura { … }`",
      "El método de una interfaz es público: escribe `public double area()`.",
      "`areaTotal` no pregunta de qué tipo es cada una: solo llama a `area()`."
    ],
    explanation: "`areaTotal` funciona con figuras que todavía no existen. Esa es la ventaja de depender de la interfaz y no de cada clase.",
    solution: "interface Figura {\n  double area();\n}\n\nclass Cuadrado implements Figura {\n  private final double lado;\n\n  Cuadrado(double lado) {\n    this.lado = lado;\n  }\n\n  public double area() {\n    return lado * lado;\n  }\n}\n\nclass Triangulo implements Figura {\n  private final double base, altura;\n\n  Triangulo(double base, double altura) {\n    this.base = base;\n    this.altura = altura;\n  }\n\n  public double area() {\n    return base * altura / 2;\n  }\n}\n\nstatic double areaTotal(List<Figura> figuras) {\n  double total = 0;\n  for (Figura f : figuras) total += f.area();\n  return total;\n}",
    try: "System.out.println(new Cuadrado(3).area());\nSystem.out.println(areaTotal(List.of(new Cuadrado(2), new Triangulo(4, 5))));",
    tests: [
      { text: "Un cuadrado", run: "System.out.println(new Cuadrado(3).area());", expected: "9.0" },
      { text: "Un triángulo", run: "System.out.println(new Triangulo(3, 5).area());", expected: "7.5" },
      { text: "La suma", run: "System.out.println(areaTotal(List.of(new Cuadrado(2), new Triangulo(4, 5))));", expected: "14.0" },
      { text: "Una figura nueva", run: "System.out.println(areaTotal(List.of(() -> 10, new Cuadrado(1))));", expected: "11.0" },
      { text: "Sin figuras", run: "System.out.println(areaTotal(List.of()));", expected: "0.0" }
    ]
  },
  {
    id: "ja-envio-barato", title: "El envío más barato", topic: "Interfaces", difficulty: "Media", lang: "java",
    description: "Escribe `masBarato`: recibe varios transportes y un peso, y devuelve el nombre del que cobra menos. Si no hay ninguno, devuelve `ninguno`. Si empatan, gana el primero.",
    starter: "interface Transporte {\n  String nombre();\n  double costo(double kilos);\n}\n\nrecord Fijo(String nombre, double precio) implements Transporte {\n  public double costo(double kilos) { return precio; }\n}\n\nrecord PorKilo(String nombre, double tarifa) implements Transporte {\n  public double costo(double kilos) { return tarifa * kilos; }\n}\n\nstatic String masBarato(List<Transporte> opciones, double kilos) {\n  return \"\";\n}",
    hints: [
      "Guarda el mejor hasta ahora en una variable `Transporte mejor = null;`",
      "Cámbialo si todavía es `null` o si el nuevo cuesta menos.",
      "Con `<` y no `<=`, en un empate queda el primero."
    ],
    explanation: "El método trabaja solo con la interfaz. Mañana puede haber un transporte con drones y no hay que tocar nada aquí.",
    solution: "interface Transporte {\n  String nombre();\n  double costo(double kilos);\n}\n\nrecord Fijo(String nombre, double precio) implements Transporte {\n  public double costo(double kilos) { return precio; }\n}\n\nrecord PorKilo(String nombre, double tarifa) implements Transporte {\n  public double costo(double kilos) { return tarifa * kilos; }\n}\n\nstatic String masBarato(List<Transporte> opciones, double kilos) {\n  Transporte mejor = null;\n  for (Transporte t : opciones) {\n    if (mejor == null || t.costo(kilos) < mejor.costo(kilos)) mejor = t;\n  }\n  return mejor == null ? \"ninguno\" : mejor.nombre();\n}",
    try: "List<Transporte> t = List.of(new Fijo(\"Correo\", 10), new PorKilo(\"Moto\", 3));\nSystem.out.println(masBarato(t, 2));",
    tests: [
      { text: "Paquete liviano", run: "System.out.println(masBarato(List.of(new Fijo(\"Correo\", 10), new PorKilo(\"Moto\", 3)), 2));", expected: "Moto" },
      { text: "Paquete pesado", run: "System.out.println(masBarato(List.of(new Fijo(\"Correo\", 10), new PorKilo(\"Moto\", 3)), 8));", expected: "Correo" },
      { text: "Empate", run: "System.out.println(masBarato(List.of(new Fijo(\"A\", 6), new PorKilo(\"B\", 3)), 2));", expected: "A" },
      { text: "Sin opciones", run: "System.out.println(masBarato(List.of(), 5));", expected: "ninguno" }
    ]
  },
  {
    id: "ja-contar-palabras", title: "Contar palabras", topic: "Colecciones y genéricos", difficulty: "Fácil", lang: "java",
    description: "Escribe `contar`: devuelve cuántas veces aparece cada palabra, sin distinguir mayúsculas, en un mapa ordenado por palabra.",
    starter: "static Map<String, Integer> contar(String texto) {\n  return null;\n}",
    hints: [
      "`TreeMap` mantiene las claves en orden.",
      "Corta con `split(\" \")` después de pasar a minúsculas.",
      "`mapa.merge(palabra, 1, Integer::sum)` pone 1 la primera vez y después suma."
    ],
    explanation: "`merge` reemplaza el clásico «si está, le sumo; si no, lo pongo en 1». Es la forma más corta de contar en Java.",
    solution: "static Map<String, Integer> contar(String texto) {\n  Map<String, Integer> veces = new TreeMap<>();\n  for (String palabra : texto.toLowerCase().split(\" \")) {\n    veces.merge(palabra, 1, Integer::sum);\n  }\n  return veces;\n}",
    try: "System.out.println(contar(\"pan miel Pan\"));",
    tests: [
      { text: "Con repetidas", run: "System.out.println(contar(\"pan miel pan\"));", expected: "{miel=1, pan=2}" },
      { text: "Con mayúsculas", run: "System.out.println(contar(\"Sol sol SOL luna\"));", expected: "{luna=1, sol=3}" },
      { text: "Una sola", run: "System.out.println(contar(\"hola\"));", expected: "{hola=1}" }
    ]
  },
  {
    id: "ja-ordenar-productos", title: "Ordenar por dos datos", topic: "Colecciones y genéricos", difficulty: "Media", lang: "java",
    description: "Escribe `ordenados`: devuelve los nombres del producto más caro al más barato. Si cuestan lo mismo, por nombre. La lista que recibe no tiene que cambiar.",
    starter: "record Producto(String nombre, double precio) {}\n\nstatic List<String> ordenados(List<Producto> productos) {\n  return null;\n}",
    hints: [
      "Copia primero: `new ArrayList<>(productos)`.",
      "`Comparator.comparing(Producto::precio).reversed()` ordena de mayor a menor.",
      "Agrega `.thenComparing(Producto::nombre)` después de `reversed()`: si va antes, también se invierte el nombre."
    ],
    explanation: "`reversed()` invierte todo lo que tiene antes. Por eso el orden de la cadena cambia el resultado.",
    solution: "record Producto(String nombre, double precio) {}\n\nstatic List<String> ordenados(List<Producto> productos) {\n  List<Producto> copia = new ArrayList<>(productos);\n  copia.sort(Comparator.comparing(Producto::precio).reversed()\n    .thenComparing(Producto::nombre));\n  List<String> nombres = new ArrayList<>();\n  for (Producto p : copia) nombres.add(p.nombre());\n  return nombres;\n}",
    try: "System.out.println(ordenados(List.of(new Producto(\"Pan\", 5), new Producto(\"Miel\", 15))));",
    tests: [
      { text: "Por precio", run: "System.out.println(ordenados(List.of(new Producto(\"Pan\", 5), new Producto(\"Miel\", 15), new Producto(\"Té\", 8))));", expected: "[Miel, Té, Pan]" },
      { text: "Con empate", run: "System.out.println(ordenados(List.of(new Producto(\"Uva\", 8), new Producto(\"Pan\", 5), new Producto(\"Café\", 8))));", expected: "[Café, Uva, Pan]" },
      { text: "La original no cambia", run: "List<Producto> l = new ArrayList<>(List.of(new Producto(\"a\", 1), new Producto(\"b\", 2)));\nordenados(l);\nSystem.out.println(l.get(0).nombre());", expected: "a" },
      { text: "Vacía", run: "System.out.println(ordenados(List.of()));", expected: "[]" }
    ]
  },
  {
    id: "ja-cola-turnos", title: "Una caja genérica", topic: "Colecciones y genéricos", difficulty: "Difícil", lang: "java",
    description: "Completa `Turnos<T>`: una cola que sirve para cualquier tipo. `llegar` agrega al final, `atender` saca al primero en un `Optional` (vacío si no hay nadie) y `urgente` pone a alguien delante de todos.",
    starter: "class Turnos<T> {\n  // Tu código aquí\n\n  void llegar(T quien) {\n  }\n\n  void urgente(T quien) {\n  }\n\n  Optional<T> atender() {\n    return null;\n  }\n}",
    hints: [
      "`Deque<T>` es una cola con dos puntas; se crea con `new ArrayDeque<>()`.",
      "`addLast` agrega atrás y `addFirst`, adelante.",
      "`pollFirst()` saca el primero o da `null`. `Optional.ofNullable(…)` convierte ese `null` en una caja vacía."
    ],
    explanation: "`T` se decide al crear los turnos: con `Turnos<String>`, `atender()` ya da un `String` y no hace falta ningún cast. `Optional` obliga a pensar qué pasa si no hay nadie.",
    solution: "class Turnos<T> {\n  private final Deque<T> cola = new ArrayDeque<>();\n\n  void llegar(T quien) {\n    cola.addLast(quien);\n  }\n\n  void urgente(T quien) {\n    cola.addFirst(quien);\n  }\n\n  Optional<T> atender() {\n    return Optional.ofNullable(cola.pollFirst());\n  }\n}",
    try: "Turnos<String> t = new Turnos<>();\nt.llegar(\"Ana\");\nt.urgente(\"Luis\");\nSystem.out.println(t.atender().get());",
    tests: [
      { text: "En orden de llegada", run: "Turnos<String> t = new Turnos<>();\nt.llegar(\"Ana\");\nt.llegar(\"Luis\");\nSystem.out.println(t.atender().get() + \" \" + t.atender().get());", expected: "Ana Luis" },
      { text: "Uno urgente", run: "Turnos<String> t = new Turnos<>();\nt.llegar(\"Ana\");\nt.urgente(\"Eva\");\nSystem.out.println(t.atender().get() + \" \" + t.atender().get());", expected: "Eva Ana" },
      { text: "Sin nadie", run: "Turnos<String> t = new Turnos<>();\nSystem.out.println(t.atender().isPresent());", expected: "false" },
      { text: "Con números", run: "Turnos<Integer> t = new Turnos<>();\nt.llegar(20);\nt.llegar(1);\nint n = t.atender().orElse(0) + 1;\nSystem.out.println(n);", expected: "21" }
    ]
  },
  {
    id: "ja-filtrar", title: "Tu propio filter", topic: "Lambdas", difficulty: "Fácil", lang: "java",
    description: "Escribe `filtrar`: recibe una lista de cualquier tipo y una condición, y devuelve una lista nueva con los que la cumplen. Hazlo con un `for`, sin streams.",
    starter: "static <T> List<T> filtrar(List<T> datos, Predicate<T> condicion) {\n  return null;\n}",
    hints: [
      "Un `Predicate<T>` se usa con `condicion.test(valor)`.",
      "Empieza con una lista vacía y agrega los que den `true`.",
      "La `T` ya está declarada en la firma: úsala en `for (T dato : datos)`."
    ],
    explanation: "Quien llama decide la condición y tu método se ocupa del recorrido. Es exactamente lo que hace `filter` en un stream.",
    solution: "static <T> List<T> filtrar(List<T> datos, Predicate<T> condicion) {\n  List<T> quedan = new ArrayList<>();\n  for (T dato : datos) {\n    if (condicion.test(dato)) quedan.add(dato);\n  }\n  return quedan;\n}",
    try: "System.out.println(filtrar(List.of(1, 2, 3, 4), n -> n % 2 == 0));",
    tests: [
      { text: "Los pares", run: "System.out.println(filtrar(List.of(1, 2, 3, 4), n -> n % 2 == 0));", expected: "[2, 4]" },
      { text: "Textos largos", run: "System.out.println(filtrar(List.of(\"uva\", \"banana\"), s -> s.length() > 3));", expected: "[banana]" },
      { text: "Ninguno", run: "System.out.println(filtrar(List.of(1, 2), n -> n > 9));", expected: "[]" },
      { text: "Con una referencia", run: "System.out.println(filtrar(List.of(\"\", \"a\", \"\"), String::isEmpty).size());", expected: "2" }
    ]
  },
  {
    id: "ja-cadena", title: "Pasos en cadena", topic: "Lambdas", difficulty: "Media", lang: "java",
    description: "Escribe `encadenar`: recibe varias operaciones y devuelve una sola que las aplica en orden. Sin operaciones, devuelve el mismo número.",
    starter: "static UnaryOperator<Integer> encadenar(List<UnaryOperator<Integer>> pasos) {\n  return null;\n}",
    hints: [
      "Tienes que devolver una lambda: `n -> { … }`.",
      "Dentro, una variable empieza en `n` y pasa por cada paso.",
      "`valor = paso.apply(valor);` en cada vuelta."
    ],
    explanation: "El método no calcula nada: devuelve una función que lo hará cuando la llamen. La variable `valor` está dentro de la lambda, y por eso sí puede cambiar.",
    solution: "static UnaryOperator<Integer> encadenar(List<UnaryOperator<Integer>> pasos) {\n  return n -> {\n    int valor = n;\n    for (UnaryOperator<Integer> paso : pasos) valor = paso.apply(valor);\n    return valor;\n  };\n}",
    try: "UnaryOperator<Integer> f = encadenar(List.of(n -> n + 1, n -> n * 10));\nSystem.out.println(f.apply(2));",
    tests: [
      { text: "Dos pasos", run: "System.out.println(encadenar(List.of(n -> n + 1, n -> n * 10)).apply(2));", expected: "30" },
      { text: "El orden importa", run: "System.out.println(encadenar(List.of(n -> n * 10, n -> n + 1)).apply(2));", expected: "21" },
      { text: "Sin pasos", run: "System.out.println(encadenar(List.of()).apply(7));", expected: "7" },
      { text: "Se puede usar varias veces", run: "UnaryOperator<Integer> f = encadenar(List.of(n -> n - 1));\nSystem.out.println(f.apply(5) + \" \" + f.apply(5));", expected: "4 4" }
    ]
  },
  {
    id: "ja-nombres-largos", title: "Una cadena de pasos", topic: "Streams", difficulty: "Fácil", lang: "java",
    description: "Escribe `largos` con un stream: de una lista de nombres deja los de más de 4 letras, en mayúsculas, sin repetir y ordenados.",
    starter: "static List<String> largos(List<String> nombres) {\n  return nombres;\n}",
    hints: [
      "`nombres.stream()` empieza y `.toList()` termina.",
      "En el medio: `filter`, `map`, `distinct` y `sorted`.",
      "Haz `distinct` después de pasar a mayúsculas: `Elena` y `elena` son el mismo nombre."
    ],
    explanation: "Cada paso recibe lo que deja el anterior, así que el orden importa. Leído de arriba abajo cuenta qué se hace, sin variables intermedias.",
    solution: "static List<String> largos(List<String> nombres) {\n  return nombres.stream()\n    .filter(n -> n.length() > 4)\n    .map(String::toUpperCase)\n    .distinct()\n    .sorted()\n    .toList();\n}",
    try: "System.out.println(largos(List.of(\"Tomás\", \"Ana\", \"Elena\")));",
    tests: [
      { text: "Filtra y ordena", run: "System.out.println(largos(List.of(\"Tomas\", \"Ana\", \"Elena\")));", expected: "[ELENA, TOMAS]" },
      { text: "Sin repetir", run: "System.out.println(largos(List.of(\"elena\", \"Elena\", \"ELENA\")));", expected: "[ELENA]" },
      { text: "Justo 4 letras", run: "System.out.println(largos(List.of(\"Luis\", \"Lucia\")));", expected: "[LUCIA]" },
      { text: "Ninguno", run: "System.out.println(largos(List.of(\"Ana\", \"Eva\")));", expected: "[]" }
    ]
  },
  {
    id: "ja-ventas-vendedor", title: "Agrupar ventas", topic: "Streams", difficulty: "Media", lang: "java",
    description: "Escribe `porVendedor` con un stream: el total vendido por cada vendedor, en un mapa ordenado por nombre. No cuentes las ventas anuladas.",
    starter: "record Venta(String vendedor, int monto, boolean anulada) {}\n\nstatic Map<String, Integer> porVendedor(List<Venta> ventas) {\n  return null;\n}",
    hints: [
      "Primero `filter` para quitar las anuladas.",
      "Termina con `collect(Collectors.groupingBy(…))`.",
      "`groupingBy(Venta::vendedor, TreeMap::new, Collectors.summingInt(Venta::monto))` agrupa, ordena y suma."
    ],
    explanation: "Es un `SELECT vendedor, SUM(monto) … GROUP BY vendedor`. Un vendedor con todas sus ventas anuladas no aparece, igual que en SQL.",
    solution: "record Venta(String vendedor, int monto, boolean anulada) {}\n\nstatic Map<String, Integer> porVendedor(List<Venta> ventas) {\n  return ventas.stream()\n    .filter(v -> !v.anulada())\n    .collect(Collectors.groupingBy(\n      Venta::vendedor,\n      TreeMap::new,\n      Collectors.summingInt(Venta::monto)));\n}",
    try: "System.out.println(porVendedor(List.of(new Venta(\"Luis\", 20, false), new Venta(\"Ana\", 50, false))));",
    tests: [
      { text: "Dos vendedores", run: "System.out.println(porVendedor(List.of(new Venta(\"Luis\", 20, false), new Venta(\"Ana\", 50, false), new Venta(\"Luis\", 5, false))));", expected: "{Ana=50, Luis=25}" },
      { text: "Con una anulada", run: "System.out.println(porVendedor(List.of(new Venta(\"Ana\", 50, false), new Venta(\"Ana\", 99, true))));", expected: "{Ana=50}" },
      { text: "Todas anuladas", run: "System.out.println(porVendedor(List.of(new Venta(\"Eva\", 1, true))));", expected: "{}" },
      { text: "Sin ventas", run: "System.out.println(porVendedor(List.of()));", expected: "{}" }
    ]
  },
  {
    id: "ja-mas-vendidos", title: "Los más vendidos", topic: "Streams", difficulty: "Difícil", lang: "java",
    description: "Escribe `masVendidos`: de una lista con el nombre de cada producto vendido, devuelve los `n` que más aparecen, así: `Pan x3`. Si empatan, por nombre.",
    starter: "static List<String> masVendidos(List<String> ventas, int n) {\n  return null;\n}",
    hints: [
      "Primero cuenta: `groupingBy(x -> x, Collectors.counting())` da un mapa de nombre a cantidad.",
      "Ordena sus entradas: `mapa.entrySet().stream().sorted(…)`. Por el valor de mayor a menor, y después por la clave.",
      "`(a, b) -> …` con `Long.compare(b.getValue(), a.getValue())`; si da 0, compara las claves. Después `limit(n)` y `map`."
    ],
    explanation: "Son dos recorridos: uno para contar y otro para ordenar los conteos. No se puede hacer en uno, porque hasta el final no se sabe cuántos hay de cada uno.",
    solution: "static List<String> masVendidos(List<String> ventas, int n) {\n  Map<String, Long> veces = ventas.stream()\n    .collect(Collectors.groupingBy(v -> v, Collectors.counting()));\n  return veces.entrySet().stream()\n    .sorted((a, b) -> {\n      int c = Long.compare(b.getValue(), a.getValue());\n      return c != 0 ? c : a.getKey().compareTo(b.getKey());\n    })\n    .limit(n)\n    .map(e -> e.getKey() + \" x\" + e.getValue())\n    .toList();\n}",
    try: "System.out.println(masVendidos(List.of(\"Pan\", \"Té\", \"Pan\"), 1));",
    tests: [
      { text: "El primero", run: "System.out.println(masVendidos(List.of(\"Pan\", \"Té\", \"Pan\"), 1));", expected: "[Pan x2]" },
      { text: "Los dos primeros", run: "System.out.println(masVendidos(List.of(\"Sal\", \"Pan\", \"Té\", \"Pan\", \"Té\", \"Té\"), 2));", expected: "[Té x3, Pan x2]" },
      { text: "Con empate", run: "System.out.println(masVendidos(List.of(\"Uva\", \"Kiwi\", \"Pan\"), 2));", expected: "[Kiwi x1, Pan x1]" },
      { text: "Se piden de más", run: "System.out.println(masVendidos(List.of(\"Pan\"), 5));", expected: "[Pan x1]" }
    ]
  },
  {
    id: "ja-leer-edad", title: "Una edad de verdad", topic: "Excepciones", difficulty: "Media", lang: "java",
    description: "Escribe `leerEdad`: convierte un texto en una edad. Si no es un número, lanza `DatoInvalido` con el mensaje `No es un número: x`. Si no está entre 0 y 130, `Fuera de rango: 200`.",
    starter: "class DatoInvalido extends RuntimeException {\n  DatoInvalido(String mensaje) {\n    super(mensaje);\n  }\n}\n\nstatic int leerEdad(String texto) {\n  return 0;\n}",
    hints: [
      "`Integer.parseInt` lanza `NumberFormatException` si no puede.",
      "Atrápala y lanza la tuya: `throw new DatoInvalido(\"No es un número: \" + texto);`",
      "El `try` tiene que cubrir solo la conversión. El rango se revisa después."
    ],
    explanation: "Quien llama recibe un error que habla de su problema, y no de cómo se convierten los textos. En un proyecto conviene pasar también la causa: `super(mensaje, causa)`.",
    solution: "class DatoInvalido extends RuntimeException {\n  DatoInvalido(String mensaje) {\n    super(mensaje);\n  }\n}\n\nstatic int leerEdad(String texto) {\n  int edad;\n  try {\n    edad = Integer.parseInt(texto.strip());\n  } catch (NumberFormatException e) {\n    throw new DatoInvalido(\"No es un número: \" + texto);\n  }\n  if (edad < 0 || edad > 130) {\n    throw new DatoInvalido(\"Fuera de rango: \" + edad);\n  }\n  return edad;\n}",
    try: "System.out.println(leerEdad(\"30\"));",
    tests: [
      { text: "Edades válidas", run: "System.out.println(leerEdad(\"30\"));\nSystem.out.println(leerEdad(\" 7 \"));", expected: "30\n7" },
      { text: "Los bordes", run: "System.out.println(leerEdad(\"0\") + leerEdad(\"130\"));", expected: "130" },
      { text: "No es un número", run: "try { leerEdad(\"x\"); } catch (DatoInvalido e) { System.out.println(e.getMessage()); }", expected: "No es un número: x" },
      { text: "Fuera de rango", run: "for (String t : List.of(\"200\", \"-1\", \"131\")) {\n  try { leerEdad(t); } catch (DatoInvalido e) { System.out.println(e.getMessage()); }\n}", expected: "Fuera de rango: 200\nFuera de rango: -1\nFuera de rango: 131" }
    ]
  },
  {
    id: "ja-reintentar", title: "Volver a intentar", topic: "Excepciones", difficulty: "Difícil", lang: "java",
    description: "Escribe `reintentar`: ejecuta una acción hasta `veces` veces y devuelve su resultado en cuanto funcione. Si falla siempre, lanza `IllegalStateException` con el mensaje `Falló 3 veces` y el último error como causa.",
    starter: "static <T> T reintentar(int veces, Supplier<T> accion) {\n  return null;\n}",
    hints: [
      "Un `for` con un `try` dentro: si `accion.get()` funciona, `return` corta el bucle.",
      "En el `catch (RuntimeException e)`, guarda el error en una variable de fuera y deja que el bucle siga.",
      "Al final del bucle, `throw new IllegalStateException(\"Falló \" + veces + \" veces\", ultimo);`"
    ],
    explanation: "El segundo dato de la excepción es la causa: aparece en el informe como «Caused by». Sin ella, solo sabrías que falló, pero no por qué.",
    solution: "static <T> T reintentar(int veces, Supplier<T> accion) {\n  RuntimeException ultimo = null;\n  for (int i = 0; i < veces; i++) {\n    try {\n      return accion.get();\n    } catch (RuntimeException e) {\n      ultimo = e;\n    }\n  }\n  throw new IllegalStateException(\"Falló \" + veces + \" veces\", ultimo);\n}",
    try: "int[] n = {0};\nSystem.out.println(reintentar(3, () -> {\n  if (++n[0] < 3) throw new RuntimeException(\"todavía no\");\n  return \"listo\";\n}));",
    tests: [
      { text: "A la primera", run: "int[] n = {0};\nSystem.out.println(reintentar(3, () -> ++n[0]) + \" \" + n[0]);", expected: "1 1" },
      { text: "A la tercera", run: "int[] n = {0};\nString r = reintentar(3, () -> {\n  if (++n[0] < 3) throw new RuntimeException(\"no\");\n  return \"listo\";\n});\nSystem.out.println(r + \" \" + n[0]);", expected: "listo 3" },
      { text: "Nunca funciona", run: "int[] n = {0};\ntry {\n  reintentar(2, () -> { throw new RuntimeException(\"intento \" + ++n[0]); });\n} catch (IllegalStateException e) {\n  System.out.println(e.getMessage() + \", \" + e.getCause().getMessage() + \", \" + n[0]);\n}", expected: "Falló 2 veces, intento 2, 2" }
    ]
  },
  {
    id: "ja-sumar-archivo", title: "Sumar un archivo", topic: "Archivos", difficulty: "Media", lang: "java",
    description: "Escribe `total`: suma los montos de un archivo con líneas como `Ana;50`. Las líneas vacías y las que empiezan con `#` no cuentan.",
    starter: "static int total(Path ruta) throws IOException {\n  return 0;\n}",
    hints: [
      "`Files.readAllLines(ruta)` da una lista con las líneas.",
      "`continue` pasa a la siguiente si `linea.isBlank()` o `linea.startsWith(\"#\")`.",
      "`linea.split(\";\")[1]` es el monto, como texto."
    ],
    explanation: "El método declara `throws IOException` porque no sabe qué hacer si el archivo no está: eso lo decide quien lo llama. Para un archivo enorme se leería línea por línea.",
    solution: "static int total(Path ruta) throws IOException {\n  int suma = 0;\n  for (String linea : Files.readAllLines(ruta)) {\n    if (linea.isBlank() || linea.startsWith(\"#\")) continue;\n    suma += Integer.parseInt(linea.split(\";\")[1].strip());\n  }\n  return suma;\n}",
    try: "Path ruta = Path.of(\"v.csv\");\nFiles.writeString(ruta, \"Ana;50\\nLuis;20\\n\");\nSystem.out.println(total(ruta));",
    tests: [
      { text: "Dos ventas", run: "Path r = Path.of(\"a.csv\");\nFiles.writeString(r, \"Ana;50\\nLuis;20\\n\");\nSystem.out.println(total(r));", expected: "70" },
      { text: "Con comentarios y líneas vacías", run: "Path r = Path.of(\"b.csv\");\nFiles.writeString(r, \"# enero;100\\nAna;5\\n\\n   \\nEva; 7\\n\");\nSystem.out.println(total(r));", expected: "12" },
      { text: "Vacío", run: "Path r = Path.of(\"c.csv\");\nFiles.writeString(r, \"\");\nSystem.out.println(total(r));", expected: "0" }
    ]
  },
  {
    id: "ja-bitacora", title: "Una bitácora", topic: "Archivos", difficulty: "Media", lang: "java",
    description: "Completa `Bitacora`: `anotar` agrega una línea al final del archivo sin borrar las anteriores, y `ultimas(n)` devuelve las últimas `n`, o todas si hay menos. Si el archivo no existe, no hay líneas.",
    starter: "class Bitacora {\n  private final Path ruta;\n\n  Bitacora(Path ruta) {\n    this.ruta = ruta;\n  }\n\n  void anotar(String texto) throws IOException {\n  }\n\n  List<String> ultimas(int n) throws IOException {\n    return List.of();\n  }\n}",
    hints: [
      "Leer todo, agregar la línea y escribir de nuevo funciona, pero hay una forma directa.",
      "`Files.writeString(ruta, texto + \"\\n\", StandardOpenOption.CREATE, StandardOpenOption.APPEND)` crea si falta y agrega si está.",
      "`lineas.subList(desde, lineas.size())`, con `desde` igual a `Math.max(0, lineas.size() - n)`."
    ],
    explanation: "`APPEND` escribe solo lo nuevo, sin leer lo anterior: da igual que el archivo tenga diez líneas o un millón.",
    solution: "class Bitacora {\n  private final Path ruta;\n\n  Bitacora(Path ruta) {\n    this.ruta = ruta;\n  }\n\n  void anotar(String texto) throws IOException {\n    Files.writeString(ruta, texto + \"\\n\",\n      StandardOpenOption.CREATE, StandardOpenOption.APPEND);\n  }\n\n  List<String> ultimas(int n) throws IOException {\n    if (!Files.exists(ruta)) return List.of();\n    List<String> lineas = Files.readAllLines(ruta);\n    return lineas.subList(Math.max(0, lineas.size() - n), lineas.size());\n  }\n}",
    try: "Bitacora b = new Bitacora(Path.of(\"log.txt\"));\nb.anotar(\"inicio\");\nb.anotar(\"fin\");\nSystem.out.println(b.ultimas(1));",
    tests: [
      { text: "Dos líneas", run: "Bitacora b = new Bitacora(Path.of(\"l1.txt\"));\nb.anotar(\"inicio\");\nb.anotar(\"fin\");\nSystem.out.println(b.ultimas(2));", expected: "[inicio, fin]" },
      { text: "Solo la última", run: "Bitacora b = new Bitacora(Path.of(\"l2.txt\"));\nfor (String t : List.of(\"a\", \"b\", \"c\")) b.anotar(t);\nSystem.out.println(b.ultimas(1));", expected: "[c]" },
      { text: "Se piden de más", run: "Bitacora b = new Bitacora(Path.of(\"l3.txt\"));\nb.anotar(\"a\");\nSystem.out.println(b.ultimas(10));", expected: "[a]" },
      { text: "Sin archivo", run: "System.out.println(new Bitacora(Path.of(\"nada.txt\")).ultimas(3));", expected: "[]" }
    ]
  },
  {
    id: "ja-en-paralelo", title: "Todo a la vez", topic: "Hilos", difficulty: "Media", lang: "java",
    description: "Escribe `enParalelo`: ejecuta todas las tareas con un `ExecutorService` y devuelve sus resultados en el mismo orden en que llegaron las tareas.",
    starter: "static List<Integer> enParalelo(List<Callable<Integer>> tareas) throws Exception {\n  return null;\n}",
    hints: [
      "Crea el equipo dentro de un `try (…)` para que se cierre: `Executors.newFixedThreadPool(4)`.",
      "`equipo.submit(tarea)` devuelve un `Future`. Guarda todos en una lista antes de pedir ningún resultado.",
      "Después recorre los `Future` y llama a `get()` en cada uno."
    ],
    explanation: "Si llamas a `get()` justo después de `submit`, esperas cada tarea antes de lanzar la siguiente y todo va en fila. Primero se lanzan todas, y luego se espera.",
    solution: "static List<Integer> enParalelo(List<Callable<Integer>> tareas) throws Exception {\n  try (ExecutorService equipo = Executors.newFixedThreadPool(4)) {\n    List<Future<Integer>> pendientes = new ArrayList<>();\n    for (Callable<Integer> tarea : tareas) pendientes.add(equipo.submit(tarea));\n    List<Integer> resultados = new ArrayList<>();\n    for (Future<Integer> f : pendientes) resultados.add(f.get());\n    return resultados;\n  }\n}",
    try: "System.out.println(enParalelo(List.of(() -> 1 + 1, () -> 10 * 10)));",
    tests: [
      { text: "Dos tareas", run: "System.out.println(enParalelo(List.of(() -> 1 + 1, () -> 10 * 10)));", expected: "[2, 100]" },
      { text: "La primera tarda más", run: "System.out.println(enParalelo(List.of(() -> { Thread.sleep(60); return 1; }, () -> 2)));", expected: "[1, 2]" },
      { text: "Van a la vez", run: "long antes = System.currentTimeMillis();\nenParalelo(List.of(() -> { Thread.sleep(250); return 1; }, () -> { Thread.sleep(250); return 2; }, () -> { Thread.sleep(250); return 3; }));\nSystem.out.println(System.currentTimeMillis() - antes < 600);", expected: "true" },
      { text: "Sin tareas", run: "System.out.println(enParalelo(List.of()));", expected: "[]" }
    ]
  },
  {
    id: "ja-stock-seguro", title: "Vender sin pasarse", topic: "Hilos", difficulty: "Media", lang: "java",
    description: "Varios hilos venden a la vez. Completa `Stock`: `vender` descuenta 1 y devuelve `true`, o `false` si ya no hay. Nunca puede quedar negativo, así que comprobar y descontar tienen que ir juntos en un método `synchronized`.",
    starter: "class Stock {\n  private int unidades;\n\n  Stock(int unidades) {\n    this.unidades = unidades;\n  }\n\n  boolean vender() {\n    return false;\n  }\n\n  int quedan() {\n    return unidades;\n  }\n}",
    hints: [
      "Si `unidades` es 0, devuelve `false` sin tocar nada.",
      "`synchronized boolean vender()` deja pasar un hilo por vez.",
      "`quedan` también lee el dato compartido: ponle `synchronized`."
    ],
    explanation: "No alcanza con proteger el descuento. Si dos hilos comprueban a la vez que queda 1, los dos venden. La comprobación y el cambio son una sola operación. En la app los hilos se turnan, así que el error no siempre se vería: por eso conviene saberlo.",
    solution: "class Stock {\n  private int unidades;\n\n  Stock(int unidades) {\n    this.unidades = unidades;\n  }\n\n  synchronized boolean vender() {\n    if (unidades == 0) return false;\n    unidades--;\n    return true;\n  }\n\n  synchronized int quedan() {\n    return unidades;\n  }\n}",
    try: "Stock s = new Stock(1);\nSystem.out.println(s.vender() + \" \" + s.vender());",
    tests: [
      { text: "Uno solo", run: "Stock s = new Stock(1);\nSystem.out.println(s.vender() + \" \" + s.vender() + \" \" + s.quedan());", expected: "true false 0" },
      { text: "Quedan algunos", run: "Stock s = new Stock(3);\ns.vender();\nSystem.out.println(s.quedan());", expected: "2" },
      { text: "Cuatro hilos venden", run: "Stock s = new Stock(50);\nAtomicInteger vendidos = new AtomicInteger();\ntry (ExecutorService e = Executors.newFixedThreadPool(4)) {\n  for (int i = 0; i < 80; i++) e.execute(() -> { if (s.vender()) vendidos.incrementAndGet(); });\n}\nSystem.out.println(vendidos.get() + \" \" + s.quedan());", expected: "50 0" }
    ]
  },
  {
    id: "ja-rango", title: "Un rango válido", topic: "Records y enums", difficulty: "Media", lang: "java",
    description: "Escribe el record `Rango(int desde, int hasta)`. Si `desde` es mayor que `hasta`, no se puede crear: lanza `IllegalArgumentException`. Agrega `contiene(int n)`, con los dos bordes incluidos, y `une(Rango otro)`, que devuelve el rango que cubre a los dos.",
    starter: "record Rango(int desde, int hasta) {\n  // Tu código aquí\n}",
    hints: [
      "El constructor compacto no lleva paréntesis: `Rango { if (…) throw …; }`",
      "`contiene` devuelve `n >= desde && n <= hasta`.",
      "`une` crea otro: el menor de los `desde` y el mayor de los `hasta`."
    ],
    explanation: "Como la comprobación está al crear, `contiene` y `une` no tienen que desconfiar: cualquier `Rango` que exista está bien.",
    solution: "record Rango(int desde, int hasta) {\n  Rango {\n    if (desde > hasta) throw new IllegalArgumentException(\"Al revés\");\n  }\n\n  boolean contiene(int n) {\n    return n >= desde && n <= hasta;\n  }\n\n  Rango une(Rango otro) {\n    return new Rango(Math.min(desde, otro.desde), Math.max(hasta, otro.hasta));\n  }\n}",
    try: "Rango r = new Rango(1, 5);\nSystem.out.println(r.contiene(5));\nSystem.out.println(r.une(new Rango(4, 9)));",
    tests: [
      { text: "Los bordes", run: "Rango r = new Rango(1, 5);\nSystem.out.println(r.contiene(1) + \" \" + r.contiene(5) + \" \" + r.contiene(6) + \" \" + r.contiene(0));", expected: "true true false false" },
      { text: "Unir", run: "System.out.println(new Rango(1, 5).une(new Rango(4, 9)));\nSystem.out.println(new Rango(1, 9).une(new Rango(4, 5)));", expected: "Rango[desde=1, hasta=9]\nRango[desde=1, hasta=9]" },
      { text: "Uno solo", run: "System.out.println(new Rango(3, 3).contiene(3));", expected: "true" },
      { text: "Al revés", run: "try { new Rango(5, 1); System.out.println(\"se creó\"); } catch (IllegalArgumentException e) { System.out.println(\"no se creó\"); }", expected: "no se creó" }
    ]
  },
  {
    id: "ja-semaforo", title: "Un enum que avanza", topic: "Records y enums", difficulty: "Fácil", lang: "java",
    description: "Escribe el enum `Semaforo` con `VERDE`, `AMARILLO` y `ROJO`, en ese orden. Cada uno tiene sus segundos (30, 5 y 20) en `segundos()`, y `siguiente()` da el que viene después: tras `ROJO`, vuelve a `VERDE`.",
    starter: "enum Semaforo {\n  VERDE, AMARILLO, ROJO;\n\n  // Tu código aquí\n}",
    hints: [
      "Los datos van entre paréntesis: `VERDE(30), AMARILLO(5), ROJO(20);`",
      "Hace falta un campo `final` y un constructor que lo reciba.",
      "`siguiente` puede ser un `switch (this)` que devuelva cada uno."
    ],
    explanation: "Con el `switch` sobre un enum no hace falta `default`: si agregas un color, el compilador te avisa que falta. La otra forma, `values()[(ordinal() + 1) % 3]`, es más corta y más frágil.",
    solution: "enum Semaforo {\n  VERDE(30), AMARILLO(5), ROJO(20);\n\n  private final int segundos;\n\n  Semaforo(int segundos) {\n    this.segundos = segundos;\n  }\n\n  int segundos() {\n    return segundos;\n  }\n\n  Semaforo siguiente() {\n    return switch (this) {\n      case VERDE -> AMARILLO;\n      case AMARILLO -> ROJO;\n      case ROJO -> VERDE;\n    };\n  }\n}",
    try: "System.out.println(Semaforo.VERDE.siguiente());",
    tests: [
      { text: "Los segundos", run: "int total = 0;\nfor (Semaforo s : Semaforo.values()) total += s.segundos();\nSystem.out.println(total + \" \" + Semaforo.AMARILLO.segundos());", expected: "55 5" },
      { text: "El que sigue", run: "System.out.println(Semaforo.VERDE.siguiente());\nSystem.out.println(Semaforo.AMARILLO.siguiente());", expected: "AMARILLO\nROJO" },
      { text: "Vuelve a empezar", run: "System.out.println(Semaforo.ROJO.siguiente());", expected: "VERDE" }
    ]
  },
  {
    id: "ja-calculadora", title: "Calcular un árbol", topic: "Records y enums", difficulty: "Difícil", lang: "java",
    description: "Una cuenta como 2 × (3 + 4) se puede guardar con objetos: `new Por(new Num(2), new Mas(new Num(3), new Num(4)))`. Escribe `calcular`, que da el resultado, y `texto`, que la escribe así: `(2 * (3 + 4))`. Usa `switch` con los records.",
    starter: "sealed interface Expr permits Num, Mas, Por {}\nrecord Num(int valor) implements Expr {}\nrecord Mas(Expr a, Expr b) implements Expr {}\nrecord Por(Expr a, Expr b) implements Expr {}\n\nstatic int calcular(Expr e) {\n  return 0;\n}\n\nstatic String texto(Expr e) {\n  return \"\";\n}",
    hints: [
      "`return switch (e) { case Num n -> n.valor(); … };`",
      "Para una suma hay que calcular primero cada lado: el método se llama a sí mismo.",
      "Puedes abrir el record en el caso: `case Mas(Expr a, Expr b) -> calcular(a) + calcular(b);`"
    ],
    explanation: "Así funcionan por dentro los lenguajes: el código se convierte en un árbol y se recorre. Como la interfaz es `sealed`, si agregas `Menos` el compilador te lleva a los dos métodos.",
    solution: "sealed interface Expr permits Num, Mas, Por {}\nrecord Num(int valor) implements Expr {}\nrecord Mas(Expr a, Expr b) implements Expr {}\nrecord Por(Expr a, Expr b) implements Expr {}\n\nstatic int calcular(Expr e) {\n  return switch (e) {\n    case Num n -> n.valor();\n    case Mas(Expr a, Expr b) -> calcular(a) + calcular(b);\n    case Por(Expr a, Expr b) -> calcular(a) * calcular(b);\n  };\n}\n\nstatic String texto(Expr e) {\n  return switch (e) {\n    case Num n -> \"\" + n.valor();\n    case Mas(Expr a, Expr b) -> \"(\" + texto(a) + \" + \" + texto(b) + \")\";\n    case Por(Expr a, Expr b) -> \"(\" + texto(a) + \" * \" + texto(b) + \")\";\n  };\n}",
    try: "Expr e = new Por(new Num(2), new Mas(new Num(3), new Num(4)));\nSystem.out.println(texto(e) + \" = \" + calcular(e));",
    tests: [
      { text: "Un número", run: "System.out.println(calcular(new Num(7)));\nSystem.out.println(texto(new Num(7)));", expected: "7\n7" },
      { text: "Una suma", run: "Expr e = new Mas(new Num(3), new Num(4));\nSystem.out.println(texto(e) + \" = \" + calcular(e));", expected: "(3 + 4) = 7" },
      { text: "Anidada", run: "Expr e = new Por(new Num(2), new Mas(new Num(3), new Num(4)));\nSystem.out.println(texto(e) + \" = \" + calcular(e));", expected: "(2 * (3 + 4)) = 14" },
      { text: "De los dos lados", run: "Expr e = new Mas(new Por(new Num(2), new Num(5)), new Por(new Num(-1), new Num(4)));\nSystem.out.println(texto(e) + \" = \" + calcular(e));", expected: "((2 * 5) + (-1 * 4)) = 6" }
    ]
  },
  {
    id: "ja-termometro", title: "Avisar cuando cambia", topic: "Eventos", difficulty: "Media", lang: "java",
    description: "Completa `Termometro`: `alCambiar` registra a quien quiere enterarse, y `medir` le avisa a todos con la temperatura nueva, pero solo si es distinta de la anterior. La primera medición siempre avisa.",
    starter: "interface Oyente {\n  void cambio(int grados);\n}\n\nclass Termometro {\n  // Tu código aquí\n\n  void alCambiar(Oyente o) {\n  }\n\n  void medir(int grados) {\n  }\n}",
    hints: [
      "Guarda los oyentes en una lista.",
      "Para saber si es la primera, la última temperatura puede ser un `Integer` que empieza en `null`.",
      "`ultima == grados` funciona porque uno de los dos es un `int`. Entre dos `Integer`, `==` compara objetos y falla con números grandes."
    ],
    explanation: "`Integer` admite `null`, que aquí significa «todavía no medí». Si empezaras en 0, una primera medición de 0 grados no avisaría.",
    solution: "interface Oyente {\n  void cambio(int grados);\n}\n\nclass Termometro {\n  private final List<Oyente> oyentes = new ArrayList<>();\n  private Integer ultima = null;\n\n  void alCambiar(Oyente o) {\n    oyentes.add(o);\n  }\n\n  void medir(int grados) {\n    if (ultima != null && ultima == grados) return;\n    ultima = grados;\n    for (Oyente o : oyentes) o.cambio(grados);\n  }\n}",
    try: "Termometro t = new Termometro();\nt.alCambiar(g -> System.out.println(\"Hay \" + g));\nt.medir(20);\nt.medir(20);\nt.medir(21);",
    tests: [
      { text: "Avisa los cambios", run: "Termometro t = new Termometro();\nt.alCambiar(g -> System.out.println(\"Hay \" + g));\nt.medir(20);\nt.medir(20);\nt.medir(21);", expected: "Hay 20\nHay 21" },
      { text: "Dos oyentes", run: "Termometro t = new Termometro();\nt.alCambiar(g -> System.out.println(\"A \" + g));\nt.alCambiar(g -> System.out.println(\"B \" + g));\nt.medir(5);", expected: "A 5\nB 5" },
      { text: "La primera es 0", run: "Termometro t = new Termometro();\nt.alCambiar(g -> System.out.println(\"Hay \" + g));\nt.medir(0);\nt.medir(0);", expected: "Hay 0" },
      { text: "Vuelve a un valor anterior", run: "Termometro t = new Termometro();\nint[] n = {0};\nt.alCambiar(g -> n[0]++);\nfor (int g : new int[]{1000, 1000, 2000, 1000}) t.medir(g);\nSystem.out.println(n[0]);", expected: "3" }
    ]
  },
  {
    id: "ja-deshacer", title: "Deshacer y rehacer", topic: "Eventos", difficulty: "Difícil", lang: "java",
    description: "Completa `Editor`: `escribir` agrega texto al final, `deshacer` quita lo último que se escribió y `rehacer` lo vuelve a poner. Si no hay nada que deshacer o rehacer, no pasa nada. Al escribir algo nuevo, ya no se puede rehacer lo de antes.",
    starter: "class Editor {\n  // Tu código aquí\n\n  void escribir(String texto) {\n  }\n\n  void deshacer() {\n  }\n\n  void rehacer() {\n  }\n\n  String texto() {\n    return \"\";\n  }\n}",
    hints: [
      "Usa dos pilas: `Deque<String> hechas` y `Deque<String> deshechas`.",
      "`deshacer` pasa el último texto de una pila a la otra; `rehacer`, al revés. Comprueba antes `isEmpty()`.",
      "`escribir` vacía `deshechas`. Para el texto completo, recorre `hechas` desde el más viejo: `descendingIterator()`, o guarda con `addLast` y `pollLast`."
    ],
    explanation: "Con dos pilas, cada texto está siempre en una sola de ellas. Vaciar la segunda al escribir es lo que hacen todos los editores: ese futuro ya no existe.",
    solution: "class Editor {\n  private final Deque<String> hechas = new ArrayDeque<>();\n  private final Deque<String> deshechas = new ArrayDeque<>();\n\n  void escribir(String texto) {\n    hechas.addLast(texto);\n    deshechas.clear();\n  }\n\n  void deshacer() {\n    if (!hechas.isEmpty()) deshechas.addLast(hechas.pollLast());\n  }\n\n  void rehacer() {\n    if (!deshechas.isEmpty()) hechas.addLast(deshechas.pollLast());\n  }\n\n  String texto() {\n    return String.join(\"\", hechas);\n  }\n}",
    try: "Editor e = new Editor();\ne.escribir(\"Hola\");\ne.escribir(\", Ana\");\ne.deshacer();\nSystem.out.println(e.texto());",
    tests: [
      { text: "Deshacer", run: "Editor e = new Editor();\ne.escribir(\"Hola\");\ne.escribir(\", Ana\");\ne.deshacer();\nSystem.out.println(e.texto());", expected: "Hola" },
      { text: "Rehacer varias veces", run: "Editor e = new Editor();\nfor (String s : List.of(\"a\", \"b\", \"c\")) e.escribir(s);\ne.deshacer();\ne.deshacer();\ne.rehacer();\nSystem.out.println(e.texto());\ne.rehacer();\nSystem.out.println(e.texto());", expected: "ab\nabc" },
      { text: "Nada que deshacer", run: "Editor e = new Editor();\ne.deshacer();\ne.rehacer();\ne.escribir(\"x\");\nSystem.out.println(e.texto());", expected: "x" },
      { text: "Escribir borra lo deshecho", run: "Editor e = new Editor();\ne.escribir(\"a\");\ne.escribir(\"b\");\ne.deshacer();\ne.escribir(\"c\");\ne.rehacer();\nSystem.out.println(e.texto());", expected: "ac" }
    ]
  },
  {
    id: "ja-mayor-generico", title: "El mayor de cualquier cosa", topic: "Genéricos a fondo", difficulty: "Media",
    lang: "java",
    description: "Escribe `mayor`: recibe una lista de cualquier tipo que sepa compararse y devuelve el mayor dentro de un `Optional`, vacío si la lista no tiene nada. Si hay empate, el primero. Hazlo con un `for`, sin `Collections.max` ni streams.",
    starter: "static <T> Optional<T> mayor(List<T> datos) {\n  return null;\n}",
    hints: [
      "Con `<T>` no puedes comparar. Pídele a `T` que sepa hacerlo: `<T extends Comparable<T>>`.",
      "`a.compareTo(b)` da un número positivo si `a` es mayor.",
      "Empieza con `T mejor = null` y termina con `Optional.ofNullable(mejor)`."
    ],
    rules: [{ type: "forbid", pattern: "Collections|stream\\s*\\(", message: "Hazlo con un for, comparando con compareTo." }],
    explanation: "El límite `extends Comparable<T>` es un trato con quien llama: trae algo comparable y a cambio el método sirve para números, textos y fechas. `Optional` responde a la pregunta incómoda de la lista vacía.",
    solution: "static <T extends Comparable<T>> Optional<T> mayor(List<T> datos) {\n  T mejor = null;\n  for (T dato : datos) {\n    if (mejor == null || dato.compareTo(mejor) > 0) mejor = dato;\n  }\n  return Optional.ofNullable(mejor);\n}",
    try: "System.out.println(mayor(List.of(4, 9, 2)));\nSystem.out.println(mayor(List.of(\"pera\", \"uva\")));",
    tests: [
      { text: "Con números", run: "System.out.println(mayor(List.of(4, 9, 2)).get() + \" \" + mayor(List.of(-5, -2, -9)).get());", expected: "9 -2" },
      { text: "Con textos", run: "System.out.println(mayor(List.of(\"pera\", \"uva\", \"kiwi\")).get());", expected: "uva" },
      { text: "Lista vacía", run: "System.out.println(mayor(new ArrayList<Integer>()).isPresent());", expected: "false" },
      { text: "En un empate, el primero", run: "record Nota(String quien, int puntos) implements Comparable<Nota> {\n  public int compareTo(Nota o) { return Integer.compare(puntos, o.puntos); }\n}\nSystem.out.println(mayor(List.of(new Nota(\"Ana\", 7), new Nota(\"Eva\", 9), new Nota(\"Luis\", 9))).get().quien());", expected: "Eva" }
    ]
  },
  {
    id: "ja-pasar-datos", title: "De una lista a otra", topic: "Genéricos a fondo", difficulty: "Difícil",
    lang: "java",
    description: "Escribe `pasar`: agrega a `destino` los elementos de `origen` que cumplen la condición, en orden, y devuelve cuántos fueron. Tiene que servir también cuando las listas no son del mismo tipo: por ejemplo, de una `List<Integer>` a una `List<Number>`, con una condición sobre `Object`. No cambies `origen`.",
    starter: "static <T> int pasar(List<T> origen, List<T> destino, Predicate<T> condicion) {\n  return 0;\n}",
    hints: [
      "Por dentro es un `for` con un `if`. Lo que hay que cambiar es la firma.",
      "De `origen` se saca: `List<? extends T>`. En `destino` se pone: `List<? super T>`.",
      "La condición recibe un `T`: le sirve cualquiera que acepte algo más general, `Predicate<? super T>`."
    ],
    explanation: "Regla para recordar: `extends` donde se lee y `super` donde se escribe. Con `List<T>` en los dos lados, el método rechazaría combinaciones que son perfectamente seguras.",
    solution: "static <T> int pasar(List<? extends T> origen, List<? super T> destino, Predicate<? super T> condicion) {\n  int cuantos = 0;\n  for (T dato : origen) {\n    if (condicion.test(dato)) {\n      destino.add(dato);\n      cuantos++;\n    }\n  }\n  return cuantos;\n}",
    try: "List<Number> todos = new ArrayList<>();\nSystem.out.println(pasar(List.of(1, 2, 3), todos, n -> true));\nSystem.out.println(todos);",
    tests: [
      { text: "Del mismo tipo", run: "List<Integer> pares = new ArrayList<>(List.of(0));\nint n = pasar(List.of(1, 2, 3, 4), pares, x -> x % 2 == 0);\nSystem.out.println(n + \" \" + pares);", expected: "2 [0, 2, 4]" },
      { text: "De enteros a números", run: "List<Number> todos = new ArrayList<>(List.of(0.5));\nList<Integer> enteros = List.of(1, 2);\nint n = pasar(enteros, todos, x -> true);\nSystem.out.println(n + \" \" + todos);", expected: "2 [0.5, 1, 2]" },
      { text: "Con una condición más general", run: "Predicate<Object> corto = o -> o.toString().length() < 4;\nList<Object> cosas = new ArrayList<>();\nList<String> textos = List.of(\"sol\", \"luna\", \"mar\");\nint n = pasar(textos, cosas, corto);\nSystem.out.println(n + \" \" + cosas);", expected: "2 [sol, mar]" },
      { text: "Ninguno cumple", run: "List<String> d = new ArrayList<>();\nSystem.out.println(pasar(List.of(\"a\"), d, String::isEmpty) + \" \" + d);", expected: "0 []" }
    ]
  },
  {
    id: "ja-sala-chat", title: "El protocolo de un chat", topic: "Conexiones de red", difficulty: "Media",
    lang: "java",
    description: "Completa `Sala`, lo que piensa el servidor de un chat. `atender` recibe el número de conexión y una línea, y devuelve la respuesta:\n\n- `ENTRAR Ana`: guarda ese nombre para la conexión y responde `OK Hola, Ana`. Si el nombre está vacío o ya lo usa otra conexión, `ERROR Elige otro nombre`.\n- `DECIR texto`: responde `Ana: texto`. Si todavía no entró, `ERROR Primero ENTRAR`.\n- `SALIR`: libera el nombre y responde `OK Adiós`.\n- Cualquier otra cosa: `ERROR No entiendo`.\n\nLa orden puede llegar en minúsculas.",
    starter: "class Sala {\n  // Tu código aquí\n\n  String atender(int conexion, String linea) {\n    return \"\";\n  }\n}",
    hints: [
      "`linea.strip().split(\" \", 2)` separa la orden del resto, y el resto puede tener espacios. Si no hay resto, el array tiene un solo elemento.",
      "Un `Map<Integer, String>` guarda el nombre de cada conexión. `containsValue` dice si un nombre está en uso.",
      "Un `switch` con `toUpperCase()` elige qué hacer. Al salir, `nombres.remove(conexion)`."
    ],
    explanation: "Separar lo que se responde de la conexión permite probar el servidor sin red: son textos que entran y textos que salen. Lo que llega puede ser cualquier cosa, y por eso cada orden revisa sus datos.",
    solution: "class Sala {\n  private final Map<Integer, String> nombres = new HashMap<>();\n\n  String atender(int conexion, String linea) {\n    String[] partes = linea.strip().split(\" \", 2);\n    String resto = partes.length > 1 ? partes[1].strip() : \"\";\n    return switch (partes[0].toUpperCase()) {\n      case \"ENTRAR\" -> entrar(conexion, resto);\n      case \"DECIR\" -> nombres.containsKey(conexion)\n        ? nombres.get(conexion) + \": \" + resto\n        : \"ERROR Primero ENTRAR\";\n      case \"SALIR\" -> {\n        nombres.remove(conexion);\n        yield \"OK Adiós\";\n      }\n      default -> \"ERROR No entiendo\";\n    };\n  }\n\n  private String entrar(int conexion, String nombre) {\n    if (nombre.isEmpty() || nombres.containsValue(nombre)) return \"ERROR Elige otro nombre\";\n    nombres.put(conexion, nombre);\n    return \"OK Hola, \" + nombre;\n  }\n}",
    try: "Sala sala = new Sala();\nSystem.out.println(sala.atender(1, \"ENTRAR Ana\"));\nSystem.out.println(sala.atender(1, \"DECIR hola a todos\"));",
    tests: [
      { text: "Entrar y hablar", run: "Sala s = new Sala();\nSystem.out.println(s.atender(1, \"ENTRAR Ana\"));\nSystem.out.println(s.atender(1, \"DECIR hola a todos\"));", expected: "OK Hola, Ana\nAna: hola a todos" },
      { text: "Cada conexión tiene su nombre", run: "Sala s = new Sala();\ns.atender(1, \"ENTRAR Ana\");\ns.atender(2, \"ENTRAR Luis Alberto\");\nSystem.out.println(s.atender(1, \"DECIR yo\"));\nSystem.out.println(s.atender(2, \"DECIR yo\"));", expected: "Ana: yo\nLuis Alberto: yo" },
      { text: "Sin entrar no se puede hablar", run: "Sala s = new Sala();\ns.atender(1, \"ENTRAR Ana\");\nSystem.out.println(s.atender(2, \"DECIR hola\"));", expected: "ERROR Primero ENTRAR" },
      { text: "Un nombre repetido o vacío", run: "Sala s = new Sala();\ns.atender(1, \"ENTRAR Ana\");\nSystem.out.println(s.atender(2, \"ENTRAR Ana\"));\nSystem.out.println(s.atender(2, \"ENTRAR\"));\nSystem.out.println(s.atender(2, \"DECIR x\"));", expected: "ERROR Elige otro nombre\nERROR Elige otro nombre\nERROR Primero ENTRAR" },
      { text: "Al salir se libera el nombre", run: "Sala s = new Sala();\ns.atender(1, \"ENTRAR Ana\");\nSystem.out.println(s.atender(1, \"SALIR\"));\nSystem.out.println(s.atender(2, \"ENTRAR Ana\"));\nSystem.out.println(s.atender(1, \"DECIR x\"));", expected: "OK Adiós\nOK Hola, Ana\nERROR Primero ENTRAR" },
      { text: "Minúsculas y órdenes raras", run: "Sala s = new Sala();\nSystem.out.println(s.atender(1, \"  entrar Eva \"));\nSystem.out.println(s.atender(1, \"BORRAR todo\"));\nSystem.out.println(s.atender(1, \"\"));", expected: "OK Hola, Eva\nERROR No entiendo\nERROR No entiendo" }
    ]
  },
  {
    id: "ja-difundir", title: "Avisar a todos los conectados", topic: "Conexiones de red", difficulty: "Difícil",
    lang: "java",
    description: "Completa `Difusor`. Cada conexión se registra con `conectar` y un `Consumer<String>` que le manda un texto. `difundir(autor, texto)` se lo manda a todos menos al autor, en el orden en que llegaron, y devuelve a cuántos les llegó. Si mandarle a uno lanza una excepción, se cortó: se lo quita y los demás lo reciben igual. Se usa desde varios hilos a la vez.",
    starter: "class Difusor {\n  // Tu código aquí\n\n  void conectar(Consumer<String> cliente) {\n  }\n\n  int difundir(Consumer<String> autor, String texto) {\n    return 0;\n  }\n\n  int cuantos() {\n    return 0;\n  }\n}",
    hints: [
      "Quitar de un `ArrayList` mientras lo recorres lanza un error, y con varios hilos puede romperse. `CopyOnWriteArrayList` resuelve las dos cosas.",
      "El `try` va dentro del `for`, alrededor de cada envío: así un fallo no corta a los demás.",
      "Para saltear al autor compara con `==`: es el mismo objeto, no uno parecido."
    ],
    explanation: "En una red, que alguien se vaya sin avisar es lo normal, no un caso raro. `CopyOnWriteArrayList` recorre una foto de la lista: es ideal cuando se lee mucho y se cambia poco, como aquí.",
    solution: "class Difusor {\n  private final List<Consumer<String>> clientes = new CopyOnWriteArrayList<>();\n\n  void conectar(Consumer<String> cliente) {\n    clientes.add(cliente);\n  }\n\n  int difundir(Consumer<String> autor, String texto) {\n    int llego = 0;\n    for (Consumer<String> cliente : clientes) {\n      if (cliente == autor) continue;\n      try {\n        cliente.accept(texto);\n        llego++;\n      } catch (RuntimeException e) {\n        clientes.remove(cliente);\n      }\n    }\n    return llego;\n  }\n\n  int cuantos() {\n    return clientes.size();\n  }\n}",
    try: "Difusor d = new Difusor();\nConsumer<String> ana = t -> System.out.println(\"Ana recibe \" + t);\nd.conectar(ana);\nd.conectar(t -> System.out.println(\"Luis recibe \" + t));\nd.difundir(ana, \"hola\");",
    tests: [
      { text: "A todos menos al autor", run: "Difusor d = new Difusor();\nConsumer<String> ana = t -> System.out.println(\"Ana: \" + t);\nd.conectar(ana);\nd.conectar(t -> System.out.println(\"Luis: \" + t));\nd.conectar(t -> System.out.println(\"Eva: \" + t));\nSystem.out.println(d.difundir(ana, \"hola\"));", expected: "Luis: hola\nEva: hola\n2" },
      { text: "Quien se cortó no frena a los demás", run: "Difusor d = new Difusor();\nd.conectar(t -> { throw new IllegalStateException(\"cortado\"); });\nd.conectar(t -> System.out.println(\"Eva: \" + t));\nSystem.out.println(d.difundir(null, \"uno\") + \" \" + d.cuantos());\nSystem.out.println(d.difundir(null, \"dos\"));", expected: "Eva: uno\n1 1\nEva: dos\n1" },
      { text: "Alguien se conecta mientras se difunde", run: "Difusor d = new Difusor();\nd.conectar(t -> d.conectar(x -> System.out.println(\"nuevo: \" + x)));\nSystem.out.println(d.difundir(null, \"uno\"));\nSystem.out.println(d.cuantos());", expected: "1\n2" },
      { text: "Desde varios hilos no se pierde nadie", run: "Difusor d = new Difusor();\nList<Thread> hilos = new ArrayList<>();\nfor (int i = 0; i < 8; i++) {\n  Thread h = new Thread(() -> { for (int k = 0; k < 200; k++) d.conectar(t -> {}); });\n  hilos.add(h);\n  h.start();\n}\nfor (Thread h : hilos) h.join();\nSystem.out.println(d.cuantos() + \" \" + d.difundir(null, \"x\"));", expected: "1600 1600" },
      { text: "Sin nadie conectado", run: "System.out.println(new Difusor().difundir(null, \"hola\"));", expected: "0" }
    ]
  },
  {
    id: "ja-acomodar", title: "Acomodar botones en filas", topic: "Dibujar en una ventana", difficulty: "Media",
    lang: "java",
    description: "Es lo que hace `FlowLayout`. Escribe `acomodar`: recibe el ancho de cada botón, el ancho total y el espacio que va entre dos botones, y devuelve dónde queda cada uno. Se ponen de izquierda a derecha desde `x` 0. Si uno no entra en la fila, pasa a la siguiente, a `x` 0. Un botón más ancho que el total va solo en su fila.",
    starter: "record Lugar(int fila, int x) {}\n\nstatic List<Lugar> acomodar(List<Integer> anchos, int total, int espacio) {\n  return null;\n}",
    hints: [
      "Recorre los anchos llevando dos variables: la fila y la `x` donde iría el próximo.",
      "No entra si `x + ancho > total`. Pero si `x` es 0 ya está en una fila vacía: se queda ahí aunque se pase.",
      "Después de poner uno, la próxima `x` es `x + ancho + espacio`."
    ],
    explanation: "El espacio se suma después de cada botón, así que el último no deja un hueco que cuente para decidir. La condición `x > 0` es la que evita filas vacías con un botón enorme.",
    solution: "record Lugar(int fila, int x) {}\n\nstatic List<Lugar> acomodar(List<Integer> anchos, int total, int espacio) {\n  List<Lugar> lugares = new ArrayList<>();\n  int fila = 0, x = 0;\n  for (int ancho : anchos) {\n    if (x > 0 && x + ancho > total) {\n      fila++;\n      x = 0;\n    }\n    lugares.add(new Lugar(fila, x));\n    x += ancho + espacio;\n  }\n  return lugares;\n}",
    try: "System.out.println(acomodar(List.of(80, 60, 90), 200, 10));",
    tests: [
      { text: "Los que entran van en la misma fila", run: "System.out.println(acomodar(List.of(80, 60, 90), 200, 10));", expected: "[Lugar[fila=0, x=0], Lugar[fila=0, x=90], Lugar[fila=1, x=0]]" },
      { text: "Justo en el borde, entra", run: "System.out.println(acomodar(List.of(95, 95, 10), 200, 10));", expected: "[Lugar[fila=0, x=0], Lugar[fila=0, x=105], Lugar[fila=1, x=0]]" },
      { text: "Uno más ancho que todo", run: "System.out.println(acomodar(List.of(300, 50, 300, 50), 200, 10));", expected: "[Lugar[fila=0, x=0], Lugar[fila=1, x=0], Lugar[fila=2, x=0], Lugar[fila=3, x=0]]" },
      { text: "Sin espacio y sin botones", run: "System.out.println(acomodar(List.of(100, 100, 1), 200, 0));\nSystem.out.println(acomodar(List.of(), 200, 10));", expected: "[Lugar[fila=0, x=0], Lugar[fila=0, x=100], Lugar[fila=1, x=0]]\n[]" }
    ]
  },
  {
    id: "ja-mini-junit", title: "Tu propio JUnit", topic: "Paquetes, JAR y tests", difficulty: "Media",
    lang: "java",
    description: "Completa `Comprobador`. `probar` ejecuta un test: si no lanza nada, pasó; si lanza cualquier cosa, falló, y los demás tienen que poder seguir. `informe` devuelve una línea por test en el orden en que corrieron, `✓ nombre` o `✗ nombre: mensaje`, y al final `2 de 3`. `igual` lanza un `AssertionError` con `esperaba 4 y dio 5` si los dos valores no son iguales; tiene que aceptar `null`.",
    starter: "class Comprobador {\n  // Tu código aquí\n\n  void probar(String nombre, Runnable test) {\n  }\n\n  String informe() {\n    return \"\";\n  }\n\n  static void igual(Object espero, Object dio) {\n  }\n}",
    hints: [
      "`AssertionError` no es una `Exception`: es un `Error`. Para atrapar las dos hace falta `catch (Throwable e)`.",
      "`Objects.equals(a, b)` compara sin fallar con `null`.",
      "Guarda las líneas en una lista y cuenta los que pasaron. `String.join(\"\\n\", lineas)` las une."
    ],
    explanation: "Un buen informe muestra todo lo que está roto de una vez. Por eso cada test corre en su propio `try`, y por eso se atrapa `Throwable`: también un `NullPointerException` del código probado es un test que falló.",
    solution: "class Comprobador {\n  private final List<String> lineas = new ArrayList<>();\n  private int bien = 0;\n\n  void probar(String nombre, Runnable test) {\n    try {\n      test.run();\n      bien++;\n      lineas.add(\"✓ \" + nombre);\n    } catch (Throwable e) {\n      lineas.add(\"✗ \" + nombre + \": \" + e.getMessage());\n    }\n  }\n\n  String informe() {\n    List<String> todo = new ArrayList<>(lineas);\n    todo.add(bien + \" de \" + lineas.size());\n    return String.join(\"\\n\", todo);\n  }\n\n  static void igual(Object espero, Object dio) {\n    if (!Objects.equals(espero, dio)) throw new AssertionError(\"esperaba \" + espero + \" y dio \" + dio);\n  }\n}",
    try: "Comprobador p = new Comprobador();\np.probar(\"suma\", () -> Comprobador.igual(4, 2 + 2));\np.probar(\"resta\", () -> Comprobador.igual(4, 9 - 4));\nSystem.out.println(p.informe());",
    tests: [
      { text: "Pasan y fallan", run: "Comprobador p = new Comprobador();\np.probar(\"suma\", () -> Comprobador.igual(4, 2 + 2));\np.probar(\"resta\", () -> Comprobador.igual(4, 9 - 4));\nSystem.out.println(p.informe());", expected: "✓ suma\n✗ resta: esperaba 4 y dio 5\n1 de 2" },
      { text: "Un error cualquiera también es un fallo", run: "Comprobador p = new Comprobador();\np.probar(\"rompe\", () -> { throw new IllegalStateException(\"sin caja\"); });\np.probar(\"sigue\", () -> {});\nSystem.out.println(p.informe());", expected: "✗ rompe: sin caja\n✓ sigue\n1 de 2" },
      { text: "Con null", run: "Comprobador p = new Comprobador();\np.probar(\"a\", () -> Comprobador.igual(null, null));\np.probar(\"b\", () -> Comprobador.igual(null, 1));\np.probar(\"c\", () -> Comprobador.igual(\"x\", null));\nSystem.out.println(p.informe());", expected: "✓ a\n✗ b: esperaba null y dio 1\n✗ c: esperaba x y dio null\n1 de 3" },
      { text: "Compara el contenido, no el objeto", run: "Comprobador p = new Comprobador();\np.probar(\"listas\", () -> Comprobador.igual(List.of(1, 2), new ArrayList<>(List.of(1, 2))));\nSystem.out.println(p.informe());", expected: "✓ listas\n1 de 1" },
      { text: "Sin tests", run: "System.out.println(new Comprobador().informe());", expected: "0 de 0" }
    ]
  }
].map(e => ({ ...e, fn: "", example: "" })));
