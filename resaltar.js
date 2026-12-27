"use strict";
/* Colores de sintaxis para JavaScript, HTML y CSS, sin dependencias. Divide el código en
   partes y crea un <span> por cada una; nunca interpreta el texto como HTML. */

const TOKENS = new RegExp([
  /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))/,
  /(?<string>"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?)/,
  /(?<number>\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?\b)/,
  /(?<keyword>\b(?:async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|from|function|if|import|in|instanceof|let|new|of|return|static|super|switch|this|throw|try|typeof|var|void|while|yield)\b)/,
  /(?<literal>\b(?:true|false|null|undefined|NaN|Infinity)\b)/,
  /(?<call>[A-Za-z_$][\w$]*(?=\s*\())/,
  /(?<name>[A-Za-z_$][\w$]*)/
].map(r => r.source).join("|"), "g");

// Palabras que solo son especiales en TypeScript.
const TS_KEYWORDS = /^(?:interface|type|enum|readonly|keyof|as|implements|infer|declare|abstract|private|public|protected)$/;
const TS_TYPES = /^(?:string|number|boolean|unknown|never|any|object|Partial|Pick|Omit|Record|Readonly|ReturnType|Promise|Array)$/;

const colored = (type, text) => {
  const span = document.createElement("span");
  span.className = "tk-" + type;
  span.textContent = text;
  return span;
};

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
    else if (groups.at) { type = "keyword"; atRule = /^@(media|supports|keyframes|container|layer)$/.test(text); }
    else if (groups.brace) {
      if (text === "{") { blocks.push(!atRule); atRule = false; } else if (text === "}") blocks.pop();
    } else if (inside || atRule) type = groups.call ? "call" : groups.number ? "number" : /^\s*:(?!:)/.test(code.slice(index + text.length)) ? "type" : null;
    else type = "tag";
    if (!type) continue;
    parts.push(code.slice(last, index), colored(type, text));
    last = index + text.length;
  }
  return [...parts, code.slice(last)];
}
function highlightHtml(code) {
  const parts = [];
  let last = 0;
  const token = /(<!--[\s\S]*?(?:-->|$))|(<style\b[^>]*>)([\s\S]*?)(?=<\/style|$)|(<!?\/?[a-zA-Z][\w-]*)((?:"[^"]*"?|'[^']*'?|[^"'<>])*)(>?)/gi;
  const tag = (open, attributes, close) => {
    parts.push(colored("tag", open));
    let from = 0;
    for (const { 0: all, 1: name, 2: equal = "", 3: value, index } of attributes.matchAll(/([\w:@.-]+)(\s*=\s*)?("[^"]*"?|'[^']*'?)?/g)) {
      parts.push(attributes.slice(from, index), colored("call", name), equal);
      if (value) parts.push(colored("string", value));
      from = index + all.length;
    }
    parts.push(attributes.slice(from), colored("tag", close));
  };
  for (const m of code.matchAll(token)) {
    parts.push(code.slice(last, m.index));
    if (m[1]) parts.push(colored("comment", m[1]));
    else if (m[2]) {
      tag("<style", m[2].slice(6, -1), ">");
      parts.push(...highlightCss(m[3]));
    } else tag(m[4], m[5], m[6]);
    last = m.index + m[0].length;
  }
  return [...parts, code.slice(last)];
}

// lang: sin valor es JavaScript; "ts", "jsx", "tsx", "html" o "css".
function highlightInto(element, code, lang) {
  if (lang === "html" || lang === "css") {
    element.replaceChildren(...(lang === "css" ? highlightCss(code) : highlightHtml(code)).filter(part => part !== ""));
    return;
  }
  const isTs = lang === "ts" || lang === "tsx", isJsx = lang === "jsx" || lang === "tsx";
  const parts = [];
  let last = 0;
  for (const match of code.matchAll(TOKENS)) {
    let type = Object.keys(match.groups).find(k => match.groups[k] !== undefined);
    // <div, </div o <Tarjeta: una etiqueta, salvo que antes haya un nombre (lista<T>).
    if (isJsx && /<\/$|(?:^|[^\w)])<$/.test(code.slice(Math.max(0, match.index - 3), match.index))) type = "tag";
    if (isTs && (type === "name" || type === "call")) {
      if (TS_KEYWORDS.test(match[0])) type = "keyword";
      else if (TS_TYPES.test(match[0])) type = "type";
    }
    if (type === "name") continue;
    if (match.index > last) parts.push(code.slice(last, match.index));
    parts.push(colored(type, match[0]));
    last = match.index + match[0].length;
  }
  parts.push(code.slice(last));
  element.replaceChildren(...parts);
}
