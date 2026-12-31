"use strict";
/* Ejercicios de Terminal Linux / Bash ejecutados 100% offline (bash.js). */

EXERCISES.push(...[
  {
    id: "bash-estructura", title: "Crear carpetas y archivos", topic: "Bash / Linux", difficulty: "Fácil", lang: "bash", base: "proyecto", fn: "", example: "",
    conceptos: ["buscar", "acumular"],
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
    conceptos: ["buscar", "textos-recorrer"],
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
    conceptos: ["acumular", "buscar"],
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
    conceptos: ["arrays-sort", "set"],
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
    conceptos: ["textos-separar", "buscar"],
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
    conceptos: ["buscar", "condiciones"],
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
  }
]);
