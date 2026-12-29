"use strict";
/* El menú para cortar, copiar y pegar, con el estilo de la app. Solo en Android: en la web,
   el navegador no deja reemplazar el suyo.
   Qué se puede hacer y dónde está el texto lo dice Android, y cada botón ejecuta la acción
   del sistema (scripts/android/TextoPlugin.java). Aquí solo se dibuja. */

const TEXT_ACTIONS = [
  { id: "cortar", name: "Cortar", icon: "scissors" },
  { id: "copiar", name: "Copiar", icon: "copy" },
  { id: "pegar", name: "Pegar", icon: "clipboard-paste" },
  { id: "todo", name: "Todo", icon: "text-select", label: "Seleccionar todo" }
];
const HANDLE = 30; // lo que cuelgan las dos marcas de la selección

const textMenu = node("div", "text-menu");
textMenu.hidden = true;
textMenu.setAttribute("role", "toolbar");
textMenu.setAttribute("aria-label", "Texto seleccionado");

function placeTextMenu({ izquierda, derecha, arriba, abajo }) {
  // Dentro de una hoja abierta: lo que queda fuera no se puede tocar.
  const parent = [...document.querySelectorAll("dialog[open]")].at(-1) || document.body;
  if (textMenu.parentNode !== parent) parent.append(textMenu);
  textMenu.hidden = false;
  const free = freeSpace(), width = textMenu.offsetWidth, height = textMenu.offsetHeight, right = document.documentElement.clientWidth - 8;
  // Arriba del texto; si no cabe, debajo de las marcas; y si tampoco, sobre el texto.
  const above = arriba - height - 10, below = abajo + HANDLE, up = above >= free.top;
  const top = up ? above : below + height <= free.bottom ? below : Math.max(free.top, Math.min(arriba + 8, free.bottom - height));
  textMenu.style.left = Math.max(8, Math.min((izquierda + derecha) / 2 - width / 2, right - width)) + "px";
  textMenu.style.top = top + "px";
  textMenu.classList.toggle("is-below", !up);
}

function showTextMenu(info) {
  const actions = info.abierto ? TEXT_ACTIONS.filter(a => (info.acciones || []).includes(a.id)) : [];
  if (!actions.length) { textMenu.hidden = true; return; }
  const key = actions.map(a => a.id).join();
  if (textMenu.dataset.actions !== key) {
    textMenu.dataset.actions = key;
    textMenu.replaceChildren(...actions.map(a => {
      const button = node("button");
      button.type = "button";
      button.dataset.action = a.id;
      if (a.label) button.setAttribute("aria-label", a.label);
      button.innerHTML = icon(a.icon);
      button.append(node("span", "", a.name));
      return button;
    }));
  }
  placeTextMenu(info);
}

function startTextMenu() {
  const plugin = isNativeApp() && window.Capacitor.Plugins && window.Capacitor.Plugins.Texto;
  if (!plugin) return;
  const run = target => {
    const button = target && target.closest && target.closest(".text-menu button");
    if (!button) return;
    buzz("tick");
    plugin.hacer({ accion: button.dataset.action });
  };
  // Tocar el menú no debe quitar la selección ni el teclado: por eso no llega a ser un clic.
  textMenu.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
  textMenu.addEventListener("mousedown", e => e.preventDefault());
  textMenu.addEventListener("touchend", e => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    run(document.elementFromPoint(touch.clientX, touch.clientY));
  });
  textMenu.addEventListener("click", e => run(e.target));
  plugin.addListener("menu", showTextMenu);
  addEventListener("hashchange", () => { textMenu.hidden = true; });
  // Desde ahora el de Android no sale. Si este archivo fallara antes, seguiría saliendo.
  plugin.menuPropio({ activo: true });
}
startTextMenu();
