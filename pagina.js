"use strict";
/* Ejercicios y lecciones de HTML y CSS. Con lang "html", lo que se escribe es la
   página; con "css", la página ya está (html) y se escribe su aspecto. Se dibuja en
   la misma vista previa que React y el DOM (vista.js), sin descargar nada. Los
   tests son JavaScript y miran el resultado: style, box, viewport… */

const isPage = ex => ex.lang === "html" || ex.lang === "css";
const isWeb = ex => ex.lang === "web";
const WEB_MARK = /^<!--\s*(index\.html|styles\.css|app\.js)\s*-->$/m;
const isPackedWeb = code => typeof code === "string" && WEB_MARK.test(code);
function packWebFiles({ html = "", css = "", js = "" }) {
  return "<!-- index.html -->\n" + String(html).trimEnd() + "\n\n<!-- styles.css -->\n" + String(css).trimEnd() + "\n\n<!-- app.js -->\n" + String(js).trimEnd() + "\n";
}
function unpackWebFiles(code) {
  const out = { html: "", css: "", js: "" };
  const text = String(code || "").replace(/\r/g, "");
  if (isPackedWeb(text)) {
    const map = { "index.html": "html", "styles.css": "css", "app.js": "js" };
    const matches = [...text.matchAll(/^<!--\s*(index\.html|styles\.css|app\.js)\s*-->$/gm)];
    matches.forEach((m, i) => {
      const start = m.index + m[0].length, end = i + 1 < matches.length ? matches[i + 1].index : text.length;
      out[map[m[1]]] = text.slice(start, end).replace(/^\n+/, "").replace(/\n+$/, "");
    });
    return out;
  }
  // Si se pega HTML suelto con <style> y <script>, lo separa automáticamente.
  const styles = [], scripts = [];
  out.html = text
    .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, b) => { styles.push(b.trim()); return ""; })
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (_, b) => { scripts.push(b.trim()); return ""; })
    .trim();
  out.css = styles.join("\n\n");
  out.js = scripts.join("\n\n");
  return out;
}

// Solo lo que ya trae el navegador: aquí el aspecto es lo que se aprende.
const PAGE_CSS = "html{background:#fff;color:#1b2340;font:16px/1.5 system-ui,-apple-system,Roboto,sans-serif;scrollbar-width:none}body{margin:12px}";

// La imagen de los ejemplos, foto.svg, para que funcionen sin conexión.
const PICTURE = "data:image/svg+xml," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='200' viewBox='0 0 320 200'><path fill='#bfe3f5' d='M0 0h320v200H0z'/><circle cx='250' cy='52' r='24' fill='#f7df1e'/><path fill='#5f8f7b' d='M0 160 90 70l60 60 50-40 120 90v20H0z'/><path fill='#2f5d50' d='M0 172c80-26 200-22 320 4v24H0z'/></svg>");

