"use strict";
/* Bash en el editor: los colores, lo que se sugiere al escribir y la sangría.
   Sugiere según el lugar: comandos al empezar una orden, las opciones del comando después de un
   guion, variables después de $ y los archivos del ejercicio en lo demás. */

// Comando: [qué hace, { opción: qué cambia }].
const BASH_DOCS = {
  ls: ["Muestra qué hay en una carpeta.", { "-l": "Con permisos, tamaño y fecha.", "-a": "También los ocultos.", "-h": "Tamaños fáciles de leer.", "-t": "Los más nuevos primero.", "-R": "También lo de dentro.", "-d": "La carpeta, no su contenido." }],
  cd: ["Entra en una carpeta. Sin nada, vuelve a tu carpeta personal.", {}], pwd: ["Dice en qué carpeta estás.", {}],
  mkdir: ["Crea una carpeta.", { "-p": "Crea también las que falten; si existe, no da error." }], touch: ["Crea un archivo vacío.", {}],
  cp: ["Copia un archivo: cp origen destino.", { "-r": "Una carpeta con todo lo que tiene." }], mv: ["Mueve o cambia el nombre: mv origen destino.", {}],
  rm: ["Borra, sin papelera.", { "-r": "Una carpeta con todo lo que tiene.", "-f": "Sin quejarse si no existe." }], rmdir: ["Borra una carpeta vacía.", {}], ln: ["Crea un enlace.", { "-s": "Enlace simbólico: apunta a una ruta." }],
  cat: ["Muestra archivos enteros, uno detrás de otro.", { "-n": "Con número de línea." }], head: ["Las primeras líneas.", { "-n": "Cuántas líneas." }], tail: ["Las últimas líneas.", { "-n": "Cuántas; con +2, desde la segunda." }],
  less: ["Muestra un archivo por páginas.", {}], wc: ["Cuenta líneas, palabras y letras.", { "-l": "Solo líneas.", "-w": "Solo palabras.", "-c": "Solo bytes." }], nl: ["Muestra un archivo con sus líneas numeradas.", {}],
  echo: ["Escribe un texto.", { "-n": "Sin salto de línea al final.", "-e": "Entiende \\n y \\t." }], printf: ["Escribe con formato: printf '%s\\n' \"$x\".", {}], tee: ["Guarda en un archivo y también muestra.", { "-a": "Agrega al final." }],
  grep: ["Muestra las líneas que contienen un texto.", { "-i": "Sin distinguir mayúsculas.", "-v": "Las que no lo contienen.", "-n": "Con número de línea.", "-c": "Solo cuántas son.", "-r": "En todos los archivos de una carpeta.", "-l": "Solo el nombre de los archivos.", "-o": "Solo la parte que coincide.", "-E": "Patrones extendidos: +, |, ().", "-q": "No muestra nada: sirve para un if.", "-w": "La palabra completa." }],
  sed: ["Cambia textos línea por línea: sed 's/antes/después/'.", { "-i": "Guarda el cambio en el archivo.", "-n": "Muestra solo lo que pidas con p.", "-E": "Patrones extendidos: +, |, ()." }],
  awk: ["Trabaja con columnas: awk '{print $1}'.", { "-F": "Qué separa las columnas.", "-v": "Le pasa una variable." }],
  sort: ["Ordena líneas.", { "-n": "Como números.", "-r": "Al revés.", "-u": "Sin repetidas.", "-k": "Por qué columna.", "-t": "Qué separa las columnas." }], uniq: ["Quita líneas repetidas seguidas.", { "-c": "Con cuántas veces aparece.", "-d": "Solo las repetidas." }],
  cut: ["Saca columnas.", { "-d": "Qué separa las columnas.", "-f": "Cuáles columnas.", "-c": "Qué letras." }], tr: ["Cambia unas letras por otras.", { "-d": "Las borra.", "-s": "Junta las repetidas." }], paste: ["Une archivos lado a lado.", { "-d": "Con qué se separan.", "-s": "Todas las líneas en una." }],
  column: ["Alinea columnas.", { "-t": "En forma de tabla.", "-s": "Qué separa las columnas." }], diff: ["Muestra en qué se diferencian dos archivos.", { "-u": "Con el formato de Git." }], comm: ["Compara dos archivos ordenados.", { "-12": "Solo lo que está en los dos." }], rev: ["Escribe cada línea al revés.", {}], tac: ["Muestra un archivo desde el final.", {}],
  find: ["Busca archivos en una carpeta y en las de dentro.", { "-name": "Por nombre: '*.txt'.", "-iname": "Por nombre, sin distinguir mayúsculas.", "-type": "f, archivos; d, carpetas.", "-size": "Por tamaño: +1M.", "-mtime": "Por días desde el último cambio.", "-exec": "Ejecuta algo con cada uno: -exec cmd {} \\;", "-maxdepth": "Hasta qué nivel.", "-empty": "Los vacíos." }], xargs: ["Convierte líneas en datos para otro comando.", { "-n": "Cuántos por vez.", "-I": "En qué lugar van: -I {}.", "-0": "Separados por un nulo." }],
  jq: ["Lee JSON: jq '.nombre'.", { "-r": "Textos sin comillas.", "-c": "Todo en una línea." }], chmod: ["Cambia los permisos.", { "-R": "También lo de dentro." }], stat: ["Datos de un archivo.", { "-c": "Con qué formato: %a, permisos; %s, tamaño." }], file: ["Dice qué clase de archivo es.", {}], tree: ["Dibuja las carpetas como un árbol.", {}], du: ["Cuánto ocupa.", { "-s": "Solo el total.", "-h": "Fácil de leer." }],
  tar: ["Empaqueta o saca archivos.", { "-czf": "Crea un .tar.gz.", "-xzf": "Saca todo de un .tar.gz.", "-tzf": "Muestra qué tiene." }], basename: ["El nombre, sin la carpeta.", {}], dirname: ["La carpeta, sin el nombre.", {}], realpath: ["La ruta completa.", {}],
  seq: ["Escribe números seguidos: seq 1 10.", { "-s": "Con qué se separan." }], date: ["La fecha: date +%Y-%m-%d.", { "-d": "Otra fecha." }], sleep: ["Espera esos segundos.", {}], mktemp: ["Crea un archivo temporal.", { "-d": "Una carpeta." }], which: ["Dónde está un programa.", {}], bash: ["Ejecuta un guion.", { "-c": "Ejecuta un texto.", "-n": "Solo comprueba si está bien escrito." }], env: ["Muestra las variables de entorno.", {}], timeout: ["Corta un comando si tarda.", {}],
  read: ["Lee una línea y la guarda en una variable.", { "-r": "Respeta las barras invertidas.", "-p": "Con una pregunta antes.", "-s": "Sin mostrar lo que se escribe.", "-a": "En un array." }], mapfile: ["Guarda líneas en un array.", { "-t": "Sin los saltos de línea." }], test: ["Comprueba una condición, como [ ].", {}], set: ["Cambia cómo se comporta el guion.", { "-e": "Se detiene si algo falla.", "-u": "Una variable sin valor es un error.", "-x": "Muestra cada orden.", "-o": "pipefail: una tubería falla si falla una parte." }], trap: ["Ejecuta algo al terminar: trap limpiar EXIT.", {}], getopts: ["Lee opciones como -n 5.", {}],
  export: ["La variable llega también a otros programas.", {}], local: ["Una variable solo de esta función.", {}], declare: ["Declara una variable.", { "-A": "Con claves de texto.", "-a": "Una lista.", "-i": "Un número entero.", "-r": "Que no cambia." }], source: ["Ejecuta un archivo en este mismo guion.", {}], shift: ["Descarta el primer argumento.", {}], alias: ["Un nombre corto para una orden.", {}], unset: ["Borra una variable.", {}], exit: ["Termina el guion: 0 es que salió bien.", {}], return: ["Termina la función.", {}], break: ["Sale del bucle.", {}], continue: ["Pasa a la vuelta siguiente.", {}]
};
const BASH_SNIPPETS = [
  ["if", "if [[ $ ]]; then\n  \nfi", "Hace algo solo si se cumple."], ["elif", "elif [[ $ ]]; then\n  ", "Otra condición."], ["else", "else\n  $", "Si no se cumplió nada."],
  ["for", "for $ in ; do\n  \ndone", "Repite con cada elemento."], ["while", "while $; do\n  \ndone", "Repite mientras se cumpla."], ["until", "until $; do\n  \ndone", "Repite hasta que se cumpla."],
  ["while read", "while read -r linea; do\n  $\ndone < archivo.txt", "Lee un archivo línea por línea."], ["case", "case \"$\" in\n  a) ;;\n  *) ;;\nesac", "Elige según un valor."],
  ["funcion", "$() {\n  local x=\"$1\"\n}", "Una función."], ["#!", "#!/usr/bin/env bash\nset -euo pipefail\n\n$", "El principio de un guion seguro."]
];
const BASH_CONTROL = new Set("if then elif else fi for while until do done case esac in select function time".split(" ")), BASH_KEYWORDS = new Set("local export readonly declare typeset set unset shift return exit break continue source trap alias".split(" "));
const BASH_SPECIAL = { "#": "Cuántos argumentos hay.", "@": "Todos los argumentos.", "?": "0 si la última orden salió bien.", 1: "El primer argumento.", 2: "El segundo argumento.", 0: "El nombre del guion.", "$": "El número de este proceso." };

