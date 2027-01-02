"use strict";
/* Ejercicios de Terminal Linux / Bash, con el intérprete de la app (bash.js). Un test puede ser:
   run → JavaScript que mira cómo quedaron los archivos; cmd → lo que imprime ese comando con el
   código guardado en script.sh, con otros datos (stdin) u otros archivos (files). */

EXERCISES.push(...[
  {
    id: "bash-estructura", title: "Crear carpetas y archivos", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-archivos", "bash-salidas"],
    description: "Desde `/proyecto`, crea la carpeta anidada `docs/guias` y dentro guarda el archivo `docs/guias/inicio.txt` con el texto `Listo`.",
    starter: "# Escribe tus comandos de Bash (uno por línea)\n",
    hints: [
      "Usa mkdir -p docs/guias para crear carpetas anidadas de una sola vez.",
      "Usa echo \"Listo\" > docs/guias/inicio.txt para escribir el texto en el archivo.",
      "Puedes poner un comando por línea o unirlos con &&."
    ],
    explanation: "mkdir -p crea cualquier carpeta padre que falte sin fallar si ya existe, y la redirección > guarda la salida de echo en un archivo.",
    solution: "mkdir -p docs/guias\necho \"Listo\" > docs/guias/inicio.txt\n",
    tests: [
      { text: "Existe la carpeta docs/guias", run: "return bash.existe('docs/guias');", expected: true },
      { text: "El archivo inicio.txt contiene «Listo»", run: "return (bash.leer('docs/guias/inicio.txt') || '').trim();", expected: "Listo" }
    ]
  },
  {
    id: "bash-filtrar-logs", title: "Filtrar errores en logs", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-grep", "bash-salidas"],
    description: "El archivo `logs/app.log` mezcla líneas `INFO`, `WARN` y `ERROR`. Extrae únicamente las líneas que contienen `ERROR` y guárdalas en `errores.txt`.",
    starter: "# Filtra ERROR de logs/app.log y guarda en errores.txt\n",
    hints: [
      "El comando grep PATRON archivo imprime las líneas que coinciden.",
      "Redirige la salida con > errores.txt.",
      "Comando completo: grep ERROR logs/app.log > errores.txt"
    ],
    explanation: "grep filtra texto línea por línea y al combinarlo con > puedes generar reportes limpios a partir de logs extensos.",
    solution: "grep ERROR logs/app.log > errores.txt\n",
    tests: [
      { text: "errores.txt existe y tiene exactamente 2 líneas de ERROR", run: "const t = (bash.leer('errores.txt') || '').trim().split('\\n').filter(Boolean); return t.length === 2 && t.every(l => l.includes('ERROR'));", expected: true },
      { text: "No mezcla INFO/WARN y conserva logs/app.log intacto", run: "const t = bash.leer('errores.txt') || ''; return !t.includes('INFO') && !t.includes('WARN') && bash.existe('logs/app.log');", expected: true }
    ]
  },
  {
    id: "bash-tuberias", title: "Contar con tuberías (|)", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-tuberias", "bash-grep"],
    description: "Usa una tubería (`|`) para contar cuántas líneas contienen `INFO` en `logs/app.log` e imprimir solo el número.",
    starter: "# Usa grep y wc -l conectados con |\n",
    hints: [
      "Primero filtra con grep INFO logs/app.log.",
      "Conecta la salida a wc -l mediante el operador |.",
      "grep INFO logs/app.log | wc -l imprime 3."
    ],
    explanation: "El operador | pasa la salida estándar de un comando como entrada del siguiente, permitiendo componer herramientas pequeñas.",
    solution: "grep INFO logs/app.log | wc -l\n",
    tests: [
      { text: "Imprime 3 (cantidad de líneas INFO)", run: "return bash.ultima;", expected: "3" },
      { text: "Conserva logs/app.log sin modificar", run: "return (bash.leer('logs/app.log') || '').includes('INFO');", expected: true }
    ]
  },
  {
    id: "bash-dedup", title: "Ordenar y quitar repetidos", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-ordenar", "bash-tuberias"],
    description: "El archivo `notas.txt` tiene tareas repetidas. Ordénalas alfabéticamente, elimina duplicados y guarda el resultado limpio en `notas-limpias.txt`.",
    starter: "# Ordena notas.txt sin repetidos y guarda en notas-limpias.txt\n",
    hints: [
      "uniq solo elimina líneas repetidas si están juntas, por eso primero va sort.",
      "Encadena sort notas.txt | uniq > notas-limpias.txt (o sort -u notas.txt > notas-limpias.txt).",
      "Verifica que queden 3 líneas ordenadas."
    ],
    explanation: "Combinar sort | uniq (o sort -u) es un patrón clásico de Unix para deduplicar archivos de texto sin escribir código.",
    solution: "sort notas.txt | uniq > notas-limpias.txt\n",
    tests: [
      { text: "notas-limpias.txt tiene las 3 tareas únicas ordenadas", run: "return (bash.leer('notas-limpias.txt') || '').trim().split('\\n');", expected: ["actualizar estilos", "revisar pruebas", "subir cambios"] },
      { text: "Mantiene notas.txt original", run: "return bash.existe('notas.txt');", expected: true }
    ]
  },
  {
    id: "bash-csv", title: "Extraer columnas de un CSV", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-tuberias", "bash-ordenar"],
    description: "En `datos/ventas.csv` cada línea tiene `producto,categoria,monto`. Filtra las líneas de `bebidas`, extrae solo el nombre del producto (primera columna) y ordénalos alfabéticamente en `bebidas.txt`.",
    starter: "# Filtra bebidas en datos/ventas.csv, toma la columna 1 y ordena en bebidas.txt\n",
    hints: [
      "Filtra con grep bebidas datos/ventas.csv.",
      "Usa cut -d , -f 1 para quedarte solo con la primera columna separada por coma.",
      "Añade | sort > bebidas.txt al final."
    ],
    explanation: "grep, cut y sort conectados con tuberías procesan archivos CSV directamente desde la terminal.",
    solution: "grep bebidas datos/ventas.csv | cut -d , -f 1 | sort > bebidas.txt\n",
    tests: [
      { text: "bebidas.txt lista cafe, jugo y te ordenados", run: "return (bash.leer('bebidas.txt') || '').trim().split('\\n');", expected: ["cafe", "jugo", "te"] },
      { text: "Solo guarda nombres (sin comas) y conserva datos/ventas.csv", run: "const t = bash.leer('bebidas.txt') || ''; return !t.includes(',') && bash.existe('datos/ventas.csv');", expected: true }
    ]
  },
  {
    id: "bash-copiar-limpiar", title: "Respaldar y limpiar archivos", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-archivos"],
    description: "Crea una carpeta `respaldo`, copia `README.md` y `notas.txt` dentro de `respaldo/`, y luego borra `notas.txt` de la raíz del proyecto.",
    starter: "# Crea respaldo, copia los dos archivos y borra notas.txt original\n",
    hints: [
      "Crea la carpeta con mkdir respaldo.",
      "Copia cada archivo con cp README.md respaldo/ y cp notas.txt respaldo/.",
      "Borra el original con rm notas.txt."
    ],
    explanation: "Siempre respalda antes de ejecutar rm, porque en la terminal de Linux borrar un archivo no pasa por la papelera.",
    solution: "mkdir respaldo\ncp README.md respaldo/\ncp notas.txt respaldo/\nrm notas.txt\n",
    tests: [
      { text: "README.md y notas.txt están dentro de respaldo/", run: "return bash.existe('respaldo/README.md') && bash.existe('respaldo/notas.txt');", expected: true },
      { text: "notas.txt ya no está en la raíz", run: "return !bash.existe('notas.txt') && bash.existe('README.md');", expected: true }
    ]
  },
  {
    id: "bash-ultimas-lineas", title: "Lo último del registro", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-ver", "bash-salidas"],
    description: "Guarda las **dos últimas** líneas de `logs/app.log` en `ultimas.txt`.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "Hay un comando para el principio de un archivo y otro para el final.",
      "El número de líneas se elige con la opción -n.",
      "tail -n 2 logs/app.log escribe esas dos líneas; falta guardarlas con >."
    ],
    explanation: "Los registros crecen por el final, así que `tail` es lo primero que se usa cuando algo falla.",
    solution: "tail -n 2 logs/app.log > ultimas.txt\n",
    tests: [
      { text: "ultimas.txt tiene las dos últimas líneas", run: "return bash.leer('ultimas.txt');", expected: "ERROR tiempo agotado\nINFO peticion POST /login\n" },
      { text: "logs/app.log sigue igual", run: "return bash.leer('logs/app.log').split('\\n').length;", expected: 7 }
    ]
  },
  {
    id: "bash-sin-encabezado", title: "Un CSV sin encabezado", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-ver", "bash-salidas"],
    description: "Guarda en `filas.csv` todas las filas de `datos/ventas.csv`, **sin** la primera línea. Después escribe cuántas filas quedaron, solo el número. Tiene que servir para un CSV de cualquier largo.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "tail puede empezar en una línea, en lugar de contar desde el final.",
      "Con un signo más delante del número, es la línea donde empieza.",
      "Para que wc no escriba el nombre del archivo, pásaselo con <."
    ],
    explanation: "`tail -n +2` empieza en la segunda línea, así que no importa cuántas haya. Con `wc -l < archivo` queda solo el número.",
    solution: "tail -n +2 datos/ventas.csv > filas.csv\nwc -l < filas.csv\n",
    tests: [
      { text: "filas.csv empieza por el primer producto", run: "return (bash.leer('filas.csv') || '').split('\\n')[0];", expected: "cafe,bebidas,12" },
      { text: "Con las ventas de siempre", cmd: "bash script.sh", expected: "5" },
      { text: "Con otro archivo de 3 filas", cmd: "bash script.sh", files: { "datos/ventas.csv": "producto,categoria,monto\nmiel,otros,30\nagua,bebidas,4\nqueso,otros,25\n" }, expected: "3" }
    ]
  },
  {
    id: "bash-ordenar-descargas", title: "Ordenar las descargas", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-comodines", "bash-archivos"],
    files: {"playa.jpg": "foto 1", "mar.jpg": "foto 2", "mi perro.jpg": "foto 3", "factura.pdf": "pdf 1", "cv.pdf": "pdf 2"},
    description: "En esta carpeta hay fotos `.jpg` y documentos `.pdf` mezclados. Crea las carpetas `fotos` y `documentos` y mueve cada archivo a la suya. Lo demás queda donde está.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "Crea las dos carpetas en una sola orden.",
      "Un comodín elige todos los que terminan igual.",
      "mv acepta varios archivos si lo último es una carpeta: mv *.jpg fotos/"
    ],
    explanation: "Bash cambia `*.jpg` por los nombres antes de llamar a `mv`, que mueve todos los que recibe a la última ruta.",
    solution: "mkdir fotos documentos\nmv *.jpg fotos/\nmv *.pdf documentos/\n",
    tests: [
      { text: "Las 3 fotos están en fotos", run: "return bash.existe('fotos/playa.jpg') && bash.existe('fotos/mar.jpg') && bash.existe('fotos/mi perro.jpg');", expected: true },
      { text: "Los 2 documentos están en documentos", run: "return bash.existe('documentos/factura.pdf') && bash.existe('documentos/cv.pdf');", expected: true },
      { text: "No quedan copias, y notas.txt sigue en su lugar", run: "return !bash.existe('playa.jpg') && !bash.existe('cv.pdf') && bash.existe('notas.txt');", expected: true }
    ]
  },
  {
    id: "bash-estructura-llaves", title: "Doce carpetas en una orden", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-comodines", "bash-archivos"],
    description: "Crea, para los años `2026` y `2027`, las carpetas `ene`, `feb` y `mar` dentro de `facturas`: `facturas/2026/ene`, `facturas/2026/feb`… Son 6 en total, y se puede con una sola orden.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "Las llaves escriben todas las combinaciones.",
      "Puedes poner dos pares de llaves en la misma ruta.",
      "Como facturas no existe, hace falta la opción -p."
    ],
    explanation: "Bash abre `{2026,2027}/{ene,feb,mar}` en 6 rutas antes de llamar a `mkdir`, y `-p` crea también las carpetas de arriba.",
    solution: "mkdir -p facturas/{2026,2027}/{ene,feb,mar}\n",
    tests: [
      { text: "Están las 6 carpetas", run: "return ['2026','2027'].every(a => ['ene','feb','mar'].every(m => bash.esCarpeta('facturas/' + a + '/' + m)));", expected: true },
      { text: "No hay ninguna con llaves en el nombre", run: "return !bash.existe('facturas/{2026,2027}');", expected: true }
    ]
  },
  {
    id: "bash-nombre-con-espacios", title: "Un nombre difícil", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-comodines"],
    files: {"informe final (1).txt": "Ventas: 55\n"},
    description: "El archivo `informe final (1).txt` tiene espacios y paréntesis. Cámbiale el nombre a `informe.txt` y muestra lo que contiene.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "El espacio separa datos: el nombre tiene que llegar entero.",
      "Ponlo entre comillas.",
      "mv cambia el nombre: mv \"nombre viejo\" nuevo"
    ],
    explanation: "Entre comillas, los espacios y los paréntesis son parte del nombre. Sin ellas, Bash los lee como signos propios.",
    solution: "mv \"informe final (1).txt\" informe.txt\ncat informe.txt\n",
    tests: [
      { text: "Existe informe.txt y el otro ya no", run: "return bash.existe('informe.txt') && !bash.existe('informe final (1).txt');", expected: true },
      { text: "Muestra su contenido", run: "return bash.salida;", expected: "Ventas: 55" }
    ]
  },
  {
    id: "bash-permiso-guion", title: "Que se pueda ejecutar", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-permisos"],
    files: {"saluda.sh": "#!/usr/bin/env bash\necho \"Hola desde saluda.sh\"\n"},
    description: "`saluda.sh` no tiene permiso para ejecutarse. Dáselo **solo al dueño** y ejecútalo con `./saluda.sh`.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "chmod cambia los permisos.",
      "Con letras: quién, un signo y qué permiso.",
      "El dueño es u y ejecutar es x."
    ],
    explanation: "`u+x` agrega el permiso al dueño y deja a los demás como estaban. Con `+x` a secas lo tendrían todos.",
    solution: "chmod u+x saluda.sh\n./saluda.sh\n",
    tests: [
      { text: "El dueño puede ejecutarlo y los demás no", run: "return bash.permisos('saluda.sh');", expected: "744" },
      { text: "Se ejecutó", run: "return bash.salida;", expected: "Hola desde saluda.sh" }
    ]
  },
  {
    id: "bash-clave-privada", title: "Una clave bien guardada", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-permisos", "bash-archivos"],
    files: {"id_clave": "clave de práctica\n"},
    description: "Una clave no puede leerla nadie más. Crea la carpeta `claves`, mueve ahí `id_clave` y deja los permisos así: la carpeta, todo para el dueño y nada para los demás; el archivo, leer y escribir para el dueño y nada para los demás.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "Con números: leer 4, escribir 2, ejecutar 1.",
      "Va un número por grupo: dueño, grupo y los demás. Nada es 0.",
      "Una carpeta necesita el permiso de ejecutar para poder entrar: 700. El archivo, 600."
    ],
    explanation: "`700` y `600` son los permisos que pide SSH: si tu clave la puede leer otro, se niega a usarla.",
    solution: "mkdir claves\nmv id_clave claves/\nchmod 700 claves\nchmod 600 claves/id_clave\n",
    tests: [
      { text: "El archivo está en claves, y solo ahí", run: "return bash.existe('claves/id_clave') && !bash.existe('id_clave');", expected: true },
      { text: "Permisos de la carpeta", run: "return bash.permisos('claves');", expected: "700" },
      { text: "Permisos del archivo", run: "return bash.permisos('claves/id_clave');", expected: "600" }
    ]
  },
  {
    id: "bash-separar-errores", title: "Cada cosa en su archivo", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-salidas"],
    description: "Ejecuta `cat notas.txt falta.txt` **una sola vez**, de modo que lo que se pudo leer quede en `bien.txt` y el mensaje de error, en `mal.txt`. En la pantalla no tiene que aparecer nada.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "Hay dos salidas: la normal es la 1 y la de errores, la 2.",
      "> guarda la normal; para la otra va el número delante.",
      "Las dos pueden ir en la misma orden, una detrás de otra."
    ],
    explanation: "Separar las salidas permite guardar un resultado limpio y revisar los errores después.",
    solution: "cat notas.txt falta.txt > bien.txt 2> mal.txt\n",
    tests: [
      { text: "bien.txt tiene las 4 notas", run: "return (bash.leer('bien.txt') || '').trim().split('\\n').length;", expected: 4 },
      { text: "mal.txt tiene el error", run: "return /falta\\.txt/.test(bash.leer('mal.txt') || '');", expected: true },
      { text: "En la pantalla no aparece nada", run: "return bash.salida === '' && bash.errores === '';", expected: true }
    ]
  },
  {
    id: "bash-config", title: "Escribir una configuración", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-salidas", "bash-variables"],
    description: "Crea `app.env` con tres líneas: `PUERTO=8080`, `USUARIO=` seguido de tu usuario, que está en la variable `USER`, y `PRECIO=$5`, así, con el signo `$` tal cual. Escribe las tres de una vez.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "<<FIN toma todas las líneas hasta una que diga FIN.",
      "Dentro, $USER se reemplaza por su valor.",
      "Para que un $ quede tal cual, ponle delante una barra invertida."
    ],
    explanation: "En un bloque `<<FIN` las variables se reemplazan. `\\$` avisa que ese signo es solo un signo.",
    solution: "cat > app.env <<FIN\nPUERTO=8080\nUSUARIO=$USER\nPRECIO=\\$5\nFIN\n",
    tests: [
      { text: "app.env tiene las tres líneas", run: "return bash.leer('app.env');", expected: "PUERTO=8080\nUSUARIO=compila\nPRECIO=$5\n" }
    ]
  },
  {
    id: "bash-bitacora", title: "Guardar y mostrar", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-salidas", "bash-ver"],
    description: "Ordena `notas.txt` y guarda el resultado en `orden.txt`, pero que **también** se vea en la pantalla. Después agrega al final de `orden.txt` una línea que diga `fin`, sin mostrarla.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "tee guarda y deja pasar el texto.",
      "Va al final de una tubería.",
      "Para agregar sin borrar lo anterior, >>."
    ],
    explanation: "`tee` es un desvío: lo que entra va al archivo y sigue su camino.",
    solution: "sort notas.txt | tee orden.txt\necho \"fin\" >> orden.txt\n",
    tests: [
      { text: "orden.txt tiene las 4 notas y «fin»", run: "return bash.leer('orden.txt');", expected: "actualizar estilos\nrevisar pruebas\nrevisar pruebas\nsubir cambios\nfin\n" },
      { text: "En la pantalla se ven solo las 4 notas", run: "return bash.salida;", expected: "actualizar estilos\nrevisar pruebas\nrevisar pruebas\nsubir cambios" }
    ]
  },
  {
    id: "bash-sacar-correos", title: "Solo los correos", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-grep"],
    files: {"contactos.txt": "Ana <ana@correo.com>\nsin correo\nLeo <leo.paz@empresa.co>, tel 555\nEva <eva@correo.com>\n"},
    description: "`contactos.txt` mezcla nombres, teléfonos y correos. Escribe solo los correos, uno por línea, sin los signos `<` y `>`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Hay una opción para mostrar solo la parte que coincide.",
      "Un correo son letras, números o puntos, una arroba y más letras o puntos.",
      "Entre corchetes van las letras permitidas: [a-z.]+ son una o más."
    ],
    explanation: "`-o` da solo la coincidencia y `-E` permite el `+`. El patrón no cubre todos los correos del mundo, pero sí los de este archivo.",
    solution: "grep -oE '[a-z0-9.]+@[a-z.]+' contactos.txt\n",
    tests: [
      { text: "Con contactos.txt", cmd: "bash script.sh", expected: "ana@correo.com\nleo.paz@empresa.co\neva@correo.com" },
      { text: "Con otros contactos", cmd: "bash script.sh", files: { "contactos.txt": "nadie\nSol <sol9@mail.org>\n" }, expected: "sol9@mail.org" }
    ]
  },
  {
    id: "bash-sin-comentarios", title: "Una configuración limpia", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-grep"],
    files: {"servidor.conf": "# Servidor\npuerto=80\n\n# Carpeta\nruta=/web # raíz\n"},
    description: "Muestra `servidor.conf` sin los comentarios (líneas que empiezan con `#`) y sin las líneas vacías.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "-v da las líneas que no coinciden.",
      "^ es el principio de la línea y $ el final: una línea vacía es ^$.",
      "Con -E, el signo | une los dos patrones."
    ],
    explanation: "`^(#|$)` es «empieza con # o termina enseguida». Invertido con `-v`, queda solo lo que importa.",
    solution: "grep -vE '^(#|$)' servidor.conf\n",
    tests: [
      { text: "Quedan las dos líneas útiles", cmd: "bash script.sh", expected: "puerto=80\nruta=/web # raíz" },
      { text: "Con otra configuración", cmd: "bash script.sh", files: { "servidor.conf": "\n# nada\n\na=1\n" }, expected: "a=1" }
    ]
  },
  {
    id: "bash-hay-errores", title: "¿Hay errores?", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-grep", "bash-if"],
    description: "Si en `logs/app.log` hay alguna línea que **empieza** con `ERROR`, escribe `revisar`; si no, escribe `todo bien`. Nada más.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Con -q, grep no escribe nada: solo responde si encontró.",
      "&& sigue si salió bien y || si no.",
      "grep -q patrón archivo && echo una cosa || echo la otra"
    ],
    explanation: "`grep -q` convierte una búsqueda en una pregunta. El `^` evita contar un INFO que mencione la palabra ERROR.",
    solution: "grep -q '^ERROR' logs/app.log && echo \"revisar\" || echo \"todo bien\"\n",
    tests: [
      { text: "Con el registro de siempre", cmd: "bash script.sh", expected: "revisar" },
      { text: "Un INFO que menciona ERROR no cuenta", cmd: "bash script.sh", files: { "logs/app.log": "INFO sin ERROR\nWARN nada\n" }, expected: "todo bien" }
    ]
  },
  {
    id: "bash-cambiar-puerto", title: "Cambiar el puerto", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-sed"],
    description: "En `src/app.js` el puerto es `3000`. Cámbialo por `8080` **en el mismo archivo**, sin tocar nada más.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "sed cambia un texto por otro: 's/antes/después/'.",
      "Sin una opción especial, solo muestra el resultado.",
      "La opción para guardar en el archivo es -i."
    ],
    explanation: "Primero se prueba sin `-i`, se mira el resultado y después se guarda.",
    solution: "sed -i 's/3000/8080/' src/app.js\n",
    tests: [
      { text: "El puerto es 8080 y lo demás sigue igual", run: "return bash.leer('src/app.js');", expected: "const puerto = 8080;\nconsole.log('Listo en', puerto);\n" }
    ]
  },
  {
    id: "bash-fecha-al-reves", title: "Dar vuelta las fechas", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-sed", "bash-grep"],
    files: {"fechas.txt": "pago 31/12/2026\ncobro 05/01/2027\n"},
    description: "`fechas.txt` tiene fechas como `31/12/2026`. Muéstralas como `2026-12-31`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Con -E, los paréntesis guardan partes de lo que coincide.",
      "\\1, \\2 y \\3 son esas partes, en orden.",
      "Como las fechas llevan /, usa otro signo para separar: s#antes#después#"
    ],
    explanation: "Cada par de paréntesis guarda un número y el reemplazo los escribe en otro orden. Con `#` como separador no hay que escapar las barras.",
    solution: "sed -E 's#([0-9]+)/([0-9]+)/([0-9]+)#\\3-\\2-\\1#' fechas.txt\n",
    tests: [
      { text: "Con fechas.txt", cmd: "bash script.sh", expected: "pago 2026-12-31\ncobro 2027-01-05" },
      { text: "Con otra fecha", cmd: "bash script.sh", files: { "fechas.txt": "28/02/2025\n" }, expected: "2025-02-28" }
    ]
  },
  {
    id: "bash-lista-markdown", title: "De notas a lista", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-sed"],
    description: "Muestra `notas.txt` como una lista: cada línea empieza con `- ` y termina en punto. Por ejemplo, `- revisar pruebas.`",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Puedes guardar la línea entera con un grupo.",
      ".* es todo lo que haya en la línea.",
      "En el reemplazo, escribe lo que va antes y después de \\1."
    ],
    explanation: "`(.*)` guarda la línea y `\\1` la vuelve a escribir rodeada de lo nuevo. También sirven dos cambios: uno en `^` y otro en `$`.",
    solution: "sed -E 's/(.*)/- \\1./' notas.txt\n",
    tests: [
      { text: "Con notas.txt", cmd: "bash script.sh", expected: "- revisar pruebas.\n- actualizar estilos.\n- subir cambios.\n- revisar pruebas." },
      { text: "Con una sola nota", cmd: "bash script.sh", files: { "notas.txt": "comprar pan\n" }, expected: "- comprar pan." }
    ]
  },
  {
    id: "bash-columnas-awk", title: "Precios bonitos", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-awk"],
    description: "Con `datos/ventas.csv`, escribe cada producto así: `cafe cuesta $12`. El encabezado no tiene que aparecer.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "awk necesita saber qué separa las columnas.",
      "NR es el número de línea: NR > 1 salta el encabezado.",
      "Dentro de print, los textos van entre comillas dobles, al lado de las columnas."
    ],
    explanation: "Una condición delante de las llaves elige las filas, y dentro se arma el texto con las columnas.",
    solution: "awk -F, 'NR > 1 {print $1 \" cuesta $\" $3}' datos/ventas.csv\n",
    tests: [
      { text: "Con las ventas de siempre", cmd: "bash script.sh", expected: "cafe cuesta $12\npan cuesta $5\nte cuesta $8\ntorta cuesta $20\njugo cuesta $10" },
      { text: "Con otras ventas", cmd: "bash script.sh", files: { "datos/ventas.csv": "producto,categoria,monto\nmiel,otros,30\nagua,bebidas,4\nqueso,otros,25\n" }, expected: "miel cuesta $30\nagua cuesta $4\nqueso cuesta $25" }
    ]
  },
  {
    id: "bash-total-categoria", title: "Un total por categoría", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-awk", "bash-ordenar"],
    description: "Escribe cuánto se vendió en cada categoría de `datos/ventas.csv`, en orden alfabético: `bebidas 30`, `panaderia 25`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "En awk, total[$2] es un total distinto para cada categoría.",
      "Suma en las llaves del medio y escribe en END.",
      "for (c in total) recorre las categorías, sin un orden fijo: termina con sort."
    ],
    explanation: "Es un GROUP BY en una línea: la clave es la categoría y el valor, lo que se va sumando.",
    solution: "awk -F, 'NR > 1 {total[$2] += $3} END {for (c in total) print c, total[c]}' datos/ventas.csv | sort\n",
    tests: [
      { text: "Con las ventas de siempre", cmd: "bash script.sh", expected: "bebidas 30\npanaderia 25" },
      { text: "Con otras ventas", cmd: "bash script.sh", files: { "datos/ventas.csv": "producto,categoria,monto\nmiel,otros,30\nagua,bebidas,4\nqueso,otros,25\n" }, expected: "bebidas 4\notros 55" }
    ]
  },
  {
    id: "bash-promedio-awk", title: "El promedio", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-awk", "bash-cuentas"],
    description: "Escribe el promedio de la columna `monto` de `datos/ventas.csv`, con dos decimales. Con las ventas de siempre es `11.00`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Hacen falta la suma y la cantidad de filas.",
      "El encabezado no cuenta: NR > 1.",
      "En END, printf \"%.2f\\n\" escribe dos decimales."
    ],
    explanation: "Se junta todo en las llaves del medio y se divide una sola vez, al final.",
    solution: "awk -F, 'NR > 1 {s += $3; n++} END {printf \"%.2f\\n\", s / n}' datos/ventas.csv\n",
    tests: [
      { text: "Con las ventas de siempre", cmd: "bash script.sh", expected: "11.00" },
      { text: "Con otras ventas", cmd: "bash script.sh", files: { "datos/ventas.csv": "producto,categoria,monto\nmiel,otros,30\nagua,bebidas,4\nqueso,otros,25\n" }, expected: "19.67" }
    ]
  },
  {
    id: "bash-ranking", title: "Las tres ventas más altas", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-ordenar"],
    description: "Escribe las **tres** filas de `datos/ventas.csv` con el monto más alto, de mayor a menor y sin el encabezado.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Quita primero el encabezado.",
      "sort puede ordenar por una columna: -t dice qué separa y -k, cuál es.",
      "El monto es un número: hace falta -n, y -r para empezar por el mayor."
    ],
    explanation: "`-t, -k3 -nr` ordena por la tercera columna, como número y al revés. `head` se queda con las primeras.",
    solution: "tail -n +2 datos/ventas.csv | sort -t, -k3 -nr | head -n 3\n",
    tests: [
      { text: "Con las ventas de siempre", cmd: "bash script.sh", expected: "torta,panaderia,20\ncafe,bebidas,12\njugo,bebidas,10" },
      { text: "Con otras ventas", cmd: "bash script.sh", files: { "datos/ventas.csv": "producto,categoria,monto\nmiel,otros,30\nagua,bebidas,4\nqueso,otros,25\n" }, expected: "miel,otros,30\nqueso,otros,25\nagua,bebidas,4" }
    ]
  },
  {
    id: "bash-palabras-frecuentes", title: "La palabra más usada", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-ordenar", "bash-tuberias"],
    files: {"texto.txt": "El perro y el gato\ncorren por el patio\n"},
    description: "Escribe la palabra que más se repite en `texto.txt`, en minúsculas y sin el número. `El` y `el` cuentan como la misma.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Pasa todo a minúsculas y pon una palabra por línea: tr puede cambiar espacios por saltos de línea.",
      "Después, la receta de siempre: ordenar, contar y ordenar por cantidad.",
      "Quédate con la primera línea, y de ella con la segunda columna."
    ],
    explanation: "`sort | uniq -c | sort -nr | head -n 1` responde casi cualquier «¿cuál es el más…?» sobre un texto.",
    solution: "tr A-Z a-z < texto.txt | tr ' ' '\\n' | sort | uniq -c | sort -nr | head -n 1 | awk '{print $2}'\n",
    tests: [
      { text: "Con texto.txt", cmd: "bash script.sh", expected: "el" },
      { text: "Con otro texto", cmd: "bash script.sh", files: { "texto.txt": "sol luna Sol\nmar SOL luna\n" }, expected: "sol" }
    ]
  },
  {
    id: "bash-en-los-dos", title: "Quiénes fueron los dos días", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-ordenar"],
    files: {"lunes.txt": "leo\nana\neva\n", "martes.txt": "sol\neva\nleo\n"},
    description: "`lunes.txt` y `martes.txt` tienen los nombres de quienes fueron a clase, sin ordenar. Escribe quiénes fueron **los dos días**, en orden alfabético y separados por comas en una sola línea: `eva,leo`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Para comparar dos archivos con comm, antes hay que ordenarlos.",
      "comm -12 da lo que está en los dos.",
      "paste -sd, junta las líneas en una, separadas por comas."
    ],
    explanation: "`comm` recorre los dos a la vez, y por eso necesita que estén ordenados. `paste -s` da la vuelta de columna a fila.",
    solution: "sort lunes.txt > l.txt\nsort martes.txt > m.txt\ncomm -12 l.txt m.txt | paste -sd,\n",
    tests: [
      { text: "Con las listas de siempre", cmd: "bash script.sh", expected: "eva,leo" },
      { text: "Con otras listas", cmd: "bash script.sh", files: { "lunes.txt": "teo\nsol\nana\n", "martes.txt": "sol\nteo\nmia\nana\n" }, expected: "ana,sol,teo" }
    ]
  },
  {
    id: "bash-borrar-temporales", title: "Limpiar los temporales", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-find"],
    files: {"a.tmp": "x", "src/b.tmp": "x", "logs/viejos/c d.tmp": "x", "cache.tmp/datos.txt": "ok", "cache.tmp/e.tmp": "x"},
    description: "Hay archivos `.tmp` en varias carpetas. Bórralos todos, estén donde estén, sin tocar nada más. Cuidado: también hay una **carpeta** llamada `cache.tmp`, que tiene que quedar.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "find entra en todas las carpetas.",
      "-type f deja solo los archivos.",
      "-delete va al final. Prueba primero sin él para ver la lista."
    ],
    explanation: "`-type f` salva la carpeta. Probar sin `-delete` cuesta un segundo, y borrar no tiene vuelta atrás.",
    solution: "find . -type f -name '*.tmp' -delete\n",
    tests: [
      { text: "No queda ningún archivo .tmp", run: "return bash.archivos().filter(p => p.endsWith('.tmp')).length;", expected: 0 },
      { text: "La carpeta cache.tmp y lo que tiene siguen ahí", run: "return bash.existe('cache.tmp/datos.txt');", expected: true },
      { text: "Lo demás sigue en su lugar", run: "return bash.existe('src/app.js') && bash.existe('notas.txt') && bash.existe('logs/app.log');", expected: true }
    ]
  },
  {
    id: "bash-quien-usa", title: "¿Quién usa esto?", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-find", "bash-grep"],
    description: "Escribe el **nombre** de cada archivo de la carpeta `src`, a cualquier nivel, que contiene la palabra `const`, en orden alfabético. Solo el nombre, sin la carpeta: `app.js`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "grep puede buscar en toda una carpeta y dar solo los nombres de los archivos.",
      "basename quita la carpeta, pero recibe el nombre como dato: hace falta xargs.",
      "xargs -I {} basename {} lo ejecuta con cada línea."
    ],
    explanation: "`grep -rl` da las rutas, `xargs` las convierte en datos y `basename` deja solo el nombre.",
    solution: "grep -rl const src | xargs -I {} basename {} | sort\n",
    tests: [
      { text: "Con los archivos de siempre", cmd: "bash script.sh", expected: "app.js\nutils.js" },
      { text: "Con más archivos, en otras carpetas", cmd: "bash script.sh", files: { "src/ui/boton.js": "const a = 1;\n", "src/ui/vacio.js": "let b;\n" }, expected: "app.js\nboton.js\nutils.js" }
    ]
  },
  {
    id: "bash-jq-deudores", title: "Quién falta pagar", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-jq"],
    files: {"pedidos.json": "[{\"id\":1,\"cliente\":\"Ana\",\"total\":30,\"pago\":true},{\"id\":2,\"cliente\":\"Leo\",\"total\":12,\"pago\":false},{\"id\":3,\"cliente\":\"Eva\",\"total\":45,\"pago\":true}]\n"},
    description: "`pedidos.json` es una lista de pedidos con `cliente`, `total` y `pago`. Escribe el nombre de los clientes que **no** pagaron, uno por línea y sin comillas.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Abre la lista con .[] y sigue con |.",
      "select deja pasar los que cumplen: aquí, los que tienen pago en false.",
      "Con la opción -r los textos salen sin comillas."
    ],
    explanation: "`select(.pago | not)` o `select(.pago == false)` filtran igual que un `filter` de JavaScript.",
    solution: "jq -r '.[] | select(.pago == false) | .cliente' pedidos.json\n",
    tests: [
      { text: "Con los pedidos de siempre", cmd: "bash script.sh", expected: "Leo" },
      { text: "Con otros pedidos", cmd: "bash script.sh", files: { "pedidos.json": "[{\"id\":7,\"cliente\":\"Sol\",\"total\":9,\"pago\":false},{\"id\":8,\"cliente\":\"Teo\",\"total\":5,\"pago\":false}]\n" }, expected: "Sol\nTeo" }
    ]
  },
  {
    id: "bash-jq-resumen", title: "Resumen de pedidos", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-jq", "bash-variables"],
    files: {"pedidos.json": "[{\"id\":1,\"cliente\":\"Ana\",\"total\":30,\"pago\":true},{\"id\":2,\"cliente\":\"Leo\",\"total\":12,\"pago\":false},{\"id\":3,\"cliente\":\"Eva\",\"total\":45,\"pago\":true}]\n"},
    description: "Con `pedidos.json`, escribe una sola línea con cuántos pedidos hay y cuánto suman los `total`: `3 pedidos, $87`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "length da cuántos elementos tiene una lista.",
      "map(.total) | add los suma.",
      "Guarda cada resultado en una variable con $( ). Entre comillas dobles, un $ seguido de otro $ necesita una barra: \\$"
    ],
    explanation: "Cada `$(...)` guarda la respuesta de `jq` y el `echo` arma la frase.",
    solution: "n=$(jq 'length' pedidos.json)\ntotal=$(jq 'map(.total) | add' pedidos.json)\necho \"$n pedidos, \\$$total\"\n",
    tests: [
      { text: "Con los pedidos de siempre", cmd: "bash script.sh", expected: "3 pedidos, $87" },
      { text: "Con otros pedidos", cmd: "bash script.sh", files: { "pedidos.json": "[{\"id\":7,\"cliente\":\"Sol\",\"total\":9,\"pago\":false},{\"id\":8,\"cliente\":\"Teo\",\"total\":5,\"pago\":false}]\n" }, expected: "2 pedidos, $14" }
    ]
  },
  {
    id: "bash-jq-cobrado", title: "Lo que ya se cobró", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-jq"],
    files: {"pedidos.json": "[{\"id\":1,\"cliente\":\"Ana\",\"total\":30,\"pago\":true},{\"id\":2,\"cliente\":\"Leo\",\"total\":12,\"pago\":false},{\"id\":3,\"cliente\":\"Eva\",\"total\":45,\"pago\":true}]\n"},
    description: "Con `pedidos.json`, escribe cuánto suman los `total` de los pedidos que **sí** están pagos (`pago` en `true`). Con los de siempre es `75`. Si no hay ninguno pago, tiene que dar `0`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "map aplica algo a cada elemento y devuelve una lista; select, dentro de map, la filtra.",
      "Después, otro map se queda con el total y add los suma.",
      "add de una lista vacía da null. Con // eliges otro valor: add // 0"
    ],
    explanation: "Filtrar, quedarse con un dato y sumar: los mismos pasos que `filter`, `map` y `reduce` en JavaScript. `//` da un valor cuando no hay resultado.",
    solution: "jq 'map(select(.pago)) | map(.total) | add // 0' pedidos.json\n",
    tests: [
      { text: "Con los pedidos de siempre", cmd: "bash script.sh", expected: "75" },
      { text: "Si nadie pagó", cmd: "bash script.sh", files: { "pedidos.json": "[{\"id\":7,\"cliente\":\"Sol\",\"total\":9,\"pago\":false},{\"id\":8,\"cliente\":\"Teo\",\"total\":5,\"pago\":false}]\n" }, expected: "0" }
    ]
  },
  {
    id: "bash-guion-tarjeta", title: "Una tarjeta de presentación", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-argumentos"],
    description: "Escribe un guion que reciba un nombre y una ciudad. Con `bash script.sh \"Ana Ruiz\" Lima` tiene que escribir `Ana Ruiz vive en Lima`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Los datos que recibe un guion están en $1, $2…",
      "Ponlos dentro de un texto entre comillas dobles.",
      "echo \"$1 vive en $2\""
    ],
    explanation: "Las comillas al llamar hacen que `Ana Ruiz` sea un solo dato, y las del guion, que siga siéndolo.",
    solution: "echo \"$1 vive en $2\"\n",
    tests: [
      { text: "Con Ana Ruiz y Lima", cmd: "bash script.sh 'Ana Ruiz' Lima", expected: "Ana Ruiz vive en Lima" },
      { text: "Con Leo y Santa Cruz", cmd: "bash script.sh Leo 'Santa Cruz'", expected: "Leo vive en Santa Cruz" }
    ]
  },
  {
    id: "bash-guion-lista", title: "Una lista con título", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-argumentos"],
    description: "El primer dato es un título y los demás, elementos. Escribe el título con dos puntos, cuántos elementos hay entre paréntesis y después cada uno en su línea, con un guion delante:\n\n`Compras: (2)`\n`- pan negro`\n`- leche`",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Guarda el primer dato y quítalo de la lista con shift.",
      "Después de shift, $# ya no cuenta el título.",
      "printf -- '- %s\\n' \"$@\" escribe una línea por cada dato que queda."
    ],
    explanation: "`shift` separa lo especial del resto, y `\"$@\"` mantiene entero cada elemento, aunque tenga espacios.",
    solution: "titulo=\"$1\"\nshift\necho \"$titulo: ($#)\"\nprintf -- '- %s\\n' \"$@\"\n",
    tests: [
      { text: "Con dos elementos", cmd: "bash script.sh Compras 'pan negro' leche", expected: "Compras: (2)\n- pan negro\n- leche" },
      { text: "Con uno", cmd: "bash script.sh Tareas estudiar", expected: "Tareas: (1)\n- estudiar" }
    ]
  },
  {
    id: "bash-saludo-defecto", title: "Un saludo con valores por defecto", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-variables", "bash-argumentos"],
    description: "El guion recibe un nombre y un saludo, los dos opcionales. Si falta el nombre, usa `mundo`; si falta el saludo, `Hola`. Con `bash script.sh Ana Buenas` escribe `Buenas, Ana`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Hay una forma de dar un valor por si falta: ${...:-...}.",
      "Funciona también con $1 y $2.",
      "nombre=\"${1:-mundo}\" guarda el dato o, si no está, mundo."
    ],
    explanation: "`${1:-mundo}` evita un `if`, y deja claro arriba qué recibe el guion.",
    solution: "nombre=\"${1:-mundo}\"\nsaludo=\"${2:-Hola}\"\necho \"$saludo, $nombre\"\n",
    tests: [
      { text: "Sin datos", cmd: "bash script.sh", expected: "Hola, mundo" },
      { text: "Solo el nombre", cmd: "bash script.sh Ana", expected: "Hola, Ana" },
      { text: "Con los dos", cmd: "bash script.sh Ana Buenas", expected: "Buenas, Ana" },
      { text: "Con un nombre vacío", cmd: "bash script.sh '' Chau", expected: "Chau, mundo" }
    ]
  },
  {
    id: "bash-informe-variables", title: "Un informe en una línea", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-variables", "bash-tuberias"],
    description: "Escribe `app.log: 6 líneas, 2 errores`, con los números calculados a partir de `logs/app.log`. Un error es una línea que empieza con `ERROR`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "$( ) deja en su lugar lo que escribe una orden.",
      "Para contar las líneas sin el nombre del archivo, pásalo con <.",
      "grep -c cuenta las que coinciden."
    ],
    explanation: "Guardar cada cuenta en una variable con nombre hace que la última línea se lea sola.",
    solution: "lineas=$(wc -l < logs/app.log)\nerrores=$(grep -c '^ERROR' logs/app.log)\necho \"app.log: $lineas líneas, $errores errores\"\n",
    tests: [
      { text: "Con el registro de siempre", cmd: "bash script.sh", expected: "app.log: 6 líneas, 2 errores" },
      { text: "Con otro registro", cmd: "bash script.sh", files: { "logs/app.log": "ERROR a\nINFO un ERROR viejo\nINFO b\n" }, expected: "app.log: 3 líneas, 1 errores" }
    ]
  },
  {
    id: "bash-partes-ruta", title: "Las partes de una ruta", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-recortes"],
    description: "El guion recibe una ruta como `/home/ana/playa.tar.gz` y escribe tres líneas: la carpeta (`/home/ana`), el nombre del archivo (`playa.tar.gz`) y la última extensión (`gz`).",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "% quita del final y # quita del principio.",
      "Uno solo quita lo menos posible; dos, lo más posible.",
      "La carpeta es ${ruta%/*}; el nombre, ${ruta##*/}."
    ],
    explanation: "`##*/` quita todo hasta la última barra y `##*.`, hasta el último punto.",
    solution: "ruta=\"$1\"\necho \"${ruta%/*}\"\necho \"${ruta##*/}\"\necho \"${ruta##*.}\"\n",
    tests: [
      { text: "Con /home/ana/playa.tar.gz", cmd: "bash script.sh /home/ana/playa.tar.gz", expected: "/home/ana\nplaya.tar.gz\ngz" },
      { text: "Con una carpeta que tiene puntos", cmd: "bash script.sh /web/v1.2/index.html", expected: "/web/v1.2\nindex.html\nhtml" }
    ]
  },
  {
    id: "bash-nombre-limpio", title: "De título a nombre de archivo", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-recortes"],
    description: "El guion recibe un título y escribe un nombre de archivo: en minúsculas, con guiones en lugar de espacios y terminado en `.md`. `Informe Final Enero` da `informe-final-enero.md`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "${x,,} da el valor en minúsculas.",
      "${x// /-} cambia todos los espacios por guiones.",
      "Cada cambio se guarda en la variable antes de hacer el siguiente."
    ],
    explanation: "Cada recorte devuelve un valor nuevo; guardarlo paso a paso es más claro que intentar todo junto.",
    solution: "nombre=\"${1,,}\"\nnombre=\"${nombre// /-}\"\necho \"$nombre.md\"\n",
    tests: [
      { text: "Con Informe Final Enero", cmd: "bash script.sh 'Informe Final Enero'", expected: "informe-final-enero.md" },
      { text: "Con una sola palabra", cmd: "bash script.sh NOTAS", expected: "notas.md" },
      { text: "Con muchas palabras", cmd: "bash script.sh 'A b C d E'", expected: "a-b-c-d-e.md" }
    ]
  },
  {
    id: "bash-cajas", title: "Cajas y sueltas", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-cuentas", "bash-argumentos"],
    description: "El guion recibe cuántas botellas hay y cuántas entran en cada caja. Con `bash script.sh 50 12` escribe `4 cajas y 2 sueltas`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "La división de Bash da solo la parte entera.",
      "El resto se calcula con %.",
      "$(( $1 / $2 )) y $(( $1 % $2 ))"
    ],
    explanation: "División entera y resto siempre van juntos: cuántos grupos completos y cuánto sobra.",
    solution: "echo \"$(($1 / $2)) cajas y $(($1 % $2)) sueltas\"\n",
    tests: [
      { text: "50 botellas, de a 12", cmd: "bash script.sh 50 12", expected: "4 cajas y 2 sueltas" },
      { text: "36 botellas, de a 6", cmd: "bash script.sh 36 6", expected: "6 cajas y 0 sueltas" },
      { text: "5 botellas, de a 24", cmd: "bash script.sh 5 24", expected: "0 cajas y 5 sueltas" }
    ]
  },
  {
    id: "bash-duracion", title: "Segundos en un reloj", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-cuentas", "bash-argumentos"],
    description: "El guion recibe una cantidad de segundos y la escribe como un reloj, `horas:minutos:segundos`, con dos cifras cada uno. `3725` da `01:02:05`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Una hora son 3600 segundos.",
      "Los minutos salen de lo que sobra de las horas: el resto de dividir entre 3600, dividido entre 60.",
      "printf '%02d:%02d:%02d\\n' completa con ceros."
    ],
    explanation: "Cada parte se saca del resto de la anterior, y `%02d` evita los ceros a mano.",
    solution: "s=$1\nprintf '%02d:%02d:%02d\\n' $((s / 3600)) $((s % 3600 / 60)) $((s % 60))\n",
    tests: [
      { text: "3725 segundos", cmd: "bash script.sh 3725", expected: "01:02:05" },
      { text: "59 segundos", cmd: "bash script.sh 59", expected: "00:00:59" },
      { text: "36000 segundos", cmd: "bash script.sh 36000", expected: "10:00:00" }
    ]
  },
  {
    id: "bash-que-es", title: "¿Archivo o carpeta?", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-if", "bash-argumentos"],
    description: "El guion recibe una ruta. Escribe `carpeta` si es una carpeta, `archivo` si es un archivo y `no existe` en los demás casos.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "[[ -d ruta ]] pregunta si es una carpeta y -f, si es un archivo.",
      "Son tres casos: if, elif y else.",
      "Pon \"$1\" entre comillas, por si el nombre tiene espacios."
    ],
    explanation: "Las preguntas sobre archivos son órdenes como cualquier otra: salen bien o mal, y `if` decide con eso.",
    solution: "if [[ -d \"$1\" ]]; then\n  echo \"carpeta\"\nelif [[ -f \"$1\" ]]; then\n  echo \"archivo\"\nelse\n  echo \"no existe\"\nfi\n",
    tests: [
      { text: "Con src", cmd: "bash script.sh src", expected: "carpeta" },
      { text: "Con notas.txt", cmd: "bash script.sh notas.txt", expected: "archivo" },
      { text: "Con nada.txt", cmd: "bash script.sh nada.txt", expected: "no existe" },
      { text: "Con un nombre con espacios", cmd: "bash script.sh 'mi nota.txt'", files: { "mi nota.txt": "hola\n" }, expected: "archivo" }
    ]
  },
  {
    id: "bash-nota-letra", title: "Aprobado o no", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-if"],
    description: "El guion recibe una nota del 0 al 10. Escribe `excelente` si es 9 o más, `aprobado` si es 6 o más, y `a repasar` si es menor.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Para comparar números: -ge es mayor o igual.",
      "También sirven los dobles paréntesis: (( $1 >= 9 )).",
      "Empieza por el caso más alto: el primero que se cumple gana."
    ],
    explanation: "Con `>` dentro de `[[ ]]` se compararían como textos y el 10 quedaría antes que el 9.",
    solution: "if (($1 >= 9)); then\n  echo \"excelente\"\nelif (($1 >= 6)); then\n  echo \"aprobado\"\nelse\n  echo \"a repasar\"\nfi\n",
    tests: [
      { text: "Con 10", cmd: "bash script.sh 10", expected: "excelente" },
      { text: "Con 9", cmd: "bash script.sh 9", expected: "excelente" },
      { text: "Con 6", cmd: "bash script.sh 6", expected: "aprobado" },
      { text: "Con 5", cmd: "bash script.sh 5", expected: "a repasar" }
    ]
  },
  {
    id: "bash-respaldar-uno", title: "Copiar con cuidado", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-if", "bash-argumentos"],
    description: "El guion recibe un archivo y hace una copia con `.bak` al final. Si sale bien, escribe `copiado`. Si el archivo no existe, escribe `no existe` **por la salida de errores** y termina con código `1`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Comprueba primero si existe, y detente si no.",
      "[[ ! -f \"$1\" ]] es «no es un archivo».",
      "Un mensaje va a los errores con >&2, y exit 1 termina el guion."
    ],
    explanation: "Comprobar al principio y salir deja el resto del guion sin anidar. El código 1 le avisa a quien lo llamó.",
    solution: "if [[ ! -f \"$1\" ]]; then\n  echo \"no existe\" >&2\n  exit 1\nfi\ncp \"$1\" \"$1.bak\"\necho \"copiado\"\n",
    tests: [
      { text: "Copia notas.txt", cmd: "bash script.sh notas.txt; wc -l < notas.txt.bak", expected: "copiado\n4" },
      { text: "Si no existe, sale con código 1", cmd: "bash script.sh nada.txt 2> /dev/null; echo $?", expected: "1" },
      { text: "El mensaje va por la salida de errores", cmd: "bash script.sh nada.txt 2>&1 > /dev/null", expected: "no existe" }
    ]
  },
  {
    id: "bash-tipo-archivo", title: "¿De qué tipo es?", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-case", "bash-argumentos"],
    description: "El guion recibe un nombre de archivo. Escribe `imagen` si termina en `.jpg` o `.png`, `video` si termina en `.mp4`, y `otro` en los demás casos.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "case compara un valor con patrones.",
      "Varios patrones en un caso se separan con |.",
      "El caso *) va al final y atrapa lo demás."
    ],
    explanation: "`case` entiende los mismos comodines que los nombres de archivo, y se lee mejor que una fila de `elif`.",
    solution: "case \"$1\" in\n  *.jpg|*.png) echo \"imagen\" ;;\n  *.mp4) echo \"video\" ;;\n  *) echo \"otro\" ;;\nesac\n",
    tests: [
      { text: "playa.jpg", cmd: "bash script.sh playa.jpg", expected: "imagen" },
      { text: "logo.v2.png", cmd: "bash script.sh logo.v2.png", expected: "imagen" },
      { text: "clase.mp4", cmd: "bash script.sh clase.mp4", expected: "video" },
      { text: "jpg.txt", cmd: "bash script.sh jpg.txt", expected: "otro" }
    ]
  },
  {
    id: "bash-confirmar", title: "¿Seguro?", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-case"],
    stdin: ["no"],
    description: "El guion lee una línea. Si empieza con `s` o `S`, borra `notas.txt` y escribe `borrado`. Con cualquier otra respuesta escribe `cancelado` y no borra nada.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "read -r resp guarda la línea en resp.",
      "[sS]* es cualquier cosa que empiece con s, mayúscula o minúscula.",
      "Lo que no es un sí, es un no: ese es el caso *)."
    ],
    explanation: "Ante algo que no se puede deshacer, lo seguro es lo que pasa por defecto.",
    solution: "read -r resp\ncase \"$resp\" in\n  [sS]*) rm notas.txt; echo \"borrado\" ;;\n  *) echo \"cancelado\" ;;\nesac\n",
    tests: [
      { text: "Si escriben «Sí»", cmd: "bash script.sh; ls notas.txt 2> /dev/null", stdin: ["Sí"], expected: "borrado" },
      { text: "Si escriben «s»", cmd: "bash script.sh", stdin: ["s"], expected: "borrado" },
      { text: "Si escriben «no»", cmd: "bash script.sh; ls notas.txt", stdin: ["no"], expected: "cancelado\nnotas.txt" },
      { text: "Si no escriben nada", cmd: "bash script.sh; ls notas.txt", stdin: [""], expected: "cancelado\nnotas.txt" }
    ]
  },
  {
    id: "bash-tabla", title: "Una tabla de multiplicar", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-for", "bash-cuentas"],
    description: "El guion recibe un número y escribe su tabla del 1 al 5: `7 x 1 = 7`, `7 x 2 = 14`…",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "for recorre una lista, y {1..5} escribe los números.",
      "La cuenta va en $(( )).",
      "Dentro del bucle, un echo con el número, la vuelta y el resultado."
    ],
    explanation: "`{1..5}` sirve porque los límites son fijos. Con un límite en una variable haría falta `seq` o `for (( ))`.",
    solution: "for i in {1..5}; do\n  echo \"$1 x $i = $(($1 * i))\"\ndone\n",
    tests: [
      { text: "La del 7", cmd: "bash script.sh 7", expected: "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35" },
      { text: "La del 3", cmd: "bash script.sh 3", expected: "3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15" }
    ]
  },
  {
    id: "bash-cambiar-extension", title: "Cambiar la extensión", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-for", "bash-recortes"],
    files: {"a.jpeg": "a", "mi gato.jpeg": "gato", "foto.2026.jpeg": "foto"},
    description: "Cambia el nombre de todos los `.jpeg` de esta carpeta a `.jpg`. Alguno tiene espacios en el nombre.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "Recorre los archivos con un comodín.",
      "${f%.jpeg} es el nombre sin ese final.",
      "Las comillas alrededor de las variables salvan los nombres con espacios."
    ],
    explanation: "El comodín da nombres enteros y las comillas los mantienen así hasta llegar a `mv`.",
    solution: "for f in *.jpeg; do\n  mv \"$f\" \"${f%.jpeg}.jpg\"\ndone\n",
    tests: [
      { text: "Están los tres .jpg", run: "return bash.existe('a.jpg') && bash.existe('mi gato.jpg') && bash.existe('foto.2026.jpg');", expected: true },
      { text: "No queda ningún .jpeg", run: "return bash.archivos().filter(p => p.endsWith('.jpeg')).length;", expected: 0 },
      { text: "Cada uno conserva lo que tenía", run: "return bash.leer('mi gato.jpg');", expected: "gato" }
    ]
  },
  {
    id: "bash-mayor-de-todos", title: "El mayor de todos", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-for", "bash-if"],
    description: "El guion recibe varios números enteros y escribe el mayor. Pueden ser negativos.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Recorre \"$@\" con un for.",
      "Guarda el mayor encontrado hasta ahora en una variable.",
      "Empieza con el primero, $1, y no con 0: así también funciona si todos son negativos."
    ],
    explanation: "Empezar por el primer dato, y no por 0, es lo que hace que funcione con negativos.",
    solution: "mayor=$1\nfor n in \"$@\"; do\n  if ((n > mayor)); then\n    mayor=$n\n  fi\ndone\necho \"$mayor\"\n",
    tests: [
      { text: "Con 3 15 9", cmd: "bash script.sh 3 15 9", expected: "15" },
      { text: "Con 100 20", cmd: "bash script.sh 100 20", expected: "100" },
      { text: "Con -8 -3 -10", cmd: "bash script.sh -8 -3 -10", expected: "-3" },
      { text: "Con uno solo", cmd: "bash script.sh 4", expected: "4" }
    ]
  },
  {
    id: "bash-cuenta-regresiva", title: "Cuenta regresiva", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-while", "bash-cuentas"],
    description: "El guion recibe un número y cuenta hacia atrás hasta 1, uno por línea. Al final escribe `¡Despegue!`. Con 0, solo la última línea.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Repite mientras el número sea mayor que 0.",
      "((n--)) le resta uno.",
      "El mensaje final va después de done."
    ],
    explanation: "Algo tiene que cambiar en cada vuelta para que la condición deje de cumplirse: aquí, `((n--))`.",
    solution: "n=$1\nwhile ((n > 0)); do\n  echo \"$n\"\n  ((n--))\ndone\necho \"¡Despegue!\"\n",
    tests: [
      { text: "Con 3", cmd: "bash script.sh 3", expected: "3\n2\n1\n¡Despegue!" },
      { text: "Con 1", cmd: "bash script.sh 1", expected: "1\n¡Despegue!" },
      { text: "Con 0", cmd: "bash script.sh 0", expected: "¡Despegue!" }
    ]
  },
  {
    id: "bash-leer-csv", title: "Avisos desde un CSV", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-while", "bash-if"],
    files: {"stock.csv": "pan,2\nleche,8\nmiel de abeja,0\nte,5\n"},
    description: "Recorre `stock.csv` (`producto,cantidad`, sin encabezado) y, por cada producto con **menos de 5**, escribe `Comprar pan: quedan 2`. Al final escribe cuántos hay que comprar: `Total: 1`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "while IFS=, read -r p c reparte cada línea en dos variables.",
      "El archivo entra después de done, con <.",
      "Cuenta en una variable. Con una tubería delante del while se perdería: por eso conviene <."
    ],
    explanation: "`IFS=,` parte la línea solo para ese `read`, y `done < archivo` mantiene el bucle en el mismo guion, con sus variables.",
    solution: "n=0\nwhile IFS=, read -r p c; do\n  if ((c < 5)); then\n    echo \"Comprar $p: quedan $c\"\n    ((n++))\n  fi\ndone < stock.csv\necho \"Total: $n\"\n",
    tests: [
      { text: "Con stock.csv", cmd: "bash script.sh", expected: "Comprar pan: quedan 2\nComprar miel de abeja: quedan 0\nTotal: 2" },
      { text: "Si no falta nada", cmd: "bash script.sh", files: { "stock.csv": "pan,5\nte,9\n" }, expected: "Total: 0" }
    ]
  },
  {
    id: "bash-sumar-hasta-fin", title: "Sumar hasta que digan fin", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-while", "bash-cuentas"],
    stdin: ["5", "10", "fin"],
    description: "El guion lee un número por línea y los suma. Cuando llega la palabra `fin`, o no hay más líneas, escribe la suma. Las líneas vacías se saltan.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "while read -r x repite mientras haya líneas.",
      "break termina el bucle y continue pasa a la vuelta siguiente.",
      "[[ -z \"$x\" ]] es «está vacía»."
    ],
    explanation: "`read` falla al terminar la entrada, así que el mismo `while` cubre los dos finales.",
    solution: "total=0\nwhile read -r x; do\n  [[ -z \"$x\" ]] && continue\n  [[ \"$x\" == fin ]] && break\n  ((total += x))\ndone\necho \"$total\"\n",
    tests: [
      { text: "Con 5, 10 y fin", cmd: "bash script.sh", stdin: ["5", "10", "fin"], expected: "15" },
      { text: "Lo que viene después de fin no cuenta", cmd: "bash script.sh", stdin: ["7", "fin", "100"], expected: "7" },
      { text: "Con líneas vacías y sin fin", cmd: "bash script.sh", stdin: ["1", "", "2", "3"], expected: "6" }
    ]
  },
  {
    id: "bash-func-par", title: "¿Es par?", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-funciones", "bash-if"],
    description: "Escribe una función `es_par` que salga bien si su número es par y mal si no lo es, **sin escribir nada**. Úsala para mostrar los números pares entre los que recibe el guion, uno por línea.",
    starter: "# Tu guion se guarda en script.sh\nes_par() {\n  \n}\n",
    hints: [
      "Una función devuelve el código de su última orden.",
      "(( $1 % 2 == 0 )) sale bien si el resto es 0.",
      "En el bucle: if es_par \"$n\"; then…"
    ],
    explanation: "Una función que solo responde sí o no se usa en un `if` como cualquier comando.",
    solution: "es_par() { (($1 % 2 == 0)); }\nfor n in \"$@\"; do\n  if es_par \"$n\"; then\n    echo \"$n\"\n  fi\ndone\n",
    tests: [
      { text: "Con 1 2 3 4", cmd: "bash script.sh 1 2 3 4", expected: "2\n4" },
      { text: "Con 0 7", cmd: "bash script.sh 0 7", expected: "0" },
      { text: "es_par responde sin escribir", cmd: "source script.sh; es_par 8 && echo sí; es_par 5 || echo no", expected: "sí\nno" }
    ]
  },
  {
    id: "bash-func-repetir", title: "Una línea a medida", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-funciones", "bash-while"],
    description: "Escribe una función `repetir` que reciba un texto y un número, y escriba el texto repetido esa cantidad de veces en una sola línea: `repetir = 5` da `=====`. Con sus propias variables en `local`, para no pisar las del guion.",
    starter: "# Tu guion se guarda en script.sh\nrepetir() {\n  \n}\nrepetir = 5\n",
    hints: [
      "Junta el texto en una variable que empieza vacía.",
      "En cada vuelta: salida+=\"$1\".",
      "for ((i = 0; i < $2; i++)) repite las veces que pidan. Pon i y salida en local."
    ],
    explanation: "Sin `local`, la función cambiaría la `i` de quien la llama, y ese bucle se volvería loco.",
    solution: "repetir() {\n  local salida=\"\" i\n  for ((i = 0; i < $2; i++)); do\n    salida+=\"$1\"\n  done\n  echo \"$salida\"\n}\nrepetir = 5\n",
    tests: [
      { text: "repetir = 5", cmd: "source script.sh > /dev/null; repetir = 5", expected: "=====" },
      { text: "repetir ab 3", cmd: "source script.sh > /dev/null; repetir ab 3", expected: "ababab" },
      { text: "No cambia la i de quien la llama", cmd: "source script.sh > /dev/null; i=99; salida=mía; repetir x 2; echo \"$i $salida\"", expected: "xx\n99 mía" }
    ]
  },
  {
    id: "bash-array-largos", title: "Solo las largas", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-arrays", "bash-recortes"],
    description: "El guion recibe palabras. Guarda en una lista las que tienen **más de 4 letras** y escribe cuántas son y cuáles: `2: lunes martes`. Si no hay ninguna, `0:` y nada más.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "Una lista vacía es largas=().",
      "${#p} es el largo de una palabra, y largas+=(\"$p\") agrega una.",
      "${#largas[@]} es cuántas hay y ${largas[*]} las escribe separadas por espacios."
    ],
    explanation: "`${#p}` es el largo de un texto y `${#lista[@]}`, el de una lista: se parecen, pero cuentan cosas distintas.",
    solution: "largas=()\nfor p in \"$@\"; do\n  if ((${#p} > 4)); then\n    largas+=(\"$p\")\n  fi\ndone\necho \"${#largas[@]}: ${largas[*]}\"\n",
    tests: [
      { text: "Con sol lunes mar martes", cmd: "bash script.sh sol lunes mar martes", expected: "2: lunes martes" },
      { text: "Con ninguna larga", cmd: "bash script.sh pan sal", expected: "0:" },
      { text: "Una de 4 letras no cuenta", cmd: "bash script.sh luna", expected: "0:" }
    ]
  },
  {
    id: "bash-votos", title: "Contar votos", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-arrays", "bash-while"],
    files: {"votos.txt": "leo\nana\neva\nana\nleo\nana\n"},
    description: "`votos.txt` tiene un nombre por línea. Cuenta los votos de cada uno y escríbelos en orden alfabético: `ana: 3`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "declare -A votos crea una lista con claves de texto.",
      "Al leer cada línea: ((votos[$n]++)).",
      "Recorre las claves, \"${!votos[@]}\", y pasa lo que escribe el bucle por sort: done | sort"
    ],
    explanation: "Es lo mismo que `sort | uniq -c`, pero con los totales guardados para seguir usándolos.",
    solution: "declare -A votos\nwhile read -r n; do\n  ((votos[$n]++))\ndone < votos.txt\nfor n in \"${!votos[@]}\"; do\n  echo \"$n: ${votos[$n]}\"\ndone | sort\n",
    tests: [
      { text: "Con votos.txt", cmd: "bash script.sh", expected: "ana: 3\neva: 1\nleo: 2" },
      { text: "Con otros votos", cmd: "bash script.sh", files: { "votos.txt": "sol\nteo\nsol\n" }, expected: "sol: 2\nteo: 1" }
    ]
  },
  {
    id: "bash-estricto", title: "Que no siga si algo falla", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-seguro"],
    files: {"notas.txt": "no me borres\n"},
    description: "Este guion borra los `.txt` de la carpeta `viejos`. Si `viejos` no existe, `cd` falla y… borra los de la carpeta donde estás. Arréglalo para que se **detenga** en ese caso, sin borrar nada.",
    starter: "cd viejos\nrm *.txt\necho \"limpio\"\n",
    hints: [
      "Por defecto, un guion sigue aunque una orden falle.",
      "set -e lo detiene en el primer fallo.",
      "También sirve decir qué hacer si falla: cd viejos || exit 1"
    ],
    explanation: "`cd` sin comprobar, seguido de `rm`, es uno de los accidentes más conocidos de la terminal.",
    solution: "set -e\ncd viejos\nrm *.txt\necho \"limpio\"\n",
    tests: [
      { text: "Si viejos existe, los borra", cmd: "bash script.sh; ls viejos", files: { "viejos/a.txt": "a", "viejos/foto.jpg": "f" }, expected: "limpio\nfoto.jpg" },
      { text: "Si no existe, notas.txt se salva", cmd: "bash script.sh 2> /dev/null; ls notas.txt", expected: "notas.txt" },
      { text: "Y termina con un código distinto de 0", cmd: "bash script.sh 2> /dev/null || echo falló", expected: "falló" }
    ]
  },
  {
    id: "bash-limpiar-siempre", title: "Que no quede nada tirado", topic: "Bash / Linux", difficulty: "Difícil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-seguro", "bash-argumentos"],
    description: "El guion recibe un archivo, guarda sus líneas ordenadas y sin repetir en un archivo temporal `orden.tmp`, y escribe cuántas quedaron. Pase lo que pase, al terminar `orden.tmp` **no tiene que existir**. Si el archivo recibido no existe, tiene que salir con un código distinto de 0.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "trap ejecuta algo al terminar, salga bien o mal.",
      "Escríbelo al principio: trap 'rm -f orden.tmp' EXIT",
      "Con set -e, el guion se detiene si sort no encuentra el archivo."
    ],
    explanation: "Con `trap ... EXIT` la limpieza se escribe una vez y vale para todas las salidas, también las que no previste.",
    solution: "set -e\ntrap 'rm -f orden.tmp' EXIT\nsort -u \"$1\" > orden.tmp\nwc -l < orden.tmp\n",
    tests: [
      { text: "Con notas.txt", cmd: "bash script.sh notas.txt; ls *.tmp 2> /dev/null", expected: "3" },
      { text: "Si no existe, falla", cmd: "bash script.sh nada.txt 2> /dev/null || echo falló", expected: "falló" },
      { text: "Y tampoco deja el temporal", cmd: "bash script.sh nada.txt > /dev/null 2>&1; ls | grep -c tmp", expected: "0" }
    ]
  },
  {
    id: "bash-opciones", title: "Un comando con opciones", topic: "Bash / Linux", difficulty: "Difícil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-seguro", "bash-case"],
    description: "Escribe un guion que muestre las primeras líneas de un archivo, con dos opciones: `-n 2` elige cuántas (si falta, 1) y `-m` las pasa a mayúsculas. `bash script.sh -m -n 2 notas.txt`",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "getopts \"n:m\" op lee las opciones; los dos puntos dicen que n lleva un valor, que queda en $OPTARG.",
      "Después del bucle, shift $((OPTIND - 1)) las quita, y $1 es el archivo.",
      "Guarda en una variable si pidieron mayúsculas y decide al final."
    ],
    explanation: "`getopts` acepta las opciones en cualquier orden y juntas, como los comandos de siempre.",
    solution: "n=1\nmayus=no\nwhile getopts \"n:m\" op; do\n  case \"$op\" in\n    n) n=\"$OPTARG\" ;;\n    m) mayus=si ;;\n    *) exit 1 ;;\n  esac\ndone\nshift $((OPTIND - 1))\nif [[ \"$mayus\" == si ]]; then\n  head -n \"$n\" \"$1\" | tr a-z A-Z\nelse\n  head -n \"$n\" \"$1\"\nfi\n",
    tests: [
      { text: "Sin opciones, una línea", cmd: "bash script.sh notas.txt", expected: "revisar pruebas" },
      { text: "Con -n 2", cmd: "bash script.sh -n 2 notas.txt", expected: "revisar pruebas\nactualizar estilos" },
      { text: "Con -m -n 2", cmd: "bash script.sh -m -n 2 notas.txt", expected: "REVISAR PRUEBAS\nACTUALIZAR ESTILOS" },
      { text: "En otro orden", cmd: "bash script.sh -n 1 -m notas.txt", expected: "REVISAR PRUEBAS" }
    ]
  },
  {
    id: "bash-respaldo-tar", title: "Un respaldo comprimido", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-tar", "bash-argumentos"],
    description: "El guion recibe una carpeta y guarda todo lo que tiene en `NOMBRE.tar.gz`, dentro de `respaldos` (créala si hace falta). Después escribe cuántas cosas tiene el respaldo, contando la carpeta. Con `src` crea `respaldos/src.tar.gz` y escribe `3`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "mkdir -p no falla si la carpeta ya existe.",
      "tar -czf archivo carpeta crea el respaldo.",
      "tar -tzf lo lista sin sacarlo: cuenta esas líneas."
    ],
    explanation: "Listar el respaldo después de crearlo es una comprobación barata: dice que se puede leer y qué tiene.",
    solution: "mkdir -p respaldos\ntar -czf \"respaldos/$1.tar.gz\" \"$1\"\ntar -tzf \"respaldos/$1.tar.gz\" | wc -l\n",
    tests: [
      { text: "Con src", cmd: "bash script.sh src", expected: "3" },
      { text: "El respaldo se puede sacar", cmd: "bash script.sh logs > /dev/null; mkdir x; tar -xzf respaldos/logs.tar.gz -C x; wc -l < x/logs/app.log", expected: "6" },
      { text: "Funciona dos veces seguidas", cmd: "bash script.sh src > /dev/null; bash script.sh datos; ls respaldos", expected: "2\ndatos.tar.gz\nsrc.tar.gz" }
    ]
  },
  {
    id: "bash-configurar-terminal", title: "Tu terminal, a tu gusto", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-variables", "bash-salidas"],
    description: "Agrega a `~/.bashrc`, **sin borrar lo que ya tiene**, un alias `ll` para `ls -l` y la variable exportada `EDITOR` con el valor `nano`.",
    starter: "# Escribe aquí tus órdenes\n",
    hints: [
      "Agregar sin borrar es con >>.",
      "Un alias se escribe alias nombre='orden'.",
      "Para guardar comillas simples, pon todo el texto entre comillas dobles."
    ],
    explanation: "`.bashrc` se ejecuta cada vez que abres la terminal: lo que pongas ahí queda para siempre.",
    solution: "echo \"alias ll='ls -l'\" >> ~/.bashrc\necho \"export EDITOR=nano\" >> ~/.bashrc\n",
    tests: [
      { text: "Conserva la primera línea", run: "return (bash.leer('~/.bashrc') || '').startsWith('# Se ejecuta al abrir la terminal');", expected: true },
      { text: "Tiene el alias", run: "return /^alias ll=(['\"])ls -l\\1$/m.test(bash.leer('~/.bashrc') || '');", expected: true },
      { text: "Exporta EDITOR", run: "return /^export EDITOR=(['\"]?)nano\\1$/m.test(bash.leer('~/.bashrc') || '');", expected: true }
    ]
  },
  {
    id: "bash-instalado", title: "¿Está instalado?", topic: "Bash / Linux", difficulty: "Media", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["bash-if", "bash-for"],
    description: "El guion recibe nombres de programas. Por cada uno escribe `grep: sí` si se puede usar, o `grep: falta` si no. Si falta alguno, termina con código `1`.",
    starter: "# Tu guion se guarda en script.sh\n",
    hints: [
      "command -v nombre sale bien si existe, pero escribe su ruta: mándala a /dev/null.",
      "Recorre los nombres con for.",
      "Anota en una variable si faltó alguno y termina con exit y ese valor."
    ],
    explanation: "Comprobar al principio lo que hace falta evita que un guion se rompa por la mitad.",
    solution: "estado=0\nfor p in \"$@\"; do\n  if command -v \"$p\" > /dev/null; then\n    echo \"$p: sí\"\n  else\n    echo \"$p: falta\"\n    estado=1\n  fi\ndone\nexit \"$estado\"\n",
    tests: [
      { text: "Con grep y sed", cmd: "bash script.sh grep sed; echo $?", expected: "grep: sí\nsed: sí\n0" },
      { text: "Con uno que no existe", cmd: "bash script.sh awk zzz; echo $?", expected: "awk: sí\nzzz: falta\n1" },
      { text: "Aunque falte el primero", cmd: "bash script.sh zzz awk; echo $?", expected: "zzz: falta\nawk: sí\n1" }
    ]
  }
]);
