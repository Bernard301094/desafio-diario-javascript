"use strict";
/* Colores de sintaxis para JavaScript, sin dependencias. Divide el código en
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

// lang: sin valor es JavaScript; "ts", "jsx" o "tsx".
function highlightInto(element, code, lang) {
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
    const span = document.createElement("span");
    span.className = "tk-" + type;
    span.textContent = match[0];
    parts.push(span);
    last = match.index + match[0].length;
  }
  parts.push(code.slice(last));
  element.replaceChildren(...parts);
}