function compilePage(code, ex) {
  return {
    js: "", preview: "", style: ex.lang === "css" ? code : "",
    html: (ex.lang === "html" ? code : ex.html).replace(/(\bsrc\s*=\s*["'])foto\.svg(?=["'])/g, "$1" + PICTURE),
    tests: ex.tests.map(t => ({ js: "return (async () => {\n" + t.run + "\n})();", expected: t.expected }))
  };
}
function compileWeb(code, ex) {
  const { html, css, js } = unpackWebFiles(code);
  const main = js.trim() ? compileJsx(js, { before: [tickTransformer] }) : { js: "", syntax: [] };
  if (main.syntax.length) return { syntax: main.syntax };
  return {
    syntax: [],
    compiled: {
      js: main.js, preview: "", style: css,
      html: html.replace(/(\bsrc\s*=\s*["'])foto\.svg(?=["'])/g, "$1" + PICTURE),
      tests: ex.tests.map(t => ({ js: "return (async () => {\n" + t.run + "\n})();", expected: t.expected }))
    }
  };
}
function webNotes(code) {
  const { html, css } = unpackWebFiles(code);
  return [
    ...htmlNotes(html).map(n => "HTML · " + n),
    ...cssNotes(css).map(n => "CSS · " + n)
  ].slice(0, 4);
}

// ===== Avisos =====
// El navegador ignora en silencio lo que no entiende. Aquí se dice qué fue.
const lineAt = (text, index) => text.slice(0, index).split("\n").length;
const blank = text => text.replace(/[^\n]/g, " ");

function cssNotes(source, firstLine = 1) {
  const notes = [], css = source.replace(/\/\*[\s\S]*?(\*\/|$)/g, blank);
  const note = (index, text) => notes.push("Línea " + (lineAt(css, index) + firstLine - 1) + ": " + text);
  const open = [];
  for (const { 0: brace, index } of css.replace(/"[^"\n]*"|'[^'\n]*'/g, blank).matchAll(/[{}]/g)) {
    if (brace === "{") open.push(index);
    else if (open.pop() === undefined) note(index, "sobra una llave }.");
  }
  for (const index of open) note(index, "esta llave { no se cierra.");
  if (notes.length) return notes;
  for (const block of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    if (/@font-face/.test(block[1])) continue;
    let index = block.index + block[1].length + 1;
    for (const part of block[2].split(/;(?![^(]*\))/)) {
      const start = index + part.search(/\S|$/);
      index += part.length + 1;
      const text = part.trim();
      if (!text) continue;
      const [, name, value] = /^([\w-]+)\s*:\s*([^]*)$/.exec(text) || [];
      if (!name) note(start, "no entiendo «" + text.split("\n")[0].slice(0, 40) + "». Se escribe propiedad: valor;");
      else if (/\n\s*[\w-]+\s*:/.test(value)) note(start, "falta un punto y coma al final.");
      else if (name.startsWith("--")) continue;
      else if (!CSS.supports(name, "inherit")) note(start, "la propiedad «" + name + "» no existe.");
      else if (!value) note(start, "falta el valor de «" + name + "».");
      else if (!/var\(/.test(value) && !CSS.supports(name, value.replace(/\s*!important$/, ""))) note(start, "«" + value + "» no es un valor válido para " + name + ".");
    }
  }
  return notes;
}

const VOID_TAGS = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
function htmlNotes(source) {
  const notes = [], open = [];
  const html = source.replace(/<!--[\s\S]*?(-->|$)/g, blank);
  const note = (index, text) => notes.push("Línea " + lineAt(html, index) + ": " + text);
  const plain = html.replace(/(<(style|script)\b[^>]*>)([\s\S]*?)(?=<\/\2)/gi, (all, tag, name, body, index) => {
    if (name.toLowerCase() === "style") notes.push(...cssNotes(body, lineAt(html, index + tag.length)));
    return tag + blank(body);
  });
  // <li>Pan<li>: dos iguales sin cerrar en la misma línea son una barra olvidada.
  // <li><b>Pan</li></b>: si más adelante aparece el cierre, era el orden.
  const crossed = [];
  const unclosed = (tags, closer) => {
    for (let i = 0; i < tags.length; i++) {
      const { name, index } = tags[i], next = tags[i + 1];
      const slash = next && next.name === name && lineAt(html, next.index) === lineAt(html, index);
      note(index, slash ? "el segundo <" + name + "> abre otro elemento. Para cerrar el primero se escribe </" + name + ">." : "falta cerrar <" + name + ">.");
      if (closer && !slash) crossed.push({ name, closer, at: notes.length - 1, index });
      if (slash) i++;
    }
  };
  for (const m of plain.matchAll(/<[a-zA-Z/](?:"[^"]*"|'[^']*'|[^"'<>])*(?=<|$)/g)) note(m.index, "a esta etiqueta le falta >.");
  if (notes.length) return notes;
  for (const { index, 1: slash, 2: tag, 3: rest } of plain.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/g)) {
    const name = tag.toLowerCase();
    if (!slash) {
      const parent = open.length && open[open.length - 1].name;
      if (/^[uo]l$/.test(name) && /^[uo]l$/.test(parent)) note(index, "esta <" + name + "> está suelta dentro de otra lista: tiene que ir dentro de un <li>.");
      if (!VOID_TAGS.test(name) && !rest.endsWith("/")) open.push({ name, index });
      continue;
    }
    const at = open.map(o => o.name).lastIndexOf(name);
    const mixed = at < 0 ? crossed.findIndex(c => c.name === name) : -1;
    if (mixed >= 0) {
      const [c] = crossed.splice(mixed, 1);
      notes[c.at] = "Línea " + lineAt(html, c.index) + ": </" + name + "> va antes que </" + c.closer + ">. Se cierra primero la última etiqueta que abriste.";
      continue;
    }
    if (at < 0) { note(index, "</" + name + "> cierra una etiqueta que no está abierta."); continue; }
    unclosed(open.splice(at).slice(1), name);
  }
  unclosed(open);
  return notes;
}
const pageNotes = (code, lang) => (lang === "css" ? cssNotes(code) : htmlNotes(code)).slice(0, 4);

// ===== Vista ancha =====
// Para ver en el celular cómo queda la página en una pantalla grande.
const WIDE = 900;
function wideToggle(frame, host) {
  const fit = () => {
    const on = button.getAttribute("aria-pressed") === "true", k = on ? host.clientWidth / (WIDE + 2) : 1; // 2 de borde
    Object.assign(frame.style, on ? { width: WIDE + "px", boxSizing: "content-box" } : { width: "", boxSizing: "" });
    frame.style.transform = on ? "scale(" + k + ")" : "";
    frame.style.marginBottom = on ? -parseFloat(frame.style.height || 80) * (1 - k) + "px" : "";
  };
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet-btn wide-toggle";
  button.textContent = "Ver en pantalla ancha";
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    button.textContent = on ? "Ver en pantalla angosta" : "Ver en pantalla ancha";
    fit();
  });
  host.append(button);
  return fit; // la altura de la página cambia después
}
