"use strict";
/* Un icono de Lucide, de los que están en index.html (ver scripts/iconos.mjs), y el de cada
   etapa de la ruta. */
const icon = (name, cls = "") => "<svg" + (cls ? " class=\"" + cls + "\"" : "") + " aria-hidden=\"true\"><use href=\"#i-" + name + "\"/></svg>";
const STAGE_ICONS = {
  html: { icon: "app-window" }, js: { icon: "braces" }, ts: { icon: "shapes" }, react: { icon: "atom" }, node: { icon: "terminal" },
  sql: { icon: "database" }, oficio: { icon: "wrench" }, git: { icon: "git-branch" }, java: { icon: "coffee" },
  python: { icon: "zap" }, bash: { icon: "square-terminal" }
};
// La pieza ondulada de la app, con un icono dentro.
function iconMark(name, cls = "") {
  const mark = document.createElement("span");
  mark.className = "icon-mark" + (cls && " " + cls);
  mark.setAttribute("aria-hidden", "true");
  mark.innerHTML = icon(name);
  return mark;
}
