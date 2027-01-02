"use strict";
/* Ruta de aprendizaje. Cada tema tiene una lección corta y los ids de sus
   ejercicios (archivos exercises*.js). lang indica el
   lenguaje de los ejemplos, para los colores. Los temas sin ejercicios se marcan a mano. groups pone un
   subtítulo antes de un tema. */

const RUTA = [
  {
    id: "html", stage: "Etapa 1 · HTML y CSS",
    goal: "Construir una página: primero su contenido y después su aspecto.",
    topics: [
      {
        id: "html-estructura", title: "Etiquetas y estructura", lang: "html",
        lesson: "HTML es el esqueleto de una página: con etiquetas le dices al navegador qué es cada parte, como título, párrafo o lista. Así el contenido tiene sentido para usuarios y tecnologías de accesibilidad. Después de esta lección sabrás estructurar texto con `h1‑h6`, `p`, `ul`, `ol` y `li`, anidar listas y cerrar etiquetas correctamente.",
        code: "<h1>Receta de pan</h1>\n<h2>Ingredientes</h2>\n<ul>\n  <li>Harina</li>\n  <li>Agua</li>\n</ul>",
        exercises: ["html-presentacion", "html-lista", "html-anidar"]
      },
      {
        id: "html-enlaces", title: "Enlaces e imágenes", lang: "html",
        lesson: "Los enlaces (`a`) y las imágenes (`img`) son los puentes visuales de la web: los enlaces conectan una página con otra o con acciones como enviar un correo, y las imágenes aportan contenido visual. Aprenderás a crear enlaces claros y accesibles, a usar atributos como `href`, `src` y `alt`, y a evitar errores comunes para que tus usuarios siempre sepan a dónde van y qué representa cada imagen.",
        code: "<a href=\"/horario\">Ver el horario</a>\n\n<img src=\"foto.svg\" alt=\"Montañas verdes\"\n  width=\"320\" height=\"200\">",
        exercises: ["html-enlace", "html-imagen"]
      },
      {
        id: "html-semantica", title: "Etiquetas con significado", lang: "html",
        lesson: "Aprende a usar etiquetas HTML semánticas como `header`, `main` y `article` para darle estructura real a tus páginas. En lugar de usar solo `div`, estas etiquetas explican a navegadores y lectores de pantalla qué es cada parte del contenido. Al final, crearás páginas accesibles, organizadas y fáciles de mantener para cualquier usuario.",
        code: "<header>\n  <nav><a href=\"/\">Inicio</a></nav>\n</header>\n<main>\n  <h1>Noticias</h1>\n  <article>…</article>\n</main>\n<footer>Contacto</footer>",
        exercises: ["html-pagina", "html-articulo", "html-boton", "html-tabla-semantica", "html-acordeon-nativo"]
      },
      {
        id: "html-formularios", title: "Formularios", lang: "html",
        lesson: "En los formularios HTML cada campo se acompaña de una etiqueta `label` que facilita su identificación y accesibilidad. El atributo `type` adapta el teclado y la validación, mientras que los grupos de `radio` o `select` permiten elegir opciones. Al final, un `button` envía el formulario, salvo que se indique `type=\"button\"`. Con esto aprenderás a crear formularios claros, accesibles y funcionales.",
        code: "<form>\n  <label for=\"correo\">Correo</label>\n  <input id=\"correo\" type=\"email\" required>\n  <button>Enviar</button>\n</form>",
        exercises: ["html-campo", "html-registro", "html-opciones"]
      },
      {
        id: "css-selectores", title: "CSS: selectores y cascada", lang: "css",
        lesson: "Los selectores de CSS son la forma de decirle al navegador a qué elementos del HTML le vas a aplicar estilos. Sirven para cambiar colores, tipografías, márgenes y mucho más, resolviendo el problema de presentar la información de manera visualmente atractiva. Al terminar la lección sabrás elegir elementos con precisión, controlar la cascada y evitar conflictos entre reglas.",
        code: "p { color: #10272b; }\n.aviso { border-left: 4px solid orange; }\nnav a { font-weight: bold; }",
        exercises: ["css-colores", "css-clase", "css-dentro"]
      },
      {
        id: "css-caja", title: "El modelo de caja", lang: "css",
        lesson: "El modelo de caja es la forma en que el navegador representa cualquier elemento como un rectángulo compuesto por contenido, relleno, borde y margen. Sirve para controlar el espacio que ocupa y cómo se separa de otros elementos. Al terminar, sabrás medir cajas, usar `box-sizing`, centrar columnas con `max-width` y `margin:auto`, y evitar colapsos de márgenes.",
        code: "* { box-sizing: border-box; }\n\n.columna {\n  max-width: 600px;\n  margin: 0 auto;\n  padding: 16px;\n}",
        exercises: ["css-tarjeta", "css-ancho-total", "css-centrar-columna"]
      },
      {
        id: "css-texto", title: "Texto, colores y variables", lang: "css",
        lesson: "En esta lección aprenderás a crear textos legibles y atractivos con CSS: elegir tamaños y espaciado adecuados, usar unidades que respeten la configuración del usuario, gestionar colores con variables y garantizar contraste suficiente. Al finalizar, podrás diseñar interfaces accesibles y visualmente coherentes.",
        code: ":root { --marca: #0a706b; }\n\np {\n  font-size: 1.125rem;\n  line-height: 1.6;\n  max-width: 60ch;\n}\nh1 { color: var(--marca); }",
        exercises: ["css-lectura", "css-variables", "css-variables-tema"]
      },
      {
        id: "css-flex", title: "Flexbox", lang: "css",
        lesson: "Flexbox es un modelo de diseño que permite organizar los elementos hijos de un contenedor en filas o columnas de forma flexible. Sirve para crear interfaces que se adapten a cualquier pantalla, distribuyendo y alineando los componentes sin cálculos manuales. Al terminar la lección sabrás colocar elementos en fila, alinearlos, repartir el espacio libre y hacer que se envuelvan en nuevas líneas cuando sea necesario.",
        code: ".barra {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n}",
        exercises: ["css-menu", "css-centrar", "css-buscador"]
      },
      {
        id: "css-grid", title: "Grid", lang: "css",
        lesson: "Grid organiza elementos en filas y columnas simultáneas, resolviendo el diseño de páginas complejas sin esfuerzo. Aprenderás a usar `fr` y `repeat` para crear layouts responsivos que se adaptan solos a cualquier pantalla, logrando una estructura ordenada y flexible.",
        code: ".galeria {\n  display: grid;\n  grid-template-columns:\n    repeat(auto-fill, minmax(140px, 1fr));\n  gap: 12px;\n}",
        exercises: ["css-dos-columnas", "css-galeria", "css-lateral", "css-grid-galeria"]
      },
      {
        id: "css-adaptable", title: "Diseño adaptable", lang: "css",
        lesson: "El diseño adaptable permite que una página web se vea bien en cualquier dispositivo, ajustando estilos según el ancho de la pantalla. Con media queries, tamaños flexibles y límites seguros, evitas desbordes y mantienes la legibilidad. Al terminar, sabrás crear sitios que funcionan sin problemas en móviles y ordenadores.",
        code: ".planes { display: grid; gap: 12px; }\n\n@media (min-width: 600px) {\n  .planes {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}\n\nimg { max-width: 100%; height: auto; }",
        exercises: ["css-media", "css-imagen", "css-desborde"]
      },
      {
        id: "css-estados", title: "Estados y transiciones", lang: "css",
        lesson: "Las pseudoclases `:hover`, `:active` y `:focus-visible` hacen que los elementos respondan al ratón, al toque y al teclado. Con `transition` esos cambios se vuelven suaves, creando interfaces accesibles y fluidas. Al terminar la lección podrás diseñar componentes que reaccionen de forma natural a cada interacción y respeten las preferencias de movimiento y color del usuario.",
        code: "button { transition: transform 200ms; }\nbutton:active { transform: scale(0.95); }\n\n:focus-visible {\n  outline: 3px solid #0b63c4;\n}",
        exercises: ["css-boton-vivo", "css-foco"]
      },
      {
        id: "web-integrada", title: "Web completa: HTML + CSS + JS", lang: "html",
        lesson: "En proyectos reales HTML, CSS y JavaScript trabajan juntos: HTML aporta la estructura semántica, CSS controla los estilos y estados visuales mediante clases, y JavaScript escucha eventos del usuario para actualizar el DOM. En estos desafíos editarás los tres archivos (`index.html`, `styles.css` y `app.js`) en pestañas dentro del mismo IDE.",
        code: "<button id=\"tema\">Modo oscuro</button>\n<style>.oscuro { background: #141824; color: #fff; }</style>\n<script>tema.onclick = () => document.body.classList.toggle(\"oscuro\");</script>",
        exercises: ["web-interruptor", "web-contador", "web-tarjeta-perfil", "web-validador", "web-pestanas", "web-filtro-lista", "web-acordeon", "web-modal", "web-carrito-mini", "web-notas"]
      }
    ]
  },
  {
    id: "js", stage: "Etapa 2 · JavaScript",
    goal: "Dominar el lenguaje y después entender qué pasa por dentro.",
    groups: { variables: "Lo básico", conversion: "A fondo", canvas: "El navegador a fondo" },
    projects: ["tareas", "memoria", "buscador", "pixel", "lenguaje", "robot", "charlas", "plataformas"],
    topics: [
      {
        id: "variables", title: "Variables, tipos y operadores",
        lesson: "Aprende a gestionar datos en JavaScript usando variables con `const` y `let`, y a manipular números, textos y fechas. Dominarás operadores aritméticos, conversiones de tipo y funciones de `Math` para evitar errores comunes. Al terminar, podrás escribir código robusto que procesa información real, como calcular totales, validar entradas de formularios y medir intervalos de tiempo con precisión.",
        code: "const precio = 10;\nlet total = precio * 3;   // 30\ntotal += 5;               // 35\ntypeof total;             // \"number\"\n17 % 5;                   // 2\nNumber(\"42\") + 1;         // 43",
        exercises: ["temperatura", "intercambiar", "dividir-cuenta", "suma-digitos", "dias-entre"]
      },
      {
        id: "condicionales", title: "Condicionales y bucles",
        lesson: "Los condicionales y bucles son herramientas que permiten que tu programa tome decisiones y repita acciones según necesites. Con `if/else` eliges caminos según condiciones, y con `for`, `while` o `for...of` repites código hasta cumplir un objetivo. Al terminar esta lección sabrás combinar condiciones, recorrer colecciones y controlar la ejecución con `return`, `break` y `continue`.",
        code: "for (const n of [3, 8, 5]) {\n  if (n % 2 === 0) console.log(n, \"es par\");\n  else console.log(n, \"es impar\");\n}\n\nfor (let i = 0; i < 3; i++) {\n  console.log(i); // 0, 1, 2\n}",
        exercises: ["suma-pares", "bisiesto", "fizzbuzz", "numero-mayor", "buscar-indice", "factorial", "rango", "segundo-mayor"]
      },
      {
        id: "switch", title: "switch y do…while",
        lesson: "El `switch` permite comparar un valor con varios casos de forma clara, evitando largas cadenas de `else if`. Cuando el valor coincide, se ejecuta el bloque correspondiente y, si falta `break`, el flujo continúa con los siguientes casos. El bucle `do…while` garantiza al menos una ejecución antes de comprobar la condición, útil cuando el proceso inicial debe ocurrir siempre. Con estos conceptos podrás organizar flujos de decisión y bucles de manera más legible y controlada.",
        code: "switch (tecla) {\n  case \"ArrowUp\":\n  case \"w\":\n    subir();\n    break;\n  default:\n    esperar();\n}\n\ndo {\n  n = Math.floor(n / 10);\n} while (n > 0);",
        exercises: ["mover-ficha", "a-binario"]
      },
      {
        id: "funciones", title: "Funciones y arrow functions",
        lesson: "En esta lección aprenderás a crear y usar funciones en JavaScript, desde la sintaxis clásica hasta las arrow functions, pasando por valores por defecto, callbacks y closures. Entenderás cómo las funciones pueden ser valores, cómo memorizar datos privados y cómo reutilizar resultados con un `Map`. Al terminar, podrás diseñar funciones flexibles, anidar funciones, pasar funciones como argumentos y optimizar cálculos repetidos.",
        code: "const doble = n => n * 2;\n[1, 2, 3].map(doble); // [2, 4, 6]\n\nfunction saludador(saludo) {\n  return nombre => `${saludo}, ${nombre}`;\n}\nsaludador(\"Hola\")(\"Ana\"); // \"Hola, Ana\"",
        exercises: ["aplicar-operacion", "contador", "mi-map", "componer", "memoizar"]
      },
      {
        id: "arrays", title: "Arrays: map, filter, reduce",
        lesson: "Los métodos `map`, `filter` y `reduce` son herramientas para trabajar con arrays sin alterar el original. `map` crea uno nuevo transformando cada elemento, `filter` selecciona solo los que cumplen una condición y `reduce` combina todos los valores en uno solo. Con ellos podrás procesar listas de datos de forma declarativa y segura, manteniendo intactas tus estructuras originales.",
        code: "const notas = [4, 9, 7];\nnotas.map(n => n + 1);          // [5, 10, 8]\nnotas.filter(n => n >= 7);      // [9, 7]\nnotas.reduce((a, n) => a + n, 0); // 20\n[...notas].sort((a, b) => a - b); // [4, 7, 9]",
        exercises: ["filtrar-positivos", "suma-cuadrados", "promedio", "sin-duplicados", "aplanar", "ordenar-longitud", "interseccion", "rotar-array", "mover-ceros", "aplanar-profundo", "rotar-matriz"]
      },
      {
        id: "objetos", title: "Objetos y destructuring",
        lesson: "Un objeto es una colección de datos etiquetados que se manejan como una sola entidad. Permite agrupar información relacionada y acceder a ella de forma directa o dinámica. Con el destructuring puedes extraer esas propiedades a variables rápidamente y con valores por defecto, facilitando la manipulación de datos complejos.",
        code: "const user = { nombre: \"Ana\", edad: 30 };\nconst { nombre, pais = \"Perú\" } = user;\n\nconst clave = \"edad\";\nuser[clave]; // 30\n\nfor (const [k, v] of Object.entries(user)) {\n  console.log(k, v);\n}",
        exercises: ["presentar", "frecuencia", "pares-impares", "carrito", "invertir-objeto", "agrupar-por", "clonar"]
      },
      {
        id: "strings", title: "Strings y métodos útiles",
        lesson: "En esta lección aprenderás que los strings son inmutables y cada método devuelve un nuevo texto. Descubrirás cómo usar `split`, `join` y plantillas literales para manipular y crear cadenas de forma sencilla, lo que te permitirá procesar textos y generar salidas formateadas con confianza.",
        code: "const frase = \"  Hola Mundo \";\nfrase.trim().toLowerCase();   // \"hola mundo\"\n\"a-b-c\".split(\"-\");           // [\"a\", \"b\", \"c\"]\n[\"a\", \"b\"].join(\"+\");         // \"a+b\"\n\"hola\".slice(1, 3);           // \"ol\"\n`Total: ${2 + 3}`;            // \"Total: 5\"",
        exercises: ["contar-vocales", "invertir-texto", "contar-palabras", "es-palindromo", "capitalizar", "anagrama", "primera-no-repetida", "slug", "comprimir", "romanos", "cesar"]
      },
      {
        id: "colecciones", title: "Map y Set",
        lesson: "Un `Set` almacena valores únicos y permite saber al instante si un elemento está presente; un `Map` enlaza cualquier tipo de clave con su valor, conserva el orden de inserción y conoce su tamaño. Con ellos podrás eliminar duplicados, hacer búsquedas rápidas y crear diccionarios dinámicos que crecen según necesites.",
        code: "const vistos = new Set([1, 2, 2]);\nvistos.size;     // 2\nvistos.has(2);   // true\n\nconst edades = new Map();\nedades.set(\"Ana\", 30);\nedades.get(\"Ana\"); // 30\n\nfor (const [nombre, edad] of edades) {\n  console.log(nombre, edad);\n}",
        exercises: ["diferencia", "mas-frecuente", "cache-lru"]
      },
      {
        id: "algoritmos", title: "Resolver problemas (algoritmos)",
        lesson: "En esta etapa aprendes a diseñar y optimizar algoritmos en JavaScript. Entiendes cómo elegir la estructura de datos adecuada y cómo medir el esfuerzo computacional. Al finalizar, podrás resolver problemas de forma eficiente, evitando bucles innecesarios y aplicando técnicas como búsqueda binaria y estructuras de pila.",
        code: "// ¿Hay repetidos? Una sola pasada:\nfunction hayRepetidos(items) {\n  const vistos = new Set();\n  for (const x of items) {\n    if (vistos.has(x)) return true;\n    vistos.add(x);\n  }\n  return false;\n}",
        exercises: ["es-primo", "fibonacci", "mcd", "parentesis", "dos-sumas", "busqueda-binaria", "fusionar", "suma-maxima", "sin-repetir", "permutaciones"]
      },
      {
        id: "recursion", title: "Recursión",
        lesson: "La recursión es una técnica donde una función se llama a sí misma con una versión más pequeña del mismo problema. Sirve para resolver estructuras anidadas como carpetas dentro de carpetas o hilos de comentarios, donde no sabes cuántos niveles habrá. Al terminar la lección podrás escribir funciones recursivas, identificar su caso base y usar la llamada interna para procesar datos jerárquicos.",
        code: "function sumar(lista) {\n  if (lista.length === 0) return 0;      // caso base\n  const [primero, ...resto] = lista;\n  return primero + sumar(resto);         // paso\n}\n\nsumar([1, 2, 3]);\n// 1 + sumar([2, 3])\n// 1 + 2 + sumar([3])\n// 1 + 2 + 3 + 0",
        exercises: ["cuenta-atras", "contar-archivos", "combinaciones"]
      },
      {
        id: "clases", title: "Clases y objetos",
        lesson: "Una clase es como el plano de un objeto: define qué propiedades y comportamientos tendrá. Sirve para crear muchas instancias con la misma estructura sin repetir código, y permite encapsular datos, calcular valores y heredar funcionalidades. Al terminar la lección podrás diseñar tus propias clases, proteger atributos, usar getters, extender otras clases y manejar errores de forma segura.",
        code: "class Producto {\n  #precio;\n\n  constructor(nombre, precio) {\n    this.nombre = nombre;\n    this.#precio = precio;\n  }\n\n  get etiqueta() {\n    return `${this.nombre}: $${this.#precio}`;\n  }\n}\n\nnew Producto(\"Café\", 10).etiqueta; // \"Café: $10\"",
        exercises: ["clase-rectangulo", "clase-pila", "clase-cuenta", "clase-animales"]
      },
      {
        id: "errores", title: "Errores y depuración",
        lesson: "Los errores en JavaScript son señales de que algo no funcionó como esperabas. Aprenderás a leer mensajes de error, atraparlos con try/catch y lanzarlos con throw para controlar el flujo. Al finalizar, sabrás depurar problemas comunes y manejar excepciones de forma segura en tus aplicaciones.",
        code: "function edadValida(edad) {\n  if (edad < 0) throw new Error(\"Edad inválida\");\n  return edad;\n}\n\ntry {\n  edadValida(-1);\n} catch (e) {\n  console.log(e.message); // \"Edad inválida\"\n}",
        exercises: ["dividir", "leer-ciudad", "parsear-json", "validar-edad", "con-limpieza", "validar-todos", "error-propio"]
      },
      {
        id: "regex", title: "Expresiones regulares",
        lesson: "Una expresión regular es una forma compacta de describir patrones de texto. Sirve para buscar, validar o transformar cadenas sin escribir cada coincidencia a mano, útil para validar correos, extraer números o reformatear fechas. Al terminar podrás crear patrones, usar cuantificadores, anclas y grupos para manipular textos de forma eficaz.",
        code: "/^\\d{4}-\\d{2}$/.test(\"2026-12\");   // true\n\n\"a1b22\".replace(/\\d+/g, \"#\");     // \"a#b#\"\n\nconst precios = \"$10 y $25\";\n[...precios.matchAll(/\\$(\\d+)/g)].map(m => m[1]);\n// [\"10\", \"25\"]",
        exercises: ["es-pin", "hashtags", "ocultar-correo"]
      },
      {
        id: "async", title: "Fetch y promesas (async/await)",
        lesson: "Una promesa es como una promesa de entrega: devuelve un valor en el futuro. Con `async/await` puedes escribir código que parece síncrono, esperando la respuesta sin bloquear la ejecución. Aprenderás a manejar errores, a lanzar varias peticiones al mismo tiempo y a evitar errores comunes de bucles asíncronos.",
        code: "async function cargar(url) {\n  const respuesta = await fetch(url);\n  if (!respuesta.ok) {\n    throw new Error(\"HTTP \" + respuesta.status);\n  }\n  return respuesta.json();\n}",
        exercises: ["esperar", "nombre-async", "en-orden", "solo-exitosos", "cargar-todos", "reintentar", "tiempo-limite", "en-tandas"]
      },
      {
        id: "dom", title: "DOM y eventos",
        lesson: "El DOM es la representación estructurada de la página que JavaScript puede leer y modificar. Sirve para conectar la lógica del programa con lo que ve el usuario, como cambiar textos, crear listas o responder a clics. Al terminar la lección sabrás buscar elementos, escuchar eventos, leer y escribir valores, crear nodos y manejar clases y atributos de forma segura.",
        code: "const boton = document.querySelector(\"#sumar\");\nconst salida = document.querySelector(\"#total\");\nlet total = 0;\n\nboton.addEventListener(\"click\", () => {\n  total++;\n  salida.textContent = total;\n});",
        exercises: ["dom-saludo", "dom-contador", "dom-letras", "dom-lista", "dom-formulario", "dom-filtrar", "dom-pestanas", "dom-tabla", "dom-delegacion", "dom-cargar"]
      },
      {
        id: "modulos", title: "Módulos ES",
        lesson: "En esta lección aprenderás a organizar tu código JavaScript usando módulos ES. Los módulos te permiten dividir la lógica en archivos, exportar solo lo necesario y mantener el resto privado, lo que facilita el mantenimiento y evita conflictos de nombres. Al terminar, podrás crear, importar y exportar funciones, constantes y valores predeterminados de forma clara y segura.",
        code: "// matematica.js\nexport const PI = 3.14159;\nexport function area(radio) {\n  return PI * radio ** 2;\n}\n\n// main.js\nimport { area } from \"./matematica.js\";\narea(2); // 12.56636",
        exercises: ["js-modulos-registro"]
      },
      {
        id: "conversion", title: "Conversión de tipos",
        lesson: "JavaScript convierte los valores cuando una operación recibe un tipo que no espera. El signo + junta si hay un texto; los demás operadores pasan a número. Cuentan como falsos 0, \"\", null, undefined, NaN y false. Para un valor por defecto, ?? respeta el 0 y el texto vacío; || no.",
        code: "\"5\" + 1;  // \"51\"\n\"5\" - 1;  // 4\n0 || 10;  // 10\n0 ?? 10;  // 0\nNumber(\"\"); // 0",
        exercises: ["a-numero", "sumar-mezcla"]
      },
      {
        id: "alcance", title: "Alcance y this",
        lesson: "El alcance determina dónde una variable puede usarse, y el valor de `this` depende de cómo se llama una función. Entender estos conceptos te permite controlar el contexto de ejecución, evitar errores comunes y escribir código más seguro y organizado.",
        code: "const reloj = {\n  hora: 8,\n  ver() { return this.hora; }\n};\n\nsetTimeout(reloj.ver, 0);         // pierde this\nsetTimeout(() => reloj.ver(), 0); // bien",
        exercises: ["una-vez", "atar"]
      },
      {
        id: "prototipos", title: "Prototipos",
        lesson: "Los prototipos son la forma en que JavaScript permite que los objetos compartan comportamiento sin duplicarlo. Cuando una propiedad no está en el objeto, el motor la busca en su prototipo y sigue subiendo hasta llegar al final de la cadena. Con este mecanismo podrás crear objetos que hereden métodos y datos, entender cuándo una propiedad es propia o heredada y evitar errores comunes al manipular prototipos.",
        code: "const base = { ruedas: 4 };\nconst auto = Object.create(base);\n\nauto.ruedas;                   // 4\nObject.hasOwn(auto, \"ruedas\"); // false",
        exercises: ["contar-seguro", "saltos-cadena"]
      },
      {
        id: "funcional", title: "Programación funcional",
        lesson: "Aprenderás a escribir funciones puras que no alteran datos externos, facilitando el debugging y la reutilización. En lugar de modificar objetos, crearás copias inmutables. Descubrirás cómo componer funciones pequeñas y manejar suscripciones, logrando código más predecible, testeable y fácil de mantener en aplicaciones modernas.",
        code: "const tubo = (...pasos) => dato =>\n  pasos.reduce((v, paso) => paso(v), dato);\n\nconst limpiar = tubo(quitarEspacios, aMinusculas);",
        exercises: ["cambiar-dentro", "tubo-de-pasos", "tienda-de-estado"]
      },
      {
        id: "iteradores", title: "Iteradores y generadores",
        lesson: "Los iteradores y generadores son mecanismos que permiten recorrer colecciones de forma uniforme. Un objeto con `[Symbol.iterator]` entrega un iterador que, mediante `next()`, devuelve cada elemento. Los generadores (`function*`) simplifican esa lógica: cada `yield` produce un valor y pausa, lo que permite listas infinitas y cálculo bajo demanda. Al terminar la lección sabrás crear iterables personalizados, usar `for...of`, y diseñar generadores para secuencias eficientes.",
        code: "function* pares() {\n  let n = 0;\n  while (true) yield n += 2;\n}\n\nfor (const n of pares()) {\n  if (n > 6) break;\n  console.log(n); // 2, 4, 6\n}",
        exercises: ["generar-rango", "tomar", "clase-paginas"]
      },
      {
        id: "fechas", title: "Fechas",
        lesson: "`Date` representa un instante en milisegundos desde el 1 de enero de 1970. Con él puedes obtener año, mes, día y hora, sumar o restar días sin preocuparte por la longitud de los meses, calcular la diferencia entre dos fechas y mostrarlas o guardarlas en formatos estándar. Al terminar la lección sabrás manipular fechas de forma fiable en JavaScript.",
        code: "const f = new Date(\"2027-01-30\");\nf.setUTCDate(f.getUTCDate() + 3);\nf.toISOString().slice(0, 10);\n// \"2027-02-02\"",
        exercises: ["dias-del-mes", "sumar-dias", "calcular-edad"]
      },
      {
        id: "json", title: "JSON y copias",
        lesson: "JSON es la forma estándar de convertir datos JavaScript a texto y viceversa, lo que permite enviarlos a APIs o guardarlos en el navegador. Al serializar y deserializar, ciertos valores como funciones, fechas o Map desaparecen, por lo que debes saber cómo manejarlos y cómo copiar objetos de forma profunda. Con esta lección aprenderás a usar `JSON.stringify` y `JSON.parse`, a controlar qué se incluye en la serialización y a crear copias completas con `structuredClone`.",
        code: "const copia = structuredClone(datos);\n\ntry {\n  const config = JSON.parse(texto);\n} catch {\n  // el texto no era JSON\n}",
        exercises: ["leer-config", "iguales-profundo"]
      },
      {
        id: "bucle-eventos", title: "El bucle de eventos",
        lesson: "En JavaScript, el bucle de eventos controla cómo y cuándo se ejecutan las tareas. Cuando el código necesita esperar, se coloca en una cola y solo se procesa cuando el hilo principal está libre. Entender este mecanismo te permite evitar bloqueos, optimizar la respuesta de la interfaz y diseñar funciones asíncronas que se ejecuten en el momento correcto.",
        code: "console.log(1);\nsetTimeout(() => console.log(4), 0);\nPromise.resolve()\n  .then(() => console.log(3));\nconsole.log(2);\n// 1, 2, 3, 4",
        exercises: ["en-calma", "compartir-pedido"]
      },
      {
        id: "pruebas", title: "Pruebas y depuración",
        lesson: "Las pruebas son pequeños programas que llaman a tu función con datos conocidos y verifican que el resultado sea el esperado. Sirven para detectar errores en los casos límite y para que puedas modificar código sin miedo a romper nada. Al terminar, sabrás escribir tests simples, identificar fallos y crear funciones fáciles de probar.",
        code: "function maximo(lista) { /* … */ }\n\nmaximo([3, 9, 4]) === 9;  // normal\nmaximo([-5, -2]) === -2;  // negativos\nmaximo([7]) === 7;        // uno solo",
        exercises: ["primer-fallo", "mini-tests"]
      },
      {
        id: "grafos", title: "Pilas, colas y grafos",
        lesson: "Aprende a gestionar datos con pilas (último entra, último sale) y colas (primer entra, primer sale), y a modelar conexiones con grafos. Verás cómo usar un Set para evitar bucles infinitos y una cola para hallar el camino más corto entre nodos, habilidades clave para resolver problemas de rutas y redes.",
        code: "const mapa = {\n  casa: [\"plaza\"],\n  plaza: [\"casa\", \"escuela\"],\n  escuela: [\"plaza\"]\n};\n\nconst cola = [[\"casa\"]];\nconst vistos = new Set([\"casa\"]);",
        exercises: ["crear-historial", "amigos-de-amigos", "camino-corto"]
      },
      {
        id: "regex-avanzado", title: "Regex avanzadas",
        lesson: "En esta lección aprenderás a usar expresiones regulares avanzadas en JavaScript para extraer, validar y transformar textos con precisión. Descubrirás cómo controlar la cantidad de coincidencias, mirar el contexto sin incluirlo, nombrar grupos para acceder a partes específicas, construir patrones dinámicos y evitar errores comunes con la bandera `g`. Al finalizar, podrás crear patrones complejos, manipular resultados con funciones y depurar patrones que cambian de estado.",
        code: "const t = '\"a\" y \"b\"';\nt.match(/\".*\"/)[0];  // \"a\" y \"b\"\nt.match(/\".*?\"/)[0]; // \"a\"\n\n\"pan 3\".replace(/\\d+/, n => n * 2);\n// \"pan 6\"",
        exercises: ["negritas", "plantilla", "clave-segura", "separar-miles", "contar-palabra"]
      },
      {
        id: "eventos", title: "Eventos a fondo",
        lesson: "Los eventos son señales que el navegador envía cuando algo sucede, como tocar un botón o pulsar una tecla. Te enseñan a controlar el flujo de esas señales, evitar acciones por defecto y detectar interacciones con el teclado o el puntero. Al final sabrás cómo manejar eventos en cualquier elemento y evitar comportamientos no deseados.",
        code: "lista.addEventListener(\"click\", e => {\n  const boton = e.target.closest(\"button\");\n  if (!boton) return;\n  boton.closest(\"li\").remove();\n});",
        exercises: ["dom-teclado", "dom-tarjeta", "dom-deslizar"]
      },
      {
        id: "formularios", title: "Formularios con JavaScript",
        lesson: "FormData permite recoger todos los valores de un formulario de una sola vez, usando el atributo `name` de cada campo, y convertirlos en un objeto JavaScript. El navegador ya valida requisitos como `required`, tipos y patrones, y con `checkValidity` puedes saber si todo está correcto. Al final sabrás leer, validar y resetear formularios, mostrar errores al lado de cada campo y evitar envíos duplicados.",
        code: "form.addEventListener(\"submit\", e => {\n  e.preventDefault();\n  const datos = Object.fromEntries(\n    new FormData(form)\n  );\n  guardar({ ...datos, edad: Number(datos.edad) });\n});",
        exercises: ["dom-pedido", "dom-form-datos", "dom-form-errores"]
      },
      {
        id: "guardar", title: "Guardar datos en el navegador",
        lesson: "`localStorage` y `sessionStorage` son dos formas de guardar datos en el navegador. Con `localStorage` los datos persisten entre sesiones, mientras que `sessionStorage` se borra al cerrar la pestaña. Para almacenar objetos se convierte a JSON y al leer se parsea de nuevo. Esta lección te enseñará a guardar, leer y eliminar datos de forma segura, a manejar posibles errores y a saber qué información es adecuada para almacenar.",
        code: "const leer = () => JSON.parse(\n  localStorage.getItem(\"notas\") ?? \"[]\"\n);\nconst guardar = notas => localStorage.setItem(\n  \"notas\", JSON.stringify(notas)\n);",
        exercises: ["dom-recordar-tema", "dom-notas", "dom-ajustes"]
      },
      {
        id: "propiedades", title: "Propiedades a fondo",
        lesson: "En esta lección profundizas en cómo controlar y personalizar el comportamiento de los objetos en JavaScript. Verás cómo crear propiedades calculadas con `get` y `set`, congelar objetos, definir permisos con `Object.defineProperty`, usar símbolos únicos, aprovechar `WeakMap`, interceptar operaciones con `Proxy`, crear plantillas seguras y comparar valores con `Object.is`. Al terminar podrás diseñar objetos más robustos y seguros para tus aplicaciones.",
        code: "const caja = {\n  ancho: 2,\n  alto: 3,\n  get area() { return this.ancho * this.alto; }\n};\ncaja.ancho = 5;\ncaja.area; // 15\n\nObject.freeze(caja);",
        exercises: ["congelar-todo", "vigilar-cambios"]
      },
      {
        id: "canvas", title: "Dibujar con canvas y SVG",
        lesson: "Aprenderás a dibujar en la web usando dos herramientas: canvas, una hoja de puntos donde pintas con código, y SVG, figuras vectoriales que actúan como elementos HTML. Canvas es ideal para gráficos dinámicos o juegos, mientras que SVG brilla en iconos nítidos. Al terminar, sabrás crear formas, textos y animaciones básicas, eligiendo la mejor herramienta según tu proyecto.",
        code: "const pincel = lienzo.getContext(\"2d\");\npincel.fillStyle = \"#2e6fdb\";\npincel.fillRect(10, 20, 80, 50);\n\npincel.beginPath();\npincel.arc(150, 45, 25, 0, 2 * Math.PI);\npincel.fill();",
        exercises: ["dom-grafico-barras", "dom-reloj-progreso"]
      },
      {
        id: "animacion", title: "Animar",
        lesson: "En esta lección aprenderás a crear animaciones fluidas con JavaScript usando `requestAnimationFrame`. Descubrirás por qué el tiempo, no los cuadros, controla el movimiento, cómo aplicar gravedad y rebotes, y cómo respetar la preferencia de reducción de movimiento. Al terminar podrás animar objetos con precisión y cuidado.",
        code: "let antes = 0;\nfunction cuadro(ahora) {\n  const ms = Math.min(ahora - antes, 50);\n  antes = ahora;\n  x += velocidad * ms / 1000;\n  dibujar();\n  requestAnimationFrame(cuadro);\n}\nrequestAnimationFrame(cuadro);",
        exercises: ["paso-pelota", "dom-auto"]
      },
      {
        id: "leer-archivos", title: "Archivos en la página",
        lesson: "En esta lección aprenderás a trabajar con archivos dentro del navegador: cómo recibirlos mediante un `<input type=\"file\">`, leer su contenido como texto, mostrarlos (por ejemplo imágenes) y crear descargas usando `Blob`. También verás cómo manejar arrastrar‑soltar y validar archivos para evitar problemas de tamaño o formato.",
        code: "campo.addEventListener(\"change\", async () => {\n  const [archivo] = campo.files;\n  if (!archivo) return;\n  const texto = await archivo.text();\n  mostrar(archivo.name, texto);\n});",
        exercises: ["dom-leer-csv", "dom-descargar-notas"]
      },
      {
        id: "direcciones", title: "Direcciones e historial",
        lesson: "`URL` y `URLSearchParams` son herramientas que descomponen y construyen la parte variable de una URL, mientras que `history.pushState` y `popstate` permiten cambiar la dirección del navegador sin recargar la página. Con esto podrás leer, crear y modificar URLs y manejar la navegación de una SPA de forma segura y fluida.",
        code: "const p = new URLSearchParams(location.search);\nconst pag = Number(p.get(\"pag\") ?? 1);\n\nhistory.pushState(null, \"\", \"/fotos?pag=2\");\nwindow.addEventListener(\"popstate\", dibujar);",
        exercises: ["leer-filtros", "dom-pestanas-url"]
      },
      {
        id: "scroll", title: "Scroll y listas largas",
        lesson: "El scroll permite conocer cuánto se ha desplazado una página o un contenedor y reaccionar a ello. Sirve para crear barras de progreso, cargar contenido bajo demanda o animar elementos cuando aparecen. Al terminar esta lección sabrás leer `scrollTop`, usar `IntersectionObserver` y construir listas infinitas sin sobrecargar el navegador.",
        code: "lista.addEventListener(\"scroll\", () => {\n  const falta = lista.scrollHeight\n    - lista.scrollTop - lista.clientHeight;\n  if (falta < 100 && !cargando) cargarMas();\n});",
        exercises: ["dom-barra-lectura", "dom-lista-infinita"]
      },
      {
        id: "cancelar", title: "Cancelar pedidos",
        lesson: "En esta lección aprenderás a usar `AbortController` y `AbortSignal` para cancelar peticiones de red y tareas largas en JavaScript. Solucionas el problema de respuestas desordenadas o procesos que tardan demasiado, evitando mostrar resultados obsoletos y mejorando la experiencia del usuario. Al final podrás crear botones de cancelación, limitar tiempos de espera y manejar errores de cancelación de forma elegante.",
        code: "let control;\nasync function buscar(texto) {\n  control?.abort();\n  control = new AbortController();\n  const r = await fetch(\"/buscar?q=\" + texto, {\n    signal: control.signal\n  });\n  return r.json();\n}",
        exercises: ["tareas-con-corte", "dom-buscar-ultimo"]
      },
      {
        id: "cookies", title: "Cookies y sesiones",
        lesson: "Las cookies son pequeñas piezas de texto que el navegador guarda y envía al servidor con cada solicitud, permitiendo que el sitio recuerde quién eres y tus preferencias. En esta lección aprenderás a crear, leer y controlar su duración, así como a usar sesiones seguras y alternativas más robustas para almacenar datos. Al terminar, podrás gestionar la identidad del usuario y almacenar información de forma fiable en el navegador.",
        code: "document.cookie = \"tema=oscuro; max-age=\"\n  + 60 * 60 * 24 * 365;\n\ndocument.cookie; // \"tema=oscuro; idioma=es\"\n\ndocument.cookie = \"tema=; max-age=0\"; // borrar",
        exercises: ["leer-cookie", "dom-aviso-cookies"]
      },
      {
        id: "tiempo-real", title: "Datos en tiempo real",
        lesson: "Los WebSocket y técnicas relacionadas permiten que el cliente reciba datos sin tener que preguntar siempre. Con una conexión abierta, el servidor envía información en tiempo real, ideal para chats, juegos o actualizaciones de precios. Al terminar la lección sabrás usar polling, long‑polling, WebSocket, reconexión exponencial, Server‑Sent Events y Web Workers para manejar datos en tiempo real.",
        code: "const canal = new WebSocket(\"wss://chat.com\");\ncanal.addEventListener(\"open\", () => {\n  canal.send(JSON.stringify({ texto: \"hola\" }));\n});\ncanal.addEventListener(\"message\", e => {\n  mostrar(JSON.parse(e.data));\n});",
        exercises: ["esperas-reconexion", "dom-chat-vivo"]
      },
      {
        id: "dispositivo", title: "Usar el teléfono",
        lesson: "Aprenderás a pedir permisos de ubicación y compartir contenido de forma segura. Verás cómo calcular distancias reales y manejar audio con eventos. Al terminar, tu app funcionará bien en móviles, manejando errores de red y compatibilidad sin romper la experiencia del usuario.",
        code: "navigator.geolocation.getCurrentPosition(\n  lugar => buscarCerca(lugar.coords),\n  () => pedirCiudad()\n);\n\nif (navigator.share) {\n  await navigator.share({ title, url });\n}",
        exercises: ["js-dispositivo-estado"]
      }
    ]
  },
  {
    id: "ts", stage: "Etapa 3 · TypeScript",
    goal: "Agregar tipos para detectar errores antes de ejecutar y trabajar en proyectos grandes.",
    topics: [
      {
        id: "ts-tipos", title: "Tipos básicos e inferencia", lang: "ts",
        lesson: "Los tipos básicos en TypeScript son la forma de describir qué valores pueden aparecer en tu código, como `number` o `string`. Sirven para detectar errores antes de ejecutar, evitando sorpresas en tiempo de ejecución. Al terminar la lección sabrás declarar variables, usar inferencia y tipar funciones para escribir código más seguro.",
        code: "let edad = 30;        // deduce number\nedad = \"treinta\";     // error de tipos\n\nfunction doble(n: number): number {\n  return n * 2;\n}\n\nconst notas: number[] = [7, 9];",
        exercises: ["ts-saludar", "ts-mayor", "ts-activos"]
      },
      {
        id: "ts-interfaces", title: "Interfaces y type aliases", lang: "ts",
        lesson: "Una `interface` o un `type` son formas de describir cómo debe lucir un objeto en TypeScript. Sirven para detectar errores antes de ejecutar el código, evitando datos mal estructurados. Al terminar la lección sabrás nombrar esas formas, marcar propiedades opcionales o de solo lectura, combinar interfaces y decidir cuándo usar `type` o `interface`.",
        code: "interface Libro {\n  readonly id: number;\n  titulo: string;\n  autor?: string; // opcional\n}\n\ninterface LibroDigital extends Libro {\n  formato: \"pdf\" | \"epub\";\n}\n\ntype Punto = { x: number; y: number };",
        exercises: ["ts-producto", "ts-empleado", "ts-solo-lectura"]
      },
      {
        id: "ts-objetos", title: "Objetos a fondo", lang: "ts",
        lesson: "Los objetos en TypeScript se describen por la forma de sus propiedades, no por una declaración explícita. Esto permite usar cualquier valor que tenga al menos lo que se espera, evitando errores de tipado y facilitando la reutilización. Al terminar la lección sabrás reconocer cuándo un objeto cumple una interfaz, cómo manejar propiedades extra, usar diccionarios dinámicos y combinar tipos con `&`.",
        code: "type Nota = { titulo: string } & Fechas;\n\nconst stock: { [producto: string]: number } = {};",
        exercises: ["ts-inventario", "ts-combinar"]
      },
      {
        id: "ts-uniones", title: "Uniones y tipos literales", lang: "ts",
        lesson: "En TypeScript, las uniones y los tipos literales te permiten limitar las opciones que una variable puede tomar, lo que evita errores y mejora la autocompletación. Con estas herramientas podrás declarar variables que solo acepten valores concretos, comprobar su tipo antes de usarlos y diseñar objetos con estados claros y seguros.",
        code: "type Resultado =\n  | { ok: true; datos: string[] }\n  | { ok: false; error: string };\n\nfunction mostrar(r: Resultado): string {\n  if (r.ok) return r.datos.join(\", \");\n  return \"Error: \" + r.error; // aquí ok es false\n}",
        exercises: ["ts-id", "ts-semaforo", "ts-figuras", "ts-resultado"]
      },
      {
        id: "ts-funciones", title: "Tipar funciones y objetos", lang: "ts",
        lesson: "En TypeScript, asignar tipos a funciones y objetos te permite saber exactamente qué datos espera y devuelve cada pieza de código. Esto evita errores comunes como pasar argumentos incorrectos o usar valores inesperados. Al final, podrás declarar funciones con parámetros opcionales, por defecto, y tipos de retorno claros, y comprender cuándo usar `void`.",
        code: "type Comparador = (a: number, b: number) => number;\n\nconst ascendente: Comparador = (a, b) => a - b;\n\nfunction avisar(texto: string, veces = 1): void {\n  for (let i = 0; i < veces; i++) console.log(texto);\n}",
        exercises: ["ts-url", "ts-filtrar", "ts-etiquetas"]
      },
      {
        id: "ts-sobrecargas", title: "Sobrecargas", lang: "ts",
        lesson: "Las sobrecargas en TypeScript permiten describir una función que puede recibir diferentes tipos de argumentos y devolver resultados distintos según la forma en que se invoque. Es útil cuando el comportamiento varía con la entrada, evitando comprobaciones manuales de tipos. Al terminar la lección sabrás escribir varias firmas, implementar una única función que las cumpla y usarla con la seguridad de tipos que brinda el compilador.",
        code: "function largo(x: string): number;\nfunction largo(x: string[]): number[];\nfunction largo(x: string | string[]) {\n  return typeof x === \"string\"\n    ? x.length\n    : x.map(t => t.length);\n}",
        exercises: ["ts-buscar-varios"]
      },
      {
        id: "ts-enums", title: "Enums y tuplas", lang: "ts",
        lesson: "En esta lección aprenderás a usar tuplas y enums en TypeScript. Las tuplas te permiten devolver valores de tipos y posiciones fijas, ideal para funciones que retornan varios datos relacionados. Los enums agrupan constantes con nombres legibles, evitando valores numéricos crípticos. Al final, sabrás cuándo usar cada constructo y cómo evitar errores comunes.",
        code: "const punto: [number, number] = [3, 4];\nconst [x, y] = punto;\n\nenum Rol {\n  Admin = \"ADMIN\",\n  Lector = \"LECTOR\"\n}\nconst rol: Rol = Rol.Admin;",
        exercises: ["ts-min-max", "ts-estado", "ts-tallas"]
      },
      {
        id: "ts-genericos", title: "Genéricos", lang: "ts",
        lesson: "Un genérico es un tipo que se determina cuando llamas a la función, permitiendo que la misma acepte cualquier tipo sin perder la información del resultado. Resuelve el problema de escribir funciones repetidas para cada tipo y te enseña a crear código reutilizable y seguro.",
        code: "function ultimo<T>(items: T[]): T | undefined {\n  return items[items.length - 1];\n}\nconst n = ultimo([1, 2, 3]); // number | undefined\n\nfunction largo<T extends { length: number }>(x: T): number {\n  return x.length;\n}",
        exercises: ["ts-primero", "ts-obtener", "ts-agrupar"]
      },
      {
        id: "ts-guards", title: "Estrechar tipos (type guards)", lang: "ts",
        lesson: "Los type guards son comprobaciones que permiten a TypeScript reducir un tipo amplio a uno más concreto antes de usarlo. Son útiles cuando recibes datos de fuentes externas o variables que pueden ser varios tipos, evitando errores que `any` oculta. Al final podrás escribir código seguro que reconoce y maneja cada variante de forma explícita.",
        code: "function esNumero(v: unknown): v is number {\n  return typeof v === \"number\";\n}\n\nconst datos: unknown[] = [1, \"dos\", 3];\nconst numeros = datos.filter(esNumero); // number[]\n\nfunction imposible(x: never): never {\n  throw new Error(\"Caso sin cubrir: \" + x);\n}",
        exercises: ["ts-guard", "ts-exhaustivo", "ts-desconocido"]
      },
      {
        id: "ts-clases", title: "Clases y contratos", lang: "ts",
        lesson: "En TypeScript, las clases son plantillas que definen la forma y el comportamiento de los objetos. Con tipos explícitos, control de acceso y la posibilidad de implementar interfaces, puedes crear estructuras robustas y seguras que resuelven problemas reales de mantenimiento y escalabilidad. Al terminar, sabrás diseñar clases con campos tipados, proteger datos, cumplir contratos y elegir la herencia adecuada.",
        code: "interface Notificador {\n  enviar(texto: string): void;\n}\n\nclass Consola implements Notificador {\n  constructor(private readonly prefijo: string) {}\n\n  enviar(texto: string): void {\n    console.log(this.prefijo, texto);\n  }\n}\n\nconst n: Notificador = new Consola(\"[app]\");",
        exercises: ["ts-clase", "ts-abstracta", "ts-implements"]
      },
      {
        id: "ts-decoradores", title: "Decoradores y sintaxis propia", lang: "ts",
        lesson: "Los decoradores son funciones que se colocan con `@` antes de una clase o método para envolver su comportamiento sin modificar su código interno. Sirven para añadir lógica repetitiva como registro, validación o límites de uso. Después de esta lección reconocerás qué partes de TypeScript generan código, crearás decoradores simples y con opciones, y sabrás cuándo aplicarlos correctamente.",
        code: "class Caja {\n  constructor(private total = 0) {}\n\n  @avisar\n  cobrar(monto: number) {\n    this.total += monto;\n    return this.total;\n  }\n}",
        exercises: ["ts-recordar-resultado"]
      },
      {
        id: "ts-utility", title: "Utility types (Partial, Pick…)", lang: "ts",
        lesson: "Los tipos utilitarios de TypeScript, como `Partial`, `Pick`, `Omit` y `Record`, te permiten crear nuevos tipos a partir de otros sin repetir código. Con ellos puedes hacer campos opcionales, seleccionar o eliminar propiedades y describir objetos tipo diccionario, lo que simplifica el mantenimiento y evita errores cuando cambian los tipos originales.",
        code: "interface Tarea {\n  id: number;\n  texto: string;\n  hecha: boolean;\n}\n\ntype TareaNueva = Omit<Tarea, \"id\">;\ntype Cambios = Partial<Tarea>;\ntype Vista = Pick<Tarea, \"id\" | \"texto\">;\ntype PorId = Record<number, Tarea>;",
        exercises: ["ts-contar", "ts-actualizar", "ts-resumen", "ts-publico"]
      },
      {
        id: "ts-modificadores", title: "Tipos a partir de valores", lang: "ts",
        lesson: "En TypeScript, `keyof` y `typeof` te permiten crear tipos dinámicos a partir de estructuras existentes, evitando duplicar definiciones. Con `as const` puedes fijar valores literales, y `satisfies` valida sin perder detalle. Aprenderás a generar tipos precisos y a evitar errores comunes de casting.",
        code: "const NIVELES = [\"alta\", \"baja\"] as const;\ntype Nivel = (typeof NIVELES)[number];",
        exercises: ["ts-ordenar-por", "ts-tallas-validas"]
      },
      {
        id: "ts-mapeados", title: "Tipos mapeados", lang: "ts",
        lesson: "Un tipo mapeado crea una nueva estructura recorriendo las claves de un tipo existente. Resuelve la repetición al definir objetos similares, permitiendo modificar propiedades con facilidad. Al terminar, podrás generar tipos complejos de forma concisa y segura usando sintaxis avanzada.",
        code: "type Errores<T> = {\n  [K in keyof T]?: string\n};",
        exercises: ["ts-solo-lectura-total", "ts-validador"]
      },
      {
        id: "ts-condicionales", title: "Tipos condicionales", lang: "ts",
        lesson: "Los tipos condicionales en TypeScript te permiten elegir entre tipos según una condición, como un operador ternario en tiempo de compilación. Resuelven la necesidad de adaptar tipos a diferentes entradas, lo que facilita la creación de funciones y utilidades genéricas que se ajustan automáticamente a los datos que manejan. Al final, podrás crear tipos que cambian según la entrada, filtrar uniones, extraer partes de tipos y trabajar con plantillas de texto.",
        code: "type Elemento<T> =\n  T extends (infer E)[] ? E : never;\ntype Medida = `${number}px`;",
        exercises: ["ts-a-lista", "ts-ruta-con-datos"]
      },
      {
        id: "ts-declaraciones", title: "Tipos para librerías", lang: "ts",
        lesson: "Aprende a usar archivos .d.ts para describir librerías JavaScript sin tipos. Descubrirás cómo instalar @types, declarar variables globales y crear tipos personalizados. Al terminar, podrás integrar cualquier librería en TypeScript evitando errores de compilación y mejorando la seguridad de tu código.",
        code: "declare module \"codigo-de-barras\" {\n  export function leer(\n    imagen: Blob\n  ): Promise<string>;\n}",
        exercises: ["ts-declarar-sdk"]
      },
      {
        id: "ts-config", title: "Configuración con tsconfig",
        lesson: "`tsconfig.json` es el archivo que le dice a TypeScript cómo debe analizar y transformar tu código. Define qué archivos revisar, qué reglas aplicar y si debe generar JavaScript. Con `strict: true` se activan comprobaciones rigurosas que evitan errores comunes, y `noEmit` permite usar otra herramienta, como Vite, para producir el JavaScript final. Al terminar esta lección sabrás configurar tu proyecto, detectar problemas de tipos y delegar la generación del código a la herramienta adecuada.",
        code: "{\n  \"compilerOptions\": {\n    \"strict\": true,\n    \"target\": \"ES2022\",\n    \"module\": \"ESNext\",\n    \"moduleResolution\": \"bundler\",\n    \"noEmit\": true\n  },\n  \"include\": [\"src\"]\n}",
        exercises: ["ts-estricto-nulos"]
      }
    ]
  },
  {
    id: "react", stage: "Etapa 4 · React",
    goal: "Construir interfaces con componentes, estado y datos reales.",
    projects: ["carrito"],
    topics: [
      {
        id: "re-jsx", title: "Componentes y JSX", lang: "jsx",
        lesson: "Un componente en React es una función que devuelve lo que se muestra en pantalla. Se escribe en JSX, una sintaxis que parece HTML pero es JavaScript, donde las llaves permiten insertar expresiones. Aprenderás a crear componentes reutilizables, a usar expresiones dentro del JSX y a controlar la visualización condicional, lo que te permitirá construir interfaces dinámicas y bien estructuradas.",
        code: "function Producto() {\n  const precio = 1500;\n  return (\n    <article className=\"producto\">\n      <h2>Café</h2>\n      <p>Precio: ${precio}</p>\n      <img src=\"cafe.jpg\" alt=\"Taza de café\" />\n    </article>\n  );\n}",
        exercises: ["rx-saludo", "rx-perfil-fijo"]
      },
      {
        id: "re-props", title: "Props y composición", lang: "jsx",
        lesson: "Las `props` son la forma en que un componente de React recibe información del exterior, como parámetros de una función. Sirven para reutilizar la misma pieza con datos diferentes y para componer interfaces, por ejemplo usando `children` para envolver contenido. Al terminar la lección sabrás pasar datos, asignar valores por defecto, usar `children` y evitar modificar directamente las props.",
        code: "function Boton({ children, principal = false }) {\n  return (\n    <button className={principal ? \"principal\" : \"comun\"}>\n      {children}\n    </button>\n  );\n}\n\n<Boton principal>Comprar</Boton>",
        exercises: ["rx-bienvenida", "rx-panel", "rx-stock", "rx-boton"]
      },
      {
        id: "re-estado", title: "Estado con useState", lang: "jsx",
        lesson: "El hook `useState` permite que un componente recuerde valores entre renderizados, como la cuenta de clicks o el texto de un input. Así evitamos perder datos cada vez que React vuelve a dibujar y podemos reaccionar a cambios de forma declarativa. Al terminar, sabrás crear estados, leerlos, actualizarlos y evitar errores comunes.",
        code: "import { useState } from \"react\";\n\nfunction MeGusta() {\n  const [total, setTotal] = useState(0);\n  return (\n    <button onClick={() => setTotal(t => t + 1)}>\n      Me gusta ({total})\n    </button>\n  );\n}",
        exercises: ["rx-contador", "rx-detalle", "rx-entradas", "rx-formulario"]
      },
      {
        id: "re-piezas", title: "Qué hace React por dentro", lang: "jsx",
        lesson: "React transforma el JSX en objetos que describen la pantalla. Al cambiar el estado, compara la nueva descripción con la anterior y actualiza solo lo necesario, evitando manipulaciones directas del DOM. Con esta lección sabrás cómo React convierte el código en UI, mantiene el estado eficiente y organiza componentes en árboles.",
        code: "const e = <h1 className=\"t\">Hola</h1>;\n\ne.type;           // \"h1\"\ne.props.children; // \"Hola\"",
        exercises: ["rx-carpetas"]
      },
      {
        id: "re-listas", title: "Listas y formularios", lang: "jsx",
        lesson: "Aprenderás a convertir arrays en listas visuales usando `map` y a identificar cada elemento con una `key` estable para que React gestione el estado interno correctamente. También dominarás los formularios controlados, donde el valor vive en el estado y se actualiza mediante eventos. Al final, podrás construir interfaces dinámicas que respondan a la interacción del usuario sin recargar la página.",
        code: "function Etiquetas({ etiquetas }) {\n  return (\n    <ul>\n      {etiquetas.map(e => <li key={e.id}>{e.texto}</li>)}\n    </ul>\n  );\n}\n\n// agregar y quitar sin modificar el original\nsetItems([...items, nuevo]);\nsetItems(items.filter(i => i.id !== id));",
        exercises: ["rx-compras", "rx-notas", "rx-buscador", "rx-hechas", "rx-tareas"]
      },
      {
        id: "re-arbol", title: "Repartir el estado", lang: "jsx",
        lesson: "En esta lección aprendes a compartir datos entre componentes de React sin que se crucen estados. Descubrirás cómo subir el estado al componente padre, pasar datos por props, y cómo usar funciones para que los hijos notifiquen cambios. Al final podrás diseñar interfaces donde varios componentes dependan de la misma información, manteniendo el flujo de datos claro y sin duplicaciones.",
        code: "function App() {\n  const [texto, setTexto] = useState(\"\");\n  return (\n    <>\n      <Filtro texto={texto} alCambiar={setTexto} />\n      <Lista texto={texto} />\n    </>\n  );\n}",
        exercises: ["rx-estrellas", "rx-dos-monedas"]
      },
      {
        id: "re-efectos", title: "Efectos con useEffect", lang: "jsx",
        lesson: "`useEffect` permite conectar tu componente con el mundo exterior: cambiar el título del navegador, iniciar temporizadores o hacer peticiones a la red. El efecto se ejecuta después de que React haya pintado la UI y se repite sólo cuando cambian sus dependencias. Con una función de limpieza puedes liberar recursos cuando el componente se desmonta. Al terminar esta lección sabrás cuándo y cómo usar `useEffect`, cómo declarar sus dependencias y cómo evitar efectos innecesarios.",
        code: "useEffect(() => {\n  function alCambiar() {\n    setAncho(window.innerWidth);\n  }\n  window.addEventListener(\"resize\", alCambiar);\n  return () => window.removeEventListener(\"resize\", alCambiar);\n}, []); // [] = una sola vez",
        exercises: ["rx-titulo", "rx-cronometro", "rx-conexion"]
      },
      {
        id: "re-apis", title: "Consumir APIs con fetch", lang: "jsx",
        lesson: "En esta lección aprenderás a consumir APIs con `fetch` dentro de componentes React. Descubrirás cómo manejar los tres estados posibles (cargando, éxito y error), por qué `fetch` no lanza errores con códigos 404/500 y cómo evitar que respuestas antiguas sobrescriban datos actuales. Al terminar, podrás crear componentes que soliciten datos de forma segura y eficiente.",
        code: "if (error) return <p role=\"alert\">No se pudo cargar</p>;\nif (!datos) return <p>Cargando…</p>;\nreturn <Tabla filas={datos} />;",
        exercises: ["rx-usuarios", "rx-reintentar", "rx-perfil"]
      },
      {
        id: "re-ref", title: "Referencias con useRef", lang: "jsx",
        lesson: "useRef es una herramienta de React que guarda un valor persistente sin forzar un nuevo dibujo al cambiar. Sirve para acceder a elementos reales del DOM, como darles foco o medirlos, y para almacenar datos internos que no afectan la interfaz. Al terminar, sabrás cuándo usar refs en lugar de estado para optimizar tu aplicación.",
        code: "function Video({ src }) {\n  const video = useRef(null);\n  return (\n    <>\n      <video ref={video} src={src} />\n      <button onClick={() => video.current.play()}>Ver</button>\n    </>\n  );\n}",
        exercises: ["rx-foco", "rx-cronica"]
      },
      {
        id: "re-librerias", title: "Usar librerías ajenas", lang: "jsx",
        lesson: "En React, las librerías externas que manipulan directamente el DOM requieren una referencia a un elemento vacío. Se inicializan en un efecto y se limpian al desmontar, evitando que React y la librería se pisen. Aprenderás a integrar mapas, gráficos y otros componentes sin romper el flujo reactivo.",
        code: "useEffect(() => {\n  const mapa = crearMapa(caja.current);\n  return () => mapa.quitar();\n}, []);\n\nreturn <div ref={caja} />;",
        exercises: ["rx-grafico-ajeno"]
      },
      {
        id: "re-reducer", title: "Estado complejo con useReducer", lang: "jsx",
        lesson: "Un `useReducer` es una forma estructurada de manejar estados que cambian de muchas maneras distintas. Agrupa esas transformaciones en una única función llamada reductor, que recibe el estado actual y una acción y devuelve el nuevo estado sin mutarlo. Así el componente solo describe *qué* ocurrió y el reductor decide *cómo* aplicarlo, lo que simplifica lógica compleja y evita errores al actualizar varios valores a la vez.",
        code: "function reductor(estado, accion) {\n  switch (accion.tipo) {\n    case \"abrir\": return { ...estado, abierto: true };\n    case \"cerrar\": return { ...estado, abierto: false };\n    default: return estado;\n  }\n}\n\nconst [estado, enviar] = useReducer(reductor, { abierto: false });\nenviar({ tipo: \"abrir\" });",
        exercises: ["rx-reductor", "rx-deshacer"]
      },
      {
        id: "re-contexto", title: "Compartir datos con contexto", lang: "jsx",
        lesson: "El contexto en React permite que un dato esté disponible para cualquier componente que esté dentro de su árbol, sin tener que pasar props por cada nivel intermedio. Es útil para compartir información global como el usuario autenticado, el tema o el idioma. Al terminar la lección sabrás crear un contexto, proveerle un valor y leerlo de forma segura en los componentes que lo necesiten.",
        code: "const Idioma = createContext(\"es\");\n\nfunction Titulo() {\n  const idioma = useContext(Idioma);\n  return <h1>{idioma === \"es\" ? \"Hola\" : \"Hello\"}</h1>;\n}\n\n<Idioma.Provider value=\"en\">\n  <Titulo />\n</Idioma.Provider>",
        exercises: ["rx-tema", "rx-sesion"]
      },
      {
        id: "re-hooks", title: "Hooks personalizados", lang: "jsx",
        lesson: "Un hook personalizado es una función que empieza con `use` y encapsula lógica reutilizable que combina estado, efectos u otros hooks. Sirve para evitar repetir código entre componentes y mantener la lógica centralizada. Al terminar, crearás y usarás tus propios hooks para simplificar tus componentes.",
        code: "function useAncho() {\n  const [ancho, setAncho] = useState(window.innerWidth);\n  useEffect(() => {\n    const medir = () => setAncho(window.innerWidth);\n    window.addEventListener(\"resize\", medir);\n    return () => window.removeEventListener(\"resize\", medir);\n  }, []);\n  return ancho;\n}\n\nconst esMovil = useAncho() < 600;",
        exercises: ["rx-use-interruptor", "rx-use-lista", "rx-use-retardo"]
      },
      {
        id: "re-patrones", title: "Patrones de componentes", lang: "jsx",
        lesson: "Aprende a construir interfaces modulares combinando piezas pequeñas en lugar de crear componentes gigantes con muchas props. Verás cómo aislar errores para que no rompan toda la pantalla y cómo optimizar el rendimiento con memo y useMemo. Al terminar, sabrás estructurar tu código React de forma más limpia, reutilizable y estable.",
        code: "<Limite>\n  <Tarjeta>\n    <Titulo>Pedido 7</Titulo>\n    <Acciones><Boton /></Acciones>\n  </Tarjeta>\n</Limite>",
        exercises: ["rx-lista-flexible", "rx-limite"]
      },
      {
        id: "re-tienda", title: "Una tienda como Redux", lang: "jsx",
        lesson: "Una tienda centraliza el estado de la aplicación, permitiendo que cualquier componente acceda y se actualice de forma predecible mediante acciones. Resuelve el problema de pasar datos a través de múltiples niveles de componentes y facilita la depuración. Al terminar, sabrás crear una tienda, combinar reductores, conectarla a React con `useSyncExternalStore` y usar middleware y herramientas modernas como Redux Toolkit.",
        code: "const n = useSyncExternalStore(\n  tienda.escuchar,\n  () => tienda.leer().n\n);",
        exercises: ["rx-tienda"]
      },
      {
        id: "re-pruebas", title: "Probar componentes", lang: "jsx",
        lesson: "En esta lección aprenderás a separar la lógica de un componente de su presentación y a probarla de forma aislada. Descubrirás cómo usar Testing Library para interactuar con la interfaz como un usuario real, evitando inspeccionar el estado interno. Al finalizar, podrás escribir pruebas que validen el comportamiento externo de tus componentes y la respuesta de la red sin depender de su implementación interna.",
        code: "test(\"suma\", async () => {\n  render(<Contador />);\n  await userEvent.click(\n    screen.getByRole(\"button\"));\n  expect(screen.getByText(\"Van 1\"))\n    .toBeVisible();\n});",
        exercises: ["rx-ts-tarjeta-accesible"]
      },
      {
        id: "re-calidad", title: "ESLint, cobertura y snapshots", lang: "jsx",
        lesson: "ESLint detecta errores lógicos sin ejecutar tu app, mientras que la cobertura mide qué líneas probaron tus tests. Los snapshots guardan la apariencia de componentes para detectar cambios visuales no deseados. Al terminar, sabrás configurar reglas de calidad, interpretar reportes de cobertura y usar snapshots con criterio para mantener tu código limpio y confiable.",
        code: "// npm run lint\n// npx vitest run --coverage\n\n// carrito.js   | 95 % | línea 41\n// descuento.js | 60 % | líneas 12-18",
        exercises: ["rx-ts-lista-claves"]
      },
      {
        id: "re-ts", title: "React + TypeScript", lang: "tsx",
        lesson: "Aprende a usar TypeScript en React para que el editor detecte errores antes de ejecutar tu código. Definirás interfaces para props, estado y eventos, evitando bugs comunes de tipos incorrectos. Al terminar, escribirás componentes seguros donde cada dato tiene un tipo claro y verificable.",
        code: "interface Props {\n  nombre: string;\n  activo?: boolean;\n  children: React.ReactNode;\n  onElegir: (nombre: string) => void;\n}\n\nfunction Usuario({ nombre, activo = false, children, onElegir }: Props) {\n  return (\n    <button disabled={!activo} onClick={() => onElegir(nombre)}>\n      {children}\n    </button>\n  );\n}",
        exercises: ["rx-ts-aviso", "rx-ts-lista", "rx-ts-opciones"]
      },
      {
        id: "re-router", title: "React Router", lang: "jsx",
        lesson: "React Router te permite navegar entre distintas vistas sin recargar la página, enlazando rutas a componentes y leyendo parámetros de la URL. Con esto tu aplicación se siente como un sitio web tradicional, pero mantiene su estado y rendimiento. Al finalizar, sabrás crear rutas, enlaces y manejar parámetros de forma sencilla.",
        code: "import { BrowserRouter, Link, Route, Routes, useParams } from \"react-router\";\n\nfunction Producto() {\n  const { id } = useParams();\n  return <h1>Producto {id}</h1>;\n}\n\nfunction App() {\n  return (\n    <BrowserRouter>\n      <Link to=\"/productos/7\">Ver producto</Link>\n      <Routes>\n        <Route path=\"/\" element={<h1>Inicio</h1>} />\n        <Route path=\"/productos/:id\" element={<Producto />} />\n      </Routes>\n    </BrowserRouter>\n  );\n}",
        exercises: ["rx-ts-router-mini"]
      },
      {
        id: "re-cargar", title: "Cargar cuando hace falta", lang: "jsx",
        lesson: "`lazy` y `Suspense` permiten cargar componentes de React solo cuando realmente se van a usar, evitando que la aplicación descargue todo de una vez. Así se reducen los tiempos de carga inicial y el consumo de datos, y el usuario ve un mensaje de espera mientras llega el código necesario. Al terminar la lección sabrás dividir tu app en partes cargables, usar `Suspense` para mostrar un fallback y proteger la carga con un límite de errores.",
        code: "const Graficos = lazy(() => import(\"./Graficos\"));\n\n<Suspense fallback={<p>Cargando…</p>}>\n  <Graficos />\n</Suspense>",
        exercises: ["rx-con-carga"]
      },
      {
        id: "re-servidor", title: "React en el servidor", lang: "jsx",
        lesson: "El servidor genera el HTML inicial para que la página cargue rápido y sea visible para buscadores. React luego hidrata ese contenido, conectando los eventos interactivos. Aprenderás a renderizar en el servidor, evitar errores de desincronización y decidir cuándo usar esta técnica para mejorar la experiencia del usuario.",
        code: "const html = renderToString(<App />);\n\nhydrateRoot(\n  document.getElementById(\"root\"),\n  <App />\n);",
        exercises: ["rx-a-texto"]
      },
      {
        id: "re-proyecto", title: "Proyecto final y despliegue",
        lesson: "En esta etapa crearás una aplicación real con Vite y React‑TS, como un registro de gastos o un buscador de recetas. El proyecto combinará una lista, un formulario, datos obtenidos de una API con sus tres estados y navegación entre dos páginas. Al terminar podrás desplegarlo en GitHub y publicar la versión final en Vercel o Netlify, mostrando todo el ciclo de desarrollo y entrega.",
        code: "# crear el proyecto y abrirlo\nnpm create vite@latest mi-app -- --template react-ts\ncd mi-app\nnpm install\nnpm run dev\n\n# comprobar que compila antes de publicar\nnpm run build\n\n# publicar: importa el repositorio en Vercel o Netlify",
        exercises: ["rx-ts-panel-despliegue"]
      }
    ]
  },
  {
    id: "node", stage: "Etapa 5 · Node.js",
    goal: "Usar JavaScript fuera del navegador: archivos, terminal y tus propios servidores.",
    topics: [
      {
        id: "node-terminal", title: "Node y la terminal", lang: "node",
        lesson: "Node permite ejecutar JavaScript fuera del navegador, usando la terminal como entorno. Gracias a `process.argv` y `process.env` puedes recibir datos y configuraciones sin depender de una página web, y con `process.exitCode` indicas si el programa terminó con éxito o con error. Al terminar esta lección podrás crear scripts que lean argumentos, usen variables de entorno y controlen su salida correctamente.",
        code: "// node saludo.mjs Ana\nconst [nombre = \"mundo\"] = process.argv.slice(2);\nconst puerto = Number(process.env.PUERTO ?? 3000);\n\nconsole.log(\"Hola, \" + nombre);",
        exercises: ["node-entorno", "node-argumentos", "node-env-config"]
      },
      {
        id: "node-archivos", title: "Archivos", lang: "node",
        lesson: "En Node.js, el módulo `node:fs/promises` permite manejar archivos de forma asíncrona. Con `writeFile` puedes crear o sobrescribir un archivo; con `readFile` lo lees; y con `appendFile` añades contenido al final sin borrar lo existente. Aprenderás a usar `await`, a manejar errores como `ENOENT` y a trabajar con JSON de forma sencilla.",
        code: "import {\n  readFile, writeFile\n} from \"node:fs/promises\";\n\nconst datos = JSON.parse(\n  await readFile(\"datos.json\", \"utf8\")\n);\ndatos.visitas++;\nawait writeFile(\"datos.json\", JSON.stringify(datos));",
        exercises: ["node-contar-lineas", "node-registro", "node-leer-o-crear", "node-resumen-csv"]
      },
      {
        id: "node-carpetas", title: "Carpetas y rutas", lang: "node",
        lesson: "En esta lección aprenderás a trabajar con carpetas y rutas en Node.js. Descubrirás cómo construir rutas de forma segura, crear directorios, leer su contenido, distinguir archivos de carpetas y recorrer estructuras anidadas recursivamente. Al finalizar, podrás manipular el sistema de archivos de manera robusta y evitar errores comunes.",
        code: "import { readdir } from \"node:fs/promises\";\nimport { join } from \"node:path\";\n\nconst todo = await readdir(\"fotos\", {\n  withFileTypes: true\n});\nfor (const e of todo) {\n  if (e.isFile()) console.log(join(\"fotos\", e.name));\n}",
        exercises: ["node-por-extension", "node-ordenar", "node-buscar"]
      },
      {
        id: "node-servidor", title: "Un servidor web", lang: "node",
        lesson: "Un servidor web en Node.js es un programa que escucha peticiones HTTP y envía respuestas. Sirve para crear sitios, APIs o servicios que cualquier cliente pueda consumir. Al terminar esta lección sabrás montar un servidor básico, manejar rutas, devolver JSON, leer datos POST y evitar errores comunes como responder dos veces.",
        code: "import { createServer } from \"node:http\";\n\ncreateServer((req, res) => {\n  res.writeHead(200, {\n    \"content-type\": \"application/json\"\n  });\n  res.end(JSON.stringify({ ok: true }));\n}).listen(3000);",
        exercises: ["node-hola", "node-rutas", "node-api", "node-archivos-web"]
      },
      {
        id: "node-streams", title: "Leer por partes (streams)", lang: "node",
        lesson: "En esta etapa aprendes a trabajar con streams en Node.js: leer archivos sin cargar todo en memoria, procesar datos por partes, escribir de forma incremental y conectar lecturas y escrituras con `pipeline`. También verás cómo enviar un archivo directamente a la respuesta HTTP, lo que permite transmitir contenido sin esperar a que termine de leer. Al finalizar, sabrás manejar flujos de datos de forma eficiente y segura, evitando cuellos de botella y errores comunes.",
        code: "import { createReadStream } from \"node:fs\";\nimport { createInterface } from \"node:readline\";\n\nconst lineas = createInterface({\n  input: createReadStream(\"registro.txt\")\n});\nfor await (const linea of lineas) {\n  if (linea.includes(\"ERROR\")) console.log(linea);\n}",
        exercises: ["node-linea-larga", "node-limpiar-registro", "node-servir-archivo"]
      },
      {
        id: "node-npm", title: "npm y paquetes", lang: "node",
        lesson: "npm es el gestor que trae Node para instalar y organizar código de terceros. Con package.json describes el nombre del proyecto, sus dependencias y los scripts que puedes ejecutar. Así evitas subir la carpeta node_modules y garantizas versiones compatibles. Al terminar, sabrás crear la ficha, añadir paquetes, interpretar rangos de versión y usar scripts y tests con npm.",
        code: "// package.json\n// {\n//   \"type\": \"module\",\n//   \"scripts\": { \"test\": \"node --test\" },\n//   \"dependencies\": { \"marked\": \"^15.0.0\" }\n// }\nimport { marked } from \"marked\";",
        exercises: ["node-faltantes", "node-version"]
      }
    ]
  },
  {
    id: "sql", stage: "Etapa 6 · SQL",
    goal: "Preguntarle a una base de datos y cambiarla sin romper nada.",
    topics: [
      {
        id: "sql-consultas", title: "Consultar datos", lang: "sql",
        lesson: "En SQL, la cláusula `SELECT` te permite elegir columnas, `FROM` indica la tabla, `WHERE` filtra filas, `ORDER BY` ordena y `LIMIT` limita resultados. Con `AS` puedes nombrar columnas calculadas. Esta lección te enseña a extraer, filtrar, ordenar y crear columnas derivadas de forma precisa.",
        code: "SELECT nombre, precio * stock AS valor\nFROM productos\nWHERE stock > 0\nORDER BY valor DESC\nLIMIT 3;",
        exercises: ["sql-economicos", "sql-valor-stock", "sql-ciudades"]
      },
      {
        id: "sql-filtros", title: "Filtrar con precisión", lang: "sql",
        lesson: "Filtrar datos en SQL permite extraer exactamente la información que necesitas, evitando resultados irrelevantes. Con operadores como `AND`, `OR`, `IN`, `BETWEEN`, `LIKE`, y funciones para manejar `NULL`, puedes describir condiciones precisas y resolver problemas reales como buscar productos baratos, pedidos en un rango de fechas o clientes sin correo. Al terminar la lección sabrás construir consultas robustas que devuelvan solo los registros que cumplen los criterios deseados.",
        code: "SELECT nombre, COALESCE(correo, 'sin correo')\nFROM clientes\nWHERE ciudad IN ('Lima', 'Quito')\n  AND nombre LIKE 'A%';",
        exercises: ["sql-reponer", "sql-contactos", "sql-por-vencer", "sql-oferta"]
      },
      {
        id: "sql-funciones", title: "Textos, números y fechas", lang: "sql",
        lesson: "En esta lección aprenderás a usar funciones de SQL para manipular textos, números y fechas. Estas herramientas te permiten transformar datos fila a fila, como cambiar mayúsculas, extraer partes de una cadena o calcular intervalos de tiempo, resolviendo problemas comunes de limpieza y cálculo sin salir de la base de datos. Al terminar podrás escribir consultas más expresivas y eficientes.",
        code: "SELECT UPPER(nombre), LENGTH(nombre)\nFROM clientes\nWHERE fecha >= '2027-01-01';",
        exercises: ["sql-etiquetas", "sql-dias-para-vencer"]
      },
      {
        id: "sql-resumir", title: "Resumir y agrupar", lang: "sql",
        lesson: "Las funciones de agregación como `COUNT`, `SUM`, `AVG`, `MIN` y `MAX` condensan muchas filas en un único valor, mientras que `GROUP BY` crea un registro por cada conjunto de filas con el mismo valor en una columna. `WHERE` filtra filas antes de agrupar y `HAVING` elimina grupos después del cálculo. Al final podrás resumir datos, agruparlos por categorías y aplicar filtros tanto antes como después de la agregación.",
        code: "SELECT categoria, COUNT(*) AS cuantos\nFROM productos\nWHERE stock > 0\nGROUP BY categoria\nHAVING COUNT(*) > 1;",
        exercises: ["sql-por-categoria", "sql-clientes-fieles", "sql-ventas-mes", "sql-saldo"]
      },
      {
        id: "sql-unir", title: "Unir tablas", lang: "sql",
        lesson: "Las tablas SQL guardan datos separados que se conectan mediante claves. Los JOIN permiten unir estas tablas para obtener información completa, como asociar pedidos con clientes. Aprenderás a usar JOIN y LEFT JOIN para recuperar datos relacionados, manejar valores nulos y construir consultas complejas que resuelven problemas reales de reportes y análisis de datos.",
        code: "SELECT c.nombre, COUNT(p.id) AS pedidos\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.id\nGROUP BY c.id, c.nombre;",
        exercises: ["sql-pedidos-nombre", "sql-nunca-vendidos", "sql-lugar-libre", "sql-total-cliente"]
      },
      {
        id: "sql-autounion", title: "Unir de otras formas", lang: "sql",
        lesson: "Aprende a relacionar datos dentro de la misma tabla usando alias para comparar filas entre sí. Descubrirás cómo apilar resultados con UNION, filtrar coincidencias con INTERSECT y EXCEPT, y manejar coincidencias incompletas con FULL JOIN. Al terminar, podrás resolver consultas complejas de comparación y agregación con confianza.",
        code: "SELECT e.nombre, j.nombre AS jefe\nFROM empleados e\nLEFT JOIN empleados j ON j.id = e.jefe_id;",
        exercises: ["sql-agenda", "sql-mismo-lugar", "sql-dejaron-de-comprar"]
      },
      {
        id: "sql-cambiar", title: "Cambiar datos", lang: "sql",
        lesson: "Aprenderás a modificar datos con INSERT, UPDATE y DELETE. Resuelve problemas reales como actualizar inventarios o eliminar registros innecesarios. Al final, podrás gestionar información con precisión y seguridad, usando transacciones para evitar errores.",
        code: "BEGIN;\nUPDATE productos\nSET stock = stock - 1\nWHERE id = 3;\n\nINSERT INTO detalles VALUES (6, 3, 1, 5);\nCOMMIT;",
        exercises: ["sql-alta", "sql-aumento", "sql-cancelados", "sql-salida"]
      },
      {
        id: "sql-subconsultas", title: "Subconsultas y pasos", lang: "sql",
        lesson: "Las subconsultas permiten anidar consultas para reutilizar resultados, como comparar precios contra un promedio. Resuelven problemas complejos dividiéndolos en pasos lógicos. Aprenderás a usar `EXISTS` para filtrar, `WITH` para nombrar etapas y `CASE` para clasificar datos, evitando errores comunes con valores nulos.",
        code: "WITH totales AS (\n  SELECT pedido_id, SUM(cantidad * precio) AS total\n  FROM detalles\n  GROUP BY pedido_id\n)\nSELECT *\nFROM totales\nWHERE total > (SELECT AVG(total) FROM totales);",
        exercises: ["sql-sobre-promedio", "sql-semaforo", "sql-vacias"]
      },
      {
        id: "sql-comparar", title: "Comparar con todos", lang: "sql",
        lesson: "Aprenderás a filtrar datos comparándolos contra conjuntos completos usando operadores como ALL, ANY y subconsultas con MAX o MIN. Esto resuelve problemas reales, como identificar productos más caros que todos los de una categoría o clientes con pedidos siempre entregados. Al final, sabrás manejar listas vacías, evitar errores comunes con comparaciones múltiples y escribir lógica de 'todos' mediante negaciones.",
        code: "SELECT nombre FROM clientes c\nWHERE NOT EXISTS (\n  SELECT 1 FROM pedidos p\n  WHERE p.cliente_id = c.id\n    AND p.estado <> 'entregado'\n);",
        exercises: ["sql-mas-que-bebidas", "sql-solo-entregados"]
      },
      {
        id: "sql-ventanas", title: "Funciones de ventana", lang: "sql",
        lesson: "Las funciones de ventana permiten calcular totales, rangos o valores anteriores sin agrupar las filas, conservando el detalle original. Resuelven problemas donde necesitas contextos como porcentajes o acumulación. Aprenderás a usar OVER, PARTITION BY y LAG para análisis avanzados.",
        code: "SELECT\n  nombre,\n  precio,\n  RANK() OVER (\n    PARTITION BY categoria\n    ORDER BY precio DESC\n  ) AS puesto\nFROM productos;",
        exercises: ["sql-parte-total", "sql-acumulado", "sql-mas-caro"]
      },
      {
        id: "sql-tablas", title: "Crear tablas", lang: "sql",
        lesson: "Crear tablas en SQL define la estructura de tus datos: columnas, tipos y reglas como NOT NULL o PRIMARY KEY. Esto garantiza integridad y orden, evitando errores futuros. Aprenderás a diseñar esquemas robustos que relacionan información y aceleran consultas.",
        code: "CREATE TABLE resenas (\n  id INTEGER PRIMARY KEY,\n  producto_id INTEGER NOT NULL\n    REFERENCES productos(id),\n  estrellas INTEGER NOT NULL\n    CHECK (estrellas BETWEEN 1 AND 5)\n);",
        exercises: ["sql-proveedores", "sql-compras"]
      },
      {
        id: "sql-ids", title: "Ids automáticos y cascadas", lang: "sql",
        lesson: "La base de datos asigna identificadores únicos automáticamente para evitar conflictos al insertar datos simultáneamente. Aprenderás a recuperar el id generado con RETURNING y a definir comportamientos de borrado en cascada. Esto te permite gestionar relaciones jerárquicas de forma segura, eliminando registros dependientes o anulando referencias según la lógica de tu aplicación.",
        code: "CREATE TABLE items (\n  id INTEGER PRIMARY KEY,\n  lista_id INTEGER REFERENCES listas(id)\n    ON DELETE CASCADE\n);\n\nINSERT INTO listas (nombre) VALUES ('Casa')\nRETURNING id;",
        exercises: ["sql-cliente-nuevo", "sql-borrar-en-cadena"]
      },
      {
        id: "sql-alter", title: "Cambiar tablas", lang: "sql",
        lesson: "Aprende a modificar estructuras de base de datos con `ALTER TABLE` para añadir o quitar columnas sin perder información existente. También verás cómo renombrar elementos y borrar tablas de forma segura. Al terminar, podrás gestionar cambios en tu esquema de datos con migraciones ordenadas, garantizando que tu aplicación y tu equipo trabajen siempre con la misma estructura de base de datos.",
        code: "ALTER TABLE clientes\nADD COLUMN puntos INTEGER NOT NULL DEFAULT 0;",
        exercises: ["sql-pais", "sql-separar-categorias"]
      },
      {
        id: "sql-normal", title: "Diseñar las tablas", lang: "sql",
        lesson: "Aprenderás a diseñar tablas SQL eficientes aplicando la normalización. Esto evita duplicar datos, facilita las actualizaciones y permite modelar relaciones complejas. Al final, sabrás estructurar tu base de datos para que sea rápida, coherente y fácil de mantener en proyectos reales.",
        code: "CREATE TABLE lista_productos (\n  lista_id INTEGER REFERENCES listas(id),\n  producto_id INTEGER REFERENCES productos(id),\n  PRIMARY KEY (lista_id, producto_id)\n);",
        exercises: ["sql-favoritos"]
      },
      {
        id: "sql-vistas", title: "Vistas y reglas", lang: "sql",
        lesson: "Una vista es una consulta guardada con nombre que actúa como una tabla virtual; no almacena datos, sino que se ejecuta cada vez que la consultas. Sirve para reutilizar `JOIN` complejos y ocultar columnas sensibles. Con `CHECK` y transacciones, la base impide datos inválidos y garantiza que un conjunto de operaciones se realice completa o nada, manteniendo la integridad. Al terminar, sabrás crear vistas útiles, aplicar reglas de validación y usar transacciones seguras.",
        code: "CREATE VIEW por_vencer AS\nSELECT codigo, vence FROM pallets\nWHERE vence < '2027-04-01';",
        exercises: ["sql-vista-saldo", "sql-reglas-reserva"]
      },
      {
        id: "sql-seguridad", title: "Usuarios y permisos", lang: "sql",
        lesson: "Cada persona o programa entra a la base de datos con su propio usuario y solo los permisos que necesita. Usamos GRANT para dar acceso, REVOKE para quitarlo y roles para agrupar usuarios. Esto evita que un error o una clave robada dañe toda la información. Al final, sabrás proteger tu aplicación y gestionar accesos con seguridad.",
        code: "GRANT SELECT ON ventas TO informes;\nREVOKE INSERT ON pallets FROM informes;",
        exercises: ["sql-vista-publica"]
      },
      {
        id: "sql-js", title: "SQL desde JavaScript",
        lesson: "Aprenderás a ejecutar consultas SQL desde JavaScript de forma segura y eficiente. Verás por qué nunca debes mezclar datos con código, cómo usar parámetros para evitar inyecciones y cómo optimizar el rendimiento evitando bucles de consultas. Al terminar, podrás construir aplicaciones robustas que manejen bases de datos con transacciones correctas y consultas optimizadas.",
        code: "const buscar = base.prepare(\n  \"SELECT * FROM clientes WHERE correo = ?\"\n);\n\nconst cliente = buscar.get(correo);",
        exercises: ["js-consulta-segura", "js-agrupar-filas"]
      }
    ]
  },
  {
    id: "oficio", stage: "Etapa 7 · Depurar y mejorar",
    goal: "Leer código que ya existe, encontrar sus errores, mejorarlo y probarlo: casi todo el trabajo de un programador.",
    topics: [
      {
        id: "of-leer", title: "Leer código que no escribiste",
        lesson: "Leer código ajeno es clave en el trabajo real. Aprende a identificar entradas y salidas, rastrear valores paso a paso y detectar efectos secundarios ocultos. Evitarás borrar lógica crítica y entenderás por qué existen ciertas líneas, incluso si los nombres de las funciones son engañosos.",
        code: "function f(texto) {\n  let r = \"\";\n  for (const c of texto) {\n    if (!r.includes(c)) r += c;\n  }\n  return r;\n}",
        exercises: ["leer-filtro", "leer-pasos"]
      },
      {
        id: "of-depurar", title: "Encontrar el error",
        lesson: "Aprenderás a localizar fallos en tu código de forma sistemática. Primero, crearás datos que reproduzcan el error siempre. Luego, usarás la bisección para aislar la zona problemática. Finalmente, formularás hipótesis y corregirás la causa raíz, dejando un test para evitar que el fallo regrese.",
        code: "const partes = texto.split(\";\");\nconst numeros = partes.map(Number);\nconsole.log(numeros); // ¿aquí ya está mal?\nconst total = numeros.reduce((a, b) => a + b, 0);",
        exercises: ["arreglar-paginas", "arreglar-total", "arreglar-ranking", "arreglar-agenda", "arreglar-guardado", "arreglar-cache"]
      },
      {
        id: "of-mejorar", title: "Mejorar sin romper",
        lesson: "Refactorizar es reorganizar tu código para que sea más legible sin alterar su comportamiento. Al hacerlo con pruebas automáticas, puedes mejorar la estructura con total seguridad. Aprenderás a simplificar lógicas complejas, usar tablas de datos en lugar de condicionales largos y extraer funciones reutilizables para mantener tu proyecto limpio, mantenible y fácil de entender para cualquier desarrollador.",
        code: "function enviar(pedido) {\n  if (!pedido) return \"sin pedido\";\n  if (!pedido.pagado) return \"falta pagar\";\n  return \"enviado\";\n}",
        exercises: ["mejorar-envio", "mejorar-acceso", "mejorar-resumen"]
      },
      {
        id: "of-probar", title: "Escribir buenos tests",
        lesson: "Aprenderás a validar el comportamiento real de tu código, no solo sus líneas internas. Al centrarte en casos normales, límites y errores esperados, tus pruebas se vuelven claras y resistentes a cambios futuros. Podrás detectar fallos sutiles y garantizar que tu aplicación funcione correctamente ante cualquier escenario de uso.",
        code: "function lanza(fn, mensaje) {\n  try {\n    fn();\n    return false;\n  } catch (error) {\n    return error.message === mensaje;\n  }\n}",
        exercises: ["probar-maximo", "probar-cuenta", "probar-usuario"]
      }
    ]
  },
  {
    id: "git", stage: "Etapa 8 · Git",
    goal: "Guardar tu trabajo, deshacer sin miedo y colaborar, con una terminal para practicar.",
    topics: [
      {
        id: "git-empezar", title: "Guardar versiones", lang: "git",
        lesson: "Un commit es una foto instantánea de tu proyecto con fecha y mensaje. Resuelve el problema de perder cambios o no saber qué modificaste. Aprenderás a usar `git add` y `git commit` para guardar versiones limpias, revisar diferencias con `git diff` y excluir archivos sensibles mediante `.gitignore`.",
        code: "git status\ngit add total.js\ngit diff --staged\ngit commit -m \"Corrige el total sin productos\"",
        exercises: ["git-primer-commit", "git-dos-commits"]
      },
      {
        id: "git-historial", title: "Leer el historial", lang: "git",
        lesson: "Aprende a explorar el historial de tu proyecto con Git. Verás cómo listar commits, inspeccionar cambios específicos y comparar versiones para entender la evolución del código. Al terminar, podrás rastrear el origen de errores y recuperar estados anteriores de tus archivos de forma eficiente y precisa.",
        code: "git log --oneline total.js\ngit show HEAD~1\ngit diff HEAD~2 HEAD\ngit show HEAD~1:README.md",
        exercises: ["git-buscar-cambio", "git-lanzar-version"]
      },
      {
        id: "git-deshacer", title: "Deshacer sin miedo", lang: "git",
        lesson: "Aprende a corregir errores en Git sin miedo. Usarás `restore` para descartar cambios no guardados, `--staged` para sacar archivos de la preparación, `--amend` para arreglar el último commit y `revert` o `reset` para deshacer acciones compartidas. Al final, sabrás cómo recuperar todo con `reflog`.",
        code: "git restore total.js\ngit restore --staged prueba.txt\ngit commit --amend\ngit revert HEAD\ngit reflog",
        exercises: ["git-amend", "git-revert", "git-rescate", "git-stash-urgente"]
      },
      {
        id: "git-ramas", title: "Ramas", lang: "git",
        lesson: "Una rama en Git es un puntero móvil que apunta a un commit específico, permitiéndote trabajar en funciones nuevas sin alterar la versión principal. Esto resuelve el problema de mezclar código inestable con el estable. Al terminar, podrás crear ramas, fusionar cambios y gestionar errores comunes con confianza.",
        code: "git switch -c menu\ngit commit -am \"Agrega el menú\"\ngit switch main\ngit merge menu\ngit branch -d menu",
        exercises: ["git-rama-nueva", "git-rama-equivocada"]
      },
      {
        id: "git-conflictos", title: "Conflictos", lang: "git",
        lesson: "Un conflicto ocurre cuando dos ramas modifican la misma parte del código y Git no sabe cuál conservar. Sirve para evitar sobrescrituras inesperadas y te obliga a decidir la versión correcta. Al terminar, sabrás identificar las marcas, resolverlas y completar el merge sin errores.",
        code: "git merge precios\ngit status\ncat productos.js\n# se edita el archivo\ngit add productos.js\ngit commit",
        exercises: ["git-conflicto", "git-tomar-uno"]
      },
      {
        id: "git-remoto", title: "Trabajar con otros", lang: "git",
        lesson: "Aprende a sincronizar tu trabajo con el equipo usando Git. `push` envía tus cambios, `fetch` los trae sin alterar tu rama y `pull` los integra. Trabajarás en ramas separadas para abrir pull requests y resolver conflictos con `pull --rebase`, evitando el peligroso `--force` en la rama principal.",
        code: "git switch -c ofertas\ngit push -u origin ofertas\ngh pr create\n\ngit pull --rebase\ngit push",
        exercises: ["git-subir-rama", "git-push-rechazado"]
      },
      {
        id: "git-limpio", title: "Un historial claro", lang: "git",
        lesson: "Aprende a limpiar tu historial de Git con rebase, cherry-pick y reset. Estos comandos reorganizan o copian commits para mantener un registro claro y profesional. Al terminar, sabrás cómo integrar cambios sin crear ruido y corregir errores como claves expuestas.",
        code: "git rebase main\ngit add total.js\ngit rebase --continue\n\ngit cherry-pick a3f9c21\ngit reset --soft HEAD~3",
        exercises: ["git-al-dia", "git-arreglo-urgente"]
      }
    ]
  },
  {
    id: "java", stage: "Etapa 9 · Java",
    goal: "Un lenguaje con tipos y clases, muy usado en sistemas de empresas.",
    groups: { "ja-empezar": "El lenguaje", "ja-clases": "Los objetos", "ja-colecciones": "La biblioteca", "ja-modernos": "Java de hoy" },
    topics: [
      {
        id: "ja-empezar", title: "Primeros pasos", lang: "java",
        lesson: "Java exige estructura: todo vive en una clase y se ejecuta desde `main`. A diferencia de JavaScript, el código se compila primero, lo que detecta errores de tipos antes de correr. Aprenderás a declarar variables con tipos fijos, usar condicionales estrictos y respetar la nomenclatura, garantizando programas robustos y predecibles.",
        code: "int cajas = 3;\nSystem.out.println(\"Hay \" + cajas);",
        exercises: ["ja-presentar", "ja-cuenta-atras"]
      },
      {
        id: "ja-tipos", title: "Tipos y números", lang: "java",
        lesson: "En Java, los tipos primitivos como `int` y `double` guardan valores simples directamente, mientras que los objetos son referencias. Aprenderás a evitar errores comunes como la pérdida de decimales en divisiones enteras, el desbordamiento de límites numéricos y el uso incorrecto de `null`, dominando así la manipulación segura de datos básicos.",
        code: "double mitad = 5 / 2.0;\nlong total = 2_000_000L * 5000;",
        exercises: ["ja-promedio", "ja-duracion", "ja-total-grande"]
      },
      {
        id: "ja-control", title: "Condiciones y bucles", lang: "java",
        lesson: "Aprende a controlar el flujo de tu programa en Java usando condiciones y bucles. Dominarás `if`, `for`, `while` y el `switch` moderno para repetir tareas, tomar decisiones y evitar errores comunes como salirse de los límites de un arreglo. Al terminar, escribirás código más robusto y legible.",
        code: "int dias = switch (mes) {\n  case 2 -> 28;\n  case 4, 6, 9, 11 -> 30;\n  default -> 31;\n};",
        exercises: ["ja-dias-mes", "ja-primo"]
      },
      {
        id: "ja-metodos", title: "Métodos", lang: "java",
        lesson: "En esta lección aprenderás a crear y usar métodos en Java, comprendiendo cómo declarar tipos de retorno, parámetros y la diferencia entre pasar valores y referencias. Descubrirás la sobrecarga, los parámetros varargs y la importancia de inicializar variables. Al finalizar, podrás diseñar funciones reutilizables y entender su comportamiento en tiempo de ejecución.",
        code: "static int suma(int... numeros) {\n  int total = 0;\n  for (int n : numeros) total += n;\n  return total;\n}",
        exercises: ["ja-mayor", "ja-precio-final"]
      },
      {
        id: "ja-arrays", title: "Arrays y listas", lang: "java",
        lesson: "Los arrays tienen un tamaño fijo definido al inicio, mientras que las listas como ArrayList crecen dinámicamente. Esta lección resuelve el problema de gestionar datos de cantidad variable y te enseña a usar removeIf para evitar errores al modificar listas mientras las recorres, permitiendo manejar colecciones de forma segura y eficiente.",
        code: "List<String> tareas = new ArrayList<>();\ntareas.add(\"Contar\");\nint[] ventas = new int[7];",
        exercises: ["ja-invertir", "ja-sin-repetidos", "ja-segundo-mayor"]
      },
      {
        id: "ja-textos", title: "Textos", lang: "java",
        lesson: "Los objetos `String` en Java son inmutables: cualquier operación devuelve un nuevo texto y el original permanece igual. Esto evita efectos colaterales inesperados y permite comparar contenidos de forma segura. Después de esta lección sabrás cómo manipular, comparar, formatear y construir textos eficientemente, usando `StringBuilder` cuando necesites rendimiento.",
        code: "if (\"si\".equals(respuesta)) {\n  String linea = \"%-8s %5.2f\"\n    .formatted(nombre, precio);\n}",
        exercises: ["ja-palindromo", "ja-iniciales", "ja-ticket"]
      },
      {
        id: "ja-clases", title: "Clases y objetos", lang: "java",
        lesson: "Una clase es el molde que define qué datos y acciones tiene un objeto. Resuelve el problema de organizar código reutilizable en lugar de repetir variables sueltas. Al terminar, sabrás crear objetos con constructores, entenderás que las variables de referencia apuntan a la misma memoria y diferenciarás claramente lo que pertenece a la clase con static de lo que es único para cada instancia.",
        code: "class Caja {\n  int unidades;\n  Caja(int unidades) {\n    this.unidades = unidades;\n  }\n}",
        exercises: ["ja-termo", "ja-numerar"]
      },
      {
        id: "ja-encapsular", title: "Encapsular", lang: "java",
        lesson: "Encapsular protege los datos internos de tu clase para que solo cambien bajo reglas estrictas. Evita errores como saldos negativos o estados incoherentes. Aprenderás a usar `private`, `final` y métodos de acceso para crear objetos seguros, predecibles y fáciles de mantener en proyectos reales.",
        code: "private final List<String> items =\n  new ArrayList<>();\n\nList<String> getItems() {\n  return List.copyOf(items);\n}",
        exercises: ["ja-cuenta", "ja-carrito"]
      },
      {
        id: "ja-herencia", title: "Herencia", lang: "java",
        lesson: "La herencia en Java permite que una clase reutilice el código de otra usando `extends`. Esto resuelve la repetición de lógica común, como calcular sueldos. Aprenderás a crear subclases, sobrescribir métodos y usar polimorfismo para tratar objetos de forma uniforme.",
        code: "class Vendedor extends Empleado {\n  @Override\n  double sueldo() {\n    return super.sueldo() + ventas * 50;\n  }\n}",
        exercises: ["ja-empleados", "ja-historial"]
      },
      {
        id: "ja-interfaces", title: "Interfaces", lang: "java",
        lesson: "Una interfaz define un contrato: indica qué operaciones se pueden invocar, sin especificar su implementación. Sirve para desacoplar código y permitir que distintas clases cumplan el mismo comportamiento. Al terminar la lección sabrás crear interfaces, implementarlas y usarlas para escribir código flexible y reutilizable.",
        code: "interface Transporte {\n  double costo(double kilos);\n}\nclass Moto implements Transporte {\n  public double costo(double k) {\n    return 3 * k;\n  }\n}",
        exercises: ["ja-figuras", "ja-envio-barato"]
      },
      {
        id: "ja-colecciones", title: "Colecciones y genéricos", lang: "java",
        lesson: "En Java, las colecciones como List, Set y Map te permiten organizar datos de formas distintas: mantener orden, evitar duplicados o asociar claves a valores. Los genéricos añaden seguridad de tipos y los comparadores te permiten ordenar objetos personalizados. Al final, sabrás elegir la colección adecuada, contar y agrupar elementos, ordenar con Comparator, crear tus propias cajas genéricas y manejar estructuras de doble extremo, todo sin perder la seguridad del tipo.",
        code: "Map<String, Integer> veces = new TreeMap<>();\nfor (String p : palabras) {\n  veces.merge(p, 1, Integer::sum);\n}",
        exercises: ["ja-contar-palabras", "ja-ordenar-productos", "ja-cola-turnos"]
      },
      {
        id: "ja-genericos", title: "Genéricos a fondo", lang: "java",
        lesson: "Los genéricos permiten escribir código reutilizable que funciona con cualquier tipo, pero con reglas claras. Sirven para evitar errores al mezclar datos incompatibles, como guardar un perro en una lista de gatos. Al terminar, sabrás restringir tipos con extends, usar comodines para leer o escribir listas y entender por qué los tipos desaparecen al ejecutar.",
        code: "static <T extends Comparable<T>> T mayor(List<T> datos) {\n  return Collections.max(datos);\n}\n\nstatic void escuchar(List<? extends Animal> todos) {\n  for (Animal a : todos) a.sonido();\n}",
        exercises: ["ja-mayor-generico", "ja-pasar-datos"]
      },
      {
        id: "ja-lambdas", title: "Lambdas", lang: "java",
        lesson: "Una lambda es una función anónima que implementa una interfaz funcional, es decir, una interfaz con un solo método. Sirve para pasar comportamiento como dato, simplificando código que antes necesitaba clases anónimas. Al terminar la lección podrás crear lambdas, definir tus propias interfaces funcionales y usar referencias a métodos existentes.",
        code: "Predicate<String> larga =\n  s -> s.length() > 3;\nnombres.sort(\n  Comparator.comparing(String::length));",
        exercises: ["ja-filtrar", "ja-cadena"]
      },
      {
        id: "ja-streams", title: "Streams", lang: "java",
        lesson: "En Java, un stream es una cadena de operaciones que transforma y filtra colecciones sin modificarlas. Sirve para procesar datos de forma declarativa, como filtrar, ordenar o sumar, y devuelve resultados como listas, valores numéricos o textos. Al final, aprenderás a usar `filter`, `map`, `collect`, `reduce` y `Optional` para trabajar de manera limpia y eficiente con colecciones.",
        code: "int total = ventas.stream()\n  .filter(v -> !v.anulada())\n  .mapToInt(Venta::monto)\n  .sum();",
        exercises: ["ja-nombres-largos", "ja-ventas-vendedor", "ja-mas-vendidos"]
      },
      {
        id: "ja-excepciones", title: "Excepciones", lang: "java",
        lesson: "Las excepciones capturan errores inesperados para evitar que tu programa se crashee. En esta lección aprenderás a usar try, catch y finally para manejar fallos con elegancia. Descubrirás cómo declarar errores obligatorios, crear tus propias excepciones personalizadas y asegurar que los recursos se cierren siempre, incluso si algo sale mal durante la ejecución.",
        code: "try (var r = Files.newBufferedReader(ruta)) {\n  return r.readLine();\n} catch (IOException e) {\n  throw new SinDatos(ruta, e);\n}",
        exercises: ["ja-leer-edad", "ja-reintentar"]
      },
      {
        id: "ja-archivos", title: "Archivos", lang: "java",
        lesson: "Los archivos permiten que tu programa guarde y recupere datos más allá de su ejecución. Con `Files` puedes escribir o leer todo de una vez, mientras que `BufferedReader` procesa línea a línea para archivos grandes. `Scanner` sirve para leer texto introducido por el usuario y, con JSON, puedes persistir objetos de forma legible. Al terminar la lección sabrás crear, leer, añadir y transformar archivos en Java sin errores comunes.",
        code: "Path ruta = Path.of(\"notas.txt\");\nFiles.writeString(ruta, \"pan\\n\");\nfor (String l : Files.readAllLines(ruta)) {\n  System.out.println(l);\n}",
        exercises: ["ja-sumar-archivo", "ja-bitacora"]
      },
      {
        id: "ja-hilos", title: "Hilos", lang: "java",
        lesson: "Los hilos permiten que varias tareas se ejecuten al mismo tiempo, lo que mejora el rendimiento y la capacidad de respuesta de las aplicaciones. En esta lección aprenderás a crear y controlar hilos, a delegar su gestión a un `ExecutorService`, a sincronizar el acceso a datos compartidos y a usar herramientas listas como `AtomicInteger` y `ConcurrentHashMap`. Al finalizar, podrás diseñar programas concurrentes seguros y eficientes.",
        code: "try (var equipo =\n    Executors.newFixedThreadPool(4)) {\n  Future<Integer> f =\n    equipo.submit(() -> 20 + 1);\n  System.out.println(f.get());\n}",
        exercises: ["ja-en-paralelo", "ja-stock-seguro"]
      },
      {
        id: "ja-red", title: "Conexiones de red", lang: "java",
        lesson: "Una conexión de red une dos programas mediante una dirección IP y un puerto, como una calle y una casa. Con `Socket` y `ServerSocket` puedes enviar y recibir datos como si fueran archivos, mientras que `HttpClient` simplifica el acceso a APIs web. Al terminar, sabrás crear clientes y servidores, manejar hilos y definir protocolos de mensaje.",
        code: "try (var servidor = new ServerSocket(5000)) {\n  Socket cliente = servidor.accept();\n  var salida = new PrintWriter(\n    cliente.getOutputStream(), true);\n  salida.println(\"Hola\");\n}",
        exercises: ["ja-sala-chat", "ja-difundir"]
      },
      {
        id: "ja-modernos", title: "Records y enums", lang: "java",
        lesson: "Un record es una forma compacta de crear objetos inmutables con solo una línea de código, ideal para datos que no cambian. Un enum ofrece una lista cerrada de opciones, evitando errores de texto y permitiendo asociar datos y comportamientos. Con estos conceptos, podrás modelar datos simples y estados de forma segura y legible.",
        code: "record Punto(int x, int y) {}\nenum Estado { PENDIENTE, PAGADO }\n\nif (o instanceof Punto(int x, int y)) {\n  System.out.println(x + y);\n}",
        exercises: ["ja-rango", "ja-semaforo", "ja-calculadora"]
      },
      {
        id: "ja-eventos", title: "Eventos", lang: "java",
        lesson: "Los eventos son la forma en que una aplicación reacciona a lo que ocurre, como pulsar un botón o recibir datos. En Java, una fuente genera el evento y los listeners lo escuchan para ejecutar código. Después de esta lección sabrás crear listeners, conectar componentes visuales y manejar acciones de forma segura y eficiente.",
        code: "boton.addActionListener(\n  e -> guardar());\n\nfor (Oyente o : oyentes) {\n  o.alVender(producto);\n}",
        exercises: ["ja-termometro", "ja-deshacer"]
      },
      {
        id: "ja-dibujar", title: "Dibujar en una ventana", lang: "java",
        lesson: "En Swing el dibujo se hace sobrescribiendo `paintComponent` de un `JPanel`. Java llama a ese método cuando la ventana necesita refrescarse y, si los datos cambian, basta con invocar `repaint()` para solicitar otro dibujo. Separar la lógica de cálculo en métodos independientes permite probarla sin una interfaz gráfica, y usar `Timer` para animar sin bloquear la pantalla.",
        code: "class Lienzo extends JPanel {\n  @Override\n  protected void paintComponent(Graphics g) {\n    super.paintComponent(g);\n    g.setColor(Color.ORANGE);\n    g.fillOval(20, 20, 80, 80);\n  }\n}",
        exercises: ["ja-acomodar"]
      },
      {
        id: "ja-empaquetar", title: "Paquetes, JAR y tests", lang: "java",
        lesson: "En esta etapa aprenderás a organizar tu código Java con paquetes, a compilarlo y empaquetarlo en un JAR, a gestionar dependencias con Maven o Gradle y a escribir pruebas con JUnit. Al finalizar, podrás estructurar proyectos, compilar y ejecutar desde la línea de comandos, empaquetar todo en un solo archivo ejecutable y validar tu lógica con tests automatizados.",
        code: "// javac -d build src/com/bernard/Main.java\n// jar --create --file app.jar \\\n//   --main-class com.bernard.Main -C build .\n// java -jar app.jar\n\n@Test\nvoid descuenta() {\n  assertEquals(90, conDescuento(100));\n}",
        exercises: ["ja-mini-junit"]
      }
    ]
  },
  {
    id: "python", stage: "Etapa 10 · Python",
    goal: "Programar en Python desde cero y terminar tres proyectos: un juego, gráficos con datos reales y un sitio web.",
    groups: {"py-empezar": "Lo básico", "py-condiciones": "Decidir y organizar datos", "py-entrada": "Programas que preguntan", "py-funciones": "Funciones y módulos", "py-clases": "Clases", "py-archivos": "Archivos, errores y tests", "py-juego-ventana": "Proyecto 1: un juego con pygame", "py-graficos": "Proyecto 2: visualizar datos", "py-django-modelos": "Proyecto 3: un sitio con Django"},
    topics: [
      {
        id: "py-empezar", title: "Tu primer programa", lang: "python",
        lesson: "Un programa de Python es un archivo `.py` que se ejecuta línea a línea. Sirve para automatizar tareas y resolver problemas cotidianos mediante código. En esta lección aprenderás a escribir tu primer script, interpretar errores, usar comentarios, ejecutar desde la terminal y aplicar la filosofía del lenguaje.",
        code: "print(\"Hola, mundo\")\nprint(2 + 3)",
        exercises: ["py-primer-programa", "py-arreglar-saludo"]
      },
      {
        id: "py-variables", title: "Variables y textos", lang: "python",
        lesson: "Una variable es un nombre que guarda un valor para usarlo después. Con texto puedes combinar palabras y datos usando f‑strings, y manipularlos con métodos como `strip`, `split` o `replace`. Al terminar, sabrás crear, cambiar y transformar textos y valores en Python de forma clara y segura.",
        code: "nombre = \"ana\"\nprint(f\"Hola, {nombre.title()}\")",
        exercises: ["py-presentacion", "py-limpiar-correo", "py-iniciales"]
      },
      {
        id: "py-numeros", title: "Números", lang: "python",
        lesson: "En esta lección aprenderás a trabajar con números en Python: cómo usar operadores aritméticos, dividir y obtener restos, manejar decimales con precisión limitada, convertir entre cadenas y tipos numéricos, y aprovechar constantes y formatos legibles. Al terminar, podrás realizar cálculos, manipular datos numéricos y presentar resultados de forma clara.",
        code: "print(50 // 12, 50 % 12)\nprint(int(\"23\") + 1)",
        exercises: ["py-cajas", "py-duracion", "py-precio-texto"]
      },
      {
        id: "py-listas", title: "Listas", lang: "python",
        lesson: "Las listas permiten almacenar múltiples valores en un solo lugar, manteniendo su orden. Resuelven el problema de gestionar colecciones de datos dinámicas, como listas de tareas o inventarios. Al finalizar, sabrás crear, modificar, eliminar y ordenar elementos de forma eficiente en Python.",
        code: "frutas = [\"pera\", \"uva\"]\nfrutas.append(\"kiwi\")\nprint(frutas[-1])",
        exercises: ["py-invitados", "py-podio"]
      },
      {
        id: "py-recorrer", title: "Recorrer con for", lang: "python",
        lesson: "El bucle `for` permite ejecutar un bloque de código una vez por cada elemento de una colección, generar series numéricas y acumular resultados. Sirve para automatizar tareas repetitivas sin escribir código redundante. Al terminar la lección sabrás recorrer listas, usar `range`, crear y rellenar colecciones, y combinar índices o varias secuencias simultáneamente.",
        code: "for n in range(1, 4):\n    print(n ** 2)",
        exercises: ["py-tabla", "py-suma-gastos", "py-turnos"]
      },
      {
        id: "py-partes", title: "Listas en una línea, trozos y tuplas", lang: "python",
        lesson: "Aprenderás a crear listas compactas con comprensiones, extraer partes específicas mediante trozos, realizar copias independientes y usar tuplas para datos inmutables. Estas herramientas permiten manejar colecciones de datos de forma eficiente y legible, evitando errores comunes de referencia y mejorando la estructura de tu código Python.",
        code: "pares = [n for n in range(10) if n % 2 == 0]\nprint(pares[:3])",
        exercises: ["py-multiplos", "py-partir-equipo", "py-copia-segura"]
      },
      {
        id: "py-condiciones", title: "Condiciones", lang: "python",
        lesson: "En esta lección aprenderás a comparar valores y a combinar condiciones con operadores lógicos. También descubrirás cómo verificar la presencia de un elemento en una lista y entenderás por qué los valores vacíos se consideran falsos en los condicionales. Al finalizar, podrás crear expresiones condicionales complejas y controlar el flujo de tu programa con precisión.",
        code: "edad = 20\nprint(18 <= edad < 65)",
        exercises: ["py-comparaciones", "py-puede-entrar"]
      },
      {
        id: "py-if", title: "Decidir con if", lang: "python",
        lesson: "Aprenderás a usar `if`, `elif` y `else` para que tu programa tome decisiones según condiciones. Esto resuelve la necesidad de que el software responda de forma dinámica a distintos escenarios, como validar datos o mostrar mensajes específicos. Al final, podrás escribir lógica de control que ejecute acciones distintas dependiendo de los valores de tus variables.",
        code: "if 5 > 3:\n    print(\"sí\")\nelse:\n    print(\"no\")",
        exercises: ["py-etapa-vida", "py-registro"]
      },
      {
        id: "py-diccionarios", title: "Diccionarios", lang: "python",
        lesson: "Los diccionarios son estructuras que asocian una clave única a un valor, como una agenda donde cada nombre tiene su número. Sirven para buscar, añadir, modificar o eliminar datos rápidamente y para contar cuántas parejas existen. Al terminar la lección sabrás crear, consultar, actualizar y gestionar diccionarios en Python.",
        code: "alien = {\"color\": \"verde\"}\nalien[\"puntos\"] = 5\nprint(alien.get(\"x\", 0))",
        exercises: ["py-glosario", "py-contar-letras"]
      },
      {
        id: "py-recorrer-dic", title: "Recorrer diccionarios y sets", lang: "python",
        lesson: "Aprenderás a recorrer diccionarios y sets en Python para extraer claves, valores o pares, ordenar datos y eliminar duplicados. Con estos conceptos podrás imprimir información estructurada, verificar la existencia de elementos y crear nuevos diccionarios en una sola línea, todo de forma clara y eficiente.",
        code: "for clave, valor in {\"a\": 1}.items():\n    print(clave, valor)",
        exercises: ["py-encuesta", "py-ofertas"]
      },
      {
        id: "py-anidar", title: "Datos dentro de datos", lang: "python",
        lesson: "En esta lección aprenderás a organizar datos complejos usando listas y diccionarios anidados. Descubrirás cómo representar colecciones de objetos, cómo agrupar valores por claves y cómo acceder a información profunda sin perder claridad. Al finalizar, podrás estructurar y manipular datos de forma flexible y eficiente.",
        code: "gente = [{\"nombre\": \"ana\"}]\nprint(gente[0][\"nombre\"])",
        exercises: ["py-mascotas", "py-ventas-zona"]
      },
      {
        id: "py-entrada", title: "Preguntar con input", lang: "python",
        lesson: "`input()` permite que el programa haga preguntas al usuario y reciba su respuesta como texto. Sirve para interactuar, obtener datos y decidir qué hacer después. Al final de la lección sabrás cómo mostrar mensajes, leer respuestas de una o varias líneas, convertirlas a números y validar la entrada repitiendo la pregunta cuando sea necesario.",
        code: "nombre = input(\"¿Cómo te llamas? \")\nprint(nombre)",
        exercises: ["py-reserva", "py-multiplo-diez"]
      },
      {
        id: "py-while", title: "Repetir con while", lang: "python",
        lesson: "El bucle `while` permite repetir un bloque de código mientras una condición sea verdadera, ideal para situaciones donde no se conoce de antemano cuántas iteraciones se necesitan, como esperar una entrada del usuario o vaciar una lista. Al terminar la lección sabrás crear bucles `while`, usar `break` y `continue`, manejar banderas, mover y eliminar elementos de listas y rellenar diccionarios mediante entradas repetidas.",
        code: "n = 3\nwhile n:\n    print(n)\n    n -= 1",
        exercises: ["py-ingredientes", "py-sin-pastrami", "py-adivina"]
      },
      {
        id: "py-funciones", title: "Funciones", lang: "python",
        lesson: "Una función es un bloque de código con nombre que puedes reutilizar. Sirve para organizar tareas repetitivas y separar la lógica del programa. Después de esta lección sabrás crear funciones, pasarles argumentos por posición o por nombre, usar valores por defecto y evitar errores comunes al llamarlas.",
        code: "def saludar(nombre=\"mundo\"):\n    print(f\"Hola, {nombre}\")\n\nsaludar()",
        exercises: ["py-saludo", "py-camiseta", "py-sin-acumular"]
      },
      {
        id: "py-retorno", title: "Devolver resultados", lang: "python",
        lesson: "En esta lección aprendes a usar `return` para devolver valores, cómo manejar datos opcionales, devolver varias cosas y evitar que una función modifique listas externas. Con esto podrás crear funciones que entreguen resultados claros y controlados, reutilizables y sin efectos secundarios inesperados.",
        code: "def doble(n):\n    return n * 2\n\nprint(doble(4))",
        exercises: ["py-pares-cuadrados", "py-palindromo", "py-frecuencias", "py-sin-repetidos", "py-agrupar", "py-dos-sumas", "py-ficha-disco", "py-mover-lista"]
      },
      {
        id: "py-argumentos", title: "Argumentos sin límite", lang: "python",
        lesson: "En esta lección aprenderás a usar `*args` y `**kwargs` para recibir cualquier número de argumentos, tanto posicionales como nombrados. Con esto podrás crear funciones flexibles que acepten listas o diccionarios de datos sin saber cuántos serán, lo que simplifica la programación de interfaces y la reutilización de código.",
        code: "def pizza(*extras):\n    print(len(extras))\n\npizza(\"ajo\", \"queso\")",
        exercises: ["py-top-alumnos", "py-sandwich", "py-auto-opciones"]
      },
      {
        id: "py-modulos", title: "Módulos", lang: "python",
        lesson: "Los módulos te permiten dividir tu código en archivos separados, importarlos y reutilizarlos. Así evitas repetir funciones y mantienes tu proyecto organizado. Al final aprenderás a crear módulos, importar partes específicas, usar la biblioteca estándar y controlar la ejecución de archivos.",
        code: "from random import randint\n\nprint(1 <= randint(1, 6) <= 6)",
        exercises: ["py-modulo-texto", "py-dado-cargado"]
      },
      {
        id: "py-clases", title: "Clases", lang: "python",
        lesson: "En esta lección aprenderás a crear tus propios tipos de objetos con datos y comportamientos. Con las clases puedes modelar entidades del mundo real, como perros, autos o libros, y controlar cómo se inicializan, modifican y presentan sus datos. Al terminar, podrás diseñar y usar clases que encapsulan información y lógica de forma clara y segura.",
        code: "class Perro:\n    def __init__(self, nombre):\n        self.nombre = nombre\n\nprint(Perro(\"Rex\").nombre)",
        exercises: ["py-clase-cuenta", "py-clase-restaurante", "py-clase-odometro"]
      },
      {
        id: "py-herencia", title: "Herencia", lang: "python",
        lesson: "La herencia te permite crear nuevas clases basándote en otras existentes, evitando repetir código. Resuelve el problema de mantener lógica común en varios objetos. Aprenderás a reutilizar atributos, modificar comportamientos específicos y combinar objetos de forma eficiente en tus proyectos.",
        code: "class Auto:\n    ruedas = 4\n\nclass Electrico(Auto):\n    pass\n\nprint(Electrico().ruedas)",
        exercises: ["py-carrito-helados", "py-bateria"]
      },
      {
        id: "py-archivos", title: "Archivos", lang: "python",
        lesson: "En esta lección aprenderás a manejar archivos de texto con Python: abrirlos, leer su contenido completo o línea a línea, escribir datos nuevos o añadir información al final, y manipular rutas usando `pathlib`. Así podrás guardar resultados, cargar configuraciones y localizar archivos en tu proyecto.",
        code: "with open(\"a.txt\", \"w\") as f:\n    f.write(\"hola\")\nprint(open(\"a.txt\").read())",
        exercises: ["py-libro-visitas", "py-numerar-lineas"]
      },
      {
        id: "py-excepciones", title: "Excepciones", lang: "python",
        lesson: "En esta lección aprenderás a controlar los errores con excepciones en Python. Con `try` y `except` podrás evitar que tu programa se detenga y decidir qué hacer cuando algo falla. También descubrirás cómo usar `else` para código que solo se ejecuta cuando no hay errores, cómo manejar archivos inexistentes, cuándo ignorar errores con `pass` y cómo lanzar tus propios errores con `raise` para que otros los manejen.",
        code: "try:\n    int(\"hola\")\nexcept ValueError:\n    print(\"no es un número\")",
        exercises: ["py-division-segura", "py-sumar-seguro", "py-contar-palabras", "py-validar-edad"]
      },
      {
        id: "py-json", title: "Guardar datos con JSON", lang: "python",
        lesson: "Con JSON puedes guardar listas y diccionarios en archivos y volverlos a usar cuando quieras, sin depender de la memoria del programa. Este formato es universal, por lo que otros lenguajes también pueden leerlo. Al terminar, sabrás cómo almacenar datos, recuperarlos y mantener tu código limpio y organizado.",
        code: "import json\n\nprint(json.dumps({\"a\": [1, 2]}))",
        exercises: ["py-favorito", "py-agenda-json"]
      },
      {
        id: "py-tests", title: "Tests", lang: "python",
        lesson: "Los tests son fragmentos de código que verifican que otras partes del programa funcionen como esperas. Con `unittest` puedes automatizar esas comprobaciones, detectar errores rápidamente y mantener la confianza al cambiar el código. Al terminar la lección sabrás crear, ejecutar y organizar pruebas para funciones y clases en Python.",
        code: "import unittest\n\nclass T(unittest.TestCase):\n    def test_suma(self):\n        self.assertEqual(1 + 1, 2)\n\nunittest.main()",
        exercises: ["py-tests-ciudad", "py-pasar-tests"]
      },
      {
        id: "py-juego-ventana", title: "La ventana y el bucle", lang: "python",
        lesson: "En esta lección aprenderás a crear una ventana con `pygame`, manejar su bucle principal y dibujar elementos básicos. El concepto resuelve el problema de actualizar la pantalla de forma continua mientras se procesan eventos como teclas o el cierre de la ventana. Al terminar podrás abrir una ventana, controlar su ciclo de vida y dibujar formas con colores y coordenadas.",
        code: "import pygame\n\npygame.init()\npantalla = pygame.display.set_mode((200, 100))\npantalla.fill((20, 90, 80))\npygame.display.flip()",
        exercises: ["py-centrar", "py-contar-teclas"]
      },
      {
        id: "py-juego-nave", title: "Una nave que se mueve", lang: "python",
        lesson: "En este módulo aprenderás a usar `Rect` para manejar posición y tamaño de objetos, a crear una clase que represente la nave con su imagen y su rectángulo, a responder al teclado y a moverla de forma continua sin que salga de la pantalla, incluso con velocidades fraccionarias. Al terminar podrás programar una nave que se desplaza suavemente y controla sus límites.",
        code: "import pygame\n\nnave = pygame.Rect(0, 0, 40, 30)\nnave.midbottom = (180, 400)\nprint(nave.topleft)",
        exercises: ["py-nave-limites", "py-banderas-teclado"]
      },
      {
        id: "py-juego-disparos", title: "Disparos", lang: "python",
        lesson: "Los `Sprite` y los `Group` de pygame permiten gestionar cientos de balas como una sola colección, actualizándolas y dibujándolas con una única instrucción. Así se evita el manejo manual de cada objeto y se elimina de la memoria lo que ya no se ve, logrando un juego más fluido y eficiente.",
        code: "import pygame\n\nbalas = pygame.sprite.Group()\nprint(len(balas))",
        exercises: ["py-balas", "py-disparo-limite"]
      },
      {
        id: "py-juego-flota", title: "La flota", lang: "python",
        lesson: "En esta lección aprendes a organizar una flota de enemigos en un juego. Calculas cuántos caben en una fila, distribuyes filas y columnas con bucles anidados, mueves toda la flota como un bloque y haces que cambie de dirección al tocar el borde. Al terminar, podrás crear y controlar una flota de sprites que se desplaza y reacciona al borde de la pantalla.",
        code: "print([(f, c) for f in range(2) for c in range(3)])",
        exercises: ["py-cuantos-entran", "py-flota-gira"]
      },
      {
        id: "py-juego-choques", title: "Choques y vidas", lang: "python",
        lesson: "Aprenderás a detectar cuándo dos objetos se tocan, a eliminar enemigos con disparos, a generar nuevas oleadas y a gestionar las vidas del jugador. Al terminar, podrás implementar la lógica de colisiones y el ciclo de vida de un juego arcade en Python.",
        code: "import pygame\n\na = pygame.Rect(0, 0, 20, 20)\nprint(a.colliderect((10, 10, 20, 20)))",
        exercises: ["py-recoger-monedas", "py-partida"]
      },
      {
        id: "py-juego-puntos", title: "Puntos, niveles y récord", lang: "python",
        lesson: "Aprenderás a mostrar texto en pantalla con `pygame`, crear un botón que inicie la partida, aumentar la dificultad al subir de nivel, contabilizar correctamente los puntos cuando una bala impacta varios enemigos y guardar el récord en un archivo para futuras sesiones. Al terminar podrás implementar una interfaz básica de juego con puntuación persistente.",
        code: "puntos = 1_250\nprint(f\"{puntos:,}\")",
        exercises: ["py-puntaje", "py-boton-jugar"]
      },
      {
        id: "py-graficos", title: "Gráficos con matplotlib", lang: "python",
        lesson: "Aprenderás a visualizar datos con `matplotlib`, una herramienta esencial para entender patrones en números. Crearás gráficos de líneas, dispersión y barras que resuelven el problema de la complejidad al analizar grandes volúmenes de información. Al final, podrás generar, etiquetar y guardar visualizaciones claras que comunican resultados de forma efectiva.",
        code: "import matplotlib.pyplot as plt\n\nplt.plot([1, 4, 9, 16])\nplt.show()",
        exercises: ["py-grafico-cubos", "py-dos-series"]
      },
      {
        id: "py-azar", title: "Datos al azar", lang: "python",
        lesson: "En esta lección aprenderás a generar datos aleatorios con Python, a visualizarlos y a analizar su comportamiento. Verás cómo simular un paseo aleatorio, dibujar su trayectoria, modelar lanzamientos de un dado y reproducir resultados usando semillas. Al terminar podrás crear experimentos al azar, contar ocurrencias y obtener patrones consistentes.",
        code: "from random import choice\n\nprint(choice([\"cara\", \"cruz\"]) in (\"cara\", \"cruz\"))",
        exercises: ["py-paseo", "py-frecuencias-dado"]
      },
      {
        id: "py-pygal", title: "Gráficos con Pygal", lang: "python",
        lesson: "Pygal genera gráficos SVG que mantienen su nitidez al escalar, lo que los hace ideales para informes, presentaciones y sitios web. Con esta herramienta aprenderás a crear barras, personalizar estilos y añadir interactividad, obteniendo visualizaciones claras y profesionales.",
        code: "import pygal\n\ng = pygal.Bar()\ng.add(\"a\", [1, 3, 2])\ng.render_to_file(\"g.svg\")",
        exercises: ["py-barras-pygal"]
      },
      {
        id: "py-csv", title: "Archivos CSV y fechas", lang: "python",
        lesson: "Un archivo CSV es una tabla escrita como texto, donde cada fila está en una línea y los valores se separan por comas. Aprenderás a leer esos datos, convertir las fechas a objetos de Python, manejar filas incompletas sin que el programa falle y, finalmente, graficar la información temporal con matplotlib. Al terminar podrás procesar datos reales y visualizarlos de forma clara.",
        code: "from datetime import datetime\n\nprint(datetime.strptime(\"2026-07-01\", \"%Y-%m-%d\").year)",
        exercises: ["py-csv-maximas", "py-csv-huecos"]
      },
      {
        id: "py-mapas", title: "JSON y mapas", lang: "python",
        lesson: "En esta lección aprenderás a transformar datos en formato JSON, extraer la información que necesitas y representarla visualmente en un mapa del mundo usando pygal. Así podrás convertir listas de diccionarios en gráficos claros que muestran, por ejemplo, la población de cada país en un año determinado.",
        code: "from pygal.maps.world import World\n\nm = World()\nm.add(\"\", {\"br\": 196, \"ar\": 40})\nm.render_to_file(\"m.svg\")",
        exercises: ["py-agrupar-paises", "py-codigo-pais"]
      },
      {
        id: "py-apis", title: "Usar una API", lang: "python",
        lesson: "Una API es como un camarero que te entrega datos estructurados en vez de una página web. Con `requests.get()` solicitas la información, verificas que el pedido haya tenido éxito y la transformas en algo útil, como un gráfico. Al terminar podrás obtener datos de un servidor, manejarlos y visualizarlos con Python.",
        code: "import requests\n\nr = requests.get(\"https://api.practica.dev/repos\")\nprint(r.status_code)",
        exercises: ["py-mejores-repos", "py-titular"]
      },
      {
        id: "py-django-modelos", title: "Django: proyecto y modelos", lang: "python",
        lesson: "Un proyecto de Django es la estructura que aloja todo tu sitio web, y dentro de él las apps son módulos que agrupan funcionalidades. Cada app define modelos, que Django traduce automáticamente a tablas de base de datos, permitiendo almacenar y consultar datos sin escribir SQL. Al terminar la lección sabrás crear un proyecto, definir modelos, generar migraciones y consultar la información desde el shell.",
        code: "from django.conf import settings\n\nprint(settings.ROOT_URLCONF)",
        exercises: ["py-modelo-pizza", "py-consultas-orm"]
      },
      {
        id: "py-django-paginas", title: "Django: páginas", lang: "python",
        lesson: "Una página en Django se compone de una URL, una vista que procesa la petición y una plantilla que genera el HTML. Aprenderás a conectar esas tres piezas, a reutilizar una base común, a mostrar datos dinámicos y a organizar URLs por aplicación, además de usar el panel de administración para gestionar tu contenido.",
        code: "from django.template import engines\n\nprint(engines[\"django\"].from_string(\"{{ x|upper }}\").render({\"x\": \"hola\"}))",
        exercises: ["py-pagina-temas", "py-detalle-404"]
      },
      {
        id: "py-django-formularios", title: "Django: formularios", lang: "python",
        lesson: "En esta lección aprenderás a usar formularios en Django: crear un formulario a partir de un modelo, mostrarlos y guardarlos en una sola vista, protegerlos con CSRF y editar registros existentes. Al terminar, podrás generar formularios automáticamente, validar datos, protegerlos contra ataques y actualizar entradas sin crear duplicados.",
        code: "from django import forms\n\nprint(forms.IntegerField().clean(\"5\"))",
        exercises: ["py-form-entrada"]
      },
      {
        id: "py-django-usuarios", title: "Django: usuarios", lang: "python",
        lesson: "En Django, la gestión de usuarios permite que cada persona tenga su cuenta, inicie y cierre sesión, y acceda solo a su información. Con estas herramientas podrás crear formularios de registro, proteger vistas y asegurarte de que cada registro pertenezca al usuario que lo creó.",
        code: "from django.contrib.auth.models import User\n\nprint(User.objects.create_user(\"ana\"))",
        exercises: ["py-solo-lo-mio"]
      },
      {
        id: "py-django-publicar", title: "Django: publicar", lang: "python",
        lesson: "En esta etapa aprendes a dar un aspecto profesional a tu sitio Django, prepararlo para su publicación y subirlo a un servidor. Descubrirás cómo usar Bootstrap para estilizar tu HTML, cómo proteger la configuración con variables de entorno, cómo preparar el entorno de producción con gunicorn y collectstatic, y cómo desplegar el proyecto con Git en plataformas modernas. Al finalizar, podrás publicar tu aplicación con confianza y seguridad.",
        code: "import os\n\nprint(os.environ.get(\"DEBUG\", \"no\"))",
        exercises: ["py-ajustes-entorno"]
      }
    ]
  },
  {
    id: "bash", stage: "Etapa 11 · Terminal Linux / Bash",
    goal: "Dominar la terminal: archivos, textos, tuberías y guiones propios, en la app y en Termux.",
    groups: { "bash-archivos": "Lo básico", "bash-pipes": "Trabajar con textos", "bash-guiones": "Escribir guiones", "bash-empaquetar": "Tu sistema" },
    topics: [
      {
        id: "bash-archivos", title: "Carpetas, archivos y redirecciones", lang: "bash",
        lesson: "La terminal de Linux permite crear carpetas anidadas (`mkdir -p`), copiar (`cp`), borrar (`rm`) y guardar la salida de cualquier comando en un archivo usando `>` o `>>`.",
        code: "mkdir -p docs/guias\necho \"Listo\" > docs/guias/inicio.txt\nls -l docs/guias",
        exercises: ["bash-estructura", "bash-copiar-limpiar"]
      },
      {
        id: "bash-mirar", title: "Mirar archivos y pedir ayuda", lang: "bash",
        lesson: "En esta lección aprendes a inspeccionar archivos sin abrirlos con un editor, a extraer partes específicas, a contar líneas o palabras y a comparar versiones. También verás cómo obtener ayuda rápida de cualquier comando y distinguir si un nombre es un programa externo o una builtin de Bash. Al terminar podrás usar `head`, `tail`, `wc`, `diff` y `--help` de forma práctica en tu terminal.",
        code: "tail -n +2 datos/ventas.csv\nwc -l < notas.txt",
        exercises: ["bash-ultimas-lineas", "bash-sin-encabezado"]
      },
      {
        id: "bash-comodines", title: "Comodines y nombres de archivo", lang: "bash",
        lesson: "Los comodines de Bash (`*`, `?` y `[ ]`) buscan varios archivos a la vez sin escribir cada nombre, y las llaves `{ }` escriben combinaciones por ti. Sirven para buscar, listar o crear grupos de archivos de forma rápida, incluso cuando sus nombres contienen espacios o caracteres especiales. Al terminar la lección podrás usar estos patrones para filtrar, generar y manipular archivos de manera eficiente.",
        code: "echo src/*.js\nmkdir -p web/{css,js,img}",
        exercises: ["bash-ordenar-descargas", "bash-estructura-llaves", "bash-nombre-con-espacios"]
      },
      {
        id: "bash-permisos", title: "Permisos", lang: "bash",
        lesson: "En Linux cada archivo lleva un conjunto de permisos que indica quién puede leer, escribir o ejecutar. Con `chmod` puedes modificar esos permisos usando letras o números. Al final de la lección sabrás cómo interpretar la salida de `ls -l`, cambiar permisos con `chmod` y usar la numeración octal para controlar el acceso a archivos y carpetas.",
        code: "chmod 600 notas.txt\nstat -c '%a %A' notas.txt",
        exercises: ["bash-permiso-guion", "bash-clave-privada"]
      },
      {
        id: "bash-pipes", title: "Tuberías, grep, sort, uniq y cut", lang: "bash",
        lesson: "El verdadero poder de Unix está en encadenar herramientas pequeñas con tuberías (`|`): filtrar con `grep`, extraer columnas con `cut`, ordenar con `sort`, quitar duplicados con `uniq` y contar líneas con `wc -l`.",
        code: "grep bebidas datos/ventas.csv | cut -d , -f 1 | sort",
        exercises: ["bash-filtrar-logs", "bash-tuberias", "bash-dedup", "bash-csv"]
      },
      {
        id: "bash-redirecciones", title: "Salidas, errores y entradas", lang: "bash",
        lesson: "Cada comando en Linux genera una salida normal y otra de errores, además de recibir entrada. Aprender a dirigir estos flujos hacia archivos o a descartarlos te permite depurar procesos sin perder datos útiles. Al terminar, sabrás redirigir salidas, silenciar avisos y usar archivos como fuente de datos.",
        code: "cat nada.txt 2> /dev/null || echo \"no está\"",
        exercises: ["bash-separar-errores", "bash-config", "bash-bitacora"]
      },
      {
        id: "bash-grep", title: "Buscar con patrones", lang: "bash",
        lesson: "`grep` es una herramienta de línea de comandos que busca texto dentro de archivos usando patrones. Sirve para localizar rápidamente información específica, como errores o configuraciones, sin abrir cada archivo. Al terminar la lección podrás filtrar líneas, contar coincidencias y combinar opciones para búsquedas precisas en proyectos completos.",
        code: "grep -E '^(WARN|ERROR)' logs/app.log",
        exercises: ["bash-sacar-correos", "bash-sin-comentarios", "bash-hay-errores"]
      },
      {
        id: "bash-sed", title: "Cambiar textos con sed", lang: "bash",
        lesson: "La herramienta `sed` permite modificar, eliminar o seleccionar líneas de texto directamente desde la terminal sin necesidad de abrir editores. Resuelve la necesidad de aplicar cambios masivos y consistentes en múltiples archivos de configuración o registros de forma rápida. Al finalizar, podrás automatizar reemplazos de texto, editar archivos in situ y filtrar contenido específico usando patrones regulares.",
        code: "sed 's/3000/8080/' src/app.js",
        exercises: ["bash-cambiar-puerto", "bash-fecha-al-reves", "bash-lista-markdown"]
      },
      {
        id: "bash-awk", title: "Columnas y totales con awk", lang: "bash",
        lesson: "`awk` divide cada línea en columnas y permite filtrar, sumar y agrupar datos como si fuera una hoja de cálculo, pero todo en una sola orden. Con él puedes extraer columnas, cambiar separadores, seleccionar filas por condiciones, acumular totales y organizar resultados, lo que facilita el análisis de archivos de registro o CSV.",
        code: "awk -F, 'NR > 1 {t += $3}\n  END {print t}' datos/ventas.csv",
        exercises: ["bash-columnas-awk", "bash-total-categoria", "bash-promedio-awk"]
      },
      {
        id: "bash-transformar", title: "Ordenar, contar y comparar", lang: "bash",
        lesson: "En esta lección aprenderás a usar herramientas básicas de Bash como `tr`, `sort`, `uniq`, `paste` y `comm` para transformar texto, ordenar datos, contar repeticiones, combinar líneas y comparar listas. Con estos comandos podrás crear rankings, limpiar archivos y detectar coincidencias entre conjuntos de datos de forma rápida y sencilla.",
        code: "cut -d ' ' -f 1 logs/app.log |\n  sort | uniq -c | sort -nr",
        exercises: ["bash-ranking", "bash-palabras-frecuentes", "bash-en-los-dos"]
      },
      {
        id: "bash-buscar", title: "Buscar archivos con find", lang: "bash",
        lesson: "`find` te permite localizar archivos en tu sistema usando criterios como nombre, tamaño o fecha. Con `xargs` puedes ejecutar una acción sobre cada resultado, lo que facilita tareas de mantenimiento y búsqueda avanzada. Al terminar, sabrás cómo filtrar y manipular archivos de forma eficiente.",
        code: "find . -name '*.js' | xargs wc -l",
        exercises: ["bash-borrar-temporales", "bash-quien-usa"]
      },
      {
        id: "bash-json", title: "Leer JSON con jq", lang: "bash",
        lesson: "`jq` es una herramienta de línea de comandos que te permite extraer, filtrar y transformar datos en formato JSON sin escribir un programa completo. Cuando una API devuelve un objeto JSON, `jq` te ayuda a obtener solo la información que necesitas, a recorrer listas, a aplicar filtros y a sumar valores de forma rápida y segura.",
        code: "echo '{\"nombre\":\"Ana\"}' | jq -r '.nombre'",
        exercises: ["bash-jq-deudores", "bash-jq-cobrado"]
      },
      {
        id: "bash-guiones", title: "Tu primer guion", lang: "bash",
        lesson: "Un guion de Bash es simplemente un archivo de texto que contiene las mismas órdenes que escribirías una a una en la terminal. Sirve para automatizar tareas repetitivas o combinar varios comandos en una sola acción. Al terminar la lección podrás crear, ejecutar y pasar argumentos a tus propios guiones como si fueran comandos habituales.",
        code: "#!/usr/bin/env bash\necho \"Hola, $1\"",
        exercises: ["bash-guion-tarjeta", "bash-guion-lista"]
      },
      {
        id: "bash-variables", title: "Variables y comillas", lang: "bash",
        lesson: "En Bash una variable es una caja que guarda texto o el resultado de una orden. Las comillas controlan qué partes del texto se sustituyen por su valor y qué partes se dejan tal cual. Con este conocimiento podrás crear scripts que manejen datos dinámicos, interpolen variables dentro de cadenas y ejecuten comandos dentro de variables.",
        code: "errores=$(grep -c ERROR logs/app.log)\necho \"Hay $errores errores\"",
        exercises: ["bash-saludo-defecto", "bash-informe-variables", "bash-jq-resumen"]
      },
      {
        id: "bash-recortes", title: "Recortar y cambiar textos", lang: "bash",
        lesson: "En Bash, las expresiones entre llaves permiten recortar y modificar el contenido de una variable sin cambiar su valor original. Con ellas puedes quitar extensiones, extraer nombres de archivos, obtener longitudes, cambiar mayúsculas o minúsculas, y reemplazar caracteres, lo que facilita la creación de nombres de archivo limpios y la manipulación de textos en scripts.",
        code: "foto=\"playa.jpg\"\necho \"${foto%.*}.png\"",
        exercises: ["bash-partes-ruta", "bash-nombre-limpio"]
      },
      {
        id: "bash-cuentas", title: "Cuentas", lang: "bash",
        lesson: "En Bash, la aritmética con enteros se hace dentro de `$(())`. Con esto puedes sumar, restar, multiplicar, dividir y obtener restos o potencias. Si necesitas decimales, `awk` es la herramienta adecuada. Al final, sabrás cómo realizar cálculos simples y cómo usar `awk` para operaciones con números flotantes.",
        code: "minutos=135\necho \"$((minutos / 60)) h\"",
        exercises: ["bash-cajas", "bash-duracion"]
      },
      {
        id: "bash-if", title: "Decidir", lang: "bash",
        lesson: "En Bash cada comando devuelve un código numérico: 0 indica éxito y cualquier otro indica error. Con `if` podemos actuar según ese código, mientras que `[[ ]]` nos permite preguntar por la existencia de archivos, comparar textos o números, y decidir el flujo del script. Al terminar la lección sabrás leer códigos de salida, usar pruebas condicionales y escribir scripts que tomen decisiones automáticas.",
        code: "if [[ -f notas.txt ]]; then\n  echo \"hay notas\"\nfi",
        exercises: ["bash-que-es", "bash-nota-letra", "bash-respaldar-uno"]
      },
      {
        id: "bash-case", title: "Elegir y preguntar", lang: "bash",
        lesson: "`case` te permite elegir entre varios patrones, mientras que `read` captura la respuesta del usuario. Juntos crean menús interactivos que guían al usuario a través de opciones sin complicaciones. Al finalizar, sabrás construir menús simples y robustos en Bash.",
        code: "read -r -p \"¿Seguro? \" resp\ncase \"$resp\" in\n  [sS]*) echo \"hecho\" ;;\nesac",
        exercises: ["bash-tipo-archivo", "bash-confirmar"]
      },
      {
        id: "bash-for", title: "Repetir con for", lang: "bash",
        lesson: "El bucle `for` de Bash recorre secuencialmente cada elemento de una lista, ya sea una serie de palabras, números generados con `{1..n}` o los nombres de archivos que coinciden con un patrón. Sirve para automatizar tareas repetitivas sin escribir código duplicado y, al terminar la lección, podrás crear bucles que procesen datos, manipulen archivos y realicen cálculos de forma sencilla.",
        code: "for f in src/*.js; do\n  echo \"$f\"\ndone",
        exercises: ["bash-tabla", "bash-cambiar-extension", "bash-mayor-de-todos"]
      },
      {
        id: "bash-while", title: "Repetir con while", lang: "bash",
        lesson: "El bucle `while` ejecuta instrucciones repetidamente mientras una condición sea verdadera. Es ideal para procesar archivos línea por línea o columnas de CSV sin saber de antemano cuántas filas existen. Al terminar, podrás automatizar la lectura de datos y controlar el flujo con saltos o interrupciones precisas.",
        code: "while read -r linea; do\n  echo \"> $linea\"\ndone < notas.txt",
        exercises: ["bash-cuenta-regresiva", "bash-leer-csv", "bash-sumar-hasta-fin"]
      },
      {
        id: "bash-funciones", title: "Funciones", lang: "bash",
        lesson: "Una función en Bash es un bloque de órdenes con nombre que puedes invocar como si fuera un comando. Sirve para reutilizar código y organizar scripts, evitando repetir instrucciones. Al terminar la lección podrás crear funciones, manejar sus variables con `local`, devolver valores y usar códigos de salida para decidir flujos.",
        code: "saludar() {\n  echo \"Hola, $1\"\n}\nsaludar Ana",
        exercises: ["bash-func-par", "bash-func-repetir"]
      },
      {
        id: "bash-arrays", title: "Listas", lang: "bash",
        lesson: "En Bash, una lista es una variable que puede contener varios valores, incluso con espacios. Se declara entre paréntesis y se accede con índices; el operador `+=` permite añadir elementos. Con `declare -A` se crean listas asociativas que usan claves de texto en lugar de números, como un objeto JavaScript. Aprenderás a crear, manipular y consultar listas, a tomar una parte, a eliminar elementos, a leer archivos línea por línea y a contar ocurrencias de palabras, lo que te permite organizar datos de forma flexible y eficiente.",
        code: "frutas=(pera \"uva negra\")\necho \"${#frutas[@]}\"",
        exercises: ["bash-array-largos", "bash-votos"]
      },
      {
        id: "bash-robusto", title: "Guiones a prueba de fallos", lang: "bash",
        lesson: "Los scripts de Bash pueden seguir ejecutándose aunque una orden falle, lo que oculta errores y deja recursos sin limpiar. Con `set -euo pipefail` haces que el script se detenga ante cualquier fallo, variable no definida o tubería rota, y con `trap` garantizas una limpieza al terminar. Al final podrás escribir guiones robustos, manejar opciones de línea de comandos y depurarlos con herramientas integradas.",
        code: "set -euo pipefail\ntrap 'rm -f orden.tmp' EXIT",
        exercises: ["bash-estricto", "bash-limpiar-siempre", "bash-opciones"]
      },
      {
        id: "bash-empaquetar", title: "Empaquetar y respaldar", lang: "bash",
        lesson: "`tar` crea un archivo que contiene una carpeta completa, y `gzip` lo comprime, reduciendo su tamaño. Esta combinación permite hacer copias de seguridad rápidas y portables, facilitando el traslado y la restauración de datos sin perder la estructura original.",
        code: "tar -czf codigo.tar.gz src\ntar -tzf codigo.tar.gz",
        exercises: ["bash-respaldo-tar"]
      },
      {
        id: "bash-procesos", title: "Programas en marcha", lang: "bash",
        lesson: "En Linux cada programa que se ejecuta se identifica con un número llamado PID, que te permite localizarlo, controlarlo o dejarlo en segundo plano. Con estos comandos aprenderás a ver qué procesos están activos, a detenerlos de forma segura y a gestionar el uso del disco, habilidades esenciales para administrar tu sistema.",
        code: "sleep 1 &\nwait\necho \"listo\"",
        exercises: []
      },
      {
        id: "bash-termux", title: "Termux y tu teléfono", lang: "bash",
        lesson: "En esta lección aprenderás a manejar Termux como si fuera una pequeña distribución Linux dentro de tu móvil. Verás cómo instalar paquetes, crear alias y variables permanentes, ampliar el `PATH` para usar tus propios scripts, descargar datos y conectar a otras máquinas, y finalmente acceder al almacenamiento real del teléfono para manipular tus archivos. Al terminar podrás automatizar tareas en Android con los mismos comandos que usarías en un escritorio.",
        code: "echo \"alias ll='ls -l'\" >> ~/.bashrc\nsource ~/.bashrc",
        exercises: ["bash-configurar-terminal", "bash-instalado"]
      }
    ]
  }
];

