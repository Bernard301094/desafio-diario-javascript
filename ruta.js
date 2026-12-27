"use strict";
/* Ruta de aprendizaje. Cada tema tiene una lección corta y los ids de sus
   ejercicios (exercises.js, exercises-ts.js y exercises-react.js). lang indica el
   lenguaje de los ejemplos, para los colores. Los temas sin ejercicios se marcan a mano. */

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
        exercises: ["dividir", "leer-ciudad", "parsear-json", "validar-edad", "con-limpieza", "validar-todos", "error-propio"]
      },
      {
        id: "async", title: "Fetch y promesas (async/await)",
        lesson: "Una promesa es un valor que llega más tarde. Dentro de una función async, await espera ese valor y los fallos se atrapan con try/catch. Para pedir varias cosas a la vez, usá Promise.all. Con fetch, revisá respuesta.ok: un error 404 no lanza nada por sí solo.",
        code: "async function cargar(url) {\n  const respuesta = await fetch(url);\n  if (!respuesta.ok) {\n    throw new Error(\"HTTP \" + respuesta.status);\n  }\n  return respuesta.json();\n}",
        exercises: ["esperar", "nombre-async", "en-orden", "solo-exitosos", "cargar-todos", "reintentar", "tiempo-limite", "en-tandas"]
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
      {
        id: "ts-tipos", title: "Tipos básicos e inferencia", lang: "ts",
        lesson: "TypeScript es JavaScript con tipos. Los tipos se comprueban mientras escribís y desaparecen al ejecutar. En las variables casi nunca hace falta escribirlos, porque se deducen del valor; en los parámetros de una función, sí. Evitá any: apaga la comprobación.",
        code: "let edad = 30;        // deduce number\nedad = \"treinta\";     // error de tipos\n\nfunction doble(n: number): number {\n  return n * 2;\n}\n\nconst notas: number[] = [7, 9];",
        exercises: ["ts-saludar", "ts-mayor"]
      },
      {
        id: "ts-interfaces", title: "Interfaces y type aliases", lang: "ts",
        lesson: "Una interfaz da nombre a la forma de un objeto. type hace algo parecido y además sirve para uniones. Con ? una propiedad es opcional, con readonly no se puede reasignar y con extends una interfaz suma lo de otra.",
        code: "interface Libro {\n  readonly id: number;\n  titulo: string;\n  autor?: string; // opcional\n}\n\ninterface LibroDigital extends Libro {\n  formato: \"pdf\" | \"epub\";\n}\n\ntype Punto = { x: number; y: number };",
        exercises: ["ts-producto", "ts-empleado"]
      },
      {
        id: "ts-uniones", title: "Uniones y tipos literales", lang: "ts",
        lesson: "La barra | significa \"o\". Un valor concreto también puede ser un tipo: así limitás las opciones posibles. Antes de usar un valor de una unión, comprobá qué es con typeof, === o una propiedad que distinga cada caso; TypeScript entiende esas comprobaciones.",
        code: "type Resultado =\n  | { ok: true; datos: string[] }\n  | { ok: false; error: string };\n\nfunction mostrar(r: Resultado): string {\n  if (r.ok) return r.datos.join(\", \");\n  return \"Error: \" + r.error; // acá ok es false\n}",
        exercises: ["ts-id", "ts-semaforo", "ts-figuras"]
      },
      {
        id: "ts-funciones", title: "Tipar funciones y objetos", lang: "ts",
        lesson: "Escribí el tipo de cada parámetro y, si te ayuda, el de retorno. Un parámetro opcional lleva ? y dentro de la función puede ser undefined. El tipo de una función se escribe como una arrow function. void indica que no devuelve nada útil.",
        code: "type Comparador = (a: number, b: number) => number;\n\nconst ascendente: Comparador = (a, b) => a - b;\n\nfunction avisar(texto: string, veces = 1): void {\n  for (let i = 0; i < veces; i++) console.log(texto);\n}",
        exercises: ["ts-url", "ts-filtrar"]
      },
      {
        id: "ts-enums", title: "Enums y tuplas", lang: "ts",
        lesson: "Una tupla es un array con cantidad y tipos fijos: sirve para devolver dos o tres valores. Un enum agrupa constantes con nombre. Para casos simples, una unión de textos suele alcanzar y no agrega código al resultado.",
        code: "const punto: [number, number] = [3, 4];\nconst [x, y] = punto;\n\nenum Rol {\n  Admin = \"ADMIN\",\n  Lector = \"LECTOR\"\n}\nconst rol: Rol = Rol.Admin;",
        exercises: ["ts-min-max", "ts-estado"]
      },
      {
        id: "ts-genericos", title: "Genéricos", lang: "ts",
        lesson: "Un genérico es un tipo que se decide en cada llamada. Sirve para que una función acepte cualquier tipo sin olvidar cuál era. Con extends le ponés una condición, y keyof T da las claves de un objeto.",
        code: "function ultimo<T>(items: T[]): T | undefined {\n  return items[items.length - 1];\n}\nconst n = ultimo([1, 2, 3]); // number | undefined\n\nfunction largo<T extends { length: number }>(x: T): number {\n  return x.length;\n}",
        exercises: ["ts-primero", "ts-obtener"]
      },
      {
        id: "ts-utility", title: "Utility types (Partial, Pick…)", lang: "ts",
        lesson: "Los utility types crean un tipo a partir de otro, así no repetís definiciones. Partial vuelve todo opcional, Pick elige propiedades, Omit las quita y Record describe un diccionario. Si cambia el tipo original, los demás se actualizan solos.",
        code: "interface Tarea {\n  id: number;\n  texto: string;\n  hecha: boolean;\n}\n\ntype TareaNueva = Omit<Tarea, \"id\">;\ntype Cambios = Partial<Tarea>;\ntype Vista = Pick<Tarea, \"id\" | \"texto\">;\ntype PorId = Record<number, Tarea>;",
        exercises: ["ts-contar", "ts-actualizar", "ts-resumen"]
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
    stage: "Etapa 3 · React",
    goal: "Construir interfaces con componentes, estado y datos reales.",
    topics: [
      {
        id: "re-jsx", title: "Componentes y JSX", lang: "jsx",
        lesson: "Un componente es una función que devuelve lo que se ve en pantalla. Se escribe en JSX, que parece HTML pero es JavaScript: entre llaves va cualquier expresión, la clase se escribe className y toda etiqueta se cierra. El nombre del componente empieza con mayúscula.",
        code: "function Producto() {\n  const precio = 1500;\n  return (\n    <article className=\"producto\">\n      <h2>Mate</h2>\n      <p>Precio: ${precio}</p>\n      <img src=\"mate.jpg\" alt=\"Mate de madera\" />\n    </article>\n  );\n}",
        exercises: ["rx-saludo", "rx-perfil-fijo"]
      },
      {
        id: "re-props", title: "Props y composición", lang: "jsx",
        lesson: "Las props son los datos que un componente recibe de quien lo usa. No se modifican. La prop children trae lo que se escribe entre las etiquetas, y con ella se arman componentes que envuelven a otros. Para mostrar algo solo en ciertos casos, usá ? : o &&.",
        code: "function Boton({ children, principal = false }) {\n  return (\n    <button className={principal ? \"principal\" : \"comun\"}>\n      {children}\n    </button>\n  );\n}\n\n<Boton principal>Comprar</Boton>",
        exercises: ["rx-bienvenida", "rx-panel", "rx-stock"]
      },
      {
        id: "re-estado", title: "Estado con useState", lang: "jsx",
        lesson: "El estado es la memoria de un componente. Al cambiarlo con su función, React vuelve a ejecutar el componente y actualiza la pantalla. Guardá solo lo imprescindible: lo que se puede calcular, calculalo. Si el valor nuevo depende del anterior, usá la forma con función.",
        code: "import { useState } from \"react\";\n\nfunction MeGusta() {\n  const [total, setTotal] = useState(0);\n  return (\n    <button onClick={() => setTotal(t => t + 1)}>\n      Me gusta ({total})\n    </button>\n  );\n}",
        exercises: ["rx-contador", "rx-detalle"]
      },
      {
        id: "re-listas", title: "Listas y formularios", lang: "jsx",
        lesson: "Para dibujar una lista, transformá el array con map y dale a cada elemento una key estable. Al cambiar un array o un objeto del estado, creá uno nuevo en lugar de modificarlo. En un campo controlado, el valor vive en el estado: value lo muestra y onChange lo actualiza.",
        code: "function Etiquetas({ etiquetas }) {\n  return (\n    <ul>\n      {etiquetas.map(e => <li key={e.id}>{e.texto}</li>)}\n    </ul>\n  );\n}\n\n// agregar y quitar sin modificar el original\nsetItems([...items, nuevo]);\nsetItems(items.filter(i => i.id !== id));",
        exercises: ["rx-compras", "rx-notas", "rx-buscador", "rx-tareas"]
      },
      {
        id: "re-efectos", title: "Efectos con useEffect", lang: "jsx",
        lesson: "Un efecto conecta el componente con algo de afuera: el título de la página, un temporizador o la red. Se ejecuta después de dibujar y se repite cuando cambian sus dependencias. Si crea algo que queda activo, devolvé una función que lo limpie. No lo uses para calcular datos.",
        code: "useEffect(() => {\n  function alCambiar() {\n    setAncho(window.innerWidth);\n  }\n  window.addEventListener(\"resize\", alCambiar);\n  return () => window.removeEventListener(\"resize\", alCambiar);\n}, []); // [] = una sola vez",
        exercises: ["rx-titulo", "rx-cronometro"]
      },
      {
        id: "re-apis", title: "Consumir APIs con fetch", lang: "jsx",
        lesson: "Toda pantalla que pide datos tiene tres situaciones: cargando, error y datos. Mostrá las tres. Comprobá respuesta.ok, porque fetch no falla con un 404. Si el pedido depende de una prop, descartá las respuestas viejas en la limpieza del efecto.",
        code: "if (error) return <p role=\"alert\">No se pudo cargar</p>;\nif (!datos) return <p>Cargando…</p>;\nreturn <Tabla filas={datos} />;",
        exercises: ["rx-usuarios", "rx-perfil"]
      },
      {
        id: "re-hooks", title: "Hooks personalizados", lang: "jsx",
        lesson: "Un hook propio es una función que empieza con use y llama a otros hooks. Sirve para reutilizar lógica entre componentes. Los hooks se llaman siempre arriba de todo en el componente: nunca dentro de un if, un bucle o un evento, porque React los reconoce por su orden.",
        code: "function useAncho() {\n  const [ancho, setAncho] = useState(window.innerWidth);\n  useEffect(() => {\n    const medir = () => setAncho(window.innerWidth);\n    window.addEventListener(\"resize\", medir);\n    return () => window.removeEventListener(\"resize\", medir);\n  }, []);\n  return ancho;\n}\n\nconst esMovil = useAncho() < 600;",
        exercises: ["rx-use-interruptor", "rx-use-retardo"]
      },
      {
        id: "re-ts", title: "React + TypeScript", lang: "tsx",
        lesson: "Describí las props con una interfaz y TypeScript revisa cada uso del componente. El tipo de children es React.ReactNode. useState deduce el tipo del valor inicial; si empieza en null, indicalo: useState<Usuario | null>(null). Los eventos también tienen tipo, y el editor te lo muestra.",
        code: "interface Props {\n  nombre: string;\n  activo?: boolean;\n  children: React.ReactNode;\n  onElegir: (nombre: string) => void;\n}\n\nfunction Usuario({ nombre, activo = false, children, onElegir }: Props) {\n  return (\n    <button disabled={!activo} onClick={() => onElegir(nombre)}>\n      {children}\n    </button>\n  );\n}",
        exercises: ["rx-ts-aviso", "rx-ts-lista"]
      },
      {
        id: "re-router", title: "React Router", lang: "jsx",
        lesson: "React no trae navegación entre páginas: la librería más usada es React Router. Cada Route une una dirección con un componente. Usá Link en lugar de <a> para no recargar la página, y useParams para leer partes de la dirección. Practicalo en un proyecto propio: necesita direcciones reales.",
        code: "import { BrowserRouter, Link, Route, Routes, useParams } from \"react-router\";\n\nfunction Producto() {\n  const { id } = useParams();\n  return <h1>Producto {id}</h1>;\n}\n\nfunction App() {\n  return (\n    <BrowserRouter>\n      <Link to=\"/productos/7\">Ver producto</Link>\n      <Routes>\n        <Route path=\"/\" element={<h1>Inicio</h1>} />\n        <Route path=\"/productos/:id\" element={<Producto />} />\n      </Routes>\n    </BrowserRouter>\n  );\n}",
        exercises: []
      },
      {
        id: "re-proyecto", title: "Proyecto final y despliegue",
        lesson: "Creá un proyecto con Vite y armá algo que uses de verdad: un registro de gastos, un buscador de recetas o un panel con datos de una API. Que tenga una lista, un formulario, datos de la red con sus tres estados y dos páginas. Después subilo a GitHub y publicalo.",
        code: "# crear el proyecto y abrirlo\nnpm create vite@latest mi-app -- --template react-ts\ncd mi-app\nnpm install\nnpm run dev\n\n# comprobar que compila antes de publicar\nnpm run build\n\n# publicar: importá el repositorio en Vercel o Netlify",
        exercises: []
      }
    ]
  }
];
