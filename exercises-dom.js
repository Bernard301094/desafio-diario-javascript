"use strict";
/* Ejercicios del DOM. El código corre en la vista previa (vista.js), sobre una
   página de ejemplo. Usan los mismos campos que exercises-react.js, pero con:
   - lang: "dom"
   - html: la página sobre la que trabaja el código
   - css: estilos de esa página, si hacen falta
   Los tests pueden usar press("Escape") para una tecla, swipe("#zona", -80) para
   deslizar y reload() para recargar conservando lo guardado.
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
    explanation: "La función del evento recuerda la variable de fuera: es un closure. Guardar el número en una variable es más seguro que leerlo del texto de la página.",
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
    explanation: "El evento input avisa de cualquier cambio: teclado, pegar, dictar o borrar. keyup se perdería varios. toggle con una condición como segundo dato pone o quita la clase según corresponda, sin escribir un if y un else.",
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
    explanation: "textContent trata el dato como texto y no como HTML. Si un producto se llamara «Pan <b>», con innerHTML rompería la tabla, y uno malintencionado podría ejecutar código. Con insertCell se crea la celda y se agrega en un solo paso.",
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
  },
  {
    id: "dom-tarjeta", title: "Un botón dentro de una tarjeta", topic: "Eventos", difficulty: "Media",
    description: "Al tocar una tarjeta se le pone la clase abierta, y al tocarla otra vez se le quita. Al tocar su botón «Borrar», la tarjeta desaparece y el texto del elemento aviso pasa a ser \"Borraste: \" y su título. Borrar no tiene que abrir ni cerrar nada.",
    html: "<section class=\"tarjeta\" id=\"luz\">\n  <h3>Luz</h3>\n  <button>Borrar</button>\n</section>\n<section class=\"tarjeta\" id=\"agua\">\n  <h3>Agua</h3>\n  <button>Borrar</button>\n</section>\n<p id=\"aviso\"></p>\n<p>Cambios: <span id=\"cambios\">0</span></p>",
    css: ".abierta{background:#fff6b8}",
    starter: "// Avisa cada vez que una tarjeta se abre o se cierra. No la cambies.\nfunction alternar(tarjeta) {\n  tarjeta.classList.toggle(\"abierta\");\n  const cambios = document.querySelector(\"#cambios\");\n  cambios.textContent = Number(cambios.textContent) + 1;\n}\n\n// Tu código aquí\n",
    hints: [
      "Cada tarjeta necesita dos funciones: una en la tarjeta y otra en su botón. Recórrelas con for...of.",
      "El clic del botón sube hasta la tarjeta, y la abriría. Hay que frenarlo.",
      "En la función del botón, e.stopPropagation() evita que suba. Después, tarjeta.remove()."
    ],
    explanation: "Un clic en el botón es también un clic en la tarjeta que lo contiene: el evento sube de dentro hacia fuera. stopPropagation lo detiene. La otra forma es que la tarjeta mire si e.target es el botón.",
    solution: "function alternar(tarjeta) {\n  tarjeta.classList.toggle(\"abierta\");\n  const cambios = document.querySelector(\"#cambios\");\n  cambios.textContent = Number(cambios.textContent) + 1;\n}\n\nconst aviso = document.querySelector(\"#aviso\");\n\nfor (const tarjeta of document.querySelectorAll(\".tarjeta\")) {\n  tarjeta.addEventListener(\"click\", () => alternar(tarjeta));\n  tarjeta.querySelector(\"button\").addEventListener(\"click\", e => {\n    e.stopPropagation();\n    aviso.textContent = \"Borraste: \" + tarjeta.querySelector(\"h3\").textContent;\n    tarjeta.remove();\n  });\n}",
    tests: [
      { text: "Tocar una tarjeta la abre", run: "await click(\"#luz\");\nreturn [has(\"#luz.abierta\"), has(\"#agua.abierta\")];", expected: [true, false] },
      { text: "Tocarla otra vez la cierra", run: "await click(\"#luz\");\nawait click(\"#luz\");\nreturn has(\"#luz.abierta\");", expected: false },
      { text: "Borrar quita solo esa tarjeta y avisa", run: "await click(\"#agua button\");\nreturn [texts(\".tarjeta h3\"), text(\"#aviso\")];", expected: [["Luz"], "Borraste: Agua"] },
      { text: "Borrar no abre ni cierra la tarjeta", run: "await click(\"#luz button\");\nreturn text(\"#cambios\");", expected: "0" }
    ]
  },
  {
    id: "dom-teclado", title: "Botones y teclas", topic: "Eventos (teclado)", difficulty: "Media",
    description: "El volumen va de 0 a 10. Los botones «Bajar» y «Subir» lo cambian de a uno, y también las teclas ArrowDown y ArrowUp. La tecla m lo pone en 0. Nunca puede pasar de esos límites, y las demás teclas no hacen nada.",
    html: "<p>Volumen: <strong id=\"volumen\">5</strong></p>\n<button id=\"bajar\">Bajar</button>\n<button id=\"subir\">Subir</button>",
    starter: "// Tu código aquí\n",
    hints: [
      "Una sola función, cambiar(valor), que limite el número y actualice la página. Los botones y las teclas la usan.",
      "Las teclas se escuchan en document, con \"keydown\". El nombre de la tecla está en e.key.",
      "Para limitar: Math.max(0, Math.min(10, valor))."
    ],
    explanation: "Con una sola función que cambia el valor, el límite se escribe una vez y vale para todo. El teclado es una segunda entrada, no un segundo programa.",
    solution: "const volumen = document.querySelector(\"#volumen\");\nlet valor = 5;\n\nfunction cambiar(nuevo) {\n  valor = Math.max(0, Math.min(10, nuevo));\n  volumen.textContent = valor;\n}\n\ndocument.querySelector(\"#bajar\").addEventListener(\"click\", () => cambiar(valor - 1));\ndocument.querySelector(\"#subir\").addEventListener(\"click\", () => cambiar(valor + 1));\ndocument.addEventListener(\"keydown\", e => {\n  if (e.key === \"ArrowUp\") cambiar(valor + 1);\n  if (e.key === \"ArrowDown\") cambiar(valor - 1);\n  if (e.key === \"m\") cambiar(0);\n});",
    tests: [
      { text: "Los botones suben y bajan", run: "await click(\"Subir\");\nawait click(\"Subir\");\nawait click(\"Bajar\");\nreturn text(\"#volumen\");", expected: "6" },
      { text: "Las flechas también", run: "await press(\"ArrowUp\");\nawait press(\"ArrowUp\");\nawait press(\"ArrowDown\");\nreturn text(\"#volumen\");", expected: "6" },
      { text: "La m lo pone en 0, y de ahí no baja", run: "await press(\"m\");\nconst silencio = text(\"#volumen\");\nawait press(\"ArrowDown\");\nawait click(\"Bajar\");\nreturn [silencio, text(\"#volumen\")];", expected: ["0", "0"] },
      { text: "No pasa de 10", run: "for (let i = 0; i < 8; i++) await press(\"ArrowUp\");\nawait click(\"Subir\");\nconst alto = text(\"#volumen\");\nawait click(\"Bajar\");\nreturn [alto, text(\"#volumen\")];", expected: ["10", "9"] },
      { text: "Otras teclas no hacen nada", run: "await press(\"a\");\nawait press(\"Enter\");\nreturn text(\"#volumen\");", expected: "5" }
    ]
  },
  {
    id: "dom-deslizar", title: "Deslizar con el dedo", topic: "Eventos (táctiles)", difficulty: "Difícil",
    description: "La galería muestra una foto a la vez. Al deslizar 50 píxeles o más hacia la izquierda, pasa a la siguiente; hacia la derecha, a la anterior. En los extremos no cambia, y un movimiento más corto no hace nada. El elemento posicion siempre dice, por ejemplo, \"2 de 3\".",
    html: "<div id=\"galeria\">\n  <p>Playa</p>\n  <p hidden>Bosque</p>\n  <p hidden>Ciudad</p>\n</div>\n<p id=\"posicion\">1 de 3</p>",
    css: "#galeria{touch-action:pan-y;user-select:none;-webkit-user-select:none}#galeria p{margin:0 0 10px;padding:44px 16px;border-radius:16px;background:#dfe6ff;text-align:center;font-size:22px}",
    starter: "const galeria = document.querySelector(\"#galeria\");\nconst fotos = document.querySelectorAll(\"#galeria p\");\n\n// Tu código aquí\n",
    hints: [
      "Guarda clientX en \"pointerdown\" y compáralo con el de \"pointerup\".",
      "La diferencia es final menos inicio: si es negativa, el dedo fue hacia la izquierda.",
      "Una función mostrar(i) que limite i entre 0 y la última, y ponga foto.hidden = n !== i en cada una."
    ],
    explanation: "Con dos eventos alcanza para saber hacia dónde y cuánto. El CSS lleva touch-action: pan-y, para que el navegador no se quede con el movimiento horizontal.",
    solution: "const galeria = document.querySelector(\"#galeria\");\nconst fotos = document.querySelectorAll(\"#galeria p\");\nconst posicion = document.querySelector(\"#posicion\");\nlet actual = 0;\nlet inicio = 0;\n\nfunction mostrar(i) {\n  actual = Math.max(0, Math.min(fotos.length - 1, i));\n  fotos.forEach((foto, n) => { foto.hidden = n !== actual; });\n  posicion.textContent = (actual + 1) + \" de \" + fotos.length;\n}\n\ngaleria.addEventListener(\"pointerdown\", e => { inicio = e.clientX; });\ngaleria.addEventListener(\"pointerup\", e => {\n  const movido = e.clientX - inicio;\n  if (movido <= -50) mostrar(actual + 1);\n  if (movido >= 50) mostrar(actual - 1);\n});",
    tests: [
      { text: "Hacia la izquierda, la siguiente", run: "await swipe(\"#galeria\", -120);\nreturn [texts(\"#galeria p:not([hidden])\"), text(\"#posicion\")];", expected: [["Bosque"], "2 de 3"] },
      { text: "Hacia la derecha, la anterior", run: "await swipe(\"#galeria\", -120);\nawait swipe(\"#galeria\", -120);\nawait swipe(\"#galeria\", 90);\nreturn [texts(\"#galeria p:not([hidden])\"), text(\"#posicion\")];", expected: [["Bosque"], "2 de 3"] },
      { text: "En la primera no hay anterior", run: "await swipe(\"#galeria\", 120);\nreturn [texts(\"#galeria p:not([hidden])\"), text(\"#posicion\")];", expected: [["Playa"], "1 de 3"] },
      { text: "En la última no hay siguiente", run: "for (let i = 0; i < 5; i++) await swipe(\"#galeria\", -100);\nawait swipe(\"#galeria\", 100);\nreturn text(\"#posicion\");", expected: "2 de 3" },
      { text: "Un movimiento corto no cuenta", run: "await swipe(\"#galeria\", -30);\nreturn text(\"#posicion\");", expected: "1 de 3" },
      { text: "Con 50 justos ya cuenta", run: "await swipe(\"#galeria\", -50);\nreturn text(\"#posicion\");", expected: "2 de 3" }
    ]
  },
  {
    id: "dom-pedido", title: "El total al instante", topic: "Formularios", difficulty: "Fácil",
    description: "Un café cuesta 5 y un té, 3. Cada vez que cambie la bebida, la cantidad o la casilla «Para llevar», actualiza el elemento total. Para llevar suma 2 al total, una sola vez. Muestra solo el número.",
    html: "<form>\n  <label>Bebida\n    <select name=\"bebida\">\n      <option value=\"5\">Café</option>\n      <option value=\"3\">Té</option>\n    </select>\n  </label>\n  <label>Cantidad <input name=\"cantidad\" type=\"number\" value=\"1\" min=\"1\"></label>\n  <label><input name=\"llevar\" type=\"checkbox\"> Para llevar</label>\n</form>\n<p>Total: <strong id=\"total\">5</strong></p>",
    starter: "// Tu código aquí\n",
    hints: [
      "Escucha un solo evento en el formulario: \"input\" sube desde cualquiera de sus campos.",
      "form.elements.bebida.value da el valor elegido, que aquí ya es el precio. La casilla se lee con checked.",
      "Los valores son textos. Multiplicar los convierte, pero al sumar el 2 asegúrate de tener un número."
    ],
    explanation: "Como los eventos suben, una función en el formulario atiende a todos sus campos, también a los que agregues después.",
    solution: "const form = document.querySelector(\"form\");\nconst total = document.querySelector(\"#total\");\n\nform.addEventListener(\"input\", () => {\n  const { bebida, cantidad, llevar } = form.elements;\n  total.textContent = bebida.value * cantidad.value + (llevar.checked ? 2 : 0);\n});",
    tests: [
      { text: "Cambia con la cantidad", run: "await type(\"Cantidad\", \"3\");\nreturn text(\"#total\");", expected: "15" },
      { text: "Cambia con la bebida", run: "await type(\"Cantidad\", \"2\");\nawait type(\"[name=bebida]\", \"3\");\nreturn text(\"#total\");", expected: "6" },
      { text: "Para llevar suma 2, y al quitarla se resta", run: "await type(\"Cantidad\", \"2\");\nawait click(\"[name=llevar]\");\nconst con = text(\"#total\");\nawait click(\"[name=llevar]\");\nreturn [con, text(\"#total\")];", expected: ["12", "10"] }
    ]
  },
  {
    id: "dom-form-datos", title: "Del formulario a un objeto", topic: "Formularios", difficulty: "Media",
    description: "Al enviar, muestra en el elemento salida el JSON de un objeto con cuatro propiedades, en este orden: nombre (sin espacios al principio ni al final), edad (un número), plan (el elegido) y avisos (true o false, según la casilla). Después, vacía el formulario.",
    html: "<form>\n  <label>Nombre <input name=\"nombre\"></label>\n  <label>Edad <input name=\"edad\" type=\"number\"></label>\n  <p>\n    <label><input type=\"radio\" name=\"plan\" value=\"gratis\" checked> Gratis</label>\n    <label><input type=\"radio\" name=\"plan\" value=\"pro\"> Pro</label>\n  </p>\n  <p><label><input type=\"checkbox\" name=\"avisos\"> Quiero avisos</label></p>\n  <button>Enviar</button>\n</form>\n<p id=\"salida\"></p>",
    starter: "// Tu código aquí\n",
    hints: [
      "new FormData(form) junta los campos por su name, y get(\"nombre\") da cada valor.",
      "Una casilla sin marcar no está en FormData: has(\"avisos\") ya es true o false.",
      "Convierte la edad con Number, limpia el nombre con trim y termina con form.reset()."
    ],
    explanation: "FormData da textos y omite las casillas vacías. Convertir todo en un solo lugar, al enviar, deja un objeto listo para guardar o mandar a una API.",
    solution: "const form = document.querySelector(\"form\");\nconst salida = document.querySelector(\"#salida\");\n\nform.addEventListener(\"submit\", e => {\n  e.preventDefault();\n  const datos = new FormData(form);\n  salida.textContent = JSON.stringify({\n    nombre: datos.get(\"nombre\").trim(),\n    edad: Number(datos.get(\"edad\")),\n    plan: datos.get(\"plan\"),\n    avisos: datos.has(\"avisos\")\n  });\n  form.reset();\n});",
    tests: [
      { text: "Junta los datos y convierte la edad", run: "await type(\"Nombre\", \" Ana \");\nawait type(\"Edad\", \"30\");\nawait submit();\nreturn JSON.parse(text(\"#salida\"));", expected: {"nombre": "Ana", "edad": 30, "plan": "gratis", "avisos": false} },
      { text: "Lee la opción y la casilla", run: "await type(\"Nombre\", \"Leo\");\nawait type(\"Edad\", \"41\");\nawait click(\"[value=pro]\");\nawait click(\"[name=avisos]\");\nawait submit();\nreturn text(\"#salida\");", expected: "{\"nombre\":\"Leo\",\"edad\":41,\"plan\":\"pro\",\"avisos\":true}" },
      { text: "Vacía el formulario", run: "await type(\"Nombre\", \"Ana\");\nawait type(\"Edad\", \"30\");\nawait submit();\nreturn [value(\"Nombre\"), value(\"Edad\")];", expected: ["", ""] }
    ]
  },
  {
    id: "dom-form-errores", title: "Errores que ayudan", topic: "Formularios", difficulty: "Difícil",
    description: "Al enviar, comprueba los dos campos. El correo tiene que llevar algo, una @ y algo más; si no, error-correo dice \"Escribe un correo como ana@mail.com\". La clave necesita 8 caracteres o más; si no, error-clave dice \"Usa 8 caracteres o más\". Un campo con error lleva aria-invalid=\"true\", y uno correcto, \"false\" y sin mensaje. Lleva el foco al primero que falle. Si todo está bien, estado dice \"Listo\"; si no, queda vacío.",
    html: "<form novalidate>\n  <label>Correo <input name=\"correo\" type=\"email\"></label>\n  <p id=\"error-correo\" role=\"alert\"></p>\n  <label>Clave <input name=\"clave\" type=\"password\"></label>\n  <p id=\"error-clave\" role=\"alert\"></p>\n  <button>Crear cuenta</button>\n</form>\n<p id=\"estado\"></p>",
    starter: "// Tu código aquí\n",
    hints: [
      "Describe las reglas en un array: el campo, el elemento del error, el mensaje y una función que dice si está bien.",
      "Un solo bucle recorre las reglas, escribe el mensaje o lo borra y pone aria-invalid.",
      "Guarda el primer campo que falla en una variable. Al final, si hay uno, focus(); si no, \"Listo\"."
    ],
    explanation: "Con las reglas como datos, agregar un campo es agregar una línea. El foco y aria-invalid hacen que el error también se note sin verlo.",
    solution: "const form = document.querySelector(\"form\");\nconst estado = document.querySelector(\"#estado\");\n\nconst reglas = [\n  { nombre: \"correo\", mensaje: \"Escribe un correo como ana@mail.com\", bien: v => /^[^\\s@]+@[^\\s@]+$/.test(v.trim()) },\n  { nombre: \"clave\", mensaje: \"Usa 8 caracteres o más\", bien: v => v.length >= 8 }\n];\n\nform.addEventListener(\"submit\", e => {\n  e.preventDefault();\n  let primero = null;\n  for (const { nombre, mensaje, bien } of reglas) {\n    const campo = form.elements[nombre];\n    const falla = !bien(campo.value);\n    campo.setAttribute(\"aria-invalid\", falla);\n    document.querySelector(\"#error-\" + nombre).textContent = falla ? mensaje : \"\";\n    if (falla && !primero) primero = campo;\n  }\n  if (primero) primero.focus();\n  estado.textContent = primero ? \"\" : \"Listo\";\n});",
    tests: [
      { text: "Vacío: muestra los dos errores", run: "await submit();\nreturn [text(\"#error-correo\"), text(\"#error-clave\"), text(\"#estado\")];", expected: ["Escribe un correo como ana@mail.com", "Usa 8 caracteres o más", ""] },
      { text: "El foco va al primero que falla", run: "await submit();\nconst primero = focused(\"[name=correo]\");\nawait type(\"Correo\", \"ana@mail.com\");\nawait submit();\nreturn [primero, focused(\"[name=clave]\")];", expected: [true, true] },
      { text: "Marca cada campo con aria-invalid", run: "await type(\"Clave\", \"12345678\");\nawait submit();\nreturn [has(\"[name=correo][aria-invalid=true]\"), has(\"[name=clave][aria-invalid=false]\")];", expected: [true, true] },
      { text: "Al corregir, se van los mensajes", run: "await submit();\nawait type(\"Correo\", \"ana@mail.com\");\nawait type(\"Clave\", \"12345678\");\nawait submit();\nreturn [text(\"#error-correo\"), text(\"#error-clave\"), text(\"#estado\")];", expected: ["", "", "Listo"] },
      { text: "Si después hay un error, ya no dice Listo", run: "await type(\"Correo\", \"ana@mail.com\");\nawait type(\"Clave\", \"12345678\");\nawait submit();\nawait type(\"Correo\", \"ana@\");\nawait submit();\nreturn [text(\"#error-correo\"), text(\"#estado\")];", expected: ["Escribe un correo como ana@mail.com", ""] }
    ]
  },
  {
    id: "dom-recordar-tema", title: "Recordar el modo oscuro", topic: "localStorage", difficulty: "Fácil",
    description: "El botón cambia entre claro y oscuro: en oscuro, el elemento panel lleva la clase oscuro. Guarda la elección en localStorage, con la clave tema y el valor \"oscuro\" o \"claro\", y aplícala al cargar. La primera vez es claro.",
    html: "<section id=\"panel\">\n  <h2>Mi panel</h2>\n  <button id=\"cambiar\">Cambiar</button>\n</section>",
    css: ".oscuro{background:#1b2340;color:#fff}",
    starter: "// Tu código aquí\n",
    hints: [
      "Al cargar: lee la clave y, si vale \"oscuro\", pon la clase.",
      "classList.toggle(\"oscuro\", condicion) pone la clase si la condición es verdadera y la quita si no.",
      "classList.toggle(\"oscuro\") devuelve true si la clase quedó puesta: con eso sabes qué guardar."
    ],
    explanation: "Se lee una vez al cargar y se guarda en cada cambio. Es el patrón de casi todas las preferencias de una app.",
    solution: "const panel = document.querySelector(\"#panel\");\n\npanel.classList.toggle(\"oscuro\", localStorage.getItem(\"tema\") === \"oscuro\");\n\ndocument.querySelector(\"#cambiar\").addEventListener(\"click\", () => {\n  const oscuro = panel.classList.toggle(\"oscuro\");\n  localStorage.setItem(\"tema\", oscuro ? \"oscuro\" : \"claro\");\n});",
    tests: [
      { text: "La primera vez es claro", run: "return has(\"#panel.oscuro\");", expected: false },
      { text: "El botón cambia el modo", run: "await click(\"Cambiar\");\nconst uno = has(\"#panel.oscuro\");\nawait click(\"Cambiar\");\nreturn [uno, has(\"#panel.oscuro\")];", expected: [true, false] },
      { text: "Sigue oscuro después de recargar", run: "await click(\"Cambiar\");\nawait reload();\nreturn has(\"#panel.oscuro\");", expected: true },
      { text: "Y vuelve a claro si lo cambiaste", run: "await click(\"Cambiar\");\nawait click(\"Cambiar\");\nawait reload();\nreturn [has(\"#panel.oscuro\"), localStorage.getItem(\"tema\")];", expected: [false, "claro"] }
    ]
  },
  {
    id: "dom-notas", title: "Notas que no se pierden", topic: "localStorage", difficulty: "Media",
    description: "Al enviar el formulario, agrega la nota a la lista y vacía el campo. No agregues notas vacías. Cada li lleva el texto de la nota y un botón «Quitar». Las notas tienen que seguir ahí al recargar, y las que quites, no volver.",
    html: "<form>\n  <label>Nota <input id=\"nota\"></label>\n  <button>Agregar</button>\n</form>\n<ul id=\"notas\"></ul>",
    starter: "// Tu código aquí\n",
    hints: [
      "Ten un array con las notas y dos funciones: guardar(), que lo pasa a JSON, y dibujar(), que rehace la lista.",
      "Al cargar: JSON.parse(localStorage.getItem(\"notas\") ?? \"[]\") y dibujar().",
      "Cada cambio, agregar o quitar, hace lo mismo: cambiar el array, guardar y dibujar."
    ],
    explanation: "El array es la verdad; la página y localStorage son copias suyas. Si todo cambio pasa por el array y después guarda y dibuja, nunca se desordenan.",
    solution: "const form = document.querySelector(\"form\");\nconst campo = document.querySelector(\"#nota\");\nconst lista = document.querySelector(\"#notas\");\nlet notas = JSON.parse(localStorage.getItem(\"notas\") ?? \"[]\");\n\nfunction dibujar() {\n  lista.replaceChildren(...notas.map((nota, i) => {\n    const li = document.createElement(\"li\");\n    const texto = document.createElement(\"span\");\n    texto.textContent = nota + \" \";\n    const quitar = document.createElement(\"button\");\n    quitar.textContent = \"Quitar\";\n    quitar.addEventListener(\"click\", () => cambiar(notas.filter((_, n) => n !== i)));\n    li.append(texto, quitar);\n    return li;\n  }));\n}\nfunction cambiar(nuevas) {\n  notas = nuevas;\n  localStorage.setItem(\"notas\", JSON.stringify(notas));\n  dibujar();\n}\n\nform.addEventListener(\"submit\", e => {\n  e.preventDefault();\n  const nota = campo.value.trim();\n  if (!nota) return;\n  cambiar([...notas, nota]);\n  campo.value = \"\";\n});\ndibujar();",
    tests: [
      { text: "Agrega la nota y vacía el campo", run: "await type(\"Nota\", \"Comprar pan\");\nawait submit();\nreturn [texts(\"#notas li\").map(t => t.replace(/\\s*Quitar$/, \"\")), value(\"Nota\")];", expected: [["Comprar pan"], ""] },
      { text: "No agrega notas vacías", run: "await type(\"Nota\", \"   \");\nawait submit();\nreturn texts(\"#notas li\").length;", expected: 0 },
      { text: "Siguen ahí al recargar", run: "await type(\"Nota\", \"uno\");\nawait submit();\nawait type(\"Nota\", \"dos\");\nawait submit();\nawait reload();\nreturn texts(\"#notas li\").map(t => t.replace(/\\s*Quitar$/, \"\"));", expected: ["uno", "dos"] },
      { text: "Una nota quitada no vuelve", run: "for (const t of [\"uno\", \"dos\", \"tres\"]) {\n  await type(\"Nota\", t);\n  await submit();\n}\nawait click(\"#notas li:nth-child(2) button\");\nconst antes = texts(\"#notas li\").length;\nawait reload();\nreturn [antes, texts(\"#notas li\").map(t => t.replace(/\\s*Quitar$/, \"\"))];", expected: [2, ["uno", "tres"]] },
      { text: "El texto se ve tal cual, también con símbolos", run: "await type(\"Nota\", \"a < b <b>c</b>\");\nawait submit();\nreturn texts(\"#notas li\")[0].replace(/\\s*Quitar$/, \"\");", expected: "a < b <b>c</b>" }
    ]
  },
  {
    id: "dom-ajustes", title: "Ajustes a prueba de daños", topic: "localStorage", difficulty: "Media",
    description: "Guarda en localStorage, con la clave ajustes, un JSON con letra (un número) y sonido (true o false). Al cargar, muestra lo guardado en los campos. Si no hay nada, está dañado o falta una propiedad, usa letra 16 y sonido true. Guarda cada vez que cambie un campo.",
    html: "<form>\n  <label>Letra <input name=\"letra\" type=\"number\"></label>\n  <label><input name=\"sonido\" type=\"checkbox\"> Sonido</label>\n</form>",
    starter: "const BASE = { letra: 16, sonido: true };\n\n// Tu código aquí\n",
    hints: [
      "Una función leer() con try y catch: si JSON.parse falla, devuelve BASE.",
      "{ ...BASE, ...guardado } completa lo que falte.",
      "Un solo evento \"input\" en el formulario alcanza para guardar los dos campos. letra es un número: conviértela."
    ],
    explanation: "Un dato dañado sigue ahí en cada visita: sin el catch, la página quedaría rota para siempre. Mezclar con BASE permite agregar ajustes nuevos sin romper los viejos.",
    solution: "const BASE = { letra: 16, sonido: true };\nconst form = document.querySelector(\"form\");\nconst { letra, sonido } = form.elements;\n\nfunction leer() {\n  try {\n    return { ...BASE, ...JSON.parse(localStorage.getItem(\"ajustes\")) };\n  } catch {\n    return BASE;\n  }\n}\n\nconst ajustes = leer();\nletra.value = ajustes.letra;\nsonido.checked = ajustes.sonido;\n\nform.addEventListener(\"input\", () => {\n  localStorage.setItem(\"ajustes\", JSON.stringify({\n    letra: Number(letra.value),\n    sonido: sonido.checked\n  }));\n});",
    tests: [
      { text: "Sin nada guardado, usa los de base", run: "return [value(\"Letra\"), has(\"[name=sonido]:checked\")];", expected: ["16", true] },
      { text: "Recuerda los cambios al recargar", run: "await type(\"Letra\", \"20\");\nawait click(\"[name=sonido]\");\nawait reload();\nreturn [value(\"Letra\"), has(\"[name=sonido]:checked\")];", expected: ["20", false] },
      { text: "Guarda un número y un booleano", run: "await type(\"Letra\", \"22\");\nreturn JSON.parse(localStorage.getItem(\"ajustes\"));", expected: {"letra": 22, "sonido": true} },
      { text: "Con un dato dañado, usa los de base", run: "localStorage.setItem(\"ajustes\", \"{letra: 20\");\nawait reload();\nreturn [value(\"Letra\"), has(\"[name=sonido]:checked\")];", expected: ["16", true] },
      { text: "Completa lo que falta", run: "localStorage.setItem(\"ajustes\", '{\"sonido\":false}');\nawait reload();\nreturn [value(\"Letra\"), has(\"[name=sonido]:checked\")];", expected: ["16", false] }
    ]
  }
].map(e => ({ ...e, lang: "dom", fn: "", example: "" })));
