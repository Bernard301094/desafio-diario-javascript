"use strict";
/* Ejercicios de Node. Usan los mismos campos que los de exercises.js, pero corren con
   el Node de práctica (nodo.js). Los tests preparan los archivos con
   nodo.archivos({ "ruta": "contenido" }) y los miran con nodo.leer y nodo.lista. A un
   servidor le hablan con nodo.pedir(servidor, método, dirección, cuerpo). */

EXERCISES.push(...[
  {
    id: "node-argumentos", title: "Leer los argumentos", topic: "Terminal", difficulty: "Media",
    fn: "leerArgumentos",
    description: "Escribe leerArgumentos(args), que recibe lo que una persona escribió después del nombre del programa. Devuelve `{ opciones, archivos }`.\n\n- Un argumento como `--puerto=8080` es una opción con su valor, siempre texto.\n- Uno como `--detalle` es una opción que vale `true`.\n- Los demás son archivos, en orden.",
    example: "leerArgumentos([\"--puerto=8080\", \"--detalle\", \"app.js\"])\n// { opciones: { puerto: \"8080\", detalle: true },\n//   archivos: [\"app.js\"] }",
    starter: "// En un programa: leerArgumentos(process.argv.slice(2))\nfunction leerArgumentos(args) {\n  // Tu código aquí\n}\n",
    hints: [
      "Recorre args. startsWith(\"--\") separa las opciones de los archivos.",
      "Quita los dos guiones con slice(2) y busca el primer = con indexOf.",
      "Si no hay =, la opción vale true. Si hay, el nombre es lo de antes y el valor, todo lo de después, aunque tenga otro = dentro."
    ],
    explanation: "Casi todas las herramientas de terminal usan esta forma. Cortar en el primer = y no con split evita romper valores como --filtro=a=b.",
    solution: "function leerArgumentos(args) {\n  const opciones = {};\n  const archivos = [];\n  for (const arg of args) {\n    if (!arg.startsWith(\"--\")) {\n      archivos.push(arg);\n      continue;\n    }\n    const texto = arg.slice(2);\n    const i = texto.indexOf(\"=\");\n    if (i < 0) opciones[texto] = true;\n    else opciones[texto.slice(0, i)] = texto.slice(i + 1);\n  }\n  return { opciones, archivos };\n}",
    tests: [
      { args: [["--puerto=8080", "--detalle", "app.js"]], expected: {"opciones": {"puerto": "8080", "detalle": true}, "archivos": ["app.js"]} },
      { args: [[]], expected: {"opciones": {}, "archivos": []} },
      { args: [["b.txt", "a.txt"]], expected: {"opciones": {}, "archivos": ["b.txt", "a.txt"]} },
      { args: [["--filtro=a=b", "--vacio="]], expected: {"opciones": {"filtro": "a=b", "vacio": ""}, "archivos": []} }
    ]
  },
  {
    id: "node-entorno", title: "Configurar con el entorno", topic: "Terminal", difficulty: "Fácil",
    fn: "leerEntorno", async: true,
    description: "Escribe leerEntorno(env), que recibe un objeto como process.env y devuelve `{ puerto, depurar, clave }`.\n\n- `puerto` sale de `PUERTO`, como número. Si no está, es 3000. Si no es un número, lanza un error con el mensaje \"PUERTO no es un número\".\n- `depurar` es `true` solo si `DEPURAR` vale \"1\".\n- `clave` sale de `CLAVE`. Si falta o está vacía, lanza \"Falta CLAVE\".",
    example: "leerEntorno({ PUERTO: \"8080\", CLAVE: \"abc\" })\n// { puerto: 8080, depurar: false, clave: \"abc\" }",
    starter: "// En un programa: leerEntorno(process.env)\nfunction leerEntorno(env) {\n  // Tu código aquí\n}\n",
    hints: [
      "Todo lo que llega del entorno es texto o undefined.",
      "Number(env.PUERTO ?? 3000) da el número o NaN. Number.isNaN te dice si falló.",
      "env.DEPURAR === \"1\" ya es true o false. Para la clave alcanza con if (!env.CLAVE)."
    ],
    explanation: "Revisar la configuración al arrancar, y fallar con un mensaje claro, es mejor que descubrir un NaN cuando ya hay gente usando el programa.",
    solution: "function leerEntorno(env) {\n  const puerto = Number(env.PUERTO ?? 3000);\n  if (Number.isNaN(puerto)) throw new Error(\"PUERTO no es un número\");\n  if (!env.CLAVE) throw new Error(\"Falta CLAVE\");\n  return { puerto, depurar: env.DEPURAR === \"1\", clave: env.CLAVE };\n}",
    tests: [
      { text: "Lee los tres valores", run: "return leerEntorno({ PUERTO: \"8080\", DEPURAR: \"1\", CLAVE: \"abc\" });", expected: {"puerto": 8080, "depurar": true, "clave": "abc"} },
      { text: "Usa 3000 si no hay puerto", run: "return leerEntorno({ CLAVE: \"abc\" });", expected: {"puerto": 3000, "depurar": false, "clave": "abc"} },
      { text: "DEPURAR con otro valor es false", run: "return leerEntorno({ CLAVE: \"abc\", DEPURAR: \"0\" }).depurar;", expected: false },
      { text: "Avisa si el puerto no es un número", run: "try { return leerEntorno({ PUERTO: \"ocho\", CLAVE: \"abc\" }); } catch (e) { return e.message; }", expected: "PUERTO no es un número" },
      { text: "Avisa si falta la clave", run: "const dijo = [];\nfor (const env of [{}, { CLAVE: \"\" }]) {\n  try { leerEntorno(env); dijo.push(\"nada\"); } catch (e) { dijo.push(e.message); }\n}\nreturn dijo;", expected: ["Falta CLAVE", "Falta CLAVE"] }
    ]
  },
  {
    id: "node-contar-lineas", title: "Contar líneas", topic: "Archivos", difficulty: "Fácil",
    fn: "contarLineas", async: true,
    description: "Escribe contarLineas(ruta), que lee un archivo de texto y devuelve cuántas líneas tienen algo escrito. Las vacías, o con solo espacios, no cuentan.",
    example: "// notas.txt:  uno\n//\n//             dos\nawait contarLineas(\"notas.txt\") // 2",
    starter: "import { readFile } from \"node:fs/promises\";\n\nasync function contarLineas(ruta) {\n  // Tu código aquí\n}\n",
    hints: [
      "Lee con await y \"utf8\": sin eso recibes una promesa o los bytes.",
      "split(\"\\n\") da un array de líneas.",
      "Quédate con las que tienen algo después de trim() y devuelve cuántas son."
    ],
    explanation: "Casi todo archivo termina con un salto de línea, así que split da siempre un elemento vacío al final. Filtrar lo resuelve junto con las otras vacías.",
    solution: "import { readFile } from \"node:fs/promises\";\n\nasync function contarLineas(ruta) {\n  const texto = await readFile(ruta, \"utf8\");\n  return texto.split(\"\\n\").filter(linea => linea.trim()).length;\n}",
    tests: [
      { text: "Dos líneas y una vacía", run: "nodo.archivos({ \"notas.txt\": \"uno\\n\\ndos\\n\" });\nreturn await contarLineas(\"notas.txt\");", expected: 2 },
      { text: "Los espacios no cuentan", run: "nodo.archivos({ \"a.txt\": \"  \\nx\\n\\t\\n y \\nz\" });\nreturn await contarLineas(\"a.txt\");", expected: 3 },
      { text: "Un archivo vacío", run: "nodo.archivos({ \"vacio.txt\": \"\" });\nreturn await contarLineas(\"vacio.txt\");", expected: 0 },
      { text: "Si no existe, deja pasar el error", run: "nodo.archivos();\ntry { return await contarLineas(\"nada.txt\"); } catch (e) { return e.code; }", expected: "ENOENT" }
    ]
  },
  {
    id: "node-registro", title: "Un registro que crece", topic: "Archivos", difficulty: "Media",
    fn: "registrar", async: true,
    description: "Escribe registrar(ruta, dato), que agrega dato al final del archivo, en JSON y en su propia línea, sin tocar lo anterior. Devuelve cuántos registros tiene ahora el archivo. Si no existe, lo crea.",
    example: "await registrar(\"diario.txt\", { km: 3 }) // 1\nawait registrar(\"diario.txt\", { km: 5 }) // 2\n// diario.txt:  {\"km\":3}\n//              {\"km\":5}",
    starter: "import { appendFile, readFile } from \"node:fs/promises\";\n\nasync function registrar(ruta, dato) {\n  // Tu código aquí\n}\n",
    hints: [
      "appendFile agrega al final y crea el archivo si hace falta.",
      "Escribe JSON.stringify(dato) + \"\\n\": el salto va al final de cada registro.",
      "Para contar, lee el archivo y cuenta los saltos de línea o las líneas con algo."
    ],
    explanation: "Agregar no lee ni reescribe lo anterior, así que es rápido aunque el archivo sea enorme, y un corte de luz arruina, como mucho, la última línea.",
    solution: "import { appendFile, readFile } from \"node:fs/promises\";\n\nasync function registrar(ruta, dato) {\n  await appendFile(ruta, JSON.stringify(dato) + \"\\n\");\n  const texto = await readFile(ruta, \"utf8\");\n  return texto.trim().split(\"\\n\").length;\n}",
    tests: [
      { text: "Crea el archivo", run: "nodo.archivos();\nconst n = await registrar(\"diario.txt\", { km: 3 });\nreturn [n, nodo.leer(\"diario.txt\")];", expected: [1, "{\"km\":3}\n"] },
      { text: "Agrega sin borrar", run: "nodo.archivos();\nawait registrar(\"d.txt\", { km: 3 });\nconst n = await registrar(\"d.txt\", \"hola\");\nreturn [n, nodo.leer(\"d.txt\")];", expected: [2, "{\"km\":3}\n\"hola\"\n"] },
      { text: "Respeta lo que ya había", run: "nodo.archivos({ \"d.txt\": \"1\\n2\\n\" });\nconst n = await registrar(\"d.txt\", 3);\nreturn [n, nodo.leer(\"d.txt\")];", expected: [3, "1\n2\n3\n"] }
    ]
  },
  {
    id: "node-leer-o-crear", title: "Leer o crear", topic: "Archivos", difficulty: "Media",
    fn: "leerOCrear", async: true,
    description: "Escribe leerOCrear(ruta, porDefecto), que devuelve el contenido de un archivo JSON. Si el archivo no existe, lo crea con porDefecto, con sangría de 2 espacios, y devuelve porDefecto. Cualquier otro problema, como un JSON dañado, tiene que seguir siendo un error, y el archivo no se toca.",
    example: "await leerOCrear(\"ajustes.json\", { tema: \"claro\" })\n// La primera vez crea el archivo.\n// Después devuelve lo que diga el archivo.",
    starter: "import { readFile, writeFile } from \"node:fs/promises\";\n\nasync function leerOCrear(ruta, porDefecto) {\n  // Tu código aquí\n}\n",
    hints: [
      "El error de un archivo que no existe tiene code igual a \"ENOENT\".",
      "En el catch: si el code es otro, throw error. El JSON dañado da un SyntaxError, que no tiene code.",
      "Con ENOENT: await writeFile(ruta, JSON.stringify(porDefecto, null, 2)) y devuelve porDefecto."
    ],
    explanation: "Un catch que atrapa todo habría reemplazado el archivo dañado por el de base, y con él, los datos que quizá se podían rescatar.",
    solution: "import { readFile, writeFile } from \"node:fs/promises\";\n\nasync function leerOCrear(ruta, porDefecto) {\n  try {\n    return JSON.parse(await readFile(ruta, \"utf8\"));\n  } catch (error) {\n    if (error.code !== \"ENOENT\") throw error;\n    await writeFile(ruta, JSON.stringify(porDefecto, null, 2));\n    return porDefecto;\n  }\n}",
    tests: [
      { text: "Lee el que ya existe", run: "nodo.archivos({ \"a.json\": '{\"tema\":\"oscuro\"}' });\nreturn await leerOCrear(\"a.json\", { tema: \"claro\" });", expected: {"tema": "oscuro"} },
      { text: "Si no existe, devuelve el de base y lo guarda", run: "nodo.archivos();\nconst dio = await leerOCrear(\"a.json\", { tema: \"claro\" });\nreturn [dio, nodo.leer(\"a.json\")];", expected: [{"tema": "claro"}, "{\n  \"tema\": \"claro\"\n}"] },
      { text: "Un JSON dañado es un error, y el archivo queda igual", run: "nodo.archivos({ \"a.json\": \"{roto\" });\nlet error = \"ninguno\";\ntry { await leerOCrear(\"a.json\", {}); } catch (e) { error = e.name; }\nreturn [error, nodo.leer(\"a.json\")];", expected: ["SyntaxError", "{roto"] },
      { text: "Una carpeta en lugar de un archivo también es un error", run: "nodo.archivos({ \"a.json/x.txt\": \"\" });\ntry { return await leerOCrear(\"a.json\", {}); } catch (e) { return e.code; }", expected: "EISDIR" }
    ]
  },
  {
    id: "node-por-extension", title: "Solo los de un tipo", topic: "Carpetas", difficulty: "Fácil",
    fn: "listarPorExtension", async: true,
    description: "Escribe listarPorExtension(carpeta, extension), que devuelve los nombres de los archivos con esa extensión, en orden alfabético. extension incluye el punto, como \".jpg\". Vale tanto \"foto.jpg\" como \"FOTO.JPG\". Una carpeta no cuenta, aunque su nombre termine así.",
    example: "await listarPorExtension(\"fotos\", \".jpg\")\n// [\"a.jpg\", \"b.JPG\"]",
    starter: "import { readdir } from \"node:fs/promises\";\nimport { extname } from \"node:path\";\n\nasync function listarPorExtension(carpeta, extension) {\n  // Tu código aquí\n}\n",
    hints: [
      "readdir(carpeta, { withFileTypes: true }) da elementos con name e isFile().",
      "extname(nombre).toLowerCase() es la extensión con su punto, en minúsculas.",
      "Filtra, después map para quedarte con los nombres y al final sort()."
    ],
    explanation: "extname mira el último punto, así que \"copia.jpg.txt\" es un .txt. Buscar el texto \".jpg\" dentro del nombre lo habría contado mal.",
    solution: "import { readdir } from \"node:fs/promises\";\nimport { extname } from \"node:path\";\n\nasync function listarPorExtension(carpeta, extension) {\n  const todo = await readdir(carpeta, { withFileTypes: true });\n  return todo\n    .filter(e => e.isFile() && extname(e.name).toLowerCase() === extension)\n    .map(e => e.name)\n    .sort();\n}",
    tests: [
      { text: "Filtra por extensión", run: "nodo.archivos({ \"fotos/b.jpg\": \"\", \"fotos/a.jpg\": \"\", \"fotos/leeme.txt\": \"\" });\nreturn await listarPorExtension(\"fotos\", \".jpg\");", expected: ["a.jpg", "b.jpg"] },
      { text: "Mayúsculas y nombres engañosos", run: "nodo.archivos({ \"f/uno.JPG\": \"\", \"f/dos.jpg.txt\": \"\", \"f/jpg\": \"\", \"f/tres.jpg\": \"\" });\nreturn await listarPorExtension(\"f\", \".jpg\");", expected: ["tres.jpg", "uno.JPG"] },
      { text: "Una carpeta no cuenta", run: "nodo.archivos({ \"f/viejas.jpg/x.txt\": \"\", \"f/a.jpg\": \"\" });\nreturn await listarPorExtension(\"f\", \".jpg\");", expected: ["a.jpg"] },
      { text: "Sin coincidencias", run: "nodo.archivos({ \"f/a.txt\": \"\" });\nreturn await listarPorExtension(\"f\", \".png\");", expected: [] }
    ]
  },
  {
    id: "node-ordenar", title: "Ordenar las descargas", topic: "Carpetas", difficulty: "Media",
    fn: "ordenar", async: true,
    description: "Escribe ordenar(carpeta), que mueve cada archivo de la carpeta a una subcarpeta con el nombre de su extensión, sin punto y en minúsculas: \"a.PDF\" va a \"pdf/a.PDF\". Los que no tienen extensión van a \"otros\". Las subcarpetas que ya había no se mueven. Devuelve cuántos archivos movió.",
    example: "// descargas:  a.pdf  b.jpg  LICENSE\nawait ordenar(\"descargas\") // 3\n// descargas:  pdf/a.pdf  jpg/b.jpg  otros/LICENSE",
    starter: "import { mkdir, readdir, rename } from \"node:fs/promises\";\nimport { extname, join } from \"node:path\";\n\nasync function ordenar(carpeta) {\n  // Tu código aquí\n}\n",
    hints: [
      "Lista con { withFileTypes: true } y sáltate lo que no sea un archivo.",
      "El destino es extname(nombre).slice(1).toLowerCase() || \"otros\".",
      "Antes de mover, mkdir(join(carpeta, destino), { recursive: true }). Mover es rename, con la ruta completa a los dos lados."
    ],
    explanation: "Mover es cambiar de nombre: rename con otra carpeta en la ruta. mkdir con recursive no se queja si la carpeta ya existe, y te ahorra preguntar.",
    solution: "import { mkdir, readdir, rename } from \"node:fs/promises\";\nimport { extname, join } from \"node:path\";\n\nasync function ordenar(carpeta) {\n  let movidos = 0;\n  for (const e of await readdir(carpeta, { withFileTypes: true })) {\n    if (!e.isFile()) continue;\n    const destino = extname(e.name).slice(1).toLowerCase() || \"otros\";\n    await mkdir(join(carpeta, destino), { recursive: true });\n    await rename(join(carpeta, e.name), join(carpeta, destino, e.name));\n    movidos++;\n  }\n  return movidos;\n}",
    tests: [
      { text: "Cada archivo a su carpeta", run: "nodo.archivos({ \"d/a.pdf\": \"\", \"d/b.jpg\": \"\", \"d/LICENSE\": \"\" });\nconst n = await ordenar(\"d\");\nreturn [n, nodo.lista()];", expected: [3, ["d/jpg/b.jpg", "d/otros/LICENSE", "d/pdf/a.pdf"]] },
      { text: "Mayúsculas, y varios del mismo tipo", run: "nodo.archivos({ \"d/a.PDF\": \"\", \"d/b.pdf\": \"\" });\nawait ordenar(\"d\");\nreturn nodo.lista();", expected: ["d/pdf/a.PDF", "d/pdf/b.pdf"] },
      { text: "No toca las subcarpetas", run: "nodo.archivos({ \"d/pdf/viejo.pdf\": \"x\", \"d/mis.cosas/nota.txt\": \"\", \"d/nuevo.pdf\": \"\" });\nconst n = await ordenar(\"d\");\nreturn [n, nodo.lista()];", expected: [1, ["d/mis.cosas/nota.txt", "d/pdf/nuevo.pdf", "d/pdf/viejo.pdf"]] },
      { text: "Conserva el contenido", run: "nodo.archivos({ \"d/a.txt\": \"hola\" });\nawait ordenar(\"d\");\nreturn nodo.leer(\"d/txt/a.txt\");", expected: "hola" }
    ]
  },
  {
    id: "node-buscar", title: "Buscar en todo el proyecto", topic: "Carpetas", difficulty: "Difícil",
    fn: "buscar", async: true,
    description: "Escribe buscar(carpeta, texto), que devuelve las rutas de los archivos que contienen ese texto, en cualquier nivel. Las rutas son relativas a carpeta y van en orden alfabético. No entres en ninguna carpeta llamada node_modules.",
    example: "await buscar(\"mi-app\", \"TODO\")\n// [\"leeme.md\", \"src/app.js\"]",
    starter: "import { readdir, readFile } from \"node:fs/promises\";\nimport { join } from \"node:path\";\n\nasync function buscar(carpeta, texto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Haz una función interna que reciba una ruta relativa, liste join(carpeta, relativa) y se llame a sí misma con cada subcarpeta.",
      "Empieza con \"\": join(carpeta, \"\") es la propia carpeta, y join(\"\", \"src\") es \"src\".",
      "Con un archivo: lee join(carpeta, ruta) y, si includes(texto), guarda la ruta relativa. Ordena al final."
    ],
    explanation: "Una carpeta puede tener otras dentro, así que la función se llama a sí misma con cada una. Le pasa la ruta que lleva hasta ahí: si no, al encontrar el archivo solo sabrías su nombre y no dónde está.",
    solution: "import { readdir, readFile } from \"node:fs/promises\";\nimport { join } from \"node:path\";\n\nasync function buscar(carpeta, texto) {\n  const encontrados = [];\n  async function recorrer(relativa) {\n    const todo = await readdir(join(carpeta, relativa), { withFileTypes: true });\n    for (const e of todo) {\n      const ruta = join(relativa, e.name);\n      if (e.isDirectory()) {\n        if (e.name !== \"node_modules\") await recorrer(ruta);\n      } else if ((await readFile(join(carpeta, ruta), \"utf8\")).includes(texto)) {\n        encontrados.push(ruta);\n      }\n    }\n  }\n  await recorrer(\"\");\n  return encontrados.sort();\n}",
    tests: [
      { text: "En varios niveles", run: "nodo.archivos({ \"app/leeme.md\": \"TODO: escribir\", \"app/src/app.js\": \"// TODO\", \"app/src/otro.js\": \"listo\", \"app/src/ui/a/b.js\": \"x TODO x\" });\nreturn await buscar(\"app\", \"TODO\");", expected: ["leeme.md", "src/app.js", "src/ui/a/b.js"] },
      { text: "Se salta node_modules, esté donde esté", run: "nodo.archivos({ \"app/node_modules/x/i.js\": \"TODO\", \"app/web/node_modules/y.js\": \"TODO\", \"app/a.js\": \"TODO\" });\nreturn await buscar(\"app\", \"TODO\");", expected: ["a.js"] },
      { text: "Un archivo llamado node_modules sí cuenta", run: "nodo.archivos({ \"app/doc/node_modules\": \"TODO\" });\nreturn await buscar(\"app\", \"TODO\");", expected: ["doc/node_modules"] },
      { text: "Sin resultados", run: "nodo.archivos({ \"app/a.js\": \"hola\", \"app/vacia\": null });\nreturn await buscar(\"app\", \"TODO\");", expected: [] }
    ]
  },
  {
    id: "node-hola", title: "Tu primer servidor", topic: "Servidor", difficulty: "Fácil",
    fn: "crearServidor", async: true,
    description: "Escribe crearServidor(), que devuelve un servidor de createServer, sin llamar a listen.\n\n- A un pedido de \"/\" responde 200 con el texto \"Hola\".\n- A cualquier otra dirección, 404 con el texto \"No encontrado\".\n- Las dos respuestas llevan content-type \"text/plain; charset=utf-8\".",
    example: "const servidor = crearServidor();\n// GET /      → 200 Hola\n// GET /otra  → 404 No encontrado",
    starter: "import { createServer } from \"node:http\";\n\nfunction crearServidor() {\n  // Tu código aquí\n}\n",
    hints: [
      "createServer recibe una función (req, res) y devuelve el servidor: eso es lo que tienes que devolver.",
      "req.url es \"/\" en la página principal.",
      "res.setHeader(\"content-type\", \"text/plain; charset=utf-8\") va antes de res.end(...). El código se cambia con res.statusCode = 404."
    ],
    explanation: "Todo servidor web es esto, repetido: mirar qué piden, elegir un código, unas cabeceras y un cuerpo. Los frameworks como Express solo lo hacen más cómodo.",
    solution: "import { createServer } from \"node:http\";\n\nfunction crearServidor() {\n  return createServer((req, res) => {\n    const existe = req.url === \"/\";\n    res.statusCode = existe ? 200 : 404;\n    res.setHeader(\"content-type\", \"text/plain; charset=utf-8\");\n    res.end(existe ? \"Hola\" : \"No encontrado\");\n  });\n}",
    tests: [
      { text: "La página principal", run: "return await nodo.pedir(crearServidor(), \"GET\", \"/\");", expected: {"estado": 200, "tipo": "text/plain; charset=utf-8", "cuerpo": "Hola"} },
      { text: "Otra dirección", run: "return await nodo.pedir(crearServidor(), \"GET\", \"/otra\");", expected: {"estado": 404, "tipo": "text/plain; charset=utf-8", "cuerpo": "No encontrado"} },
      { text: "Atiende varios pedidos", run: "const s = crearServidor();\nconst a = await nodo.pedir(s, \"GET\", \"/x\");\nconst b = await nodo.pedir(s, \"GET\", \"/\");\nreturn [a.estado, b.estado];", expected: [404, 200] }
    ]
  },
  {
    id: "node-rutas", title: "Rutas, acciones y parámetros", topic: "Servidor", difficulty: "Media",
    fn: "crearServidor", async: true,
    description: "Escribe crearServidor(), que atiende dos direcciones con GET. El texto de los errores es libre.\n\n- `/saludo` responde \"Hola, mundo\", o \"Hola, Ana\" si piden `/saludo?nombre=Ana`.\n- `/suma?a=2&b=3` responde \"5\". Si `a` o `b` faltan o no son números, 400.\n- Otra acción que no sea GET en esas dos, 405.\n- Cualquier otra dirección, 404.",
    example: "GET  /saludo?nombre=Ana → 200 Hola, Ana\nGET  /suma?a=2&b=3      → 200 5\nPOST /suma              → 405\nGET  /nada              → 404",
    starter: "import { createServer } from \"node:http\";\n\nfunction crearServidor() {\n  // Tu código aquí\n}\n",
    hints: [
      "new URL(req.url, \"http://localhost\") te da pathname y searchParams.",
      "searchParams.get da un texto o null. Number(null) es 0: comprueba que esté antes de convertir. Number(\"\") también es 0.",
      "Primero la dirección y después la acción: si la dirección no existe, es 404 aunque sea un POST."
    ],
    explanation: "Un objeto con una función por dirección deja el orden claro: ¿existe?, ¿se permite?, y solo entonces atender. Agregar una ruta es agregar una línea.",
    solution: "import { createServer } from \"node:http\";\n\nconst numero = texto =>\n  texto && !Number.isNaN(Number(texto)) ? Number(texto) : null;\n\nconst RUTAS = {\n  \"/saludo\": datos => [200, \"Hola, \" + (datos.get(\"nombre\") || \"mundo\")],\n  \"/suma\": datos => {\n    const a = numero(datos.get(\"a\"));\n    const b = numero(datos.get(\"b\"));\n    if (a === null || b === null) return [400, \"a y b tienen que ser números\"];\n    return [200, String(a + b)];\n  }\n};\n\nfunction crearServidor() {\n  return createServer((req, res) => {\n    const url = new URL(req.url, \"http://localhost\");\n    const atender = Object.hasOwn(RUTAS, url.pathname) && RUTAS[url.pathname];\n    let respuesta;\n    if (!atender) respuesta = [404, \"No encontrado\"];\n    else if (req.method !== \"GET\") respuesta = [405, \"Solo GET\"];\n    else respuesta = atender(url.searchParams);\n    const [estado, texto] = respuesta;\n    res.writeHead(estado, { \"content-type\": \"text/plain; charset=utf-8\" });\n    res.end(texto);\n  });\n}",
    tests: [
      { text: "Saluda, con y sin nombre", run: "const s = crearServidor();\nreturn [(await nodo.pedir(s, \"GET\", \"/saludo\")).cuerpo, (await nodo.pedir(s, \"GET\", \"/saludo?nombre=Ana\")).cuerpo];", expected: ["Hola, mundo", "Hola, Ana"] },
      { text: "Entiende un nombre con espacios y tildes", run: "return (await nodo.pedir(crearServidor(), \"GET\", \"/saludo?nombre=\" + encodeURIComponent(\"Ana María\"))).cuerpo;", expected: "Hola, Ana María" },
      { text: "Suma", run: "const { estado, cuerpo } = await nodo.pedir(crearServidor(), \"GET\", \"/suma?a=2&b=3\");\nreturn [estado, cuerpo];", expected: [200, "5"] },
      { text: "Suma con cero y negativos", run: "return (await nodo.pedir(crearServidor(), \"GET\", \"/suma?a=0&b=-4\")).cuerpo;", expected: "-4" },
      { text: "400 si faltan números o no lo son", run: "const s = crearServidor(), dio = [];\nfor (const x of [\"/suma\", \"/suma?a=2\", \"/suma?a=2&b=x\", \"/suma?a=&b=1\"]) dio.push((await nodo.pedir(s, \"GET\", x)).estado);\nreturn dio;", expected: [400, 400, 400, 400] },
      { text: "405 con otra acción, 404 con otra dirección", run: "const s = crearServidor(), dio = [];\nfor (const [m, x] of [[\"POST\", \"/suma\"], [\"DELETE\", \"/saludo\"], [\"GET\", \"/nada\"], [\"POST\", \"/nada\"]]) dio.push((await nodo.pedir(s, m, x)).estado);\nreturn dio;", expected: [405, 405, 404, 404] }
    ]
  },
  {
    id: "node-api", title: "Una API de notas", topic: "Servidor", difficulty: "Difícil",
    fn: "crearApi", async: true,
    description: "Escribe crearApi(), que devuelve un servidor con las notas en memoria.\n\n- `GET /notas` responde el array.\n- `POST /notas` recibe `{ \"texto\": \"...\" }`, guarda la nota con un id (1, 2, 3...) y responde 201 con `{ id, texto }`.\n- Si el cuerpo no es JSON, o no trae un texto con algo escrito, 400.\n- `DELETE /notas/1` borra esa nota y responde 204 sin cuerpo, o 404 si no está. Un id borrado no se vuelve a usar.\n- Todo lo demás, 404.\n- Las respuestas con cuerpo son JSON, con content-type \"application/json\". Los errores tienen la forma `{ \"error\": \"...\" }`.",
    example: "POST /notas  {\"texto\":\"Pan\"}\n  → 201 {\"id\":1,\"texto\":\"Pan\"}\nGET /notas\n  → 200 [{\"id\":1,\"texto\":\"Pan\"}]\nDELETE /notas/1\n  → 204",
    starter: "import { createServer } from \"node:http\";\n\nfunction crearApi() {\n  // Tu código aquí\n}\n",
    hints: [
      "Junta el cuerpo con for await (const trozo of req) texto += trozo. La función del servidor tiene que ser async.",
      "Una función responder(estado, dato) que ponga el código, la cabecera y el JSON evita repetirlo siete veces.",
      "El JSON puede ser null o un número: con datos?.texto no falla. Para el DELETE, /^\\/notas\\/(\\d+)$/ separa el id."
    ],
    explanation: "Es una API completa: crear, leer y borrar. Lo que cambia en una de verdad es dónde se guardan las notas. Que el contador vaya aparte de la lista evita repetir ids.",
    solution: "import { createServer } from \"node:http\";\n\nasync function leerJson(req) {\n  let texto = \"\";\n  for await (const trozo of req) texto += trozo;\n  try {\n    return JSON.parse(texto);\n  } catch {\n    return null;\n  }\n}\n\nfunction crearApi() {\n  let notas = [];\n  let siguiente = 1;\n\n  return createServer(async (req, res) => {\n    const responder = (estado, dato) => {\n      res.writeHead(estado, { \"content-type\": \"application/json\" });\n      res.end(JSON.stringify(dato));\n    };\n    const [, id] = /^\\/notas\\/(\\d+)$/.exec(req.url) ?? [];\n\n    if (req.url === \"/notas\" && req.method === \"GET\") {\n      responder(200, notas);\n    } else if (req.url === \"/notas\" && req.method === \"POST\") {\n      const datos = await leerJson(req);\n      const texto = datos?.texto;\n      if (typeof texto !== \"string\" || !texto.trim()) {\n        responder(400, { error: \"Falta el texto de la nota\" });\n        return;\n      }\n      const nota = { id: siguiente++, texto };\n      notas.push(nota);\n      responder(201, nota);\n    } else if (id && req.method === \"DELETE\" && notas.some(n => n.id === Number(id))) {\n      notas = notas.filter(n => n.id !== Number(id));\n      res.writeHead(204);\n      res.end();\n    } else {\n      responder(404, { error: \"No encontrado\" });\n    }\n  });\n}",
    tests: [
      { text: "Empieza vacía", run: "return await nodo.pedir(crearApi(), \"GET\", \"/notas\");", expected: {"estado": 200, "tipo": "application/json", "cuerpo": "[]"} },
      { text: "Crea notas y las lista", run: "const api = crearApi();\nconst a = await nodo.pedir(api, \"POST\", \"/notas\", '{\"texto\":\"Comprar pan\"}');\nawait nodo.pedir(api, \"POST\", \"/notas\", '{\"texto\":\"Leer\"}');\nconst lista = await nodo.pedir(api, \"GET\", \"/notas\");\nreturn [a.estado, JSON.parse(a.cuerpo), JSON.parse(lista.cuerpo)];", expected: [201, {"id": 1, "texto": "Comprar pan"}, [{"id": 1, "texto": "Comprar pan"}, {"id": 2, "texto": "Leer"}]] },
      { text: "400 si el cuerpo no sirve", run: "const api = crearApi(), dio = [];\nfor (const cuerpo of [\"{roto\", \"null\", \"{}\", '{\"texto\":\"  \"}', '{\"texto\":5}', \"\"]) dio.push((await nodo.pedir(api, \"POST\", \"/notas\", cuerpo)).estado);\ndio.push((await nodo.pedir(api, \"GET\", \"/notas\")).cuerpo);\nreturn dio;", expected: [400, 400, 400, 400, 400, 400, "[]"] },
      { text: "Los errores son JSON", run: "const r = await nodo.pedir(crearApi(), \"POST\", \"/notas\", \"{roto\");\nreturn [r.tipo, typeof JSON.parse(r.cuerpo).error];", expected: ["application/json", "string"] },
      { text: "Borra una, y no repite su id", run: "const api = crearApi();\nfor (const t of [\"a\", \"b\"]) await nodo.pedir(api, \"POST\", \"/notas\", JSON.stringify({ texto: t }));\nconst r = await nodo.pedir(api, \"DELETE\", \"/notas/2\");\nconst nueva = await nodo.pedir(api, \"POST\", \"/notas\", '{\"texto\":\"c\"}');\nconst lista = JSON.parse((await nodo.pedir(api, \"GET\", \"/notas\")).cuerpo);\nreturn [r.estado, r.cuerpo, JSON.parse(nueva.cuerpo).id, lista.map(n => n.texto)];", expected: [204, "", 3, ["a", "c"]] },
      { text: "404 en lo demás", run: "const api = crearApi(), dio = [];\nfor (const [m, x] of [[\"DELETE\", \"/notas/9\"], [\"GET\", \"/\"], [\"PUT\", \"/notas\"], [\"DELETE\", \"/notas/x\"]]) dio.push((await nodo.pedir(api, m, x)).estado);\nreturn dio;", expected: [404, 404, 404, 404] },
      { text: "Cada API tiene sus notas", run: "const una = crearApi(), otra = crearApi();\nawait nodo.pedir(una, \"POST\", \"/notas\", '{\"texto\":\"a\"}');\nreturn (await nodo.pedir(otra, \"GET\", \"/notas\")).cuerpo;", expected: "[]" }
    ]
  },
  {
    id: "node-archivos-web", title: "Servir una carpeta", topic: "Servidor", difficulty: "Difícil",
    fn: "crearServidor", async: true,
    description: "Escribe crearServidor(carpeta), que responde los archivos de esa carpeta.\n\n- \"/\" responde `index.html`.\n- El content-type sale de la extensión: `.html` es \"text/html; charset=utf-8\", `.css` \"text/css\", `.js` \"text/javascript\" y cualquier otra, \"application/octet-stream\".\n- Si el archivo no existe, o es una carpeta, 404.\n- Nadie puede leer nada fuera de la carpeta. A un pedido como `/..%2Fclaves.txt`, que decodificado es `/../claves.txt`, responde 403.",
    example: "crearServidor(\"publico\")\n// GET /            → publico/index.html\n// GET /css/a.css   → publico/css/a.css\n// GET /..%2Fa.txt  → 403",
    starter: "import { createServer } from \"node:http\";\nimport { readFile } from \"node:fs/promises\";\nimport { extname, join, resolve, sep } from \"node:path\";\n\nfunction crearServidor(carpeta) {\n  // Tu código aquí\n}\n",
    hints: [
      "decodeURIComponent convierte %2F en una barra. Después, join y resolve dan la ruta completa, ya sin los dos puntos.",
      "Compara rutas completas: la pedida tiene que empezar con resolve(carpeta) + sep. Sin el separador, \"publico-viejo\" pasaría por \"publico\".",
      "Lee dentro de un try. Si falla con ENOENT o EISDIR, es 404."
    ],
    explanation: "Se llama path traversal, y es una de las fallas más viejas de la web. No se arregla buscando \"..\" en el texto: se resuelve la ruta y se comprueba dónde quedó.",
    solution: "import { createServer } from \"node:http\";\nimport { readFile } from \"node:fs/promises\";\nimport { extname, join, resolve, sep } from \"node:path\";\n\nconst TIPOS = {\n  \".html\": \"text/html; charset=utf-8\",\n  \".css\": \"text/css\",\n  \".js\": \"text/javascript\"\n};\n\nfunction crearServidor(carpeta) {\n  const raiz = resolve(carpeta);\n  return createServer(async (req, res) => {\n    const pedida = decodeURIComponent(req.url.split(\"?\")[0]);\n    const ruta = resolve(join(raiz, pedida === \"/\" ? \"index.html\" : pedida));\n    if (!ruta.startsWith(raiz + sep)) {\n      res.writeHead(403);\n      res.end(\"Prohibido\");\n      return;\n    }\n    try {\n      const datos = await readFile(ruta);\n      const tipo = TIPOS[extname(ruta)] ?? \"application/octet-stream\";\n      res.writeHead(200, { \"content-type\": tipo });\n      res.end(datos);\n    } catch (error) {\n      const falta = error.code === \"ENOENT\" || error.code === \"EISDIR\";\n      res.writeHead(falta ? 404 : 500);\n      res.end(falta ? \"No encontrado\" : \"Error del servidor\");\n    }\n  });\n}",
    tests: [
      { text: "La página principal", run: "nodo.archivos({ \"publico/index.html\": \"<h1>Hola</h1>\" });\nreturn await nodo.pedir(crearServidor(\"publico\"), \"GET\", \"/\");", expected: {"estado": 200, "tipo": "text/html; charset=utf-8", "cuerpo": "<h1>Hola</h1>"} },
      { text: "Los tipos según la extensión", run: "nodo.archivos({ \"p/css/a.css\": \"a{}\", \"p/b.js\": \"1\", \"p/c.dat\": \"x\" });\nconst s = crearServidor(\"p\"), dio = [];\nfor (const x of [\"/css/a.css\", \"/b.js\", \"/c.dat\"]) dio.push((await nodo.pedir(s, \"GET\", x)).tipo);\nreturn dio;", expected: ["text/css", "text/javascript", "application/octet-stream"] },
      { text: "404 si no está o es una carpeta", run: "nodo.archivos({ \"p/css/a.css\": \"\" });\nconst s = crearServidor(\"p\"), dio = [];\nfor (const x of [\"/nada.html\", \"/css\", \"/\"]) dio.push((await nodo.pedir(s, \"GET\", x)).estado);\nreturn dio;", expected: [404, 404, 404] },
      { text: "No deja salir de la carpeta", run: "nodo.archivos({ \"p/index.html\": \"\", \"claves.txt\": \"secreto\", \"p-viejo/a.txt\": \"secreto\" });\nconst s = crearServidor(\"p\"), dio = [];\nfor (const x of [\"/..%2Fclaves.txt\", \"/css/..%2F..%2Fclaves.txt\", \"/..%2Fp-viejo%2Fa.txt\"]) {\n  const r = await nodo.pedir(s, \"GET\", x);\n  dio.push([r.estado, r.cuerpo.includes(\"secreto\")]);\n}\nreturn dio;", expected: [[403, false], [403, false], [403, false]] },
      { text: "Los puntos que no salen están bien", run: "nodo.archivos({ \"p/a..b.js\": \"ok\", \"p/css/x.css\": \"x\" });\nconst s = crearServidor(\"p\");\nreturn [(await nodo.pedir(s, \"GET\", \"/a..b.js\")).cuerpo, (await nodo.pedir(s, \"GET\", \"/css/..%2Fa..b.js\")).cuerpo];", expected: ["ok", "ok"] },
      { text: "Entiende nombres con espacios y parámetros", run: "nodo.archivos({ \"p/mi foto.js\": \"ok\" });\nreturn (await nodo.pedir(crearServidor(\"p\"), \"GET\", \"/mi%20foto.js?v=2\")).cuerpo;", expected: "ok" }
    ]
  },
  {
    id: "node-version", title: "¿Sirve esta versión?", topic: "npm", difficulty: "Media",
    fn: "cumple",
    description: "Escribe cumple(version, rango), que dice si una versión sirve para lo que pide package.json. No hace falta el caso especial de las versiones que empiezan con 0.\n\n- `^1.2.3` acepta 1.2.3 o mayor, sin llegar a 2.0.0.\n- `~1.2.3` acepta 1.2.3 o mayor, sin llegar a 1.3.0.\n- `1.2.3`, sin símbolo, solo esa.",
    example: "cumple(\"1.10.0\", \"^1.2.3\") // true\ncumple(\"1.3.0\", \"~1.2.3\")  // false",
    starter: "function cumple(version, rango) {\n  // Tu código aquí\n}\n",
    hints: [
      "Separa los tres números y conviértelos: como texto, \"10\" es menor que \"2\".",
      "Una versión es mayor o igual si, en el primer número en que difieren, el suyo es más grande.",
      "Con ^ tiene que coincidir el primer número; con ~, los dos primeros. En los dos casos, además, ser mayor o igual."
    ],
    explanation: "npm hace esta cuenta con cada paquete al instalar. Comparar número por número, y no el texto, es lo que pone a la 1.10 después de la 1.9.",
    solution: "function cumple(version, rango) {\n  const [, simbolo, desde] = /^([~^]?)(.+)$/.exec(rango);\n  const a = version.split(\".\").map(Number);\n  const b = desde.split(\".\").map(Number);\n  const i = a.findIndex((n, k) => n !== b[k]);\n  if (i === -1) return true;\n  const iguales = { \"^\": 1, \"~\": 2, \"\": 3 }[simbolo];\n  return i >= iguales && a[i] > b[i];\n}",
    tests: [
      { args: ["1.10.0", "^1.2.3"], expected: true },
      { args: ["1.3.0", "~1.2.3"], expected: false },
      { args: ["1.2.10", "~1.2.3"], expected: true },
      { args: ["2.0.0", "^1.2.3"], expected: false },
      { args: ["1.2.2", "^1.2.3"], expected: false },
      { args: ["1.2.3", "1.2.3"], expected: true },
      { args: ["1.2.4", "1.2.3"], expected: false },
      { args: ["1.2.3", "~1.2.3"], expected: true },
      { args: ["1.1.9", "^1.2.3"], expected: false },
      { args: ["0.9.9", "~1.2.3"], expected: false }
    ]
  },
  {
    id: "node-faltantes", title: "Lo que falta instalar", topic: "npm", difficulty: "Media",
    fn: "faltantes", async: true,
    description: "Escribe faltantes(carpeta), que lee el package.json de esa carpeta y devuelve, en orden alfabético, los paquetes de dependencies y devDependencies que no tienen su carpeta en node_modules. Cualquiera de las dos listas puede no estar. Algunos nombres llevan una barra, como @vue/compiler, y se instalan en node_modules/@vue/compiler.",
    example: "// package.json:  { \"dependencies\": { \"marked\": \"^15.0.0\" } }\n// node_modules no existe\nawait faltantes(\".\") // [\"marked\"]",
    starter: "import { readFile, stat } from \"node:fs/promises\";\nimport { join } from \"node:path\";\n\nasync function faltantes(carpeta) {\n  // Tu código aquí\n}\n",
    hints: [
      "{ ...ficha.dependencies, ...ficha.devDependencies } junta las dos, y no falla si alguna es undefined.",
      "Para saber si una carpeta existe, stat dentro de un try: si no está, da ENOENT.",
      "join(carpeta, \"node_modules\", nombre) sirve también para los nombres con barra."
    ],
    explanation: "Es la comprobación que hacen muchas herramientas antes de arrancar, para decir «ejecuta npm install» en lugar de fallar con un error raro.",
    solution: "import { readFile, stat } from \"node:fs/promises\";\nimport { join } from \"node:path\";\n\nasync function faltantes(carpeta) {\n  const texto = await readFile(join(carpeta, \"package.json\"), \"utf8\");\n  const ficha = JSON.parse(texto);\n  const nombres = Object.keys({ ...ficha.dependencies, ...ficha.devDependencies });\n  const faltan = [];\n  for (const nombre of nombres) {\n    try {\n      await stat(join(carpeta, \"node_modules\", nombre));\n    } catch (error) {\n      if (error.code !== \"ENOENT\") throw error;\n      faltan.push(nombre);\n    }\n  }\n  return faltan.sort();\n}",
    tests: [
      { text: "Sin instalar nada, faltan todos", run: "nodo.archivos({ \"app/package.json\": '{\"dependencies\":{\"marked\":\"^15.0.0\"},\"devDependencies\":{\"eslint\":\"9.0.0\"}}' });\nreturn await faltantes(\"app\");", expected: ["eslint", "marked"] },
      { text: "Solo los que no están", run: "nodo.archivos({ \"app/package.json\": '{\"dependencies\":{\"a\":\"1.0.0\",\"b\":\"1.0.0\"}}', \"app/node_modules/a/index.js\": \"\" });\nreturn await faltantes(\"app\");", expected: ["b"] },
      { text: "Nombres con barra", run: "nodo.archivos({ \"package.json\": '{\"dependencies\":{\"@vue/compiler\":\"3.0.0\",\"@vue/otro\":\"3.0.0\"}}', \"node_modules/@vue/compiler/i.js\": \"\" });\nreturn await faltantes(\".\");", expected: ["@vue/otro"] },
      { text: "Sin dependencias", run: "nodo.archivos({ \"app/package.json\": \"{}\" });\nreturn await faltantes(\"app\");", expected: [] },
      { text: "Sin package.json, deja pasar el error", run: "nodo.archivos();\ntry { return await faltantes(\".\"); } catch (e) { return e.code; }", expected: "ENOENT" }
    ]
  },
  {
    id: "node-linea-larga", title: "La línea más larga", topic: "Streams", difficulty: "Media",
    fn: "lineaMasLarga",
    async: true,
    description: "Escribe lineaMasLarga(ruta), que lee un archivo línea por línea, sin cargarlo entero, y devuelve { numero, largo } de la más larga. La primera es la número 1. Si hay empate, la primera de ellas. Con un archivo vacío, null. No uses readFile.",
    example: "// notas.txt: \"sol\\nmariposa\\nmar\\n\"\nawait lineaMasLarga(\"notas.txt\") // { numero: 2, largo: 8 }",
    starter: "import { createReadStream } from \"node:fs\";\nimport { createInterface } from \"node:readline\";\n\nasync function lineaMasLarga(ruta) {\n  // Tu código aquí\n}\n",
    hints: [
      "createInterface({ input: createReadStream(ruta) }) se recorre con for await y da una línea por vuelta.",
      "Lleva la cuenta del número de línea y guarda la mejor hasta ahora, que empieza en null.",
      "Reemplaza la mejor solo si no hay ninguna o si la nueva es estrictamente más larga: así, en un empate, queda la primera."
    ],
    rules: [{ type: "forbid", pattern: "readFile", message: "Léelo por partes, con createReadStream: no cargues el archivo entero." }],
    explanation: "En la memoria hay una sola línea por vez, así que sirve igual para un archivo de 3 GB. readline junta los trozos: sin él, una línea partida en dos contaría como dos.",
    solution: "import { createReadStream } from \"node:fs\";\nimport { createInterface } from \"node:readline\";\n\nasync function lineaMasLarga(ruta) {\n  const lineas = createInterface({ input: createReadStream(ruta), crlfDelay: Infinity });\n  let mejor = null, numero = 0;\n  for await (const linea of lineas) {\n    numero++;\n    if (!mejor || linea.length > mejor.largo) mejor = { numero, largo: linea.length };\n  }\n  return mejor;\n}",
    tests: [
      { text: "Encuentra la más larga", run: "nodo.archivos({ \"notas.txt\": \"sol\\nmariposa\\nmar\\n\" });\nreturn await lineaMasLarga(\"notas.txt\");", expected: {"numero":2,"largo":8} },
      { text: "En un empate, la primera", run: "nodo.archivos({ \"a.txt\": \"uno\\ndos\\nsol\" });\nreturn await lineaMasLarga(\"a.txt\");", expected: {"numero":1,"largo":3} },
      { text: "Un archivo vacío", run: "nodo.archivos({ \"a.txt\": \"\" });\nreturn await lineaMasLarga(\"a.txt\");", expected: null },
      { text: "Un archivo grande, con líneas cortadas entre partes", run: "nodo.archivos({ \"g.txt\": (\"x\".repeat(99) + \"\\n\").repeat(3000) + \"y\".repeat(150) + \"\\nfin\" });\nreturn await lineaMasLarga(\"g.txt\");", expected: {"numero":3001,"largo":150} },
      { text: "Si no existe, deja pasar el error", run: "nodo.archivos();\ntry { return await lineaMasLarga(\"no.txt\"); } catch (e) { return e.code; }", expected: "ENOENT" }
    ]
  },
  {
    id: "node-limpiar-registro", title: "Copiar sin los comentarios", topic: "Streams", difficulty: "Media",
    fn: "limpiar",
    async: true,
    description: "Escribe limpiar(origen, destino), que copia un archivo línea por línea sin las líneas vacías ni las que empiezan con #, aunque tengan espacios delante. Cada línea copiada termina con un salto. Devuelve cuántas copió, cuando el archivo nuevo ya está completo en el disco. No uses readFile.",
    example: "// origen.txt: \"# nota\\npan\\n\\nleche\"\nawait limpiar(\"origen.txt\", \"listo.txt\") // 2\n// listo.txt: \"pan\\nleche\\n\"",
    starter: "import { createReadStream, createWriteStream } from \"node:fs\";\nimport { createInterface } from \"node:readline\";\nimport { once } from \"node:events\";\n\nasync function limpiar(origen, destino) {\n  // Tu código aquí\n}\n",
    hints: [
      "Recorre las líneas de readline con for await y escribe las que sirven con salida.write(linea + \"\\n\").",
      "Para decidir usa linea.trim(), pero escribe la línea original.",
      "Después de salida.end(), espera: await once(salida, \"finish\"). Sin eso, quien lea el archivo puede encontrarlo a medias."
    ],
    rules: [{ type: "forbid", pattern: "readFile\\b", message: "Léelo por partes, con createReadStream: no cargues el archivo entero." }],
    explanation: "Leer y escribir a la vez mantiene la memoria baja, tenga el archivo diez líneas o diez millones. end() solo avisa que no hay más: finish dice que ya está guardado.",
    solution: "import { createReadStream, createWriteStream } from \"node:fs\";\nimport { createInterface } from \"node:readline\";\nimport { once } from \"node:events\";\n\nasync function limpiar(origen, destino) {\n  const lineas = createInterface({ input: createReadStream(origen), crlfDelay: Infinity });\n  const salida = createWriteStream(destino);\n  let copiadas = 0;\n  for await (const linea of lineas) {\n    const texto = linea.trim();\n    if (!texto || texto.startsWith(\"#\")) continue;\n    salida.write(linea + \"\\n\");\n    copiadas++;\n  }\n  salida.end();\n  await once(salida, \"finish\");\n  return copiadas;\n}",
    tests: [
      { text: "Copia solo lo que sirve", run: "nodo.archivos({ \"a.txt\": \"# nota\\npan\\n\\nleche\" });\nconst n = await limpiar(\"a.txt\", \"b.txt\");\nreturn [n, nodo.leer(\"b.txt\")];", expected: [2,"pan\nleche\n"] },
      { text: "Conserva los espacios de las que copia", run: "nodo.archivos({ \"a.txt\": \"  pan # integral\\n   # no\\n   \\n\\tleche\\n\" });\nconst n = await limpiar(\"a.txt\", \"b.txt\");\nreturn [n, nodo.leer(\"b.txt\")];", expected: [2,"  pan # integral\n\tleche\n"] },
      { text: "Al terminar, el archivo está completo", run: "nodo.archivos({ \"a.txt\": \"dato\\n#x\\n\".repeat(5000) });\nconst n = await limpiar(\"a.txt\", \"b.txt\");\nreturn [n, nodo.leer(\"b.txt\").length];", expected: [5000,25000] },
      { text: "Si no queda nada, el archivo queda vacío", run: "nodo.archivos({ \"a.txt\": \"#uno\\n#dos\" });\nconst n = await limpiar(\"a.txt\", \"b.txt\");\nreturn [n, nodo.leer(\"b.txt\")];", expected: [0,""] },
      { text: "No cambia el original", run: "nodo.archivos({ \"a.txt\": \"#uno\\ndos\" });\nawait limpiar(\"a.txt\", \"b.txt\");\nreturn nodo.leer(\"a.txt\");", expected: "#uno\ndos" }
    ]
  },
  {
    id: "node-servir-archivo", title: "Un servidor de descargas", topic: "Streams", difficulty: "Difícil",
    fn: "crearDescargas", async: true,
    description: "Escribe crearDescargas(carpeta), que devuelve un servidor. GET /nombre responde 200 con ese archivo de la carpeta, enviado por partes, y content-type text/plain. Si no existe, o es una carpeta, 404 con \"No existe\". Con otro método, 405 con \"Solo GET\". Comprueba que exista antes de mandar el código. Para no salir de la carpeta, usa solo basename de la dirección.",
    example: "// datos/a.txt: \"hola\"\ncrearDescargas(\"datos\")\n// GET /a.txt → 200 \"hola\"\n// GET /b.txt → 404 \"No existe\"",
    starter: "import { createServer } from \"node:http\";\nimport { createReadStream } from \"node:fs\";\nimport { stat } from \"node:fs/promises\";\nimport { basename, join } from \"node:path\";\nimport { pipeline } from \"node:stream/promises\";\n\nfunction crearDescargas(carpeta) {\n  // Tu código aquí\n}\n",
    hints: [
      "stat(ruta) dice si es un archivo con isFile(), y falla si no existe: ponlo en un try, o agrégale .catch(() => null).",
      "Cuando ya sabes que existe: res.writeHead(200, …) y después await pipeline(createReadStream(ruta), res).",
      "decodeURIComponent(req.url) convierte los %20 en espacios; basename se queda con la última parte."
    ],
    rules: [{ type: "forbid", pattern: "readFile", message: "Mándalo por partes, con createReadStream." }],
    explanation: "El código de estado viaja antes que el contenido: si primero mandas 200 y el archivo no está, ya no hay forma de corregirlo. pipeline va al ritmo de la conexión, así que un teléfono lento no llena la memoria del servidor.",
    solution: "import { createServer } from \"node:http\";\nimport { createReadStream } from \"node:fs\";\nimport { stat } from \"node:fs/promises\";\nimport { basename, join } from \"node:path\";\nimport { pipeline } from \"node:stream/promises\";\n\nfunction crearDescargas(carpeta) {\n  return createServer(async (req, res) => {\n    const responder = (estado, texto) => {\n      res.writeHead(estado, { \"content-type\": \"text/plain\" });\n      res.end(texto);\n    };\n    if (req.method !== \"GET\") return responder(405, \"Solo GET\");\n    const ruta = join(carpeta, basename(decodeURIComponent(req.url)));\n    const datos = await stat(ruta).catch(() => null);\n    if (!datos?.isFile()) return responder(404, \"No existe\");\n    res.writeHead(200, { \"content-type\": \"text/plain\" });\n    await pipeline(createReadStream(ruta), res);\n  });\n}",
    tests: [
      { text: "Manda el archivo", run: "nodo.archivos({ \"datos/a.txt\": \"hola\" });\nreturn await nodo.pedir(crearDescargas(\"datos\"), \"GET\", \"/a.txt\");", expected: {"estado":200,"tipo":"text/plain","cuerpo":"hola"} },
      { text: "Uno grande llega entero", run: "nodo.archivos({ \"datos/g.txt\": \"0123456789\".repeat(20000) });\nconst r = await nodo.pedir(crearDescargas(\"datos\"), \"GET\", \"/g.txt\");\nreturn [r.estado, r.cuerpo.length];", expected: [200,200000] },
      { text: "Si no existe, 404", run: "nodo.archivos({ \"datos/a.txt\": \"hola\" });\nconst r = await nodo.pedir(crearDescargas(\"datos\"), \"GET\", \"/b.txt\");\nreturn [r.estado, r.cuerpo];", expected: [404,"No existe"] },
      { text: "Una carpeta tampoco", run: "nodo.archivos({ \"datos/fotos/a.txt\": \"x\" });\nconst s = crearDescargas(\"datos\");\nreturn [(await nodo.pedir(s, \"GET\", \"/fotos\")).estado, (await nodo.pedir(s, \"GET\", \"/\")).estado];", expected: [404,404] },
      { text: "No sale de la carpeta", run: "nodo.archivos({ \"clave.txt\": \"secreta\", \"datos/a.txt\": \"hola\" });\nreturn (await nodo.pedir(crearDescargas(\"datos\"), \"GET\", \"/..%2Fclave.txt\")).estado;", expected: 404 },
      { text: "Nombres con espacios", run: "nodo.archivos({ \"datos/mi nota.txt\": \"sí\" });\nreturn (await nodo.pedir(crearDescargas(\"datos\"), \"GET\", \"/mi%20nota.txt\")).cuerpo;", expected: "sí" },
      { text: "Solo acepta GET", run: "nodo.archivos({ \"datos/a.txt\": \"hola\" });\nconst r = await nodo.pedir(crearDescargas(\"datos\"), \"DELETE\", \"/a.txt\");\nreturn [r.estado, r.cuerpo];", expected: [405,"Solo GET"] }
    ]
  },
  {
    id: "node-env-config", title: "Leer un archivo .env", topic: "Node y la terminal", difficulty: "Fácil",
    fn: "cargarEnv", async: true,
    conceptos: ["node-entorno", "node-leer"],
    description: "Escribe la función asíncrona `cargarEnv(ruta)` usando `readFile` de `node:fs/promises`. Lee el archivo de texto línea por línea, ignora líneas vacías y comentarios que empiezan con `#`, separa cada `CLAVE=VALOR` en el primer `=`, quita espacios alrededor y devuelve un objeto con los pares.",
    example: "await cargarEnv('.env') // { PUERTO: '3000', MODO: 'produccion' }",
    starter: "import { readFile } from \"node:fs/promises\";\n\nasync function cargarEnv(ruta) {\n  // Tu código aquí\n}\n",
    hints: [
      "Lee con const texto = await readFile(ruta, \"utf8\") y separa líneas con split(/\\r?\\n/).",
      "Usa indexOf(\"=\") en vez de split(\"=\") para no cortar valores que contengan = (como URLs o tokens).",
      "Si una línea recortada está vacía o empieza con #, sáltala."
    ],
    explanation: "Separar solo en el primer signo = permite leer correctamente variables de entorno con cadenas de conexión o tokens en base64.",
    solution: "import { readFile } from \"node:fs/promises\";\n\nasync function cargarEnv(ruta) {\n  const texto = await readFile(ruta, \"utf8\");\n  const out = {};\n  for (const linea of texto.split(/\\r?\\n/)) {\n    const limpia = linea.trim();\n    if (!limpia || limpia.startsWith(\"#\")) continue;\n    const i = limpia.indexOf(\"=\");\n    if (i > 0) out[limpia.slice(0, i).trim()] = limpia.slice(i + 1).trim();\n  }\n  return out;\n}",
    tests: [
      { text: "Lee claves, ignora comentarios y líneas vacías", run: "nodo.archivos({ \".env\": \"# Config\\nPUERTO=3000\\n\\nMODO = prod\\n\" });\nreturn await cargarEnv(\".env\");", expected: { PUERTO: "3000", MODO: "prod" } },
      { text: "Conserva signos = dentro del valor", run: "nodo.archivos({ \".env\": \"TOKEN=abc=123==\\nURL=https://a.test?x=1\" });\nreturn await cargarEnv(\".env\");", expected: { TOKEN: "abc=123==", URL: "https://a.test?x=1" } }
    ]
  },
  {
    id: "node-resumen-csv", title: "Resumir un CSV a JSON", topic: "Archivos", difficulty: "Media",
    fn: "resumirVentas", async: true,
    conceptos: ["node-leer", "node-escribir"],
    description: "Escribe `resumirVentas(origen, destino)` (asíncrona) con `readFile` y `writeFile` de `node:fs/promises`. Lee un CSV con cabecera `categoria,monto` (ej. `libros,25`), suma el total numérico por categoría y guarda el resultado como JSON en `destino` (además de devolver el objeto).",
    example: "await resumirVentas('ventas.csv', 'resumen.json') // { libros: 40, cafe: 12 }",
    starter: "import { readFile, writeFile } from \"node:fs/promises\";\n\nasync function resumirVentas(origen, destino) {\n  // Tu código aquí\n}\n",
    hints: [
      "Descarta la primera línea (la cabecera) con slice(1) después de dividir por saltos de línea.",
      "Acumula en un objeto totales[cat] = (totales[cat] || 0) + Number(monto).",
      "Guarda con await writeFile(destino, JSON.stringify(totales)) y devuelve totales."
    ],
    explanation: "Transformar un archivo CSV en un resumen JSON es una tarea clásica de scripts ETL en Node.js usando las promesas de node:fs/promises.",
    solution: "import { readFile, writeFile } from \"node:fs/promises\";\n\nasync function resumirVentas(origen, destino) {\n  const texto = await readFile(origen, \"utf8\");\n  const totales = {};\n  for (const linea of texto.trim().split(/\\r?\\n/).slice(1)) {\n    if (!linea.trim()) continue;\n    const [cat, monto] = linea.split(\",\");\n    totales[cat.trim()] = (totales[cat.trim()] || 0) + Number(monto);\n  }\n  await writeFile(destino, JSON.stringify(totales));\n  return totales;\n}",
    tests: [
      { text: "Suma por categoría y escribe el JSON en destino", run: "nodo.archivos({ \"ventas.csv\": \"categoria,monto\\nlibros,25\\ncafe,12\\nlibros,15\\n\" });\nconst r = await resumirVentas(\"ventas.csv\", \"resumen.json\");\nreturn [r, JSON.parse(nodo.leer(\"resumen.json\"))];", expected: [{ libros: 40, cafe: 12 }, { libros: 40, cafe: 12 }] },
      { text: "Soporta CSV vacío solo con cabecera", run: "nodo.archivos({ \"vacio.csv\": \"categoria,monto\\n\" });\nconst r = await resumirVentas(\"vacio.csv\", \"out.json\");\nreturn [r, JSON.parse(nodo.leer(\"out.json\"))];", expected: [{}, {}] }
    ]
  }
].map(e => ({ ...e, lang: "node" })));
