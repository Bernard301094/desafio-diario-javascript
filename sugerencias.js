"use strict";
/* Ayuda para escribir código, como en un editor de escritorio: sugerencias mientras
   escribes, con su explicación; los parámetros de la función que estás llamando; pares
   que se cierran solos y sangría automática. Sirve para cualquier <textarea> de código.
   En JavaScript, TypeScript y React las sugerencias salen de idioma.js, que conoce los tipos. En
   HTML y CSS, y mientras ese motor se carga, de las listas de referencia.js. */

const SUGGEST_KEY = "desafio-diario-sugerencias";
let suggestOn = true;
try { suggestOn = localStorage.getItem(SUGGEST_KEY) !== "no"; } catch (e) { /* sin persistencia */ }

// ===== El motor =====
let engine = null, engineReady = false, engineBroken = false, engineId = 0;
const waiting = new Map();
function startEngine() {
  if (engine || engineBroken) return;
  try { engine = new Worker("idioma.js"); } catch (e) { engineBroken = true; return; }
  engine.onmessage = ({ data }) => {
    if (data.ready) { engineReady = true; return; }
    const resolve = waiting.get(data.id);
    waiting.delete(data.id);
    if (resolve) resolve(data.result);
  };
  // Sin conexión y sin copia guardada: quedan las listas, hasta que vuelva la conexión.
  engine.onerror = e => {
    e.preventDefault();
    engineBroken = true;
    engineReady = false;
    for (const resolve of waiting.values()) resolve(null);
    waiting.clear();
  };
}
window.addEventListener("online", () => {
  if (engineBroken) { engine = null; engineBroken = false; }
});
function askEngine(ask, request) {
  if (!engineReady) { startEngine(); return Promise.resolve(null); }
  return new Promise(resolve => {
    waiting.set(++engineId, resolve);
    engine.postMessage({ ...request, ask, id: engineId });
  });
}

/* Los motores de TypeScript, SQL y Java ocupan decenas de MB cada uno. Si la app queda en
   segundo plano, o pasas un rato sin abrir código, se cierran; vuelven solos al hacer falta. */
let restTimer = 0;
function restSoon(wait) {
  clearTimeout(restTimer);
  if (wait) restTimer = setTimeout(restEngines, wait);
}
function restEngines() {
  if (running) return restSoon(30000);
  if (engine && !waiting.size) {
    engine.terminate();
    engine = null;
    engineReady = false;
  }
  for (const other of [sqlEngine, javaEngine]) if (other && !other.waiting.size) other.ready.then(() => { if (!other.waiting.size) other.stop("rest"); }, () => {});
}
document.addEventListener("visibilitychange", () => {
  restSoon(document.hidden ? 60000 : 0);
  if (!document.hidden && document.activeElement && document.activeElement.codeContext) document.activeElement.dispatchEvent(new Event("focus"));
});

// El tipo de un dato de los tests, para saber con qué se llama a la función.
function typeOfData(values) {
  const kinds = new Set(), objects = [], items = [];
  let arrays = false;
  for (const value of values) {
    if (value === null || value === undefined) continue;
    if (Array.isArray(value)) { arrays = true; items.push(...value); }
    else if (typeof value === "object") objects.push(value);
    else if (/^(?:string|number|boolean|bigint)$/.test(typeof value)) kinds.add(typeof value);
  }
  if (arrays) kinds.add(items.length ? "Array<" + (typeOfData(items) || "any") + ">" : "any[]");
  if (objects.length) {
    const keys = [...new Set(objects.flatMap(o => Object.keys(o)))];
    kinds.add(keys.length > 20 ? "any" : "{ " + keys.map(k => JSON.stringify(k) + ": " + (typeOfData(objects.map(o => o[k])) || "any")).join("; ") + " }");
  }
  return [...kinds].join(" | ");
}
const typesByExercise = new WeakMap();
function parameterTypes(exercise) {
  if (!exercise.fn) return null;
  if (!typesByExercise.has(exercise)) {
    const calls = exercise.tests.filter(t => t.args).map(t => t.args);
    typesByExercise.set(exercise, Array.from({ length: Math.max(0, ...calls.map(c => c.length)) }, (_, i) => typeOfData(calls.map(c => c[i]))));
  }
  return typesByExercise.get(exercise);
}

// ===== Qué se puede escribir en el cursor =====
// Cada sugerencia: { label, kind, insert, doc, from }. En insert, $ es donde queda el cursor.
const KIND_OF = { method: "call", function: "call", "local function": "call", var: "variable", let: "variable", const: "variable", "local var": "variable", parameter: "param", property: "prop", getter: "prop", class: "type", interface: "type", type: "type", enum: "type", "enum member": "prop", "type parameter": "type", alias: "type", keyword: "control", string: "string", "JSX attribute": "attr", module: "type" };
const KIND_MARK = { call: "ƒ", variable: "x", param: "x", prop: "•", type: "T", control: "k", string: "”", attr: "=", tag: "<", snippet: "…", value: "v", builtin: "◆" };
const RARE = /^(?:escape|unescape|eval|EvalError|URIError|AggregateError|FinalizationRegistry|WeakRef|Atomics|SharedArrayBuffer|DataView|ArrayBuffer|\w+Array|Function|Intl|encodeURI|decodeURI|globalThis|Almacen|Reflect|Proxy|debugger|with|package|void|arguments|undefined|implements|private|protected|public|module|namespace|require|global|asserts|assert|accessor|out|override|unique|using|satisfies|defer)$/;
const MEMBERS = [...REFERENCE.keys()].filter(k => k.includes("."));
// De qué tipo es una lista de miembros: del que más nombres reconoce.
function ownerOf(names) {
  const all = new Set(names), found = new Map();
  for (const key of MEMBERS) {
    const [type, name] = key.split(".");
    if (!found.has(type)) found.set(type, { type, names: [], hits: 0 });
    const owner = found.get(type);
    owner.names.push(name);
    if (all.has(name)) owner.hits++;
  }
  const best = [...found.values()].sort((a, b) => b.hits * b.hits / b.names.length - a.hits * a.hits / a.names.length)[0];
  return best.hits ? best : null;
}
const memberDoc = name => { const key = MEMBERS.find(k => k.endsWith("." + name)); return key ? REFERENCE.get(key) : ""; };
const optionsFrom = (names, kind, make = name => name, docs) => names.map(name => ({ label: name, kind, insert: make(name), doc: docs ? docs.get(name) : "" }));
const withCursorInside = text => text.replace("()", "($)");

