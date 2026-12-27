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

function highlightInto(element, code) {
  const parts = [];
  let last = 0;
  for (const match of code.matchAll(TOKENS)) {
    const type = Object.keys(match.groups).find(k => match.groups[k] !== undefined);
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
