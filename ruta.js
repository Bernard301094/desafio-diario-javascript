"use strict";
/* Ruta de aprendizaje. Cada tema tiene una lección corta y los ids de sus
   ejercicios (ver exercises.js). Los temas sin ejercicios se marcan a mano. */

const RUTA = [
  {
    stage: "Etapa 1 · JavaScript",
    goal: "Dominar el lenguaje: pensar en datos, funciones y flujo de control.",
    topics: [
      {
        id: "variables", title: "Variables, tipos y operadores",
        lesson: "Usá const por defecto y let solo si el valor va a cambiar. Los tipos básicos son number, string, boolean, null y undefined. Compará con ===, que no convierte tipos: 1 == \"1\" es true, pero 1 === \"1\" es false. El operador % da el resto de una división.",
        code: "const precio = 10;\nlet total = precio * 3;   // 30\ntotal += 5;               // 35\ntypeof total;             // \"number\"\n17 % 5;                   // 2\nNumber(\"42\") + 1;         // 43",
        exercises: ["temperatura", "suma-digitos", "dias-entre"]
      },
      {
        id: "condicionales", title: "Condicionales y bucles",
        lesson: "if elige un camino; for y while repiten. Usá for...of para recorrer valores y el for clásico cuando necesitás el índice. Dentro de una función, return corta el bucle en el acto. En un while, asegurate de que algo cambie en cada vuelta o no termina nunca.",
        code: "for (const n of [3, 8, 5]) {\n  if (n % 2 === 0) console.log(n, \"es par\");\n  else console.log(n, \"es impar\");\n}\n\nfor (let i = 0; i < 3; i++) {\n  console.log(i); // 0, 1, 2\n}",
        exercises: ["suma-pares", "bisiesto", "fizzbuzz", "numero-mayor", "buscar-indice", "factorial", "rango", "segundo-mayor"]
      },
      {
        id: "funciones", title: "Funciones y arrow functions",
        lesson: "Una función recibe parámetros y devuelve un valor con return. También es un valor: se guarda en variables, se pasa a otras funciones y se devuelve. Una función creada dentro de otra recuerda las variables de afuera; eso se llama closure.",
        code: "const doble = n => n * 2;\n[1, 2, 3].map(doble); // [2, 4, 6]\n\nfunction saludador(saludo) {\n  return nombre => `${saludo}, ${nombre}`;\n}\nsaludador(\"Hola\")(\"Ana\"); // \"Hola, Ana\"",
        exercises: ["aplicar-operacion", "contador", "mi-map", "componer", "memoizar"]
      },
      {
        id: "arrays", title: "Arrays: map, filter, reduce",
        lesson: "map transforma cada elemento, filter elige algunos y reduce combina todo en un solo valor. Los tres dejan intacto el array original. En cambio, sort, reverse, push y splice lo modifican: hacé una copia con [...array] si querés conservarlo.",
        code: "const notas = [4, 9, 7];\nnotas.map(n => n + 1);          // [5, 10, 8]\nnotas.filter(n => n >= 7);      // [9, 7]\nnotas.reduce((a, n) => a + n, 0); // 20\n[...notas].sort((a, b) => a - b); // [4, 7, 9]",
        exercises: ["filtrar-positivos", "suma-cuadrados", "promedio", "sin-duplicados", "aplanar", "ordenar-longitud", "interseccion", "rotar-array", "mover-ceros", "aplanar-profundo", "rotar-matriz"]
      },
      {
        id: "objetos", title: "Objetos y destructuring",
        lesson: "Un objeto agrupa datos con nombre. Usá punto si conocés la clave y corchetes si está en una variable. El destructuring saca propiedades a variables y acepta valores por defecto. Los objetos se comparten por referencia: { ...obj } copia solo el primer nivel.",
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
        id: "algoritmos", title: "Resolver problemas (algoritmos)",
        lesson: "Primero lográ que funcione, aunque sea lento; después mejoralo. Preguntate cuántas veces mirás cada dato: una pasada es O(n) y dos bucles anidados son O(n²). Un Set o un Map suele evitar el segundo bucle, porque recuerda lo que ya viste.",
        code: "// ¿Hay repetidos? Una sola pasada:\nfunction hayRepetidos(items) {\n  const vistos = new Set();\n  for (const x of items) {\n    if (vistos.has(x)) return true;\n    vistos.add(x);\n  }\n  return false;\n}",
        exercises: ["es-primo", "fibonacci", "mcd", "parentesis", "dos-sumas", "busqueda-binaria", "fusionar", "suma-maxima", "sin-repetir", "permutaciones"]
      },
      {
        id: "errores", title: "Errores y depuración",
        lesson: "throw lanza un error y try/catch lo atrapa. Atrapá solo lo que sepas manejar: un catch vacío esconde problemas. Para depurar, leé primero el mensaje y la línea; después usá console.log para comparar lo que esperabas con lo que hay.",
        code: "function edadValida(edad) {\n  if (edad < 0) throw new Error(\"Edad inválida\");\n  return edad;\n}\n\ntry {\n  edadValida(-1);\n} catch (e) {\n  console.log(e.message); // \"Edad inválida\"\n}",
        exercises: ["dividir", "parsear-json"]
      },
      {
        id: "async", title: "Fetch y promesas (async/await)",
        lesson: "Una promesa es un valor que llega más tarde. Dentro de una función async, await espera ese valor y los fallos se atrapan con try/catch. Para pedir varias cosas a la vez, usá Promise.all. Con fetch, revisá respuesta.ok: un error 404 no lanza nada por sí solo.",
        code: "async function cargar(url) {\n  const respuesta = await fetch(url);\n  if (!respuesta.ok) {\n    throw new Error(\"HTTP \" + respuesta.status);\n  }\n  return respuesta.json();\n}",
        exercises: ["nombre-async", "cargar-todos", "reintentar"]
      },
      {
        id: "dom", title: "DOM y eventos",
        lesson: "El DOM es la página vista desde JavaScript. Buscá elementos con querySelector, cambiá su texto con textContent y reaccioná a la persona con addEventListener. Evitá innerHTML con datos que escribió otra persona: podría ejecutar código ajeno.",
        code: "const boton = document.querySelector(\"#sumar\");\nconst salida = document.querySelector(\"#total\");\nlet total = 0;\n\nboton.addEventListener(\"click\", () => {\n  total++;\n  salida.textContent = total;\n});",
        exercises: []
      },
      {
        id: "modulos", title: "Módulos ES",
        lesson: "Un módulo es un archivo que exporta lo que otros pueden usar y mantiene privado el resto. En el navegador se carga con <script type=\"module\"> y necesita un servidor: no funciona abriendo el archivo directamente.",
        code: "// matematica.js\nexport const PI = 3.14159;\nexport function area(radio) {\n  return PI * radio ** 2;\n}\n\n// main.js\nimport { area } from \"./matematica.js\";\narea(2); // 12.56636",
        exercises: []
      }
    ]
  },
  {
    stage: "Etapa 2 · TypeScript",
    goal: "Agregar tipos para detectar errores antes de ejecutar y trabajar en proyectos grandes.",
    topics: [
      { id: "ts-tipos", title: "Tipos básicos e inferencia" },
      { id: "ts-interfaces", title: "Interfaces y type aliases" },
      { id: "ts-uniones", title: "Uniones y tipos literales" },
      { id: "ts-genericos", title: "Genéricos" },
      { id: "ts-enums", title: "Enums y tuplas" },
      { id: "ts-funciones", title: "Tipar funciones y objetos" },
      { id: "ts-utility", title: "Utility types (Partial, Pick…)" },
      { id: "ts-config", title: "Configuración con tsconfig" }
    ]
  },
  {
    stage: "Etapa 3 · React",
    goal: "Construir interfaces con componentes, estado y datos reales.",
    topics: [
      { id: "re-jsx", title: "Componentes y JSX" },
      { id: "re-props", title: "Props y composición" },
      { id: "re-estado", title: "Estado con useState" },
      { id: "re-efectos", title: "Efectos con useEffect" },
      { id: "re-listas", title: "Listas y formularios" },
      { id: "re-apis", title: "Consumir APIs con fetch" },
      { id: "re-router", title: "React Router" },
      { id: "re-hooks", title: "Hooks personalizados" },
      { id: "re-ts", title: "React + TypeScript" },
      { id: "re-proyecto", title: "Proyecto final y despliegue" }
    ]
  }
];