// Cuánto se parece lo escrito a la sugerencia: 0 es lo mejor, -1 es nada.
function matchScore(label, typed) {
  if (!typed) return 1;
  if (label.startsWith(typed)) return 0;
  const a = label.toLowerCase(), b = typed.toLowerCase();
  if (a.startsWith(b)) return 1;
  if (typed.length < 2) return -1;
  // qsa encuentra querySelectorAll
  const initials = label[0] + label.slice(1).replace(/[^A-Z]/g, "");
  if (initials.toLowerCase().startsWith(b)) return 2;
  return a.includes(b) ? 3 : -1;
}
const MAX_OPTIONS = 40, MAX_TYPED_OPTIONS = 14; // con letras escritas, lo que se busca está arriba
function pickOptions(options, typed) {
  return options.map((o, i) => ({ o, i, score: matchScore(o.label, typed) })).filter(x => x.score >= 0)
    .sort((a, b) => a.score - b.score || (b.o.label === typed) - (a.o.label === typed) || (a.o.rank || 0) - (b.o.rank || 0) || a.i - b.i)
    .slice(0, typed ? MAX_TYPED_OPTIONS : MAX_OPTIONS).map(x => x.o);
}

function cssContext(code, pos, page) {
  const before = code.slice(0, pos).replace(/\/\*[\s\S]*?(?:\*\/|$)/g, m => " ".repeat(m.length));
  const typed = /[\w-]*$/.exec(before)[0], rest = before.slice(0, pos - typed.length);
  const stop = Math.max(rest.lastIndexOf("{"), rest.lastIndexOf("}"), rest.lastIndexOf(";"));
  const current = rest.slice(stop + 1), opens = [...rest.matchAll(/([^{}]*)\{|\}/g)].reduce((stack, m) => { m[0] === "}" ? stack.pop() : stack.push(m[1]); return stack; }, []);
  const inside = opens.length && !/@(?:media|supports|keyframes|container|layer)\b/.test(opens.at(-1).split(/[;}]/).at(-1));
  if (inside && current.includes(":")) {
    const property = current.split(":")[0].trim();
    const variables = [...new Set(code.match(/--[\w-]+(?=\s*:)/g))];
    if (/var\($/.test(rest) || typed.startsWith("--")) return { typed, options: optionsFrom(variables, "param") };
    const values = CSS_VALUES[property] || (CSS_VALUES[property.replace(/^(margin|padding)-.*/, "$1")]) || ["inherit", "initial", "var()", "calc()"];
    return { typed, auto: /:\s*$/.test(rest), options: optionsFrom(values, "value", withCursorInside) };
  }
  if (inside) {
    if (current.trim()) return null;
    const known = [...CSS_REFERENCE.keys()];
    return { typed, options: optionsFrom([...known, ...allCssProperties().filter(p => !CSS_REFERENCE.has(p))], "prop", name => name + ": $;", CSS_REFERENCE) };
  }
  // Selectores: las etiquetas, clases e ids que hay en la página.
  const sign = rest.at(-1);
  const found = regex => [...new Set([...(page || "").matchAll(regex)].flatMap(m => m[1].split(/\s+/)).filter(Boolean))];
  if (sign === ".") return { typed, auto: true, options: optionsFrom(found(/class="([^"]*)"/g), "call") };
  if (sign === "#") return { typed, auto: true, options: optionsFrom(found(/id="([^"]*)"/g), "param") };
  if (sign === ":") return { typed, auto: true, options: optionsFrom(CSS_STATES, "control", withCursorInside) };
  if (sign === "@") return { typed, auto: true, options: [{ label: "media", kind: "control", insert: "media (min-width: $) {\n  \n}", doc: "Estilos según el tamaño de la pantalla." }, { label: "keyframes", kind: "control", insert: "keyframes $ {\n  from {}\n  to {}\n}", doc: "Los pasos de una animación." }] };
  const tags = found(/<([a-z][\w-]*)/g);
  return { typed, options: optionsFrom([...new Set([...tags, "body", ...HTML_TAGS.keys()])], "tag", undefined, HTML_TAGS) };
}
let cssProperties = null;
function allCssProperties() {
  if (!cssProperties) {
    cssProperties = [...getComputedStyle(document.documentElement)].filter(p => !p.startsWith("-"));
  }
  return cssProperties;
}

// Cómo se escribe cada etiqueta entera, con el cursor donde sigue el trabajo.
const tagInsert = (t, react) => {
  const end = react ? " />" : ">";
  return { img: 'img src="$" alt=""' + end, input: 'input type="$"' + end, a: 'a href="$"></a>' }[t] || (NO_CLOSING_TAGS.has(t) ? t + end : t + ">$</" + t + ">");
};
/* Sin escribir <: h1 ofrece <h1></h1>. Al empezar un renglón, o después de una etiqueta, basta con
   la primera letra. En medio de una frase solo las etiquetas de texto, y con la palabra entera o
   casi: «es» o «de» son palabras, no el principio de una etiqueta. */
const TEXT_TAGS = new Set(["a", "strong", "em", "code", "span", "br", "img", "button", "time", "input"]);
function bareTags(code, pos, react, start) {
  const typed = /[a-z][a-z0-9]*$/.exec(code.slice(0, pos));
  if (!typed || /[\w\-=]/.test(code[pos] || "")) return null;
  const before = code.slice(0, typed.index), fresh = start || /(?:^|[\n>}])[ \t]*$/.test(before), word = typed[0];
  if (!fresh && !/\s$/.test(before)) return null;
  const names = [...HTML_TAGS.keys()].filter(t => t.startsWith(word) && (fresh || (TEXT_TAGS.has(t) && (t === word || word.length > 2))));
  return names.length ? { typed: word, options: names.map(t => ({ label: t, kind: "tag", bare: fresh, insert: "<" + tagInsert(t, react), doc: HTML_TAGS.get(t), detail: NO_CLOSING_TAGS.has(t) ? "<" + t + ">" : "<" + t + "></" + t + ">" })) } : null;
}

function htmlContext(code, pos) {
  const before = code.slice(0, pos);
  const style = before.toLowerCase().lastIndexOf("<style");
  if (style >= 0 && !before.slice(style).includes("</")) {
    const start = before.indexOf(">", style) + 1;
    if (start) return cssContext(code.slice(start), pos - start, code);
  }
  const open = before.lastIndexOf("<");
  if (/<script\b(?![^]*<\/script)/i.test(before)) return null;
  if (before.lastIndexOf("<!--") > before.lastIndexOf("-->")) return null;
  if (open < 0) return bareTags(code, pos);
  const tag = before.slice(open).replace(/"[^"]*"|'[^']*'/g, m => m[0] + "_".repeat(m.length - 2) + m[0]);
  if (tag.includes(">")) return bareTags(code, pos);
  const closing = /^<\/([\w-]*)$/.exec(tag);
  if (closing) {
    const stack = [];
    for (const [, slash, name, self] of code.slice(0, open).matchAll(/<(\/?)([a-zA-Z][\w-]*)[^>]*?(\/?)>/g)) {
      if (slash) { const i = stack.lastIndexOf(name); if (i >= 0) stack.length = i; } else if (!self && !NO_CLOSING_TAGS.has(name)) stack.push(name);
    }
    return { typed: closing[1], auto: true, options: stack.length ? [{ label: stack.at(-1), kind: "tag", insert: code[pos] === ">" ? stack.at(-1) : stack.at(-1) + ">", doc: "Cierra la última etiqueta abierta." }] : [] };
  }
  const name = /^<([\w-]*)$/.exec(tag);
  // Con el > ya puesto (los pares se cierran solos), no se repite.
  const end = code[pos] === ">" ? 1 : 0;
  if (name) return { typed: name[1], auto: true, eat: end, options: optionsFrom([...HTML_TAGS.keys()], "tag", t => tagInsert(t), HTML_TAGS) };
  const current = /^<([\w-]+)/.exec(tag);
  if (!current) return null;
  const value = /([\w-]+)=["']([\w-]*)$/.exec(before.slice(open));
  if (value) return HTML_VALUES[value[1]] ? { typed: value[2], auto: true, options: optionsFrom(HTML_VALUES[value[1]], "value") } : null;
  const attribute = /\s([\w-]*)$/.exec(tag);
  if (!attribute || (tag.match(/"/g) || []).length % 2) return null;
  const list = [...(HTML_ATTRIBUTES[current[1].toLowerCase()] || []), ...HTML_ATTRIBUTES[""]];
  return { typed: attribute[1], options: optionsFrom(list, "attr", a => (BARE_ATTRIBUTES.has(a) ? a : a.endsWith("-") ? a : a + '="$"')) };
}

// SQL: las tablas después de FROM o JOIN, las columnas de las que ya nombraste y las palabras.
function sqlContext(code, pos, base) {
  const parts = splitSql(code), here = parts.find(p => p.at < pos && p.at + p.text.length >= pos);
  if (here && (here.type === "comment" || here.type === "number" || (here.type === "string" && (pos < here.at + here.text.length || !/^(["'])[^]*\1$/.test(here.text) || here.text.length < 2)))) return null;
  const typed = /[\p{L}\p{N}_]*$/u.exec(code.slice(0, pos))[0], before = code.slice(0, pos - typed.length);
  const tables = BASES[base] || {}, first = code.slice(0, pos).lastIndexOf(";") + 1, end = code.indexOf(";", pos);
  const statement = code.slice(first, end < 0 ? undefined : end), named = new Map();
  for (const [, table, alias] of statement.matchAll(/\b(?:from|join|update|into)\s+(\w+)(?:\s+(?:as\s+)?(\w+))?/gi)) {
    if (!tables[table]) continue;
    named.set(table, table);
    if (alias && alias !== typed && !SQL_WORDS.has(alias.toLowerCase())) named.set(alias, table);
  }
  const columns = name => columnNames(tables[name]).map(c => ({ label: c, kind: "prop", insert: c, detail: name }));
  const owner = /(\w+)\.$/.exec(before);
  if (owner) return tables[named.get(owner[1]) || owner[1]] ? { typed, auto: true, options: columns(named.get(owner[1]) || owner[1]) } : null;
  const tableOptions = Object.keys(tables).map(t => ({ label: t, kind: "type", insert: t, doc: "Columnas: " + columnNames(tables[t]).join(", ") + "." }));
  if (/\b(?:from|join|into|update|table)\s+$/i.test(before)) return { typed, auto: true, options: tableOptions };
  if (/\bas\s+$/i.test(before)) return null;
  const used = [...new Set(named.values())], seen = new Set();
  const own = (used.length ? used : Object.keys(tables)).flatMap(columns).filter(o => !seen.has(o.label) && seen.add(o.label));
  const words = [...SQL_REFERENCE].map(([label, doc]) => (label.endsWith("()") ? { label: label.slice(0, -2), kind: "call", insert: label.slice(0, -2) + "($)", doc } : { label, kind: "control", insert: label, doc }));
  return { typed, options: [...own, ...[...named.keys()].filter(n => !tables[n]).map(n => ({ label: n, kind: "param", insert: n, doc: "Es " + named.get(n) + "." })), ...words, ...tableOptions] };
}

// Java: después de un punto, lo que tiene ese tipo; si no, lo tuyo y las palabras del lenguaje.
function javaContext(code, pos) {
  const parts = splitJava(code), here = parts.find(p => p.at < pos && p.at + p.text.length >= pos);
  if (here && (/^(?:comment|number)$/.test(here.type) || (here.type === "string" && (pos < here.at + here.text.length || !/^(["'])[^]*\1$/.test(here.text) || here.text.length < 2)))) return null;
  const typed = /[\p{L}\p{N}_]*$/u.exec(code.slice(0, pos))[0], before = code.slice(0, pos - typed.length);
  const members = rows => rows.map(({ label, call, bare, detail, doc }) => ({ label, kind: call ? "call" : "prop", insert: call && code[pos] !== "(" ? label + (bare ? "()" : "($)") : label, doc, ...(call && !bare && { detail: detail.slice(label.length) }) }));
  if (/\.$/.test(before)) {
    const owner = /((?:System\.out)|[\w$]+|"(?:[^"\\]|\\.)*"|\))(?:\[[^\]]*\])?\.$/.exec(before);
    if (!owner) return null;
    const name = owner[1];
    let type = name[0] === '"' ? "String" : name;
    if (name === ")") { // lo que devuelve la llamada anterior
      const chain = before.slice(before.lastIndexOf(";") + 1);
      type = /\.stream\(|(?:Int)?Stream\./.test(chain) && !/\.(?:toList|collect|count|sum)\([^()]*\)\.$/.test(chain) ? (/\.(?:findFirst|max|min|average)\([^]*\)\.$/.test(chain) ? "Optional" : "Stream") : /new StringBuilder|\.append\(/.test(chain) ? "StringBuilder" : /\.toList\(\)\.$/.test(chain) ? "List" : /\.entrySet\(\)\.$/.test(chain) ? "Set" : "String";
    } else if (!JAVA_REFERENCE[JAVA_SAME[name] || name]) {
      const declared = new RegExp("([\\w.]+)(?:<[^;=(){}]*>)?((?:\\[\\])*)\\s+" + name + "\\b(?!\\s*\\()").exec(javaBlank(code));
      type = !declared ? "" : declared[2] && !/\]\.$/.test(before) ? "array" : declared[1];
      if (type === "var") type = (new RegExp("var\\s+" + name + "\\s*=\\s*(?:new\\s+)?(\\w+)").exec(code) || [])[1];
    }
    type = JAVA_SAME[type] || type;
    if (JAVA_REFERENCE[type]) return { typed, auto: true, options: members(JAVA_REFERENCE[type]) };
    // Una clase tuya: sus campos y métodos.
    const body = type && new RegExp("\\b(?:class|record|interface|enum)\\s+" + type + "\\b([^]*)").exec(code);
    if (!body && !/^this$/.test(type)) return null;
    const own = [...(body ? body[1] : code).matchAll(/\b(?:[\w.]+(?:<[^;=(){}]*>)?(?:\[\])*)\s+(\w+)\s*(\(|;|=[^=])/g)].filter(m => !JAVA_WORDS.has(m[1]) && !/^(?:return|new|else)\b/.test(m[0]));
    const seen = new Set();
    return { typed, auto: true, options: own.filter(m => !seen.has(m[1]) && seen.add(m[1])).map(m => ({ label: m[1], kind: m[2] === "(" ? "call" : "prop", insert: m[2] === "(" ? m[1] + "($)" : m[1] })) };
  }
  if (/\b(?:class|interface|enum|record|int|double|boolean|char|long|String|var)\s+$/.test(before) || /^\d/.test(typed)) return null;
  const mine = [...new Set(parts.filter(p => /^(?:variable|call|class|constant|prop)$/.test(p.type) && p.text !== typed && p.text.length > 1).map(p => p.text))];
  const quick = [["System.out.println", "System.out.println($);", "Imprime y baja de línea."], ["for", "for (int i = 0; i < $; i++) {\n  \n}", "Repite contando."], ["public static void main", "public static void main(String[] args) {\n  $\n}", "Por aquí empieza el programa."]];
  return { typed, options: [...quick.map(([label, insert, doc]) => ({ label, kind: "control", insert, doc })), ...optionsFrom(mine, "variable"), ...optionsFrom(["String", ...Object.keys(JAVA_REFERENCE).filter(k => /^[A-Z]\w+$/.test(k) && k !== "String"), ...Object.keys(JAVA_SAME), "Function", "Predicate", "Supplier", "Consumer", "Exception", "RuntimeException", "IllegalArgumentException", "Override"], "class"), ...optionsFrom([...JAVA_WORDS, ...JAVA_PRIMITIVES, "true", "false", "null"], "control")] };
}

// Lo que se puede saber sin el motor: palabras del código, atajos y lo más usado.
function localOptions(code, pos, member) {
  if (member) return MEMBERS.map(key => { const [type, name] = key.split("."); return { label: name, kind: /length|size|^PI$|value|style|dataset|textContent|innerHTML|classList|target|key$|ok$|status/i.test(name) ? "prop" : "call", detail: type }; })
    .filter((o, i, all) => all.findIndex(x => x.label === o.label) === i);
  const own = [...new Set(tokenizeJs(code.slice(0, pos).replace(/[\w$]*$/, "") + code.slice(pos)).filter(t => /^(?:variable|param|call|class|constant)$/.test(t.type) && t.text.length > 1).map(t => t.text))];
  return [...optionsFrom(own, "variable"), ...optionsFrom([...REFERENCE.keys()].filter(k => !k.includes(".") && !/^(?:use|create|document|window|local|fetch|FormData)/.test(k)), "builtin"), ...optionsFrom([...CONTROL, ...DECLARE, ...LITERALS], "control")];
}
async function jsContext(code, pos, context) {
  const parts = tokenizeJs(code, context.lang);
  const here = parts.find(p => p.at < pos && p.at + p.text.length >= pos);
  if (here && here.type === "plain" && /x$/.test(context.lang || "")) return bareTags(code, pos, true);
  if (here && /^(?:comment|regex|plain|number)$/.test(here.type)) return null;
  const inString = !!here && here.type === "string" && (pos < here.at + here.text.length || !/^(["'`])[\s\S]*\1$/.test(here.text));
  const typed = (inString ? /[\w-]*$/ : /[\p{L}\p{N}_$]*$/u).exec(code.slice(0, pos))[0];
  const start = pos - typed.length, previous = code.slice(0, start);
  if (/^\d/.test(typed)) return null;
  const member = !inString && /\.$/.test(previous) && !/\.\.$/.test(previous) && !/(?:^|[^\w$\])"'`])\d+\.$/.test(previous);
  if (/\.\.$/.test(previous) && !typed) return null;
  // Se está eligiendo un nombre nuevo: no hay nada que sugerir.
  if (!inString && /(?:\b(?:const|let|var|function|class|interface|enum)|\btype)\s+$/.test(previous)) return null;
  const found = await askEngine("complete", { ...context, code, pos });
  const react = /x$/.test(context.lang || "");
  if (inString) return found ? { typed, auto: true, options: optionsFrom(found.entries.filter(e => e.kind === "string").map(e => e.name), "string") } : null;
  // return h1, con o sin paréntesis: también se quiere una etiqueta.
  const tags = react && !inString && !member && /(?:\breturn|=>)\s*\(?\s*$|^\s*$/.test(previous) && bareTags(code, pos, true, true);
  if (!found) return { typed, auto: member, options: localOptions(code, pos, member).map(o => ({ ...o, insert: o.insert || insertFor(o.label, o.kind, code, pos, member) })) };
  if (!member && !found.entries.length) return tags || null;
  const owner = member ? ownerOf(found.entries.map(e => e.name)) : null;
  let options = found.entries.filter(e => !/^(?:__|\[)/.test(e.name) && !(RARE.test(e.name) && typed.length < 4)).map(e => {
    let kind = KIND_OF[e.kind] || "variable";
    if (here && here.type === "attr") kind = "attr";
    else if (!member && REFERENCE.has(e.name) && !/^use|^create/.test(e.name)) kind = "builtin";
    const known = owner ? owner.names.indexOf(e.name) : -1;
    const rank = member ? (known < 0 ? (kind === "prop" ? 40 : 500) : known) : e.sort < "12" ? 0 : kind === "builtin" ? 20 : kind === "control" ? 10 : kind === "attr" ? 0 : 30;
    return { label: e.name, kind, rank, asked: true, doc: known < 0 ? "" : REFERENCE.get(owner.type + "." + e.name), from: e.optional ? start - 1 : undefined, insert: (e.optional ? "?." : "") + (kind === "attr" ? e.name + (/^on[A-Z]/.test(e.name) || !/^(?:className|id|type|name|placeholder|alt|src|href|title|htmlFor|role|aria-\w+)$/.test(e.name) ? "={$}" : '="$"') : insertFor(e.name, kind, code, pos, member)) };
  });
  // El tipo no se conoce (any): se ofrece lo más usado de cada uno.
  if (member && !options.length) options = localOptions(code, pos, true).map(o => ({ ...o, insert: insertFor(o.label, o.kind, code, pos, true) }));
  if (tags) options.push(...tags.options.map(o => ({ ...o, rank: 35 })));
  const inTag = here && /^(?:tag|attr|component)$/.test(here.type);
  if (!member && !inTag && typed) {
    const shortcuts = [...SNIPPETS.js, ...(react ? SNIPPETS.react : [])];
    options.push(...shortcuts.map(([label, insert, doc]) => ({ label, insert, doc, kind: "snippet", rank: label.length > 5 && !CONTROL.has(label) ? 12 : 11 })));
  }
  return { typed, auto: member, options };
}
// Un método se inserta con sus paréntesis, salvo que ya estén.
function insertFor(name, kind, code, pos, member) {
  return member && kind === "call" && !/^[\w$]*\s*\(/.test(code.slice(pos)) ? name + "($)" : name;
}

// ===== La lista en pantalla =====
const suggest = { area: null, options: [], index: 0, typed: "", moved: false, turn: 0 };
const suggestBox = node("div", "suggest"), suggestList = node("ul"), suggestInfo = node("p", "suggest-info"), signatureBox = node("div", "signature");
suggestBox.id = "suggest";
suggestList.id = "suggestList";
suggestList.setAttribute("role", "listbox");
suggestList.setAttribute("aria-label", "Sugerencias");
suggestBox.hidden = signatureBox.hidden = true;
suggestBox.append(suggestList, suggestInfo);
document.body.append(suggestBox, signatureBox);
// Tocar la lista no debe quitarle el foco al código: se cerraría el teclado.
suggestBox.addEventListener("mousedown", e => e.preventDefault());

function closeSuggest() {
  suggest.turn++;
  suggestBox.hidden = true;
  suggest.options = [];
  if (suggest.area) suggest.area.removeAttribute("aria-activedescendant");
}
function closeSignature() { signatureBox.hidden = true; }

// Dónde está un carácter en la pantalla. La letra es de ancho fijo y las líneas no se parten.
const ruler = document.createElement("canvas").getContext("2d");
function caretPoint(area, pos) {
  const style = getComputedStyle(area);
  ruler.font = style.fontSize + " " + style.fontFamily;
  const letter = ruler.measureText("0".repeat(50)).width / 50;
  const lines = area.value.slice(0, pos).split("\n"), box = area.getBoundingClientRect(), height = parseFloat(style.lineHeight);
  const top = box.top + parseFloat(style.paddingTop) + (lines.length - 1) * height - area.scrollTop;
  return { left: box.left + parseFloat(style.paddingLeft) + lines.at(-1).length * letter - area.scrollLeft, top, bottom: top + height };
}
// El espacio libre: sin la barra de símbolos ni, en iOS, el teclado.
function freeSpace() {
  const top = window.visualViewport ? window.visualViewport.offsetTop : 0;
  const dock = $("dock").getBoundingClientRect();
  return { top: top + 4, bottom: Math.min(top + (window.visualViewport ? window.visualViewport.height : innerHeight), dock.height ? dock.top : Infinity) - 4 };
}
function placeSuggest() {
  const { area, typed } = suggest, point = caretPoint(area, area.selectionStart - typed.length), free = freeSpace();
  if (point.bottom < free.top || point.top > free.bottom) return closeSuggest();
  suggestList.style.maxHeight = "";
  const info = suggestInfo.offsetHeight + 10, wanted = Math.min(suggestList.scrollHeight, touch.matches ? 176 : 224) + info;
  const below = free.bottom - point.bottom - 4, above = point.top - free.top - 4;
  const up = below < Math.min(wanted, 130) && above > below;
  suggestList.style.maxHeight = Math.max(44, Math.min(wanted, up ? above : below) - info) + "px";
  const width = suggestBox.offsetWidth;
  suggestBox.style.left = Math.max(8, Math.min(point.left - 40, document.documentElement.clientWidth - width - 8)) + "px";
  suggestBox.style.top = (up ? point.top - 4 - suggestBox.offsetHeight : point.bottom + 4) + "px";
  suggestBox.classList.toggle("is-up", up);
  if (up) closeSignature();
}
function paintLabel(label, typed) {
  const at = typed ? label.toLowerCase().indexOf(typed.toLowerCase()) : -1;
  return at < 0 ? [label] : [label.slice(0, at), node("b", "", label.slice(at, at + typed.length)), label.slice(at + typed.length)];
}
function showSuggest(area, options, typed) {
  const wasOpen = !suggestBox.hidden;
  Object.assign(suggest, { area, options, typed, index: 0, moved: false });
  suggestList.replaceChildren(...options.map((option, i) => {
    const row = node("li", "", node("i", "tk-" + (option.kind === "snippet" ? "control" : option.kind), KIND_MARK[option.kind] || "x"), node("span", "", ...paintLabel(option.label, typed)));
    if (option.kind === "snippet" || option.detail) row.append(node("small", "", option.kind === "snippet" ? "atajo" : option.detail));
    row.id = "suggest" + i;
    row.setAttribute("role", "option");
    row.addEventListener("click", () => { suggest.index = i; acceptSuggest(); });
    return row;
  }));
  suggestList.scrollTop = 0;
  suggestBox.hidden = false;
  suggestBox.classList.toggle("is-new", !wasOpen);
  markSuggest();
}
function markSuggest() {
  const { options, index, area } = suggest;
  [...suggestList.children].forEach((row, i) => row.setAttribute("aria-selected", i === index));
  if (suggest.moved) suggestList.children[index].scrollIntoView({ block: "nearest" });
  area.setAttribute("aria-activedescendant", "suggest" + index);
  const option = options[index];
  const doc = option.doc || (REFERENCE.has(option.label) && option.kind !== "variable" && option.kind !== "param" ? REFERENCE.get(option.label) : option.kind === "call" || option.kind === "prop" ? (option.member || option.detail ? memberDoc(option.label) : "") : "");
  suggestInfo.replaceChildren(...(doc ? [doc] : []));
  placeSuggest();
  if (option.asked) explainOption(option);
}
/* Las firmas de TypeScript son largas y están en inglés. map<U>(callbackfn: (value: number,
   index: number, array: number[]) => U, thisArg?: any): U[] se lee mejor así:
   map((valor, índice, array) => U): U[] */
const PARAMETER_NAMES = { value: "valor", index: "índice", previousValue: "acumulado", currentValue: "valor", currentIndex: "índice", initialValue: "inicial", searchElement: "valor", searchString: "texto", searchValue: "buscado", replaceValue: "nuevo", replacer: "nuevo", fromIndex: "desde", position: "posición", endPosition: "hasta", start: "inicio", end: "fin", separator: "separador", items: "elementos", predicate: "condición", compareFn: "comparar", callbackfn: "función", count: "veces", maxLength: "largo", fillString: "relleno", key: "clave", text: "texto", radix: "base", fractionDigits: "decimales", limit: "límite", target: "destino", source: "origen", deleteCount: "cuántos", depth: "nivel", values: "valores", string: "texto", number: "número", onfulfilled: "alCumplirse", onrejected: "siFalla", onfinally: "alTerminar", reason: "motivo", iterable: "lista", initialState: "inicial", effect: "efecto", deps: "dependencias" };
function shortSignature(text, translate) {
  let short = text.replace(/\s+/g, " ").replace(/,? ?thisArg\??: [^,)]+/g, "").replace(/^([\w$.]+)<.*?>(?=\()/, "$1")
    .replace(/[\w$]+\??: \(([^()]*)\) => ([\w$[\]| ]+)/g, (all, list, result) => "(" + list.split(/, (?=[\w$.]+\??:)/).map(p => p.replace(/\??:.*/s, "")).join(", ") + ") => " + (translate ? result.replace(/\bunknown\b|\w+ is [\w$]+/, "boolean") : result));
  if (translate) short = short.replace(/\b([a-z]\w*)\b(?=\??:|, |\) =>)/g, name => PARAMETER_NAMES[name] || name);
  return short;
}
// El tipo y la explicación exacta de la opción marcada llegan un instante después.
async function explainOption(option) {
  const { area, turn } = suggest;
  if (!option.info) option.info = await askEngine("details", { ...area.codeContext(), code: area.value, pos: area.selectionStart, name: option.label });
  if (suggest.turn !== turn || suggest.options[suggest.index] !== option || suggestBox.hidden || !option.info) return;
  const text = option.info.text.replace(/\s+/g, " ").replace(/ \(\+\d+ overloads?\)$/, "");
  const owner = /^\((?:method|property|getter)\) (\w+)(?:<.*?>)?\.(\w+)/.exec(text);
  const doc = option.doc || (owner ? REFERENCE.get(owner[1].replace(/^Readonly|Constructor$/g, "") + "." + owner[2]) || "" : REFERENCE.get(option.label) || "");
  const short = text.replace(/^\([\w ]+\) /, "").replace(/^(\w+)(?:<.*?>)?\.(?=\w+[(<:])/, "").replace(/^(?:const|let|var|function) /, "");
  if (option.kind === "control" || (option.kind === "builtin" && doc)) return;
  const signature = shortSignature(short, !!doc);
  suggestInfo.replaceChildren(node("code", "", signature.length > 90 ? signature.slice(0, 88) + "…" : signature), ...(doc ? [doc] : []));
  placeSuggest();
}

// Escribe en el código sin perder el "deshacer" del teclado.
function typeInto(area, start, end, text, caret = text.length, caretEnd = caret) {
  area.focus({ preventScroll: true });
  area.setSelectionRange(start, end);
  area.ownTyping = true;
  if (!(text ? document.execCommand("insertText", false, text) : document.execCommand("delete"))) {
    area.setRangeText(text, start, end, "end");
    area.dispatchEvent(new Event("input"));
  }
  area.ownTyping = false;
  area.setSelectionRange(start + caret, start + caretEnd);
}
const indentAt = (code, pos) => /^[ \t]*/.exec(code.slice(code.lastIndexOf("\n", pos - 1) + 1))[0];
function acceptSuggest() {
  const { area, options, index, typed } = suggest, option = options[index];
  const pos = area.selectionStart, start = option.from === undefined ? pos - typed.length : option.from;
  const text = option.insert.replace(/\n/g, "\n" + indentAt(area.value, start)), caret = option.insert === option.label ? -1 : text.lastIndexOf("$");
  closeSuggest();
  // El resto de la palabra, si el cursor estaba en el medio, también se reemplaza.
  const rest = option.kind === "string" || option.eat ? "" : /^[\w$]*/.exec(area.value.slice(pos))[0];
  typeInto(area, start, pos + rest.length + (option.eat || 0), caret < 0 ? text : text.slice(0, caret) + text.slice(caret + 1), caret < 0 ? undefined : caret);
  // Los cierres que trajo la sugerencia también se escriben encima.
  if (caret >= 0) for (const open in PAIRS) if (text.slice(caret + 1).startsWith(PAIRS[open])) (area.autoClosed = area.autoClosed || new Set()).add(open);
  buzz("tap");
  updateSignature(area);
  // Después de "display: " o de "type=" ya se puede elegir el valor.
  if (/: \$;$|="\$"$/.test(option.insert)) updateSuggest(area);
}

async function updateSuggest(area, forced) {
  const turn = ++suggest.turn, code = area.value, pos = area.selectionStart;
  if ((!suggestOn && !forced) || pos !== area.selectionEnd) return closeSuggest();
  const context = area.codeContext();
  const found = context.lang === "css" ? cssContext(code, pos, context.html) : context.lang === "html" ? htmlContext(code, pos) : context.lang === "sql" ? sqlContext(code, pos, context.base) : context.lang === "java" ? javaContext(code, pos) : await jsContext(code, pos, context);
  if (suggest.turn !== turn || document.activeElement !== area) return;
  if (!found || (!found.typed && !found.auto && !forced)) return closeSuggest();
  const options = pickOptions(found.options, found.typed).map(o => ({ ...o, member: found.auto, ...(found.eat && { eat: found.eat }) }));
  // Si ya está escrita entera, la lista solo estorba.
  if (!options.length || (options.length === 1 && options[0].label === found.typed && options[0].insert === found.typed)) return closeSuggest();
  showSuggest(area, options, found.typed);
}

async function updateSignature(area) {
  const context = area.codeContext(), pos = area.selectionStart, code = area.value;
  if (!suggestOn || /^(?:css|html|sql|java)$/.test(context.lang) || !engineReady) return closeSignature();
  const turn = area.signatureTurn = (area.signatureTurn || 0) + 1;
  const help = await askEngine("signature", { ...context, code, pos });
  if (area.signatureTurn !== turn || document.activeElement !== area) return;
  if (!help || !help.parameters.length || /^(?:log|error|warn|info)$/.test(help.name.split(".").at(-1))) return closeSignature();
  help.parameters = help.parameters.filter(p => !p.startsWith("thisArg"));
  signatureBox.replaceChildren(node("span", "tk-call", help.name.split(".").at(-1)), "(", ...help.parameters.flatMap((p, i) => [
    i ? ", " : "", node(i === Math.min(help.active, help.parameters.length - 1) ? "b" : "span", "", shortSignature(p, !!memberDoc(help.name.split(".").at(-1)) || REFERENCE.has(help.name)))
  ]), ")");
  signatureBox.hidden = false;
  const point = caretPoint(area, pos), free = freeSpace(), top = point.top - signatureBox.offsetHeight - 4;
  if (top < free.top || suggestBox.matches(".is-up:not([hidden])")) return closeSignature();
  signatureBox.style.top = top + "px";
  signatureBox.style.left = Math.max(8, Math.min(point.left - 40, document.documentElement.clientWidth - signatureBox.offsetWidth - 8)) + "px";
  const active = signatureBox.querySelector("b");
  if (active) signatureBox.scrollLeft = active.offsetLeft - 24;
}

// ===== Pares y sangría =====
const PAIRS = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'", "`": "`" };
function smartTyping(area, e) {
  if (area.ownTyping || !e.cancelable || e.isComposing) return;
  const { value, selectionStart: start, selectionEnd: end } = area, next = value[end] || "", before = value[start - 1] || "";
  const lang = area.codeContext().lang;
  if (e.inputType === "insertLineBreak" || e.inputType === "insertParagraph") {
    e.preventDefault();
    const indent = indentAt(value, start), line = value.slice(value.lastIndexOf("\n", start - 1) + 1, start).trimEnd();
    const opens = /[([{]$/.test(line) || (/^(?:html|jsx|tsx)$/.test(lang) && /<(?!\/)([a-zA-Z][\w-]*)?(?:[^<>]|=>)*[^/=]>$|<>$/.test(line) && !/<(?:img|input|br|hr|source)\b[^<]*>$/.test(line));
    const closes = opens && (/^[)\]}]/.test(value.slice(end)) || value.startsWith("</", end));
    const inner = "\n" + indent + (opens ? "  " : "");
    typeInto(area, start, end, inner + (closes ? "\n" + indent : ""), inner.length);
    return;
  }
  if (e.inputType === "deleteContentBackward" && start === end && PAIRS[before] && PAIRS[before] === next && area.autoClosed && area.autoClosed.has(before)) {
    e.preventDefault();
    typeInto(area, start - 1, start + 1, "", 0);
    return;
  }
  if (e.inputType !== "insertText" || !e.data || e.data.length !== 1) return;
  const typed = e.data;
  // El cierre que se puso solo se escribe encima.
  if (start === end && typed === next && /[)\]}"'`]/.test(typed) && area.autoClosed && area.autoClosed.has(Object.keys(PAIRS).find(k => PAIRS[k] === typed))) {
    e.preventDefault();
    area.setSelectionRange(start + 1, start + 1);
    updateSignature(area);
    return;
  }
  // El > de una etiqueta que ya se completó también se escribe encima.
  if (typed === ">" && next === ">" && start === end && lang === "html" && /<[a-zA-Z](?:"[^"]*"|'[^']*'|[^"'<>])*$/.test(value.slice(0, start))) {
    e.preventDefault();
    area.setSelectionRange(start + 1, start + 1);
    return;
  }
  // Una } en una línea vacía vuelve al margen de su bloque.
  if (typed === "}" && start === end && /\n[ \t]*  $/.test(value.slice(0, start))) {
    e.preventDefault();
    typeInto(area, start - 2, start, "}");
    return;
  }
  if (!PAIRS[typed]) return;
  const quote = PAIRS[typed] === typed;
  if (start === end) {
    if (next && !/[\s)\]},;:>]/.test(next)) return;
    if (quote && (/[\w$áéíóúñ]/i.test(before) || before === typed)) return;
    // Dentro de un texto o de un comentario, un apóstrofo es solo eso.
    if (lang === "sql") {
      const here = splitSql(value).find(p => p.at < start && p.at + p.text.length > start);
      if (here && /^(?:string|comment)$/.test(here.type)) return;
    } else if (lang === "java") {
      const here = splitJava(value).find(p => p.at < start && p.at + p.text.length > start);
      if (here && /^(?:string|comment)$/.test(here.type)) return;
    } else if (lang !== "html" && lang !== "css") {
      const here = tokenizeJs(value, lang).find(p => p.at < start && p.at + p.text.length > start);
      if (here && /^(?:string|comment|plain|regex)$/.test(here.type)) return;
      if (/^\s*\/\/|[^:]\/\/[^"'`]*$/.test(value.slice(value.lastIndexOf("\n", start - 1) + 1, start))) return;
    } else if (lang === "html" && !/<[^>]*$/.test(value.slice(0, start)) && !/<style[^>]*>(?:(?!<\/style)[\s\S])*$/i.test(value.slice(0, start))) return;
  }
  e.preventDefault();
  (area.autoClosed = area.autoClosed || new Set()).add(typed);
  typeInto(area, start, end, typed + value.slice(start, end) + PAIRS[typed], 1, 1 + end - start);
  if (typed === "(") updateSignature(area);
  if (quote || typed === "<") updateSuggest(area);
}

/* Convierte un <textarea> en editor. context() devuelve { lang, html, base, page, network, fn, types }. */
function attachSuggest(area, context) {
  area.codeContext = context;
  area.setAttribute("aria-autocomplete", "list");
  area.setAttribute("aria-controls", "suggestList");
  area.addEventListener("focus", () => { if (suggestOn && !/^(?:css|html|sql|java)$/.test(context().lang)) startEngine(); });
  area.addEventListener("blur", () => { closeSuggest(); closeSignature(); });
  area.addEventListener("beforeinput", e => smartTyping(area, e));
  area.addEventListener("input", e => {
    if (area.ownTyping || document.activeElement !== area) return;
    const typing = !e.inputType || /^insert(?:Text|CompositionText)$/.test(e.inputType) || (/^delete/.test(e.inputType) && !suggestBox.hidden);
    if (typing) updateSuggest(area);
    else closeSuggest();
    if (!signatureBox.hidden || /[(,]/.test(e.data || "")) updateSignature(area);
  });
  area.addEventListener("keydown", e => {
    if (e.key === " " && e.ctrlKey) { e.preventDefault(); updateSuggest(area, true); return; }
    if (suggestBox.hidden) {
      if (e.key === "Escape") closeSignature();
      else if (/^(?:Arrow|Home|End)/.test(e.key)) closeSignature();
      return;
    }
    const last = suggest.options.length - 1;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      suggest.index = e.key === "ArrowDown" ? (suggest.index === last ? 0 : suggest.index + 1) : (suggest.index || last + 1) - 1;
      suggest.moved = true;
      markSuggest();
    // En el celular se elige tocando; Enter sigue siendo una línea nueva.
    } else if (e.key === "Tab" || (e.key === "Enter" && !e.isComposing && (suggest.moved || (!touch.matches && (suggest.options[suggest.index].bare || suggest.options[suggest.index].label !== suggest.typed))))) acceptSuggest();
    else if (e.key === "Escape") closeSuggest();
    else {
      if (/^(?:ArrowLeft|ArrowRight|Home|End|Enter)$/.test(e.key)) closeSuggest();
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  });
  area.addEventListener("click", closeSuggest);
  area.addEventListener("scroll", () => { if (!suggestBox.hidden) placeSuggest(); closeSignature(); });
}
window.addEventListener("scroll", () => { if (!suggestBox.hidden) placeSuggest(); if (!signatureBox.hidden) closeSignature(); }, { passive: true });
if (window.visualViewport) window.visualViewport.addEventListener("resize", () => { if (!suggestBox.hidden) placeSuggest(); });

function initSuggest() {
  const picker = $("suggestPicker");
  picker.checked = suggestOn;
  picker.addEventListener("change", () => {
    suggestOn = picker.checked;
    try { localStorage.setItem(SUGGEST_KEY, suggestOn ? "si" : "no"); } catch (err) { /* sin persistencia */ }
  });
}
