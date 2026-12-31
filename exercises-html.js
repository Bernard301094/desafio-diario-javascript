"use strict";
/* Ejercicios de HTML y CSS. Usan los mismos campos que exercises-dom.js, pero con:
   - lang: "html", y se escribe la página; o "css", y se escribe su aspecto
   - html: en los de CSS, la página que ya está
   - wide: la vista previa se puede ver como en una pantalla ancha
   Los tests miran el resultado, no el código: text, texts, has, attr, style, box,
   viewport y declared están en vista.js. foto.svg es una imagen de ejemplo. */

EXERCISES.push(...[
  // ===== HTML =====
  {
    id: "html-presentacion", title: "Preséntate", topic: "Estructura", difficulty: "Fácil", lang: "html",
    description: "Escribe una página con un título principal que diga \"Hola, soy Ana\" y, debajo, dos párrafos con el texto que quieras. En uno de ellos, marca una palabra como importante.",
    hints: ["El título principal es h1 y cada párrafo, p.", "Toda etiqueta que abre se cierra: <p>texto</p>.", "Para marcar una palabra como importante, rodéala con <strong> y </strong>."],
    explanation: "h1 dice de qué trata la página y hay uno solo. strong significa que algo es importante; que se vea en negrita es una consecuencia.",
    solution: `<h1>Hola, soy Ana</h1>
<p>Estoy aprendiendo a programar.</p>
<p>Me gusta <strong>mucho</strong> el café.</p>`,
    tests: [
      { text: "El título principal dice Hola, soy Ana", run: "return text(\"h1\");", expected: "Hola, soy Ana" },
      { text: "Hay dos párrafos con texto", run: "return texts(\"p\").filter(Boolean).length;", expected: 2 },
      { text: "Un párrafo tiene algo importante", run: "return !!text(\"p strong\");", expected: true }
    ]
  },
  {
    id: "html-lista", title: "Una receta", topic: "Estructura", difficulty: "Fácil", lang: "html",
    description: "Escribe una receta con el título \"Té con limón\" en un h1. Debajo, un h2 \"Ingredientes\" con una lista sin orden de dos elementos: Té y Limón. Después, un h2 \"Pasos\" con una lista numerada de tres pasos.",
    hints: ["ul es la lista sin orden y ol, la numerada.", "Cada elemento de las dos listas va en un li.", "Los ingredientes se pueden leer en cualquier orden; los pasos, no. Por eso son listas distintas."],
    explanation: "La diferencia entre ul y ol es de significado: en ol, cambiar el orden cambia la receta. Los números los pone el navegador; no los escribas tú.",
    solution: `<h1>Té con limón</h1>
<h2>Ingredientes</h2>
<ul>
  <li>Té</li>
  <li>Limón</li>
</ul>
<h2>Pasos</h2>
<ol>
  <li>Hervir el agua</li>
  <li>Dejar el té tres minutos</li>
  <li>Agregar el limón</li>
</ol>`,
    tests: [
      { text: "El título es Té con limón", run: "return text(\"h1\");", expected: "Té con limón" },
      { text: "Las dos partes tienen su subtítulo", run: "return texts(\"h2\");", expected: ["Ingredientes", "Pasos"] },
      { text: "Los ingredientes están en una lista sin orden", run: "return texts(\"ul > li\");", expected: ["Té", "Limón"] },
      { text: "Los pasos están en una lista numerada", run: "return texts(\"ol > li\").filter(Boolean).length;", expected: 3 }
    ]
  },
  {
    id: "html-anidar", title: "Cajas dentro de cajas", topic: "Estructura", difficulty: "Media", lang: "html",
    description: "Pera y Uva son frutas, pero este código no lo dice bien: tiene etiquetas mal cerradas y la segunda lista no está dentro de ningún li. Corrígelo para que quede así: una lista de fuera con dos elementos, Frutas y Verduras, y otra lista con Pera y Uva dentro del li de Frutas.",
    example: "• Frutas\n    ◦ Pera\n    ◦ Uva\n• Verduras",
    starter: `<ul>
  <li><strong>Frutas</li></strong>
  <ul>
    <li>Pera
    <li>Uva</li>
  </ul>
  <li>Verduras<li>
</ul>
`,
    hints: ["Las etiquetas se cierran al revés de como se abrieron: primero </strong> y después </li>.", "El li de Frutas no se cierra después del nombre: primero va la ul con Pera y Uva, y al final </li>.", "Son dos ul, una dentro de la otra. En la última línea de Verduras falta una barra: <li> abre otro elemento y </li> lo cierra."],
    explanation: "Una lista dentro de otra pertenece a un elemento concreto: Pera y Uva son de Frutas. Por eso va dentro de su li, y ese li se cierra después de la lista. Con una sangría por nivel, los errores se ven solos.",
    solution: `<ul>
  <li><strong>Frutas</strong>
    <ul>
      <li>Pera</li>
      <li>Uva</li>
    </ul>
  </li>
  <li>Verduras</li>
</ul>`,
    tests: [
      { text: "Hay una sola lista de fuera", run: "return [...document.querySelectorAll(\"ul\")].filter(ul => !ul.parentElement.closest(\"ul\")).length;", expected: 1 },
      { text: "Los elementos de la lista de fuera", run: "return [...document.querySelector(\"ul\").children].map(e => e.tagName === \"LI\" ? e.textContent.trim().split(/\\s+/)[0] || \"(vacío)\" : \"(\" + e.tagName.toLowerCase() + \" suelta)\");", expected: ["Frutas", "Verduras"] },
      { text: "Los elementos de la lista que está dentro de Frutas", run: "const frutas = [...document.querySelectorAll(\"li\")].find(li => li.textContent.trim().startsWith(\"Frutas\"));\nreturn frutas ? [...frutas.querySelectorAll(\"ul > li\")].map(li => li.textContent.trim() || \"(vacío)\") : [];", expected: ["Pera", "Uva"] },
      { text: "Frutas sigue dentro de strong", run: "return text(\"strong\");", expected: "Frutas" }
    ]
  },
  {
    id: "html-enlace", title: "Enlaces que se entienden", topic: "Enlaces", difficulty: "Fácil", lang: "html",
    description: "Escribe dos enlaces: uno con el texto \"Ver los precios\" que lleve a /precios, y otro con el texto \"Escríbenos\" que abra un correo para hola@ejemplo.com.",
    hints: ["La etiqueta es a y la dirección va en el atributo href.", "Una dirección que empieza con / pertenece al mismo sitio.", "Para abrir un correo, la dirección empieza con mailto: y sigue con el correo, sin espacios."],
    explanation: "El texto de cada enlace dice adónde lleva, sin necesidad de leer lo que lo rodea. mailto: abre la aplicación de correo con el destinatario puesto.",
    solution: `<p><a href="/precios">Ver los precios</a></p>
<p><a href="mailto:hola@ejemplo.com">Escríbenos</a></p>`,
    tests: [
      { text: "Ver los precios lleva a /precios", run: "return attr(\"Ver los precios\", \"href\");", expected: "/precios" },
      { text: "Escríbenos abre un correo", run: "return attr(\"Escríbenos\", \"href\");", expected: "mailto:hola@ejemplo.com" }
    ]
  },
  {
    id: "html-imagen", title: "Imágenes para todos", topic: "Imágenes", difficulty: "Fácil", lang: "html",
    description: "Muestra foto.svg dos veces. La primera, con 320 de ancho y 200 de alto, y un alt que describa lo que se ve: unas montañas. La segunda es solo decoración: tiene 80 de ancho y un alt vacío.",
    hints: ["img no se cierra: todo va en atributos.", "width y height llevan solo el número, sin px.", "Un alt vacío se escribe alt=\"\". No es lo mismo que no ponerlo."],
    explanation: "Con width y height, el navegador reserva el lugar antes de que la imagen cargue y la página no salta. El alt vacío le dice al lector de pantalla que puede saltarse esa imagen.",
    solution: `<img src="foto.svg" alt="Montañas verdes con el sol detrás" width="320" height="200">
<img src="foto.svg" alt="" width="80">`,
    tests: [
      { text: "Hay dos imágenes", run: "return document.querySelectorAll(\"img\").length;", expected: 2 },
      { text: "La primera mide 320 por 200", run: "const i = document.querySelectorAll(\"img\")[0];\nreturn [i.getAttribute(\"width\"), i.getAttribute(\"height\")];", expected: ["320", "200"] },
      { text: "La primera describe las montañas", run: "return /montaña/i.test(document.querySelectorAll(\"img\")[0].alt);", expected: true },
      { text: "La segunda tiene el alt vacío, pero lo tiene", run: "return document.querySelectorAll(\"img\")[1].getAttribute(\"alt\");", expected: "" }
    ]
  },
  {
    id: "html-pagina", title: "Las partes de la página", topic: "Semántica", difficulty: "Fácil", lang: "html",
    description: "Esta página está hecha con div. Cambia cada uno por la etiqueta que dice lo que es: la cabecera, el menú, el contenido principal y el pie. El texto no cambia.",
    starter: `<div>
  <p>Biblioteca</p>
  <div>
    <a href="/">Inicio</a>
    <a href="/libros">Libros</a>
  </div>
</div>
<div>
  <h1>Novedades</h1>
  <p>Llegaron tres libros.</p>
</div>
<div>Abierto de 9 a 18</div>
`,
    hints: ["Son cuatro etiquetas: header, nav, main y footer.", "El menú está dentro de la cabecera, igual que ahora.", "Cambia la etiqueta que abre y también la que cierra."],
    explanation: "Se ve exactamente igual, pero ahora un lector de pantalla puede saltar al menú o al contenido principal con un gesto. Con div todo era lo mismo.",
    solution: `<header>
  <p>Biblioteca</p>
  <nav>
    <a href="/">Inicio</a>
    <a href="/libros">Libros</a>
  </nav>
</header>
<main>
  <h1>Novedades</h1>
  <p>Llegaron tres libros.</p>
</main>
<footer>Abierto de 9 a 18</footer>`,
    tests: [
      { text: "El menú está en un nav, dentro de la cabecera", run: "return texts(\"header nav a\");", expected: ["Inicio", "Libros"] },
      { text: "Lo principal está en main", run: "return text(\"main h1\");", expected: "Novedades" },
      { text: "El pie es un footer", run: "return text(\"footer\");", expected: "Abierto de 9 a 18" },
      { text: "Ya no queda ningún div", run: "return has(\"div div, header div, main div, header + div\");", expected: false }
    ]
  },
  {
    id: "html-articulo", title: "Una noticia completa", topic: "Semántica", difficulty: "Media", lang: "html",
    description: "Escribe un article con un h2 \"Abre el nuevo parque\", un párrafo que incluya la fecha 5 de marzo en una etiqueta time con el valor 2027-03-05, y la imagen foto.svg con su alt y un pie que diga \"El parque por la mañana\".",
    hints: ["La fecha que entiende el navegador va en el atributo datetime; la que lee la persona, dentro de la etiqueta.", "Una imagen con pie va en figure, y el pie en figcaption.", "La estructura es article > h2, p y figure. Dentro de figure, img y figcaption."],
    explanation: "time guarda la fecha en un formato sin ambigüedades, y figure une la imagen con su explicación. El alt describe la imagen; el pie agrega información para todos.",
    solution: `<article>
  <h2>Abre el nuevo parque</h2>
  <p>Será el <time datetime="2027-03-05">5 de marzo</time>.</p>
  <figure>
    <img src="foto.svg" alt="Árboles y montañas bajo el sol">
    <figcaption>El parque por la mañana</figcaption>
  </figure>
</article>`,
    tests: [
      { text: "La noticia está en un article con su título", run: "return text(\"article h2\");", expected: "Abre el nuevo parque" },
      { text: "La fecha tiene su valor exacto", run: "return attr(\"article p time\", \"datetime\");", expected: "2027-03-05" },
      { text: "Y se lee 5 de marzo", run: "return text(\"time\");", expected: "5 de marzo" },
      { text: "La imagen tiene su pie", run: "return text(\"article figure figcaption\");", expected: "El parque por la mañana" },
      { text: "La imagen tiene un alt con texto", run: "return (attr(\"figure img\", \"alt\") || \"\").trim().length > 3;", expected: true }
    ]
  },
  {
    id: "html-boton", title: "¿Botón o enlace?", topic: "Semántica", difficulty: "Fácil", lang: "html",
    description: "Hay dos cosas mal elegidas. \"Agregar al carrito\" hace algo en la página y \"Ver el carrito\" lleva a /carrito. Usa la etiqueta correcta para cada una, y ponle al botón type=\"button\".",
    starter: `<a href="#">Agregar al carrito</a>
<button>Ver el carrito</button>
`,
    hints: ["Pregúntate qué pasa al tocarlo: ¿ocurre algo aquí o voy a otra página?", "Hacer algo: button. Ir a un lugar: a.", "Un enlace necesita la dirección en href."],
    explanation: "Un enlace se puede abrir en otra pestaña, copiar o guardar; un botón, no. Usar cada uno para lo suyo hace que todo eso funcione como la persona espera.",
    solution: `<button type="button">Agregar al carrito</button>
<a href="/carrito">Ver el carrito</a>`,
    tests: [
      { text: "Agregar al carrito es un botón", run: "return [text(\"button\"), attr(\"button\", \"type\")];", expected: ["Agregar al carrito", "button"] },
      { text: "Ver el carrito es un enlace a /carrito", run: "return [text(\"a\"), attr(\"a\", \"href\")];", expected: ["Ver el carrito", "/carrito"] }
    ]
  },
  {
    id: "html-campo", title: "Campos con nombre", topic: "Formularios", difficulty: "Fácil", lang: "html",
    description: "Escribe un formulario con dos campos: \"Nombre\" y \"Correo\". Cada uno tiene su label, y el de correo es de tipo email. Al final, un botón \"Enviar\".",
    hints: ["Une cada label con su campo: el for del label es igual al id del campo. O pon el campo dentro del label.", "El tipo se escribe type=\"email\".", "Todo va dentro de form. Un button dentro de un formulario ya lo envía."],
    explanation: "Con el label unido, tocar la palabra «Correo» lleva al campo, y el lector de pantalla dice qué se pide. type=\"email\" muestra la arroba en el teclado del celular.",
    solution: `<form>
  <label for="nombre">Nombre</label>
  <input id="nombre" name="nombre">

  <label for="correo">Correo</label>
  <input id="correo" name="correo" type="email">

  <button>Enviar</button>
</form>`,
    tests: [
      { text: "El campo Nombre tiene su etiqueta", run: "await type(\"Nombre\", \"Ana\");\nreturn value(\"Nombre\");", expected: "Ana" },
      { text: "El campo Correo es de tipo email", run: "const l = [...document.querySelectorAll(\"label\")].find(x => x.textContent.trim() === \"Correo\");\nreturn l && l.control ? l.control.type : null;", expected: "email" },
      { text: "El botón Enviar está dentro del formulario", run: "return text(\"form button\");", expected: "Enviar" }
    ]
  },
  {
    id: "html-registro", title: "Que el navegador valide", topic: "Formularios", difficulty: "Media", lang: "html",
    description: "Agrega validación a este registro sin JavaScript. El correo es obligatorio y tiene que ser un correo. La contraseña es obligatoria, no se ve al escribirla y tiene 8 caracteres o más. El botón Mostrar no envía el formulario.",
    starter: `<form>
  <label for="correo">Correo</label>
  <input id="correo">

  <label for="clave">Contraseña</label>
  <input id="clave">

  <button>Mostrar</button>
  <button>Crear cuenta</button>
</form>
`,
    hints: ["required hace obligatorio un campo. Se escribe solo, sin valor.", "type=\"password\" oculta lo escrito y minlength pone el mínimo.", "Un botón que no envía lleva type=\"button\"."],
    explanation: "El navegador comprueba todo antes de enviar y muestra el mensaje en el idioma de la persona. El servidor tiene que comprobarlo otra vez: esta validación es una ayuda, no una protección.",
    solution: `<form>
  <label for="correo">Correo</label>
  <input id="correo" type="email" required>

  <label for="clave">Contraseña</label>
  <input id="clave" type="password" required minlength="8">

  <button type="button">Mostrar</button>
  <button>Crear cuenta</button>
</form>`,
    tests: [
      { text: "Vacío, no se puede enviar", run: "return [document.querySelector(\"#correo\").checkValidity(), document.querySelector(\"#clave\").checkValidity()];", expected: [false, false] },
      { text: "\"ana\" no es un correo válido", run: "await type(\"Correo\", \"ana\");\nreturn document.querySelector(\"#correo\").checkValidity();", expected: false },
      { text: "ana@ejemplo.com sí lo es", run: "await type(\"Correo\", \"ana@ejemplo.com\");\nreturn document.querySelector(\"#correo\").type === \"email\" && document.querySelector(\"#correo\").checkValidity();", expected: true },
      { text: "La contraseña no se ve y pide 8 caracteres", run: "return [attr(\"#clave\", \"type\"), attr(\"#clave\", \"minlength\")];", expected: ["password", "8"] },
      { text: "Solo Crear cuenta envía el formulario", run: "return [...document.querySelectorAll(\"button\")].map(b => b.type);", expected: ["button", "submit"] }
    ]
  },
  {
    id: "html-opciones", title: "Elegir solo una", topic: "Formularios", difficulty: "Media", lang: "html",
    description: "Escribe un grupo de opciones con el título \"Envío\" y dos radio: \"Normal\" y \"Rápido\", con los valores normal y rapido. Solo se puede elegir uno, y Normal empieza marcado. Cada opción tiene su label.",
    hints: ["El grupo es un fieldset y su título, un legend.", "Los dos radio llevan el mismo name: eso hace que solo se elija uno.", "checked, sin valor, deja marcada una opción desde el principio."],
    explanation: "legend se lee junto con cada opción: «Envío, Normal». Sin el grupo, alguien que no ve la pantalla escucharía «Normal» sin saber normal de qué.",
    solution: `<fieldset>
  <legend>Envío</legend>
  <label><input type="radio" name="envio" value="normal" checked> Normal</label>
  <label><input type="radio" name="envio" value="rapido"> Rápido</label>
</fieldset>`,
    tests: [
      { text: "El grupo se titula Envío", run: "return text(\"fieldset > legend\");", expected: "Envío" },
      { text: "Los valores son normal y rapido", run: "return [...document.querySelectorAll(\"fieldset input[type=radio]\")].map(i => i.value);", expected: ["normal", "rapido"] },
      { text: "Normal empieza marcado", run: "return has(\"input[value=normal]:checked\");", expected: true },
      { text: "Al elegir Rápido, Normal se desmarca", run: "await click(\"input[value=rapido]\");\nreturn [...document.querySelectorAll(\"input\")].map(i => i.checked);", expected: [false, true] },
      { text: "Cada opción tiene su label", run: "return [...document.querySelectorAll(\"input\")].map(i => i.labels.length ? i.labels[0].textContent.trim() : null);", expected: ["Normal", "Rápido"] }
    ]
  },

  // ===== CSS =====
  {
    id: "css-colores", title: "Los primeros colores", topic: "Selectores", difficulty: "Fácil", lang: "css",
    description: "Haz que el título sea de color navy y mida 32 píxeles. Los párrafos tienen fondo beige.",
    html: "<h1>Panadería Sol</h1>\n<p>Pan recién hecho.</p>\n<p>Abrimos a las 7.</p>",
    hints: ["Una regla para h1 y otra para p.", "El color del texto es color, y el del fondo, background-color.", "El tamaño de la letra es font-size, y su valor lleva la unidad: 32px."],
    explanation: "La regla de p afecta a los dos párrafos: un selector de etiqueta elige a todos los que haya, también a los que agregues mañana.",
    solution: `h1 {
  color: navy;
  font-size: 32px;
}
p {
  background-color: beige;
}`,
    tests: [
      { text: "El título es navy", run: "return style(\"h1\", \"color\");", expected: "rgb(0, 0, 128)" },
      { text: "El título mide 32 píxeles", run: "return style(\"h1\", \"font-size\");", expected: "32px" },
      { text: "Los dos párrafos tienen fondo beige", run: "return [style(\"p:nth-of-type(1)\", \"background-color\"), style(\"p:nth-of-type(2)\", \"background-color\")];", expected: ["rgb(245, 245, 220)", "rgb(245, 245, 220)"] }
    ]
  },
  {
    id: "css-clase", title: "Solo algunos", topic: "Selectores", difficulty: "Fácil", lang: "css",
    description: "Los productos con la clase oferta van en negrita y de color crimson. Los agotados, con la clase agotado, se ven a la mitad de opacidad y con el texto tachado. Los demás no cambian.",
    html: "<ul>\n  <li>Pan</li>\n  <li class=\"oferta\">Café</li>\n  <li class=\"agotado\">Torta</li>\n  <li class=\"oferta\">Té</li>\n</ul>",
    hints: ["Una clase se elige con un punto delante: .oferta", "La negrita es font-weight: bold, y la opacidad va de 0 a 1.", "El texto tachado es text-decoration: line-through."],
    explanation: "Las clases permiten elegir sin depender de la etiqueta ni de la posición. Un elemento puede tener varias: class=\"oferta agotado\" recibiría las dos reglas.",
    solution: `.oferta {
  font-weight: bold;
  color: crimson;
}
.agotado {
  opacity: 0.5;
  text-decoration: line-through;
}`,
    tests: [
      { text: "Las ofertas van en negrita y crimson", run: "return [style(\"li:nth-child(2)\", \"font-weight\"), style(\"li:nth-child(4)\", \"color\")];", expected: ["700", "rgb(220, 20, 60)"] },
      { text: "Lo agotado se ve a la mitad y tachado", run: "return [style(\".agotado\", \"opacity\"), style(\".agotado\", \"text-decoration-line\")];", expected: ["0.5", "line-through"] },
      { text: "El pan no cambia", run: "return [style(\"li:nth-child(1)\", \"font-weight\"), style(\"li:nth-child(1)\", \"opacity\")];", expected: ["400", "1"] }
    ]
  },
  {
    id: "css-dentro", title: "Según dónde está", topic: "Selectores", difficulty: "Media", lang: "css",
    description: "Los enlaces del menú (dentro de nav) no van subrayados y son de color teal. El enlace con la clase activo, además, va en negrita. Los enlaces del texto no cambian. No agregues clases: el HTML queda como está.",
    html: "<nav>\n  <a href=\"#\" class=\"activo\">Inicio</a>\n  <a href=\"#\">Libros</a>\n</nav>\n<p>Lee <a href=\"#\">las reglas</a> de préstamo.</p>",
    hints: ["nav a elige los enlaces que están dentro de nav.", "El subrayado se quita con text-decoration: none.", "Para el activo alcanza con otra regla: nav .activo o a.activo."],
    explanation: "Con un selector por lugar no hace falta una clase en cada enlace. Dentro de un párrafo conviene dejar el subrayado: ahí el color solo no basta para reconocer un enlace.",
    solution: `nav a {
  text-decoration: none;
  color: teal;
}
nav .activo {
  font-weight: bold;
}`,
    tests: [
      { text: "Los del menú son teal y sin subrayar", run: "return [style(\"nav a:last-child\", \"color\"), style(\"nav a:last-child\", \"text-decoration-line\")];", expected: ["rgb(0, 128, 128)", "none"] },
      { text: "El activo va en negrita", run: "return [style(\"nav .activo\", \"font-weight\"), style(\"nav a:last-child\", \"font-weight\")];", expected: ["700", "400"] },
      { text: "El del texto sigue subrayado", run: "return style(\"p a\", \"text-decoration-line\");", expected: "underline" }
    ]
  },
  {
    id: "css-tarjeta", title: "Una tarjeta", topic: "Caja", difficulty: "Fácil", lang: "css",
    description: "Dale forma a la tarjeta: 20 píxeles de relleno por los cuatro lados, un borde sólido de 1 píxel color silver, esquinas redondeadas de 12 píxeles y 16 píxeles de margen debajo.",
    html: "<div class=\"tarjeta\">\n  <h2>Café</h2>\n  <p>Recién molido.</p>\n</div>\n<div class=\"tarjeta\">\n  <h2>Té</h2>\n  <p>Con limón.</p>\n</div>",
    hints: ["El aire por dentro es padding y el de fuera, margin.", "border se escribe en una línea: grosor, tipo y color.", "border-radius redondea y margin-bottom separa solo por debajo."],
    explanation: "El relleno lleva el fondo de la tarjeta; el margen es transparente y solo separa. Por eso el texto se despega del borde con padding y las tarjetas entre sí con margin.",
    solution: `.tarjeta {
  padding: 20px;
  border: 1px solid silver;
  border-radius: 12px;
  margin-bottom: 16px;
}`,
    tests: [
      { text: "Tiene 20 píxeles de relleno en cada lado", run: "return [\"top\", \"right\", \"bottom\", \"left\"].map(l => style(\".tarjeta\", \"padding-\" + l));", expected: ["20px", "20px", "20px", "20px"] },
      { text: "El borde es de 1 píxel, sólido y silver", run: "return [style(\".tarjeta\", \"border-top-width\"), style(\".tarjeta\", \"border-top-style\"), style(\".tarjeta\", \"border-top-color\")];", expected: ["1px", "solid", "rgb(192, 192, 192)"] },
      { text: "Las esquinas son redondeadas", run: "return style(\".tarjeta\", \"border-top-left-radius\");", expected: "12px" },
      { text: "Hay 16 píxeles entre las dos tarjetas", run: "return box(\".tarjeta:last-child\").top - box(\".tarjeta\").bottom;", expected: 16 }
    ]
  },
  {
    id: "css-ancho-total", title: "Que mida lo que dices", topic: "Caja", difficulty: "Media", lang: "css",
    description: "Las dos columnas tienen que medir exactamente la mitad, una al lado de la otra. Ahora la segunda se cae a la línea de abajo, porque el relleno y el borde se suman al ancho. Arréglalo sin quitar el relleno ni el borde y sin cambiar el 50 %.",
    html: "<div class=\"fila\"><div class=\"col\">Uno</div><div class=\"col\">Dos</div></div>",
    starter: `.col {
  float: left;
  width: 50%;
  padding: 16px;
  border: 2px solid teal;
}
`,
    hints: ["Con el valor inicial, width es solo el contenido: 50 % más 32 de relleno más 4 de borde.", "La propiedad que cambia cómo se mide es box-sizing.", "box-sizing: border-box hace que el ancho incluya el relleno y el borde."],
    explanation: "Por defecto, width mide solo el contenido, y el relleno y el borde se suman por fuera: 100 % más relleno se sale de la pantalla. border-box los cuenta por dentro. Casi todos los proyectos lo aplican a todo, con * { … }.",
    solution: `.col {
  box-sizing: border-box;
  float: left;
  width: 50%;
  padding: 16px;
  border: 2px solid teal;
}`,
    tests: [
      { text: "Están una al lado de la otra", run: "return box(\".col\").top === box(\".col:last-child\").top;", expected: true },
      { text: "Cada una mide la mitad", run: "await viewport(424);\nreturn [box(\".col\").width, box(\".col:last-child\").width];", expected: [200, 200] },
      { text: "Conservan el relleno y el borde", run: "return [style(\".col\", \"padding-left\"), style(\".col\", \"border-left-width\")];", expected: ["16px", "2px"] }
    ]
  },
  {
    id: "css-centrar-columna", title: "Una columna cómoda", topic: "Caja", difficulty: "Media", lang: "css", wide: true,
    description: "El artículo ocupa todo el ancho y en una pantalla grande cuesta leerlo. Haz que mida como máximo 600 píxeles y quede centrado. En un celular tiene que seguir ocupando todo el ancho.",
    html: "<article>\n  <h1>Aprender despacio</h1>\n  <p>Un rato cada día vale más que un domingo entero cada dos meses, porque la memoria necesita volver sobre las cosas.</p>\n</article>",
    hints: ["Un límite que deja reducir el ancho: max-width.", "Para centrar un bloque con ancho limitado, el margen de los lados va en auto.", "margin: 0 auto significa 0 arriba y abajo, y automático a los lados."],
    explanation: "Con auto en los dos lados, el espacio que sobra se reparte por igual. Con width: 600px también quedaría centrado, pero se saldría de la pantalla en un celular.",
    solution: `article {
  max-width: 600px;
  margin: 0 auto;
}`,
    tests: [
      { text: "En una pantalla ancha mide 600", run: "await viewport(1000);\nreturn box(\"article\").width;", expected: 600 },
      { text: "Y está centrado", run: "await viewport(1000);\nconst b = box(\"article\");\nreturn b.left === 1000 - b.right;", expected: true },
      { text: "En un celular ocupa el ancho disponible", run: "await viewport(360);\nreturn box(\"article\").width;", expected: 336 }
    ]
  },
  {
    id: "css-lectura", title: "Texto que se lee bien", topic: "Texto", difficulty: "Fácil", lang: "css",
    description: "Mejora la lectura del párrafo: letra de 1.125rem, interlineado de 1.6 y líneas de 60 caracteres como máximo. El título mide 2rem y su interlineado es 1.2.",
    html: "<h1>El camino más largo a casa</h1>\n<p>Aquella tarde decidió no tomar el autobús. Quería ver las calles despacio, una por una, como si fueran de otra ciudad.</p>",
    hints: ["font-size acepta rem: 1rem es el tamaño que eligió la persona, normalmente 16 píxeles.", "line-height va sin unidad: se multiplica por el tamaño de la letra.", "La unidad ch mide el ancho de un carácter. Se usa en max-width."],
    explanation: "Los títulos necesitan menos interlineado porque su letra es grande y tienen pocas líneas. Con rem, si alguien aumenta la letra en su teléfono, tu página lo respeta.",
    solution: `h1 {
  font-size: 2rem;
  line-height: 1.2;
}
p {
  font-size: 1.125rem;
  line-height: 1.6;
  max-width: 60ch;
}`,
    tests: [
      { text: "El párrafo mide 1.125rem con interlineado 1.6", run: "return [style(\"p\", \"font-size\"), style(\"p\", \"line-height\")];", expected: ["18px", "28.8px"] },
      { text: "Las líneas tienen un límite de 60 caracteres", run: "return declared(\"p\", \"max-width\");", expected: "60ch" },
      { text: "El título mide 2rem con interlineado 1.2", run: "return [style(\"h1\", \"font-size\"), style(\"h1\", \"line-height\")];", expected: ["32px", "38.4px"] },
      { text: "Los tamaños respetan la letra que elige la persona", run: "document.documentElement.style.fontSize = \"20px\";\nconst r = [style(\"p\", \"font-size\"), style(\"h1\", \"font-size\")];\ndocument.documentElement.style.fontSize = \"\";\nreturn r;", expected: ["22.5px", "40px"] }
    ]
  },
  {
    id: "css-variables", title: "Un color, un lugar", topic: "Texto", difficulty: "Media", lang: "css",
    description: "El mismo color está escrito tres veces. Crea la variable --marca en :root con el valor #0a706b y úsala en los tres lugares, de forma que al cambiarla cambie todo.",
    html: "<h1>Biblioteca</h1>\n<p class=\"aviso\">Hoy cerramos a las 15.</p>\n<button>Reservar</button>",
    starter: `h1 { color: #0a706b; }
.aviso { border-left: 4px solid #0a706b; padding-left: 12px; }
button { background: #0a706b; color: white; border: 0; padding: 12px 20px; }
`,
    hints: ["Una variable se crea dentro de una regla, con dos guiones: --marca: #0a706b;", ":root es la página entera, así que todos pueden usarla.", "Se lee con var(--marca), también en medio de un valor: 4px solid var(--marca)."],
    explanation: "El color está escrito una sola vez, y donde se usa solo está su nombre. Cambiarlo cambia todo a la vez, incluso con la página abierta. Por eso un modo oscuro suele ser volver a definir cuatro o cinco variables.",
    solution: `:root { --marca: #0a706b; }
h1 { color: var(--marca); }
.aviso { border-left: 4px solid var(--marca); padding-left: 12px; }
button { background: var(--marca); color: white; border: 0; padding: 12px 20px; }`,
    tests: [
      { text: "La variable está en :root", run: "return declared(\":root\", \"--marca\").trim();", expected: "#0a706b" },
      { text: "Se ve igual que antes", run: "return [style(\"h1\", \"color\"), style(\"button\", \"background-color\")];", expected: ["rgb(10, 112, 107)", "rgb(10, 112, 107)"] },
      { text: "Al cambiar la variable, cambian los tres", run: "document.documentElement.style.setProperty(\"--marca\", \"rgb(1, 2, 3)\");\nconst r = [style(\"h1\", \"color\"), style(\".aviso\", \"border-left-color\"), style(\"button\", \"background-color\")];\ndocument.documentElement.style.removeProperty(\"--marca\");\nreturn r;", expected: ["rgb(1, 2, 3)", "rgb(1, 2, 3)", "rgb(1, 2, 3)"] }
    ]
  },
  {
    id: "css-menu", title: "Menú en fila", topic: "Flexbox", difficulty: "Fácil", lang: "css",
    description: "Pon el menú en una fila: sin viñetas, sin relleno y con 20 píxeles entre cada enlace. No pongas márgenes a los elementos.",
    html: "<nav>\n  <ul>\n    <li><a href=\"#\">Inicio</a></li>\n    <li><a href=\"#\">Panes</a></li>\n    <li><a href=\"#\">Tortas</a></li>\n  </ul>\n</nav>",
    hints: ["Flex se le pone al contenedor directo de los li: ul.", "La separación entre elementos es gap.", "Las viñetas se quitan con list-style: none, y ul trae un relleno a la izquierda: padding: 0."],
    explanation: "gap solo deja espacio entre los elementos. Con márgenes quedaría un hueco de más en el último, y habría que quitárselo con otra regla.",
    solution: `ul {
  display: flex;
  gap: 20px;
  list-style: none;
  padding: 0;
}`,
    tests: [
      { text: "Los tres están en la misma fila", run: "return box(\"li\").top === box(\"li:last-child\").top;", expected: true },
      { text: "Hay 20 píxeles entre ellos", run: "return box(\"li:nth-child(2)\").left - box(\"li\").right;", expected: 20 },
      { text: "Sin viñetas ni relleno", run: "return [style(\"ul\", \"list-style-type\"), style(\"ul\", \"padding-left\")];", expected: ["none", "0px"] },
      { text: "Los elementos no tienen margen", run: "return [style(\"li\", \"margin-left\"), style(\"li\", \"margin-right\")];", expected: ["0px", "0px"] }
    ]
  },
  {
    id: "css-centrar", title: "Centrar, por fin", topic: "Flexbox", difficulty: "Fácil", lang: "css",
    description: "La caja mide 200 píxeles de alto. Centra el mensaje en ella, de izquierda a derecha y de arriba abajo.",
    html: "<div class=\"vacio\">\n  <p>No hay resultados</p>\n</div>",
    hints: ["height: 200px y display: flex van en .vacio.", "En una fila, justify-content centra de izquierda a derecha.", "align-items centra en el otro sentido. Los dos con el valor center."],
    explanation: "Un bloque no sabe centrarse en vertical dentro de otro: el que reparte el espacio es el de fuera. Por eso las propiedades van en el contenedor. Con display: grid alcanza con una línea: place-items: center.",
    solution: `.vacio {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}`,
    tests: [
      { text: "La caja mide 200 de alto", run: "return box(\".vacio\").height;", expected: 200 },
      { text: "Centrado de izquierda a derecha", run: "const c = box(\".vacio\"), p = box(\"p\");\nreturn p.width < c.width - 20 && Math.abs((p.left - c.left) - (c.right - p.right)) <= 1;", expected: true },
      { text: "Centrado de arriba abajo", run: "const c = box(\".vacio\"), p = box(\"p\");\nreturn Math.abs((p.top - c.top) - (c.bottom - p.bottom)) <= 1;", expected: true }
    ]
  },
  {
    id: "css-buscador", title: "El campo que se estira", topic: "Flexbox", difficulty: "Media", lang: "css", wide: true,
    description: "En la cabecera, el logo y el botón miden lo que necesitan y el buscador ocupa todo el espacio que queda entre ellos. Los tres están alineados al centro de arriba abajo y separados por 12 píxeles.",
    html: "<header>\n  <strong>Libros</strong>\n  <input aria-label=\"Buscar\">\n  <button>Entrar</button>\n</header>",
    hints: ["header es el contenedor: display: flex, gap y align-items.", "flex: 1 en un hijo le da el espacio que sobra.", "Un input trae un ancho mínimo propio: con min-width: 0 puede reducirse en un celular."],
    explanation: "flex: 1 reparte el espacio libre entre quienes lo piden. Como solo lo pide el campo, se lo queda todo, sin que tengas que calcular ningún ancho.",
    solution: `header {
  display: flex;
  align-items: center;
  gap: 12px;
}
input {
  flex: 1;
  min-width: 0;
}`,
    tests: [
      { text: "Los tres están separados por 12 píxeles", run: "return [box(\"input\").left - box(\"strong\").right, box(\"button\").left - box(\"input\").right];", expected: [12, 12] },
      { text: "El botón llega hasta el final", run: "await viewport(600);\nreturn box(\"button\").right === box(\"header\").right;", expected: true },
      { text: "Al ensanchar la pantalla, crece el campo", run: "await viewport(400);\nconst antes = box(\"input\").width;\nawait viewport(700);\nreturn box(\"input\").width - antes;", expected: 300 },
      { text: "Alineados al centro", run: "const medio = s => box(s).top + box(s).height / 2;\nreturn Math.abs(medio(\"strong\") - medio(\"button\")) <= 1 && style(\"header\", \"align-items\") === \"center\";", expected: true }
    ]
  },
  {
    id: "css-dos-columnas", title: "Dos columnas iguales", topic: "Grid", difficulty: "Fácil", lang: "css",
    description: "Coloca las cuatro tarjetas en dos columnas iguales, con 16 píxeles de separación. Usa grid.",
    html: "<div class=\"panel\">\n  <p>Ventas</p>\n  <p>Visitas</p>\n  <p>Pedidos</p>\n  <p>Mensajes</p>\n</div>",
    starter: `.panel {

}
p {
  margin: 0;
  padding: 20px;
  background: #dcefe2;
}
`,
    hints: ["display: grid va en .panel.", "Las columnas se definen con grid-template-columns.", "1fr 1fr son dos partes iguales. También sirve repeat(2, 1fr)."],
    explanation: "Solo defines las columnas: las filas aparecen a medida que hacen falta. Si agregas una quinta tarjeta, empieza una fila nueva sin tocar el CSS.",
    solution: `.panel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
p {
  margin: 0;
  padding: 20px;
  background: #dcefe2;
}`,
    tests: [
      { text: "Usa grid", run: "return style(\".panel\", \"display\");", expected: "grid" },
      { text: "Hay dos por fila", run: "const t = [...document.querySelectorAll(\"p\")].map(p => Math.round(p.getBoundingClientRect().top));\nreturn t[0] === t[1] && t[2] === t[3] && t[2] > t[0];", expected: true },
      { text: "Las dos columnas miden lo mismo", run: "await viewport(424);\nreturn [box(\"p\").width, box(\"p:nth-child(2)\").width];", expected: [192, 192] },
      { text: "Hay 16 píxeles entre filas y entre columnas", run: "return [box(\"p:nth-child(2)\").left - box(\"p\").right, box(\"p:nth-child(3)\").top - box(\"p\").bottom];", expected: [16, 16] }
    ]
  },
  {
    id: "css-galeria", title: "Galería que se acomoda", topic: "Grid", difficulty: "Difícil", lang: "css", wide: true,
    description: "Haz una galería con tantas columnas como quepan, de 150 píxeles o más cada una, que se repartan todo el ancho, con 10 píxeles de separación. Sin media queries.",
    html: "<div class=\"galeria\">\n  <p>1</p><p>2</p><p>3</p><p>4</p><p>5</p><p>6</p>\n</div>",
    starter: `.galeria {

}
p {
  margin: 0;
  padding: 30px;
  background: #fbf3bd;
}
`,
    hints: ["repeat puede decidir solo cuántas columnas entran: repeat(auto-fill, …).", "minmax(150px, 1fr) significa: 150 como mínimo y, si sobra espacio, a repartir.", "Todo junto: grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));"],
    explanation: "El navegador calcula cuántas columnas de 150 caben y reparte lo que sobra. Una sola línea reemplaza cuatro o cinco media queries, y funciona también en anchos que no imaginaste.",
    solution: `.galeria {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
}
p {
  margin: 0;
  padding: 30px;
  background: #fbf3bd;
}`,
    tests: [
      { text: "En un celular entran dos", run: "await viewport(360);\nconst t = box(\"p\").top;\nreturn [...document.querySelectorAll(\"p\")].filter(p => Math.round(p.getBoundingClientRect().top) === t).length;", expected: 2 },
      { text: "En una pantalla de 700, cuatro", run: "await viewport(700);\nconst t = box(\"p\").top;\nreturn [...document.querySelectorAll(\"p\")].filter(p => Math.round(p.getBoundingClientRect().top) === t).length;", expected: 4 },
      { text: "Se reparten todo el ancho", run: "await viewport(700);\nreturn Math.abs(box(\"p:nth-child(4)\").right - box(\".galeria\").right) <= 1;", expected: true },
      { text: "Hay 10 píxeles de separación", run: "return box(\"p:nth-child(2)\").left - box(\"p\").right;", expected: 10 }
    ]
  },
  {
    id: "css-lateral", title: "Barra lateral", topic: "Grid", difficulty: "Media", lang: "css", wide: true,
    description: "Arma la página con grid: la cabecera ocupa todo el ancho; debajo, un menú de 160 píxeles a la izquierda y el contenido en el resto. Deja 12 píxeles entre las partes.",
    html: "<div class=\"pagina\">\n  <header>Mi sitio</header>\n  <nav>Menú</nav>\n  <main>Contenido</main>\n</div>",
    starter: `.pagina {

}
header { background: #f7df1e; }
nav { background: #dcefe2; }
main { background: #eaf0ef; }
`,
    hints: ["Dos columnas de distinto tipo: una fija y otra con lo que queda, 160px 1fr.", "Para que un elemento ocupe varias columnas se usa grid-column en ese elemento.", "grid-column: 1 / -1 va desde la primera línea hasta la última."],
    explanation: "Las líneas de la cuadrícula se numeran, y -1 es la última. Así, si mañana agregas otra columna, la cabecera sigue ocupando todo.",
    solution: `.pagina {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 12px;
}
header { background: #f7df1e; grid-column: 1 / -1; }
nav { background: #dcefe2; }
main { background: #eaf0ef; }`,
    tests: [
      { text: "La cabecera ocupa todo el ancho", run: "return box(\"header\").width === box(\".pagina\").width && box(\"nav\").top > box(\"header\").top;", expected: true },
      { text: "El menú mide 160", run: "return box(\"nav\").width;", expected: 160 },
      { text: "El contenido está al lado y ocupa el resto", run: "return [box(\"main\").top === box(\"nav\").top, box(\"main\").left - box(\"nav\").right, box(\"main\").right === box(\".pagina\").right];", expected: [true, 12, true] },
      { text: "Hay 12 píxeles debajo de la cabecera", run: "return box(\"nav\").top - box(\"header\").bottom;", expected: 12 }
    ]
  },
  {
    id: "css-media", title: "Según el espacio", topic: "Adaptable", difficulty: "Media", lang: "css", wide: true,
    description: "En un celular, los tres planes van uno debajo del otro. A partir de 600 píxeles de ancho, en tres columnas iguales. Siempre con 12 píxeles de separación.",
    html: "<div class=\"planes\">\n  <p>Gratis</p>\n  <p>Mensual</p>\n  <p>Anual</p>\n</div>",
    starter: `.planes {
  display: grid;
  gap: 12px;
}
p {
  margin: 0;
  padding: 24px;
  background: #dcefe2;
}
`,
    hints: ["Lo que ya está sirve para el celular: grid sin columnas apila los elementos.", "La condición es @media (min-width: 600px) { … }, y dentro va una regla completa.", "Dentro: .planes { grid-template-columns: repeat(3, 1fr); }"],
    explanation: "Empezar por el celular deja la media query con una sola línea: solo agrega columnas cuando hay espacio. Al revés habría que deshacer el diseño grande para el pequeño.",
    solution: `.planes {
  display: grid;
  gap: 12px;
}
p {
  margin: 0;
  padding: 24px;
  background: #dcefe2;
}

@media (min-width: 600px) {
  .planes {
    grid-template-columns: repeat(3, 1fr);
  }
}`,
    tests: [
      { text: "En un celular van apilados", run: "await viewport(360);\nreturn box(\"p:last-child\").top > box(\"p:nth-child(2)\").top && box(\"p:nth-child(2)\").top > box(\"p\").top;", expected: true },
      { text: "Con 599 todavía van apilados", run: "await viewport(599);\nreturn box(\"p:last-child\").top > box(\"p\").top;", expected: true },
      { text: "Con 600, en tres columnas", run: "await viewport(600);\nreturn box(\"p:last-child\").top === box(\"p\").top;", expected: true },
      { text: "Las tres miden lo mismo", run: "await viewport(900);\nreturn Math.abs(box(\"p\").width - box(\"p:last-child\").width) <= 1;", expected: true }
    ]
  },
  {
    id: "css-imagen", title: "Imagen que no se sale", topic: "Adaptable", difficulty: "Fácil", lang: "css", wide: true,
    description: "La imagen mide 800 por 500 y se sale de la pantalla del celular. Haz que nunca sea más ancha que su contenedor y que no se deforme.",
    html: "<h1>El paseo</h1>\n<img src=\"foto.svg\" alt=\"Montañas verdes\" width=\"800\" height=\"500\">",
    hints: ["Un límite relativo a su contenedor: max-width: 100%.", "Si el ancho se reduce y la altura queda en 500, la imagen se estira.", "height: auto calcula la altura que corresponde a ese ancho."],
    explanation: "El width y height del HTML siguen siendo útiles: dicen la proporción, y el navegador reserva el espacio justo antes de que la imagen cargue.",
    solution: `img {
  max-width: 100%;
  height: auto;
}`,
    tests: [
      { text: "En un celular cabe en la pantalla", run: "await viewport(360);\nreturn box(\"img\").width;", expected: 336 },
      { text: "Y conserva la proporción", run: "await viewport(360);\nreturn box(\"img\").height;", expected: 210 },
      { text: "En una pantalla grande mide 800", run: "await viewport(1000);\nreturn [box(\"img\").width, box(\"img\").height];", expected: [800, 500] }
    ]
  },
  {
    id: "css-desborde", title: "Encuentra el desborde", topic: "Adaptable", difficulty: "Difícil", lang: "css", wide: true,
    description: "En un celular esta página se mueve de lado a lado. Hay dos culpables: la caja con ancho fijo y la fila de etiquetas que no baja de línea. Corrige los dos. En una pantalla grande, la caja tiene que seguir midiendo 480. No uses overflow.",
    html: "<div class=\"aviso\">Hoy cerramos a las 15.</div>\n<div class=\"etiquetas\">\n  <span>JavaScript</span><span>TypeScript</span><span>React</span><span>HTML</span><span>CSS</span>\n</div>",
    starter: `.aviso {
  box-sizing: border-box;
  width: 480px;
  padding: 16px;
  background: #fbf3bd;
}
.etiquetas {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
span {
  padding: 8px 14px;
  background: #dcefe2;
}
`,
    hints: ["Un ancho fijo no se reduce. ¿Qué propiedad pone un límite en lugar de una medida?", "Flex no deja saltar de línea si no se lo pides: flex-wrap.", "Cambia width por max-width en .aviso y agrega flex-wrap: wrap en .etiquetas."],
    explanation: "overflow: hidden habría escondido el problema y también parte del contenido. Encontrar al elemento que se sale y ponerle un límite lo arregla de verdad.",
    solution: `.aviso {
  box-sizing: border-box;
  max-width: 480px;
  padding: 16px;
  background: #fbf3bd;
}
.etiquetas {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
span {
  padding: 8px 14px;
  background: #dcefe2;
}`,
    tests: [
      { text: "La caja cabe en un celular", run: "await viewport(340);\nreturn box(\".aviso\").right <= 340;", expected: true },
      { text: "Las etiquetas también, y bajan de línea", run: "await viewport(340);\nreturn [...document.querySelectorAll(\"span\")].every(s => s.getBoundingClientRect().right <= 340) && box(\"span:last-child\").top > box(\"span\").top;", expected: true },
      { text: "En una pantalla grande la caja mide 480", run: "await viewport(900);\nreturn box(\".aviso\").width;", expected: 480 },
      { text: "Sin esconder nada con overflow", run: "return [declared(\".aviso\", \"overflow\"), declared(\".etiquetas\", \"overflow\"), declared(\"body\", \"overflow\")].every(v => v === null);", expected: true }
    ]
  },
  {
    id: "css-boton-vivo", title: "Un botón que responde", topic: "Estados", difficulty: "Media", lang: "css",
    description: "Al presionar el botón, tiene que reducirse a 0.95 con un cambio suave de 150 milisegundos. Cuando está deshabilitado, se ve con una opacidad de 0.4.",
    html: "<button>Guardar</button>\n<button disabled>Guardando…</button>",
    starter: `button {
  padding: 14px 24px;
  border: 0;
  background: #f7df1e;
}
`,
    hints: [":active es mientras se presiona y :disabled, cuando no se puede usar.", "El tamaño se cambia con transform: scale(0.95).", "transition va en la regla de button, no en :active, para que también sea suave al soltar."],
    explanation: "transform no mueve lo que hay alrededor, así que el resto de la página no salta. Con width o padding, cada toque recolocaría todo.",
    solution: `button {
  padding: 14px 24px;
  border: 0;
  background: #f7df1e;
  transition: transform 150ms;
}
button:active {
  transform: scale(0.95);
}
button:disabled {
  opacity: 0.4;
}`,
    tests: [
      { text: "Se reduce al presionar", run: "const v = declared(\"button:active\", \"transform\") || declared(\":active\", \"transform\") || declared(\"button:active\", \"scale\");\nreturn /0?\\.95\\b/.test(v || \"\");", expected: true },
      { text: "El cambio dura 150 milisegundos, también al soltar", run: "return style(\"button\", \"transition-duration\").split(\",\")[0];", expected: "0.15s" },
      { text: "Deshabilitado se ve más claro", run: "return [style(\"button\", \"opacity\"), style(\"button:disabled\", \"opacity\")];", expected: ["1", "0.4"] }
    ]
  },
  {
    id: "css-foco", title: "Que se vea el foco", topic: "Estados", difficulty: "Media", lang: "css",
    description: "Alguien quitó el contorno del foco y quien usa el teclado no sabe dónde está. Quita esa línea y, para enlaces y botones, muestra con :focus-visible un contorno sólido de 3 píxeles color navy, separado 2 píxeles.",
    html: "<a href=\"#\">Inicio</a>\n<button>Entrar</button>",
    starter: `a, button {
  outline: none;
  padding: 10px;
}
`,
    hints: ["Borra outline: none, o el contorno no aparecerá donde te olvides.", "Una regla sirve para los dos: a:focus-visible, button:focus-visible. O solo :focus-visible, para todo.", "outline se escribe como border: 3px solid navy. La separación es outline-offset."],
    explanation: "outline no ocupa espacio, así que la página no se mueve al aparecer. :focus-visible lo muestra con el teclado y no al tocar con el dedo: ya no hay motivo para quitarlo.",
    solution: `a, button {
  padding: 10px;
}
:focus-visible {
  outline: 3px solid navy;
  outline-offset: 2px;
}`,
    tests: [
      { text: "Ya no se quita el contorno", run: "return [\"a\", \"button\"].map(s => declared(s, \"outline-style\")).includes(\"none\");", expected: false },
      { text: "El foco muestra 3 píxeles color navy", run: "const s = [\":focus-visible\", \"a:focus-visible\", \"*:focus-visible\"].find(x => declared(x, \"outline-width\"));\nreturn s ? [declared(s, \"outline-width\"), declared(s, \"outline-style\"), declared(s, \"outline-color\")] : null;", expected: ["3px", "solid", "navy"] },
      { text: "Separado 2 píxeles", run: "const s = [\":focus-visible\", \"a:focus-visible\", \"*:focus-visible\"].find(x => declared(x, \"outline-offset\"));\nreturn s ? declared(s, \"outline-offset\") : null;", expected: "2px" },
      { text: "También en los botones", run: "return !!(declared(\":focus-visible\", \"outline-width\") || declared(\"*:focus-visible\", \"outline-width\") || declared(\"button:focus-visible\", \"outline-width\"));", expected: true }
    ]
  },
  {
    id: "html-tabla-semantica", title: "Tabla de precios semántica", topic: "Etiquetas con significado", difficulty: "Fácil", lang: "html",
    conceptos: ["html-secciones", "html-anidar"],
    description: "Crea una tabla HTML accesible con `<table>`, un título `<caption>Planes</caption>`, un encabezado `<thead>` con dos columnas `<th scope=\"col\">Plan</th>` y `<th scope=\"col\">Precio</th>`, y un `<tbody>` con al menos 2 filas (`<tr>`) de dos celdas (`<td>`) cada una.",
    hints: [
      "Coloca <caption>Planes</caption> como primer hijo dentro de <table>.",
      "Agrupa la fila de títulos en <thead> usando <th scope=\"col\">.",
      "Coloca las filas de datos dentro de <tbody> usando <tr> y <td>."
    ],
    explanation: "Separar <caption>, <thead> con scope=\"col\" y <tbody> permite que lectores de pantalla anuncien cada celda junto a su columna correspondiente.",
    solution: `<table>
  <caption>Planes</caption>
  <thead>
    <tr>
      <th scope="col">Plan</th>
      <th scope="col">Precio</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Básico</td>
      <td>$9</td>
    </tr>
    <tr>
      <td>Pro</td>
      <td>$19</td>
    </tr>
  </tbody>
</table>`,
    tests: [
      { text: "Tiene tabla con caption «Planes» y thead con th[scope=col]", run: "return text(\"table caption\") === \"Planes\" && document.querySelectorAll(\"thead th[scope='col']\").length === 2;", expected: true },
      { text: "El tbody tiene al menos 2 filas de 2 celdas", run: "const rows = [...document.querySelectorAll(\"tbody tr\")]; return rows.length >= 2 && rows.every(r => r.querySelectorAll(\"td\").length === 2);", expected: true }
    ]
  },
  {
    id: "html-acordeon-nativo", title: "Preguntas frecuentes sin JS", topic: "Etiquetas con significado", difficulty: "Fácil", lang: "html",
    conceptos: ["html-secciones", "html-anidar"],
    description: "Crea una sección `<section>` con un `<h2>Preguntas frecuentes</h2>` y al menos dos elementos `<details>` nativos. Cada `<details>` debe incluir un `<summary>` con la pregunta y un `<p>` con la respuesta; deja el primero abierto por defecto con el atributo `open`.",
    hints: [
      "El elemento HTML nativo para bloques plegables es <details> con un <summary> adentro.",
      "Agrega el atributo booleano open solo en el primer <details open>.",
      "Coloca la respuesta en un párrafo <p> después del <summary>."
    ],
    explanation: "Las etiquetas nativas <details> y <summary> ofrecen un acordeón accesible, manejable con teclado y sin una sola línea de JavaScript.",
    solution: `<section>
  <h2>Preguntas frecuentes</h2>
  <details open>
    <summary>¿Funciona sin conexión?</summary>
    <p>Sí, todos los motores corren localmente.</p>
  </details>
  <details>
    <summary>¿Es gratis?</summary>
    <p>Sí, puedes practicar todos los días.</p>
  </details>
</section>`,
    tests: [
      { text: "Tiene h2 y al menos 2 bloques details con summary y p", run: "const items = [...document.querySelectorAll(\"section details\")]; return text(\"section h2\") === \"Preguntas frecuentes\" && items.length >= 2 && items.every(d => d.querySelector(\"summary\") && d.querySelector(\"p\"));", expected: true },
      { text: "Solo el primero empieza abierto", run: "const items = [...document.querySelectorAll(\"section details\")]; return items.length >= 2 && items[0].hasAttribute(\"open\") && !items[1].hasAttribute(\"open\");", expected: true }
    ]
  },
  {
    id: "css-variables-tema", title: "Variables CSS para un tema", topic: "Texto, colores y variables", difficulty: "Fácil", lang: "css",
    conceptos: ["css-variables", "css-clases"],
    html: "<article class=\"tarjeta\"><h2>Resumen</h2><button class=\"boton\">Guardar</button></article>",
    description: "Declara en `:root` las variables `--fondo: #f4f6fb` y `--acento: #2563eb`. Aplica `background-color: var(--fondo)` y `padding: 16px` a `.tarjeta`, y `background-color: var(--acento)` con `color: white` a `.boton`.",
    hints: [
      "Las variables CSS empiezan con doble guion dentro de :root { --fondo: #f4f6fb; --acento: #2563eb; }.",
      "Para usarlas escribe var(--fondo) y var(--acento).",
      "No olvides color: white en .boton para mantener buen contraste."
    ],
    explanation: "Centralizar colores en variables CSS sobre :root permite cambiar toda la paleta (por ejemplo para modo oscuro) editando un único bloque.",
    solution: `:root {
  --fondo: #f4f6fb;
  --acento: #2563eb;
}
.tarjeta {
  background-color: var(--fondo);
  padding: 16px;
}
.boton {
  background-color: var(--acento);
  color: white;
}`,
    tests: [
      { text: ":root define --fondo y --acento", run: "return declared(\":root\", \"--fondo\") === \"#f4f6fb\" && declared(\":root\", \"--acento\") === \"#2563eb\";", expected: true },
      { text: ".tarjeta y .boton aplican los colores calculados", run: "return style(\".tarjeta\", \"background-color\") === \"rgb(244, 246, 251)\" && style(\".boton\", \"background-color\") === \"rgb(37, 99, 235)\" && style(\".boton\", \"color\") === \"rgb(255, 255, 255)\";", expected: true }
    ]
  },
  {
    id: "css-grid-galeria", title: "Cuadrícula adaptable de 3 columnas", topic: "Grid", difficulty: "Fácil", lang: "css",
    conceptos: ["css-grid", "css-caja"],
    html: "<div class=\"galeria\"><div class=\"item\">1</div><div class=\"item\">2</div><div class=\"item\">3</div><div class=\"item\">4</div><div class=\"item\">5</div><div class=\"item\">6</div></div>",
    description: "Convierte `.galeria` en una cuadrícula CSS (`display: grid`) con 3 columnas iguales (`repeat(3, 1fr)`) y una separación (`gap`) de `16px`. Dale a cada `.item` un `padding` de `12px`.",
    hints: [
      "En .galeria escribe display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;.",
      "El padding de .item va en su propia regla: .item { padding: 12px; }.",
      "Con 3 columnas iguales, los 6 elementos se reparten en 2 filas de 3."
    ],
    explanation: "repeat(3, 1fr) reparte el ancho disponible en tres fracciones idénticas y gap separa filas y columnas sin añadir márgenes externos sobrantes.",
    solution: `.galeria {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.item {
  padding: 12px;
}`,
    tests: [
      { text: ".galeria usa display grid con 3 columnas y gap de 16px", run: "return style(\".galeria\", \"display\") === \"grid\" && style(\".galeria\", \"column-gap\") === \"16px\" && style(\".galeria\", \"grid-template-columns\").split(\" \").length === 3;", expected: true },
      { text: "Los primeros 3 elementos están en la misma fila y .item tiene padding 12px", run: "const bs = [...document.querySelectorAll(\".item\")].map(el => el.getBoundingClientRect()); return Math.abs(bs[0].top - bs[2].top) < 2 && bs[3].top > bs[0].bottom && style(\".item\", \"padding-top\") === \"12px\";", expected: true }
    ]
  }
].map(e => ({ starter: e.lang === "html" ? "<!-- Tu HTML aquí -->\n" : "/* Tu CSS aquí */\n", example: "", ...e, fn: "" })));
