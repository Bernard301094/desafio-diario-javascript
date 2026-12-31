"use strict";
/* Ejercicios web integrados (HTML + CSS + JavaScript juntos en 3 pestañas).
   Se ejecutan en el mismo iframe aislado de vista.js: los tests comprueban estructura HTML,
   estilos calculados (style / box) e interactividad real (click, type, submit, key). */

EXERCISES.push(...[
  {
    id: "web-interruptor", title: "Botón de modo oscuro", topic: "Web (HTML+CSS+JS)", difficulty: "Fácil", lang: "web", fn: "", example: "",
    conceptos: ["html-botones", "css-clases", "eventos"],
    description: "Crea una tarjeta interactiva que cambie entre modo claro y modo oscuro.\n- En `index.html`: un contenedor `#tarjeta` con un título `h1` y un botón `#tema` que empiece diciendo `Modo oscuro`.\n- En `styles.css`: `#tarjeta` con fondo claro (`#ffffff`) y texto oscuro (`#1b2340`); cuando tenga la clase `.oscuro`, fondo `#141824` y texto `#f5f7ff`.\n- En `app.js`: al tocar `#tema`, alterna la clase `.oscuro` en `#tarjeta` y cambia el texto del botón entre `Modo claro` y `Modo oscuro`.",
    starter: `<!-- index.html -->
<section id="tarjeta">
  <h1>Mi panel</h1>
  <!-- Agrega el botón #tema -->
</section>

<!-- styles.css -->
#tarjeta {
  padding: 16px;
  border-radius: 12px;
  background: #ffffff;
  color: #1b2340;
}

<!-- app.js -->
// Alterna la clase "oscuro" al hacer clic en #tema
`,
    hints: [
      "En index.html agrega <button id=\"tema\" type=\"button\">Modo oscuro</button> dentro de #tarjeta.",
      "En styles.css agrega la regla #tarjeta.oscuro { background: #141824; color: #f5f7ff; }.",
      "En app.js usa classList.toggle(\"oscuro\") y actualiza boton.textContent según si la clase quedó activa."
    ],
    explanation: "HTML define el botón, CSS define cómo se ve cada estado mediante una clase (.oscuro) y JavaScript solo alterna esa clase y el texto al recibir el clic.",
    solution: `<!-- index.html -->
<section id="tarjeta">
  <h1>Mi panel</h1>
  <button id="tema" type="button">Modo oscuro</button>
</section>

<!-- styles.css -->
#tarjeta {
  padding: 16px;
  border-radius: 12px;
  background: #ffffff;
  color: #1b2340;
}

#tarjeta.oscuro {
  background: #141824;
  color: #f5f7ff;
}

<!-- app.js -->
const tarjeta = document.getElementById("tarjeta");
const boton = document.getElementById("tema");

boton.addEventListener("click", () => {
  const activo = tarjeta.classList.toggle("oscuro");
  boton.textContent = activo ? "Modo claro" : "Modo oscuro";
});
`,
    tests: [
      { text: "Empieza en modo claro con el botón «Modo oscuro»", run: "return text(\"#tema\") === \"Modo oscuro\" && style(\"#tarjeta\", \"background-color\") === \"rgb(255, 255, 255)\";", expected: true },
      { text: "Al tocar el botón activa .oscuro, cambia el fondo a #141824 y dice «Modo claro»", run: "click(\"#tema\"); return has(\"#tarjeta.oscuro\") && style(\"#tarjeta\", \"background-color\") === \"rgb(20, 24, 36)\" && text(\"#tema\") === \"Modo claro\";", expected: true },
      { text: "Un segundo clic vuelve al modo claro", run: "click(\"#tema\"); click(\"#tema\"); return !has(\"#tarjeta.oscuro\") && style(\"#tarjeta\", \"background-color\") === \"rgb(255, 255, 255)\" && text(\"#tema\") === \"Modo oscuro\";", expected: true }
    ]
  },
  {
    id: "web-contador", title: "Contador con colores de estado", topic: "Web (HTML+CSS+JS)", difficulty: "Fácil", lang: "web", fn: "", example: "",
    conceptos: ["html-botones", "css-clases", "dom-cambiar"],
    description: "Construye un contador completo con HTML, CSS y JavaScript.\n- En `index.html`: un elemento `#valor` que empiece en `0`, un botón `#mas` (`+`) y un botón `#menos` (`-`).\n- En `styles.css`: `.positivo` pone color `#0f7a3e` y `.negativo` pone color `#b3261e`.\n- En `app.js`: `#mas` suma 1 y `#menos` resta 1, actualizando `#valor` y aplicando `.positivo` si es mayor que 0, `.negativo` si es menor que 0, o ninguna si es 0.",
    starter: `<!-- index.html -->
<div class="contador">
  <button id="menos" type="button">-</button>
  <strong id="valor">0</strong>
  <button id="mas" type="button">+</button>
</div>

<!-- styles.css -->
.contador {
  display: flex;
  align-items: center;
  gap: 12px;
}

<!-- app.js -->
// Escucha los clics de #mas y #menos
`,
    hints: [
      "En styles.css define .positivo { color: #0f7a3e; } y .negativo { color: #b3261e; }.",
      "Crea una función actualizar() que escriba el número en #valor y ajuste las dos clases con classList.toggle(clase, condicion).",
      "Llama a actualizar() al hacer clic en #mas (n++) y en #menos (n--)."
    ],
    explanation: "Separar el estado (n) en una función actualizar() asegura que el texto y las clases CSS nunca queden desincronizados.",
    solution: `<!-- index.html -->
<div class="contador">
  <button id="menos" type="button">-</button>
  <strong id="valor">0</strong>
  <button id="mas" type="button">+</button>
</div>

<!-- styles.css -->
.contador {
  display: flex;
  align-items: center;
  gap: 12px;
}
.positivo { color: #0f7a3e; }
.negativo { color: #b3261e; }

<!-- app.js -->
const valor = document.getElementById("valor");
let n = 0;

function actualizar() {
  valor.textContent = String(n);
  valor.classList.toggle("positivo", n > 0);
  valor.classList.toggle("negativo", n < 0);
}

document.getElementById("mas").addEventListener("click", () => { n++; actualizar(); });
document.getElementById("menos").addEventListener("click", () => { n--; actualizar(); });
`,
    tests: [
      { text: "Empieza en 0 sin clases de color", run: "return text(\"#valor\") === \"0\" && !has(\"#valor.positivo\") && !has(\"#valor.negativo\");", expected: true },
      { text: "Al sumar dos veces muestra 2 en verde (#0f7a3e)", run: "click(\"#mas\"); click(\"#mas\"); return text(\"#valor\") === \"2\" && style(\"#valor\", \"color\") === \"rgb(15, 122, 62)\";", expected: true },
      { text: "Al bajar a negativo muestra -1 en rojo (#b3261e)", run: "click(\"#menos\"); return text(\"#valor\") === \"-1\" && style(\"#valor\", \"color\") === \"rgb(179, 38, 30)\";", expected: true }
    ]
  },
  {
    id: "web-tarjeta-perfil", title: "Tarjeta desplegable", topic: "Web (HTML+CSS+JS)", difficulty: "Fácil", lang: "web", fn: "", example: "",
    conceptos: ["html-secciones", "css-caja", "dom-cambiar"],
    description: "Crea una tarjeta de perfil con detalles desplegables.\n- En `index.html`: un `<article class=\"perfil\">` con un `h2`, un botón `#verMas` (`Ver más`) y un bloque `#detalles` con clase `.oculto` que contenga una descripción.\n- En `styles.css`: `.perfil` con relleno de `16px` y borde redondeado de `14px`; `.oculto` con `display: none`.\n- En `app.js`: al tocar `#verMas`, alterna `.oculto` en `#detalles` y cambia el texto del botón entre `Ver menos` y `Ver más`.",
    starter: `<!-- index.html -->
<article class="perfil">
  <h2>Laura Gómez</h2>
  <button id="verMas" type="button">Ver más</button>
  <p id="detalles" class="oculto">Desarrolladora frontend especializada en accesibilidad.</p>
</article>

<!-- styles.css -->
.perfil {
  border: 1px solid #d5dbef;
}

<!-- app.js -->
// Muestra u oculta #detalles al tocar #verMas
`,
    hints: [
      "Añade padding: 16px; border-radius: 14px; en .perfil y .oculto { display: none; } en styles.css.",
      "En app.js, oculto = detalles.classList.toggle(\"oculto\") devuelve true si quedó oculto y false si se mostró.",
      "Cambia el texto del botón a oculto ? \"Ver más\" : \"Ver menos\"."
    ],
    explanation: "Controlar la visibilidad mediante una clase .oculto en CSS mantiene el estilo separado de la lógica JavaScript.",
    solution: `<!-- index.html -->
<article class="perfil">
  <h2>Laura Gómez</h2>
  <button id="verMas" type="button">Ver más</button>
  <p id="detalles" class="oculto">Desarrolladora frontend especializada en accesibilidad.</p>
</article>

<!-- styles.css -->
.perfil {
  border: 1px solid #d5dbef;
  padding: 16px;
  border-radius: 14px;
}
.oculto {
  display: none;
}

<!-- app.js -->
const boton = document.getElementById("verMas");
const detalles = document.getElementById("detalles");

boton.addEventListener("click", () => {
  const oculto = detalles.classList.toggle("oculto");
  boton.textContent = oculto ? "Ver más" : "Ver menos";
});
`,
    tests: [
      { text: "La tarjeta tiene padding de 16px y los detalles empiezan ocultos", run: "return style(\".perfil\", \"padding-top\") === \"16px\" && style(\"#detalles\", \"display\") === \"none\";", expected: true },
      { text: "Al tocar Ver más muestra los detalles y cambia el botón a Ver menos", run: "click(\"#verMas\"); return style(\"#detalles\", \"display\") !== \"none\" && text(\"#verMas\") === \"Ver menos\";", expected: true },
      { text: "Otro clic vuelve a ocultar los detalles", run: "click(\"#verMas\"); click(\"#verMas\"); return style(\"#detalles\", \"display\") === \"none\" && text(\"#verMas\") === \"Ver más\";", expected: true }
    ]
  },
  {
    id: "web-validador", title: "Formulario con validación en vivo", topic: "Web (HTML+CSS+JS)", difficulty: "Media", lang: "web", fn: "", example: "",
    conceptos: ["html-validar", "css-clases", "eventos"],
    description: "Crea un campo de clave que se valide mientras el usuario escribe.\n- En `index.html`: un `<form id=\"acceso\">` con `<input id=\"clave\" type=\"password\">`, un mensaje `<p id=\"estado\"></p>` y un botón enviar.\n- En `styles.css`: `#clave.valido` tiene borde `2px solid #0f7a3e` y `#clave.invalido` tiene borde `2px solid #b3261e`.\n- En `app.js`: al escribir en `#clave` o enviar el formulario (evitando recarga), si tiene 6 o más caracteres aplica `.valido` y escribe `Clave segura`; si no, aplica `.invalido` y escribe `Mínimo 6 caracteres`.",
    starter: `<!-- index.html -->
<form id="acceso">
  <label for="clave">Clave</label>
  <input id="clave" type="password">
  <p id="estado"></p>
  <button type="submit">Entrar</button>
</form>

<!-- styles.css -->
#clave {
  padding: 8px 10px;
  border: 2px solid #cbd5e1;
  border-radius: 8px;
}

<!-- app.js -->
// Valida en input y submit sin recargar la página
`,
    hints: [
      "En styles.css agrega #clave.valido { border-color: #0f7a3e; } y #clave.invalido { border-color: #b3261e; }.",
      "Crea una función validar() que revise clave.value.length >= 6 y actualice ambas clases más el texto de #estado.",
      "En el evento submit del formulario llama a e.preventDefault() antes de validar()."
    ],
    explanation: "Validar tanto en el evento input como en submit ofrece retroalimentación inmediata en color y texto sin recargar la página.",
    solution: `<!-- index.html -->
<form id="acceso">
  <label for="clave">Clave</label>
  <input id="clave" type="password">
  <p id="estado"></p>
  <button type="submit">Entrar</button>
</form>

<!-- styles.css -->
#clave {
  padding: 8px 10px;
  border: 2px solid #cbd5e1;
  border-radius: 8px;
}
#clave.valido { border-color: #0f7a3e; }
#clave.invalido { border-color: #b3261e; }

<!-- app.js -->
const form = document.getElementById("acceso");
const clave = document.getElementById("clave");
const estado = document.getElementById("estado");

function validar() {
  const ok = clave.value.length >= 6;
  clave.classList.toggle("valido", ok);
  clave.classList.toggle("invalido", !ok);
  estado.textContent = ok ? "Clave segura" : "Mínimo 6 caracteres";
}

clave.addEventListener("input", validar);
form.addEventListener("submit", e => {
  e.preventDefault();
  validar();
});
`,
    tests: [
      { text: "Con menos de 6 caracteres marca borde rojo y avisa", run: "type(\"#clave\", \"abc\"); return has(\"#clave.invalido\") && style(\"#clave\", \"border-top-color\") === \"rgb(179, 38, 30)\" && text(\"#estado\") === \"Mínimo 6 caracteres\";", expected: true },
      { text: "Al llegar a 6 caracteres cambia a borde verde y dice «Clave segura»", run: "type(\"#clave\", \"segura1\"); return has(\"#clave.valido\") && style(\"#clave\", \"border-top-color\") === \"rgb(15, 122, 62)\" && text(\"#estado\") === \"Clave segura\";", expected: true },
      { text: "Enviar el formulario no recarga la página", run: "type(\"#clave\", \"12\"); submit(\"#acceso\"); return text(\"#estado\") === \"Mínimo 6 caracteres\";", expected: true }
    ]
  },
  {
    id: "web-pestanas", title: "Pestañas interactivas", topic: "Web (HTML+CSS+JS)", difficulty: "Media", lang: "web", fn: "", example: "",
    conceptos: ["html-botones", "css-flex", "eventos"],
    description: "Crea un selector de 2 pestañas (Resumen y Detalles) usando HTML, CSS y JS.\n- En `index.html`: un contenedor `.tabs` con botones `[data-tab=\"resumen\"]` (con `.activa`) y `[data-tab=\"detalles\"]`, y dos paneles `#panel-resumen` y `#panel-detalles` (este último con `.oculto`).\n- En `styles.css`: `.tabs` con `display: flex` y `gap: 8px`; `.activa` con fondo `#1b2340` y texto `#ffffff`; `.oculto` con `display: none`.\n- En `app.js`: al hacer clic en cualquier botón de `.tabs`, marca solo ese botón como `.activa` y muestra únicamente su panel correspondiente.",
    starter: `<!-- index.html -->
<div class="tabs">
  <button type="button" class="activa" data-tab="resumen">Resumen</button>
  <button type="button" data-tab="detalles">Detalles</button>
</div>
<section id="panel-resumen">Vista general del producto.</section>
<section id="panel-detalles" class="oculto">Especificaciones técnicas completas.</section>

<!-- styles.css -->
.tabs {
  display: flex;
  gap: 8px;
}

<!-- app.js -->
// Cambia la pestaña activa y el panel visible
`,
    hints: [
      "Agrega .activa { background: #1b2340; color: #ffffff; } y .oculto { display: none; } en styles.css.",
      "Recorre los botones con querySelectorAll(\".tabs button\") y lee btn.dataset.tab.",
      "Al hacer clic, quita .activa a los demás y alterna .oculto en #panel-resumen y #panel-detalles."
    ],
    explanation: "Usar atributos data-tab enlaza cada botón con su panel de forma declarativa sin repetir lógica por cada pestaña.",
    solution: `<!-- index.html -->
<div class="tabs">
  <button type="button" class="activa" data-tab="resumen">Resumen</button>
  <button type="button" data-tab="detalles">Detalles</button>
</div>
<section id="panel-resumen">Vista general del producto.</section>
<section id="panel-detalles" class="oculto">Especificaciones técnicas completas.</section>

<!-- styles.css -->
.tabs {
  display: flex;
  gap: 8px;
}
.tabs button.activa {
  background: #1b2340;
  color: #ffffff;
}
.oculto {
  display: none;
}

<!-- app.js -->
const botones = [...document.querySelectorAll(".tabs button")];
for (const btn of botones) {
  btn.addEventListener("click", () => {
    const id = btn.dataset.tab;
    for (const otro of botones) {
      const activo = otro === btn;
      otro.classList.toggle("activa", activo);
      document.getElementById("panel-" + otro.dataset.tab).classList.toggle("oculto", !activo);
    }
  });
}
`,
    tests: [
      { text: "La barra usa Flexbox y Resumen empieza activa y visible", run: "return style(\".tabs\", \"display\") === \"flex\" && style(\"[data-tab=resumen]\", \"background-color\") === \"rgb(27, 35, 64)\" && style(\"#panel-detalles\", \"display\") === \"none\";", expected: true },
      { text: "Al tocar Detalles se activa ese botón y se oculta Resumen", run: "click(\"[data-tab=detalles]\"); return has(\"[data-tab=detalles].activa\") && !has(\"[data-tab=resumen].activa\") && style(\"#panel-detalles\", \"display\") !== \"none\" && style(\"#panel-resumen\", \"display\") === \"none\";", expected: true },
      { text: "Al volver a Resumen se restaura el primer panel", run: "click(\"[data-tab=detalles]\"); click(\"[data-tab=resumen]\"); return style(\"#panel-resumen\", \"display\") !== \"none\" && style(\"#panel-detalles\", \"display\") === \"none\";", expected: true }
    ]
  },
  {
    id: "web-filtro-lista", title: "Buscador en vivo", topic: "Web (HTML+CSS+JS)", difficulty: "Media", lang: "web", fn: "", example: "",
    conceptos: ["html-listas", "css-clases", "dom-cambiar"],
    description: "Crea una lista de frutas filtrable en tiempo real.\n- En `index.html`: un `<input id=\"buscar\">`, un `<p id=\"total\">3 resultados</p>` y una `<ul id=\"lista\">` con 3 `li`: `Manzana`, `Banana` y `Mandarina`.\n- En `styles.css`: `.oculto` con `display: none`.\n- En `app.js`: al escribir en `#buscar`, oculta (con `.oculto`) los `li` que no contengan el texto buscado (sin distinguir mayúsculas) y actualiza `#total` con `N resultados` (o `1 resultado` si queda uno).",
    starter: `<!-- index.html -->
<input id="buscar" type="search" placeholder="Filtrar frutas">
<p id="total">3 resultados</p>
<ul id="lista">
  <li>Manzana</li>
  <li>Banana</li>
  <li>Mandarina</li>
</ul>

<!-- styles.css -->
/* Oculta los elementos que no coincidan */

<!-- app.js -->
// Filtra los <li> y actualiza #total al escribir en #buscar
`,
    hints: [
      "En styles.css agrega .oculto { display: none; }.",
      "Compara item.textContent.toLowerCase().includes(texto) donde texto = buscar.value.trim().toLowerCase().",
      "Cuenta cuántos elementos quedaron visibles y escribe visibles === 1 ? \"1 resultado\" : visibles + \" resultados\" en #total."
    ],
    explanation: "Alternar .oculto en lugar de destruir los nodos del DOM conserva la lista original intacta cuando el usuario borra la búsqueda.",
    solution: `<!-- index.html -->
<input id="buscar" type="search" placeholder="Filtrar frutas">
<p id="total">3 resultados</p>
<ul id="lista">
  <li>Manzana</li>
  <li>Banana</li>
  <li>Mandarina</li>
</ul>

<!-- styles.css -->
.oculto {
  display: none;
}

<!-- app.js -->
const buscar = document.getElementById("buscar");
const total = document.getElementById("total");
const items = [...document.querySelectorAll("#lista li")];

buscar.addEventListener("input", () => {
  const q = buscar.value.trim().toLowerCase();
  let visibles = 0;
  for (const li of items) {
    const ok = li.textContent.toLowerCase().includes(q);
    li.classList.toggle("oculto", !ok);
    if (ok) visibles++;
  }
  total.textContent = visibles === 1 ? "1 resultado" : visibles + " resultados";
});
`,
    tests: [
      { text: "Buscar «man» deja visibles Manzana y Mandarina (2 resultados)", run: "type(\"#buscar\", \"man\"); const vis = [...document.querySelectorAll(\"#lista li\")].filter(li => getComputedStyle(li).display !== \"none\").map(li => li.textContent); return vis.join(\",\") === \"Manzana,Mandarina\" && text(\"#total\") === \"2 resultados\";", expected: true },
      { text: "Buscar «BAN» (en mayúsculas) muestra solo Banana y «1 resultado»", run: "type(\"#buscar\", \"BAN\"); const vis = [...document.querySelectorAll(\"#lista li\")].filter(li => getComputedStyle(li).display !== \"none\").map(li => li.textContent); return vis.join(\",\") === \"Banana\" && text(\"#total\") === \"1 resultado\";", expected: true },
      { text: "Borrar la búsqueda restaura los 3 resultados", run: "type(\"#buscar\", \"ban\"); type(\"#buscar\", \"\"); return text(\"#total\") === \"3 resultados\";", expected: true }
    ]
  },
  {
    id: "web-acordeon", title: "Acordeón de preguntas frecuentes", topic: "Web (HTML+CSS+JS)", difficulty: "Media", lang: "web", fn: "", example: "",
    conceptos: ["html-secciones", "css-clases", "eventos-subir"],
    description: "Crea un acordeón de 2 preguntas donde solo una respuesta queda abierta a la vez.\n- En `index.html`: dos bloques `.item` con un botón `.pregunta` y un párrafo `.respuesta` dentro de cada uno.\n- En `styles.css`: `.respuesta` empieza con `display: none` y `.item.abierto .respuesta` se muestra con `display: block`.\n- En `app.js`: al tocar una `.pregunta`, abre su `.item` (o lo cierra si ya estaba abierto) y cierra cualquier otro `.item` abierto.",
    starter: `<!-- index.html -->
<div class="faq">
  <div class="item">
    <button type="button" class="pregunta">¿Funciona sin conexión?</button>
    <p class="respuesta">Sí, todos los ejercicios corren en tu dispositivo.</p>
  </div>
  <div class="item">
    <button type="button" class="pregunta">¿Se guarda mi progreso?</button>
    <p class="respuesta">Sí, automáticamente tras cada envío.</p>
  </div>
</div>

<!-- styles.css -->
.item {
  border-bottom: 1px solid #d5dbef;
  padding: 8px 0;
}

<!-- app.js -->
// Solo un .item puede tener la clase .abierto a la vez
`,
    hints: [
      "En styles.css agrega .respuesta { display: none; } y .item.abierto .respuesta { display: block; }.",
      "Guarda estabaAbierto = item.classList.contains(\"abierto\") antes de quitar .abierto a todos los .item.",
      "Si no estaba abierto, agrega .abierto al item tocado."
    ],
    explanation: "Usar un selector descendiente (.item.abierto .respuesta) permite controlar todo el estilo del acordeón cambiando una sola clase en el contenedor.",
    solution: `<!-- index.html -->
<div class="faq">
  <div class="item">
    <button type="button" class="pregunta">¿Funciona sin conexión?</button>
    <p class="respuesta">Sí, todos los ejercicios corren en tu dispositivo.</p>
  </div>
  <div class="item">
    <button type="button" class="pregunta">¿Se guarda mi progreso?</button>
    <p class="respuesta">Sí, automáticamente tras cada envío.</p>
  </div>
</div>

<!-- styles.css -->
.item {
  border-bottom: 1px solid #d5dbef;
  padding: 8px 0;
}
.respuesta { display: none; }
.item.abierto .respuesta { display: block; }

<!-- app.js -->
const items = [...document.querySelectorAll(".item")];
for (const item of items) {
  item.querySelector(".pregunta").addEventListener("click", () => {
    const yaAbierto = item.classList.contains("abierto");
    for (const otro of items) otro.classList.remove("abierto");
    if (!yaAbierto) item.classList.add("abierto");
  });
}
`,
    tests: [
      { text: "Ambas respuestas empiezan ocultas", run: "return [...document.querySelectorAll(\".respuesta\")].every(r => getComputedStyle(r).display === \"none\");", expected: true },
      { text: "Al abrir la segunda se cierra la primera automáticamente", run: "const p = document.querySelectorAll(\".pregunta\"); p[0].click(); p[1].click(); const r = [...document.querySelectorAll(\".respuesta\")].map(e => getComputedStyle(e).display); return r[0] === \"none\" && r[1] === \"block\";", expected: true },
      { text: "Tocar una pregunta ya abierta la cierra", run: "const p = document.querySelectorAll(\".pregunta\"); p[0].click(); p[0].click(); return getComputedStyle(document.querySelectorAll(\".respuesta\")[0]).display === \"none\";", expected: true }
    ]
  },
  {
    id: "web-modal", title: "Ventana modal accesible", topic: "Web (HTML+CSS+JS)", difficulty: "Media", lang: "web", fn: "", example: "",
    conceptos: ["html-botones", "css-centrar", "eventos-gestos"],
    description: "Crea un diálogo modal centrado que se abra con un botón y se cierre con otro botón o la tecla Escape.\n- En `index.html`: un botón `#abrir`, un fondo `#fondo` con clase `.oculto` que contiene una caja `.modal` con texto y un botón `#cerrar`.\n- En `styles.css`: `#fondo` con `position: fixed; inset: 0; display: grid; place-items: center;`; `#fondo.oculto` con `display: none`.\n- En `app.js`: `#abrir` quita `.oculto`, `#cerrar` agrega `.oculto` y pulsar `Escape` en `document` también lo cierra.",
    starter: `<!-- index.html -->
<button id="abrir" type="button">Abrir aviso</button>
<div id="fondo" class="oculto">
  <div class="modal" role="dialog" aria-modal="true">
    <p>Operación lista.</p>
    <button id="cerrar" type="button">Cerrar</button>
  </div>
</div>

<!-- styles.css -->
.modal {
  background: #ffffff;
  padding: 20px;
  border-radius: 14px;
}

<!-- app.js -->
// Abre con #abrir, cierra con #cerrar o la tecla Escape
`,
    hints: [
      "Pon #fondo.oculto { display: none; } DESPUÉS de #fondo { position: fixed; inset: 0; display: grid; place-items: center; } para que gane en la cascada.",
      "Escucha keydown en document y comprueba if (e.key === \"Escape\") fondo.classList.add(\"oculto\").",
      "Usa classList.remove(\"oculto\") en #abrir y classList.add(\"oculto\") en #cerrar."
    ],
    explanation: "Colocar .oculto después de la regla base en CSS evita conflictos de display, y escuchar Escape cumple con la accesibilidad estándar de modales.",
    solution: `<!-- index.html -->
<button id="abrir" type="button">Abrir aviso</button>
<div id="fondo" class="oculto">
  <div class="modal" role="dialog" aria-modal="true">
    <p>Operación lista.</p>
    <button id="cerrar" type="button">Cerrar</button>
  </div>
</div>

<!-- styles.css -->
#fondo {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(20, 24, 36, 0.5);
}
#fondo.oculto {
  display: none;
}
.modal {
  background: #ffffff;
  padding: 20px;
  border-radius: 14px;
}

<!-- app.js -->
const fondo = document.getElementById("fondo");
document.getElementById("abrir").addEventListener("click", () => fondo.classList.remove("oculto"));
document.getElementById("cerrar").addEventListener("click", () => fondo.classList.add("oculto"));
document.addEventListener("keydown", e => {
  if (e.key === "Escape") fondo.classList.add("oculto");
});
`,
    tests: [
      { text: "El modal empieza oculto y al abrir se muestra fijo y centrado", run: "const antes = style(\"#fondo\", \"display\"); click(\"#abrir\"); return antes === \"none\" && style(\"#fondo\", \"position\") === \"fixed\" && style(\"#fondo\", \"display\") === \"grid\";", expected: true },
      { text: "El botón #cerrar vuelve a ocultar el modal", run: "click(\"#abrir\"); click(\"#cerrar\"); return style(\"#fondo\", \"display\") === \"none\";", expected: true },
      { text: "La tecla Escape cierra el modal abierto", run: "click(\"#abrir\"); document.dispatchEvent(new KeyboardEvent(\"keydown\", { key: \"Escape\", bubbles: true })); return style(\"#fondo\", \"display\") === \"none\";", expected: true }
    ]
  },
  {
    id: "web-carrito-mini", title: "Mini carrito con total", topic: "Web (HTML+CSS+JS)", difficulty: "Media", lang: "web", fn: "", example: "",
    conceptos: ["html-botones", "css-flex", "dom-cambiar"],
    description: "Crea una fila de productos que sume al total de un carrito.\n- En `index.html`: un contenedor `.productos` con 2 botones `.agregar` que tengan `data-precio=\"15\"` (Café) y `data-precio=\"8\"` (Pan), un botón `#vaciar` y un `<p id=\"total\">Total: $0</p>`.\n- En `styles.css`: `.productos` usa `display: flex` y `gap: 10px`.\n- En `app.js`: cada clic en un `.agregar` suma su `data-precio` al total y actualiza `#total` como `Total: $X`; `#vaciar` vuelve a `Total: $0`.",
    starter: `<!-- index.html -->
<div class="productos">
  <button type="button" class="agregar" data-precio="15">Café ($15)</button>
  <button type="button" class="agregar" data-precio="8">Pan ($8)</button>
</div>
<p id="total">Total: $0</p>
<button id="vaciar" type="button">Vaciar</button>

<!-- styles.css -->
/* Coloca los botones en fila con Flexbox */

<!-- app.js -->
// Suma data-precio al hacer clic en .agregar y reinicia con #vaciar
`,
    hints: [
      "En styles.css agrega .productos { display: flex; gap: 10px; }.",
      "Convierte el atributo a número con Number(btn.dataset.precio).",
      "Actualiza totalEl.textContent = \"Total: $\" + suma después de cada cambio."
    ],
    explanation: "Guardar datos numéricos en atributos data-* permite reutilizar el mismo manejador para cualquier cantidad de productos.",
    solution: `<!-- index.html -->
<div class="productos">
  <button type="button" class="agregar" data-precio="15">Café ($15)</button>
  <button type="button" class="agregar" data-precio="8">Pan ($8)</button>
</div>
<p id="total">Total: $0</p>
<button id="vaciar" type="button">Vaciar</button>

<!-- styles.css -->
.productos {
  display: flex;
  gap: 10px;
}

<!-- app.js -->
const totalEl = document.getElementById("total");
let suma = 0;

function pintar() {
  totalEl.textContent = "Total: $" + suma;
}

for (const btn of document.querySelectorAll(".agregar")) {
  btn.addEventListener("click", () => {
    suma += Number(btn.dataset.precio);
    pintar();
  });
}
document.getElementById("vaciar").addEventListener("click", () => {
  suma = 0;
  pintar();
});
`,
    tests: [
      { text: "Los productos están en fila con Flexbox", run: "return style(\".productos\", \"display\") === \"flex\";", expected: true },
      { text: "Agregar Café y dos Panes suma Total: $31", run: "const b = document.querySelectorAll(\".agregar\"); b[0].click(); b[1].click(); b[1].click(); return text(\"#total\") === \"Total: $31\";", expected: true },
      { text: "Vaciar devuelve el total a Total: $0", run: "document.querySelector(\".agregar\").click(); click(\"#vaciar\"); return text(\"#total\") === \"Total: $0\";", expected: true }
    ]
  },
  {
    id: "web-notas", title: "Lista de tareas desde cero", topic: "Web (HTML+CSS+JS)", difficulty: "Difícil", lang: "web", fn: "", example: "",
    conceptos: ["html-listas", "css-clases", "dom-crear"],
    description: "Construye una mini app de tareas completa combinando HTML, CSS y JavaScript.\n- En `index.html`: un `<form id=\"nueva\">` con `<input id=\"texto\">` y botón agregar, más una `<ul id=\"tareas\"></ul>` vacía.\n- En `styles.css`: `.hecha` aplica `text-decoration: line-through` y `opacity: 0.6`.\n- En `app.js`: al enviar el formulario (sin recargar), si el texto no está vacío crea un `<li>` con ese texto dentro de `#tareas` y limpia el input. Al hacer clic en cualquier `<li>`, alterna la clase `.hecha`.",
    starter: `<!-- index.html -->
<form id="nueva">
  <input id="texto" type="text" placeholder="Nueva tarea">
  <button type="submit">Agregar</button>
</form>
<ul id="tareas"></ul>

<!-- styles.css -->
#tareas li {
  cursor: pointer;
}

<!-- app.js -->
// Agrega <li> en submit y alterna .hecha al hacer clic en un <li>
`,
    hints: [
      "En styles.css agrega #tareas li.hecha { text-decoration: line-through; opacity: 0.6; }.",
      "Usa e.preventDefault(), recorta espacios con texto.value.trim() y si queda vacío no agregues nada.",
      "Crea el elemento con document.createElement(\"li\"), asigna textContent y añade un listener de clic que llame a li.classList.toggle(\"hecha\")."
    ],
    explanation: "Usar createElement y textContent evita inyección de HTML y permite enlazar eventos directamente a cada tarea creada.",
    solution: `<!-- index.html -->
<form id="nueva">
  <input id="texto" type="text" placeholder="Nueva tarea">
  <button type="submit">Agregar</button>
</form>
<ul id="tareas"></ul>

<!-- styles.css -->
#tareas li {
  cursor: pointer;
}
#tareas li.hecha {
  text-decoration: line-through;
  opacity: 0.6;
}

<!-- app.js -->
const form = document.getElementById("nueva");
const input = document.getElementById("texto");
const lista = document.getElementById("tareas");

form.addEventListener("submit", e => {
  e.preventDefault();
  const valor = input.value.trim();
  if (!valor) return;
  const li = document.createElement("li");
  li.textContent = valor;
  li.addEventListener("click", () => li.classList.toggle("hecha"));
  lista.appendChild(li);
  input.value = "";
});
`,
    tests: [
      { text: "Agregar dos tareas las muestra en #tareas y limpia el campo", run: "type(\"#texto\", \"Estudiar CSS\"); submit(\"#nueva\"); type(\"#texto\", \"Practicar JS\"); submit(\"#nueva\"); return texts(\"#tareas li\").join(\"|\") === \"Estudiar CSS|Practicar JS\" && document.getElementById(\"texto\").value === \"\";", expected: true },
      { text: "Ignora envíos vacíos o solo con espacios", run: "type(\"#texto\", \"   \"); submit(\"#nueva\"); return texts(\"#tareas li\").length === 0;", expected: true },
      { text: "Hacer clic en una tarea aplica .hecha con tachado y opacidad 0.6", run: "type(\"#texto\", \"Comprar pan\"); submit(\"#nueva\"); click(\"#tareas li\"); return has(\"#tareas li.hecha\") && style(\"#tareas li\", \"text-decoration-line\") === \"line-through\" && style(\"#tareas li\", \"opacity\") === \"0.6\";", expected: true }
    ]
  }
]);
