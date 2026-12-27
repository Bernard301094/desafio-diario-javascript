"use strict";
/* Ejercicios del DOM. El código corre en la vista previa (vista.js), sobre una
   página de ejemplo. Usan los mismos campos que exercises-react.js, pero con:
   - lang: "dom"
   - html: la página sobre la que trabaja el código
   No llevan fn ni preview: el código se ejecuta tal cual, como en un <script>. */

EXERCISES.push(...[
  {
    id: "dom-saludo", title: "Cambiar la página", topic: "DOM", difficulty: "Fácil",
    description: "Cambia el texto del título a \"Bienvenida, Ana\" y agrégale la clase destacado. No cambies el HTML: hazlo desde JavaScript.",
    html: "<h1 id=\"titulo\">Hola</h1>\n<p>Este es tu panel.</p>",
    starter: "// Tu código aquí\n",
    hints: [
      "document.querySelector(\"#titulo\") busca el elemento con ese id.",
      "El texto se cambia con la propiedad textContent.",
      "Las clases se manejan con classList: elemento.classList.add(\"destacado\")."
    ],
    explanation: "querySelector usa los mismos selectores que CSS. textContent escribe solo texto, así que es seguro aunque el dato venga de otra persona; innerHTML no lo es.",
    solution: "const titulo = document.querySelector(\"#titulo\");\ntitulo.textContent = \"Bienvenida, Ana\";\ntitulo.classList.add(\"destacado\");",
    tests: [
      { text: "El título cambia de texto", run: "return text(\"#titulo\");", expected: "Bienvenida, Ana" },
      { text: "El título tiene la clase destacado", run: "return has(\"#titulo.destacado\");", expected: true },
      { text: "El resto de la página sigue igual", run: "return text(\"p\");", expected: "Este es tu panel." }
    ]
  },
  {
    id: "dom-contador", title: "Responder a un clic", topic: "Eventos", difficulty: "Fácil",
    description: "Cada vez que se toca el botón, el número de total aumenta en 1.",
    html: "<p>Total: <span id=\"total\">0</span></p>\n<button id=\"sumar\">Sumar</button>",
    starter: "// Tu código aquí\n",
    hints: [
      "Guarda la cuenta en una variable con let, fuera del evento.",
      "boton.addEventListener(\"click\", () => { ... }) ejecuta la función en cada clic.",
      "Dentro, aumenta la variable y escríbela en textContent."
    ],
    explanation: "La función del evento recuerda la variable de afuera: es un closure. Guardar el número en una variable es más seguro que leerlo del texto de la página.",
    solution: "const total = document.querySelector(\"#total\");\nlet cuenta = 0;\n\ndocument.querySelector(\"#sumar\").addEventListener(\"click\", () => {\n  cuenta++;\n  total.textContent = cuenta;\n});",
    tests: [
      { text: "Empieza en 0", run: "return text(\"#total\");", expected: "0" },
      { text: "Al tocar Sumar una vez, muestra 1", run: "await click(\"Sumar\");\nreturn text(\"#total\");", expected: "1" },
      { text: "Al tocar Sumar tres veces, muestra 3", run: "await click(\"Sumar\");\nawait click(\"Sumar\");\nawait click(\"Sumar\");\nreturn text(\"#total\");", expected: "3" }
    ]
  },
  {
    id: "dom-lista", title: "Crear elementos", topic: "DOM", difficulty: "Media",
    description: "Agrega a la lista un li por cada ciudad, en orden. El texto tiene que verse tal cual, aunque tenga símbolos de HTML.",
    html: "<h2>Ciudades</h2>\n<ul id=\"lista\"></ul>",
    starter: "const ciudades = [\"Lima\", \"Bogotá\", \"<b>Quito</b>\"];\n\n// Tu código aquí\n",
    hints: [
      "document.createElement(\"li\") crea un elemento que todavía no está en la página.",
      "Ponle el texto con textContent. Con innerHTML, \"<b>Quito</b>\" se vería en negrita.",
      "lista.append(li) lo agrega al final. Repítelo con for...of."
    ],
    explanation: "Crear elementos y usar textContent muestra cualquier dato como texto. Con innerHTML, un dato con <script> o con un evento podría ejecutar código ajeno.",
    solution: "const ciudades = [\"Lima\", \"Bogotá\", \"<b>Quito</b>\"];\n\nconst lista = document.querySelector(\"#lista\");\nfor (const ciudad of ciudades) {\n  const li = document.createElement(\"li\");\n  li.textContent = ciudad;\n  lista.append(li);\n}",
    tests: [
      { text: "Muestra las tres ciudades, en orden", run: "return texts(\"#lista li\");", expected: ["Lima", "Bogotá", "<b>Quito</b>"] },
      { text: "No interpreta el texto como HTML", run: "return has(\"#lista b\");", expected: false }
    ]
  },
  {
    id: "dom-formulario", title: "Validar un formulario", topic: "Formularios", difficulty: "Media",
    description: "Al enviar el formulario, si el correo no contiene @, muestra \"Escribe un correo válido\" en el mensaje. Si es válido, muestra \"Gracias\" y vacía el campo. La página no debe recargarse.",
    html: "<form id=\"registro\">\n  <input id=\"correo\" placeholder=\"Tu correo\">\n  <button>Enviar</button>\n</form>\n<p id=\"mensaje\"></p>",
    starter: "// Tu código aquí\n",
    hints: [
      "Escucha el evento submit del formulario, no el clic del botón: así también funciona la tecla Enter.",
      "La función recibe el evento: llama a evento.preventDefault() para que no se recargue la página.",
      "Lo escrito está en correo.value, y con correo.value = \"\" se vacía."
    ],
    explanation: "submit cubre el botón y la tecla Enter. Esta validación ayuda a la persona, pero no protege: el servidor siempre debe validar de nuevo.",
    solution: "const correo = document.querySelector(\"#correo\");\nconst mensaje = document.querySelector(\"#mensaje\");\n\ndocument.querySelector(\"#registro\").addEventListener(\"submit\", evento => {\n  evento.preventDefault();\n  if (!correo.value.includes(\"@\")) {\n    mensaje.textContent = \"Escribe un correo válido\";\n    return;\n  }\n  mensaje.textContent = \"Gracias\";\n  correo.value = \"\";\n});",
    tests: [
      { text: "Con un correo inválido, avisa", run: "await type(\"Tu correo\", \"ana\");\nawait click(\"Enviar\");\nreturn text(\"#mensaje\");", expected: "Escribe un correo válido" },
      { text: "Con un correo inválido, conserva lo escrito", run: "await type(\"Tu correo\", \"ana\");\nawait click(\"Enviar\");\nreturn value(\"Tu correo\");", expected: "ana" },
      { text: "Con un correo válido, agradece y vacía el campo", run: "await type(\"Tu correo\", \"ana@mail.com\");\nawait submit();\nreturn [text(\"#mensaje\"), value(\"Tu correo\")];", expected: ["Gracias", ""] }
    ]
  },
  {
    id: "dom-delegacion", title: "Un evento para toda la lista", topic: "Eventos (delegación)", difficulty: "Difícil",
    description: "Al tocar \"Borrar\", desaparece ese elemento de la lista. \"Agregar\" suma un li con el texto \"Nueva\" y su propio botón \"Borrar\", que también debe funcionar.",
    html: "<button id=\"agregar\">Agregar</button>\n<ul id=\"tareas\">\n  <li>Leer <button class=\"borrar\">Borrar</button></li>\n  <li>Correr <button class=\"borrar\">Borrar</button></li>\n</ul>",
    starter: "// Tu código aquí\n",
    hints: [
      "Si pones un evento en cada botón, los que se agreguen después no lo tendrán.",
      "Los eventos suben hacia los elementos que los contienen: escucha el clic en la lista entera.",
      "evento.target es lo que se tocó. Con evento.target.closest(\".borrar\") sabes si fue un botón, y con closest(\"li\") encuentras su fila para llamar a remove()."
    ],
    explanation: "La delegación usa un solo evento para todos los elementos, presentes y futuros. Es más simple y consume menos que agregar uno por fila.",
    solution: "const tareas = document.querySelector(\"#tareas\");\n\ntareas.addEventListener(\"click\", evento => {\n  const boton = evento.target.closest(\".borrar\");\n  if (boton) boton.closest(\"li\").remove();\n});\n\ndocument.querySelector(\"#agregar\").addEventListener(\"click\", () => {\n  const li = document.createElement(\"li\");\n  li.append(\"Nueva \");\n  const boton = document.createElement(\"button\");\n  boton.className = \"borrar\";\n  boton.textContent = \"Borrar\";\n  li.append(boton);\n  tareas.append(li);\n});",
    tests: [
      { text: "Borrar quita solo su elemento", run: "await click(\"#tareas li:first-child .borrar\");\nreturn texts(\"#tareas li\");", expected: ["Correr Borrar"] },
      { text: "Agregar suma un elemento con su botón", run: "await click(\"Agregar\");\nreturn texts(\"#tareas li\");", expected: ["Leer Borrar", "Correr Borrar", "Nueva Borrar"] },
      { text: "También se puede borrar el que se agregó", run: "await click(\"Agregar\");\nawait click(\"#tareas li:last-child button\");\nreturn texts(\"#tareas li\");", expected: ["Leer Borrar", "Correr Borrar"] },
      { text: "Tocar el texto no borra nada", run: "await click(\"#tareas li:first-child\");\nreturn texts(\"#tareas li\").length;", expected: 2 }
    ]
  },
  {
    id: "dom-letras", title: "Contar mientras escribes", topic: "Eventos", difficulty: "Fácil",
    description: "Mientras se escribe en el campo, el párrafo muestra cuántas letras van: \"5 de 20\". Si pasan de 20, el párrafo recibe la clase excedido; al volver a 20 o menos, la pierde.",
    html: "<label>Mensaje <textarea id=\"mensaje\"></textarea></label>\n<p id=\"cuenta\">0 de 20</p>",
    starter: "// Tu código aquí\n",
    hints: [
      "El evento input se dispara con cada cambio del campo.",
      "El largo del texto está en campo.value.length.",
      "classList.toggle acepta un segundo argumento: agrega la clase si es verdadero y la quita si es falso."
    ],
    explanation: "input cubre teclado, pegado y dictado; keyup no. toggle con una condición evita escribir los dos casos.",
    solution: "const mensaje = document.querySelector(\"#mensaje\");\nconst cuenta = document.querySelector(\"#cuenta\");\n\nmensaje.addEventListener(\"input\", () => {\n  const largo = mensaje.value.length;\n  cuenta.textContent = largo + \" de 20\";\n  cuenta.classList.toggle(\"excedido\", largo > 20);\n});",
    tests: [
      { text: "Muestra cuántas letras hay", run: "await type(\"Mensaje\", \"hola!\");\nreturn text(\"#cuenta\");", expected: "5 de 20" },
      { text: "Con 20 justas no avisa", run: "await type(\"Mensaje\", \"a\".repeat(20));\nreturn has(\"#cuenta.excedido\");", expected: false },
      { text: "Con 21 avisa", run: "await type(\"Mensaje\", \"a\".repeat(21));\nreturn [text(\"#cuenta\"), has(\"#cuenta.excedido\")];", expected: ["21 de 20", true] },
      { text: "Al borrar, deja de avisar", run: "await type(\"Mensaje\", \"a\".repeat(30));\nawait type(\"Mensaje\", \"a\");\nreturn has(\"#cuenta.excedido\");", expected: false }
    ]
  },
  {
    id: "dom-filtrar", title: "Filtrar una lista", topic: "DOM", difficulty: "Media",
    description: "Al escribir en Buscar, solo quedan visibles los li que contienen ese texto, sin distinguir mayúsculas. Los demás se ocultan con la propiedad hidden. Con el campo vacío se ven todos.",
    html: "<label>Buscar <input id=\"buscar\"></label>\n<ul id=\"frutas\">\n  <li>Manzana</li>\n  <li>Naranja</li>\n  <li>Mango</li>\n</ul>",
    starter: "// Tu código aquí\n",
    hints: [
      "querySelectorAll devuelve todos los li; recórrelos en cada cambio.",
      "Pasa a minúsculas tanto lo escrito como el texto de cada fila.",
      "li.hidden recibe un booleano: verdadero cuando el texto no incluye lo buscado."
    ],
    explanation: "Ocultar conserva los elementos y sus eventos. Un texto vacío está incluido en cualquier otro, así que el campo vacío muestra todo sin un caso aparte.",
    solution: "const buscar = document.querySelector(\"#buscar\");\nconst filas = document.querySelectorAll(\"#frutas li\");\n\nbuscar.addEventListener(\"input\", () => {\n  const texto = buscar.value.toLowerCase();\n  for (const li of filas) {\n    li.hidden = !li.textContent.toLowerCase().includes(texto);\n  }\n});",
    tests: [
      { text: "Deja solo los que coinciden", run: "await type(\"Buscar\", \"man\");\nreturn texts(\"#frutas li:not([hidden])\");", expected: ["Manzana", "Mango"] },
      { text: "No distingue mayúsculas", run: "await type(\"Buscar\", \"NARA\");\nreturn texts(\"#frutas li:not([hidden])\");", expected: ["Naranja"] },
      { text: "Al borrar el texto, vuelven todos", run: "await type(\"Buscar\", \"z\");\nawait type(\"Buscar\", \"\");\nreturn texts(\"#frutas li:not([hidden])\").length;", expected: 3 },
      { text: "Los elementos siguen en la página", run: "await type(\"Buscar\", \"xyz\");\nreturn [texts(\"#frutas li\").length, texts(\"#frutas li:not([hidden])\").length];", expected: [3, 0] }
    ]
  },
  {
    id: "dom-pestanas", title: "Pestañas", topic: "Eventos y atributos", difficulty: "Media",
    description: "Al tocar una pestaña se muestra su sección y se ocultan las demás. El atributo data-panel de cada botón dice el id de su sección. El botón elegido lleva aria-selected=\"true\" y los otros, \"false\".",
    html: "<div role=\"tablist\">\n  <button data-panel=\"datos\" aria-selected=\"true\">Datos</button>\n  <button data-panel=\"pagos\" aria-selected=\"false\">Pagos</button>\n  <button data-panel=\"ayuda\" aria-selected=\"false\">Ayuda</button>\n</div>\n<section id=\"datos\">Tus datos</section>\n<section id=\"pagos\" hidden>Tus pagos</section>\n<section id=\"ayuda\" hidden>Preguntas</section>",
    starter: "// Tu código aquí\n",
    hints: [
      "Los atributos data-* se leen con dataset: boton.dataset.panel.",
      "En cada clic, recorre todos los botones, no solo el que se tocó.",
      "Para cada botón, compara si es el elegido: de ahí salen aria-selected y el hidden de su sección."
    ],
    explanation: "Recalcular todas las pestañas en cada clic es más simple y seguro que recordar cuál estaba abierta. aria-selected informa a los lectores de pantalla.",
    solution: "const botones = document.querySelectorAll(\"[data-panel]\");\n\nfor (const boton of botones) {\n  boton.addEventListener(\"click\", () => {\n    for (const otro of botones) {\n      const elegido = otro === boton;\n      otro.setAttribute(\"aria-selected\", String(elegido));\n      document.getElementById(otro.dataset.panel).hidden = !elegido;\n    }\n  });\n}",
    tests: [
      { text: "Muestra la sección elegida", run: "await click(\"Pagos\");\nreturn texts(\"section:not([hidden])\");", expected: ["Tus pagos"] },
      { text: "Marca solo la pestaña elegida", run: "await click(\"Ayuda\");\nreturn texts(\"[aria-selected=true]\");", expected: ["Ayuda"] },
      { text: "Las demás quedan en false", run: "await click(\"Ayuda\");\nreturn texts(\"[aria-selected=false]\");", expected: ["Datos", "Pagos"] },
      { text: "Se puede volver", run: "await click(\"Pagos\");\nawait click(\"Datos\");\nreturn texts(\"section:not([hidden])\");", expected: ["Tus datos"] }
    ]
  },
  {
    id: "dom-tabla", title: "Una tabla con total", topic: "DOM", difficulty: "Media",
    description: "Dibuja una fila por producto en el tbody: una celda td con el nombre y otra con el precio. Al final, escribe la suma en el elemento total. El texto tiene que verse tal cual.",
    html: "<table>\n  <tbody id=\"filas\"></tbody>\n</table>\n<p>Total: <strong id=\"total\"></strong></p>",
    starter: "const compras = [\n  { nombre: \"Pan\", precio: 40 },\n  { nombre: \"Café <molido>\", precio: 25 },\n  { nombre: \"Leche\", precio: 30 }\n];\n\n// Tu código aquí\n",
    hints: [
      "Cada fila es un tr con dos td.",
      "append acepta varios elementos a la vez.",
      "Lleva la suma en una variable mientras recorres y escríbela al terminar."
    ],
    explanation: "Crear los elementos con textContent evita que un dato con símbolos rompa la tabla. tr.insertCell() es otra forma de agregar celdas.",
    solution: "const compras = [\n  { nombre: \"Pan\", precio: 40 },\n  { nombre: \"Café <molido>\", precio: 25 },\n  { nombre: \"Leche\", precio: 30 }\n];\n\nconst filas = document.querySelector(\"#filas\");\nlet total = 0;\nfor (const { nombre, precio } of compras) {\n  const tr = document.createElement(\"tr\");\n  for (const dato of [nombre, precio]) {\n    const td = document.createElement(\"td\");\n    td.textContent = dato;\n    tr.append(td);\n  }\n  filas.append(tr);\n  total += precio;\n}\ndocument.querySelector(\"#total\").textContent = total;",
    tests: [
      { text: "Hay una fila por producto", run: "return texts(\"#filas tr\").length;", expected: 3 },
      { text: "Los nombres están en la primera celda", run: "return texts(\"#filas td:first-child\");", expected: ["Pan", "Café <molido>", "Leche"] },
      { text: "Los precios están en la segunda", run: "return texts(\"#filas td:nth-child(2)\");", expected: ["40", "25", "30"] },
      { text: "Muestra la suma", run: "return text(\"#total\");", expected: "95" }
    ]
  },
  {
    id: "dom-cargar", title: "Traer datos al tocar", topic: "fetch", difficulty: "Difícil",
    description: "Al tocar \"Cargar\", pide \"/api/frases\" con fetch, que responde un array de textos. Mientras espera, el estado dice \"Cargando…\" y el botón está desactivado. Después, agrega un li por frase y borra el estado. Si falla, el estado dice \"No se pudo cargar\". El botón siempre vuelve a activarse.",
    html: "<button id=\"cargar\">Cargar</button>\n<p id=\"estado\"></p>\n<ul id=\"frases\"></ul>",
    starter: "// Tu código aquí\n",
    hints: [
      "La función del evento puede ser async.",
      "fetch solo falla si no hay conexión: un error 500 se detecta con respuesta.ok.",
      "try para el pedido, catch para el mensaje y finally para reactivar el botón en los dos casos."
    ],
    explanation: "finally se ejecuta con éxito o con error, así el botón nunca queda bloqueado. Desactivarlo durante la espera evita pedidos repetidos.",
    solution: "const boton = document.querySelector(\"#cargar\");\nconst estado = document.querySelector(\"#estado\");\nconst lista = document.querySelector(\"#frases\");\n\nboton.addEventListener(\"click\", async () => {\n  boton.disabled = true;\n  estado.textContent = \"Cargando…\";\n  try {\n    const respuesta = await fetch(\"/api/frases\");\n    if (!respuesta.ok) throw new Error(\"HTTP \" + respuesta.status);\n    const frases = await respuesta.json();\n    lista.replaceChildren(...frases.map(frase => {\n      const li = document.createElement(\"li\");\n      li.textContent = frase;\n      return li;\n    }));\n    estado.textContent = \"\";\n  } catch {\n    estado.textContent = \"No se pudo cargar\";\n  } finally {\n    boton.disabled = false;\n  }\n});",
    previewSetup: "mockFetch(() => ({ body: [\"Paso a paso\", \"Prueba y corrige\"], delay: 600 }));",
    tests: [
      { text: "Muestra las frases y borra el estado", run: "mockFetch(() => ({ body: [\"Hola\", \"Adiós\"] }));\nawait click(\"Cargar\");\nawait wait(30);\nreturn [texts(\"#frases li\"), text(\"#estado\")];", expected: [["Hola", "Adiós"], ""] },
      { text: "Mientras espera, avisa y desactiva el botón", run: "mockFetch(() => ({ body: [], delay: 200 }));\nawait click(\"Cargar\");\nreturn [text(\"#estado\"), has(\"#cargar:disabled\")];", expected: ["Cargando…", true] },
      { text: "Con un error del servidor, avisa", run: "mockFetch(() => ({ status: 500, body: [] }));\nawait click(\"Cargar\");\nawait wait(30);\nreturn text(\"#estado\");", expected: "No se pudo cargar" },
      { text: "Sin conexión, avisa y reactiva el botón", run: "mockFetch(() => ({ status: 0 }));\nawait click(\"Cargar\");\nawait wait(30);\nreturn [text(\"#estado\"), has(\"#cargar:disabled\")];", expected: ["No se pudo cargar", false] }
    ]
  }
].map(e => ({ ...e, lang: "dom", fn: "", example: "" })));
