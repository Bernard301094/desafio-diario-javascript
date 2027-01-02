"use strict";
/* Colores de sintaxis para JavaScript, TypeScript, JSX, HTML y CSS, sin dependencias. Divide
   el código en partes y crea un <span> por cada una; nunca interpreta el texto como HTML. */

const colored = (type, text) => {
  const span = document.createElement("span");
  span.className = "tk-" + type;
  span.textContent = text;
  return span;
};

/* ===== JavaScript, TypeScript y JSX =====
   Primero se separa el código en partes, sabiendo si está en código, en una
   plantilla o en una etiqueta de JSX. Después se decide qué es cada nombre: un
   parámetro, una función, una propiedad... Así cada cosa tiene su color. */
const words = text => new Set(text.split(" "));
// Las que deciden qué se ejecuta, y las que declaran u operan.
const CONTROL = words("if else for while do switch case break continue return throw try catch finally await yield import export from default");
const DECLARE = words("const let var function class new typeof instanceof in of delete void async extends static get set");
const LITERALS = words("true false null undefined NaN Infinity");
const SELF = words("this super");
const TS_KEYWORDS = words("interface type enum readonly keyof as implements infer declare abstract private public protected satisfies is");
const TS_TYPES = words("string number boolean unknown never any object void symbol bigint");
const BUILTINS = words("console Math JSON Object Array String Number Boolean Date RegExp Map Set WeakMap WeakSet Promise Symbol BigInt Error TypeError RangeError SyntaxError Intl Reflect Proxy document window localStorage sessionStorage React ReactDOM globalThis navigator location");
const LEXER = /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<string>"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(?<number>\b(?:0[xXbBoO][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)n?)|(?<name>[\p{L}_$#][\p{L}\p{N}_$]*)|(?<space>\s+)|(?<operator>=>|\.{3}|\?\.|[-+*/%=!<>&|^~?:]+)|(?<other>[\s\S])/uy;
const REGEX = /\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*/y;

