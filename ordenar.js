"use strict";
/* «Ordenar»: sangría, espacios y saltos de línea con Prettier, sin cambiar lo que hace el
   código. Prettier (vendor/prettier/, hasta 270 KB comprimido) se descarga la primera vez que se usa, y
   solo las partes que hacen falta para ese lenguaje. */

const FORMATTERS = {
  js: { parser: "babel", plugins: ["babel", "estree"] },
  ts: { parser: "babel-ts", plugins: ["babel", "estree"] },
  css: { parser: "css", plugins: ["postcss"] },
  html: { parser: "html", plugins: ["html", "postcss", "babel", "estree"] }
};
FORMATTERS.jsx = FORMATTERS.node = FORMATTERS.dom = FORMATTERS.js;
FORMATTERS.tsx = FORMATTERS.ts;
FORMATTERS.web = FORMATTERS.html;
const formatterFor = lang => (Object.hasOwn(FORMATTERS, lang || "js") ? FORMATTERS[lang || "js"] : null);

const prettierParts = new Map();
function prettierPart(name) {
  if (!prettierParts.has(name)) {
    const part = loadScript("vendor/prettier/" + name + ".js");
    prettierParts.set(name, part);
    part.catch(() => prettierParts.delete(name)); // permite reintentar
  }
  return prettierParts.get(name);
}

// Lo que impide ordenar una página: Prettier cerraría a su manera lo que quedó abierto.
const brokenPage = (code, lang) => (lang === "html" || lang === "css" ? pageNotes(code, lang).find(n => /falta|cierra|abre otro|va antes|no entiendo/.test(n)) : "");

/* Devuelve el código ordenado, o lanza un Error con el motivo en español. */
async function orderCode(code, lang) {
  const { parser, plugins } = formatterFor(lang);
  if (!code.trim()) return code;
  const broken = brokenPage(code, lang);
  if (broken) throw new Error("Antes de ordenar, corrige esto. " + broken);
  try {
    await Promise.all(["standalone", ...plugins].map(prettierPart));
  } catch (e) { throw new Error("No se pudo descargar la herramienta. Prueba otra vez con conexión."); }
  const format = printWidth => prettier.format(code, { parser, plugins: plugins.map(name => prettierPlugins[name]), printWidth, arrowParens: "avoid" });
  try {
    if (parser !== "html") return await format(80);
    // Para no agregar espacios que se verían, Prettier a veces corta una etiqueta por la mitad
    // (</label y > en otra línea). Con más ancho no le hace falta.
    let page = "";
    for (const width of [80, 110, 150, 400]) {
      page = await format(width);
      if (!/<\/[\w-]+\n|<[\w-]+\n\s*>|^\s*>\s*\S/m.test(page)) break;
    }
    // <br />, como en React, es válido, pero en HTML se enseña <br>.
    return page.replace(/<(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)\b((?:"[^"]*"|'[^']*'|[^"'<>])*?)(\n\s*| )\/>/gi, (all, tag, rest, gap) => "<" + tag + rest + (gap === " " ? "" : gap) + ">");
  } catch (error) {
    const line = error.loc && error.loc.start && error.loc.start.line;
    throw new Error("No se puede ordenar: el código no está completo o tiene un error" + (line ? " en la línea " + line : "") + ".");
  }
}

// El cursor queda junto a la misma letra: se cuentan las que hay antes, sin espacios.
function sameSpot(before, pos, after) {
  let left = before.slice(0, pos).replace(/\s/g, "").length, i = 0;
  while (left > 0 && i < after.length) if (/\S/.test(after[i++])) left--;
  return i;
}

/* Ordena lo que hay en area. write(código) lo guarda y vuelve a dibujar; button avisa que trabaja. */
async function orderArea(area, lang, write, button) {
  if (button && button.disabled) return;
  const code = area.value, pos = area.selectionStart, focused = document.activeElement === area;
  const slow = setTimeout(() => { if (button) button.textContent = "Ordenando…"; }, 250);
  if (button) button.disabled = true;
  try {
    const ordered = await orderCode(code, lang);
    if (area.value !== code || !area.isConnected) return; // se siguió escribiendo
    if (ordered.trimEnd() === code.trimEnd()) { showToast("Ya estaba ordenado."); return; }
    write(ordered);
    if (focused) { const spot = sameSpot(code, pos, ordered); area.setSelectionRange(spot, spot); }
    buzz("tap");
    showToast("Código ordenado.", "Deshacer", () => write(code));
  } catch (error) {
    showToast(error.message);
  } finally {
    clearTimeout(slow);
    if (button) { button.disabled = false; button.textContent = "Ordenar"; }
  }
}
// El mismo atajo que en VS Code.
const isOrderKey = e => e.shiftKey && e.altKey && !e.ctrlKey && e.code === "KeyF";

function initOrder() {
  const langOf = () => (typeof activeEditorLang === "function" ? activeEditorLang() : session.exercise.lang);
  $("orderCode").addEventListener("click", () => orderArea(editor, langOf(), setCode, $("orderCode")));
  editor.addEventListener("keydown", e => {
    if (!isOrderKey(e) || !formatterFor(langOf())) return;
    e.preventDefault();
    $("orderCode").click();
  });
}
