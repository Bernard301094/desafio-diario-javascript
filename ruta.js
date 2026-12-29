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
        lesson: "HTML dice qué es cada cosa: títulos, párrafos, listas. Cada elemento abre y cierra, y se cierran en orden inverso. Los títulos, de h1 a h6, son el índice de la página, no tamaños de letra.",
        code: "<h1>Receta de pan</h1>\n<h2>Ingredientes</h2>\n<ul>\n  <li>Harina</li>\n  <li>Agua</li>\n</ul>",
        exercises: ["html-presentacion", "html-lista", "html-anidar"]
      },
      {
        id: "html-enlaces", title: "Enlaces e imágenes", lang: "html",
        lesson: "Un enlace es a con href, y su texto tiene que decir adónde lleva. Una imagen es img con src y alt: el texto que la reemplaza para quien no la ve. Si es solo decoración, alt va vacío.",
        code: "<a href=\"/horario\">Ver el horario</a>\n\n<img src=\"foto.svg\" alt=\"Montañas verdes\"\n  width=\"320\" height=\"200\">",
        exercises: ["html-enlace", "html-imagen"]
      },
      {
        id: "html-semantica", title: "Etiquetas con significado", lang: "html",
        lesson: "header, nav, main y footer son las partes de la página; article, algo que se entiende solo. Usa button para hacer algo y a para ir a un lugar. div es para cuando no hay ningún significado.",
        code: "<header>\n  <nav><a href=\"/\">Inicio</a></nav>\n</header>\n<main>\n  <h1>Noticias</h1>\n  <article>…</article>\n</main>\n<footer>Contacto</footer>",
        exercises: ["html-pagina", "html-articulo", "html-boton"]
      },
      {
        id: "html-formularios", title: "Formularios", lang: "html",
        lesson: "Cada campo lleva su label, unido por for e id. El type cambia el teclado y la validación. Los radio con el mismo name forman un grupo. Un button dentro de un formulario lo envía, salvo que escribas type=\"button\".",
        code: "<form>\n  <label for=\"correo\">Correo</label>\n  <input id=\"correo\" type=\"email\" required>\n  <button>Enviar</button>\n</form>",
        exercises: ["html-campo", "html-registro", "html-opciones"]
      },
      {
        id: "css-selectores", title: "CSS: selectores y cascada", lang: "css",
        lesson: "Una regla elige elementos y les da estilo. Por etiqueta, por clase (.aviso) o por lugar (nav a). Si dos chocan, gana la más específica; si empatan, la última. El color y la letra se heredan.",
        code: "p { color: #10272b; }\n.aviso { border-left: 4px solid orange; }\nnav a { font-weight: bold; }",
        exercises: ["css-colores", "css-clase", "css-dentro"]
      },
      {
        id: "css-caja", title: "El modelo de caja", lang: "css",
        lesson: "Cada elemento es una caja con contenido, relleno, borde y margen. Con box-sizing: border-box, el ancho que escribes es el total. max-width con margin: 0 auto da una columna centrada que se achica en el celular.",
        code: "* { box-sizing: border-box; }\n\n.columna {\n  max-width: 600px;\n  margin: 0 auto;\n  padding: 16px;\n}",
        exercises: ["css-tarjeta", "css-ancho-total", "css-centrar-columna"]
      },
      {
        id: "css-texto", title: "Texto, colores y variables", lang: "css",
        lesson: "Letra de 16 píxeles o más, interlineado cercano a 1.5 y líneas de hasta 65 caracteres. rem respeta el tamaño que eligió la persona. Guarda los colores en variables y cuida el contraste.",
        code: ":root { --marca: #0a706b; }\n\np {\n  font-size: 1.125rem;\n  line-height: 1.6;\n  max-width: 60ch;\n}\nh1 { color: var(--marca); }",
        exercises: ["css-lectura", "css-variables"]
      },
      {
        id: "css-flex", title: "Flexbox", lang: "css",
        lesson: "display: flex pone en fila a los hijos directos. justify-content reparte a lo largo y align-items alinea en el otro sentido. gap separa, flex: 1 ocupa lo que sobra y flex-wrap deja bajar de línea.",
        code: ".barra {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n}",
        exercises: ["css-menu", "css-centrar", "css-buscador"]
      },
      {
        id: "css-grid", title: "Grid", lang: "css",
        lesson: "Grid coloca en filas y columnas. fr es una parte del espacio, y repeat evita repetir. Con auto-fill y minmax, las columnas se acomodan solas al ancho disponible.",
        code: ".galeria {\n  display: grid;\n  grid-template-columns:\n    repeat(auto-fill, minmax(140px, 1fr));\n  gap: 12px;\n}",
        exercises: ["css-dos-columnas", "css-galeria", "css-lateral"]
      },
      {
        id: "css-adaptable", title: "Diseño adaptable", lang: "css",
        lesson: "Empieza por el celular y agrega reglas con @media (min-width: …) cuando haya espacio. clamp hace crecer un tamaño con límites. Las imágenes, con max-width: 100%. Si algo se desborda, ponle un límite.",
        code: ".planes { display: grid; gap: 12px; }\n\n@media (min-width: 600px) {\n  .planes {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}\n\nimg { max-width: 100%; height: auto; }",
        exercises: ["css-media", "css-imagen", "css-desborde"]
      },
      {
        id: "css-estados", title: "Estados y transiciones", lang: "css",
        lesson: ":active y :hover responden a la persona, y :focus-visible muestra dónde está quien usa el teclado: nunca lo quites. transition suaviza los cambios. Respeta prefers-reduced-motion y prefers-color-scheme.",
        code: "button { transition: transform 200ms; }\nbutton:active { transform: scale(0.95); }\n\n:focus-visible {\n  outline: 3px solid #0b63c4;\n}",
        exercises: ["css-boton-vivo", "css-foco"]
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
        lesson: "Usa const por defecto y let solo si el valor va a cambiar. Los tipos básicos son number, string, boolean, null y undefined. Compara con ===, que no convierte tipos: 1 == \"1\" es true, pero 1 === \"1\" es false. El operador % da el resto de una división.",
        code: "const precio = 10;\nlet total = precio * 3;   // 30\ntotal += 5;               // 35\ntypeof total;             // \"number\"\n17 % 5;                   // 2\nNumber(\"42\") + 1;         // 43",
        exercises: ["temperatura", "intercambiar", "dividir-cuenta", "suma-digitos", "dias-entre"]
      },
      {
        id: "condicionales", title: "Condicionales y bucles",
        lesson: "if elige un camino; for y while repiten. Usa for...of para recorrer valores y el for clásico cuando necesitas el índice. Dentro de una función, return corta el bucle en el acto. En un while, asegúrate de que algo cambie en cada vuelta o no termina nunca.",
        code: "for (const n of [3, 8, 5]) {\n  if (n % 2 === 0) console.log(n, \"es par\");\n  else console.log(n, \"es impar\");\n}\n\nfor (let i = 0; i < 3; i++) {\n  console.log(i); // 0, 1, 2\n}",
        exercises: ["suma-pares", "bisiesto", "fizzbuzz", "numero-mayor", "buscar-indice", "factorial", "rango", "segundo-mayor"]
      },
      {
        id: "switch", title: "switch y do…while",
        lesson: "switch compara un valor con varios casos, con ===. Cada case termina con break o return: si falta, el código sigue con el de abajo. do…while trabaja primero y pregunta después, así que siempre da al menos una vuelta.",
        code: "switch (tecla) {\n  case \"ArrowUp\":\n  case \"w\":\n    subir();\n    break;\n  default:\n    esperar();\n}\n\ndo {\n  n = Math.floor(n / 10);\n} while (n > 0);",
        exercises: ["mover-ficha", "a-binario"]
      },
      {
        id: "funciones", title: "Funciones y arrow functions",
        lesson: "Una función recibe parámetros y devuelve un valor con return. También es un valor: se guarda en variables, se pasa a otras funciones y se devuelve. Una función creada dentro de otra recuerda las variables de afuera; eso se llama closure.",
        code: "const doble = n => n * 2;\n[1, 2, 3].map(doble); // [2, 4, 6]\n\nfunction saludador(saludo) {\n  return nombre => `${saludo}, ${nombre}`;\n}\nsaludador(\"Hola\")(\"Ana\"); // \"Hola, Ana\"",
        exercises: ["aplicar-operacion", "contador", "mi-map", "componer", "memoizar"]
      },
      {
        id: "arrays", title: "Arrays: map, filter, reduce",
        lesson: "map transforma cada elemento, filter elige algunos y reduce combina todo en un solo valor. Los tres dejan intacto el array original. En cambio, sort, reverse, push y splice lo modifican: haz una copia con [...array] si quieres conservarlo.",
        code: "const notas = [4, 9, 7];\nnotas.map(n => n + 1);          // [5, 10, 8]\nnotas.filter(n => n >= 7);      // [9, 7]\nnotas.reduce((a, n) => a + n, 0); // 20\n[...notas].sort((a, b) => a - b); // [4, 7, 9]",
        exercises: ["filtrar-positivos", "suma-cuadrados", "promedio", "sin-duplicados", "aplanar", "ordenar-longitud", "interseccion", "rotar-array", "mover-ceros", "aplanar-profundo", "rotar-matriz"]
      },
      {
        id: "objetos", title: "Objetos y destructuring",
        lesson: "Un objeto agrupa datos con nombre. Usa punto si conoces la clave y corchetes si está en una variable. El destructuring saca propiedades a variables y acepta valores por defecto. Los objetos se comparten por referencia: { ...obj } copia solo el primer nivel.",
        code: "const user = { nombre: \"Ana\", edad: 30 };\nconst { nombre, pais = \"Perú\" } = user;\n\nconst clave = \"edad\";\nuser[clave]; // 30\n\nfor (const [k, v] of Object.entries(user)) {\n  console.log(k, v);\n}",
        exercises: ["presentar", "frecuencia", "pares-impares", "carrito", "invertir-objeto", "agrupar-por", "clonar"]
      },
      {
        id: "strings", title: "Strings y métodos útiles",
        lesson: "Un string no se puede modificar: cada método devuelve uno nuevo. El patrón más útil es separar con split, trabajar como array y unir con join. Las plantillas entre comillas invertidas permiten insertar valores con ${}.",
        code: "const frase = \"  Hola Mundo \";\nfrase.trim().toLowerCase();   // \"hola mundo\"\n\"a-b-c\".split(\"-\");           // [\"a\", \"b\", \"c\"]\n[\"a\", \"b\"].join(\"+\");         // \"a+b\"\n\"hola\".slice(1, 3);           // \"ol\"\n`Total: ${2 + 3}`;            // \"Total: 5\"",
        exercises: ["contar-vocales", "invertir-texto", "contar-palabras", "es-palindromo", "capitalizar", "anagrama", "primera-no-repetida", "slug", "comprimir", "romanos", "cesar"]
      },
      {
        id: "colecciones", title: "Map y Set",
        lesson: "Un Set guarda valores sin repetir y responde al instante si contiene uno. Un Map asocia claves con valores, como un objeto, pero acepta claves de cualquier tipo, recuerda el orden y sabe su tamaño. Usa objetos para describir una cosa y Map para diccionarios que cambian.",
        code: "const vistos = new Set([1, 2, 2]);\nvistos.size;     // 2\nvistos.has(2);   // true\n\nconst edades = new Map();\nedades.set(\"Ana\", 30);\nedades.get(\"Ana\"); // 30\n\nfor (const [nombre, edad] of edades) {\n  console.log(nombre, edad);\n}",
        exercises: ["diferencia", "mas-frecuente", "cache-lru"]
      },
      {
        id: "algoritmos", title: "Resolver problemas (algoritmos)",
        lesson: "Primero logra que funcione, aunque sea lento; después mejóralo. Pregúntate cuántas veces miras cada dato: una pasada es O(n) y dos bucles anidados son O(n²). Un Set o un Map suele evitar el segundo bucle, porque recuerda lo que ya viste.",
        code: "// ¿Hay repetidos? Una sola pasada:\nfunction hayRepetidos(items) {\n  const vistos = new Set();\n  for (const x of items) {\n    if (vistos.has(x)) return true;\n    vistos.add(x);\n  }\n  return false;\n}",
        exercises: ["es-primo", "fibonacci", "mcd", "parentesis", "dos-sumas", "busqueda-binaria", "fusionar", "suma-maxima", "sin-repetir", "permutaciones"]
      },
      {
        id: "recursion", title: "Recursión",
        lesson: "Una función recursiva se llama a sí misma con un problema más pequeño. Necesita un caso base, que responde sin llamarse, y un paso que se acerque a él. Es ideal para datos anidados: carpetas, comentarios con respuestas o menús. Para una lista simple, un bucle suele ser más claro.",
        code: "function sumar(lista) {\n  if (lista.length === 0) return 0;      // caso base\n  const [primero, ...resto] = lista;\n  return primero + sumar(resto);         // paso\n}\n\nsumar([1, 2, 3]);\n// 1 + sumar([2, 3])\n// 1 + 2 + sumar([3])\n// 1 + 2 + 3 + 0",
        exercises: ["cuenta-atras", "contar-archivos", "combinaciones"]
      },
      {
        id: "clases", title: "Clases y objetos",
        lesson: "Una clase es un molde para crear objetos con los mismos métodos. El constructor recibe los datos iniciales y this es el objeto actual. Un campo que empieza con # es privado. Con extends una clase hereda de otra y con super usa lo del padre. Si solo necesitas agrupar datos, un objeto simple es suficiente.",
        code: "class Producto {\n  #precio;\n\n  constructor(nombre, precio) {\n    this.nombre = nombre;\n    this.#precio = precio;\n  }\n\n  get etiqueta() {\n    return `${this.nombre}: $${this.#precio}`;\n  }\n}\n\nnew Producto(\"Café\", 10).etiqueta; // \"Café: $10\"",
        exercises: ["clase-rectangulo", "clase-pila", "clase-cuenta", "clase-animales"]
      },
      {
        id: "errores", title: "Errores y depuración",
        lesson: "throw lanza un error y try/catch lo atrapa. Atrapa solo lo que sepas manejar: un catch vacío esconde problemas. Para depurar, lee primero el mensaje y la línea; después usa console.log para comparar lo que esperabas con lo que hay.",
        code: "function edadValida(edad) {\n  if (edad < 0) throw new Error(\"Edad inválida\");\n  return edad;\n}\n\ntry {\n  edadValida(-1);\n} catch (e) {\n  console.log(e.message); // \"Edad inválida\"\n}",
        exercises: ["dividir", "leer-ciudad", "parsear-json", "validar-edad", "con-limpieza", "validar-todos", "error-propio"]
      },
      {
        id: "regex", title: "Expresiones regulares",
        lesson: "Una expresión regular describe un patrón de texto. \\d es un dígito, \\w una letra o número, + significa uno o más, y los corchetes aceptan uno de varios caracteres. ^ y $ marcan el principio y el final. Usa test para comprobar, matchAll para buscar y replace para cambiar. Si el patrón se vuelve ilegible, divide el problema.",
        code: "/^\\d{4}-\\d{2}$/.test(\"2026-12\");   // true\n\n\"a1b22\".replace(/\\d+/g, \"#\");     // \"a#b#\"\n\nconst precios = \"$10 y $25\";\n[...precios.matchAll(/\\$(\\d+)/g)].map(m => m[1]);\n// [\"10\", \"25\"]",
        exercises: ["es-pin", "hashtags", "ocultar-correo"]
      },
      {
        id: "async", title: "Fetch y promesas (async/await)",
        lesson: "Una promesa es un valor que llega más tarde. Dentro de una función async, await espera ese valor y los fallos se atrapan con try/catch. Para pedir varias cosas a la vez, usa Promise.all. Con fetch, revisa respuesta.ok: un error 404 no lanza nada por sí solo.",
        code: "async function cargar(url) {\n  const respuesta = await fetch(url);\n  if (!respuesta.ok) {\n    throw new Error(\"HTTP \" + respuesta.status);\n  }\n  return respuesta.json();\n}",
        exercises: ["esperar", "nombre-async", "en-orden", "solo-exitosos", "cargar-todos", "reintentar", "tiempo-limite", "en-tandas"]
      },
      {
        id: "dom", title: "DOM y eventos",
        lesson: "El DOM es la página vista desde JavaScript. Busca elementos con querySelector, cambia su texto con textContent y reacciona a la persona con addEventListener. Evita innerHTML con datos que escribió otra persona: podría ejecutar código ajeno.",
        code: "const boton = document.querySelector(\"#sumar\");\nconst salida = document.querySelector(\"#total\");\nlet total = 0;\n\nboton.addEventListener(\"click\", () => {\n  total++;\n  salida.textContent = total;\n});",
        exercises: ["dom-saludo", "dom-contador", "dom-letras", "dom-lista", "dom-formulario", "dom-filtrar", "dom-pestanas", "dom-tabla", "dom-delegacion", "dom-cargar"]
      },
      {
        id: "modulos", title: "Módulos ES",
        lesson: "Un módulo es un archivo que exporta lo que otros pueden usar y mantiene privado el resto. En el navegador se carga con <script type=\"module\"> y necesita un servidor: no funciona abriendo el archivo directamente.",
        code: "// matematica.js\nexport const PI = 3.14159;\nexport function area(radio) {\n  return PI * radio ** 2;\n}\n\n// main.js\nimport { area } from \"./matematica.js\";\narea(2); // 12.56636",
        exercises: []
      },
      {
        id: "conversion", title: "Conversión de tipos",
        lesson: "JavaScript convierte los valores cuando una operación recibe un tipo que no espera. El signo + junta si hay un texto; los demás operadores pasan a número. Cuentan como falsos 0, \"\", null, undefined, NaN y false. Para un valor por defecto, ?? respeta el 0 y el texto vacío; || no.",
        code: "\"5\" + 1;  // \"51\"\n\"5\" - 1;  // 4\n0 || 10;  // 10\n0 ?? 10;  // 0\nNumber(\"\"); // 0",
        exercises: ["a-numero", "sumar-mezcla"]
      },
      {
        id: "alcance", title: "Alcance y this",
        lesson: "Una variable existe dentro de sus llaves. this es el objeto que está antes del punto al llamar, no el lugar donde se escribió la función. Las arrow functions no tienen this propio: usan el de afuera. Si pasas un método suelto, pierde su objeto: envuélvelo en una flecha o usa bind.",
        code: "const reloj = {\n  hora: 8,\n  ver() { return this.hora; }\n};\n\nsetTimeout(reloj.ver, 0);         // pierde this\nsetTimeout(() => reloj.ver(), 0); // bien",
        exercises: ["una-vez", "atar"]
      },
      {
        id: "prototipos", title: "Prototipos",
        lesson: "Cuando un objeto no tiene una propiedad, la busca en su prototipo, y así hacia arriba. Al escribir, en cambio, la propiedad se crea en el propio objeto. Las clases usan esto: los métodos viven una sola vez, en el prototipo. Object.hasOwn dice si algo es propio o heredado.",
        code: "const base = { ruedas: 4 };\nconst auto = Object.create(base);\n\nauto.ruedas;                   // 4\nObject.hasOwn(auto, \"ruedas\"); // false",
        exercises: ["contar-seguro", "saltos-cadena"]
      },
      {
        id: "funcional", title: "Programación funcional",
        lesson: "Una función pura da siempre lo mismo y no cambia nada de afuera. En lugar de modificar, crea copias con el cambio. Las funciones pequeñas se componen: la salida de una es la entrada de otra.",
        code: "const tubo = (...pasos) => dato =>\n  pasos.reduce((v, paso) => paso(v), dato);\n\nconst limpiar = tubo(quitarEspacios, aMinusculas);",
        exercises: ["cambiar-dentro", "tubo-de-pasos", "tienda-de-estado"]
      },
      {
        id: "iteradores", title: "Iteradores y generadores",
        lesson: "for...of, los tres puntos y el destructuring funcionan con todo objeto que tenga [Symbol.iterator]. Un generador, function*, es la forma corta de crear uno: cada yield entrega un valor y espera. Calcula solo lo que se pide, así que puede ser infinito, y se recorre una sola vez.",
        code: "function* pares() {\n  let n = 0;\n  while (true) yield n += 2;\n}\n\nfor (const n of pares()) {\n  if (n > 6) break;\n  console.log(n); // 2, 4, 6\n}",
        exercises: ["generar-rango", "tomar", "clase-paginas"]
      },
      {
        id: "fechas", title: "Fechas",
        lesson: "Date guarda un instante en milisegundos. Los meses empiezan en 0 y los días en 1. Si te pasas de días, avanza al mes siguiente. Para calcular días usa UTC, y para guardar un día sin hora, el texto \"AAAA-MM-DD\".",
        code: "const f = new Date(\"2027-01-30\");\nf.setUTCDate(f.getUTCDate() + 3);\nf.toISOString().slice(0, 10);\n// \"2027-02-02\"",
        exercises: ["dias-del-mes", "sumar-dias", "calcular-edad"]
      },
      {
        id: "json", title: "JSON y copias",
        lesson: "JSON.stringify pasa un dato a texto y JSON.parse lo recupera. En el camino se pierden undefined, las funciones, los Map y los Set, y las fechas quedan como texto. Lo que llega de afuera puede estar dañado o tener otra forma: compruébalo. Para copiar un objeto entero, structuredClone.",
        code: "const copia = structuredClone(datos);\n\ntry {\n  const config = JSON.parse(texto);\n} catch {\n  // el texto no era JSON\n}",
        exercises: ["leer-config", "iguales-profundo"]
      },
      {
        id: "bucle-eventos", title: "El bucle de eventos",
        lesson: "JavaScript hace una cosa a la vez. Lo que espera entra en una cola, y nada de la cola corre hasta que termina el código actual. Las promesas pasan antes que los temporizadores. Un cálculo largo congela la página, y durante un await puede correr otro código.",
        code: "console.log(1);\nsetTimeout(() => console.log(4), 0);\nPromise.resolve()\n  .then(() => console.log(3));\nconsole.log(2);\n// 1, 2, 3, 4",
        exercises: ["en-calma", "compartir-pedido"]
      },
      {
        id: "pruebas", title: "Pruebas y depuración",
        lesson: "Un test llama a tu función con un dato conocido y compara el resultado. Prueba los bordes: vacío, uno solo, cero, negativos. Las funciones que solo dependen de lo que reciben son las más fáciles de probar. Si algo falla, busca el primer valor que no es el que esperabas.",
        code: "function maximo(lista) { /* … */ }\n\nmaximo([3, 9, 4]) === 9;  // normal\nmaximo([-5, -2]) === -2;  // negativos\nmaximo([7]) === 7;        // uno solo",
        exercises: ["primer-fallo", "mini-tests"]
      },
      {
        id: "grafos", title: "Pilas, colas y grafos",
        lesson: "En una pila sale lo último que entró; en una cola, lo primero. Un grafo dice qué se conecta con qué: un objeto con la lista de vecinos de cada cosa. Para recorrerlo, recuerda lo visto en un Set. Con una cola, el primer camino que llega es el más corto.",
        code: "const mapa = {\n  casa: [\"plaza\"],\n  plaza: [\"casa\", \"escuela\"],\n  escuela: [\"plaza\"]\n};\n\nconst cola = [[\"casa\"]];\nconst vistos = new Set([\"casa\"]);",
        exercises: ["crear-historial", "amigos-de-amigos", "camino-corto"]
      },
      {
        id: "regex-avanzado", title: "Regex avanzadas",
        lesson: "Los cuantificadores toman todo lo que pueden; con un ? detrás, lo menos posible. (?=...) y (?!...) miran lo que sigue sin tomarlo. Los grupos pueden tener nombre, y replace acepta una función. Para armar un patrón con un dato, new RegExp, escapando antes los símbolos.",
        code: "const t = '\"a\" y \"b\"';\nt.match(/\".*\"/)[0];  // \"a\" y \"b\"\nt.match(/\".*?\"/)[0]; // \"a\"\n\n\"pan 3\".replace(/\\d+/, n => n * 2);\n// \"pan 6\"",
        exercises: ["negritas", "plantilla", "clave-segura", "separar-miles", "contar-palabra"]
      },
      {
        id: "eventos", title: "Eventos a fondo",
        lesson: "Un evento empieza en lo que tocaste y sube por todo lo que lo contiene. stopPropagation lo frena; preventDefault evita lo que haría el navegador. keydown sirve para teclas y atajos, input para saber qué se escribe, y los eventos pointer para el dedo, el lápiz y el ratón.",
        code: "lista.addEventListener(\"click\", e => {\n  const boton = e.target.closest(\"button\");\n  if (!boton) return;\n  boton.closest(\"li\").remove();\n});",
        exercises: ["dom-teclado", "dom-tarjeta", "dom-deslizar"]
      },
      {
        id: "formularios", title: "Formularios con JavaScript",
        lesson: "FormData junta los campos por su name, siempre como textos. Una casilla sin marcar no aparece. El navegador valida con required, type y min, y checkValidity dice el resultado. Muestra el error junto al campo, lleva el foco al primero que falla y evita el doble envío.",
        code: "form.addEventListener(\"submit\", e => {\n  e.preventDefault();\n  const datos = Object.fromEntries(\n    new FormData(form)\n  );\n  guardar({ ...datos, edad: Number(datos.edad) });\n});",
        exercises: ["dom-pedido", "dom-form-datos", "dom-form-errores"]
      },
      {
        id: "guardar", title: "Guardar datos en el navegador",
        lesson: "localStorage guarda textos que siguen ahí al volver; sessionStorage, hasta cerrar la pestaña. Los objetos se pasan a JSON. Lee siempre con try y valores por defecto, porque lo guardado puede ser viejo o estar dañado. Nunca guardes contraseñas.",
        code: "const leer = () => JSON.parse(\n  localStorage.getItem(\"notas\") ?? \"[]\"\n);\nconst guardar = notas => localStorage.setItem(\n  \"notas\", JSON.stringify(notas)\n);",
        exercises: ["dom-recordar-tema", "dom-notas", "dom-ajustes"]
      },
      {
        id: "propiedades", title: "Propiedades a fondo",
        lesson: "Con get y set, una propiedad se calcula al leerla y se revisa al asignarla. Object.freeze impide los cambios, solo en el primer nivel. defineProperty decide si una propiedad se puede cambiar o aparece al recorrer, y un Proxy atiende todo lo que le hacen a un objeto.",
        code: "const caja = {\n  ancho: 2,\n  alto: 3,\n  get area() { return this.ancho * this.alto; }\n};\ncaja.ancho = 5;\ncaja.area; // 15\n\nObject.freeze(caja);",
        exercises: ["congelar-todo", "vigilar-cambios"]
      },
      {
        id: "canvas", title: "Dibujar con canvas y SVG",
        lesson: "Un canvas es una hoja de puntos: se dibuja con su pincel, getContext(\"2d\"), y no recuerda lo que hay. El 0, 0 está arriba a la izquierda y la y crece hacia abajo. En SVG, en cambio, cada figura es un elemento con sus estilos y eventos.",
        code: "const pincel = lienzo.getContext(\"2d\");\npincel.fillStyle = \"#2e6fdb\";\npincel.fillRect(10, 20, 80, 50);\n\npincel.beginPath();\npincel.arc(150, 45, 25, 0, 2 * Math.PI);\npincel.fill();",
        exercises: ["dom-grafico-barras", "dom-reloj-progreso"]
      },
      {
        id: "animacion", title: "Animar",
        lesson: "requestAnimationFrame llama a tu función antes de cada dibujo de la pantalla. Mueve según el tiempo que pasó, no por cuadro: así va igual en cualquier teléfono. La gravedad cambia la velocidad, y la velocidad, la posición.",
        code: "let antes = 0;\nfunction cuadro(ahora) {\n  const ms = Math.min(ahora - antes, 50);\n  antes = ahora;\n  x += velocidad * ms / 1000;\n  dibujar();\n  requestAnimationFrame(cuadro);\n}\nrequestAnimationFrame(cuadro);",
        exercises: ["paso-pelota", "dom-auto"]
      },
      {
        id: "leer-archivos", title: "Archivos en la página",
        lesson: "La persona elige un archivo en un campo de tipo file, y tú lo lees con await archivo.text(). Para descargar, crea un Blob y un enlace con download. Todo queda en el dispositivo. Comprueba el tamaño y el contenido: un archivo ajeno puede traer cualquier cosa.",
        code: "campo.addEventListener(\"change\", async () => {\n  const [archivo] = campo.files;\n  if (!archivo) return;\n  const texto = await archivo.text();\n  mostrar(archivo.name, texto);\n});",
        exercises: ["dom-leer-csv", "dom-descargar-notas"]
      },
      {
        id: "direcciones", title: "Direcciones e historial",
        lesson: "URLSearchParams lee y arma lo que va después de ? sin romperse con los símbolos. history.pushState cambia la dirección sin recargar, y popstate avisa cuando se toca Atrás. La página se dibuja siempre mirando la dirección.",
        code: "const p = new URLSearchParams(location.search);\nconst pag = Number(p.get(\"pag\") ?? 1);\n\nhistory.pushState(null, \"\", \"/fotos?pag=2\");\nwindow.addEventListener(\"popstate\", dibujar);",
        exercises: ["leer-filtros", "dom-pestanas-url"]
      },
      {
        id: "scroll", title: "Scroll y listas largas",
        lesson: "scrollTop dice cuánto se bajó; scrollHeight menos clientHeight, lo máximo que se puede. El evento scroll avisa muchas veces: haz poco en cada una. Para saber si algo se ve, IntersectionObserver. Una lista infinita no pide dos veces lo mismo.",
        code: "lista.addEventListener(\"scroll\", () => {\n  const falta = lista.scrollHeight\n    - lista.scrollTop - lista.clientHeight;\n  if (falta < 100 && !cargando) cargarMas();\n});",
        exercises: ["dom-barra-lectura", "dom-lista-infinita"]
      },
      {
        id: "cancelar", title: "Cancelar pedidos",
        lesson: "Las respuestas no llegan en el orden en que las pediste. Con un AbortController le das una señal a fetch y lo cancelas con abort(): la promesa se rechaza con AbortError, que no es un fallo para mostrar. Usa un control nuevo por pedido.",
        code: "let control;\nasync function buscar(texto) {\n  control?.abort();\n  control = new AbortController();\n  const r = await fetch(\"/buscar?q=\" + texto, {\n    signal: control.signal\n  });\n  return r.json();\n}",
        exercises: ["tareas-con-corte", "dom-buscar-ultimo"]
      },
      {
        id: "cookies", title: "Cookies y sesiones",
        lesson: "Una cookie es un texto corto que viaja al servidor en cada pedido. Asignar a document.cookie agrega o cambia una sola. max-age dice cuánto dura, en segundos. La de sesión la crea el servidor con HttpOnly, para que el código de la página no la vea.",
        code: "document.cookie = \"tema=oscuro; max-age=\"\n  + 60 * 60 * 24 * 365;\n\ndocument.cookie; // \"tema=oscuro; idioma=es\"\n\ndocument.cookie = \"tema=; max-age=0\"; // borrar",
        exercises: ["leer-cookie", "dom-aviso-cookies"]
      },
      {
        id: "tiempo-real", title: "Datos en tiempo real",
        lesson: "En HTTP siempre pregunta el navegador. Un WebSocket deja una línea abierta y los dos lados mandan cuando quieren. La conexión se va a cortar: vuelve a intentar, esperando cada vez más. Lo que se escriba sin conexión, guárdalo y mándalo después.",
        code: "const canal = new WebSocket(\"wss://chat.com\");\ncanal.addEventListener(\"open\", () => {\n  canal.send(JSON.stringify({ texto: \"hola\" }));\n});\ncanal.addEventListener(\"message\", e => {\n  mostrar(JSON.parse(e.data));\n});",
        exercises: ["esperas-reconexion", "dom-chat-vivo"]
      },
      {
        id: "dispositivo", title: "Usar el teléfono",
        lesson: "La ubicación, la cámara y las notificaciones necesitan permiso: pídelo cuando haga falta y ten otro camino si la respuesta es no. navigator.share abre el menú de compartir y clipboard copia un texto. Pregunta si la función existe antes de usarla.",
        code: "navigator.geolocation.getCurrentPosition(\n  lugar => buscarCerca(lugar.coords),\n  () => pedirCiudad()\n);\n\nif (navigator.share) {\n  await navigator.share({ title, url });\n}",
        exercises: []
      }
    ]
  },
  {
    id: "ts", stage: "Etapa 3 · TypeScript",
    goal: "Agregar tipos para detectar errores antes de ejecutar y trabajar en proyectos grandes.",
    topics: [
      {
        id: "ts-tipos", title: "Tipos básicos e inferencia", lang: "ts",
        lesson: "TypeScript es JavaScript con tipos. Los tipos se comprueban mientras escribes y desaparecen al ejecutar. En las variables casi nunca hace falta escribirlos, porque se deducen del valor; en los parámetros de una función, sí. Evita any: apaga la comprobación.",
        code: "let edad = 30;        // deduce number\nedad = \"treinta\";     // error de tipos\n\nfunction doble(n: number): number {\n  return n * 2;\n}\n\nconst notas: number[] = [7, 9];",
        exercises: ["ts-saludar", "ts-mayor", "ts-activos"]
      },
      {
        id: "ts-interfaces", title: "Interfaces y type aliases", lang: "ts",
        lesson: "Una interfaz da nombre a la forma de un objeto. type hace algo parecido y además sirve para uniones. Con ? una propiedad es opcional, con readonly no se puede reasignar y con extends una interfaz suma lo de otra.",
        code: "interface Libro {\n  readonly id: number;\n  titulo: string;\n  autor?: string; // opcional\n}\n\ninterface LibroDigital extends Libro {\n  formato: \"pdf\" | \"epub\";\n}\n\ntype Punto = { x: number; y: number };",
        exercises: ["ts-producto", "ts-empleado", "ts-solo-lectura"]
      },
      {
        id: "ts-objetos", title: "Objetos a fondo", lang: "ts",
        lesson: "Un objeto sirve si tiene la forma que se pide, sin declararlo. Lo escrito en el lugar no puede tener propiedades de más. Un diccionario lleva [clave: string]. & junta dos tipos.",
        code: "type Nota = { titulo: string } & Fechas;\n\nconst stock: { [producto: string]: number } = {};",
        exercises: ["ts-inventario", "ts-combinar"]
      },
      {
        id: "ts-uniones", title: "Uniones y tipos literales", lang: "ts",
        lesson: "La barra | significa \"o\". Un valor concreto también puede ser un tipo: así limitas las opciones posibles. Antes de usar un valor de una unión, comprueba qué es con typeof, === o una propiedad que distinga cada caso; TypeScript entiende esas comprobaciones.",
        code: "type Resultado =\n  | { ok: true; datos: string[] }\n  | { ok: false; error: string };\n\nfunction mostrar(r: Resultado): string {\n  if (r.ok) return r.datos.join(\", \");\n  return \"Error: \" + r.error; // aquí ok es false\n}",
        exercises: ["ts-id", "ts-semaforo", "ts-figuras", "ts-resultado"]
      },
      {
        id: "ts-funciones", title: "Tipar funciones y objetos", lang: "ts",
        lesson: "Escribe el tipo de cada parámetro y, si te ayuda, el de retorno. Un parámetro opcional lleva ? y dentro de la función puede ser undefined. El tipo de una función se escribe como una arrow function. void indica que no devuelve nada útil.",
        code: "type Comparador = (a: number, b: number) => number;\n\nconst ascendente: Comparador = (a, b) => a - b;\n\nfunction avisar(texto: string, veces = 1): void {\n  for (let i = 0; i < veces; i++) console.log(texto);\n}",
        exercises: ["ts-url", "ts-filtrar", "ts-etiquetas"]
      },
      {
        id: "ts-sobrecargas", title: "Sobrecargas", lang: "ts",
        lesson: "Cuando lo que devuelve una función depende de lo que recibe, escribe varias firmas y debajo una sola función que las cumple. Se elige la primera que coincide: de la más concreta a la más general. Antes, prueba con un opcional, una unión o un genérico.",
        code: "function largo(x: string): number;\nfunction largo(x: string[]): number[];\nfunction largo(x: string | string[]) {\n  return typeof x === \"string\"\n    ? x.length\n    : x.map(t => t.length);\n}",
        exercises: ["ts-buscar-varios"]
      },
      {
        id: "ts-enums", title: "Enums y tuplas", lang: "ts",
        lesson: "Una tupla es un array con cantidad y tipos fijos: sirve para devolver dos o tres valores. Un enum agrupa constantes con nombre. Para casos simples, una unión de textos suele alcanzar y no agrega código al resultado.",
        code: "const punto: [number, number] = [3, 4];\nconst [x, y] = punto;\n\nenum Rol {\n  Admin = \"ADMIN\",\n  Lector = \"LECTOR\"\n}\nconst rol: Rol = Rol.Admin;",
        exercises: ["ts-min-max", "ts-estado", "ts-tallas"]
      },
      {
        id: "ts-genericos", title: "Genéricos", lang: "ts",
        lesson: "Un genérico es un tipo que se decide en cada llamada. Sirve para que una función acepte cualquier tipo sin olvidar cuál era. Con extends le pones una condición, y keyof T da las claves de un objeto.",
        code: "function ultimo<T>(items: T[]): T | undefined {\n  return items[items.length - 1];\n}\nconst n = ultimo([1, 2, 3]); // number | undefined\n\nfunction largo<T extends { length: number }>(x: T): number {\n  return x.length;\n}",
        exercises: ["ts-primero", "ts-obtener", "ts-agrupar"]
      },
      {
        id: "ts-guards", title: "Estrechar tipos (type guards)", lang: "ts",
        lesson: "Cuando un valor puede ser de varios tipos, hay que comprobar cuál es antes de usarlo. unknown obliga a hacerlo; any lo evita y esconde errores. Una función que devuelve valor is Tipo enseña a TypeScript a sacar conclusiones. never representa lo imposible y sirve para asegurarte de cubrir todos los casos.",
        code: "function esNumero(v: unknown): v is number {\n  return typeof v === \"number\";\n}\n\nconst datos: unknown[] = [1, \"dos\", 3];\nconst numeros = datos.filter(esNumero); // number[]\n\nfunction imposible(x: never): never {\n  throw new Error(\"Caso sin cubrir: \" + x);\n}",
        exercises: ["ts-guard", "ts-exhaustivo", "ts-desconocido"]
      },
      {
        id: "ts-clases", title: "Clases y contratos", lang: "ts",
        lesson: "En TypeScript los campos de una clase se declaran con su tipo. private impide usarlos desde afuera y readonly, reasignarlos. Con implements una clase promete cumplir una interfaz y TypeScript revisa que no falte nada. Las clases también pueden ser genéricas.",
        code: "interface Notificador {\n  enviar(texto: string): void;\n}\n\nclass Consola implements Notificador {\n  constructor(private readonly prefijo: string) {}\n\n  enviar(texto: string): void {\n    console.log(this.prefijo, texto);\n  }\n}\n\nconst n: Notificador = new Consola(\"[app]\");",
        exercises: ["ts-clase", "ts-abstracta", "ts-implements"]
      },
      {
        id: "ts-decoradores", title: "Decoradores y sintaxis propia", lang: "ts",
        lesson: "Un decorador es una función que se pone con @ delante de un método y puede reemplazarlo por otro que lo envuelve. Un parámetro del constructor con public o private es también una propiedad. import type trae algo solo como tipo y desaparece al compilar.",
        code: "class Caja {\n  constructor(private total = 0) {}\n\n  @avisar\n  cobrar(monto: number) {\n    this.total += monto;\n    return this.total;\n  }\n}",
        exercises: ["ts-recordar-resultado"]
      },
      {
        id: "ts-utility", title: "Utility types (Partial, Pick…)", lang: "ts",
        lesson: "Los utility types crean un tipo a partir de otro, así no repites definiciones. Partial vuelve todo opcional, Pick elige propiedades, Omit las quita y Record describe un diccionario. Si cambia el tipo original, los demás se actualizan solos.",
        code: "interface Tarea {\n  id: number;\n  texto: string;\n  hecha: boolean;\n}\n\ntype TareaNueva = Omit<Tarea, \"id\">;\ntype Cambios = Partial<Tarea>;\ntype Vista = Pick<Tarea, \"id\" | \"texto\">;\ntype PorId = Record<number, Tarea>;",
        exercises: ["ts-contar", "ts-actualizar", "ts-resumen", "ts-publico"]
      },
      {
        id: "ts-modificadores", title: "Tipos a partir de valores", lang: "ts",
        lesson: "keyof da las claves de un tipo y typeof, el tipo de un valor. as const guarda los valores exactos. satisfies revisa sin perder detalle. as solo promete: no comprueba nada.",
        code: "const NIVELES = [\"alta\", \"baja\"] as const;\ntype Nivel = (typeof NIVELES)[number];",
        exercises: ["ts-ordenar-por", "ts-tallas-validas"]
      },
      {
        id: "ts-mapeados", title: "Tipos mapeados", lang: "ts",
        lesson: "[K in keyof T] recorre las claves de un tipo y arma otro. Con ? y readonly cambias cada propiedad, y con - los quitas. as cambia el nombre de la clave.",
        code: "type Errores<T> = {\n  [K in keyof T]?: string\n};",
        exercises: ["ts-solo-lectura-total", "ts-validador"]
      },
      {
        id: "ts-condicionales", title: "Tipos condicionales", lang: "ts",
        lesson: "T extends X ? A : B elige un tipo. Con una unión pregunta caso por caso. infer le pone nombre a una parte. Un texto de plantilla describe la forma de un texto.",
        code: "type Elemento<T> =\n  T extends (infer E)[] ? E : never;\ntype Medida = `${number}px`;",
        exercises: ["ts-a-lista", "ts-ruta-con-datos"]
      },
      {
        id: "ts-declaraciones", title: "Tipos para librerías", lang: "ts",
        lesson: "Un archivo .d.ts describe código que no tiene tipos. Los de la comunidad están en @types. declare dice que algo existe, y TypeScript te cree sin comprobarlo.",
        code: "declare module \"codigo-de-barras\" {\n  export function leer(\n    imagen: Blob\n  ): Promise<string>;\n}",
        exercises: []
      },
      {
        id: "ts-config", title: "Configuración con tsconfig",
        lesson: "tsconfig.json dice cómo se comprueba y se convierte tu proyecto. Lo más importante es strict: true, que activa las comprobaciones que atrapan más errores; los ejercicios de esta app lo usan. Con noEmit solo se comprueban los tipos y otra herramienta, como Vite, genera el JavaScript.",
        code: "{\n  \"compilerOptions\": {\n    \"strict\": true,\n    \"target\": \"ES2022\",\n    \"module\": \"ESNext\",\n    \"moduleResolution\": \"bundler\",\n    \"noEmit\": true\n  },\n  \"include\": [\"src\"]\n}",
        exercises: []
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
        lesson: "Un componente es una función que devuelve lo que se ve en pantalla. Se escribe en JSX, que parece HTML pero es JavaScript: entre llaves va cualquier expresión, la clase se escribe className y toda etiqueta se cierra. El nombre del componente empieza con mayúscula.",
        code: "function Producto() {\n  const precio = 1500;\n  return (\n    <article className=\"producto\">\n      <h2>Café</h2>\n      <p>Precio: ${precio}</p>\n      <img src=\"cafe.jpg\" alt=\"Taza de café\" />\n    </article>\n  );\n}",
        exercises: ["rx-saludo", "rx-perfil-fijo"]
      },
      {
        id: "re-props", title: "Props y composición", lang: "jsx",
        lesson: "Las props son los datos que un componente recibe de quien lo usa. No se modifican. La prop children trae lo que se escribe entre las etiquetas, y con ella se arman componentes que envuelven a otros. Para mostrar algo solo en ciertos casos, usa ? : o &&.",
        code: "function Boton({ children, principal = false }) {\n  return (\n    <button className={principal ? \"principal\" : \"comun\"}>\n      {children}\n    </button>\n  );\n}\n\n<Boton principal>Comprar</Boton>",
        exercises: ["rx-bienvenida", "rx-panel", "rx-stock", "rx-boton"]
      },
      {
        id: "re-estado", title: "Estado con useState", lang: "jsx",
        lesson: "El estado es la memoria de un componente. Al cambiarlo con su función, React vuelve a ejecutar el componente y actualiza la pantalla. Guarda solo lo imprescindible: lo que se puede calcular, calcúlalo. Si el valor nuevo depende del anterior, usa la forma con función.",
        code: "import { useState } from \"react\";\n\nfunction MeGusta() {\n  const [total, setTotal] = useState(0);\n  return (\n    <button onClick={() => setTotal(t => t + 1)}>\n      Me gusta ({total})\n    </button>\n  );\n}",
        exercises: ["rx-contador", "rx-detalle", "rx-entradas", "rx-formulario"]
      },
      {
        id: "re-piezas", title: "Qué hace React por dentro", lang: "jsx",
        lesson: "El JSX se convierte en objetos que describen la pantalla. React compara la descripción nueva con la anterior y toca solo lo que cambió. Un componente se define siempre afuera de los demás.",
        code: "const e = <h1 className=\"t\">Hola</h1>;\n\ne.type;           // \"h1\"\ne.props.children; // \"Hola\"",
        exercises: ["rx-carpetas"]
      },
      {
        id: "re-listas", title: "Listas y formularios", lang: "jsx",
        lesson: "Para dibujar una lista, transforma el array con map y dale a cada elemento una key estable. Al cambiar un array o un objeto del estado, crea uno nuevo en lugar de modificarlo. En un campo controlado, el valor vive en el estado: value lo muestra y onChange lo actualiza.",
        code: "function Etiquetas({ etiquetas }) {\n  return (\n    <ul>\n      {etiquetas.map(e => <li key={e.id}>{e.texto}</li>)}\n    </ul>\n  );\n}\n\n// agregar y quitar sin modificar el original\nsetItems([...items, nuevo]);\nsetItems(items.filter(i => i.id !== id));",
        exercises: ["rx-compras", "rx-notas", "rx-buscador", "rx-hechas", "rx-tareas"]
      },
      {
        id: "re-arbol", title: "Repartir el estado", lang: "jsx",
        lesson: "Si dos componentes necesitan un dato, sube al padre que los contiene. Los datos bajan por props y los avisos suben por funciones. Con otra key, un componente empieza de cero.",
        code: "function App() {\n  const [texto, setTexto] = useState(\"\");\n  return (\n    <>\n      <Filtro texto={texto} alCambiar={setTexto} />\n      <Lista texto={texto} />\n    </>\n  );\n}",
        exercises: ["rx-estrellas", "rx-dos-monedas"]
      },
      {
        id: "re-efectos", title: "Efectos con useEffect", lang: "jsx",
        lesson: "Un efecto conecta el componente con algo de afuera: el título de la página, un temporizador o la red. Se ejecuta después de dibujar y se repite cuando cambian sus dependencias. Si crea algo que queda activo, devuelve una función que lo limpie. No lo uses para calcular datos.",
        code: "useEffect(() => {\n  function alCambiar() {\n    setAncho(window.innerWidth);\n  }\n  window.addEventListener(\"resize\", alCambiar);\n  return () => window.removeEventListener(\"resize\", alCambiar);\n}, []); // [] = una sola vez",
        exercises: ["rx-titulo", "rx-cronometro", "rx-conexion"]
      },
      {
        id: "re-apis", title: "Consumir APIs con fetch", lang: "jsx",
        lesson: "Toda pantalla que pide datos tiene tres situaciones: cargando, error y datos. Muestra las tres. Comprueba respuesta.ok, porque fetch no falla con un 404. Si el pedido depende de una prop, descarta las respuestas viejas en la limpieza del efecto.",
        code: "if (error) return <p role=\"alert\">No se pudo cargar</p>;\nif (!datos) return <p>Cargando…</p>;\nreturn <Tabla filas={datos} />;",
        exercises: ["rx-usuarios", "rx-reintentar", "rx-perfil"]
      },
      {
        id: "re-ref", title: "Referencias con useRef", lang: "jsx",
        lesson: "useRef guarda un valor que sobrevive entre dibujos y que, al cambiar, no provoca otro. Su uso principal es llegar a un elemento real de la página para darle el foco, medirlo o desplazarte hasta él. No leas ni cambies ref.current mientras se dibuja el componente: hazlo en un evento o en un efecto.",
        code: "function Video({ src }) {\n  const video = useRef(null);\n  return (\n    <>\n      <video ref={video} src={src} />\n      <button onClick={() => video.current.play()}>Ver</button>\n    </>\n  );\n}",
        exercises: ["rx-foco", "rx-cronica"]
      },
      {
        id: "re-librerias", title: "Usar librerías ajenas", lang: "jsx",
        lesson: "Una librería que no conoce React trabaja sobre un elemento: se lo das con una ref, la arrancas en un efecto y la apagas en la limpieza. Ese elemento es suyo: déjalo vacío. Un efecto la crea una vez y otro le pasa los datos nuevos.",
        code: "useEffect(() => {\n  const mapa = crearMapa(caja.current);\n  return () => mapa.quitar();\n}, []);\n\nreturn <div ref={caja} />;",
        exercises: ["rx-grafico-ajeno"]
      },
      {
        id: "re-reducer", title: "Estado complejo con useReducer", lang: "jsx",
        lesson: "Cuando muchos eventos cambian el mismo estado, conviene reunir esos cambios en un reductor: una función que recibe el estado actual y una acción, y devuelve el estado nuevo. El componente solo dice qué pasó. Debe ser una función pura: no modifica lo que recibe ni hace pedidos a la red.",
        code: "function reductor(estado, accion) {\n  switch (accion.tipo) {\n    case \"abrir\": return { ...estado, abierto: true };\n    case \"cerrar\": return { ...estado, abierto: false };\n    default: return estado;\n  }\n}\n\nconst [estado, enviar] = useReducer(reductor, { abierto: false });\nenviar({ tipo: \"abrir\" });",
        exercises: ["rx-reductor", "rx-deshacer"]
      },
      {
        id: "re-contexto", title: "Compartir datos con contexto", lang: "jsx",
        lesson: "El contexto lleva un dato a cualquier componente sin pasarlo por todos los intermedios. Se crea con createContext, se comparte con un Provider y se lee con useContext. Sirve para el tema, el idioma o la sesión. Cada cambio vuelve a dibujar a quienes lo leen, así que no lo uses para todo.",
        code: "const Idioma = createContext(\"es\");\n\nfunction Titulo() {\n  const idioma = useContext(Idioma);\n  return <h1>{idioma === \"es\" ? \"Hola\" : \"Hello\"}</h1>;\n}\n\n<Idioma.Provider value=\"en\">\n  <Titulo />\n</Idioma.Provider>",
        exercises: ["rx-tema", "rx-sesion"]
      },
      {
        id: "re-hooks", title: "Hooks personalizados", lang: "jsx",
        lesson: "Un hook propio es una función que empieza con use y llama a otros hooks. Sirve para reutilizar lógica entre componentes. Los hooks se llaman siempre arriba de todo en el componente: nunca dentro de un if, un bucle o un evento, porque React los reconoce por su orden.",
        code: "function useAncho() {\n  const [ancho, setAncho] = useState(window.innerWidth);\n  useEffect(() => {\n    const medir = () => setAncho(window.innerWidth);\n    window.addEventListener(\"resize\", medir);\n    return () => window.removeEventListener(\"resize\", medir);\n  }, []);\n  return ancho;\n}\n\nconst esMovil = useAncho() < 600;",
        exercises: ["rx-use-interruptor", "rx-use-lista", "rx-use-retardo"]
      },
      {
        id: "re-patrones", title: "Patrones de componentes", lang: "jsx",
        lesson: "Combina piezas en lugar de agregar una prop por cada caso. Un límite de errores evita que un fallo quite toda la pantalla. memo y useMemo ahorran trabajo, pero úsalos después de medir.",
        code: "<Limite>\n  <Tarjeta>\n    <Titulo>Pedido 7</Titulo>\n    <Acciones><Boton /></Acciones>\n  </Tarjeta>\n</Limite>",
        exercises: ["rx-lista-flexible", "rx-limite"]
      },
      {
        id: "re-tienda", title: "Una tienda como Redux", lang: "jsx",
        lesson: "Una tienda guarda el estado fuera de los componentes: se cambia solo con acciones y avisa a quien escucha. useSyncExternalStore la conecta con React. Muchas apps no la necesitan.",
        code: "const n = useSyncExternalStore(\n  tienda.escuchar,\n  () => tienda.leer().n\n);",
        exercises: ["rx-tienda"]
      },
      {
        id: "re-pruebas", title: "Probar componentes", lang: "jsx",
        lesson: "Saca la lógica del componente y pruébala aparte. Para lo demás, usa el componente como una persona: busca por texto, toca y mira lo que se ve. No pruebes cómo está hecho.",
        code: "test(\"suma\", async () => {\n  render(<Contador />);\n  await userEvent.click(\n    screen.getByRole(\"button\"));\n  expect(screen.getByText(\"Van 1\"))\n    .toBeVisible();\n});",
        exercises: []
      },
      {
        id: "re-calidad", title: "ESLint, cobertura y snapshots", lang: "jsx",
        lesson: "ESLint señala lo que suele traer problemas sin ejecutar el código. La cobertura dice qué líneas corrieron en los tests, no si están bien probadas: sirve para encontrar olvidos. Un snapshot compara con lo guardado; úsalo en cosas pequeñas y lee la diferencia.",
        code: "// npm run lint\n// npx vitest run --coverage\n\n// carrito.js   | 95 % | línea 41\n// descuento.js | 60 % | líneas 12-18",
        exercises: []
      },
      {
        id: "re-ts", title: "React + TypeScript", lang: "tsx",
        lesson: "Describe las props con una interfaz y TypeScript revisa cada uso del componente. El tipo de children es React.ReactNode. useState deduce el tipo del valor inicial; si empieza en null, indícalo: useState<Usuario | null>(null). Los eventos también tienen tipo, y el editor te lo muestra.",
        code: "interface Props {\n  nombre: string;\n  activo?: boolean;\n  children: React.ReactNode;\n  onElegir: (nombre: string) => void;\n}\n\nfunction Usuario({ nombre, activo = false, children, onElegir }: Props) {\n  return (\n    <button disabled={!activo} onClick={() => onElegir(nombre)}>\n      {children}\n    </button>\n  );\n}",
        exercises: ["rx-ts-aviso", "rx-ts-lista", "rx-ts-opciones"]
      },
      {
        id: "re-router", title: "React Router", lang: "jsx",
        lesson: "React no trae navegación entre páginas: la librería más usada es React Router. Cada Route une una dirección con un componente. Usa Link en lugar de <a> para no recargar la página, y useParams para leer partes de la dirección. Practícalo en un proyecto propio: necesita direcciones reales.",
        code: "import { BrowserRouter, Link, Route, Routes, useParams } from \"react-router\";\n\nfunction Producto() {\n  const { id } = useParams();\n  return <h1>Producto {id}</h1>;\n}\n\nfunction App() {\n  return (\n    <BrowserRouter>\n      <Link to=\"/productos/7\">Ver producto</Link>\n      <Routes>\n        <Route path=\"/\" element={<h1>Inicio</h1>} />\n        <Route path=\"/productos/:id\" element={<Producto />} />\n      </Routes>\n    </BrowserRouter>\n  );\n}",
        exercises: []
      },
      {
        id: "re-cargar", title: "Cargar cuando hace falta", lang: "jsx",
        lesson: "lazy recibe una función que importa un componente y lo descarga la primera vez que se dibuja. Suspense muestra algo mientras tanto, y un límite de errores atrapa la descarga que falla. lazy se llama fuera del componente. Parte por pantallas, no por botones.",
        code: "const Graficos = lazy(() => import(\"./Graficos\"));\n\n<Suspense fallback={<p>Cargando…</p>}>\n  <Graficos />\n</Suspense>",
        exercises: ["rx-con-carga"]
      },
      {
        id: "re-servidor", title: "React en el servidor", lang: "jsx",
        lesson: "El servidor puede mandar la página ya dibujada, y React después conecta los eventos: eso es hidratar. Los dos lados tienen que dibujar lo mismo. No todas las apps lo necesitan.",
        code: "const html = renderToString(<App />);\n\nhydrateRoot(\n  document.getElementById(\"root\"),\n  <App />\n);",
        exercises: ["rx-a-texto"]
      },
      {
        id: "re-proyecto", title: "Proyecto final y despliegue",
        lesson: "Crea un proyecto con Vite y arma algo que uses de verdad: un registro de gastos, un buscador de recetas o un panel con datos de una API. Que tenga una lista, un formulario, datos de la red con sus tres estados y dos páginas. Después súbelo a GitHub y publícalo.",
        code: "# crear el proyecto y abrirlo\nnpm create vite@latest mi-app -- --template react-ts\ncd mi-app\nnpm install\nnpm run dev\n\n# comprobar que compila antes de publicar\nnpm run build\n\n# publicar: importa el repositorio en Vercel o Netlify",
        exercises: []
      }
    ]
  },
  {
    id: "node", stage: "Etapa 5 · Node.js",
    goal: "Usar JavaScript fuera del navegador: archivos, terminal y tus propios servidores.",
    topics: [
      {
        id: "node-terminal", title: "Node y la terminal", lang: "node",
        lesson: "Node ejecuta JavaScript sin navegador. No hay document, pero sí process: los argumentos están en process.argv desde el 2, y las variables de entorno en process.env, siempre como textos. Un programa que falla lo dice con process.exitCode = 1. Con la extensión .mjs puedes usar import.",
        code: "// node saludo.mjs Ana\nconst [nombre = \"mundo\"] = process.argv.slice(2);\nconst puerto = Number(process.env.PUERTO ?? 3000);\n\nconsole.log(\"Hola, \" + nombre);",
        exercises: ["node-entorno", "node-argumentos"]
      },
      {
        id: "node-archivos", title: "Archivos", lang: "node",
        lesson: "readFile lee, writeFile reemplaza todo y appendFile agrega al final. Todos llevan await, y para recibir un texto hace falta \"utf8\". Si el archivo no existe, el error tiene code \"ENOENT\": atrapa ese caso y deja pasar los demás.",
        code: "import {\n  readFile, writeFile\n} from \"node:fs/promises\";\n\nconst datos = JSON.parse(\n  await readFile(\"datos.json\", \"utf8\")\n);\ndatos.visitas++;\nawait writeFile(\"datos.json\", JSON.stringify(datos));",
        exercises: ["node-contar-lineas", "node-registro", "node-leer-o-crear"]
      },
      {
        id: "node-carpetas", title: "Carpetas y rutas", lang: "node",
        lesson: "join arma rutas y extname da la extensión. readdir lista los nombres de una carpeta, no sus rutas completas. Con withFileTypes, cada elemento sabe si es archivo o carpeta. Para recorrer todos los niveles, la función se llama a sí misma.",
        code: "import { readdir } from \"node:fs/promises\";\nimport { join } from \"node:path\";\n\nconst todo = await readdir(\"fotos\", {\n  withFileTypes: true\n});\nfor (const e of todo) {\n  if (e.isFile()) console.log(join(\"fotos\", e.name));\n}",
        exercises: ["node-por-extension", "node-ordenar", "node-buscar"]
      },
      {
        id: "node-servidor", title: "Un servidor web", lang: "node",
        lesson: "createServer recibe una función que se ejecuta con cada pedido. Miras req.method y req.url, pones el código y las cabeceras, y terminas con res.end(). El cuerpo llega de a trozos: júntalo con for await. No confíes en nada de lo que llega.",
        code: "import { createServer } from \"node:http\";\n\ncreateServer((req, res) => {\n  res.writeHead(200, {\n    \"content-type\": \"application/json\"\n  });\n  res.end(JSON.stringify({ ok: true }));\n}).listen(3000);",
        exercises: ["node-hola", "node-rutas", "node-api", "node-archivos-web"]
      },
      {
        id: "node-streams", title: "Leer por partes (streams)", lang: "node",
        lesson: "readFile carga todo el archivo en la memoria. createReadStream lo entrega por partes, y readline las convierte en líneas completas. pipeline une una lectura con una escritura, también con la respuesta de un servidor, y va al ritmo del más lento.",
        code: "import { createReadStream } from \"node:fs\";\nimport { createInterface } from \"node:readline\";\n\nconst lineas = createInterface({\n  input: createReadStream(\"registro.txt\")\n});\nfor await (const linea of lineas) {\n  if (linea.includes(\"ERROR\")) console.log(linea);\n}",
        exercises: ["node-linea-larga", "node-limpiar-registro", "node-servir-archivo"]
      },
      {
        id: "node-npm", title: "npm y paquetes", lang: "node",
        lesson: "package.json es la ficha del proyecto: sus dependencias y sus comandos. npm install descarga lo que dice en node_modules, que no se sube al repositorio. ^1.2.3 acepta versiones compatibles, y package-lock.json guarda la exacta. Con npm test y npm run ejecutas los comandos.",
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
        lesson: "SELECT dice qué columnas, FROM de qué tabla y WHERE con qué filas te quedas. ORDER BY ordena, y DESC lo hace de mayor a menor. LIMIT corta: en SQL Server es TOP. Puedes hacer cuentas en SELECT y ponerles nombre con AS. Sin ORDER BY, el orden no está garantizado.",
        code: "SELECT nombre, precio * stock AS valor\nFROM productos\nWHERE stock > 0\nORDER BY valor DESC\nLIMIT 3;",
        exercises: ["sql-economicos", "sql-valor-stock", "sql-ciudades"]
      },
      {
        id: "sql-filtros", title: "Filtrar con precisión", lang: "sql",
        lesson: "AND va antes que OR: usa paréntesis. IN compara con una lista, BETWEEN incluye los dos extremos y LIKE busca por una parte del texto. NULL es «no se sabe»: no es igual a nada, y se pregunta con IS NULL. COALESCE le pone un valor en su lugar.",
        code: "SELECT nombre, COALESCE(correo, 'sin correo')\nFROM clientes\nWHERE ciudad IN ('Lima', 'Quito')\n  AND nombre LIKE 'A%';",
        exercises: ["sql-reponer", "sql-contactos", "sql-por-vencer", "sql-oferta"]
      },
      {
        id: "sql-funciones", title: "Textos, números y fechas", lang: "sql",
        lesson: "Las funciones transforman un valor por fila: UPPER, SUBSTR, ROUND, strftime. Sus nombres cambian entre bases. En el WHERE, deja la columna sola para que use el índice.",
        code: "SELECT UPPER(nombre), LENGTH(nombre)\nFROM clientes\nWHERE fecha >= '2027-01-01';",
        exercises: ["sql-etiquetas", "sql-dias-para-vencer"]
      },
      {
        id: "sql-resumir", title: "Resumir y agrupar", lang: "sql",
        lesson: "COUNT, SUM, AVG, MIN y MAX convierten muchas filas en un valor. GROUP BY lo hace por grupos: sale una fila por cada uno. WHERE quita filas antes de agrupar y HAVING quita grupos después. En SELECT solo van las columnas del grupo y las funciones que lo resumen.",
        code: "SELECT categoria, COUNT(*) AS cuantos\nFROM productos\nWHERE stock > 0\nGROUP BY categoria\nHAVING COUNT(*) > 1;",
        exercises: ["sql-por-categoria", "sql-clientes-fieles", "sql-ventas-mes", "sql-saldo"]
      },
      {
        id: "sql-unir", title: "Unir tablas", lang: "sql",
        lesson: "Cada tabla guarda una clase de cosas y se relacionan por sus claves. JOIN deja lo que coincide en las dos; LEFT JOIN conserva todas las filas de la primera y completa con NULL. La condición sobre la tabla que puede faltar va en el ON, no en el WHERE.",
        code: "SELECT c.nombre, COUNT(p.id) AS pedidos\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.id\nGROUP BY c.id, c.nombre;",
        exercises: ["sql-pedidos-nombre", "sql-nunca-vendidos", "sql-lugar-libre", "sql-total-cliente"]
      },
      {
        id: "sql-autounion", title: "Unir de otras formas", lang: "sql",
        lesson: "Una tabla puede unirse a sí misma con dos alias. UNION pone un resultado debajo del otro; INTERSECT deja lo común y EXCEPT resta. FULL JOIN conserva lo que falta de los dos lados.",
        code: "SELECT e.nombre, j.nombre AS jefe\nFROM empleados e\nLEFT JOIN empleados j ON j.id = e.jefe_id;",
        exercises: ["sql-agenda", "sql-mismo-lugar", "sql-dejaron-de-comprar"]
      },
      {
        id: "sql-cambiar", title: "Cambiar datos", lang: "sql",
        lesson: "INSERT agrega, UPDATE cambia y DELETE borra. Sin WHERE, los dos últimos afectan a toda la tabla: prueba antes la condición con un SELECT. Entre BEGIN y COMMIT los cambios se guardan todos juntos, y con ROLLBACK, ninguno. La base no deja borrar algo de lo que otra tabla depende.",
        code: "BEGIN;\nUPDATE productos\nSET stock = stock - 1\nWHERE id = 3;\n\nINSERT INTO detalles VALUES (6, 3, 1, 5);\nCOMMIT;",
        exercises: ["sql-alta", "sql-aumento", "sql-cancelados", "sql-salida"]
      },
      {
        id: "sql-subconsultas", title: "Subconsultas y pasos", lang: "sql",
        lesson: "Una consulta entre paréntesis se resuelve antes y su resultado se usa como un valor o una lista. NOT EXISTS responde «los que no tienen», y evita la trampa de NOT IN con un NULL. WITH le pone nombre a cada paso de una consulta larga. CASE elige un valor por fila: gana la primera condición que se cumple.",
        code: "WITH totales AS (\n  SELECT pedido_id, SUM(cantidad * precio) AS total\n  FROM detalles\n  GROUP BY pedido_id\n)\nSELECT *\nFROM totales\nWHERE total > (SELECT AVG(total) FROM totales);",
        exercises: ["sql-sobre-promedio", "sql-semaforo", "sql-vacias"]
      },
      {
        id: "sql-comparar", title: "Comparar con todos", lang: "sql",
        lesson: "Ganarles a todos es ganarle al mayor: en SQL Server, > ALL; en SQLite, MAX. Con una lista vacía, MAX da NULL y no queda ninguna fila. «Todos cumplen» se escribe como «no existe uno que no». Una subconsulta con = tiene que dar un solo valor.",
        code: "SELECT nombre FROM clientes c\nWHERE NOT EXISTS (\n  SELECT 1 FROM pedidos p\n  WHERE p.cliente_id = c.id\n    AND p.estado <> 'entregado'\n);",
        exercises: ["sql-mas-que-bebidas", "sql-solo-entregados"]
      },
      {
        id: "sql-ventanas", title: "Funciones de ventana", lang: "sql",
        lesson: "OVER calcula sobre varias filas sin juntarlas. PARTITION BY separa en grupos. Con ORDER BY adentro, SUM va acumulando; ROW_NUMBER y RANK numeran, y LAG trae la fila anterior. WHERE no puede usar una ventana: calcula el puesto en un WITH y filtra afuera.",
        code: "SELECT\n  nombre,\n  precio,\n  RANK() OVER (\n    PARTITION BY categoria\n    ORDER BY precio DESC\n  ) AS puesto\nFROM productos;",
        exercises: ["sql-parte-total", "sql-acumulado", "sql-mas-caro"]
      },
      {
        id: "sql-tablas", title: "Crear tablas", lang: "sql",
        lesson: "CREATE TABLE nombra las columnas, su tipo y sus reglas: NOT NULL, UNIQUE, DEFAULT y CHECK. PRIMARY KEY identifica cada fila y REFERENCES la une a otra tabla. Un índice acelera las búsquedas, a cambio de más trabajo al guardar. Un dato por casilla: si son varios, van en otra tabla.",
        code: "CREATE TABLE resenas (\n  id INTEGER PRIMARY KEY,\n  producto_id INTEGER NOT NULL\n    REFERENCES productos(id),\n  estrellas INTEGER NOT NULL\n    CHECK (estrellas BETWEEN 1 AND 5)\n);",
        exercises: ["sql-proveedores", "sql-compras"]
      },
      {
        id: "sql-ids", title: "Ids automáticos y cascadas", lang: "sql",
        lesson: "El número de cada fila lo pone la base: así dos personas a la vez no eligen el mismo. RETURNING dice cuál tocó. Al borrar el original, ON DELETE CASCADE se lleva lo que depende de él y SET NULL lo deja sin dueño. Una cascada no pregunta: úsala con cuidado.",
        code: "CREATE TABLE items (\n  id INTEGER PRIMARY KEY,\n  lista_id INTEGER REFERENCES listas(id)\n    ON DELETE CASCADE\n);\n\nINSERT INTO listas (nombre) VALUES ('Casa')\nRETURNING id;",
        exercises: ["sql-cliente-nuevo", "sql-borrar-en-cadena"]
      },
      {
        id: "sql-alter", title: "Cambiar tablas", lang: "sql",
        lesson: "ALTER TABLE agrega, renombra o quita columnas sin perder lo demás. DROP TABLE borra todo y no hay papelera. Cada cambio va en un archivo numerado: una migración.",
        code: "ALTER TABLE clientes\nADD COLUMN puntos INTEGER NOT NULL DEFAULT 0;",
        exercises: ["sql-pais", "sql-separar-categorias"]
      },
      {
        id: "sql-normal", title: "Diseñar las tablas", lang: "sql",
        lesson: "Un valor por casilla. Cada dato en un solo lugar. Cada columna depende de la clave de su tabla. Si dos cosas se relacionan muchas con muchas, hace falta una tabla en el medio.",
        code: "CREATE TABLE lista_productos (\n  lista_id INTEGER REFERENCES listas(id),\n  producto_id INTEGER REFERENCES productos(id),\n  PRIMARY KEY (lista_id, producto_id)\n);",
        exercises: ["sql-favoritos"]
      },
      {
        id: "sql-vistas", title: "Vistas y reglas", lang: "sql",
        lesson: "Una vista es una consulta con nombre: no guarda datos. CHECK rechaza lo que no cumple una condición. Las transacciones hacen todo o nada, y conviene que sean cortas.",
        code: "CREATE VIEW por_vencer AS\nSELECT codigo, vence FROM pallets\nWHERE vence < '2027-04-01';",
        exercises: ["sql-vista-saldo", "sql-reglas-reserva"]
      },
      {
        id: "sql-seguridad", title: "Usuarios y permisos", lang: "sql",
        lesson: "Cada persona y cada programa entra con su usuario y con lo justo para su trabajo. GRANT da permisos y REVOKE los quita. Un rol los reúne. Las claves nunca van en el código.",
        code: "GRANT SELECT ON ventas TO informes;\nREVOKE INSERT ON pallets FROM informes;",
        exercises: []
      },
      {
        id: "sql-js", title: "SQL desde JavaScript",
        lesson: "Nunca pegues datos dentro del texto de la consulta: quien los escribe podría cambiarla. El SQL va con un ? por cada dato, y los valores, aparte. Trae todo en una consulta en lugar de una por fila, y arma los objetos en JavaScript. Los cambios que van juntos necesitan una transacción.",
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
        lesson: "Empieza por lo que recibe y lo que devuelve. Si no alcanza, sigue un dato chico línea por línea. Busca qué cambia fuera de la función: sort, splice, push. Antes de borrar algo raro, averigua por qué está. Y no le creas al nombre: lee lo que hace.",
        code: "function f(texto) {\n  let r = \"\";\n  for (const c of texto) {\n    if (!r.includes(c)) r += c;\n  }\n  return r;\n}",
        exercises: ["leer-filtro", "leer-pasos"]
      },
      {
        id: "of-depurar", title: "Encontrar el error",
        lesson: "Primero, unos datos con los que falle siempre. Después, mira el valor en el medio del camino y quédate con la mitad donde está el problema. Una hipótesis por vez. Arregla la causa, no donde se nota, y deja un test con el caso que fallaba.",
        code: "const partes = texto.split(\";\");\nconst numeros = partes.map(Number);\nconsole.log(numeros); // ¿aquí ya está mal?\nconst total = numeros.reduce((a, b) => a + b, 0);",
        exercises: ["arreglar-paginas", "arreglar-total", "arreglar-ranking", "arreglar-agenda", "arreglar-guardado", "arreglar-cache"]
      },
      {
        id: "of-mejorar", title: "Mejorar sin romper",
        lesson: "Refactorizar es ordenar el código sin cambiar lo que hace, con tests y de a un paso. Descarta los casos raros primero y sal con return. Una cadena de if que solo elige un valor es una tabla. Lo que se repite va en una función con un buen nombre.",
        code: "function enviar(pedido) {\n  if (!pedido) return \"sin pedido\";\n  if (!pedido.pagado) return \"falta pagar\";\n  return \"enviado\";\n}",
        exercises: ["mejorar-envio", "mejorar-acceso", "mejorar-resumen"]
      },
      {
        id: "of-probar", title: "Escribir buenos tests",
        lesson: "Prueba cada comportamiento, no cada línea: el caso normal, los bordes y lo que tiene que fallar. El nombre dice qué se espera. Para saber si un test sirve, rompe el código a propósito: si nada falla, falta un caso.",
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
        lesson: "Un commit es una foto del proyecto. git add elige qué entra y git commit la guarda con un mensaje. git status dice cómo está todo y git diff, qué cambió. Lo que no va, se anota en .gitignore antes del primer commit. Un commit por cada cosa.",
        code: "git status\ngit add total.js\ngit diff --staged\ngit commit -m \"Corrige el total sin productos\"",
        exercises: ["git-primer-commit", "git-dos-commits"]
      },
      {
        id: "git-historial", title: "Leer el historial", lang: "git",
        lesson: "git log --oneline muestra los commits, y con un archivo, solo los que lo tocaron. git show abre uno. HEAD es donde estás y HEAD~1, el anterior. git diff compara dos momentos: primero el viejo. Para encontrar qué rompió algo, prueba uno del medio.",
        code: "git log --oneline total.js\ngit show HEAD~1\ngit diff HEAD~2 HEAD\ngit show HEAD~1:README.md",
        exercises: ["git-buscar-cambio"]
      },
      {
        id: "git-deshacer", title: "Deshacer sin miedo", lang: "git",
        lesson: "restore descarta lo que no guardaste, y con --staged solo lo saca de la preparación. commit --amend corrige el último commit. Si ya lo compartiste, revert: crea uno que hace lo contrario. reset mueve la rama hacia atrás. Y lo que estuvo en un commit se recupera con reflog.",
        code: "git restore total.js\ngit restore --staged prueba.txt\ngit commit --amend\ngit revert HEAD\ngit reflog",
        exercises: ["git-amend", "git-revert", "git-rescate"]
      },
      {
        id: "git-ramas", title: "Ramas", lang: "git",
        lesson: "Una rama es un nombre que apunta a un commit. switch -c crea una y te pasa a ella. merge trae los cambios de otra hacia donde estás. stash guarda algo a medias por un rato. Si hiciste un commit en la rama equivocada, se mueven los nombres, no los commits.",
        code: "git switch -c menu\ngit commit -am \"Agrega el menú\"\ngit switch main\ngit merge menu\ngit branch -d menu",
        exercises: ["git-rama-nueva", "git-rama-equivocada"]
      },
      {
        id: "git-conflictos", title: "Conflictos", lang: "git",
        lesson: "Hay conflicto cuando dos ramas cambiaron la misma parte. Entre <<<<<<< y ======= está tu versión; hasta >>>>>>>, la que llega. Deja el archivo como tiene que ser, sin marcas, y sigue con git add y git commit. Con merge --abort vuelves al principio.",
        code: "git merge precios\ngit status\ncat productos.js\n# se edita el archivo\ngit add productos.js\ngit commit",
        exercises: ["git-conflicto", "git-tomar-uno"]
      },
      {
        id: "git-remoto", title: "Trabajar con otros", lang: "git",
        lesson: "push manda tus commits al servidor. fetch trae las novedades sin tocar lo tuyo, y pull además las une. Cada cambio va en una rama y se revisa en un pull request. Si te rechazan el push, trae primero lo que falta con pull --rebase. Nunca --force en main.",
        code: "git switch -c ofertas\ngit push -u origin ofertas\ngh pr create\n\ngit pull --rebase\ngit push",
        exercises: ["git-subir-rama", "git-push-rechazado"]
      },
      {
        id: "git-limpio", title: "Un historial claro", lang: "git",
        lesson: "rebase rehace tus commits encima de lo último de main. cherry-pick copia un solo commit. Con reset --soft juntas varios en uno. Todo eso cambia los códigos: solo con lo que nadie más tiene. Una clave que llegó a un commit hay que anularla.",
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
        lesson: "Un programa empieza por main, dentro de una clase. Antes de ejecutarse se compila, y ahí aparecen los errores de tipos. Cada variable dice qué guarda.",
        code: "int cajas = 3;\nSystem.out.println(\"Hay \" + cajas);",
        exercises: ["ja-presentar", "ja-cuenta-atras"]
      },
      {
        id: "ja-tipos", title: "Tipos y números", lang: "java",
        lesson: "int, long, double, boolean y char guardan un valor; lo demás son objetos. Entre enteros la división pierde los decimales, y un int tiene un límite. null es no apuntar a nada.",
        code: "double mitad = 5 / 2.0;\nlong total = 2_000_000L * 5000;",
        exercises: ["ja-promedio", "ja-duracion", "ja-total-grande"]
      },
      {
        id: "ja-control", title: "Condiciones y bucles", lang: "java",
        lesson: "if, while y for son como en JavaScript, pero la condición tiene que ser un boolean. switch con flechas devuelve un valor y revisa que no falten casos.",
        code: "int dias = switch (mes) {\n  case 2 -> 28;\n  case 4, 6, 9, 11 -> 30;\n  default -> 31;\n};",
        exercises: ["ja-dias-mes", "ja-primo"]
      },
      {
        id: "ja-metodos", title: "Métodos", lang: "java",
        lesson: "Un método dice qué recibe y qué devuelve. Lo que le pasas es una copia del valor. Puede haber varios con el mismo nombre si reciben cosas distintas.",
        code: "static int suma(int... numeros) {\n  int total = 0;\n  for (int n : numeros) total += n;\n  return total;\n}",
        exercises: ["ja-mayor", "ja-precio-final"]
      },
      {
        id: "ja-arrays", title: "Arrays y listas", lang: "java",
        lesson: "Un array tiene un tamaño fijo; una List crece. Al recorrer con el for corto no se pueden quitar elementos: para eso está removeIf.",
        code: "List<String> tareas = new ArrayList<>();\ntareas.add(\"Contar\");\nint[] ventas = new int[7];",
        exercises: ["ja-invertir", "ja-sin-repetidos", "ja-segundo-mayor"]
      },
      {
        id: "ja-textos", title: "Textos", lang: "java",
        lesson: "Un String no cambia: sus métodos devuelven otro. Se comparan con equals, nunca con ==. Para armar uno de a poco se usa StringBuilder.",
        code: "if (\"si\".equals(respuesta)) {\n  String linea = \"%-8s %5.2f\"\n    .formatted(nombre, precio);\n}",
        exercises: ["ja-palindromo", "ja-iniciales", "ja-ticket"]
      },
      {
        id: "ja-clases", title: "Clases y objetos", lang: "java",
        lesson: "Una clase es un molde: campos y métodos. El constructor deja el objeto listo. Dos variables pueden llegar al mismo objeto. static es de la clase, no de cada objeto.",
        code: "class Caja {\n  int unidades;\n  Caja(int unidades) {\n    this.unidades = unidades;\n  }\n}",
        exercises: ["ja-termo", "ja-numerar"]
      },
      {
        id: "ja-encapsular", title: "Encapsular", lang: "java",
        lesson: "Los campos van en private, y los métodos cuidan las reglas. final impide cambiar la variable. Si devuelves una lista, entrega una copia.",
        code: "private final List<String> items =\n  new ArrayList<>();\n\nList<String> getItems() {\n  return List.copyOf(items);\n}",
        exercises: ["ja-cuenta", "ja-carrito"]
      },
      {
        id: "ja-herencia", title: "Herencia", lang: "java",
        lesson: "extends recibe lo de otra clase y puede reemplazar sus métodos. Al llamar se usa el del objeto real. Si no es cierto que «es un», conviene tener el otro como campo.",
        code: "class Vendedor extends Empleado {\n  @Override\n  double sueldo() {\n    return super.sueldo() + ventas * 50;\n  }\n}",
        exercises: ["ja-empleados", "ja-historial"]
      },
      {
        id: "ja-interfaces", title: "Interfaces", lang: "java",
        lesson: "Una interfaz dice qué se puede pedir, no cómo se hace. Quien la usa no depende de ninguna clase concreta. Una clase abstracta además comparte código.",
        code: "interface Transporte {\n  double costo(double kilos);\n}\nclass Moto implements Transporte {\n  public double costo(double k) {\n    return 3 * k;\n  }\n}",
        exercises: ["ja-figuras", "ja-envio-barato"]
      },
      {
        id: "ja-colecciones", title: "Colecciones y genéricos", lang: "java",
        lesson: "List guarda en orden, Set sin repetidos y Map por clave. Con Comparator dices cómo ordenar. Entre < > va qué guardan. Si escribes equals, escribe hashCode.",
        code: "Map<String, Integer> veces = new TreeMap<>();\nfor (String p : palabras) {\n  veces.merge(p, 1, Integer::sum);\n}",
        exercises: ["ja-contar-palabras", "ja-ordenar-productos", "ja-cola-turnos"]
      },
      {
        id: "ja-genericos", title: "Genéricos a fondo", lang: "java",
        lesson: "Con <T extends Comparable<T>> le pides algo al tipo. List<Gato> no es un List<Animal>: para aceptar varios se usa ? extends si vas a leer y ? super si vas a agregar. Los tipos se revisan al compilar y después desaparecen.",
        code: "static <T extends Comparable<T>> T mayor(List<T> datos) {\n  return Collections.max(datos);\n}\n\nstatic void escuchar(List<? extends Animal> todos) {\n  for (Animal a : todos) a.sonido();\n}",
        exercises: ["ja-mayor-generico", "ja-pasar-datos"]
      },
      {
        id: "ja-lambdas", title: "Lambdas", lang: "java",
        lesson: "Una lambda cumple una interfaz de un solo método: Function, Predicate, Consumer, Supplier o la tuya. Con :: se nombra un método que ya existe.",
        code: "Predicate<String> larga =\n  s -> s.length() > 3;\nnombres.sort(\n  Comparator.comparing(String::length));",
        exercises: ["ja-filtrar", "ja-cadena"]
      },
      {
        id: "ja-streams", title: "Streams", lang: "java",
        lesson: "filter y map describen los pasos, y el último da el resultado. collect junta en listas, textos o grupos. Lo que puede faltar llega en un Optional.",
        code: "int total = ventas.stream()\n  .filter(v -> !v.anulada())\n  .mapToInt(Venta::monto)\n  .sum();",
        exercises: ["ja-nombres-largos", "ja-ventas-vendedor", "ja-mas-vendidos"]
      },
      {
        id: "ja-excepciones", title: "Excepciones", lang: "java",
        lesson: "Una excepción sube hasta que alguien la atrapa. Atrápala donde puedas hacer algo útil. try con paréntesis cierra lo que abras.",
        code: "try (var r = Files.newBufferedReader(ruta)) {\n  return r.readLine();\n} catch (IOException e) {\n  throw new SinDatos(ruta, e);\n}",
        exercises: ["ja-leer-edad", "ja-reintentar"]
      },
      {
        id: "ja-archivos", title: "Archivos", lang: "java",
        lesson: "Files escribe y lee en una línea; para archivos grandes, BufferedReader va de a una. Scanner lee lo que escribe una persona. Para guardar objetos, usa JSON.",
        code: "Path ruta = Path.of(\"notas.txt\");\nFiles.writeString(ruta, \"pan\\n\");\nfor (String l : Files.readAllLines(ruta)) {\n  System.out.println(l);\n}",
        exercises: ["ja-sumar-archivo", "ja-bitacora"]
      },
      {
        id: "ja-hilos", title: "Hilos", lang: "java",
        lesson: "Varias tareas a la vez, con un ExecutorService que reparte los hilos. Lo que comparten hay que cuidarlo con synchronized o con clases preparadas para eso.",
        code: "try (var equipo =\n    Executors.newFixedThreadPool(4)) {\n  Future<Integer> f =\n    equipo.submit(() -> 20 + 1);\n  System.out.println(f.get());\n}",
        exercises: ["ja-en-paralelo", "ja-stock-seguro"]
      },
      {
        id: "ja-red", title: "Conexiones de red", lang: "java",
        lesson: "Una dirección dice qué computadora y un puerto, qué programa. Socket conecta y ServerSocket espera; cada conexión va en su hilo. Los dos lados acuerdan un protocolo: cómo se escriben los mensajes. Para una API, HttpClient. Pon siempre un límite de tiempo.",
        code: "try (var servidor = new ServerSocket(5000)) {\n  Socket cliente = servidor.accept();\n  var salida = new PrintWriter(\n    cliente.getOutputStream(), true);\n  salida.println(\"Hola\");\n}",
        exercises: ["ja-sala-chat", "ja-difundir"]
      },
      {
        id: "ja-modernos", title: "Records y enums", lang: "java",
        lesson: "Un record guarda datos en una línea y no cambia. Un enum es una lista cerrada de valores. Con sealed, el switch revisa que estén todos los casos.",
        code: "record Punto(int x, int y) {}\nenum Estado { PENDIENTE, PAGADO }\n\nif (o instanceof Punto(int x, int y)) {\n  System.out.println(x + y);\n}",
        exercises: ["ja-rango", "ja-semaforo", "ja-calculadora"]
      },
      {
        id: "ja-eventos", title: "Eventos", lang: "java",
        lesson: "El que avisa guarda a sus oyentes y los llama cuando pasa algo. Así funcionan los botones en Swing y en Android. Lo lento nunca va en el hilo que dibuja.",
        code: "boton.addActionListener(\n  e -> guardar());\n\nfor (Oyente o : oyentes) {\n  o.alVender(producto);\n}",
        exercises: ["ja-termometro", "ja-deshacer"]
      },
      {
        id: "ja-dibujar", title: "Dibujar en una ventana", lang: "java",
        lesson: "En Swing se dibuja en paintComponent, y lo llama Java cuando hace falta. Cuando cambian los datos, repaint() pide otro dibujo. Los cambios van en un Timer, nunca al pintar. Pon las cuentas en un método aparte: así se pueden probar sin una ventana.",
        code: "class Lienzo extends JPanel {\n  @Override\n  protected void paintComponent(Graphics g) {\n    super.paintComponent(g);\n    g.setColor(Color.ORANGE);\n    g.fillOval(20, 20, 80, 80);\n  }\n}",
        exercises: ["ja-acomodar"]
      },
      {
        id: "ja-empaquetar", title: "Paquetes, JAR y tests", lang: "java",
        lesson: "Un paquete es una carpeta, y el nombre completo de una clase lo incluye. Un .jar junta los .class en un archivo que se ejecuta con java -jar. Maven y Gradle traen las librerías, y JUnit corre los tests: cada uno por separado, aunque otro falle.",
        code: "// javac -d build src/com/bernard/Main.java\n// jar --create --file app.jar \\\n//   --main-class com.bernard.Main -C build .\n// java -jar app.jar\n\n@Test\nvoid descuenta() {\n  assertEquals(90, conDescuento(100));\n}",
        exercises: ["ja-mini-junit"]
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
  react: { title: "Learning React", author: "Alex Banks y Eve Porcello, de 2017, en inglés", pdf: 14 }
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
  funcional: { react: [[34, "Decir qué, no cómo"], [36, "No modificar"], [38, "Funciones puras"], [48, "Funciones de orden superior"], [52, "Componer"]] }
};