function splitJs(code, jsx) {
  const parts = [];
  const push = (type, text) => { if (text) parts.push({ type, text, at: i }); i += text.length; };
  const stack = []; // dónde estamos: "`", "{" de plantilla o JSX, "tag" y "children"
  let i = 0, previous = null, brackets = 0;
  // ¿Aquí empieza un valor? Distingue una división de una expresión regular, y < de una etiqueta.
  const expectsValue = () => !previous || previous.type === "operator" || /^[([{,;]$/.test(previous.text) ||
    (previous.type === "name" && /^(?:return|typeof|case|in|of|do|else|await|yield|default|throw|void)$/.test(previous.text)) || previous.type === "jsx";
  const match = regex => { regex.lastIndex = i; const m = regex.exec(code); return m && m[0]; };
  const template = () => { // desde la comilla o desde el } hasta el ${ o el cierre
    const text = match(/(?:\\[\s\S]|\$(?!\{)|[^`\\$])*/y);
    push("string", text);
    if (code[i] === "`") { push("string", "`"); stack.pop(); previous = { type: "string", text: "`" }; }
    else if (code[i] === "$") { push("escape", "${"); stack.push("${"); previous = null; }
  };
  while (i < code.length) {
    const place = stack.at(-1);
    if (place === "`") { template(); continue; }
    if (place === "children") {
      push("plain", match(/[^<{]*/y));
      if (code[i] === "{") { push("escape", "{"); stack.push("{jsx"); previous = null; }
      else if (code[i] === "<") {
        const open = match(/<\/?/y);
        push("tag", open);
        if (open === "</") stack.pop();
        stack.push(open === "</" ? "closing" : "tag");
        previous = null;
      }
      continue;
    }
    if (place === "tag" || place === "closing") {
      const space = match(/\s+/y);
      if (space) { push("space", space); continue; }
      const name = match(/[\p{L}_$][\p{L}\p{N}_$.:-]*/uy);
      if (name) { push(previous ? "attr" : /^[A-Z]/.test(name) ? "component" : "tag", name); previous = { type: "jsx", text: name }; continue; }
      const string = match(/"[^"]*"?|'[^']*'?/y);
      if (string) { push("string", string); continue; }
      if (code[i] === "{") { push("escape", "{"); stack.push("{jsx"); previous = null; continue; }
      const end = match(/\/>|>/y);
      if (end) {
        push("tag", end);
        stack.pop();
        if (end === ">" && place === "tag") stack.push("children");
        previous = { type: "string", text: end };
        continue;
      }
      push("operator", code[i]);
      continue;
    }
    if (jsx && code[i] === "<" && /[\p{L}>]/u.test(code[i + 1] || "") && expectsValue() && !/^<\p{L}[\p{L}\p{N}]*(?:,| extends )/u.test(code.slice(i, i + 40))) {
      push("tag", "<");
      stack.push("tag");
      previous = null;
      continue;
    }
    if (code[i] === "`") { push("string", "`"); stack.push("`"); continue; }
    if (code[i] === "/" && expectsValue()) {
      const regex = match(REGEX);
      if (regex) { push("regex", regex); previous = { type: "regex", text: regex }; continue; }
    }
    LEXER.lastIndex = i;
    const m = LEXER.exec(code), type = Object.keys(m.groups).find(k => m.groups[k] !== undefined);
    if (/^[([{]$/.test(m[0])) {
      push("bracket" + brackets++ % 3, m[0]);
      stack.push(m[0]);
    } else if (/^[)\]}]$/.test(m[0])) {
      if (place === "${" || place === "{jsx") {
        if (m[0] === "}") { push("escape", "}"); stack.pop(); previous = { type: "string", text: "}" }; continue; }
        push("other", m[0]);
      } else if (place) {
        stack.pop();
        brackets = Math.max(0, brackets - 1);
        push("bracket" + brackets % 3, m[0]);
      } else push("other", m[0]); // sobra un cierre
    } else push(type, m[0]);
    if (type !== "space" && type !== "comment") previous = { type, text: m[0] };
  }
  return parts;
}

function classifyJs(parts, isTs) {
  const real = parts.filter(p => p.type !== "space" && p.type !== "comment");
  const pairs = new Map(), open = [];
  real.forEach((p, n) => {
    if (/^[([{]$/.test(p.text) || p.text === "${") open.push(n);
    else if (/^[)\]}]$/.test(p.text) && open.length) { const o = open.pop(); pairs.set(o, n); pairs.set(n, o); }
  });
  const is = (n, text) => real[n] && real[n].text === text;
  // Parámetros: desde sus paréntesis hasta el final de su función.
  const scopes = [];
  const bodyEnd = n => {
    if (is(n, "{") && pairs.has(n)) return pairs.get(n);
    for (let k = n; k < real.length; k++) {
      if (/^[,;)\]}]$/.test(real[k].text)) return k;
      if (pairs.get(k) > k) k = pairs.get(k);
    }
    return real.length;
  };
  real.forEach((p, n) => {
    if (p.text === "=>") {
      const before = real[n - 1];
      if (before && before.type === "name" && !is(n - 2, ":")) scopes.push({ from: n - 1, to: bodyEnd(n + 1), names: new Set([before.text]) });
      return;
    }
    if (p.text !== "(" || !pairs.has(n)) return;
    const close = pairs.get(n);
    let head = n - 1; // antes de los genéricos: nombre<T>(
    if (isTs && real[head] && /^>+$/.test(real[head].text)) while (head > 0 && real[head].text !== "<") head--;
    if (is(head, "<")) head--;
    const before = real[head];
    let after = close + 1;
    if (isTs && is(after, ":")) while (real[after] && !/^(?:=>|\{|;|\))$/.test(real[after].text)) after++;
    const declared = is(head, "function") || is(head - 1, "function") || is(head - 2, "function");
    const method = is(after, "{") && before && before.type === "name" && !CONTROL.has(before.text);
    if (!is(after, "=>") && !declared && !method) return;
    const names = new Set();
    let depth = 0, skipping = false; // después de = o de : (en TypeScript) no hay nombres nuevos
    for (let k = n + 1; k < close; k++) {
      const { text, type } = real[k];
      if (/^[([{]$/.test(text)) depth++;
      else if (/^[)\]}]$/.test(text)) depth--;
      else if (text === ",") skipping = false;
      else if (text === "=" || (text === ":" && depth === 0) || (isTs && text === "?:")) skipping = true;
      else if (type === "name" && !skipping && !is(k + 1, ":") || (type === "name" && !skipping && depth === 0)) names.add(text);
      if (skipping && pairs.get(k) > k) { k = pairs.get(k); depth--; }
    }
    if (names.size) scopes.push({ from: n, to: is(after, "=>") ? bodyEnd(after + 1) : is(after, "{") ? bodyEnd(after) : close, names });
  });

  real.forEach((p, n) => {
    if (p.type !== "name") return;
    const before = real[n - 1], after = real[n + 1], text = p.text;
    const afterDot = before && (before.text === "." || before.text === "?.");
    const calls = after && (after.text === "(" || (after.type === "string" && after.text === "`"));
    const key = after && /^\??:$/.test(after.text) && before && (/^[{,;]$/.test(before.text) || before.text === "readonly" || (isTs && !/^[([?]$/.test(before.text) && /\n/.test(p.gap || "")));
    if (afterDot) p.type = calls ? "call" : "prop";
    else if (key && !scopes.some(s => s.names.has(text) && n > s.from && n < s.to && !is(n - 1, "{") && !is(n - 1, ","))) p.type = "prop";
    else if (LITERALS.has(text)) p.type = "literal";
    else if (SELF.has(text)) p.type = "self";
    else if (CONTROL.has(text) && !(text === "from" && !(after && after.type === "string"))) p.type = "control";
    else if (isTs && TS_TYPES.has(text) && !calls) p.type = "type";
    else if (DECLARE.has(text) && !(/^(?:get|set|of|async|static)$/.test(text) && (!after || !/^(?:name|string|bracket\d)$/.test(after.type) || (calls && text !== "async")))) p.type = "keyword";
    else if (isTs && TS_KEYWORDS.has(text) && after && (after.type === "name" || /^[{[]$/.test(after.text) || text === "as")) p.type = "keyword";
    else if (scopes.some(s => s.names.has(text) && n >= s.from && n < s.to)) p.type = calls ? "call" : "param";
    else if (calls) p.type = /^[A-Z]/.test(text) && !BUILTINS.has(text) ? "class" : BUILTINS.has(text) ? "builtin" : "call";
    else if (BUILTINS.has(text)) p.type = "builtin";
    else if (before && before.text === "function") p.type = "call";
    else if (/^[A-Z][A-Z\d_]+$/.test(text)) p.type = "constant";
    else if (/^[A-Z]/.test(text)) p.type = isTs ? "type" : "class";
    // const suma = (a, b) => ...: suma es una función
    else if (after && after.text === "=" && (is(n + 2, "function") || is(n + 2, "async") || is(n + 3, "=>") || (pairs.get(n + 2) > n && is(pairs.get(n + 2) + 1, "=>")))) p.type = "call";
    else p.type = "variable";
  });
  // Una función propia se ve como función también cuando se pasa sin llamarla: map(doble).
  const own = new Set(real.filter((p, n) => p.type === "call" && real[n - 1] && /^(?:const|let|function)$/.test(real[n - 1].text)).map(p => p.text));
  for (const p of real) {
    if (p.text === "=>") p.type = "keyword";
    else if (p.type === "variable" && own.has(p.text)) p.type = "call";
  }
  return parts;
}
function tokenizeJs(code, lang) {
  const parts = splitJs(code, lang === "jsx" || lang === "tsx");
  let gap = "";
  for (const p of parts) {
    if (p.type === "space" || p.type === "comment") gap += p.text;
    else { p.gap = gap; gap = ""; }
  }
  return classifyJs(parts, lang === "ts" || lang === "tsx");
}

// CSS: el mismo texto significa cosas distintas dentro y fuera de las llaves.
function highlightCss(code) {
  const parts = [], blocks = []; // true si dentro van declaraciones
  let last = 0, atRule = false;
  const token = /(?<comment>\/\*[\s\S]*?(?:\*\/|$))|(?<string>"[^"\n]*"?|'[^'\n]*'?)|(?<at>@[\w-]+)|(?<brace>[{};])|(?<call>[\w-]+(?=\())|(?<number>#[\da-fA-F]{3,8}\b|(?<![\w-])-?\d*\.?\d+(?:%|[a-zA-Z]+)?)|(?<name>--[\w-]+|[.#]?[a-zA-Z][\w-]*|::?[\w-]+)/g;
  for (const { 0: text, index, groups } of code.matchAll(token)) {
    const inside = blocks.at(-1) === true;
    let type = null;
    if (groups.comment) type = "comment";
    else if (groups.string) type = "string";
    else if (groups.at) { type = "control"; atRule = /^@(media|supports|keyframes|container|layer)$/.test(text); }
    else if (groups.brace) {
      if (text === "{") { blocks.push(!atRule); atRule = false; } else if (text === "}") blocks.pop();
    } else if (inside || atRule) type = groups.call ? "call" : groups.number ? "number" : /^\s*:(?!:)/.test(code.slice(index + text.length)) ? "prop" : /^(?:--|:)/.test(text) ? "param" : "value";
    else type = /^\./.test(text) ? "call" : /^#/.test(text) ? "constant" : /^:/.test(text) ? "control" : "tag";
    if (!type) continue;
    parts.push(code.slice(last, index), colored(type, text));
    last = index + text.length;
  }
  return [...parts, code.slice(last)];
}
function highlightHtml(code) {
  const parts = [];
  let last = 0;
  const token = /(<!--[\s\S]*?(?:-->|$))|(<(?:style|script)\b[^>]*>)([\s\S]*?)(?=<\/(?:style|script)|$)|(<!?\/?[a-zA-Z][\w-]*)((?:"[^"]*"?|'[^']*'?|[^"'<>])*)(>?)/gi;
  const tag = (open, attributes, close) => {
    parts.push(colored("tag", open));
    let from = 0;
    for (const { 0: all, 1: name, 2: equal = "", 3: value, index } of attributes.matchAll(/([\w:@.-]+)(\s*=\s*)?("[^"]*"?|'[^']*'?)?/g)) {
      parts.push(attributes.slice(from, index), colored("attr", name), equal);
      if (value) parts.push(colored("string", value));
      from = index + all.length;
    }
    parts.push(attributes.slice(from), colored("tag", close));
  };
  for (const m of code.matchAll(token)) {
    parts.push(code.slice(last, m.index));
    if (m[1]) parts.push(colored("comment", m[1]));
    else if (m[2]) {
      const [open] = /^<\w+/.exec(m[2]), css = /^<style/i.test(open);
      tag(open, m[2].slice(open.length, -1), ">");
      parts.push(...(css ? highlightCss(m[3]) : tokenizeJs(m[3]).map(({ type, text }) => (/^(?:space|plain|other)$/.test(type) ? text : colored(type, text)))));
    } else tag(m[4], m[5], m[6]);
    last = m.index + m[0].length;
  }
  return [...parts, code.slice(last)];
}

function highlightWeb(code) {
  const parts = [];
  const re = /(?:^|\n)(<!--\s*(index\.html|styles\.css|app\.js)\s*-->\n?)/g;
  const matches = [...String(code || "").matchAll(re)];
  if (!matches.length) return highlightHtml(code);
  let idx = 0;
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const start = m.index + (m[0].startsWith("\n") ? 1 : 0);
    if (start > idx) parts.push(...highlightHtml(code.slice(idx, start)));
    parts.push(colored("comment", m[1]));
    const bodyStart = m.index + m[0].length;
    const bodyEnd = i + 1 < matches.length ? matches[i + 1].index + (matches[i + 1][0].startsWith("\n") ? 1 : 0) : code.length;
    const body = code.slice(bodyStart, bodyEnd);
    const file = m[2];
    if (file === "styles.css") parts.push(...highlightCss(body));
    else if (file === "app.js") parts.push(...tokenizeJs(body).map(({ type, text }) => (/^(?:space|plain|other)$/.test(type) ? text : colored(type, text))));
    else parts.push(...highlightHtml(body));
    idx = bodyEnd;
  }
  return parts;
}

// lang: sin valor es JavaScript; "ts", "jsx", "tsx", "html", "css", "web", "sql", "java", "python", "bash" o "git".
function highlightInto(element, code, lang) {
  if (lang === "web") {
    element.replaceChildren(...highlightWeb(code).filter(part => part !== ""));
    return;
  }
  if (lang === "html" || lang === "css") {
    element.replaceChildren(...(lang === "css" ? highlightCss(code) : highlightHtml(code)).filter(part => part !== ""));
    return;
  }
  if (lang === "bash") {
    element.replaceChildren(...splitBash(code).map(({ type, text }) => (/^(?:space|other)$/.test(type) ? text : colored(type, text))));
    return;
  }
  if (lang === "git") {
    element.replaceChildren(...highlightShell(code));
    return;
  }
  if (lang === "sql" || lang === "java" || lang === "python") {
    element.replaceChildren(...(lang === "sql" ? highlightSql(code) : (lang === "python" ? splitPython(code) : splitJava(code)).map(({ type, text }) => (/^(?:space|other)$/.test(type) ? text : colored(type, text)))));
    return;
  }
  const parts = tokenizeJs(code, lang).map(({ type, text }) => (/^(?:space|plain|other)$/.test(type) ? text : colored(type, text)));
  element.replaceChildren(...parts);
}

const PY_CONTROL = new Set("if elif else for while break continue return yield try except finally raise with as pass assert match case".split(" "));
const PY_WORDS = new Set("def class lambda import from global nonlocal del and or not in is async await".split(" "));
const PY_BUILTINS = new Set("print len range list dict set tuple str int float bool sum min max sorted enumerate zip map filter round abs any all input open isinstance type".split(" "));
function splitPython(code) {
  const token = /(?<space>\s+)|(?<comment>#[^\n]*)|(?<string>[fFrRbBuU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?))|(?<number>\b\d[\d_]*(?:\.\d+)?\b)|(?<meta>@\w+)|(?<word>[\p{L}_][\p{L}\p{N}_]*)|(?<other>[^])/gu;
  return [...code.matchAll(token)].map(({ 0: text, index, groups }) => {
    let type = Object.keys(groups).find(k => groups[k] !== undefined);
    if (type === "meta") type = "attr";
    else if (type === "word") {
      const next = code.slice(index + text.length), before = code.slice(Math.max(0, index - 3), index);
      type = /^(?:None|True|False)$/.test(text) ? "literal" : text === "self" ? "self"
        : PY_CONTROL.has(text) ? "control" : PY_WORDS.has(text) ? "keyword"
        : PY_BUILTINS.has(text) ? "builtin" : /^\s*\(/.test(next) ? "call"
        : /^\p{Lu}/u.test(text) ? "class" : /\.$/.test(before) ? "prop" : "variable";
    } else if (type === "other") type = /[-+*/%=<>!&|:@]/.test(text) ? "operator" : "other";
    return { type, text, at: index };
  });
}

// Las piezas de un programa en Java: { type, text, at }.
function splitJava(code) {
  const token = /(?<space>\s+)|(?<comment>\/\/.*|\/\*[^]*?(?:\*\/|$))|(?<string>"""[^]*?(?:"""|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(?<number>\d[\d_]*(?:\.\d+)?[LlFfDd]?)|(?<meta>@\w+)|(?<word>[\p{L}_$][\p{L}\p{N}_$]*)|(?<other>[^])/gu;
  return [...code.matchAll(token)].map(({ 0: text, index, groups }) => {
    let type = Object.keys(groups).find(k => groups[k] !== undefined);
    if (type === "meta") type = "attr";
    else if (type === "word") {
      const next = code.slice(index + text.length), before = code.slice(Math.max(0, index - 3), index);
      type = /^(?:null|true|false)$/.test(text) ? "literal" : JAVA_PRIMITIVES.has(text) || text === "var" || text === "void" ? "type" : /^(?:this|super)$/.test(text) ? "self"
        : /^(?:if|else|for|while|do|switch|case|default|break|continue|return|throw|try|catch|finally|yield)$/.test(text) ? "control" : JAVA_WORDS.has(text) ? "keyword"
          : /^\s*\(/.test(next) ? (/^\p{Lu}/u.test(text) ? "class" : "call") : /^\p{Lu}[\p{Lu}\p{N}_]+$/u.test(text) ? "constant" : /^\p{Lu}/u.test(text) ? "class" : /\.$/.test(before) ? "prop" : "variable";
    } else if (type === "other") type = /[-+*/%=<>!&|?:]/.test(text) ? "operator" : "other";
    return { type, text, at: index };
  });
}

// Órdenes de la terminal: programa, orden de git, opciones y textos.
function highlightShell(code) {
  const token = /((?:^|\s)#.*)|("(?:[^"\\]|\\.)*"?|'[^']*'?)|(^\s*(?:@\w+\s+)?|&&\s*|;\s*)([\w.-]+)( [a-z][\w-]*)?|(\s--?[\w-]+)|(>>?|&&|;)/gm;
  const parts = [];
  let last = 0;
  for (const m of code.matchAll(token)) {
    const [all, comment, string, lead, name, order, option, sign] = m;
    parts.push(code.slice(last, m.index));
    if (comment) parts.push(colored("comment", comment));
    else if (string) parts.push(colored("string", string));
    else if (name) parts.push(lead, colored("call", name), ...(order ? [/^(?:git|npm|gh)$/.test(name) ? colored("keyword", order) : order] : []));
    else if (option) parts.push(colored("prop", option));
    else parts.push(colored("operator", sign));
    last = m.index + all.length;
  }
  return [...parts, code.slice(last)];
}

// ===== SQL =====
const SQL_WORDS = new Set(("select from where and or not in is null like between order by group having limit offset distinct as asc desc join inner left right full outer cross on using union all except intersect " +
  "insert into values update set delete create table drop alter add column index view unique primary key foreign references default check constraint begin commit rollback transaction " +
  "case when then else end exists with recursive over partition rows range unbounded preceding following current row top").split(" "));
const SQL_TYPES = /^(?:integer|int|text|real|numeric|varchar|nvarchar|char|date|datetime|decimal|float|bit|boolean)$/i;
// Las piezas de una consulta: { type, text, at }. type es space, comment, string, name…
function splitSql(code) {
  const token = /(?<space>\s+)|(?<comment>--.*|\/\*[^]*?(?:\*\/|$))|(?<string>'(?:[^']|'')*'?|"[^"\n]*"?)|(?<number>\d+(?:\.\d+)?)|(?<word>[\p{L}_][\p{L}\p{N}_]*)|(?<other>[^])/gu;
  return [...code.matchAll(token)].map(({ 0: text, index, groups }) => {
    let type = Object.keys(groups).find(k => groups[k] !== undefined);
    if (type === "word") {
      const next = code.slice(index + text.length);
      type = /^(?:null|true|false)$/i.test(text) ? "literal" : SQL_WORDS.has(text.toLowerCase()) ? "keyword" : /^\s*\(/.test(next) && !/\b(?:into|table)\s+$/i.test(code.slice(0, index)) ? "call"
        : SQL_TYPES.test(text) ? "type" : /^\s*\./.test(next) || /\b(?:from|join|into|update|table|references)\s+$/i.test(code.slice(0, index)) ? "class" : "prop";
    } else if (type === "other") type = /[-+*/%=<>!|]/.test(text) ? "operator" : "other";
    return { type, text, at: index };
  });
}
const highlightSql = code => splitSql(code).map(({ type, text }) => (/^(?:space|other)$/.test(type) ? text : colored(type, text)));
