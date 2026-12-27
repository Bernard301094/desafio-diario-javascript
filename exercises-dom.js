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
  }
].map(e => ({ ...e, lang: "dom", fn: "", example: "" })));