/* Dónde seguir leyendo sobre cada tema o proyecto: página impresa y título de la sección. El
   texto y los ejemplos de la app son propios; estos libros sirven para ampliar. */
const LIBROS = {
  eloquent: { title: "JavaScript Eloquente", author: "Marijn Haverbeke, 4.ª edición", pdf: 12 },
  guia: { title: "JavaScript: O Guia Definitivo", author: "David Flanagan, 6.ª edición, de 2011", pdf: 18 },
  java: { title: "Head First Java", author: "Kathy Sierra, Bert Bates y Trisha Gee, 3.ª edición, en inglés", pdf: 38 },
  sql: { title: "Head First SQL", author: "Lynn Beighley, de 2007, en inglés", pdf: 34 },
  ts: { title: "Learning TypeScript", author: "Josh Goldberg, de 2022, en inglés", pdf: 26 },
  react: { title: "Learning React", author: "Alex Banks y Eve Porcello, de 2017, en inglés", pdf: 14 },
  python: { title: "Curso Intensivo de Python", author: "Eric Matthes, de 2016, en portugués", pdf: 0 }
};
const LECTURAS = {
  variables: { eloquent: [[10, "Valores, Tipos y Operadores"], [23, "Bindings"]], guia: [[28, "Tipos, valores e variáveis"]] },
  condicionales: { eloquent: [[28, "Ejecución condicional"], [30, "Bucles while y do"]], guia: [[90, "Condicionais"], [95, "Laços"]] },
  funciones: { eloquent: [[39, "Definir una función"], [47, "Clausura"]], guia: [[166, "Argumentos e parâmetros de função"], [175, "Closures"]] },
  arrays: { eloquent: [[69, "Más arreología"], [86, "Filtrado de arrays"]], guia: [[144, "Métodos de array"]] },
  objetos: { eloquent: [[60, "Objetos"], [75, "Desestructuración"]], guia: [[113, "Criando objetos"]] },
  strings: { eloquent: [[71, "Strings y sus propiedades"], [90, "Cadenas y códigos de caracteres"]], guia: [[35, "Texto"]] },
  colecciones: { eloquent: [[103, "Mapas"]] },
  algoritmos: { eloquent: [[82, "Abstracción"], [123, "Búsqueda de caminos"]] },
  recursion: { eloquent: [[44, "La pila de llamadas"], [48, "Recursión"]] },
  clases: { eloquent: [[99, "Clases"], [106, "Getters, setters y estáticos"], [111, "Herencia"]], guia: [[222, "Subclasses"]] },
  errores: { eloquent: [[134, "Excepciones"], [137, "Captura selectiva"]] },
  regex: { eloquent: [[142, "Creando una expresión regular"], [154, "El método replace"]], guia: [[245, "Definindo expressões regulares"]] },
  async: { eloquent: [[182, "Promesas"], [189, "Funciones asíncronas"]] },
  dom: { eloquent: [[222, "Estructura del documento"], [228, "Creación de nodos"]], guia: [[354, "Selecionando elementos do documento"]] },
  modulos: { eloquent: [[167, "Módulos ES"], [174, "Diseño de módulos"]] },
  conversion: { eloquent: [[18, "Conversión automática de tipos"]], guia: [[44, "Conversões de tipo"]] },
  alcance: { eloquent: [[40, "Ligaduras y ámbitos"], [96, "Métodos"]], guia: [[52, "Escopo de variável"], [161, "Chamando funções"]] },
  prototipos: { eloquent: [[97, "Prototipos"], [102, "Sobrescribiendo propiedades derivadas"]], guia: [[122, "Testando propriedades"], [194, "Classes e protótipos"]] },
  iteradores: { eloquent: [[109, "La interfaz del iterador"], [190, "Generadores"]] },
  fechas: { eloquent: [[149, "La clase Date"]] },
  json: { eloquent: [[62, "Mutabilidad"], [76, "JSON"]], guia: [[135, "Serializando objetos"]] },
  "bucle-eventos": { eloquent: [[195, "El bucle de eventos"], [196, "Errores asincrónicos"], [257, "Debouncing"]], guia: [[332, "Cronômetros"]] },
  pruebas: { eloquent: [[53, "Funciones y efectos secundarios"], [130, "Pruebas"], [131, "Depuración"]] },
  grafos: { eloquent: [[118, "La tarea"], [123, "Búsqueda de caminos"], [346, "Historial de deshacer"]] },
  "regex-avanzado": { eloquent: [[150, "Límites y anticipación"], [155, "Avaricia"], [156, "Creación dinámica de objetos RegExp"], [158, "La propiedad lastIndex"]], guia: [[253, "Métodos de String para comparação de padrões"]] },
  eventos: { eloquent: [[244, "Propagación"], [247, "Eventos de teclado"], [248, "Eventos de puntero"]], guia: [[448, "Chamada de rotina de tratamento de evento"]] },
  formularios: { eloquent: [[317, "Enfoque"], [319, "El formulario en su totalidad"], [321, "Casillas de verificación y botones de radio"]], guia: [[386, "Formulários HTML"]] },
  guardar: { eloquent: [[326, "Almacenando datos del lado del cliente"]], guia: [[575, "localStorage e sessionStorage"]] },
  switch: { eloquent: [[30, "Bucles while y do"], [34, "Despachar un valor con switch"]], guia: [[92, "switch"], [96, "do/while"]] },
  propiedades: { eloquent: [[106, "Getters, setters y estáticos"], [107, "Símbolos"]], guia: [[128, "Atributos de propriedade"]] },
  canvas: { eloquent: [[284, "SVG"], [285, "El elemento canvas"]], guia: [[608, "SVG"], [616, "Elementos gráficos em um <canvas>"]] },
  animacion: { eloquent: [[236, "Posicionamiento y animación"], [274, "Movimiento y colisión"]] },
  "leer-archivos": { eloquent: [[324, "Campos de archivo"]], guia: [[462, "Eventos arrastar e soltar"], [676, "Blobs"]] },
  direcciones: { guia: [[334, "Localização do navegador e navegação"], [656, "Gerenciamento de histórico"]] },
  scroll: { eloquent: [[252, "Eventos de desplazamiento"]], guia: [[380, "Geometria e rolagem"]] },
  cookies: { guia: [[579, "Cookies"]] },
  "tiempo-real": { eloquent: [[372, "Interfaz HTTP"]], guia: [[502, "Comet com eventos Server-Sent"], [665, "Web Workers"]] },
  dispositivo: { eloquent: [[313, "Aislamiento HTTP"]], guia: [[653, "Geolocalização"]] },
  "node-streams": { eloquent: [[360, "Flujos"], [361, "Un servidor de archivos"]] },
  pixel: { eloquent: [[285, "El elemento canvas"], [333, "El estado"], [340, "Herramientas de dibujo"], [346, "Historial de deshacer"]], guia: [[616, "Elementos gráficos em um <canvas>"]] },
  robot: { eloquent: [[116, "Proyecto: Un Robot"], [123, "Búsqueda de caminos"]] },
  plataformas: { eloquent: [[261, "Proyecto: Un juego de plataformas"], [274, "Movimiento y colisión"], [299, "El juego en un canvas"]] },
  charlas: { eloquent: [[370, "Proyecto: Sitio web de intercambio de habilidades"], [374, "El servidor"], [381, "El cliente"]] },
  lenguaje: { eloquent: [[200, "Análisis Sintáctico"], [205, "El evaluador"], [208, "El entorno"]] },
  "node-terminal": { eloquent: [[353, "El comando node"], [354, "Módulos"]] },
  "node-archivos": { eloquent: [[357, "El módulo del sistema de archivos"]] },
  "node-carpetas": { eloquent: [[361, "Un servidor de archivos"]] },
  "node-servidor": { eloquent: [[359, "El módulo HTTP"], [360, "Flujos"], [361, "Un servidor de archivos"], [308, "El protocolo"]] },
  "node-npm": { eloquent: [[169, "Paquetes"], [355, "Instalando con NPM"]] },
  "of-depurar": { eloquent: [[131, "Depuración"]] },
  "of-probar": { eloquent: [[130, "Pruebas"]] },
  "html-formularios": { eloquent: [[315, "Campos de formulario"]] },
  "css-selectores": { eloquent: [[234, "Estilos en cascada"]] },
  "ja-empezar": { java: [[9, "Una clase con main"], [7, "Cómo se organiza el código"]] },
  "ja-tipos": { java: [[50, "Declarar una variable"], [54, "Referencias a objetos"], [290, "Envolver un primitivo"]] },
  "ja-control": { java: [[13, "Condiciones simples"], [114, "Los bucles for"], [151, "Condiciones con varias partes"]] },
  "ja-metodos": { java: [[74, "Pasarle datos a un método"], [79, "Parámetros y valores de vuelta"], [117, "Convertir primitivos"]] },
  "ja-arrays": { java: [[59, "Arrays"], [133, "Qué se puede hacer con ArrayList"], [137, "ArrayList y arrays, comparados"]] },
  "ja-textos": { java: [[295, "De número a texto"], [296, "Dar formato a los números"]] },
  "ja-clases": { java: [[36, "Tu primer objeto"], [238, "Dónde viven las cosas en memoria"], [244, "Constructores"], [277, "Métodos static y normales"]] },
  "ja-encapsular": { java: [[80, "Encapsular"], [154, "Paquetes e import"]] },
  "ja-herencia": { java: [[170, "Entender la herencia"], [181, "«Es un» y «tiene un»"], [192, "Reglas al reemplazar un método"]] },
  "ja-interfaces": { java: [[203, "Clases abstractas"], [208, "Polimorfismo en acción"], [227, "Crear y cumplir una interfaz"]] },
  "ja-colecciones": { java: [[314, "Listas y colecciones"], [320, "Genéricos"], [336, "Ordenar con Comparator"], [347, "HashSet"], [355, "Map"]] },
  "ja-genericos": { java: [[361, "Comodines"]] },
  "ja-red": { java: [[590, "Conectar, mandar y recibir"], [602, "El servidor"], [632, "El chat completo"]] },
  "ja-dibujar": { java: [[473, "Dibujar en un componente"], [492, "Animar"], [511, "Acomodar los componentes"]] },
  "ja-empaquetar": { java: [[685, "Paquetes"]] },
  "ja-lambdas": { java: [[342, "Ordenar con lambdas"], [396, "Interfaces funcionales"]] },
  "ja-streams": { java: [[375, "Qué es un stream"], [384, "Cómo trabajar con streams"], [400, "Filtrar"], [404, "Transformar y quitar repetidos"]] },
  "ja-excepciones": { java: [[428, "Una excepción es un objeto"], [432, "El camino de try y catch"], [438, "El orden de los catch"], [442, "Dejar pasar la excepción"]] },
  "ja-archivos": { java: [[542, "Guardar un objeto"], [559, "Escribir texto"], [566, "Leer texto"], [573, "Path y Files"]] },
  "ja-hilos": { java: [[610, "Hilos"], [622, "Dormir un hilo"], [647, "La llave de un objeto"]] },
  "ja-modernos": { java: [[696, "Enums"], [698, "var"], [699, "Records"]] },
  "ja-eventos": { java: [[465, "Recibir un evento"], [469, "Oyentes y fuentes"], [484, "Clases internas"], [513, "Ordenar una ventana"]] },
  "sql-tablas": { sql: [[19, "CREATE TABLE"], [24, "Tipos de datos"], [178, "Claves primarias"], [307, "Claves foráneas"]] },
  "sql-consultas": { sql: [[57, "Un SELECT mejor"], [73, "Elegir columnas"], [253, "ORDER BY"], [274, "LIMIT"]] },
  "sql-filtros": { sql: [[86, "Comparar"], [96, "AND y OR"], [99, "IS NULL"], [101, "LIKE"], [106, "BETWEEN"]] },
  "sql-cambiar": { sql: [[37, "INSERT"], [129, "DELETE"], [146, "UPDATE"], [484, "Transacciones"]] },
  "sql-normal": { sql: [[171, "Un dato por casilla"], [311, "Uno a muchos"], [315, "La tabla del medio"], [330, "Segunda forma normal"], [336, "Tercera forma normal"]] },
  "sql-alter": { sql: [[203, "Cambiar una tabla"], [205, "Cambiarle el nombre"], [215, "Quitar una columna"], [229, "Llenar una columna con otra"]] },
  "sql-funciones": { sql: [[224, "Funciones de texto"], [535, "Cambiar el tipo"], [537, "Funciones numéricas"]] },
  "sql-resumir": { sql: [[266, "GROUP BY"], [268, "MIN y MAX"], [269, "COUNT"]] },
  "sql-unir": { sql: [[355, "Alias"], [363, "INNER JOIN"], [420, "LEFT JOIN"]] },
  "sql-subconsultas": { sql: [[242, "CASE"], [388, "Tu primera subconsulta"], [403, "IN y NOT IN"], [410, "EXISTS y NOT EXISTS"]] },
  "sql-comparar": { sql: [[388, "Subconsultas"], [522, "Los diez temas que faltaron"]] },
  "sql-ids": { sql: [[178, "Claves primarias"], [307, "Claves foráneas"]] },
  "sql-autounion": { sql: [[426, "RIGHT JOIN"], [433, "Una tabla consigo misma"], [437, "UNION"], [442, "INTERSECT y EXCEPT"]] },
  "sql-vistas": { sql: [[460, "CHECK"], [465, "Crear una vista"], [482, "Transacciones"], [483, "ACID"]] },
  "sql-seguridad": { sql: [[498, "Agregar un usuario"], [500, "GRANT"], [504, "REVOKE"], [512, "Roles"]] },
  "ts-tipos": { ts: [[17, "Qué hay en un tipo"], [21, "Qué se puede asignar"], [22, "Anotar tipos"]] },
  "ts-interfaces": { ts: [[39, "Dar nombre a un tipo"], [87, "Alias o interfaces"], [97, "Extender una interfaz"]] },
  "ts-objetos": { ts: [[45, "Importa la forma"], [47, "Propiedades de más"], [54, "Intersecciones"], [93, "Claves que no conoces"], [99, "Interfaces que se suman"]] },
  "ts-uniones": { ts: [[29, "Uniones"], [31, "Estrechar un tipo"], [33, "Tipos literales"], [53, "Uniones con una marca"]] },
  "ts-funciones": { ts: [[61, "Parámetros"], [65, "Lo que devuelve"], [67, "El tipo de una función"], [72, "Sobrecargas"]] },
  "ts-sobrecargas": { ts: [[72, "Sobrecargas"]] },
  "ts-decoradores": { ts: [[236, "Propiedades en el constructor"], [238, "Decoradores"], [244, "Espacios de nombres"], [249, "Importar solo tipos"]] },
  "ts-enums": { ts: [[80, "Tuplas"], [239, "Enums"]] },
  "ts-genericos": { ts: [[142, "Funciones genéricas"], [155, "Pedir un mínimo"], [159, "Cuándo usarlos"]] },
  "ts-guards": { ts: [[126, "unknown"], [127, "Funciones que comprueban"], [263, "never"]] },
  "ts-clases": { ts: [[103, "Métodos y propiedades"], [111, "Clases e interfaces"], [119, "Clases abstractas"], [120, "Quién puede ver qué"]] },
  "ts-modificadores": { ts: [[129, "keyof"], [131, "typeof"], [132, "as"], [137, "as const"]] },
  "ts-declaraciones": { ts: [[165, "Archivos .d.ts"], [168, "Valores globales"], [173, "Declarar un módulo"], [177, "DefinitelyTyped"]] },
  "ts-config": { ts: [[199, "Opciones de tsc"], [201, "tsconfig.json"]] },
  "ts-mapeados": { ts: [[253, "Tipos mapeados"]] },
  "ts-condicionales": { ts: [[259, "Tipos condicionales"], [262, "infer"], [265, "Textos con forma"]] },
  "re-jsx": { react: [[81, "Elementos con JSX"], [2, "React es una librería"]] },
  "re-piezas": { react: [[60, "El DOM virtual"], [62, "Elementos de React"], [68, "Componentes"]] },
  "re-listas": { react: [[83, "De un array a JSX"]] },
  "re-props": { react: [[109, "Comprobar las props"], [114, "Valores por defecto"]] },
  "re-estado": { react: [[124, "El estado de un componente"], [128, "Empezar con una prop"]] },
  "re-arbol": { react: [[130, "El estado en el árbol"], [131, "Pasar datos hacia abajo"], [134, "Avisar hacia arriba"]] },
  "re-ref": { react: [[119, "Referencias"]] },
  "re-efectos": { react: [[141, "Las etapas de un componente"]] },
  "re-apis": { react: [[159, "Pedir datos con fetch"]] },
  "re-patrones": { react: [[166, "Componentes de orden superior"], [249, "Componentes de mentira"]] },
  "re-reducer": { react: [[187, "Acciones"], [190, "Reductores"]] },
  "re-tienda": { react: [[198, "La tienda"], [201, "Escuchar los cambios"], [206, "Middleware"]] },
  "re-contexto": { react: [[216, "Pasar la tienda por contexto"]] },
  "re-pruebas": { react: [[234, "Probar un reductor"], [245, "Probar componentes"], [258, "Instantáneas"]] },
  "re-librerias": { react: [[158, "Unir librerías con React"], [160, "Una línea de tiempo con D3"]] },
  "re-calidad": { react: [[229, "ESLint"], [258, "Instantáneas"], [262, "Cobertura"]] },
  "re-router": { react: [[273, "React Router"]] },
  "re-servidor": { react: [[297, "Lo mismo en los dos lados"], [310, "Rutas en los dos lados"]] },
  funcional: { react: [[34, "Decir qué, no cómo"], [36, "No modificar"], [38, "Funciones puras"], [48, "Funciones de orden superior"], [52, "Componer"]] },
  "py-empezar": { python: [[35, "Preparar el entorno"], [52, "Ejecutar desde la terminal"], [74, "Comentarios"], [76, "La filosofía de Python"], [682, "Palabras reservadas y funciones incluidas"], [696, "Pedir ayuda"]] },
  "py-variables": { python: [[57, "Variables"], [61, "Textos"]] },
  "py-numeros": { python: [[70, "Números"]] },
  "py-listas": { python: [[80, "Qué es una lista"], [83, "Cambiar, agregar y quitar"], [91, "Ordenar"]] },
  "py-recorrer": { python: [[99, "Recorrer una lista"], [104, "Errores de sangría"], [108, "Listas de números"]] },
  "py-partes": { python: [[112, "List comprehensions"], [114, "Trozos de una lista"], [119, "Tuplas"], [122, "Estilo"]] },
  "py-condiciones": { python: [[129, "Comparaciones"]] },
  "py-if": { python: [[137, "if, elif y else"], [146, "if con listas"]] },
  "py-diccionarios": { python: [[154, "Trabajar con diccionarios"]] },
  "py-recorrer-dic": { python: [[163, "Recorrer un diccionario"]] },
  "py-anidar": { python: [[171, "Anidar"]] },
  "py-entrada": { python: [[182, "Cómo funciona input()"]] },
  "py-while": { python: [[188, "Bucles while"], [196, "while con listas y diccionarios"]] },
  "py-funciones": { python: [[204, "Definir una función"], [207, "Pasar argumentos"]] },
  "py-retorno": { python: [[214, "Valores de retorno"], [221, "Pasar una lista"]] },
  "py-argumentos": { python: [[227, "Cantidad libre de argumentos"]] },
  "py-modulos": { python: [[231, "Funciones en módulos"], [273, "La biblioteca estándar"]] },
  "py-clases": { python: [[242, "Crear y usar una clase"], [248, "Trabajar con clases"]] },
  "py-herencia": { python: [[255, "Herencia"], [264, "Importar clases"]] },
  "py-archivos": { python: [[278, "Leer un archivo"], [289, "Escribir en un archivo"]] },
  "py-excepciones": { python: [[292, "Excepciones"]] },
  "py-json": { python: [[304, "Guardar datos"]] },
  "py-tests": { python: [[314, "Probar una función"], [323, "Probar una clase"]] },
  "py-juego-ventana": { python: [[344, "Empezar el proyecto"]] },
  "py-juego-nave": { python: [[348, "La imagen de la nave"], [356, "Pilotar la nave"]] },
  "py-juego-disparos": { python: [[368, "Disparar"]] },
  "py-juego-flota": { python: [[386, "Construir la flota"], [395, "Mover la flota"]] },
  "py-juego-choques": { python: [[400, "Disparar a la flota"], [406, "Terminar el juego"]] },
  "py-juego-puntos": { python: [[417, "El botón para jugar"], [427, "Subir de nivel"], [431, "Puntuación"]] },
  "py-graficos": { python: [[460, "Un gráfico de líneas"]] },
  "py-azar": { python: [[470, "Paseos aleatorios"]] },
  "py-pygal": { python: [[481, "Dados con Pygal"], [538, "Gráficos de repositorios"]] },
  "py-csv": { python: [[493, "El formato CSV"]] },
  "py-mapas": { python: [[509, "Datos del mundo en JSON"]] },
  "py-apis": { python: [[529, "Usar una API web"], [547, "La API de Hacker News"]] },
  "py-django-modelos": { python: [[555, "Crear un proyecto"], [562, "Empezar una aplicación"]] },
  "py-django-paginas": { python: [[575, "La página inicial"], [581, "Más páginas"]] },
  "py-django-formularios": { python: [[595, "Que las personas carguen datos"]] },
  "py-django-usuarios": { python: [[611, "Cuentas de usuario"], [622, "Datos de cada usuario"]] },
  "py-django-publicar": { python: [[636, "Dar estilo"], [651, "Publicar"]] }
};
