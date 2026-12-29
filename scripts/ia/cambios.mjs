/* Un error por vez en la solución, para saber si los tests lo notan. JavaScript, TypeScript y
   Java comparten los de motor.mjs; aquí están los de los otros lenguajes. Las líneas que ya
   venían en el código inicial no cuentan: nadie las escribe. */
const sin = (s, m) => s.slice(0, m.index) + s.slice(m.index + m[0].length);
const por = (s, m, x) => s.slice(0, m.index) + x + s.slice(m.index + m[0].length);

const SQL = [
  [/\n?\s*\bWHERE\b[\s\S]*?(?=\n\s*(?:GROUP|ORDER|HAVING|LIMIT|UNION|INTERSECT|EXCEPT)\b|\)|;|$)/gi, "", "sin WHERE"],
  [/\s+AND\s+(?:[^()\n;]|\([^()]*\))+/gi, "", ""], [/\bAND\b/gi, "OR", ""], [/\bDISTINCT\s+/gi, "", "sin DISTINCT"],
  [/\n?\s*\bHAVING\b[^\n;]*/gi, "", "sin HAVING"], [/\n?\s*\bORDER BY\b[^\n;)]*/gi, "", "sin ORDER BY"], [/\s+DESC\b/gi, "", "sin DESC"],
  [/\bLEFT\s+JOIN\b/gi, "JOIN", ""], [/\n?\s*\bLIMIT\s+\d+/gi, "", "sin LIMIT"], [/>=/g, ">", ""], [/<=/g, "<", ""], [/(?<![<>=])>(?![=])/g, ">=", ""], [/<(?![=>])/g, "<=", ""],
  [/(?<![<>!])=/g, "<>", ""], [/\bCOUNT\(\*\)/gi, "1", ""], [/\bSUM\(/gi, "MAX(", ""], [/\bAVG\(/gi, "MAX(", ""], [/\bMAX\(/gi, "MIN(", ""], [/\bMIN\(/gi, "MAX(", ""],
  [/\bIS NOT NULL\b/gi, "IS NULL", ""], [/\bCOALESCE\(([^,()]+),[^()]*\)/gi, "$1", "sin COALESCE"]
];
const cambiosSql = s => SQL.flatMap(([patron, cambio, nombre]) => [...s.matchAll(patron)].slice(0, 3).map(m => ({
  nombre: nombre || m[0].trim().replace(/\s+/g, " ") + (cambio ? " → " + cambio : " (sin eso)"), code: por(s, m, cambio.replace("$1", m[1] || ""))
})));

function cambiosCss(s, inicio) {
  const dadas = new Set(inicio.split("\n").map(l => l.trim()));
  return [...s.matchAll(/^[ \t]*(?:--)?[a-z-]+\s*:[^;{}]+;[ \t]*$/gm)].filter(m => !dadas.has(m[0].trim())).map(m => ({ nombre: "sin " + m[0].trim(), code: sin(s, m) }));
}

function cambiosHtml(s, inicio) {
  const lista = [];
  // Un atributo menos. Los que solo describen no se notan en un selector: se revisan leyendo.
  for (const m of s.matchAll(/\s([a-z-]+)(?:="[^"]*")?(?=[\s>])/g)) {
    if (!/<[^<>]*$/.test(s.slice(0, m.index)) || /^(?:alt|name|src|width|height|placeholder)$/.test(m[1]) || inicio.includes(m[0].trim())) continue;
    lista.push({ nombre: "sin " + m[0].trim(), code: sin(s, m) });
  }
  // Una etiqueta con significado, hecha con div.
  for (const etiqueta of new Set([...s.matchAll(/<([a-z][a-z0-9]*)\b/g)].map(m => m[1]))) {
    if (/^(?:div|span|br|hr|img|input|option|form)$/.test(etiqueta)) continue;
    lista.push({ nombre: etiqueta + " → div", code: s.replace(new RegExp("(</?)" + etiqueta + "\\b", "g"), "$1div") });
  }
  return lista;
}

export function cambiosDe({ lang, solution, starter }) {
  const hechos = { sql: cambiosSql, css: cambiosCss, html: cambiosHtml }[lang];
  if (!hechos) return null; // los de motor.mjs
  const vistos = new Set([solution]);
  return hechos(solution, starter || "").filter(c => !vistos.has(c.code) && vistos.add(c.code)).slice(0, 40);
}