// Las piezas de un guion: { type, text, at }.
function splitBash(code) {
  const token = /(?<comment>(?<=^|[\s;])#[^\n]*)|(?<space>[ \t]+)|(?<line>\n)|(?<single>\$?'(?:[^'])*'?)|(?<double>"(?:[^"\\]|\\[^])*"?)|(?<sub>\$\(\(?|\)\)?)|(?<variable>\$\{[^}\n]*\}?|\$(?:\w+|[#@*?$!-]))|(?<option>(?<=\s)--?[a-zA-Z][\w-]*)|(?<sign>&&|\|\||;;|\d?>>?(?:&\d)?|<<<|<<-?|<|[|;&(){}!=]|\[\[?|\]\]?)|(?<word>[^\s"'$|;&<>()={}[\]]+)|(?<other>[^])/gmu;
  const parts = [];
  let start = true; // ¿Aquí empieza una orden?
  for (const { 0: text, index, groups } of code.matchAll(token)) {
    const kind = Object.keys(groups).find(k => groups[k] !== undefined), add = (type, piece = text, at = index) => parts.push({ type, text: piece, at });
    if (kind === "comment") add("comment");
    else if (kind === "space" || kind === "line") { add("space"); if (kind === "line") start = true; }
    else if (kind === "single") { add("string"); start = false; }
    else if (kind === "double") {
      // Las variables siguen funcionando entre comillas dobles: se ven.
      let at = 0;
      for (const m of text.matchAll(/\\.|\$\{[^}]*\}|\$(?:\w+|[#@*?])/g)) {
        if (m[0][0] === "\\") continue;
        if (m.index > at) add("string", text.slice(at, m.index), index + at);
        add("variable", m[0], index + m.index);
        at = m.index + m[0].length;
      }
      if (at < text.length) add("string", text.slice(at), index + at);
      start = false;
    } else if (kind === "sub") { add("operator"); start = text === "$("; }
    else if (kind === "variable") { add("variable"); start = false; }
    else if (kind === "option") add("prop");
    else if (kind === "sign") { add("operator"); start = /^(?:&&|\|\||;;|[|;&({!])$/.test(text) || (start && /^[)}]$/.test(text)); }
    else if (kind === "word") {
      const next = code.slice(index + text.length), control = BASH_CONTROL.has(text) && (start || /^(?:in|do|then)$/.test(text));
      if (control) { add("control"); start = /^(?:if|then|elif|else|while|until|do|time)$/.test(text); continue; }
      if (start && /^\+?=|^\[[^\]\n]*\]\+?=/.test(next)) { add("variable"); continue; } // nombre=valor
      if (/^\d+$/.test(text)) { add("number"); start = false; continue; }
      add(!start ? "other" : BASH_KEYWORDS.has(text) ? "keyword" : "call");
      start = false;
    } else add("other");
  }
  return parts;
}
const insideBashText = (code, pos) => {
  const here = splitBash(code).find(p => p.at < pos && p.at + p.text.length >= pos);
  return !!here && ((here.type === "comment") || (here.type === "string" && (pos < here.at + here.text.length || !/["']$/.test(here.text) || here.text.length < 2)));
};

// Los archivos con los que empieza, y los que el guion va creando.
function bashPaths(code, base, files) {
  const known = [...Object.keys(BASH_BASES[base] || BASH_BASES.proyecto).map(p => p.replace("/proyecto/", "")), ...Object.keys(files || {})];
  for (const [, made] of code.matchAll(/(?:>>?|\btouch|\bmkdir(?: -p)?)\s+([\w./-]+)/g)) known.push(made);
  return [...new Set(known.flatMap(p => [p, ...p.split("/").slice(0, -1).map((_, i, all) => all.slice(0, i + 1).join("/") + "/")]))].sort();
}
function bashContext(code, pos, { base = "proyecto", files } = {}) {
  const before = code.slice(0, pos), variable = /\$\{?(\w*)$/.exec(before);
  const quoted = insideBashText(code, pos);
  if (variable && !/'[^'\n]*$/.test(before.slice(before.lastIndexOf("\n") + 1).replace(/"[^"]*"/g, ""))) {
    const own = new Map();
    for (const [, name] of code.matchAll(/(?:^|[\s;(])(?:local |export |declare (?:-\w+ )?|readonly )?([A-Za-z_]\w*)(?:\[[^\]]*\])?\+?=/gm)) own.set(name, "");
    for (const [, name] of code.matchAll(/\bfor ([A-Za-z_]\w*) in\b/g)) own.set(name, "Cada elemento del bucle.");
    for (const [, names] of code.matchAll(/\bread (?:-\w+ (?:"[^"]*" |'[^']*' )?)*([A-Za-z_][\w ]*)/g)) for (const name of names.trim().split(/\s+/)) own.set(name, "Lo que se leyó.");
    own.delete(variable[1]);
    for (const [name, doc] of [["HOME", "Tu carpeta personal."], ["USER", "Tu usuario."], ["PWD", "La carpeta en la que estás."], ["PATH", "Dónde se buscan los programas."], ["RANDOM", "Un número al azar."]]) if (!own.has(name)) own.set(name, doc);
    const special = /\{$/.test(before) ? [] : Object.entries(BASH_SPECIAL).map(([label, doc]) => ({ label, kind: "builtin", insert: label, doc, rank: 1 }));
    return { typed: variable[1], auto: true, options: [...[...own].map(([label, doc]) => ({ label, kind: "variable", insert: label, doc })), ...special] };
  }
  if (quoted) return null;
  const [typed] = /[\w./~-]*$/.exec(before), order = before.slice(0, pos - typed.length).split(/\n|&&|\|\||[|;(]|\b(?:do|then|else)\b/).at(-1).trim(), command = order.split(/\s+/)[0];
  if (/^(?:for|local|declare|read|function)$/.test(command) && !typed.startsWith("-")) return null;
  const paths = bashPaths(code.slice(0, pos - typed.length) + code.slice(pos), base, files).filter(p => p !== typed).map(p => ({ label: p, kind: p.endsWith("/") ? "type" : "string", insert: p, detail: p.endsWith("/") ? "carpeta" : "archivo", eat: 0 }));
  if (!order || /^(?:if|while|until|!|time|sudo)$/.test(order)) {
    if (!typed) return null;
    const mine = [...new Set([...code.matchAll(/^\s*(?:function )?([\w-]+) ?\(\)/gm)].map(m => m[1]))].map(f => ({ label: f, kind: "call", insert: f, doc: "Una función de este guion." }));
    return { typed, options: [...mine, ...Object.entries(BASH_DOCS).map(([label, [doc]]) => ({ label, kind: BASH_KEYWORDS.has(label) ? "control" : "call", insert: label, doc })), ...BASH_SNIPPETS.map(([label, insert, doc]) => ({ label, kind: "snippet", insert, doc })), ...(typed.includes("/") ? paths : [])] };
  }
  if (typed.startsWith("-")) {
    const options = BASH_DOCS[command] && Object.entries(BASH_DOCS[command][1]);
    return options && options.length ? { typed, options: options.map(([label, doc]) => ({ label, kind: "prop", insert: label, doc })) } : null;
  }
  return { typed, options: paths };
}

// Enter: un nivel más después de then, do, else, { o una opción de case, y el cierre si falta.
function bashIndent(code, start, end, line, indent) {
  const bare = line.replace(/\s+#[^"']*$/, ""), closer = /\bthen$/.test(bare) ? "fi" : /\bdo$/.test(bare) ? "done" : /\{$/.test(bare) ? "}" : /^\s*case\b.*\bin$/.test(bare) ? "esac" : "";
  if (closer) {
    const words = splitBash(code), count = types => words.filter(p => /^(?:control|operator)$/.test(p.type) && types.includes(p.text)).length;
    const missing = closer === "fi" ? count(["if"]) > count(["fi"]) : closer === "done" ? count(["for", "while", "until"]) > count(["done"]) : closer === "esac" ? count(["case"]) > count(["esac"]) : count(["{"]) > count(["}"]);
    return ["\n" + indent + "  ", missing ? "\n" + indent + closer : ""];
  }
  if (/^\s*else$/.test(bare)) return ["\n" + indent + "  ", ""];
  return ["\n" + indent, ""];
}
