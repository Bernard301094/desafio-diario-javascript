"use strict";
/* Ejercicios alternativos: practican lo mismo que uno de la ruta con otro enunciado, otro
   contexto y otros tests. «Hoy» los usa para repasar sin repetir (elegir.js) y el repaso, en
   su segunda vuelta (repaso.js). No cuentan en la ruta ni aparecen en Practicar.
   alterno(original, id, título, campos): el tema, la dificultad, el lenguaje y los conceptos
   son los del original, salvo que campos diga otra cosa (los conceptos, en conceptos: solo
   sale en «Hoy» cuando ya se vieron todos). Los demás campos son los del archivo
   de su lenguaje (exercises-html.js, exercises-sql.js…).
   El primero de cada original entra en VARIANTES; si hay más, van aquí: */

const MAS_VARIANTES = [];
{
  const EMPTY_CODE = { html: "<!-- Tu HTML aquí -->\n", css: "/* Tu CSS aquí */\n", dom: "// Tu código aquí\n", sql: "-- Tu consulta aquí\n", git: "" };
  const NO_ANY = { type: "forbid", pattern: "\\bany\\b", message: "No uses any: busca el tipo correcto." };
  const alterno = (original, id, title, fields) => {
    const { topic, difficulty, lang } = EXERCISES.find(e => e.id === original);
    const v = { topic, difficulty, ...(lang && { lang }), fn: "", example: "", starter: EMPTY_CODE[lang], ...fields, id: original, variante: id, title };
    if (lang === "ts" || lang === "tsx") v.rules = [NO_ANY, ...(v.rules || [])];
    if (VARIANTES[original]) MAS_VARIANTES.push(v);
    else VARIANTES[original] = v;
  };

  // ===== HTML =====
  alterno("html-presentacion", "html-aviso-biblioteca", "Un aviso en la puerta", {
    description: "Escribe el aviso de una biblioteca: un título principal que diga \"Hoy cerramos antes\", un párrafo \"Abrimos hasta las 15.\" con 15 marcado como importante, y otro párrafo con el texto que quieras.",
    hints: ["El título principal va en un h1 y cada párrafo en su propio p.", "Para marcar algo como importante, rodéalo con una etiqueta dentro del párrafo.", "Esa etiqueta es strong: se abre justo antes del 15 y se cierra justo después."],
    explanation: "strong se puede poner dentro de una frase y afecta solo a lo que rodea. Quien no ve la pantalla también se entera: el lector puede cambiar el tono en esa parte. Con solo agrandar la letra no pasaría.",
    solution: `<h1>Hoy cerramos antes</h1>
<p>Abrimos hasta las <strong>15</strong>.</p>
<p>Mañana volvemos al horario normal.</p>`,
    tests: [
      { text: "El título principal", run: "return texts(\"h1\");", expected: ["Hoy cerramos antes"] },
      { text: "El primer párrafo", run: "return text(\"p\");", expected: "Abrimos hasta las 15." },
      { text: "Solo el 15 es importante", run: "return texts(\"p strong\");", expected: ["15"] },
      { text: "Hay dos párrafos con texto", run: "return texts(\"p\").filter(Boolean).length;", expected: 2 }
    ]
  });
  alterno("html-presentacion", "html-dos-noticias", "Dos noticias", {
    difficulty: "Media",
    description: "Escribe una página con el título principal \"Noticias\". Debajo, dos noticias: cada una con su subtítulo y, justo después, un párrafo. Los subtítulos son \"Llueve en el norte\" y \"Gana el equipo local\".",
    hints: ["La página tiene un solo h1. Lo que va dentro de esa parte lleva un título de menor nivel.", "Después de h1 viene h2, sin saltar niveles.", "El orden es: h1, h2, p, h2, p."],
    explanation: "Los niveles forman un índice: h1 es la página y cada h2, una parte. Quien usa un lector de pantalla salta de título en título, así que elegir el nivel por su tamaño y no por su lugar confunde.",
    solution: `<h1>Noticias</h1>
<h2>Llueve en el norte</h2>
<p>Va a seguir hasta el jueves.</p>
<h2>Gana el equipo local</h2>
<p>El partido terminó 2 a 1.</p>`,
    tests: [
      { text: "Un solo título principal", run: "return texts(\"h1\");", expected: ["Noticias"] },
      { text: "Los dos subtítulos", run: "return texts(\"h2\");", expected: ["Llueve en el norte", "Gana el equipo local"] },
      { text: "Cada subtítulo tiene su párrafo justo después", run: "return texts(\"h2 + p\").filter(Boolean).length;", expected: 2 }
    ]
  });
  alterno("html-lista", "html-mas-vendidos", "Los más vendidos", {
    description: "Una tienda muestra dos listas. Con el subtítulo \"Más vendidos\", una en la que importa el puesto: Café, Miel y Arroz. Con el subtítulo \"Llegaron hoy\", otra en la que el orden da igual: Té y Pan.",
    hints: ["Son dos tipos de lista. ¿En cuál cambia el significado si mueves un elemento?", "La que tiene puestos es ol y la otra, ul.", "Cada subtítulo va en un h2 y cada producto en un li."],
    explanation: "En «Más vendidos», ser el primero dice algo: por eso va en ol y el navegador pone los números. En la otra, los números sugerirían un orden que no existe.",
    solution: `<h2>Más vendidos</h2>
<ol>
  <li>Café</li>
  <li>Miel</li>
  <li>Arroz</li>
</ol>
<h2>Llegaron hoy</h2>
<ul>
  <li>Té</li>
  <li>Pan</li>
</ul>`,
    tests: [
      { text: "Los dos subtítulos", run: "return texts(\"h2\");", expected: ["Más vendidos", "Llegaron hoy"] },
      { text: "Los más vendidos, con su puesto", run: "return texts(\"ol > li\");", expected: ["Café", "Miel", "Arroz"] },
      { text: "Lo que llegó hoy, sin orden", run: "return texts(\"ul > li\");", expected: ["Té", "Pan"] }
    ]
  });
  alterno("html-anidar", "html-indice-curso", "El índice de un curso", {
    description: "Escribe el índice de un curso con listas numeradas. El primer nivel tiene dos partes: \"Empezar\" y \"Practicar\". Dentro de Empezar hay otra lista numerada con \"Instalar\" y \"Primer programa\". Practicar no tiene nada dentro.",
    example: "1. Empezar\n   1. Instalar\n   2. Primer programa\n2. Practicar",
    starter: "<!-- Tu HTML aquí -->\n",
    hints: ["Son dos ol, una dentro de la otra.", "La lista de dentro pertenece a Empezar: va dentro de su li, después de la palabra.", "El li de Empezar se cierra al final, después de cerrar la lista que contiene."],
    explanation: "Una ol solo puede tener li como hijos directos. La lista de dentro va en el li de Empezar porque es parte suya: si estuviera suelta, no se sabría de qué parte es, y la numeración seguiría mal.",
    solution: `<ol>
  <li>Empezar
    <ol>
      <li>Instalar</li>
      <li>Primer programa</li>
    </ol>
  </li>
  <li>Practicar</li>
</ol>`,
    tests: [
      { text: "El primer nivel tiene dos partes", run: "return [...document.querySelector(\"ol\").children].map(e => e.tagName + \" \" + e.firstChild.textContent.trim());", expected: ["LI Empezar", "LI Practicar"] },
      { text: "La lista de dentro está en Empezar", run: "return texts(\"ol > li:first-child > ol > li\");", expected: ["Instalar", "Primer programa"] },
      { text: "Practicar no tiene nada dentro", run: "return has(\"ol > li:nth-child(2) > ol\");", expected: false }
    ]
  });
  alterno("html-enlace", "html-llamar", "Llamar con un toque", {
    description: "Escribe los contactos de un taller con dos enlaces. \"Llámanos\" abre el teléfono con el número +51987654321. \"Cómo llegar\" lleva a la dirección https://ejemplo.com/mapa y se abre en otra pestaña.",
    hints: ["Los dos son enlaces a: cambia lo que va en href.", "Para el correo se usa mailto:. Para un teléfono, tel: seguido del número, sin espacios.", "Para abrir otra pestaña se agrega target=\"_blank\" al enlace."],
    explanation: "href no solo lleva a páginas: el principio de la dirección dice qué aplicación la abre. Con tel:, tocar el enlace en un celular deja el número listo para llamar. target=\"_blank\" conviene solo cuando la persona pierde algo si se va de la página.",
    solution: `<a href="tel:+51987654321">Llámanos</a>
<a href="https://ejemplo.com/mapa" target="_blank">Cómo llegar</a>`,
    tests: [
      { text: "Llámanos abre el teléfono", run: "return attr(\"Llámanos\", \"href\");", expected: "tel:+51987654321" },
      { text: "Cómo llegar lleva al mapa", run: "return attr(\"Cómo llegar\", \"href\");", expected: "https://ejemplo.com/mapa" },
      { text: "Y se abre en otra pestaña", run: "return attr(\"Cómo llegar\", \"target\");", expected: "_blank" },
      { text: "Llámanos no abre otra pestaña", run: "return attr(\"Llámanos\", \"target\");", expected: null }
    ]
  });
  alterno("html-enlace", "html-ir-a-seccion", "Saltar a una parte", {
    difficulty: "Media",
    description: "La página es larga. Agrega arriba dos enlaces, \"Horarios\" y \"Precios\", que lleven a esas partes de la misma página. No cambies los textos que ya están.",
    starter: "<h1>Piscina municipal</h1>\n\n<h2>Horarios</h2>\n<p>De martes a domingo.</p>\n\n<h2>Precios</h2>\n<p>La entrada cuesta 5.</p>\n",
    hints: ["Para llegar a un lugar, ese lugar necesita un nombre: el atributo id.", "Un enlace a una parte de la misma página empieza con #.", "Si el h2 lleva id=\"precios\", el enlace es href=\"#precios\"."],
    explanation: "El id es el nombre del lugar y #nombre, la forma de pedirlo. Es el mismo truco que usa el índice de cualquier artículo largo, y sirve también desde otra página: /piscina#precios.",
    solution: `<h1>Piscina municipal</h1>
<a href="#horarios">Horarios</a>
<a href="#precios">Precios</a>

<h2 id="horarios">Horarios</h2>
<p>De martes a domingo.</p>

<h2 id="precios">Precios</h2>
<p>La entrada cuesta 5.</p>`,
    tests: [
      { text: "Hay dos enlaces", run: "return texts(\"a\");", expected: ["Horarios", "Precios"] },
      { text: "Cada uno llega a su subtítulo", run: "return [...document.querySelectorAll(\"a\")].map(a => { const h = (a.getAttribute(\"href\") || \"\")[0] === \"#\" && document.getElementById(a.getAttribute(\"href\").slice(1)); return h ? h.textContent.trim() : null; });", expected: ["Horarios", "Precios"] },
      { text: "Los enlaces están antes que las partes", run: "return !!(document.querySelector(\"a:last-of-type\").compareDocumentPosition(document.querySelector(\"h2\")) & 4);", expected: true }
    ]
  });
  alterno("html-imagen", "html-logo-enlace", "El logo que lleva al inicio", {
    conceptos: ["html-imagenes", "html-enlaces"],
    difficulty: "Media",
    description: "Pon la imagen foto.svg como logo: mide 80 de ancho y 50 de alto, y al tocarla se va a la dirección /. No hay ningún texto al lado, así que el alt tiene que decir adónde lleva: \"Ir al inicio\".",
    hints: ["Una imagen puede ir dentro de un enlace, como si fuera su texto.", "El enlace es a con href=\"/\". Dentro va img, que no se cierra.", "El alt de una imagen que es un enlace dice qué pasa al tocarla, no qué se ve."],
    explanation: "Cuando la imagen es lo único que hay en el enlace, su alt es el texto del enlace. Con «logo» o «montañas», quien no la ve no sabría qué pasa al tocarla.",
    solution: `<a href="/"><img src="foto.svg" alt="Ir al inicio" width="80" height="50"></a>`,
    tests: [
      { text: "La imagen está dentro del enlace al inicio", run: "return [has(\"a > img\"), attr(\"a\", \"href\")];", expected: [true, "/"] },
      { text: "El alt dice adónde lleva", run: "return attr(\"img\", \"alt\");", expected: "Ir al inicio" },
      { text: "Reserva su lugar", run: "return [attr(\"img\", \"width\"), attr(\"img\", \"height\")];", expected: ["80", "50"] }
    ]
  });
  alterno("html-pagina", "html-blog", "La página de un blog", {
    difficulty: "Media",
    description: "Escribe la estructura de un blog. En la cabecera, el título principal \"Mi blog\". En el contenido principal, dos secciones: una con el subtítulo \"Últimas entradas\" y otra con \"Sobre mí\", cada una con un párrafo. Al final, un pie con el texto \"Hecho en 2027\".",
    hints: ["Hay una etiqueta para cada parte: header, main, section y footer.", "Las dos section van dentro de main; header y footer, fuera.", "Cada section empieza con su h2 y sigue con un p."],
    explanation: "section es para una parte que podría tener su propia entrada en un índice; por eso empieza con un título. Si solo necesitas una caja para darle estilo, eso es un div.",
    solution: `<header>
  <h1>Mi blog</h1>
</header>
<main>
  <section>
    <h2>Últimas entradas</h2>
    <p>Todavía no hay ninguna.</p>
  </section>
  <section>
    <h2>Sobre mí</h2>
    <p>Aprendo a programar.</p>
  </section>
</main>
<footer>Hecho en 2027</footer>`,
    tests: [
      { text: "El título está en la cabecera", run: "return text(\"header h1\");", expected: "Mi blog" },
      { text: "Las dos secciones, dentro de main", run: "return texts(\"main > section > h2\");", expected: ["Últimas entradas", "Sobre mí"] },
      { text: "Cada una con su párrafo", run: "return texts(\"main section p\").filter(Boolean).length;", expected: 2 },
      { text: "El pie está fuera de main", run: "return [text(\"footer\"), has(\"main footer\")];", expected: ["Hecho en 2027", false] }
    ]
  });
  alterno("html-articulo", "html-evento", "Un concierto", {
    description: "Escribe un article para un evento: el subtítulo \"Concierto en la plaza\", un párrafo que diga \"Es el 21 de junio a las 20:30.\" y la imagen foto.svg con su pie \"El escenario el año pasado\". La fecha y la hora van juntas en una sola etiqueta time, con el valor exacto 2027-06-21T20:30.",
    hints: ["time puede rodear más de una palabra: todo lo que dice cuándo es.", "El valor exacto va en datetime. La T separa la fecha de la hora.", "figure une la imagen con su figcaption."],
    explanation: "«21 de junio» no dice de qué año, y cada país escribe la hora a su manera. datetime tiene una sola lectura posible: con eso un calendario o un buscador pueden usar la fecha sin adivinar.",
    solution: `<article>
  <h2>Concierto en la plaza</h2>
  <p>Es el <time datetime="2027-06-21T20:30">21 de junio a las 20:30</time>.</p>
  <figure>
    <img src="foto.svg" alt="Un parque con árboles bajo el sol">
    <figcaption>El escenario el año pasado</figcaption>
  </figure>
</article>`,
    tests: [
      { text: "El evento está en un article con su título", run: "return text(\"article h2\");", expected: "Concierto en la plaza" },
      { text: "Se lee completo", run: "return text(\"article p\");", expected: "Es el 21 de junio a las 20:30." },
      { text: "La fecha y la hora exactas", run: "return [texts(\"time\").length, attr(\"article time\", \"datetime\")];", expected: [1, "2027-06-21T20:30"] },
      { text: "La imagen tiene su pie y un alt con texto", run: "return [text(\"figure figcaption\"), (attr(\"figure img\", \"alt\") || \"\").trim().length > 3];", expected: ["El escenario el año pasado", true] }
    ]
  });
  alterno("html-boton", "html-acciones-perfil", "¿Va a otro lado o hace algo?", {
    description: "En un perfil hay tres acciones. \"Editar\" abre la página /perfil/editar, \"Copiar enlace\" copia un texto sin salir de la página y \"Descargar mis datos\" baja el archivo /datos.json. Escribe cada una con la etiqueta que le toca. Los botones llevan type=\"button\".",
    hints: ["Pregúntate si tiene una dirección. Si la tiene, es un enlace.", "Solo una de las tres no tiene dirección.", "Para que el enlace baje el archivo en vez de abrirlo, se le agrega el atributo download."],
    explanation: "Bajar un archivo parece una acción, pero el archivo tiene una dirección: por eso es un enlace, y así también se puede copiar o abrir en otra pestaña. Copiar no lleva a ningún lado: es un botón.",
    solution: `<a href="/perfil/editar">Editar</a>
<button type="button">Copiar enlace</button>
<a href="/datos.json" download>Descargar mis datos</a>`,
    tests: [
      { text: "Editar es un enlace", run: "return [...document.querySelectorAll(\"a\")].filter(a => a.textContent.trim() === \"Editar\").map(a => a.getAttribute(\"href\"));", expected: ["/perfil/editar"] },
      { text: "Copiar enlace es el único botón", run: "return [texts(\"button\"), attr(\"button\", \"type\")];", expected: [["Copiar enlace"], "button"] },
      { text: "Descargar mis datos baja el archivo", run: "const a = [...document.querySelectorAll(\"a\")].find(x => x.textContent.trim() === \"Descargar mis datos\");\nreturn a ? [a.getAttribute(\"href\"), a.hasAttribute(\"download\")] : null;", expected: ["/datos.json", true] }
    ]
  });
  alterno("html-campo", "html-comentario", "Deja un comentario", {
    description: "Escribe un formulario con un campo \"Tu nombre\", un campo grande \"Comentario\" para escribir varias líneas y un botón \"Publicar\". Cada campo está unido a su etiqueta.",
    hints: ["Para varias líneas no sirve input: hay otra etiqueta.", "Es textarea, y a diferencia de input, se cierra.", "for en el label y id en el campo llevan el mismo valor."],
    explanation: "label e id forman una pareja: tocar el texto pone el cursor en el campo, y el lector de pantalla dice qué hay que escribir. Un texto suelto al lado se ve igual, pero no está unido a nada.",
    solution: `<form>
  <label for="nombre">Tu nombre</label>
  <input id="nombre" name="nombre">

  <label for="comentario">Comentario</label>
  <textarea id="comentario" name="comentario"></textarea>

  <button>Publicar</button>
</form>`,
    tests: [
      { text: "Tu nombre está unido a su campo", run: "const l = [...document.querySelectorAll(\"label\")].find(x => x.textContent.trim() === \"Tu nombre\");\nreturn l && l.control ? l.control.tagName : null;", expected: "INPUT" },
      { text: "Comentario permite varias líneas", run: "const l = [...document.querySelectorAll(\"label\")].find(x => x.textContent.trim() === \"Comentario\");\nreturn l && l.control ? l.control.tagName : null;", expected: "TEXTAREA" },
      { text: "Publicar está dentro del formulario", run: "return text(\"form button\");", expected: "Publicar" }
    ]
  });
  alterno("html-registro", "html-reserva", "Reservar una mesa", {
    description: "Agrega las reglas a esta reserva, sin JavaScript. Las personas son un número de 1 a 8 y es obligatorio. El teléfono es obligatorio y tiene exactamente 9 cifras: usa un patrón. La nota se puede dejar vacía.",
    starter: `<form>
  <label for="personas">Personas</label>
  <input id="personas">

  <label for="telefono">Teléfono</label>
  <input id="telefono">

  <label for="nota">Nota</label>
  <input id="nota">

  <button>Reservar</button>
</form>
`,
    hints: ["Con type=\"number\" se pueden poner un mínimo y un máximo: min y max.", "El teléfono no es una cantidad: usa type=\"tel\" y el atributo pattern.", "pattern es una expresión regular: [0-9]{9} son nueve cifras."],
    explanation: "Un teléfono se escribe con números, pero no es una cantidad: no se suma y puede empezar con 0. Con type=\"number\" ese 0 se perdería. tel abre el teclado de números y pattern comprueba la forma.",
    solution: `<form>
  <label for="personas">Personas</label>
  <input id="personas" type="number" min="1" max="8" required>

  <label for="telefono">Teléfono</label>
  <input id="telefono" type="tel" pattern="[0-9]{9}" required>

  <label for="nota">Nota</label>
  <input id="nota">

  <button>Reservar</button>
</form>`,
    tests: [
      { text: "Vacíos, solo la nota es válida", run: "return [\"personas\", \"telefono\", \"nota\"].map(i => document.getElementById(i).checkValidity());", expected: [false, false, true] },
      { text: "Entre 1 y 8 personas", run: "const c = document.querySelector(\"#personas\"), dio = [];\nfor (const v of [\"0\", \"1\", \"8\", \"9\"]) { c.value = v; dio.push(c.checkValidity()); }\nreturn [c.type, dio];", expected: ["number", [false, true, true, false]] },
      { text: "El teléfono tiene 9 cifras", run: "const c = document.querySelector(\"#telefono\"), dio = [];\nfor (const v of [\"98765432\", \"987654321\", \"9876543210\", \"98765432a\"]) { c.value = v; dio.push(c.checkValidity()); }\nreturn dio;", expected: [false, true, false, false] },
      { text: "Y no es una cantidad", run: "return attr(\"#telefono\", \"type\");", expected: "tel" }
    ]
  });
  alterno("html-opciones", "html-extras", "Elegir varios", {
    description: "Al pedir un café se pueden agregar varios extras. Escribe un grupo con el título \"Extras\" y tres casillas: \"Leche\", \"Canela\" y \"Hielo\", todas con el nombre extra y los valores leche, canela y hielo. Ninguna empieza marcada y cada una tiene su label.",
    hints: ["El grupo es fieldset y su título, legend.", "Con radio solo se puede elegir uno. Para elegir varios es otro tipo de input.", "type=\"checkbox\". Puedes poner el input dentro del label: así ya están unidos."],
    explanation: "radio y checkbox responden preguntas distintas: «¿cuál?» y «¿cuáles?». Las tres casillas comparten name porque son la misma pregunta; el value dice qué se eligió.",
    solution: `<fieldset>
  <legend>Extras</legend>
  <label><input type="checkbox" name="extra" value="leche"> Leche</label>
  <label><input type="checkbox" name="extra" value="canela"> Canela</label>
  <label><input type="checkbox" name="extra" value="hielo"> Hielo</label>
</fieldset>`,
    tests: [
      { text: "El grupo se titula Extras", run: "return text(\"fieldset > legend\");", expected: "Extras" },
      { text: "Tres casillas con su valor y el mismo nombre", run: "return [...document.querySelectorAll(\"fieldset input[name=extra][type=checkbox]\")].map(i => i.value);", expected: ["leche", "canela", "hielo"] },
      { text: "Cada casilla tiene su label", run: "return [...document.querySelectorAll(\"input\")].map(i => i.labels.length ? i.labels[0].textContent.trim() : null);", expected: ["Leche", "Canela", "Hielo"] },
      { text: "Se pueden marcar dos a la vez", run: "const antes = document.querySelectorAll(\"input:checked\").length;\nawait click(\"input[value=leche]\");\nawait click(\"input[value=hielo]\");\nreturn [antes, document.querySelectorAll(\"input:checked\").length];", expected: [0, 2] }
    ]
  });
  alterno("html-opciones", "html-elegir-talla", "Una lista para elegir", {
    description: "Escribe un campo \"Talla\" con una lista desplegable: \"Pequeña\", \"Mediana\" y \"Grande\", con los valores s, m y l. Mediana empieza elegida. La lista está unida a su etiqueta.",
    hints: ["La lista desplegable es select y cada opción, option.", "El texto va dentro de option y el valor, en value.", "Para que una empiece elegida, agrégale selected. El label se une con for e id, como siempre."],
    explanation: "select ocupa una sola línea, por eso conviene cuando hay varias opciones. Con dos o tres, los radio dejan verlas todas sin tocar nada. Lo que se envía es el value, no el texto que ve la persona.",
    solution: `<label for="talla">Talla</label>
<select id="talla" name="talla">
  <option value="s">Pequeña</option>
  <option value="m" selected>Mediana</option>
  <option value="l">Grande</option>
</select>`,
    tests: [
      { text: "Talla está unida a la lista", run: "const l = document.querySelector(\"label\");\nreturn [l.textContent.trim(), l.control ? l.control.tagName : null];", expected: ["Talla", "SELECT"] },
      { text: "Las tres opciones con su valor", run: "return [...document.querySelectorAll(\"option\")].map(o => o.textContent.trim() + \"=\" + o.value);", expected: ["Pequeña=s", "Mediana=m", "Grande=l"] },
      { text: "Mediana empieza elegida", run: "return document.querySelector(\"select\").value;", expected: "m" }
    ]
  });

  // ===== CSS =====
  alterno("css-colores", "css-noche", "Una página de noche", {
    description: "Dale colores a la página: el fondo de body es black y su texto, white. El título h1 es gold y tiene un fondo dimgray.",
    html: "<h1>Cine al aire libre</h1>\n<p>Esta noche a las 21.</p>",
    hints: ["Son dos reglas: una para body y otra para h1.", "color es el texto y background, el fondo.", "El párrafo no necesita regla: el color del texto pasa de body a lo que tiene dentro."],
    explanation: "color se hereda: lo pones en body y llega al párrafo sin nombrarlo. El fondo no se hereda, pero se ve igual porque el del párrafo es transparente. h1 cambia porque su propia regla gana.",
    solution: `body {
  background: black;
  color: white;
}
h1 {
  color: gold;
  background: dimgray;
}`,
    tests: [
      { text: "El fondo es negro y el texto, blanco", run: "const { backgroundColor, color } = getComputedStyle(document.body);\nreturn [backgroundColor, color];", expected: ["rgb(0, 0, 0)", "rgb(255, 255, 255)"] },
      { text: "El título es dorado sobre gris", run: "return [style(\"h1\", \"color\"), style(\"h1\", \"background-color\")];", expected: ["rgb(255, 215, 0)", "rgb(105, 105, 105)"] },
      { text: "El párrafo hereda el color", run: "return [style(\"p\", \"color\"), declared(\"p\", \"color\")];", expected: ["rgb(255, 255, 255)", null] }
    ]
  });
  alterno("css-clase", "css-estado-pedido", "El color de cada estado", {
    description: "Cada pedido lleva la clase estado y otra que dice cuál es. Todos los estados van en negrita y con 8 píxeles de relleno. Los que tienen la clase listo llevan fondo palegreen y los que tienen la clase demorado, fondo salmon.",
    html: "<p>Pedido 1: <span class=\"estado listo\">Listo</span></p>\n<p>Pedido 2: <span class=\"estado demorado\">Demorado</span></p>\n<p>Pedido 3: <span class=\"estado\">En camino</span></p>",
    hints: ["Lo que comparten todos va una sola vez, en la clase estado.", "Una clase se elige con un punto: .listo", "Son tres reglas: .estado, .listo y .demorado."],
    explanation: "Una clase guarda lo común y las otras, solo la diferencia. Si mañana cambia el relleno, se toca una línea. Copiar el relleno en cada estado funciona igual hasta que alguien olvida uno.",
    solution: `.estado {
  font-weight: bold;
  padding: 8px;
}
.listo {
  background: palegreen;
}
.demorado {
  background: salmon;
}`,
    tests: [
      { text: "Los tres van en negrita y con relleno", run: "return [1, 2, 3].map(n => style(\"p:nth-child(\" + n + \") .estado\", \"font-weight\") + \" \" + style(\"p:nth-child(\" + n + \") .estado\", \"padding-left\"));", expected: ["700 8px", "700 8px", "700 8px"] },
      { text: "Cada estado con su fondo", run: "return [style(\".listo\", \"background-color\"), style(\".demorado\", \"background-color\")];", expected: ["rgb(152, 251, 152)", "rgb(250, 128, 114)"] },
      { text: "El que está en camino no tiene fondo", run: "return style(\"p:nth-child(3) .estado\", \"background-color\");", expected: "rgba(0, 0, 0, 0)" }
    ]
  });
  alterno("css-dentro", "css-titulos-tarjeta", "Solo los de la tarjeta", {
    description: "Los títulos h2 de dentro de una tarjeta miden 18 píxeles y son teal. El h2 que está fuera no cambia. Además, el último párrafo de cada tarjeta es gray.",
    html: "<h2>Productos</h2>\n<div class=\"tarjeta\">\n  <h2>Café</h2>\n  <p>De altura.</p>\n  <p>Quedan 3.</p>\n</div>\n<div class=\"tarjeta\">\n  <h2>Miel</h2>\n  <p>De campo.</p>\n  <p>Quedan 9.</p>\n</div>",
    hints: ["Con un espacio entre dos selectores se elige lo que está dentro: .tarjeta h2", "Para el último hijo existe :last-child.", "La segunda regla es .tarjeta p:last-child"],
    explanation: "Elegir por lugar evita poner una clase en cada título. Pero cuanto más largo es el selector, más depende de cómo está armado el HTML: si cambias la tarjeta de lugar, sigue; si mueves el párrafo, no.",
    solution: `.tarjeta h2 {
  font-size: 18px;
  color: teal;
}
.tarjeta p:last-child {
  color: gray;
}`,
    tests: [
      { text: "Los de las tarjetas miden 18 y son teal", run: "return [...document.querySelectorAll(\".tarjeta h2\")].map(h => getComputedStyle(h).fontSize + \" \" + getComputedStyle(h).color);", expected: ["18px rgb(0, 128, 128)", "18px rgb(0, 128, 128)"] },
      { text: "El de fuera no cambia", run: "return style(\"h2\", \"font-size\") !== \"18px\" && style(\"h2\", \"color\") !== \"rgb(0, 128, 128)\";", expected: true },
      { text: "Solo el último párrafo es gris", run: "return [...document.querySelectorAll(\".tarjeta p\")].map(p => getComputedStyle(p).color === \"rgb(128, 128, 128)\");", expected: [false, true, false, true] }
    ]
  });
  alterno("css-tarjeta", "css-pildora", "Un botón con forma de píldora", {
    description: "Convierte el enlace en un botón: 12 píxeles de relleno arriba y abajo y 24 a los lados, borde sólido de 2 píxeles color navy, los extremos totalmente redondeados con 99 píxeles y 10 de margen por los cuatro lados. Para que el relleno de arriba cuente, tiene que ser inline-block.",
    html: "<p>Elige una entrada.</p>\n<a href=\"#\">Comprar</a>\n<a href=\"#\">Regalar</a>",
    hints: ["padding con dos valores: primero arriba y abajo, después los lados.", "Un radio más grande que la mitad de la altura deja los extremos redondos.", "Un enlace es inline: con display: inline-block, su relleno y su margen empujan lo que tiene alrededor."],
    explanation: "El relleno agranda la parte que se puede tocar; el margen no, solo separa. Por eso un botón cómodo se hace con padding. Y sin inline-block, el relleno de arriba se dibujaría encima del párrafo.",
    solution: `a {
  display: inline-block;
  padding: 12px 24px;
  border: 2px solid navy;
  border-radius: 99px;
  margin: 10px;
}`,
    tests: [
      { text: "El relleno", run: "return [\"top\", \"right\", \"bottom\", \"left\"].map(l => style(\"a\", \"padding-\" + l));", expected: ["12px", "24px", "12px", "24px"] },
      { text: "El borde", run: "return [style(\"a\", \"border-top-width\"), style(\"a\", \"border-top-style\"), style(\"a\", \"border-top-color\")];", expected: ["2px", "solid", "rgb(0, 0, 128)"] },
      { text: "Los extremos redondeados y el margen", run: "return [style(\"a\", \"border-top-left-radius\"), style(\"a\", \"margin-top\"), style(\"a\", \"margin-left\")];", expected: ["99px", "10px", "10px"] },
      { text: "Su relleno empuja lo que tiene alrededor", run: "return style(\"a\", \"display\");", expected: "inline-block" }
    ]
  });
  alterno("css-ancho-total", "css-campo-que-se-sale", "El campo que se sale", {
    description: "El campo ocupa el 100 % de la caja, pero se sale por la derecha: el relleno y el borde se suman al ancho. Corrígelo sin tocar el relleno, el borde ni el 100 %.",
    html: "<div class=\"caja\"><input placeholder=\"Tu nombre\"></div>",
    starter: `.caja {
  width: 280px;
  background: #dcefe2;
}
input {
  box-sizing: content-box;
  width: 100%;
  padding: 14px;
  border: 3px solid teal;
  margin: 0;
}
`,
    hints: ["100 % de 280, más 28 de relleno, más 6 de borde: ¿cuánto mide?", "Hay una línea que dice cómo se mide el ancho.", "Con box-sizing: border-box, el ancho incluye el relleno y el borde."],
    explanation: "Con content-box, width es solo el lugar para el texto y todo lo demás se suma por fuera. Con border-box, width es lo que ves. En vez de restar 34 a mano, dejas que lo haga el navegador, con cualquier relleno.",
    solution: `.caja {
  width: 280px;
  background: #dcefe2;
}
input {
  box-sizing: border-box;
  width: 100%;
  padding: 14px;
  border: 3px solid teal;
  margin: 0;
}`,
    tests: [
      { text: "El campo mide lo mismo que la caja", run: "return [box(\"input\").width, box(\".caja\").width];", expected: [280, 280] },
      { text: "Conserva el relleno y el borde", run: "return [style(\"input\", \"padding-left\"), style(\"input\", \"border-left-width\")];", expected: ["14px", "3px"] },
      { text: "Y el 100 %", run: "return declared(\"input\", \"width\");", expected: "100%" }
    ]
  });
  alterno("css-centrar-columna", "css-formulario-centrado", "Un formulario en el centro", {
    description: "El formulario mide 420 píxeles como máximo y está centrado. En una pantalla más angosta ocupa todo el ancho. Dentro, el botón mide 160 píxeles y también está centrado: es un bloque.",
    html: "<form>\n  <p>Entra con tu correo.</p>\n  <button>Entrar</button>\n</form>",
    hints: ["Para el formulario hace falta un límite, no un ancho fijo.", "Se centra con el margen automático a los lados.", "Un botón es inline-block y el margen automático no lo centra: antes necesita display: block."],
    explanation: "margin: auto reparte lo que sobra, y para eso tiene que sobrar algo: hace falta un ancho o un límite. Además solo funciona con bloques; por eso el botón necesita display: block.",
    solution: `form {
  max-width: 420px;
  margin: 0 auto;
}
button {
  display: block;
  width: 160px;
  margin: 0 auto;
}`,
    tests: [
      { text: "En una pantalla ancha mide 420 y está centrado", run: "await viewport(1000);\nconst b = box(\"form\");\nreturn [b.width, b.left === 1000 - b.right];", expected: [420, true] },
      { text: "En un celular ocupa el ancho disponible", run: "await viewport(360);\nreturn box(\"form\").width;", expected: 336 },
      { text: "El botón mide 160 y está centrado", run: "await viewport(1000);\nconst f = box(\"form\"), b = box(\"button\");\nreturn [b.width, b.left - f.left === f.right - b.right];", expected: [160, true] }
    ]
  });
  alterno("css-lectura", "css-cita", "Una cita que respira", {
    description: "Dale formato a la cita: letra de 1.5rem en cursiva con un interlineado de 1.4 y no más de 40 caracteres por línea. El autor, en cite, mide 0.875rem y no va en cursiva.",
    html: "<blockquote>\n  <p>El que lee mucho y anda mucho, ve mucho y sabe mucho.</p>\n  <cite>Miguel de Cervantes</cite>\n</blockquote>",
    hints: ["La cursiva es font-style: italic.", "Un límite en caracteres se escribe con la unidad ch.", "cite sale en cursiva por defecto: se quita con font-style: normal."],
    explanation: "line-height sin unidad es una proporción: con 1.4, si crece la letra crece también el espacio. Con 34px quedaría fijo y las líneas se tocarían. Y con ch el límite se adapta al tamaño de la letra.",
    solution: `p {
  font-size: 1.5rem;
  font-style: italic;
  line-height: 1.4;
  max-width: 40ch;
}
cite {
  font-size: 0.875rem;
  font-style: normal;
}`,
    tests: [
      { text: "La cita mide 1.5rem, en cursiva", run: "return [style(\"p\", \"font-size\"), style(\"p\", \"font-style\")];", expected: ["24px", "italic"] },
      { text: "Interlineado de 1.4 y 40 caracteres como máximo", run: "return [style(\"p\", \"line-height\"), declared(\"p\", \"max-width\")];", expected: ["33.6px", "40ch"] },
      { text: "El autor, más pequeño y derecho", run: "return [style(\"cite\", \"font-size\"), style(\"cite\", \"font-style\")];", expected: ["14px", "normal"] },
      { text: "Los tamaños respetan la letra que elige la persona", run: "document.documentElement.style.fontSize = \"20px\";\nconst r = [style(\"p\", \"font-size\"), style(\"cite\", \"font-size\")];\ndocument.documentElement.style.fontSize = \"\";\nreturn r;", expected: ["30px", "17.5px"] }
    ]
  });
  alterno("css-variables", "css-modo-oscuro", "Cambiar de tema", {
    difficulty: "Media",
    description: "La página ya usa dos variables, --fondo y --texto. Haz que lo que está dentro de un elemento con la clase oscuro se vea al revés: fondo #16171d y texto #ffffff. No escribas ninguna propiedad background ni color nueva: solo cambia las variables.",
    html: "<section>\n  <p>De día</p>\n</section>\n<section class=\"oscuro\">\n  <p>De noche</p>\n</section>",
    starter: `:root {
  --fondo: #ffffff;
  --texto: #16171d;
}
section {
  background: var(--fondo);
  color: var(--texto);
}
`,
    hints: ["Una variable se puede volver a definir en cualquier selector.", "Vale para ese elemento y todo lo que tiene dentro.", "La regla nueva es .oscuro, y dentro solo van --fondo y --texto."],
    explanation: "Las reglas que usan var() no cambian: lo que cambia es el valor que encuentran. Por eso un modo oscuro entero puede ser una sola regla con cuatro o cinco variables, en lugar de repetir cada color.",
    solution: `:root {
  --fondo: #ffffff;
  --texto: #16171d;
}
section {
  background: var(--fondo);
  color: var(--texto);
}
.oscuro {
  --fondo: #16171d;
  --texto: #ffffff;
}`,
    tests: [
      { text: "La primera sección sigue clara", run: "return [style(\"section\", \"background-color\"), style(\"section p\", \"color\")];", expected: ["rgb(255, 255, 255)", "rgb(22, 23, 29)"] },
      { text: "La segunda es oscura", run: "return [style(\".oscuro\", \"background-color\"), style(\".oscuro p\", \"color\")];", expected: ["rgb(22, 23, 29)", "rgb(255, 255, 255)"] },
      { text: "Solo cambian las variables", run: "return [declared(\".oscuro\", \"background\"), declared(\".oscuro\", \"background-color\"), declared(\".oscuro\", \"color\")].every(v => !v);", expected: true }
    ]
  });
  alterno("css-menu", "css-fila-precio", "Nombre a un lado, precio al otro", {
    description: "En cada fila, el nombre va a la izquierda y el precio, pegado a la derecha. Los dos están alineados al centro de arriba abajo y la fila tiene 12 píxeles de relleno.",
    html: "<div class=\"fila\"><span>Café</span><strong>12</strong></div>\n<div class=\"fila\"><span>Pan integral</span><strong>5</strong></div>",
    starter: `strong {
  font-size: 28px;
}
`,
    hints: ["La regla va en la fila, que es la que reparte el espacio.", "display: flex los pone uno al lado del otro. Falta decir qué hacer con el espacio que sobra.", "justify-content: space-between lo deja todo en el medio."],
    explanation: "Las propiedades de flexbox van en el contenedor porque es quien reparte. Con space-between el espacio que sobra queda entre los dos, sin importar cuánto mida cada texto: por eso todos los precios quedan alineados.",
    solution: `strong {
  font-size: 28px;
}
.fila {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
}`,
    tests: [
      { text: "El nombre a la izquierda y el precio a la derecha", run: "const f = box(\".fila\");\nreturn [box(\"span\").left - f.left, f.right - box(\"strong\").right];", expected: [12, 12] },
      { text: "En todas las filas", run: "const f = box(\".fila:last-child\");\nreturn f.right - box(\".fila:last-child strong\").right;", expected: 12 },
      { text: "Centrados de arriba abajo", run: "const medio = s => box(s).top + box(s).height / 2;\nreturn Math.abs(medio(\"span\") - medio(\"strong\")) <= 1 && box(\"span\").height < box(\"strong\").height;", expected: true }
    ]
  });
  alterno("css-centrar", "css-inicial-redonda", "Una inicial en un círculo", {
    description: "Convierte la inicial en un círculo de 64 píxeles, con fondo gold y la letra justo en el centro. No tiene que encogerse aunque el nombre sea largo.",
    html: "<div class=\"persona\">\n  <span class=\"inicial\">A</span>\n  <p>Ana María Torres Villanueva de la Fuente, coordinadora del turno de la tarde</p>\n</div>",
    starter: `.persona {
  display: flex;
  align-items: center;
  gap: 12px;
}
`,
    hints: ["Un círculo es un cuadrado con border-radius: 50%.", "Para centrar la letra, la inicial tiene que ser a la vez elemento de una fila y contenedor de otra.", "En la inicial: display: grid y place-items: center. Para que no se encoja: flex-shrink: 0."],
    explanation: "Un elemento puede ser hijo de un flex y contenedor de lo suyo al mismo tiempo. Y flex encoge lo que haga falta para que todo quepa: sin flex-shrink: 0, un nombre largo convertiría el círculo en un óvalo.",
    solution: `.persona {
  display: flex;
  align-items: center;
  gap: 12px;
}
.inicial {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: gold;
}`,
    tests: [
      { text: "Mide 64 por 64, también con poco espacio", run: "await viewport(340);\nreturn [box(\".inicial\").width, box(\".inicial\").height];", expected: [64, 64] },
      { text: "Es un círculo dorado", run: "return [style(\".inicial\", \"border-top-left-radius\"), style(\".inicial\", \"background-color\")];", expected: ["50%", "rgb(255, 215, 0)"] },
      { text: "La letra está en el centro", run: "const r = document.createRange();\nr.selectNodeContents(document.querySelector(\".inicial\"));\nconst l = r.getBoundingClientRect(), c = document.querySelector(\".inicial\").getBoundingClientRect();\nreturn Math.abs((l.left - c.left) - (c.right - l.right)) <= 1 && Math.abs((l.top - c.top) - (c.bottom - l.bottom)) <= 2;", expected: true }
    ]
  });
  alterno("css-buscador", "css-mensaje", "Escribir un mensaje", {
    description: "En la barra de un chat, el botón de adjuntar y el de enviar miden 48 píxeles de ancho y no cambian. El campo ocupa todo lo que queda. Hay 8 píxeles entre los tres.",
    html: "<form>\n  <button>+</button>\n  <input placeholder=\"Mensaje\">\n  <button>→</button>\n</form>",
    starter: `button, input {
  box-sizing: border-box;
  height: 48px;
  margin: 0;
  padding: 0;
}
`,
    hints: ["El formulario es el que reparte: display: flex y gap.", "Uno solo de los tres tiene que crecer.", "input { flex: 1; min-width: 0; } y button { width: 48px; flex-shrink: 0; }"],
    explanation: "flex: 1 dice «quédate con lo que sobre». Como los botones no lo piden, conservan su medida, y no hay que calcular nada para cada pantalla. min-width: 0 deja que el campo se haga más pequeño que su ancho de fábrica.",
    solution: `button, input {
  box-sizing: border-box;
  height: 48px;
  margin: 0;
  padding: 0;
}
form {
  display: flex;
  gap: 8px;
}
button {
  width: 48px;
  flex-shrink: 0;
}
input {
  flex: 1;
  min-width: 0;
}`,
    tests: [
      { text: "Los botones miden 48", run: "return [box(\"button\").width, box(\"button:last-child\").width];", expected: [48, 48] },
      { text: "Hay 8 píxeles entre los tres", run: "return [box(\"input\").left - box(\"button\").right, box(\"button:last-child\").left - box(\"input\").right];", expected: [8, 8] },
      { text: "Al ensanchar la pantalla crece solo el campo", run: "await viewport(340);\nconst antes = box(\"input\").width;\nawait viewport(640);\nreturn [box(\"input\").width - antes, box(\"button\").width];", expected: [300, 48] },
      { text: "Llega hasta el final", run: "return box(\"button:last-child\").right === box(\"form\").right;", expected: true }
    ]
  });
  alterno("css-dos-columnas", "css-calculadora", "Las teclas de una calculadora", {
    description: "Acomoda las teclas en cuatro columnas iguales, con 10 píxeles entre filas y entre columnas. Todas las filas miden 60 píxeles de alto.",
    html: "<div class=\"teclas\">\n  <b>7</b><b>8</b><b>9</b><b>÷</b>\n  <b>4</b><b>5</b><b>6</b><b>×</b>\n  <b>1</b><b>2</b><b>3</b><b>−</b>\n</div>",
    starter: `.teclas {
  background: #eee;
}
b {
  background: #fff;
}
`,
    hints: ["Las columnas se definen con grid-template-columns.", "repeat(4, 1fr) son cuatro partes iguales.", "Las filas aparecen solas; su alto se pone con grid-auto-rows."],
    explanation: "Solo dices cuántas columnas hay: las filas se crean a medida que hacen falta, y grid-auto-rows les da el alto. Si agregas otra fila de teclas, no hay que tocar el CSS.",
    solution: `.teclas {
  background: #eee;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: 60px;
  gap: 10px;
}
b {
  background: #fff;
}`,
    tests: [
      { text: "Hay cuatro por fila", run: "const t = [...document.querySelectorAll(\"b\")].map(b => Math.round(b.getBoundingClientRect().top));\nreturn [t[0] === t[3], t[4] > t[3], t[4] === t[7]];", expected: [true, true, true] },
      { text: "Las columnas miden lo mismo", run: "await viewport(454);\nreturn [1, 2, 3, 4].map(n => box(\"b:nth-child(\" + n + \")\").width);", expected: [100, 100, 100, 100] },
      { text: "Las filas miden 60", run: "return [box(\"b\").height, box(\"b:nth-child(9)\").height];", expected: [60, 60] },
      { text: "Hay 10 píxeles entre todas", run: "return [box(\"b:nth-child(2)\").left - box(\"b\").right, box(\"b:nth-child(5)\").top - box(\"b\").bottom];", expected: [10, 10] }
    ]
  });
  alterno("css-galeria", "css-tarjetas-solas", "Tarjetas que se acomodan solas", {
    description: "Muestra las tarjetas en tantas columnas como quepan, de 220 píxeles o más cada una, con 16 de separación. Con dos tarjetas en una pantalla ancha, tienen que estirarse hasta llenar la fila. Sin media queries.",
    html: "<div class=\"lista\">\n  <p>Uno</p>\n  <p>Dos</p>\n</div>",
    starter: `p {
  margin: 0;
  padding: 20px;
  background: #dcefe2;
}
`,
    hints: ["Es grid con repeat() y minmax(): el mínimo es 220px y el máximo, 1fr.", "En lugar de un número de columnas, repeat acepta auto-fill o auto-fit.", "auto-fill deja huecos para columnas vacías; auto-fit las quita y estira las que hay."],
    explanation: "minmax pone el límite de abajo y deja crecer hasta 1fr. La diferencia entre auto-fill y auto-fit solo se nota con pocos elementos: con auto-fit, las columnas vacías desaparecen y el espacio se reparte entre las que quedan.",
    solution: `p {
  margin: 0;
  padding: 20px;
  background: #dcefe2;
}
.lista {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}`,
    tests: [
      { text: "En un celular, una debajo de la otra", run: "await viewport(360);\nreturn box(\"p:last-child\").top > box(\"p\").top;", expected: true },
      { text: "Con más espacio, una al lado de la otra", run: "await viewport(600);\nreturn box(\"p:last-child\").top === box(\"p\").top;", expected: true },
      { text: "En una pantalla ancha llenan la fila", run: "await viewport(1000);\nreturn box(\"p:last-child\").right === box(\".lista\").right;", expected: true },
      { text: "Hay 16 píxeles de separación", run: "await viewport(1000);\nreturn box(\"p:last-child\").left - box(\"p\").right;", expected: 16 }
    ]
  });
  alterno("css-lateral", "css-tablero", "Un tablero con uno grande", {
    description: "El tablero tiene tres columnas iguales con 10 píxeles de separación. El primer panel es el importante: ocupa dos columnas y dos filas. Los demás se acomodan alrededor.",
    html: "<div class=\"tablero\">\n  <p>Ventas</p>\n  <p>Pedidos</p>\n  <p>Clientes</p>\n  <p>Stock</p>\n</div>",
    starter: `p {
  margin: 0;
  padding: 16px;
  background: #dcefe2;
}
`,
    hints: ["Las tres columnas se definen en el contenedor.", "Un elemento puede ocupar más de una con grid-column: span 2.", "Para las filas es igual: grid-row: span 2. Las dos van en p:first-child."],
    explanation: "span dice cuánto ocupa, no dónde está: así el panel grande sigue funcionando si lo mueves de lugar o agregas más. Los demás llenan los huecos que quedan sin que tengas que ubicarlos.",
    solution: `p {
  margin: 0;
  padding: 16px;
  background: #dcefe2;
}
.tablero {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
p:first-child {
  grid-column: span 2;
  grid-row: span 2;
}`,
    tests: [
      { text: "El primero ocupa dos columnas", run: "return Math.abs(box(\"p\").width - (box(\"p:nth-child(2)\").width * 2 + 10)) <= 1;", expected: true },
      { text: "Y dos filas", run: "return Math.abs(box(\"p\").height - (box(\"p:nth-child(2)\").height * 2 + 10)) <= 1;", expected: true },
      { text: "Los dos siguientes están a su derecha, uno sobre otro", run: "return [box(\"p:nth-child(2)\").left - box(\"p\").right, box(\"p:nth-child(3)\").top - box(\"p:nth-child(2)\").bottom, box(\"p:nth-child(2)\").left === box(\"p:nth-child(3)\").left];", expected: [10, 10, true] },
      { text: "El último empieza la fila de abajo", run: "return [box(\"p:nth-child(4)\").left === box(\"p\").left, box(\"p:nth-child(4)\").top - box(\"p\").bottom];", expected: [true, 10] }
    ]
  });
  alterno("css-media", "css-menu-lateral", "El menú cambia de lugar", {
    description: "En un celular, el menú está abajo del contenido. A partir de 700 píxeles de ancho, pasa a la izquierda, mide 200 píxeles y el contenido ocupa el resto. El HTML no cambia: el contenido va primero.",
    html: "<div class=\"pagina\">\n  <main>Contenido</main>\n  <nav>Menú</nav>\n</div>",
    starter: `.pagina {
  display: grid;
  gap: 10px;
}
main, nav {
  padding: 20px;
  background: #dcefe2;
}
`,
    hints: ["Lo que ya está sirve para el celular. Lo demás va en @media (min-width: 700px).", "Dentro, dos columnas: 200px y 1fr.", "Para que el menú vaya primero sin mover el HTML: nav { order: -1; }"],
    explanation: "Empezar por el celular deja en la media query solo lo que cambia. order mueve lo que se ve, pero no lo que se lee: el teclado y el lector siguen el HTML, así que úsalo para acomodar, no para cambiar el sentido.",
    solution: `.pagina {
  display: grid;
  gap: 10px;
}
main, nav {
  padding: 20px;
  background: #dcefe2;
}

@media (min-width: 700px) {
  .pagina {
    grid-template-columns: 200px 1fr;
  }
  nav {
    order: -1;
  }
}`,
    tests: [
      { text: "En un celular, el menú está debajo", run: "await viewport(400);\nreturn [box(\"nav\").top > box(\"main\").top, box(\"nav\").width === box(\"main\").width];", expected: [true, true] },
      { text: "Con 700 píxeles, está a la izquierda", run: "await viewport(700);\nreturn [box(\"nav\").top === box(\"main\").top, box(\"nav\").left < box(\"main\").left, box(\"nav\").width];", expected: [true, true, 200] },
      { text: "El contenido ocupa el resto", run: "await viewport(1000);\nreturn [box(\"main\").left - box(\"nav\").right, box(\"main\").right === box(\".pagina\").right];", expected: [10, true] },
      { text: "Con 690 todavía no cambia", run: "await viewport(690);\nreturn box(\"nav\").top > box(\"main\").top;", expected: true }
    ]
  });
  alterno("css-imagen", "css-miniatura", "Una foto cuadrada sin deformar", {
    description: "La foto mide 320 por 200, pero hace falta cuadrada: que ocupe todo el ancho de su caja y tenga la misma altura que ancho, sin deformarse. Lo que sobre, se recorta.",
    html: "<div class=\"caja\"><img src=\"foto.svg\" alt=\"Montañas verdes con el sol detrás\" width=\"320\" height=\"200\"></div>",
    starter: `.caja {
  width: 50%;
}
`,
    hints: ["El ancho es el 100 % de la caja.", "aspect-ratio: 1 hace que la altura siga al ancho, si height es auto.", "Así se aplastaría. object-fit: cover la recorta para llenar el cuadrado."],
    explanation: "aspect-ratio da la forma sin escribir medidas, y sigue funcionando si cambia la caja. object-fit dice qué hacer cuando la foto no tiene esa forma: cover llena y recorta; contain la muestra entera y deja espacio.",
    solution: `.caja {
  width: 50%;
}
img {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
}`,
    tests: [
      { text: "Es cuadrada y llena la caja", run: "await viewport(424);\nreturn [box(\"img\").width, box(\"img\").height];", expected: [200, 200] },
      { text: "También en otra pantalla", run: "await viewport(824);\nreturn [box(\"img\").width, box(\"img\").height];", expected: [400, 400] },
      { text: "Se recorta, no se deforma", run: "return style(\"img\", \"object-fit\");", expected: "cover" }
    ]
  });
  alterno("css-desborde", "css-enlace-largo", "Una dirección que no entra", {
    description: "Alguien pegó una dirección larguísima en un comentario y ahora la página se mueve de lado a lado. Haz que el texto se corte donde haga falta para quedar dentro de la caja. Las palabras normales no tienen que partirse. No uses overflow.",
    html: "<div class=\"comentario\">\n  <p>Miren esto: https://ejemplo.com/unadireccionlarguisimaquenotieneningunespaciodondecortarsecorrectamente</p>\n  <p>Gracias por compartir</p>\n</div>",
    starter: `.comentario {
  max-width: 300px;
  padding: 12px;
  background: #dcefe2;
}
`,
    hints: ["El navegador corta las líneas en los espacios, y la dirección no tiene ninguno.", "Hay una propiedad que permite cortar una palabra solo si no entra entera.", "overflow-wrap: anywhere. En cambio, word-break: break-all partiría también las palabras normales."],
    explanation: "Todo lo que escribe otra persona puede traer algo sin espacios: una dirección, un código, una risa muy larga. overflow-wrap corta solo lo que no entra; esconderlo con overflow taparía parte del texto.",
    solution: `.comentario {
  max-width: 300px;
  padding: 12px;
  background: #dcefe2;
  overflow-wrap: anywhere;
}`,
    tests: [
      { text: "La página no se mueve de lado", run: "await viewport(340);\nreturn document.documentElement.scrollWidth <= 340;", expected: true },
      { text: "El texto queda dentro de la caja", run: "const p = document.querySelector(\"p\");\nreturn p.scrollWidth <= p.clientWidth;", expected: true },
      { text: "Las palabras normales no se parten", run: "return [\"p\", \".comentario\"].map(s => style(s, \"word-break\")).includes(\"break-all\");", expected: false },
      { text: "Sin esconder nada", run: "return [declared(\".comentario\", \"overflow\"), declared(\"p\", \"overflow\"), declared(\".comentario\", \"overflow-x\"), declared(\"p\", \"overflow-x\")].every(v => !v);", expected: true }
    ]
  });
  alterno("css-boton-vivo", "css-tarjeta-sube", "Una tarjeta que se levanta", {
    description: "Al pasar el ratón, la tarjeta sube 4 píxeles y su fondo pasa a ser honeydew, con un cambio suave de 200 milisegundos en las dos cosas. Lo que hay debajo no se mueve.",
    html: "<a class=\"tarjeta\" href=\"#\">Ver el curso</a>\n<p>Empieza el lunes.</p>",
    starter: `.tarjeta {
  display: block;
  padding: 20px;
  background: white;
}
`,
    hints: ["El estado es :hover.", "Subir sin empujar a los demás se hace con transform: translateY(-4px).", "transition acepta varias, separadas por comas: transform 200ms, background-color 200ms. Va en .tarjeta."],
    explanation: "transform cambia dónde se dibuja, no el lugar que ocupa: por eso el párrafo queda quieto. Con margin-top negativo toda la página saltaría. Y la transición va en la regla de siempre para que también baje suave.",
    solution: `.tarjeta {
  display: block;
  padding: 20px;
  background: white;
  transition: transform 200ms, background-color 200ms;
}
.tarjeta:hover {
  transform: translateY(-4px);
  background: honeydew;
}`,
    tests: [
      { text: "Sube 4 píxeles", run: "const v = (declared(\".tarjeta:hover\", \"transform\") || declared(\".tarjeta:hover\", \"translate\") || \"\").replace(/\\s/g, \"\");\nreturn /translateY\\(-4px\\)|translate\\(0(?:px)?,-4px\\)|^0(?:px)?-4px$/.test(v);", expected: true },
      { text: "Cambia el fondo", run: "return (declared(\".tarjeta:hover\", \"background-color\") || \"\").trim();", expected: "honeydew" },
      { text: "El cambio dura 200 milisegundos", run: "return [...new Set(style(\".tarjeta\", \"transition-duration\").split(\", \"))];", expected: ["0.2s"] },
      { text: "En las dos cosas", run: "const p = style(\".tarjeta\", \"transition-property\");\nreturn /all/.test(p) || (/transform|translate/.test(p) && /background/.test(p));", expected: true }
    ]
  });
  alterno("css-foco", "css-campo-activo", "¿Dónde estoy escribiendo?", {
    difficulty: "Media",
    description: "Cuando un campo tiene el foco, su borde pasa a ser teal y aparece un contorno sólido de 4 píxeles color paleturquoise, sin separación. El campo no puede cambiar de tamaño al recibirlo.",
    html: "<input placeholder=\"Nombre\">\n<input placeholder=\"Ciudad\">",
    starter: `input {
  display: block;
  width: 240px;
  padding: 12px;
  border: 2px solid silver;
}
`,
    hints: ["El estado es :focus.", "El borde ya existe: basta con cambiar border-color.", "El contorno es outline, que no ocupa espacio. La separación es outline-offset: 0."],
    explanation: "Si engrosaras el borde, el campo crecería y todo lo de abajo saltaría con cada toque. outline se dibuja por fuera sin ocupar lugar. En un campo conviene :focus: también quien toca con el dedo necesita ver dónde escribe.",
    solution: `input {
  display: block;
  width: 240px;
  padding: 12px;
  border: 2px solid silver;
}
input:focus {
  border-color: teal;
  outline: 4px solid paleturquoise;
  outline-offset: 0;
}`,
    tests: [
      { text: "El borde cambia de color", run: "const s = [\"input:focus\", \":focus\", \"input:focus-visible\"].find(x => declared(x, \"border-top-color\"));\nreturn s ? declared(s, \"border-top-color\") : null;", expected: "teal" },
      { text: "El contorno mide 4 píxeles", run: "const s = [\"input:focus\", \":focus\", \"input:focus-visible\"].find(x => declared(x, \"outline-width\"));\nreturn s ? [declared(s, \"outline-width\"), declared(s, \"outline-style\"), declared(s, \"outline-color\")] : null;", expected: ["4px", "solid", "paleturquoise"] },
      { text: "Sin separación", run: "const s = [\"input:focus\", \":focus\", \"input:focus-visible\"].find(x => declared(x, \"outline-offset\"));\nreturn s ? parseFloat(declared(s, \"outline-offset\")) : 0;", expected: 0 },
      { text: "No cambia de tamaño", run: "const antes = { \"border-top-width\": \"2px\", \"padding-top\": \"12px\", width: \"240px\" };\nreturn [\"input:focus\", \":focus\", \"input:focus-visible\"].some(x => Object.keys(antes).some(p => (declared(x, p) || antes[p]) !== antes[p]));", expected: false }
    ]
  });

  // ===== JavaScript =====
  alterno("clase-cuenta", "clase-contrasena", "Una caja con clave", {
    fn: "probarCaja",
    description: "Escribe la clase Caja. Se crea con una clave y empieza cerrada y vacía. abrir(clave) devuelve true y la abre si la clave es correcta; si no, devuelve false. guardar(cosa) la agrega, y contenido() devuelve un array nuevo con lo guardado. Las dos últimas lanzan Error(\"Está cerrada\") si la caja no está abierta. La clave no se puede leer desde fuera: guárdala en un campo privado, con #.\n\nprobarCaja(clave, pasos) ya está escrita: usa tu clase y devuelve qué pasó en cada paso.",
    example: "probarCaja(\"1234\", [[\"guardar\", \"reloj\"], [\"abrir\", \"1234\"], [\"guardar\", \"reloj\"], [\"contenido\"]])\n// [\"Está cerrada\", true, null, [\"reloj\"]]",
    starter: `class Caja {
  // Tu código aquí
}

// No cambies esta función
function probarCaja(clave, pasos) {
  const caja = new Caja(clave);
  return pasos.map(([metodo, dato]) => {
    try { return caja[metodo](dato) ?? null; }
    catch (e) { return e.message; }
  });
}
`,
    hints: ["Un campo privado se declara al principio de la clase: #clave;", "Hacen falta tres: la clave, si está abierta y lo guardado.", "contenido() devuelve [...this.#cosas]: si devolviera el mismo array, desde fuera podrían cambiarlo."],
    explanation: "Con #, el lenguaje impide leer la clave desde fuera: no es solo un acuerdo como el guion bajo. Y devolver una copia protege lo guardado: quien la reciba puede cambiar su copia, no la caja.",
    solution: `class Caja {
  #clave;
  #abierta = false;
  #cosas = [];

  constructor(clave) {
    this.#clave = clave;
  }

  abrir(clave) {
    if (clave !== this.#clave) return false;
    this.#abierta = true;
    return true;
  }

  guardar(cosa) {
    this.#comprobar();
    this.#cosas.push(cosa);
  }

  contenido() {
    this.#comprobar();
    return [...this.#cosas];
  }

  #comprobar() {
    if (!this.#abierta) throw new Error("Está cerrada");
  }
}

// No cambies esta función
function probarCaja(clave, pasos) {
  const caja = new Caja(clave);
  return pasos.map(([metodo, dato]) => {
    try { return caja[metodo](dato) ?? null; }
    catch (e) { return e.message; }
  });
}`,
    rules: [{ type: "require", pattern: "#\\w+", message: "Guarda la clave en un campo privado, con #." }],
    tests: [
      { args: ["1234", [["guardar", "reloj"], ["abrir", "1234"], ["guardar", "reloj"], ["contenido"]]], expected: ["Está cerrada", true, null, ["reloj"]] },
      { args: ["a", [["abrir", "b"], ["contenido"]]], expected: [false, "Está cerrada"] },
      { args: ["a", [["abrir", "a"], ["contenido"]]], expected: [true, []] },
      { args: ["a", [["abrir", "a"], ["guardar", "x"], ["guardar", "y"], ["contenido"]]], expected: [true, null, null, ["x", "y"]] }
    ]
  });
  alterno("leer-ciudad", "leer-telefono", "El primer teléfono", {
    fn: "primerTelefono",
    description: "Escribe primerTelefono(contacto), que devuelve el número del primer teléfono del contacto. Los teléfonos están en contacto.telefonos, un array de objetos con numero. Si falta el contacto, los teléfonos o el número, devuelve \"Sin teléfono\". Un número vacío, \"\", se devuelve tal cual.",
    example: "primerTelefono({ telefonos: [{ numero: \"555-1\" }] }) // \"555-1\"\nprimerTelefono({ telefonos: [] })                    // \"Sin teléfono\"\nprimerTelefono(null)                                 // \"Sin teléfono\"",
    starter: "function primerTelefono(contacto) {\n  // Tu código aquí\n}\n",
    hints: ["?. se detiene y da undefined si lo de la izquierda no existe.", "También sirve con corchetes: lista?.[0]", "Para el valor de reserva usa ??, que solo actúa con null y undefined. Con ||, el texto vacío se perdería."],
    explanation: "Cada ?. es un paso que puede faltar. Sin él, leer algo de undefined corta el programa. ?? completa solo lo que falta de verdad; || también reemplazaría \"\" y 0, que son datos válidos.",
    solution: "function primerTelefono(contacto) {\n  return contacto?.telefonos?.[0]?.numero ?? \"Sin teléfono\";\n}",
    tests: [
      { args: [{ telefonos: [{ numero: "555-1" }, { numero: "555-2" }] }], expected: "555-1" },
      { args: [{ telefonos: [] }], expected: "Sin teléfono" },
      { args: [{}], expected: "Sin teléfono" },
      { args: [null], expected: "Sin teléfono" },
      { args: [{ telefonos: [{}] }], expected: "Sin teléfono" },
      { args: [{ telefonos: [{ numero: "" }] }], expected: "" }
    ]
  });
  alterno("atar", "prestar-metodo", "Un método prestado", {
    fn: "prestar",
    description: "Escribe prestar(objeto, metodo), que devuelve una función. Al llamarla, ejecuta el método que se llama así con objeto como this y los argumentos que reciba. Si después alguien cambia el método en el objeto, la función usa el nuevo. No uses bind.\n\nCada test llama a la función dos veces: la segunda, con el método cambiado.",
    example: "const gato = { nombre: \"Tom\", saluda(x) { return this.nombre + x; } };\nconst f = prestar(gato, \"saluda\");\nf(\"!\") // \"Tom!\"",
    async: true,
    starter: "function prestar(objeto, metodo) {\n  // Tu código aquí\n}\n",
    hints: ["Al escribir const f = gato.saluda, la función pierde a gato: this ya no es él.", "this es lo que está a la izquierda del punto o del corchete al llamar.", "Devuelve una función con ...datos que llame a objeto[metodo](...datos)."],
    explanation: "this no se decide al escribir la función, sino al llamarla: es lo que está antes del punto. Como la llamada se hace cada vez sobre el objeto, también encuentra el método nuevo. bind se habría quedado con el viejo.",
    solution: "function prestar(objeto, metodo) {\n  return (...datos) => objeto[metodo](...datos);\n}",
    rules: [{ type: "forbid", pattern: "\\.bind\\s*\\(", message: "Esta vez, sin bind." }],
    tests: [
      { text: "Conserva a quién pertenece", run: "const gato = { nombre: \"Tom\", saluda(x) { return this.nombre + x; } };\nconst f = prestar(gato, \"saluda\");\nreturn f(\"!\");", expected: "Tom!" },
      { text: "Pasa todos los argumentos", run: "const caja = { base: 10, sumar(a, b, c) { return this.base + a + b + c; } };\nreturn prestar(caja, \"sumar\")(1, 2, 3);", expected: 16 },
      { text: "Lee los datos del momento", run: "const luz = { on: false, ver() { return this.on; } };\nconst f = prestar(luz, \"ver\");\nconst antes = f();\nluz.on = true;\nreturn [antes, f()];", expected: [false, true] },
      { text: "Usa el método nuevo si lo cambian", run: "const x = { n: 1, dar() { return this.n; } };\nconst f = prestar(x, \"dar\");\nx.dar = function () { return this.n * 100; };\nreturn f();", expected: 100 }
    ]
  });

  // ===== DOM =====
  alterno("dom-cargar", "dom-buscar-pais", "Buscar en el servidor", {
    description: "Al enviar el formulario, pide \"/api/paises?q=\" seguido de lo que se escribió, preparado para ir en una dirección. Responde un array de textos. Muestra un li por país. Si el array está vacío, el estado dice \"Sin resultados\"; si algo falla, \"Algo salió mal\". La página no se recarga.",
    html: "<form>\n  <label for=\"q\">País</label>\n  <input id=\"q\" name=\"q\">\n  <button>Buscar</button>\n</form>\n<p id=\"estado\"></p>\n<ul id=\"paises\"></ul>",
    hints: ["Escucha submit en el formulario y evita la recarga con preventDefault().", "encodeURIComponent prepara el texto: un espacio o una & romperían la dirección.", "fetch no falla con un error 500: comprueba respuesta.ok y lanza tú el error."],
    explanation: "Una respuesta vacía no es un error: por eso son dos mensajes. fetch solo rechaza si no hubo respuesta; un 500 es una respuesta, y hay que mirarla. Y todo lo que escribe una persona se prepara antes de ir en una dirección.",
    solution: `const formulario = document.querySelector("form");
const estado = document.querySelector("#estado");
const lista = document.querySelector("#paises");

formulario.addEventListener("submit", async evento => {
  evento.preventDefault();
  const texto = formulario.elements.q.value;
  estado.textContent = "";
  lista.replaceChildren();
  try {
    const respuesta = await fetch("/api/paises?q=" + encodeURIComponent(texto));
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    const paises = await respuesta.json();
    if (!paises.length) estado.textContent = "Sin resultados";
    for (const pais of paises) {
      const li = document.createElement("li");
      li.textContent = pais;
      lista.append(li);
    }
  } catch {
    estado.textContent = "Algo salió mal";
  }
});`,
    previewSetup: "mockFetch(() => ({ body: [\"Perú\", \"Paraguay\"], delay: 400 }));",
    tests: [
      { text: "Muestra lo que responde", run: "mockFetch(() => ({ body: [\"Perú\", \"Paraguay\"] }));\nawait type(\"País\", \"p\");\nawait submit();\nawait wait(30);\nreturn [texts(\"#paises li\"), text(\"#estado\")];", expected: [["Perú", "Paraguay"], ""] },
      { text: "Pregunta por lo que se escribió", run: "let pidio = \"\";\nmockFetch(url => { pidio = String(url); return { body: [] }; });\nawait type(\"País\", \"costa & rica\");\nawait submit();\nawait wait(30);\nreturn pidio.split(\"?q=\")[1];", expected: "costa%20%26%20rica" },
      { text: "Avisa si no hay resultados", run: "mockFetch(() => ({ body: [] }));\nawait type(\"País\", \"zzz\");\nawait submit();\nawait wait(30);\nreturn text(\"#estado\");", expected: "Sin resultados" },
      { text: "Avisa si el servidor falla", run: "mockFetch(() => ({ status: 500, body: [] }));\nawait type(\"País\", \"p\");\nawait submit();\nawait wait(30);\nreturn text(\"#estado\");", expected: "Algo salió mal" },
      { text: "Una búsqueda nueva reemplaza la anterior y su aviso", run: "let lista = [\"Perú\"];\nmockFetch(() => ({ body: lista }));\nawait submit();\nawait wait(30);\nlista = [];\nawait submit();\nawait wait(30);\nlista = [\"Chile\"];\nawait submit();\nawait wait(30);\nreturn [texts(\"#paises li\"), text(\"#estado\")];", expected: [["Chile"], ""] }
    ]
  });
  alterno("dom-formulario", "dom-cupon", "Un cupón con formato", {
    description: "Un cupón es válido si tiene 3 letras y 3 números, como SOL123, sin importar mayúsculas ni los espacios de los lados. Al enviar, el elemento resultado dice \"Cupón SOL123 aplicado\", siempre en mayúsculas, y el campo queda vacío. Si no es válido, dice \"Ese cupón no existe\" y el campo conserva lo escrito.",
    html: "<form>\n  <label for=\"cupon\">Cupón</label>\n  <input id=\"cupon\">\n  <button>Aplicar</button>\n</form>\n<p id=\"resultado\"></p>",
    hints: ["Primero limpia el texto: trim() y toUpperCase().", "Una expresión regular comprueba la forma: /^[A-Z]{3}[0-9]{3}$/.test(texto)", "^ y $ obligan a que sea todo el texto; sin ellos, XXSOL1234 también pasaría."],
    explanation: "Primero se acomoda lo que la persona escribió y después se comprueba: así no se la castiga por un espacio o una minúscula. Y si hay un error, su texto se queda para que lo corrija en vez de escribirlo otra vez.",
    solution: `const campo = document.querySelector("#cupon");
const resultado = document.querySelector("#resultado");

document.querySelector("form").addEventListener("submit", evento => {
  evento.preventDefault();
  const cupon = campo.value.trim().toUpperCase();
  if (!/^[A-Z]{3}[0-9]{3}$/.test(cupon)) {
    resultado.textContent = "Ese cupón no existe";
    return;
  }
  resultado.textContent = "Cupón " + cupon + " aplicado";
  campo.value = "";
});`,
    tests: [
      { text: "Acepta SOL123 y vacía el campo", run: "await type(\"Cupón\", \"SOL123\");\nawait submit();\nreturn [text(\"#resultado\"), value(\"Cupón\")];", expected: ["Cupón SOL123 aplicado", ""] },
      { text: "Con minúsculas y espacios también", run: "await type(\"Cupón\", \"  mar007 \");\nawait submit();\nreturn text(\"#resultado\");", expected: "Cupón MAR007 aplicado" },
      { text: "Rechaza lo que no tiene esa forma", run: "const dijo = [];\nfor (const x of [\"\", \"SOL12\", \"SOL1234\", \"XSOL123\", \"123SOL\"]) {\n  await type(\"Cupón\", x);\n  await submit();\n  dijo.push(text(\"#resultado\"));\n}\nreturn [...new Set(dijo)];", expected: ["Ese cupón no existe"] },
      { text: "Conserva lo escrito si no es válido", run: "await type(\"Cupón\", \"SOL12\");\nawait submit();\nreturn value(\"Cupón\");", expected: "SOL12" }
    ]
  });
  alterno("dom-teclado", "dom-ventana", "Cerrar con Escape", {
    description: "\"Abrir\" muestra la ventana, que empieza oculta con el atributo hidden. Se cierra de dos formas: con el botón \"Cerrar\" o con la tecla Escape. Otras teclas no hacen nada. Al cerrarse, el foco vuelve al botón Abrir.",
    html: "<button id=\"abrir\">Abrir</button>\n<div id=\"ventana\" hidden>\n  <p>¿Seguro?</p>\n  <button id=\"cerrar\">Cerrar</button>\n</div>",
    hints: ["hidden también es una propiedad: ventana.hidden = false la muestra.", "Escucha keydown en document y mira evento.key.", "Escribe una función cerrar() y úsala en los dos casos. Para el foco: abrir.focus()."],
    explanation: "Una sola función para cerrar evita que un camino haga más que el otro. Devolver el foco importa: si no, quien usa el teclado queda al principio de la página después de cada ventana.",
    solution: `const ventana = document.querySelector("#ventana");
const abrir = document.querySelector("#abrir");

function cerrar() {
  ventana.hidden = true;
  abrir.focus();
}

abrir.addEventListener("click", () => {
  ventana.hidden = false;
});
document.querySelector("#cerrar").addEventListener("click", cerrar);
document.addEventListener("keydown", evento => {
  if (evento.key === "Escape" && !ventana.hidden) cerrar();
});`,
    tests: [
      { text: "Abrir la muestra y Cerrar la oculta", run: "const pasos = [has(\"#ventana[hidden]\")];\nawait click(\"Abrir\");\npasos.push(has(\"#ventana[hidden]\"));\nawait click(\"Cerrar\");\npasos.push(has(\"#ventana[hidden]\"));\nreturn pasos;", expected: [true, false, true] },
      { text: "Escape también la cierra", run: "await click(\"Abrir\");\nawait press(\"Escape\");\nreturn has(\"#ventana[hidden]\");", expected: true },
      { text: "Otras teclas no", run: "await click(\"Abrir\");\nawait press(\"a\");\nawait press(\"Enter\");\nreturn has(\"#ventana[hidden]\");", expected: false },
      { text: "El foco vuelve al botón Abrir", run: "await click(\"Abrir\");\nawait press(\"Escape\");\nreturn focused(\"#abrir\");", expected: true }
    ]
  });
  alterno("dom-delegacion", "dom-etiquetas", "Etiquetas que se quitan", {
    description: "Cada etiqueta tiene un botón con una ×. Al tocarlo, se quita solo esa etiqueta y el total se actualiza: \"3 etiquetas\", \"1 etiqueta\" o \"0 etiquetas\". \"Agregar\" crea otra igual con el texto \"nueva\", y también se puede quitar. Usa un solo evento en la lista.",
    html: "<ul id=\"etiquetas\">\n  <li><span>oferta</span> <button>×</button></li>\n  <li><span>nuevo</span> <button>×</button></li>\n  <li><span>envío gratis</span> <button>×</button></li>\n</ul>\n<p id=\"total\">3 etiquetas</p>\n<button id=\"agregar\">Agregar</button>",
    hints: ["Escucha click en #etiquetas: el clic del botón sube hasta la lista.", "evento.target.closest(\"button\") dice si se tocó un botón; si no, no hagas nada.", "Desde el botón, closest(\"li\").remove() quita su etiqueta. El total sale de lista.children.length."],
    explanation: "El clic sube del botón a la lista. Escuchar ahí cubre las etiquetas que hay y las que vengan después; con un evento por botón, las nuevas no responderían. Y contar los li evita llevar una cuenta aparte que se pueda desfasar.",
    solution: `const lista = document.querySelector("#etiquetas");
const total = document.querySelector("#total");

function contar() {
  const n = lista.children.length;
  total.textContent = n + (n === 1 ? " etiqueta" : " etiquetas");
}

lista.addEventListener("click", evento => {
  const boton = evento.target.closest("button");
  if (!boton) return;
  boton.closest("li").remove();
  contar();
});

document.querySelector("#agregar").addEventListener("click", () => {
  const li = document.createElement("li");
  const texto = document.createElement("span");
  const boton = document.createElement("button");
  texto.textContent = "nueva";
  boton.textContent = "×";
  li.append(texto, " ", boton);
  lista.append(li);
  contar();
});`,
    tests: [
      { text: "Quita solo la que se tocó", run: "await click(\"#etiquetas li:nth-child(2) button\");\nreturn [texts(\"#etiquetas span\"), text(\"#total\")];", expected: [["oferta", "envío gratis"], "2 etiquetas"] },
      { text: "Tocar el texto no la quita", run: "await click(\"#etiquetas span\");\nreturn texts(\"#etiquetas span\").length;", expected: 3 },
      { text: "Con una dice «etiqueta»; sin ninguna, 0", run: "const dijo = [];\nfor (let i = 0; i < 3; i++) { await click(\"#etiquetas button\"); dijo.push(text(\"#total\")); }\nreturn dijo;", expected: ["2 etiquetas", "1 etiqueta", "0 etiquetas"] },
      { text: "La nueva también se puede quitar", run: "await click(\"Agregar\");\nconst antes = [text(\"#etiquetas li:last-child span\"), text(\"#etiquetas li:last-child button\"), text(\"#total\")];\nawait click(\"#etiquetas li:last-child button\");\nreturn [antes, text(\"#total\")];", expected: [["nueva", "×", "4 etiquetas"], "3 etiquetas"] }
    ]
  });
  alterno("dom-recordar-tema", "dom-visitas", "Contar las visitas", {
    description: "Cada vez que se carga la página, el elemento visitas dice \"Visitas: 1\", después \"Visitas: 2\", y así. El número se guarda en localStorage con la clave visitas. \"Empezar de nuevo\" borra lo guardado y muestra \"Visitas: 0\".",
    html: "<p id=\"visitas\"></p>\n<button id=\"borrar\">Empezar de nuevo</button>",
    hints: ["localStorage guarda textos: al leer, conviértelo con Number().", "Si no hay nada, getItem da null, y Number(null) es 0.", "Para borrar: localStorage.removeItem(\"visitas\")."],
    explanation: "Todo lo que sale de localStorage es texto. Sin Number, «1» + 1 da «11». removeItem deja la página como la primera vez, sin una clave con un 0 que después haya que interpretar.",
    solution: `const texto = document.querySelector("#visitas");

const visitas = Number(localStorage.getItem("visitas")) + 1;
localStorage.setItem("visitas", visitas);
texto.textContent = "Visitas: " + visitas;

document.querySelector("#borrar").addEventListener("click", () => {
  localStorage.removeItem("visitas");
  texto.textContent = "Visitas: 0";
});`,
    tests: [
      { text: "La primera es la 1", run: "return text(\"#visitas\");", expected: "Visitas: 1" },
      { text: "Suma al recargar", run: "await reload();\nawait reload();\nreturn text(\"#visitas\");", expected: "Visitas: 3" },
      { text: "Empezar de nuevo borra lo guardado", run: "await reload();\nawait click(\"Empezar de nuevo\");\nreturn [text(\"#visitas\"), localStorage.getItem(\"visitas\")];", expected: ["Visitas: 0", null] },
      { text: "Y después vuelve a contar desde 1", run: "await click(\"Empezar de nuevo\");\nawait reload();\nreturn text(\"#visitas\");", expected: "Visitas: 1" }
    ]
  });

  // ===== TypeScript =====
  alterno("ts-url", "ts-saludo-opcional", "Con apodo o sin él", {
    fn: "firmar",
    description: "Escribe firmar(nombre, apodo, puntos). El apodo es opcional: si se pasa, va entre comillas después del nombre. puntos vale 0 si no se indica. Devuelve \"Ana (0)\" o \"Ana \"Rayo\" (12)\".",
    example: "firmar(\"Ana\")             // 'Ana (0)'\nfirmar(\"Ana\", \"Rayo\", 12) // 'Ana \"Rayo\" (12)'",
    starter: "function firmar(nombre, apodo, puntos) {\n  // Agrega los tipos y tu código\n}\n",
    hints: ["Un parámetro que se puede omitir lleva ? antes de los dos puntos.", "El que tiene un valor de reserva no lleva ?: puntos = 0 ya se puede omitir, y TypeScript deduce que es number.", "Con apodo: `${nombre} \"${apodo}\" (${puntos})`"],
    explanation: "Son dos formas de omitir algo. Con ?, dentro puede faltar y tienes que comprobarlo. Con un valor inicial nunca falta: siempre es un número. Usa la segunda cuando exista un valor razonable.",
    solution: "function firmar(nombre: string, apodo?: string, puntos = 0): string {\n  const quien = apodo ? `${nombre} \"${apodo}\"` : nombre;\n  return `${quien} (${puntos})`;\n}",
    typeTests: [
      { text: "Se puede llamar solo con el nombre", code: "firmar(\"Ana\");" },
      { text: "Se puede saltar el apodo", code: "firmar(\"Ana\", undefined, 3);" },
      { text: "Rechaza una llamada sin nombre", code: "firmar();", error: true },
      { text: "Rechaza los puntos como texto", code: "firmar(\"Ana\", \"Rayo\", \"12\");", error: true }
    ],
    tests: [
      { args: ["Ana"], expected: "Ana (0)" },
      { args: ["Ana", "Rayo", 12], expected: "Ana \"Rayo\" (12)" },
      { args: ["Leo", "Sol"], expected: "Leo \"Sol\" (0)" }
    ]
  });
  alterno("ts-mayor", "ts-buscar-usuario", "Puede que no esté", {
    fn: "correoDe",
    difficulty: "Media",
    description: "Dado el tipo Usuario, escribe correoDe(usuarios, id), que devuelve el correo del usuario con ese id. Si no hay ninguno, o no tiene correo, devuelve undefined. No uses ! ni as.",
    example: "correoDe([{ id: 1, correo: \"ana@mail.com\" }], 1) // \"ana@mail.com\"\ncorreoDe([], 1)                                  // undefined",
    starter: "type Usuario = { id: number; correo?: string };\n\nfunction correoDe(usuarios, id) {\n  // Agrega los tipos y tu código\n}\n",
    hints: ["find devuelve el elemento o undefined, y TypeScript te obliga a tenerlo en cuenta.", "Con ?. lees el correo solo si hay usuario.", "El tipo del resultado es string | undefined."],
    explanation: "Escribir string | undefined le pasa el aviso a quien use la función: no podrá tratarlo como texto sin comprobarlo. ! le dice al compilador «confía en mí» y ahí es donde nacen los errores en marcha.",
    solution: "type Usuario = { id: number; correo?: string };\n\nfunction correoDe(usuarios: Usuario[], id: number): string | undefined {\n  return usuarios.find(u => u.id === id)?.correo;\n}",
    rules: [{ type: "forbid", pattern: "\\)!|\\bas\\s+(?!const)", message: "Sin ! ni as: comprueba si falta." }],
    typeTests: [
      { text: "Devuelve texto o undefined", code: "const x: Igual<ReturnType<typeof correoDe>, string | undefined> = true;" },
      { text: "Obliga a comprobar antes de usarlo", code: "correoDe([], 1).toUpperCase();", error: true },
      { text: "Rechaza un id como texto", code: "correoDe([], \"1\");", error: true }
    ],
    tests: [
      { args: [[{ id: 1, correo: "ana@mail.com" }, { id: 2 }], 1], expected: "ana@mail.com" },
      { args: [[{ id: 1, correo: "ana@mail.com" }, { id: 2, correo: "leo@mail.com" }], 2], expected: "leo@mail.com" },
      { args: [[{ id: 2 }], 2], expected: undefined },
      { args: [[], 1], expected: undefined }
    ]
  });
  alterno("ts-estado", "ts-prioridad", "Ordenar por prioridad", {
    fn: "masUrgente",
    description: "Crea el enum Prioridad con Baja = 1, Media = 2 y Alta = 3. Escribe masUrgente(prioridades), que recibe una lista de prioridades y devuelve la más alta. Con la lista vacía, devuelve Prioridad.Baja.",
    example: "masUrgente([Prioridad.Baja, Prioridad.Alta]) // Prioridad.Alta, que es 3\nmasUrgente([])                                // Prioridad.Baja, que es 1",
    starter: "// Crea aquí el enum Prioridad\n\nfunction masUrgente(prioridades) {\n  // Agrega los tipos y tu código\n}\n",
    hints: ["Los valores del enum son números: se pueden comparar con >.", "El parámetro es Prioridad[] y el resultado, Prioridad.", "Empieza en Prioridad.Baja y recorre la lista quedándote con la mayor."],
    explanation: "Cuando el orden importa, un enum con números permite comparar. El nombre evita el número suelto: Prioridad.Alta se entiende y un 3 no. Si solo hace falta distinguir, los textos son más claros al depurar.",
    solution: "enum Prioridad {\n  Baja = 1,\n  Media = 2,\n  Alta = 3\n}\n\nfunction masUrgente(prioridades: Prioridad[]): Prioridad {\n  let mayor = Prioridad.Baja;\n  for (const p of prioridades) if (p > mayor) mayor = p;\n  return mayor;\n}",
    typeTests: [
      { text: "Acepta una lista de prioridades", code: "masUrgente([Prioridad.Baja, Prioridad.Media, Prioridad.Alta]);" },
      { text: "Devuelve una Prioridad", code: "const x: Igual<ReturnType<typeof masUrgente>, Prioridad> = true;" },
      { text: "Rechaza un nombre como texto", code: "masUrgente([\"Alta\"]);", error: true }
    ],
    tests: [
      { args: [[1, 3, 2]], expected: 3 },
      { args: [[1, 2]], expected: 2 },
      { args: [[3, 1]], expected: 3 },
      { args: [[]], expected: 1 }
    ]
  });
  alterno("ts-exhaustivo", "ts-pago", "Cobrar de tres formas", {
    fn: "comision",
    description: "Dado el tipo Pago, escribe comision(pago): 0 si es efectivo, el 3 % del monto si es tarjeta y 1 fijo si es transferencia. Usa un switch con una comprobación de tipo never en default, para que TypeScript avise si alguien agrega otra forma de pago.",
    example: "comision({ forma: \"tarjeta\", monto: 200 }) // 6\ncomision({ forma: \"efectivo\" })            // 0",
    starter: "type Pago =\n  | { forma: \"efectivo\" }\n  | { forma: \"tarjeta\"; monto: number }\n  | { forma: \"transferencia\"; banco: string };\n\nfunction comision(pago) {\n  // Agrega los tipos y tu código\n}\n",
    hints: ["Dentro de cada case, TypeScript ya sabe de qué forma de pago se trata y qué datos tiene.", "Después de los tres casos no queda ninguno: ahí pago es de tipo never.", "En default: const nunca: never = pago; return nunca;"],
    explanation: "never es «esto no puede pasar». Si agregas una cuarta forma y olvidas su case, en default pago ya no es never y el código no compila: el aviso llega al escribir, no cuando un cliente intenta pagar.",
    solution: "type Pago =\n  | { forma: \"efectivo\" }\n  | { forma: \"tarjeta\"; monto: number }\n  | { forma: \"transferencia\"; banco: string };\n\nfunction comision(pago: Pago): number {\n  switch (pago.forma) {\n    case \"efectivo\":\n      return 0;\n    case \"tarjeta\":\n      return pago.monto * 3 / 100;\n    case \"transferencia\":\n      return 1;\n    default: {\n      const nunca: never = pago;\n      return nunca;\n    }\n  }\n}",
    rules: [{ type: "require", pattern: ":\\s*never\\b|satisfies\\s+never\\b", message: "Comprueba en default que no falte ningún caso, con el tipo never." }],
    typeTests: [
      { text: "Acepta las tres formas", code: "comision({ forma: \"efectivo\" }); comision({ forma: \"tarjeta\", monto: 1 }); comision({ forma: \"transferencia\", banco: \"x\" });" },
      { text: "Rechaza una tarjeta sin monto", code: "comision({ forma: \"tarjeta\" });", error: true },
      { text: "Rechaza una forma desconocida", code: "comision({ forma: \"cheque\" });", error: true }
    ],
    tests: [
      { args: [{ forma: "efectivo" }], expected: 0 },
      { args: [{ forma: "tarjeta", monto: 200 }], expected: 6 },
      { args: [{ forma: "transferencia", banco: "Sur" }], expected: 1 }
    ]
  });
  alterno("ts-implements", "ts-descuentos", "Dos descuentos y un contrato", {
    fn: "mejorPrecio",
    description: "Dada la interfaz Descuento, escribe dos clases que la cumplan con implements: Porcentaje, que se crea con un número y quita ese tanto por ciento, y Fijo, que quita una cantidad sin bajar nunca de 0.\n\nDespués escribe mejorPrecio(precio, descuentos), que recibe una lista de [tipo, valor], donde tipo es \"porcentaje\" o \"fijo\", y devuelve el precio más bajo que se consigue con uno solo de ellos. Sin descuentos, devuelve el precio.",
    example: "mejorPrecio(100, [[\"porcentaje\", 10], [\"fijo\", 25]]) // 75\nmejorPrecio(100, [])                                // 100",
    starter: "interface Descuento {\n  aplicar(precio: number): number;\n}\n\n// Escribe aquí las clases Porcentaje y Fijo\n\nfunction mejorPrecio(precio, descuentos) {\n  // Agrega los tipos y tu código\n}\n",
    hints: ["class Porcentaje implements Descuento { … }: el compilador revisa que tenga aplicar con los tipos correctos.", "constructor(private valor: number) {} guarda el dato en una línea.", "Convierte cada pareja en un Descuento y, a partir de ahí, llama a aplicar sin preguntar de cuál se trata. El tipo de la lista es [\"porcentaje\" | \"fijo\", number][]."],
    explanation: "implements es una promesa que el compilador comprueba. Después de crear cada descuento, el resto del código solo conoce el contrato: agregar un «dos por uno» sería otra clase, sin tocar la búsqueda del mejor.",
    solution: "interface Descuento {\n  aplicar(precio: number): number;\n}\n\nclass Porcentaje implements Descuento {\n  constructor(private valor: number) {}\n\n  aplicar(precio: number): number {\n    return precio - precio * this.valor / 100;\n  }\n}\n\nclass Fijo implements Descuento {\n  constructor(private monto: number) {}\n\n  aplicar(precio: number): number {\n    return Math.max(0, precio - this.monto);\n  }\n}\n\nfunction mejorPrecio(precio: number, descuentos: [\"porcentaje\" | \"fijo\", number][]): number {\n  const lista: Descuento[] = descuentos.map(([tipo, valor]) =>\n    tipo === \"fijo\" ? new Fijo(valor) : new Porcentaje(valor));\n  return Math.min(precio, ...lista.map(d => d.aplicar(precio)));\n}",
    rules: [{ type: "require", pattern: "implements\\s+Descuento[^]*implements\\s+Descuento", message: "Las dos clases tienen que cumplir el contrato con implements Descuento." }],
    typeTests: [
      { text: "Las dos sirven donde se pide un Descuento", code: "const d: Descuento[] = [new Porcentaje(10), new Fijo(5)];" },
      { text: "Rechaza un valor como texto", code: "new Porcentaje(\"10\");", error: true },
      { text: "Rechaza un tipo de descuento desconocido", code: "mejorPrecio(100, [[\"regalo\", 1]]);", error: true }
    ],
    tests: [
      { args: [100, [["porcentaje", 10], ["fijo", 25]]], expected: 75 },
      { args: [200, [["porcentaje", 50], ["fijo", 25]]], expected: 100 },
      { args: [10, [["fijo", 25]]], expected: 0 },
      { args: [100, []], expected: 100 },
      { args: [100, [["porcentaje", 0]]], expected: 100 }
    ]
  });
  alterno("ts-semaforo", "ts-direccion", "Girar a la derecha", {
    fn: "girar",
    description: "Crea el tipo Direccion, que solo puede ser \"norte\", \"este\", \"sur\" u \"oeste\". Escribe girar(direccion), que devuelve hacia dónde miras después de girar a la derecha.",
    example: "girar(\"norte\") // \"este\"\ngirar(\"oeste\") // \"norte\"",
    starter: "// Crea aquí el tipo Direccion\n\nfunction girar(direccion) {\n  // Agrega los tipos y tu código\n}\n",
    hints: ["Un tipo con valores exactos se escribe con textos unidos por |.", "Un objeto puede decir qué sigue a cada una: { norte: \"este\", … }", "Su tipo es Record<Direccion, Direccion>: así TypeScript avisa si falta una."],
    explanation: "Con string, un «Norte» mal escrito fallaría en silencio. Con textos exactos, el editor te los sugiere y el error aparece al escribir. Record además comprueba que estén las cuatro.",
    solution: "type Direccion = \"norte\" | \"este\" | \"sur\" | \"oeste\";\n\nfunction girar(direccion: Direccion): Direccion {\n  const derecha: Record<Direccion, Direccion> = {\n    norte: \"este\",\n    este: \"sur\",\n    sur: \"oeste\",\n    oeste: \"norte\"\n  };\n  return derecha[direccion];\n}",
    typeTests: [
      { text: "El tipo tiene esos cuatro valores", code: "const x: Igual<Direccion, \"norte\" | \"este\" | \"sur\" | \"oeste\"> = true;" },
      { text: "Se puede girar dos veces", code: "girar(girar(\"sur\"));" },
      { text: "Rechaza una dirección que no existe", code: "girar(\"arriba\");", error: true }
    ],
    tests: [
      { args: ["norte"], expected: "este" },
      { args: ["este"], expected: "sur" },
      { args: ["sur"], expected: "oeste" },
      { args: ["oeste"], expected: "norte" }
    ]
  });
  alterno("ts-min-max", "ts-partir-nombre", "Partir en dos", {
    fn: "partir",
    description: "Escribe partir(texto, separador), que corta el texto en el primer separador y devuelve siempre dos textos: lo de antes y lo de después. Si no aparece, el segundo es \"\". El resultado tiene que ser una tupla, no un array cualquiera.",
    example: "partir(\"color: rojo: claro\", \": \") // [\"color\", \"rojo: claro\"]\npartir(\"nada\", \":\")                // [\"nada\", \"\"]",
    starter: "function partir(texto, separador) {\n  // Agrega los tipos y tu código\n}\n",
    hints: ["split cortaría en todos: busca el primero con indexOf.", "Si indexOf da -1, no hay separador.", "Una tupla de dos textos se escribe [string, string]."],
    explanation: "string[] dice «cualquier cantidad de textos»: al leer el tercero, TypeScript no se quejaría. [string, string] promete que son dos, así que se puede escribir const [clave, valor] = partir(…) sin dudas.",
    solution: "function partir(texto: string, separador: string): [string, string] {\n  const i = texto.indexOf(separador);\n  if (i === -1) return [texto, \"\"];\n  return [texto.slice(0, i), texto.slice(i + separador.length)];\n}",
    typeTests: [
      { text: "Devuelve una tupla de dos textos", code: "const x: Igual<ReturnType<typeof partir>, [string, string]> = true;" },
      { text: "Rechaza leer un tercero", code: "partir(\"a\", \"b\")[2];", error: true },
      { text: "Rechaza un número", code: "partir(12, \":\");", error: true }
    ],
    tests: [
      { args: ["color: rojo: claro", ": "], expected: ["color", "rojo: claro"] },
      { args: ["nada", ":"], expected: ["nada", ""] },
      { args: ["=1", "="], expected: ["", "1"] },
      { args: ["a--b", "--"], expected: ["a", "b"] }
    ]
  });
  alterno("ts-contar", "ts-traducir", "Un diccionario de verdad", {
    fn: "traducir",
    description: "Escribe traducir(palabras, diccionario). El diccionario es un objeto que va de texto a texto. Devuelve un array con la traducción de cada palabra, o \"(sin traducir)\" si no está. Escribe el tipo del diccionario con Record.",
    example: "traducir([\"sol\", \"mar\"], { sol: \"sun\" }) // [\"sun\", \"(sin traducir)\"]",
    starter: "function traducir(palabras, diccionario) {\n  // Agrega los tipos y tu código\n}\n",
    hints: ["Record<string, string> es un objeto con claves y valores de texto.", "Al leer una clave que no está, el valor es undefined.", "diccionario[palabra] ?? \"(sin traducir)\""],
    explanation: "Record sirve cuando no conoces las claves de antemano, solo de qué tipo son. Ojo: Record<string, string> promete que siempre hay un texto y no es cierto; por eso el valor de reserva sigue haciendo falta.",
    solution: "function traducir(palabras: string[], diccionario: Record<string, string>): string[] {\n  return palabras.map(p => diccionario[p] ?? \"(sin traducir)\");\n}",
    rules: [{ type: "require", pattern: "\\bRecord\\s*<", message: "Escribe el tipo del diccionario con Record." }],
    typeTests: [
      { text: "Acepta cualquier diccionario de textos", code: "traducir([\"a\"], { a: \"b\", c: \"d\" });" },
      { text: "Devuelve una lista de textos", code: "const x: Igual<ReturnType<typeof traducir>, string[]> = true;" },
      { text: "Rechaza valores que no son texto", code: "traducir([\"a\"], { a: 1 });", error: true }
    ],
    tests: [
      { args: [["sol", "mar"], { sol: "sun" }], expected: ["sun", "(sin traducir)"] },
      { args: [[], { sol: "sun" }], expected: [] },
      { args: [["pan", "sol", "pan"], { sol: "sun", pan: "bread" }], expected: ["bread", "sun", "bread"] },
      { args: [["vacía"], { "vacía": "" }], expected: [""] }
    ]
  });
  alterno("ts-solo-lectura-total", "ts-tal-vez", "Puede faltar cualquiera", {
    fn: "completar",
    difficulty: "Difícil",
    description: "Escribe el tipo ConFaltantes<T>: las mismas propiedades que T, pero cada una puede ser también null. No uses tipos ya hechos como Partial.\n\nDespués escribe completar(datos, base), que devuelve un objeto como base, con los valores de datos que no son null.",
    example: "completar({ titulo: null, paginas: 90 }, { titulo: \"Sin título\", paginas: 0 })\n// { titulo: \"Sin título\", paginas: 90 }",
    starter: "// Escribe aquí el tipo ConFaltantes<T>\n\nfunction completar<T extends object>(datos: ConFaltantes<T>, base: T): T {\n  // Tu código aquí\n}\n",
    hints: ["Un tipo que recorre las propiedades de otro: { [K in keyof T]: … }", "T[K] es el tipo que tenía esa propiedad; agrégale | null.", "En la función, copia base y recorre las claves con for (const k in datos), cambiando solo lo que no es null."],
    explanation: "[K in keyof T] repite la misma idea para cada propiedad, como un map para tipos. Si mañana base tiene una más, ConFaltantes ya la incluye. Así están hechos Partial y Readonly por dentro.",
    solution: "type ConFaltantes<T> = { [K in keyof T]: T[K] | null };\n\nfunction completar<T extends object>(datos: ConFaltantes<T>, base: T): T {\n  const resultado = { ...base };\n  for (const clave in datos) {\n    const valor = datos[clave];\n    if (valor !== null) resultado[clave] = valor;\n  }\n  return resultado;\n}",
    rules: [{ type: "require", pattern: "\\bin\\s+keyof\\b", message: "Recorre las propiedades de T con [K in keyof T]." }],
    typeTests: [
      { text: "Agrega null a cada propiedad", code: "const x: Igual<ConFaltantes<{ a: number; b: string }>, { a: number | null; b: string | null }> = true;" },
      { text: "Acepta datos con null", code: "completar({ a: null, b: \"x\" }, { a: 1, b: \"y\" });" },
      { text: "Rechaza si falta una propiedad", code: "const d: ConFaltantes<{ a: number; b: string }> = { a: null };", error: true }
    ],
    tests: [
      { args: [{ titulo: null, paginas: 90 }, { titulo: "Sin título", paginas: 0 }], expected: { titulo: "Sin título", paginas: 90 } },
      { args: [{ a: 0, b: "" }, { a: 5, b: "x" }], expected: { a: 0, b: "" } },
      { args: [{ a: null, b: null }, { a: 1, b: 2 }], expected: { a: 1, b: 2 } }
    ]
  });
  alterno("ts-a-lista", "ts-sin-nulos", "Quitar lo que falta", {
    fn: "limpiar",
    difficulty: "Difícil",
    description: "Escribe el tipo SinNulos<T>: si T es null o undefined, desaparece; si no, queda igual. No uses NonNullable. Después escribe limpiar(lista), que devuelve otra lista sin null ni undefined, con el tipo ya limpio.",
    example: "limpiar([1, null, 0, undefined]) // [1, 0], de tipo number[]",
    starter: "// Escribe aquí el tipo SinNulos<T>\n\nfunction limpiar<T>(lista: T[]) {\n  // Agrega el tipo del resultado y tu código\n}\n",
    hints: ["Un tipo condicional pregunta: T extends algo ? uno : otro", "Para que un tipo desaparezca de una unión, se devuelve never.", "En filter, usa una función que estrecha el tipo: (x): x is SinNulos<T> & T => x != null, o un bucle con as SinNulos<T>."],
    explanation: "Con una unión, el tipo condicional se aplica a cada parte: string | null se separa, null pasa a never y queda string. never dentro de una unión no suma nada: por eso sirve para quitar.",
    solution: "type SinNulos<T> = T extends null | undefined ? never : T;\n\nfunction limpiar<T>(lista: T[]): SinNulos<T>[] {\n  const limpia: SinNulos<T>[] = [];\n  for (const x of lista) if (x != null) limpia.push(x as SinNulos<T>);\n  return limpia;\n}",
    rules: [{ type: "forbid", pattern: "\\bNonNullable\\b", message: "Escribe tú el tipo, sin NonNullable." }],
    typeTests: [
      { text: "Quita null y undefined de una unión", code: "const x: Igual<SinNulos<string | null | undefined>, string> = true;" },
      { text: "No cambia lo que no los tiene", code: "const x: Igual<SinNulos<number | boolean>, number | boolean> = true;" },
      { text: "El resultado ya se puede usar", code: "const n: number[] = limpiar([1, null, 2]);" },
      { text: "Rechaza mezclar tipos", code: "const n: number[] = limpiar([\"a\", null]);", error: true }
    ],
    tests: [
      { args: [[1, null, 0, undefined]], expected: [1, 0] },
      { args: [["", null, "a", false]], expected: ["", "a", false] },
      { args: [[]], expected: [] },
      { args: [[null]], expected: [] }
    ]
  });

  // ===== React =====
  alterno("rx-limite", "rx-limite-mensaje", "Un límite con mensaje propio", {
    fn: "Protegido",
    description: "Escribe la clase Protegido. Si lo que tiene dentro falla al dibujarse, muestra lo que reciba en la prop respaldo; además, avisa llamando a la prop alFallar con el mensaje del error, una sola vez. Si no falla nada, muestra sus children.",
    example: "<Protegido respaldo={<p>Mapa no disponible</p>} alFallar={anotar}>\n  <Mapa />\n</Protegido>",
    starter: "import { Component } from \"react\";\n\nexport default class Protegido extends Component {\n  // Tu código aquí\n\n  render() {\n    return this.props.children;\n  }\n}\n",
    hints: ["Son dos métodos: uno cambia lo que se ve y el otro avisa.", "static getDerivedStateFromError() devuelve el estado nuevo.", "componentDidCatch(error) se ejecuta después: ahí va this.props.alFallar(error.message)."],
    explanation: "Se separan porque getDerivedStateFromError se usa mientras se dibuja y no debe hacer nada más que calcular. componentDidCatch corre después, y ahí sí se puede anotar el error o enviarlo a un servidor.",
    solution: "import { Component } from \"react\";\n\nexport default class Protegido extends Component {\n  state = { fallo: false };\n\n  static getDerivedStateFromError() {\n    return { fallo: true };\n  }\n\n  componentDidCatch(error) {\n    this.props.alFallar(error.message);\n  }\n\n  render() {\n    return this.state.fallo ? this.props.respaldo : this.props.children;\n  }\n}",
    preview: "React.createElement(function Prueba() {\n  const Roto = () => { throw new Error(\"roto\"); };\n  return <Protegido respaldo={<p>Mapa no disponible</p>} alFallar={() => {}}><Roto /></Protegido>;\n})",
    tests: [
      { text: "Sin errores, muestra lo de dentro", run: "await render(<Protegido respaldo={<i>No</i>} alFallar={() => {}}><p>Mapa</p></Protegido>);\nreturn content();", expected: "Mapa" },
      { text: "Con un error, muestra el respaldo", run: "const Roto = () => { throw new Error(\"x\"); };\nawait render(<Protegido respaldo={<p>Mapa no disponible</p>} alFallar={() => {}}><Roto /></Protegido>);\nreturn text(\"p\");", expected: "Mapa no disponible" },
      { text: "Avisa una vez con el mensaje", run: "const dijo = [];\nconst Roto = () => { throw new Error(\"sin señal\"); };\nawait render(<Protegido respaldo={<p>No</p>} alFallar={m => dijo.push(m)}><Roto /></Protegido>);\nreturn dijo;", expected: ["sin señal"] },
      { text: "Lo de fuera sigue en pantalla", run: "const Roto = () => { throw new Error(\"x\"); };\nawait render(<><h1>Viaje</h1><Protegido respaldo={<p>No</p>} alFallar={() => {}}><Roto /></Protegido></>);\nreturn text(\"h1\");", expected: "Viaje" }
    ]
  });
  alterno("rx-foco", "rx-seleccionar-codigo", "Escribir y volver a empezar", {
    fn: "Contrasena",
    description: "Escribe Contrasena, con un input de placeholder \"Código\" y un botón \"Borrar\". El cursor está en el campo desde el principio. Al tocar Borrar, el campo queda vacío y el cursor vuelve a él. No uses autoFocus.",
    example: "<Contrasena />\n// [Código      ] [Borrar]",
    starter: "import { useEffect, useRef, useState } from \"react\";\n\nexport default function Contrasena() {\n  // Tu código aquí\n}\n",
    hints: ["useRef te da el elemento de verdad: campo.current.", "Al dibujar todavía no existe. Para el foco inicial usa un efecto con [].", "Borrar hace dos cosas: setCodigo(\"\") y campo.current.focus()."],
    explanation: "El foco no es un dato que se pinte: es una orden al elemento. Por eso no sale del estado, sino de una ref, y se da después de dibujar, cuando el campo ya existe.",
    solution: "import { useEffect, useRef, useState } from \"react\";\n\nexport default function Contrasena() {\n  const [codigo, setCodigo] = useState(\"\");\n  const campo = useRef(null);\n\n  useEffect(() => {\n    campo.current.focus();\n  }, []);\n\n  function borrar() {\n    setCodigo(\"\");\n    campo.current.focus();\n  }\n\n  return (\n    <div>\n      <input ref={campo} placeholder=\"Código\" value={codigo} onChange={e => setCodigo(e.target.value)} />\n      <button onClick={borrar}>Borrar</button>\n    </div>\n  );\n}",
    rules: [{ type: "forbid", pattern: "\\bautoFocus\\b", message: "Hazlo con una ref, sin autoFocus." }],
    preview: "<Contrasena />",
    tests: [
      { text: "El cursor empieza en el campo", run: "await render(<Contrasena />);\nreturn focused(\"input\");", expected: true },
      { text: "Se puede escribir", run: "await render(<Contrasena />);\nawait type(\"Código\", \"123\");\nreturn value(\"Código\");", expected: "123" },
      { text: "Borrar lo vacía y devuelve el cursor", run: "await render(<><Contrasena /><input id=\"otro\" /></>);\nawait type(\"Código\", \"123\");\ndocument.querySelector(\"#otro\").focus();\nawait click(\"Borrar\");\nreturn [value(\"Código\"), focused(\"input\")];", expected: ["", true] }
    ]
  });
  alterno("rx-reductor", "rx-marcador", "Un marcador de partido", {
    fn: "Marcador",
    description: "Escribe la función reductor(estado, accion) y el componente Marcador, que la usa con useReducer. El estado es { local, visita }, los dos en 0. Las acciones son { tipo: \"gol\", equipo }, que suma 1 a ese equipo, y { tipo: \"reiniciar\" }. El componente muestra \"0 - 0\" en un p y los botones \"Gol local\", \"Gol visita\" y \"Reiniciar\".",
    example: "reductor({ local: 1, visita: 0 }, { tipo: \"gol\", equipo: \"visita\" })\n// { local: 1, visita: 1 }",
    starter: "import { useReducer } from \"react\";\n\nconst INICIAL = { local: 0, visita: 0 };\n\nfunction reductor(estado, accion) {\n  // Tu código aquí\n}\n\nexport default function Marcador() {\n  // Tu código aquí\n}\n",
    hints: ["reductor recibe el estado y una acción, y devuelve el estado nuevo sin tocar el anterior.", "El nombre del equipo sirve de clave: { ...estado, [accion.equipo]: … }", "const [estado, enviar] = useReducer(reductor, INICIAL);"],
    explanation: "El componente dice qué pasó («gol de la visita») y reductor decide qué cambia. Toda la lógica queda en una función sin React, que se puede probar sola. Devolver un objeto nuevo es lo que le avisa a React que hay algo que dibujar.",
    solution: "import { useReducer } from \"react\";\n\nconst INICIAL = { local: 0, visita: 0 };\n\nfunction reductor(estado, accion) {\n  switch (accion.tipo) {\n    case \"gol\":\n      return { ...estado, [accion.equipo]: estado[accion.equipo] + 1 };\n    case \"reiniciar\":\n      return INICIAL;\n    default:\n      return estado;\n  }\n}\n\nexport default function Marcador() {\n  const [estado, enviar] = useReducer(reductor, INICIAL);\n\n  return (\n    <div>\n      <p>{estado.local} - {estado.visita}</p>\n      <button onClick={() => enviar({ tipo: \"gol\", equipo: \"local\" })}>Gol local</button>\n      <button onClick={() => enviar({ tipo: \"gol\", equipo: \"visita\" })}>Gol visita</button>\n      <button onClick={() => enviar({ tipo: \"reiniciar\" })}>Reiniciar</button>\n    </div>\n  );\n}",
    rules: [{ type: "require", pattern: "\\buseReducer\\s*\\(", message: "Usa useReducer en el componente." }],
    preview: "<Marcador />",
    tests: [
      { text: "Empieza 0 - 0", run: "await render(<Marcador />);\nreturn text(\"p\");", expected: "0 - 0" },
      { text: "Cuenta los goles de cada equipo", run: "await render(<Marcador />);\nawait click(\"Gol local\");\nawait click(\"Gol visita\");\nawait click(\"Gol local\");\nreturn text(\"p\");", expected: "2 - 1" },
      { text: "Reiniciar vuelve a cero", run: "await render(<Marcador />);\nawait click(\"Gol visita\");\nawait click(\"Reiniciar\");\nreturn text(\"p\");", expected: "0 - 0" }
    ]
  });
  alterno("rx-tema", "rx-moneda", "La moneda de toda la tienda", {
    fn: "Tienda",
    description: "Usa el contexto Moneda para que cada Precio sepa qué moneda mostrar sin recibirla por props. Tienda guarda \"USD\" en su estado, muestra los productos Pan (2) y Miel (15) y tiene un botón \"Ver en PEN\", que cambia la moneda para todos. Precio muestra el valor y la moneda: \"2 USD\". No hay que convertir los valores.",
    example: "<Tienda />\n// Pan: 2 USD\n// Miel: 15 USD\n// [Ver en PEN]",
    starter: "import { createContext, useContext, useState } from \"react\";\n\nconst Moneda = createContext(\"USD\");\n\nfunction Precio({ valor }) {\n  // Lee la moneda y muéstrala en un strong\n}\n\n// No cambies este componente\nfunction Producto({ nombre, valor }) {\n  return <li>{nombre}: <Precio valor={valor} /></li>;\n}\n\nexport default function Tienda() {\n  // Tu código aquí\n}\n",
    hints: ["En Precio: const moneda = useContext(Moneda);", "Tienda envuelve todo con <Moneda.Provider value={moneda}>.", "Al cambiar el estado cambia value, y todos los que lo leen se vuelven a dibujar."],
    explanation: "Producto no menciona la moneda, y así debe ser: solo la conocen quien la decide y quien la muestra. El contexto conviene para datos que muchos leen y pocos cambian, como el idioma, el tema o la moneda.",
    solution: "import { createContext, useContext, useState } from \"react\";\n\nconst Moneda = createContext(\"USD\");\n\nfunction Precio({ valor }) {\n  const moneda = useContext(Moneda);\n  return <strong>{valor} {moneda}</strong>;\n}\n\n// No cambies este componente\nfunction Producto({ nombre, valor }) {\n  return <li>{nombre}: <Precio valor={valor} /></li>;\n}\n\nexport default function Tienda() {\n  const [moneda, setMoneda] = useState(\"USD\");\n\n  return (\n    <Moneda.Provider value={moneda}>\n      <ul>\n        <Producto nombre=\"Pan\" valor={2} />\n        <Producto nombre=\"Miel\" valor={15} />\n      </ul>\n      <button onClick={() => setMoneda(\"PEN\")}>Ver en PEN</button>\n    </Moneda.Provider>\n  );\n}",
    rules: [{ type: "require", pattern: "\\buseContext\\s*\\(|\\buse\\s*\\(\\s*Moneda", message: "Lee la moneda con useContext." }],
    preview: "<Tienda />",
    tests: [
      { text: "Empieza en USD", run: "await render(<Tienda />);\nreturn texts(\"li\");", expected: ["Pan: 2 USD", "Miel: 15 USD"] },
      { text: "El botón la cambia en todos", run: "await render(<Tienda />);\nawait click(\"Ver en PEN\");\nreturn texts(\"strong\");", expected: ["2 PEN", "15 PEN"] }
    ]
  });
  alterno("rx-carpetas", "rx-comentarios", "Respuestas dentro de respuestas", {
    fn: "Comentario",
    description: "Un comentario tiene id, texto y respuestas, que son otros comentarios. Escribe Comentario, que recibe la prop comentario y muestra su texto en un p y, si hay respuestas, una ul con un li por cada una, usando el propio Comentario. Sin respuestas no hay ul.",
    example: "<Comentario comentario={{ id: 1, texto: \"Hola\", respuestas: [{ id: 2, texto: \"¿Qué tal?\", respuestas: [] }] }} />",
    starter: "export default function Comentario({ comentario }) {\n  // Tu código aquí\n}\n",
    hints: ["Un componente puede usarse a sí mismo, como una función recursiva.", "El caso que termina es el comentario sin respuestas.", "respuestas.map(r => <li key={r.id}><Comentario comentario={r} /></li>)"],
    explanation: "Los datos tienen la misma forma en cada nivel y el componente también. No importa cuántos niveles haya: cada Comentario se ocupa de su texto y le pasa lo demás a otro igual.",
    solution: "export default function Comentario({ comentario }) {\n  const { texto, respuestas } = comentario;\n  return (\n    <>\n      <p>{texto}</p>\n      {respuestas.length > 0 && (\n        <ul>\n          {respuestas.map(r => (\n            <li key={r.id}><Comentario comentario={r} /></li>\n          ))}\n        </ul>\n      )}\n    </>\n  );\n}",
    preview: "<Comentario comentario={{ id: 1, texto: \"¿Alguien fue al concierto?\", respuestas: [{ id: 2, texto: \"Sí, estuvo muy bien\", respuestas: [{ id: 3, texto: \"¿Tocaron la nueva?\", respuestas: [] }] }, { id: 4, texto: \"No pude\", respuestas: [] }] }} />",
    tests: [
      { text: "Sin respuestas, solo el texto", run: "await render(<Comentario comentario={{ id: 1, texto: \"Hola\", respuestas: [] }} />);\nreturn [texts(\"p\"), has(\"ul\")];", expected: [["Hola"], false] },
      { text: "Las respuestas van en una lista", run: "await render(<Comentario comentario={{ id: 1, texto: \"A\", respuestas: [{ id: 2, texto: \"B\", respuestas: [] }, { id: 3, texto: \"C\", respuestas: [] }] }} />);\nreturn texts(\"li > p\");", expected: ["B", "C"] },
      { text: "Con tres niveles", run: "await render(<Comentario comentario={{ id: 1, texto: \"A\", respuestas: [{ id: 2, texto: \"B\", respuestas: [{ id: 3, texto: \"C\", respuestas: [] }] }] }} />);\nreturn [texts(\"p\"), text(\"li li p\")];", expected: [["A", "B", "C"], "C"] },
      { text: "Sin avisos por la key", run: "await render(<Comentario comentario={{ id: 1, texto: \"A\", respuestas: [{ id: 2, texto: \"B\", respuestas: [] }, { id: 3, texto: \"C\", respuestas: [] }] }} />);\nreturn warned(\"key\");", expected: false }
    ]
  });
  alterno("rx-dos-monedas", "rx-filtros-hermanos", "Dos hermanos y un filtro", {
    fn: "Catalogo",
    description: "Buscador y Lista ya funcionan, pero no se hablan: Buscador recibe texto y alCambiar, y Lista recibe los productos que tiene que mostrar. Escribe Catalogo, que recibe productos (un array de textos), guarda lo que se busca y le pasa a cada uno lo suyo. Busca sin distinguir mayúsculas. Debajo, un p dice \"2 de 3\".",
    example: "<Catalogo productos={[\"Pan\", \"Miel\", \"Panela\"]} />\n// Al escribir \"pan\": Pan, Panela — 2 de 3",
    starter: "import { useState } from \"react\";\n\n// No cambies estos dos componentes\nfunction Buscador({ texto, alCambiar }) {\n  return <input placeholder=\"Buscar\" value={texto} onChange={e => alCambiar(e.target.value)} />;\n}\nfunction Lista({ productos }) {\n  return <ul>{productos.map(p => <li key={p}>{p}</li>)}</ul>;\n}\n\nexport default function Catalogo({ productos }) {\n  // Tu código aquí\n}\n",
    hints: ["Dos hermanos comparten un dato si lo tiene su padre.", "El único estado es el texto. La lista filtrada se calcula al dibujar.", "visibles = productos.filter(p => p.toLowerCase().includes(texto.toLowerCase()))"],
    explanation: "El dato vive en el padre más cercano a los dos: baja por props y los cambios suben llamando a una función. Guardar también la lista filtrada en el estado sería tener dos verdades que mantener iguales.",
    solution: "import { useState } from \"react\";\n\n// No cambies estos dos componentes\nfunction Buscador({ texto, alCambiar }) {\n  return <input placeholder=\"Buscar\" value={texto} onChange={e => alCambiar(e.target.value)} />;\n}\nfunction Lista({ productos }) {\n  return <ul>{productos.map(p => <li key={p}>{p}</li>)}</ul>;\n}\n\nexport default function Catalogo({ productos }) {\n  const [texto, setTexto] = useState(\"\");\n  const visibles = productos.filter(p => p.toLowerCase().includes(texto.toLowerCase()));\n\n  return (\n    <section>\n      <Buscador texto={texto} alCambiar={setTexto} />\n      <Lista productos={visibles} />\n      <p>{visibles.length} de {productos.length}</p>\n    </section>\n  );\n}",
    preview: "<Catalogo productos={[\"Pan\", \"Miel\", \"Panela\", \"Arroz\"]} />",
    tests: [
      { text: "Al principio se ven todos", run: "await render(<Catalogo productos={[\"Pan\", \"Miel\", \"Panela\"]} />);\nreturn [texts(\"li\"), text(\"p\")];", expected: [["Pan", "Miel", "Panela"], "3 de 3"] },
      { text: "Al escribir, filtra", run: "await render(<Catalogo productos={[\"Pan\", \"Miel\", \"Panela\"]} />);\nawait type(\"Buscar\", \"PAN\");\nreturn [texts(\"li\"), text(\"p\")];", expected: [["Pan", "Panela"], "2 de 3"] },
      { text: "Sin resultados", run: "await render(<Catalogo productos={[\"Pan\"]} />);\nawait type(\"Buscar\", \"x\");\nreturn [has(\"li\"), text(\"p\")];", expected: [false, "0 de 1"] },
      { text: "Al borrar, vuelven", run: "await render(<Catalogo productos={[\"Pan\", \"Miel\"]} />);\nawait type(\"Buscar\", \"m\");\nawait type(\"Buscar\", \"\");\nreturn texts(\"li\").length;", expected: 2 }
    ]
  });
  alterno("rx-lista-flexible", "rx-interruptor-libre", "La lógica aquí, el aspecto allá", {
    conceptos: ["rx-patrones", "rx-estado"],
    fn: "Interruptor",
    difficulty: "Media",
    description: "Escribe Interruptor, que guarda si algo está encendido pero no decide cómo se ve. Sus children son una función: la llama con { encendido, cambiar } y muestra lo que devuelva. Empieza apagado, salvo que reciba la prop inicial.",
    example: "<Interruptor>\n  {({ encendido, cambiar }) => (\n    <button onClick={cambiar}>{encendido ? \"Sí\" : \"No\"}</button>\n  )}\n</Interruptor>",
    starter: "import { useState } from \"react\";\n\nexport default function Interruptor({ inicial = false, children }) {\n  // Tu código aquí\n}\n",
    hints: ["children puede ser cualquier cosa, también una función.", "Una función se llama: children(…)", "return children({ encendido, cambiar: () => setEncendido(e => !e) });"],
    explanation: "El componente pone el comportamiento y quien lo usa, el aspecto: el mismo Interruptor sirve para un botón, un menú o una lámpara. Hoy esto suele hacerse con un hook propio, pero vas a encontrar esta forma en muchas librerías.",
    solution: "import { useState } from \"react\";\n\nexport default function Interruptor({ inicial = false, children }) {\n  const [encendido, setEncendido] = useState(inicial);\n  return children({ encendido, cambiar: () => setEncendido(e => !e) });\n}",
    preview: "<Interruptor>\n  {({ encendido, cambiar }) => <button onClick={cambiar}>{encendido ? \"💡 Encendida\" : \"Apagada\"}</button>}\n</Interruptor>",
    tests: [
      { text: "Empieza apagado", run: "await render(<Interruptor>{({ encendido }) => <p>{encendido ? \"Sí\" : \"No\"}</p>}</Interruptor>);\nreturn text(\"p\");", expected: "No" },
      { text: "O como diga inicial", run: "await render(<Interruptor inicial={true}>{({ encendido }) => <p>{encendido ? \"Sí\" : \"No\"}</p>}</Interruptor>);\nreturn text(\"p\");", expected: "Sí" },
      { text: "cambiar lo alterna", run: "await render(<Interruptor>{({ encendido, cambiar }) => <button onClick={cambiar}>{encendido ? \"Sí\" : \"No\"}</button>}</Interruptor>);\nawait click(\"button\");\nconst uno = text(\"button\");\nawait click(\"button\");\nreturn [uno, text(\"button\")];", expected: ["Sí", "No"] },
      { text: "Dos seguidos en el mismo clic", run: "await render(<Interruptor>{({ encendido, cambiar }) => <button onClick={() => { cambiar(); cambiar(); }}>{encendido ? \"Sí\" : \"No\"}</button>}</Interruptor>);\nawait click(\"button\");\nreturn text(\"button\");", expected: "No" }
    ]
  });
  alterno("rx-use-interruptor", "rx-use-contador", "Un contador para usar donde sea", {
    fn: "useContador",
    description: "Escribe el hook useContador(inicial, limite). Devuelve { valor, sumar, restar, reiniciar }. El valor nunca baja de 0 ni pasa de limite. reiniciar vuelve al inicial.",
    example: "const { valor, sumar } = useContador(1, 5);\n// valor es 1; después de sumar(), es 2",
    starter: "import { useState } from \"react\";\n\nexport default function useContador(inicial, limite) {\n  // Tu código aquí\n}\n",
    hints: ["Un hook propio es una función que empieza con use y llama a otros hooks.", "Math.min(v + 1, limite) no pasa del límite y Math.max(v - 1, 0) no baja de cero.", "Usa la forma con función, setValor(v => …), para que dos llamadas seguidas cuenten."],
    explanation: "El hook se lleva las reglas; el componente solo dibuja. Cada componente que lo usa tiene su propio valor: se comparte el código, no el estado.",
    solution: "import { useState } from \"react\";\n\nexport default function useContador(inicial, limite) {\n  const [valor, setValor] = useState(inicial);\n  return {\n    valor,\n    sumar: () => setValor(v => Math.min(v + 1, limite)),\n    restar: () => setValor(v => Math.max(v - 1, 0)),\n    reiniciar: () => setValor(inicial)\n  };\n}",
    preview: "React.createElement(function Prueba() {\n  const { valor, sumar, restar, reiniciar } = useContador(1, 5);\n  return <><p>{valor}</p><button onClick={restar}>−</button><button onClick={sumar}>+</button><button onClick={reiniciar}>Reiniciar</button></>;\n})",
    tests: [
      { text: "Suma, resta y reinicia", run: "const P = () => { const c = useContador(2, 5); return <><p>{c.valor}</p><button onClick={c.sumar}>Más</button><button onClick={c.restar}>Menos</button><button onClick={c.reiniciar}>Cero</button></>; };\nawait render(<P />);\nconst v = [text(\"p\")];\nfor (const b of [\"Más\", \"Más\", \"Menos\", \"Cero\"]) { await click(b); v.push(text(\"p\")); }\nreturn v;", expected: ["2", "3", "4", "3", "2"] },
      { text: "No pasa del límite", run: "const P = () => { const c = useContador(2, 3); return <><p>{c.valor}</p><button onClick={c.sumar}>Más</button></>; };\nawait render(<P />);\nfor (let i = 0; i < 4; i++) await click(\"Más\");\nreturn text(\"p\");", expected: "3" },
      { text: "No baja de cero", run: "const P = () => { const c = useContador(1, 3); return <><p>{c.valor}</p><button onClick={c.restar}>Menos</button></>; };\nawait render(<P />);\nawait click(\"Menos\");\nawait click(\"Menos\");\nreturn text(\"p\");", expected: "0" },
      { text: "Dos seguidas cuentan las dos", run: "const P = () => { const c = useContador(0, 9); return <><p>{c.valor}</p><button onClick={() => { c.sumar(); c.sumar(); }}>Dos</button></>; };\nawait render(<P />);\nawait click(\"Dos\");\nreturn text(\"p\");", expected: "2" }
    ]
  });

  // ===== Node =====
  alterno("node-argumentos", "node-orden", "Una herramienta con órdenes", {
    fn: "leerOrden",
    description: "Escribe leerOrden(args) para una herramienta que se usa como `tareas agregar \"Comprar pan\" --urgente -n 3`. Devuelve `{ orden, textos, urgente, cantidad }`.\n\n- `orden` es el primer argumento, o \"ayuda\" si no hay ninguno.\n- `urgente` es `true` si aparece `--urgente`.\n- `cantidad` es el número que sigue a `-n`, o 1 si no está.\n- Los demás son `textos`, en orden.",
    example: "leerOrden([\"agregar\", \"Comprar pan\", \"--urgente\", \"-n\", \"3\"])\n// { orden: \"agregar\", textos: [\"Comprar pan\"],\n//   urgente: true, cantidad: 3 }",
    starter: "// En un programa: leerOrden(process.argv.slice(2))\nfunction leerOrden(args) {\n  // Tu código aquí\n}\n",
    hints: ["Separa el primero de los demás: const [orden = \"ayuda\", ...resto] = args;", "-n usa también el argumento que sigue: al encontrarlo hay que avanzar uno más.", "Un for con índice te deja leer resto[++i]. Convierte ese valor con Number."],
    explanation: "La terminal entrega todo como textos sueltos: el significado lo pones tú. Las opciones con valor obligan a mirar el siguiente, y por eso aquí el índice es más claro que un for…of. Node trae util.parseArgs para los casos grandes.",
    solution: "function leerOrden(args) {\n  const [orden = \"ayuda\", ...resto] = args;\n  const textos = [];\n  let urgente = false;\n  let cantidad = 1;\n  for (let i = 0; i < resto.length; i++) {\n    if (resto[i] === \"--urgente\") urgente = true;\n    else if (resto[i] === \"-n\") cantidad = Number(resto[++i]);\n    else textos.push(resto[i]);\n  }\n  return { orden, textos, urgente, cantidad };\n}",
    tests: [
      { args: [["agregar", "Comprar pan", "--urgente", "-n", "3"]], expected: { orden: "agregar", textos: ["Comprar pan"], urgente: true, cantidad: 3 } },
      { args: [[]], expected: { orden: "ayuda", textos: [], urgente: false, cantidad: 1 } },
      { args: [["borrar", "-n", "2", "a", "b"]], expected: { orden: "borrar", textos: ["a", "b"], urgente: false, cantidad: 2 } },
      { args: [["listar", "--urgente"]], expected: { orden: "listar", textos: [], urgente: true, cantidad: 1 } }
    ]
  });
  alterno("node-entorno", "node-modo", "Tres modos, tres configuraciones", {
    fn: "configurar",
    async: true,
    difficulty: "Media",
    description: "Escribe configurar(env), que recibe un objeto como process.env y devuelve `{ modo, base, registros }`.\n\n- `modo` sale de `NODE_ENV`. Solo puede ser \"development\", \"test\" o \"production\". Si no está, es \"development\". Con otro valor, lanza \"NODE_ENV no válido: \" y el valor.\n- `base` sale de `BASE_URL`. Si falta, es \"http://localhost:3000\", excepto en production, donde lanza \"Falta BASE_URL\".\n- `registros` es una lista: `REGISTROS` separa los nombres con comas y puede tener espacios. Si falta, es una lista vacía.",
    example: "configurar({ REGISTROS: \"ventas, errores\" })\n// { modo: \"development\", base: \"http://localhost:3000\",\n//   registros: [\"ventas\", \"errores\"] }",
    starter: "// En un programa: configurar(process.env)\nfunction configurar(env) {\n  // Tu código aquí\n}\n",
    hints: ["Todas las variables de entorno son texto: una lista hay que partirla.", "Comprueba el modo primero, porque de él depende si BASE_URL es obligatoria.", "\"\".split(\",\") da [\"\"]: quita los vacíos con filter(Boolean)."],
    explanation: "Es mejor que el programa no arranque a que funcione con una dirección equivocada en producción. Leer todo el entorno en un solo lugar hace que el error aparezca en el primer segundo y no a mitad de una compra.",
    solution: "const MODOS = [\"development\", \"test\", \"production\"];\n\nfunction configurar(env) {\n  const modo = env.NODE_ENV ?? \"development\";\n  if (!MODOS.includes(modo)) throw new Error(\"NODE_ENV no válido: \" + modo);\n  if (modo === \"production\" && !env.BASE_URL) throw new Error(\"Falta BASE_URL\");\n  return {\n    modo,\n    base: env.BASE_URL || \"http://localhost:3000\",\n    registros: (env.REGISTROS ?? \"\").split(\",\").map(r => r.trim()).filter(Boolean)\n  };\n}",
    tests: [
      { text: "Sin nada, usa lo de desarrollo", run: "return configurar({});", expected: { modo: "development", base: "http://localhost:3000", registros: [] } },
      { text: "Separa los registros", run: "return configurar({ REGISTROS: \"ventas, errores,,\" }).registros;", expected: ["ventas", "errores"] },
      { text: "En production con su dirección", run: "return configurar({ NODE_ENV: \"production\", BASE_URL: \"https://tienda.com\" });", expected: { modo: "production", base: "https://tienda.com", registros: [] } },
      { text: "En production sin dirección, no arranca", run: "try { return configurar({ NODE_ENV: \"production\" }); } catch (e) { return e.message; }", expected: "Falta BASE_URL" },
      { text: "Rechaza un modo desconocido", run: "try { return configurar({ NODE_ENV: \"prod\" }); } catch (e) { return e.message; }", expected: "NODE_ENV no válido: prod" },
      { text: "En test no hace falta la dirección", run: "return configurar({ NODE_ENV: \"test\" }).base;", expected: "http://localhost:3000" }
    ]
  });
  alterno("node-api", "node-api-contador", "Una API de votos", {
    fn: "crearServidor",
    async: true,
    description: "Escribe crearServidor(), una API que cuenta votos en memoria y responde siempre en JSON. Cada servidor nuevo empieza sin votos.\n\n- `POST /votos` con un cuerpo `{\"opcion\":\"pan\"}` suma un voto y responde 201 con `{\"opcion\":\"pan\",\"votos\":1}`.\n- `GET /votos` responde 200 con todos: `{\"pan\":2,\"miel\":1}`.\n- Un cuerpo que no es JSON, o sin `opcion` de texto, es un 400 con `{\"error\":…}`.\n- Lo demás, 404 con `{\"error\":…}`.",
    example: "POST /votos {\"opcion\":\"pan\"} → 201 {\"opcion\":\"pan\",\"votos\":1}\nGET  /votos                  → 200 {\"pan\":1}",
    starter: "import { createServer } from \"node:http\";\n\nfunction crearServidor() {\n  // Tu código aquí\n}\n",
    hints: ["El cuerpo llega por partes: for await (const parte of req) texto += parte;", "Escribe una función responder(res, estado, datos) que haga writeHead y JSON.stringify.", "JSON.parse lanza un error si el texto está mal: ponlo en un try que responda 400. Los votos van en un Map dentro de crearServidor."],
    explanation: "Nunca confíes en el cuerpo: puede no ser JSON o ser un JSON que no esperabas, como null. Un 400 le dice al cliente que el error es suyo; si dejas escapar la excepción, sería un 500 y parecería tuyo.",
    solution: "import { createServer } from \"node:http\";\n\nfunction responder(res, estado, datos) {\n  res.writeHead(estado, { \"content-type\": \"application/json; charset=utf-8\" });\n  res.end(JSON.stringify(datos));\n}\n\nasync function leerJson(req) {\n  let texto = \"\";\n  for await (const parte of req) texto += parte;\n  try {\n    return JSON.parse(texto);\n  } catch {\n    return null;\n  }\n}\n\nfunction crearServidor() {\n  const votos = new Map();\n\n  return createServer(async (req, res) => {\n    if (req.url !== \"/votos\") return responder(res, 404, { error: \"No existe\" });\n    if (req.method === \"GET\") return responder(res, 200, Object.fromEntries(votos));\n    if (req.method !== \"POST\") return responder(res, 404, { error: \"No existe\" });\n\n    const opcion = (await leerJson(req))?.opcion;\n    if (typeof opcion !== \"string\" || !opcion) return responder(res, 400, { error: \"Falta opcion\" });\n    votos.set(opcion, (votos.get(opcion) ?? 0) + 1);\n    responder(res, 201, { opcion, votos: votos.get(opcion) });\n  });\n}",
    tests: [
      { text: "Suma un voto", run: "const r = await nodo.pedir(crearServidor(), \"POST\", \"/votos\", '{\"opcion\":\"pan\"}');\nreturn [r.estado, JSON.parse(r.cuerpo)];", expected: [201, { opcion: "pan", votos: 1 }] },
      { text: "Cuenta cada opción", run: "const s = crearServidor();\nfor (const o of [\"pan\", \"miel\", \"pan\"]) await nodo.pedir(s, \"POST\", \"/votos\", JSON.stringify({ opcion: o }));\nconst r = await nodo.pedir(s, \"GET\", \"/votos\");\nreturn [r.estado, JSON.parse(r.cuerpo)];", expected: [200, { pan: 2, miel: 1 }] },
      { text: "Cada servidor empieza sin votos", run: "await nodo.pedir(crearServidor(), \"POST\", \"/votos\", '{\"opcion\":\"pan\"}');\nreturn JSON.parse((await nodo.pedir(crearServidor(), \"GET\", \"/votos\")).cuerpo);", expected: {} },
      { text: "400 si el cuerpo no sirve", run: "const s = crearServidor(), dio = [];\nfor (const c of [\"hola\", \"{}\", \"null\", '{\"opcion\":3}', '{\"opcion\":\"\"}']) { const r = await nodo.pedir(s, \"POST\", \"/votos\", c); dio.push(r.estado + \" \" + typeof JSON.parse(r.cuerpo).error); }\nreturn [...new Set(dio)];", expected: ["400 string"] },
      { text: "Lo demás es 404", run: "const s = crearServidor(), dio = [];\nfor (const [m, u] of [[\"GET\", \"/\"], [\"DELETE\", \"/votos\"], [\"POST\", \"/otros\"]]) dio.push((await nodo.pedir(s, m, u)).estado);\nreturn dio;", expected: [404, 404, 404] }
    ]
  });
  alterno("node-archivos-web", "node-ruta-segura", "No salir de la carpeta", {
    conceptos: ["node-seguridad"],
    fn: "rutaSegura",
    async: true,
    difficulty: "Media",
    description: "Una persona pide un archivo por su nombre y tú lo buscas en una carpeta. Escribe rutaSegura(carpeta, pedido): devuelve la ruta completa del archivo si está dentro de la carpeta, o `null` si el pedido intenta salir de ella, por ejemplo con `../`. La carpeta misma tampoco vale.",
    example: "rutaSegura(\"/datos/fotos\", \"gato.png\")\n// \"/datos/fotos/gato.png\"\nrutaSegura(\"/datos/fotos\", \"../claves.txt\")\n// null",
    starter: "import { resolve, sep } from \"node:path\";\n\nfunction rutaSegura(carpeta, pedido) {\n  // Tu código aquí\n}\n",
    hints: ["Buscar \"..\" en el texto no alcanza: hay muchas formas de escribirlo. Calcula primero adónde llega.", "resolve(carpeta, pedido) da la ruta final, ya sin puntos.", "Comprueba que empiece con la carpeta y una barra: sin la barra, /datos/fotos-privadas también pasaría."],
    explanation: "Se decide por el lugar al que llega, no por cómo está escrito. La barra final importa: /datos/fotos es el principio de /datos/fotos-privadas, que es otra carpeta. Este descuido ha dejado expuestas claves en muchos servidores.",
    solution: "import { resolve, sep } from \"node:path\";\n\nfunction rutaSegura(carpeta, pedido) {\n  const base = resolve(carpeta);\n  const ruta = resolve(base, pedido);\n  return ruta.startsWith(base + sep) ? ruta : null;\n}",
    tests: [
      { text: "Un archivo de la carpeta", run: "return rutaSegura(\"/datos/fotos\", \"gato.png\");", expected: "/datos/fotos/gato.png" },
      { text: "Y de una carpeta de dentro", run: "return rutaSegura(\"/datos/fotos\", \"2027/enero/../mar.png\");", expected: "/datos/fotos/2027/mar.png" },
      { text: "No deja salir con ../", run: "return [\"../claves.txt\", \"a/../../claves.txt\", \"..\"].map(p => rutaSegura(\"/datos/fotos\", p));", expected: [null, null, null] },
      { text: "Ni con una ruta completa", run: "return rutaSegura(\"/datos/fotos\", \"/etc/passwd\");", expected: null },
      { text: "Ni a una carpeta con un nombre parecido", run: "return rutaSegura(\"/datos/fotos\", \"../fotos-privadas/x.png\");", expected: null },
      { text: "La carpeta misma no vale", run: "return [rutaSegura(\"/datos/fotos\", \"\"), rutaSegura(\"/datos/fotos\", \".\")];", expected: [null, null] }
    ]
  });
  alterno("node-version", "node-subir-version", "La próxima versión", {
    fn: "siguienteVersion",
    description: "Escribe siguienteVersion(version, cambios). Cada cambio es \"arreglo\", \"novedad\" o \"ruptura\", y decide el más importante de la lista.\n\n- Con una ruptura sube el primer número y los otros vuelven a 0.\n- Con una novedad sube el segundo y el tercero vuelve a 0.\n- Con solo arreglos sube el tercero.\n- Sin cambios, la versión queda igual.",
    example: "siguienteVersion(\"1.4.2\", [\"arreglo\"])            // \"1.4.3\"\nsiguienteVersion(\"1.4.2\", [\"arreglo\", \"novedad\"]) // \"1.5.0\"\nsiguienteVersion(\"1.4.2\", [\"ruptura\"])            // \"2.0.0\"",
    starter: "function siguienteVersion(version, cambios) {\n  // Tu código aquí\n}\n",
    hints: ["Parte la versión con split(\".\") y convierte cada parte en número.", "Pregunta en orden de importancia: primero si hay una ruptura.", "cambios.includes(\"ruptura\") alcanza: no importa cuántas haya."],
    explanation: "Los tres números son un mensaje para quien usa tu paquete: el tercero dice «actualiza tranquilo»; el segundo, «hay algo nuevo»; el primero, «lee antes, algo tuyo puede dejar de funcionar». Por eso npm actualiza solo los dos últimos.",
    solution: "function siguienteVersion(version, cambios) {\n  const [mayor, menor, parche] = version.split(\".\").map(Number);\n  if (cambios.includes(\"ruptura\")) return `${mayor + 1}.0.0`;\n  if (cambios.includes(\"novedad\")) return `${mayor}.${menor + 1}.0`;\n  if (cambios.includes(\"arreglo\")) return `${mayor}.${menor}.${parche + 1}`;\n  return version;\n}",
    tests: [
      { args: ["1.4.2", ["arreglo"]], expected: "1.4.3" },
      { args: ["1.4.2", ["arreglo", "novedad"]], expected: "1.5.0" },
      { args: ["1.4.2", ["novedad", "ruptura", "arreglo"]], expected: "2.0.0" },
      { args: ["1.9.9", ["arreglo"]], expected: "1.9.10" },
      { args: ["0.3.1", []], expected: "0.3.1" }
    ]
  });
  alterno("node-registro", "node-reemplazar", "Cambiar un dato sin perder los demás", {
    fn: "cambiarAjuste",
    description: "Los ajustes están en un archivo JSON. Escribe cambiarAjuste(ruta, clave, valor), que cambia solo esa clave, conserva las demás y guarda el archivo con dos espacios de sangría. Devuelve el valor anterior, o `null` si no había. Si el archivo no existe, lo crea.",
    example: "// ajustes.json: {\"tema\":\"claro\",\"letra\":16}\nawait cambiarAjuste(\"ajustes.json\", \"tema\", \"oscuro\") // \"claro\"",
    starter: "import { readFile, writeFile } from \"node:fs/promises\";\n\nasync function cambiarAjuste(ruta, clave, valor) {\n  // Tu código aquí\n}\n",
    hints: ["Es leer, cambiar y volver a escribir todo: un JSON no se puede editar por partes.", "Si no existe, readFile lanza un error con code \"ENOENT\". Solo ese caso empieza de cero.", "JSON.stringify(ajustes, null, 2) da la sangría."],
    explanation: "Comprueba el tipo de error: si el archivo existe pero está dañado, seguir como si estuviera vacío borraría todos los ajustes. Solo «no existe» significa empezar de cero; cualquier otro error tiene que verse.",
    solution: "import { readFile, writeFile } from \"node:fs/promises\";\n\nasync function cambiarAjuste(ruta, clave, valor) {\n  let ajustes = {};\n  try {\n    ajustes = JSON.parse(await readFile(ruta, \"utf8\"));\n  } catch (error) {\n    if (error.code !== \"ENOENT\") throw error;\n  }\n  const anterior = ajustes[clave] ?? null;\n  ajustes[clave] = valor;\n  await writeFile(ruta, JSON.stringify(ajustes, null, 2));\n  return anterior;\n}",
    async: true,
    tests: [
      { text: "Cambia uno y conserva los demás", run: "nodo.archivos({ \"a.json\": '{\"tema\":\"claro\",\"letra\":16}' });\nconst antes = await cambiarAjuste(\"a.json\", \"tema\", \"oscuro\");\nreturn [antes, JSON.parse(nodo.leer(\"a.json\"))];", expected: ["claro", { tema: "oscuro", letra: 16 }] },
      { text: "Agrega uno nuevo", run: "nodo.archivos({ \"a.json\": '{\"letra\":16}' });\nconst antes = await cambiarAjuste(\"a.json\", \"tema\", \"oscuro\");\nreturn [antes, JSON.parse(nodo.leer(\"a.json\"))];", expected: [null, { letra: 16, tema: "oscuro" }] },
      { text: "Un 0 o un false también son el valor anterior", run: "nodo.archivos({ \"a.json\": '{\"letra\":0,\"sonido\":false}' });\nreturn [await cambiarAjuste(\"a.json\", \"letra\", 1), await cambiarAjuste(\"a.json\", \"sonido\", true)];", expected: [0, false] },
      { text: "Crea el archivo si no existe", run: "nodo.archivos();\nawait cambiarAjuste(\"nuevo.json\", \"letra\", 18);\nreturn nodo.leer(\"nuevo.json\");", expected: "{\n  \"letra\": 18\n}" },
      { text: "Con un archivo dañado, avisa y no lo toca", run: "nodo.archivos({ \"a.json\": \"{tema\" });\nlet fallo = false;\ntry { await cambiarAjuste(\"a.json\", \"tema\", \"oscuro\"); } catch { fallo = true; }\nreturn [fallo, nodo.leer(\"a.json\")];", expected: [true, "{tema"] }
    ]
  });

  // ===== SQL =====
  alterno("sql-ciudades", "sql-estados-por-cliente", "Combinaciones sin repetir", {
    base: "tienda", ordered: true, columns: ["cliente_id", "estado"],
    description: "Muestra `cliente_id` y `estado` de los pedidos, sin repetir combinaciones, ordenados por cliente y después por estado. Si un cliente tiene tres pedidos entregados, esa pareja sale una vez.",
    hints: ["La tabla es `pedidos`, y las dos columnas ya están ahí.", "`DISTINCT` va una sola vez, justo después de `SELECT`.", "Se fija en la fila entera que muestras, no solo en la primera columna."],
    explanation: "`DISTINCT` compara todas las columnas que pides: el cliente 1 sale dos veces porque tiene dos estados distintos. Si agregaras `id`, cada fila sería única y no quitaría nada.",
    solution: "SELECT DISTINCT cliente_id, estado\nFROM pedidos\nORDER BY cliente_id, estado;",
    tests: [
      { text: "Con los datos de la práctica", expected: [[1, "entregado"], [1, "pendiente"], [2, "entregado"], [3, "cancelado"], [4, "entregado"], [5, "pendiente"]] },
      { text: "Con más pedidos", extra: "INSERT INTO pedidos VALUES (8, 2, '2027-02-16', 'entregado'), (9, 2, '2027-02-17', 'cancelado');", expected: [[1, "entregado"], [1, "pendiente"], [2, "cancelado"], [2, "entregado"], [3, "cancelado"], [4, "entregado"], [5, "pendiente"]] }
    ]
  });
  alterno("sql-contactos", "sql-sin-ubicar", "Dónde está cada pallet", {
    base: "deposito", ordered: true, columns: ["codigo", "lugar"],
    description: "Muestra el `codigo` de todos los pallets y su `lugar`: la ubicación, o el texto 'Sin ubicar' si no tiene. Ordena por código.",
    hints: ["Un dato que falta es `NULL`, y no es lo mismo que un texto vacío.", "`COALESCE(a, b)` da `a`, o `b` si `a` es `NULL`.", "Ponle nombre a la columna calculada con `AS lugar`."],
    explanation: "`NULL` significa «no se sabe»: por eso compararlo con `=` nunca da verdadero. `COALESCE` lo reemplaza solo al mostrar; en la tabla sigue faltando, que es lo correcto.",
    solution: "SELECT codigo, COALESCE(ubicacion, 'Sin ubicar') AS lugar\nFROM pallets\nORDER BY codigo;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P100", "A-01"], ["P101", "A-01"], ["P102", "B-01"], ["P103", "B-01"], ["P104", "Sin ubicar"], ["P105", "A-02"], ["P106", "B-02"]] },
      { text: "Con otro sin ubicar", extra: "UPDATE pallets SET ubicacion = NULL WHERE codigo = 'P100'; UPDATE pallets SET ubicacion = 'C-01' WHERE codigo = 'P104'; INSERT INTO pallets VALUES ('P050', 'Cera', 5, '2027-08-01', 'B-02');", expected: [["P050", "B-02"], ["P100", "Sin ubicar"], ["P101", "A-01"], ["P102", "B-01"], ["P103", "B-01"], ["P104", "C-01"], ["P105", "A-02"], ["P106", "B-02"]] }
    ]
  });
  alterno("sql-clientes-fieles", "sql-categorias-grandes", "Categorías con mucho stock", {
    base: "tienda", ordered: true, columns: ["categoria", "unidades"],
    description: "Muestra las categorías que suman más de 80 unidades en stock, contando solo los productos que cuestan menos de 20. Columnas: `categoria` y `unidades`, de mayor a menor.",
    hints: ["Hay dos filtros: uno sobre cada producto y otro sobre el total del grupo.", "El del precio va en `WHERE`, antes de agrupar.", "El del total va en `HAVING SUM(stock) > 80`, después de `GROUP BY`."],
    explanation: "`WHERE` decide qué filas entran en los grupos; `HAVING`, qué grupos se muestran. El total todavía no existe cuando se aplica `WHERE`, por eso no se puede usar `SUM` ahí.",
    solution: "SELECT categoria, SUM(stock) AS unidades\nFROM productos\nWHERE precio < 20\nGROUP BY categoria\nHAVING SUM(stock) > 80\nORDER BY unidades DESC;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["despensa", 142], ["panadería", 85]] },
      { text: "Un producto caro no cuenta", extra: "INSERT INTO productos VALUES (9, 'Vino', 'bebidas', 30, 500), (10, 'Soda', 'bebidas', 3, 60);", expected: [["despensa", 142], ["bebidas", 100], ["panadería", 85]] },
      { text: "80 justos no alcanza", extra: "UPDATE productos SET stock = 20 WHERE id = 3;", expected: [["despensa", 142]] }
    ]
  });
  alterno("sql-mismo-lugar", "sql-misma-ciudad", "Vecinos", {
    base: "tienda", ordered: true, columns: ["cliente", "vecino", "ciudad"],
    description: "Muestra las parejas de clientes que viven en la misma ciudad: `cliente`, `vecino` y `ciudad`. Cada pareja sale una sola vez, con el de menor `id` primero. Ordena por ciudad y después por cliente.",
    hints: ["Hay que comparar la tabla `clientes` con ella misma.", "Úsala dos veces con dos nombres: `FROM clientes a JOIN clientes b`.", "La condición es `a.ciudad = b.ciudad AND a.id < b.id`."],
    explanation: "Con dos nombres, una tabla se comporta como dos. `a.id < b.id` hace dos trabajos: nadie es vecino de sí mismo y la pareja no sale también al revés. Con `<>` saldría dos veces.",
    solution: "SELECT a.nombre AS cliente, b.nombre AS vecino, a.ciudad\nFROM clientes a\nJOIN clientes b ON a.ciudad = b.ciudad AND a.id < b.id\nORDER BY a.ciudad, a.nombre, b.nombre;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Ana Torres", "Marta Ríos", "Lima"], ["Luis Vega", "Julia Paz", "Quito"]] },
      { text: "Tres en la misma ciudad son tres parejas", extra: "INSERT INTO clientes VALUES (7, 'Nora Gil', 'Lima', NULL);", expected: [["Ana Torres", "Marta Ríos", "Lima"], ["Ana Torres", "Nora Gil", "Lima"], ["Marta Ríos", "Nora Gil", "Lima"], ["Luis Vega", "Julia Paz", "Quito"]] }
    ]
  });
  alterno("sql-alta", "sql-copiar-panaderia", "Una versión de cada uno", {
    conceptos: ["sql-insertar", "sql-textos"],
    base: "tienda", difficulty: "Media", starter: "-- Tu código aquí\n", columns: ["nombre", "categoria", "precio", "stock"],
    description: "La panadería lanza una versión sin azúcar de todos sus productos. Por cada producto de la categoría 'panadería', agrega otro: el mismo nombre seguido de ' sin azúcar', la misma categoría, el precio más 1 y stock 0. No escribas los nombres a mano ni el id.",
    hints: ["`INSERT` también acepta una consulta en lugar de `VALUES`.", "La forma es `INSERT INTO productos (nombre, …) SELECT … FROM productos WHERE …`.", "Los textos se unen con `||`: `nombre || ' sin azúcar'`."],
    explanation: "Con `INSERT … SELECT`, la base copia y transforma sin que los datos salgan de ella. Sirve igual para 2 filas que para 20 000, y si mañana hay otro pan, la misma orden lo incluye.",
    solution: "INSERT INTO productos (nombre, categoria, precio, stock)\nSELECT nombre || ' sin azúcar', categoria, precio + 1, 0\nFROM productos\nWHERE categoria = 'panadería';",
    tests: [
      { text: "Agrega una versión de cada uno", check: "SELECT nombre, categoria, precio, stock FROM productos WHERE id > 8 ORDER BY nombre", expected: [["Galletas sin azúcar", "panadería", 7, 0], ["Pan integral sin azúcar", "panadería", 6, 0]] },
      { text: "Los demás no cambian", check: "SELECT COUNT(*), SUM(stock) FROM productos WHERE id <= 8", expected: [[8, 275]] },
      { text: "Con otro pan en la lista", extra: "INSERT INTO productos VALUES (9, 'Baguette', 'panadería', 3, 5);", check: "SELECT nombre, categoria, precio, stock FROM productos WHERE id > 9 ORDER BY nombre", expected: [["Baguette sin azúcar", "panadería", 4, 0], ["Galletas sin azúcar", "panadería", 7, 0], ["Pan integral sin azúcar", "panadería", 6, 0]] }
    ]
  });
  alterno("sql-cancelados", "sql-borrar-sin-pedidos", "Clientes que nunca compraron", {
    base: "tienda", starter: "-- Tu código aquí\n", columns: ["id", "nombre"],
    description: "Borra a los clientes que no tienen ningún pedido y tampoco tienen correo. Los demás se quedan.",
    hints: ["Antes de borrar, escribe la misma condición con `SELECT` y mira quiénes salen.", "Un pedido apunta a su cliente con `cliente_id`: busca los que no están en esa lista.", "`WHERE correo IS NULL AND id NOT IN (SELECT cliente_id FROM pedidos)`"],
    explanation: "Un `DELETE` no pregunta y sin `WHERE` vacía la tabla. Probar antes la condición con `SELECT` cuesta diez segundos. Y las dos condiciones van con `AND`: con `OR` se irían también clientes con historial.",
    solution: "DELETE FROM clientes\nWHERE correo IS NULL\n  AND id NOT IN (SELECT cliente_id FROM pedidos);",
    tests: [
      { text: "Se va solo Raúl", check: "SELECT id, nombre FROM clientes ORDER BY id", expected: [[1, "Ana Torres"], [2, "Luis Vega"], [3, "Marta Ríos"], [4, "Pedro Sosa"], [5, "Julia Paz"]] },
      { text: "Con correo se queda, aunque no haya comprado", extra: "INSERT INTO clientes VALUES (7, 'Eva Sol', 'Lima', 'eva@mail.com'), (8, 'Teo Gil', 'Lima', NULL);", check: "SELECT id, nombre FROM clientes WHERE id > 4 ORDER BY id", expected: [[5, "Julia Paz"], [7, "Eva Sol"]] },
      { text: "Los pedidos no cambian", check: "SELECT COUNT(*) FROM pedidos", expected: [[7]] }
    ]
  });
  alterno("sql-salida", "sql-traspaso", "Pasar cajas de un pallet a otro", {
    base: "deposito", starter: "-- Tu código aquí\n", columns: ["codigo", "cajas", "movimientos"],
    description: "Pasa 20 cajas de cera del pallet P102 al P104, en una sola transacción: descuéntalas de uno, súmalas al otro y registra dos movimientos con fecha '2027-02-21', una 'salida' de P102 y una 'entrada' en P104, de 20 cajas cada uno. Confírmala al final.",
    hints: ["Son cuatro cambios: dos `UPDATE` y dos filas nuevas en `movimientos`.", "Todo va entre `BEGIN;` y `COMMIT;`.", "Las dos filas pueden ir en un solo `INSERT`, separadas por una coma."],
    explanation: "Si algo falla en el medio, las cajas saldrían de un pallet y no llegarían al otro. La transacción hace que los cuatro cambios valgan juntos o no valga ninguno: nadie ve el depósito a medias.",
    solution: "BEGIN;\n\nUPDATE pallets SET cajas = cajas - 20\nWHERE codigo = 'P102';\n\nUPDATE pallets SET cajas = cajas + 20\nWHERE codigo = 'P104';\n\nINSERT INTO movimientos (pallet, tipo, cajas, fecha)\nVALUES\n  ('P102', 'salida', 20, '2027-02-21'),\n  ('P104', 'entrada', 20, '2027-02-21');\n\nCOMMIT;",
    tests: [
      { text: "Las cajas cambian de pallet", check: "SELECT codigo, cajas FROM pallets WHERE producto = 'Cera' ORDER BY codigo", expected: [["P102", 40], ["P104", 32]] },
      { text: "Quedan los dos movimientos", check: "SELECT pallet, tipo, cajas, fecha FROM movimientos WHERE id > 10 ORDER BY pallet", expected: [["P102", "salida", 20, "2027-02-21"], ["P104", "entrada", 20, "2027-02-21"]] },
      { text: "El total de cera es el mismo, con otras cantidades", extra: "UPDATE pallets SET cajas = 90 WHERE codigo = 'P102';", check: "SELECT codigo, cajas FROM pallets WHERE producto = 'Cera' ORDER BY codigo", expected: [["P102", 70], ["P104", 32]] },
      { text: "Los otros pallets no cambian", check: "SELECT SUM(cajas) FROM pallets WHERE producto <> 'Cera'", expected: [[178]] }
    ]
  });
  alterno("sql-vista-saldo", "sql-vista-catalogo", "El catálogo que ve el cliente", {
    conceptos: ["sql-vistas", "sql-case"],
    base: "tienda", starter: "-- Tu código aquí\n", columns: ["nombre", "precio", "aviso"],
    description: "Crea la vista `catalogo` con tres columnas de cada producto: `nombre`, `precio` y `aviso`. El aviso es 'Agotado' si el stock es 0, 'Últimas unidades' si hay 12 o menos y '' en los demás casos.",
    hints: ["`CREATE VIEW catalogo AS` y después una consulta normal.", "El aviso sale de un `CASE WHEN … THEN … ELSE … END`.", "El orden de los `WHEN` importa: se queda con el primero que se cumple, así que 0 va antes que 12."],
    explanation: "La vista guarda la pregunta, no la respuesta: cada vez que la consultas mira los datos de ese momento. Además el cliente no ve el stock exacto, porque la vista no lo muestra.",
    solution: "CREATE VIEW catalogo AS\nSELECT\n  nombre,\n  precio,\n  CASE\n    WHEN stock = 0 THEN 'Agotado'\n    WHEN stock <= 12 THEN 'Últimas unidades'\n    ELSE ''\n  END AS aviso\nFROM productos;",
    tests: [
      { text: "Los avisos", check: "SELECT nombre, precio, aviso FROM catalogo WHERE aviso <> '' ORDER BY nombre", expected: [["Aceite", 20, "Últimas unidades"], ["Miel", 15, "Últimas unidades"], ["Té verde", 8, "Agotado"]] },
      { text: "Están todos los productos", check: "SELECT COUNT(*) FROM catalogo", expected: [[8]] },
      { text: "Se actualiza sola", check: "UPDATE productos SET stock = 0 WHERE nombre = 'Café'; SELECT nombre, precio, aviso FROM catalogo WHERE nombre = 'Café'", expected: [["Café", 12, "Agotado"]] },
      { text: "Es una vista, no una tabla", check: "SELECT type FROM sqlite_master WHERE name = 'catalogo'", expected: [["view"]] }
    ]
  });
  alterno("sql-aumento", "sql-atrasados", "Marcar los atrasados", {
    base: "tienda", starter: "-- Tu código aquí\n", columns: ["id", "estado"],
    description: "Los pedidos pendientes con fecha anterior al 15 de febrero de 2027 pasan a estado 'atrasado'. Los demás no cambian.",
    hints: ["Es `UPDATE pedidos SET … WHERE …`.", "Las fechas están escritas como '2027-02-15': con ese formato se pueden comparar con `<`.", "Hacen falta las dos condiciones, unidas con `AND`."],
    explanation: "Año, mes y día, en ese orden y con ceros, hace que el orden de los textos sea el de las fechas. Con «15/02/2027» la comparación daría disparates. `WHERE` limita el cambio: sin él, cambiarían todos.",
    solution: "UPDATE pedidos\nSET estado = 'atrasado'\nWHERE estado = 'pendiente'\n  AND fecha < '2027-02-15';",
    tests: [
      { text: "Solo cambia el pedido 6", check: "SELECT id, estado FROM pedidos ORDER BY id", expected: [[1, "entregado"], [2, "entregado"], [3, "entregado"], [4, "cancelado"], [5, "entregado"], [6, "atrasado"], [7, "pendiente"]] },
      { text: "Con otros pendientes", extra: "INSERT INTO pedidos VALUES (8, 1, '2026-12-30', 'pendiente'), (9, 1, '2027-02-14', 'pendiente'), (10, 1, '2027-03-01', 'pendiente');", check: "SELECT id, estado FROM pedidos WHERE id > 5 ORDER BY id", expected: [[6, "atrasado"], [7, "pendiente"], [8, "atrasado"], [9, "atrasado"], [10, "pendiente"]] }
    ]
  });
  alterno("sql-semaforo", "sql-rango-precio", "Barato, medio o caro", {
    conceptos: ["sql-case", "sql-agrupar"],
    base: "tienda", ordered: true, difficulty: "Media", columns: ["rango", "productos"],
    description: "Cuenta cuántos productos hay en cada rango de precio: 'barato' si cuesta menos de 6, 'medio' de 6 a 12 y 'caro' si cuesta más de 12. Columnas: `rango` y `productos`. Ordena de más productos a menos y, si empatan, por rango.",
    hints: ["Primero calcula el rango de cada producto con `CASE`.", "Después agrupa por esa columna calculada: `GROUP BY rango`.", "`WHEN precio < 6 … WHEN precio <= 12 … ELSE`: cada condición solo ve lo que no atrapó la anterior."],
    explanation: "`CASE` convierte un número en una categoría, y con una categoría ya se puede agrupar. Es la manera de responder «¿cuántos hay de cada tipo?» cuando el tipo no existe como columna.",
    solution: "SELECT\n  CASE\n    WHEN precio < 6 THEN 'barato'\n    WHEN precio <= 12 THEN 'medio'\n    ELSE 'caro'\n  END AS rango,\n  COUNT(*) AS productos\nFROM productos\nGROUP BY rango\nORDER BY productos DESC, rango;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["medio", 4], ["barato", 2], ["caro", 2]] },
      { text: "En los límites", extra: "INSERT INTO productos VALUES (9, 'Sal', 'despensa', 5.99, 1), (10, 'Azúcar', 'despensa', 5, 1), (11, 'Queso', 'despensa', 12.01, 1);", expected: [["barato", 4], ["medio", 4], ["caro", 3]] }
    ]
  });
  alterno("sql-pais", "sql-columna-urgente", "Pedidos urgentes", {
    base: "tienda", starter: "-- Tu código aquí\n", columns: ["id", "urgente"],
    description: "Agrega a pedidos la columna `urgente`, un entero obligatorio que vale 0 si no se dice otra cosa. Después marca con 1 los pedidos pendientes del cliente 5.",
    hints: ["`ALTER TABLE pedidos ADD COLUMN …` y la misma descripción que usarías al crear la tabla.", "Como ya hay filas, una columna obligatoria necesita `DEFAULT`.", "Después, un `UPDATE` con dos condiciones."],
    explanation: "Al agregar una columna obligatoria, la base tiene que saber qué poner en las filas que ya existen: eso responde `DEFAULT`. SQLite no tiene un tipo sí/no; se usa 0 y 1.",
    solution: "ALTER TABLE pedidos\nADD COLUMN urgente INTEGER NOT NULL DEFAULT 0;\n\nUPDATE pedidos SET urgente = 1\nWHERE estado = 'pendiente' AND cliente_id = 5;",
    tests: [
      { text: "Solo el pedido 6 es urgente", check: "SELECT id, urgente FROM pedidos ORDER BY id", expected: [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 1], [7, 0]] },
      { text: "Uno nuevo no lo es", check: "INSERT INTO pedidos (cliente_id, fecha, estado) VALUES (5, '2027-03-01', 'pendiente'); SELECT id, urgente FROM pedidos WHERE id = 8", expected: [[8, 0]] },
      { text: "Un entregado del cliente 5 tampoco", extra: "INSERT INTO pedidos VALUES (8, 5, '2027-02-01', 'entregado');", check: "SELECT id, urgente FROM pedidos WHERE cliente_id = 5 ORDER BY id", expected: [[6, 1], [8, 0]] }
    ]
  });
  alterno("sql-agenda", "sql-dos-meses", "En enero y en febrero", {
    base: "tienda", ordered: true, difficulty: "Media", columns: ["cliente_id"],
    description: "Muestra el `cliente_id` de quienes hicieron pedidos en enero y también en febrero de 2027, sin contar los cancelados. Ordena por cliente.",
    hints: ["Son dos consultas: una por mes.", "`UNION` junta dos resultados. ¿Cuál deja solo lo que está en los dos?", "Une las dos con `INTERSECT`. El mes se compara con `fecha LIKE '2027-01-%'`."],
    explanation: "Con `WHERE` no alcanza: una fila tiene una sola fecha y no puede ser de los dos meses. `INTERSECT` compara dos listas completas y además quita los repetidos.",
    solution: "SELECT cliente_id FROM pedidos\nWHERE fecha LIKE '2027-01-%' AND estado <> 'cancelado'\nINTERSECT\nSELECT cliente_id FROM pedidos\nWHERE fecha LIKE '2027-02-%' AND estado <> 'cancelado'\nORDER BY cliente_id;",
    tests: [
      { text: "Con los datos de la práctica", expected: [[1]] },
      { text: "Con más pedidos", extra: "INSERT INTO pedidos VALUES (8, 5, '2027-01-02', 'entregado'), (9, 3, '2027-01-03', 'entregado'), (10, 5, '2027-01-09', 'entregado');", expected: [[1], [5]] },
      { text: "Febrero de otro año no cuenta", extra: "INSERT INTO pedidos VALUES (8, 2, '2026-02-10', 'entregado');", expected: [[1]] }
    ]
  });
  alterno("sql-compras", "sql-tabla-turnos", "Un turno por persona y día", {
    base: "deposito", starter: "-- Tu código aquí\n", columns: ["persona", "fecha", "horas"],
    description: "Crea la tabla `turnos` con `persona` (texto), `fecha` (texto) y `horas` (entero), los tres obligatorios. Una persona no puede tener dos turnos en la misma fecha: esas dos columnas juntas son la clave primaria. Las horas van de 1 a 12, y si no se dicen son 8.",
    hints: ["Una clave de dos columnas no se pone en una columna, sino al final: `PRIMARY KEY (persona, fecha)`.", "El límite es una regla: `CHECK (horas BETWEEN 1 AND 12)`.", "`horas INTEGER NOT NULL DEFAULT 8 CHECK (…)`"],
    explanation: "Ninguna de las dos columnas alcanza sola: Ana trabaja muchos días y en un día trabajan muchos. Lo único que no se repite es la pareja. Con la regla en la tabla, ningún programa puede saltársela.",
    solution: "CREATE TABLE turnos (\n  persona TEXT NOT NULL,\n  fecha TEXT NOT NULL,\n  horas INTEGER NOT NULL DEFAULT 8\n    CHECK (horas BETWEEN 1 AND 12),\n  PRIMARY KEY (persona, fecha)\n);",
    tests: [
      { text: "Completa las horas", check: "INSERT INTO turnos (persona, fecha) VALUES ('Ana', '2027-03-01'); SELECT persona, fecha, horas FROM turnos", expected: [["Ana", "2027-03-01", 8]] },
      { text: "La misma persona, otro día; el mismo día, otra persona", check: "INSERT INTO turnos VALUES ('Ana', '2027-03-01', 4), ('Ana', '2027-03-02', 5), ('Leo', '2027-03-01', 6); SELECT persona, fecha, horas FROM turnos ORDER BY horas", expected: [["Ana", "2027-03-01", 4], ["Ana", "2027-03-02", 5], ["Leo", "2027-03-01", 6]] },
      { text: "Rechaza un turno repetido", check: "INSERT OR IGNORE INTO turnos VALUES ('Ana', '2027-03-01', 4), ('Ana', '2027-03-01', 9); SELECT persona, fecha, horas FROM turnos", expected: [["Ana", "2027-03-01", 4]] },
      { text: "Rechaza horas imposibles y datos que faltan", check: "INSERT OR IGNORE INTO turnos VALUES ('Ana', '2027-03-01', 0), ('Ana', '2027-03-02', 13), (NULL, '2027-03-03', 5), ('Leo', NULL, 5), ('Eva', '2027-03-04', 12); SELECT persona, fecha, horas FROM turnos", expected: [["Eva", "2027-03-04", 12]] }
    ]
  });
  alterno("sql-sobre-promedio", "sql-ultimo-dia", "Lo último que entró", {
    base: "deposito", ordered: true, columns: ["pallet", "tipo", "cajas"],
    description: "Muestra los movimientos del último día con actividad en el depósito: `pallet`, `tipo` y `cajas`, ordenados por pallet. No escribas la fecha a mano.",
    hints: ["Primero responde: ¿cuál es la última fecha?", "`SELECT MAX(fecha) FROM movimientos` da un solo valor.", "Esa consulta, entre paréntesis, va donde irías a escribir la fecha."],
    explanation: "Una consulta que da un solo valor se puede usar como si fuera ese valor. Con `ORDER BY fecha DESC LIMIT 1` saldría una sola fila, aunque ese día hubiera habido cinco movimientos.",
    solution: "SELECT pallet, tipo, cajas\nFROM movimientos\nWHERE fecha = (SELECT MAX(fecha) FROM movimientos)\nORDER BY pallet;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P106", "salida", 15]] },
      { text: "Con varios el mismo día", extra: "INSERT INTO movimientos VALUES (11, 'P105', 'salida', 8, '2027-02-09'), (12, 'P100', 'entrada', 3, '2027-02-09');", expected: [["P100", "entrada", 3], ["P105", "salida", 8]] }
    ]
  });
  alterno("sql-etiquetas", "sql-usuario-correo", "Lo que va antes de la arroba", {
    base: "tienda", ordered: true, difficulty: "Media", columns: ["usuario", "largo"],
    description: "De cada cliente con correo, muestra `usuario`, que es lo que está antes de la arroba y en mayúsculas, y `largo`, cuántas letras tiene. Ordena por usuario.",
    hints: ["`instr(correo, '@')` dice en qué posición está la arroba, contando desde 1.", "`substr(texto, desde, cuántas)` corta. ¿Cuántas letras hay antes de la arroba?", "`upper(substr(correo, 1, instr(correo, '@') - 1))`, y deja fuera los correos que faltan."],
    explanation: "Las funciones se leen de dentro hacia fuera: buscar la arroba, cortar hasta ahí y pasar a mayúsculas. En SQL las posiciones empiezan en 1, no en 0 como en JavaScript: de ahí el `- 1`.",
    solution: "SELECT\n  upper(substr(correo, 1, instr(correo, '@') - 1)) AS usuario,\n  instr(correo, '@') - 1 AS largo\nFROM clientes\nWHERE correo IS NOT NULL\nORDER BY usuario;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["ANA", 3], ["JULIA", 5], ["MARTA", 5], ["PEDRO", 5]] },
      { text: "Con otros correos", extra: "INSERT INTO clientes VALUES (7, 'Eva', 'Lima', 'e.sol@tienda.com.pe');", expected: [["ANA", 3], ["E.SOL", 5], ["JULIA", 5], ["MARTA", 5], ["PEDRO", 5]] }
    ]
  });

  alterno("sql-ciudades", "sql-cuantas-ciudades", "En cuántas ciudades vendemos", {
    base: "tienda", conceptos: ["sql-distinct", "sql-agrupar"], columns: ["clientes", "ciudades"],
    description: "Muestra en una sola fila cuántos clientes hay y en cuántas ciudades distintas viven: `clientes` y `ciudades`.",
    hints: ["Son dos cuentas sobre la misma tabla: una de filas y otra de valores sin repetir.", "La primera es `COUNT(*)`. La segunda cuenta una columna, `ciudad`.", "`DISTINCT` también puede ir dentro de la cuenta: `COUNT(DISTINCT ciudad)`."],
    explanation: "`COUNT(ciudad)` daría lo mismo que contar clientes, porque cada uno tiene la suya. Con `DISTINCT` dentro, los repetidos se quitan antes de contar. Fuera, en `SELECT DISTINCT`, no serviría: ya hay una sola fila.",
    solution: "SELECT\n  COUNT(*) AS clientes,\n  COUNT(DISTINCT ciudad) AS ciudades\nFROM clientes;",
    tests: [
      { text: "Con los datos de la práctica", expected: [[6, 4]] },
      { text: "Con uno de una ciudad nueva y otro de Lima", extra: "INSERT INTO clientes VALUES (7, 'Eva Sol', 'Tacna', NULL), (8, 'Teo Gil', 'Lima', NULL);", expected: [[8, 5]] }
    ]
  });
  alterno("sql-contactos", "sql-contar-ubicados", "Ubicados y sin ubicar", {
    base: "deposito", conceptos: ["sql-null", "sql-agrupar"], columns: ["total", "ubicados", "pendientes"],
    description: "Muestra en una sola fila cuántos pallets hay, cuántos tienen ubicación y cuántos no: `total`, `ubicados` y `pendientes`.",
    hints: ["Un pallet sin ubicar tiene `NULL` en `ubicacion`. ¿Cuenta igual que los demás?", "`COUNT(*)` cuenta filas; `COUNT(columna)`, solo las que tienen un dato en esa columna.", "Los pendientes son la resta de las dos cuentas."],
    explanation: "Las cuentas se saltan los `NULL`: por eso `COUNT(*)` y `COUNT(ubicacion)` dan distinto, y esa diferencia es lo que falta. Lo mismo hace `AVG`: un dato vacío no baja el promedio, porque no entra.",
    solution: "SELECT\n  COUNT(*) AS total,\n  COUNT(ubicacion) AS ubicados,\n  COUNT(*) - COUNT(ubicacion) AS pendientes\nFROM pallets;",
    tests: [
      { text: "Con los datos de la práctica", expected: [[7, 6, 1]] },
      { text: "Si llegan dos sin ubicar", extra: "INSERT INTO pallets VALUES ('P200', 'Cera', 5, '2028-01-01', NULL), ('P201', 'Cera', 5, '2028-01-01', NULL);", expected: [[9, 6, 3]] },
      { text: "Si se ubican todos", extra: "UPDATE pallets SET ubicacion = 'C-01' WHERE ubicacion IS NULL;", expected: [[7, 7, 0]] }
    ]
  });

  // ===== Git =====
  alterno("git-buscar-cambio", "git-desde-cuando", "¿Cuándo apareció esa línea?", {
    base: "tienda",
    extra: "echo \"Horario: 9 a 18.\" >> README.md\ngit commit -am \"Agrega el horario\"\nsed -i 's/9 a 18/9 a 20/' README.md\necho \"// revisado\" >> productos.js\ngit commit -am \"Pequeños cambios\"\necho \"Envíos a todo el país.\" >> README.md\ngit commit -am \"Anuncia los envíos\"",
    description: "README.md dice que la tienda abre de 9 a 20, y antes decía 18. Busca en el historial qué commit lo cambió y crea en ese commit una rama llamada `horario-nuevo`.\n\nQuédate en `main`: no hay que cambiar nada más.",
    hints: ["`git log --oneline README.md` muestra solo los commits que tocaron ese archivo.", "`git show` seguido del código de un commit enseña qué cambió en él.", "`git branch horario-nuevo código` crea la rama ahí, sin moverte."],
    explanation: "El mensaje «Pequeños cambios» no ayuda: por eso hubo que abrir el commit. Un buen mensaje le ahorra ese trabajo al que busque dentro de seis meses, que casi siempre eres tú.",
    solution: "git log --oneline README.md\ngit show HEAD~1\ngit branch horario-nuevo HEAD~1",
    tests: [
      { text: "La rama está en el commit que lo cambió", look: ["ramas", "horario-nuevo", "0"], expected: "Pequeños cambios" },
      { text: "Sigues en main", look: "rama", expected: "main" },
      { text: "main no cambió", look: "ultimos", expected: ["Anuncia los envíos", "Pequeños cambios", "Agrega el horario"] }
    ]
  });
  alterno("git-conflicto", "git-conflicto-nombre", "Dos nombres para la tienda", {
    base: "tienda",
    extra: "git switch -c marca\nsed -i 's/# Tienda/# La Esquina/' README.md\ngit commit -am \"Cambia el nombre\"\ngit switch main\nsed -i 's/# Tienda/# Tienda de barrio/' README.md\ngit commit -am \"Describe la tienda\"",
    description: "Une la rama `marca` en `main`. Las dos cambiaron la primera línea de README.md, así que va a haber un conflicto.\n\nLa primera línea tiene que quedar `# La Esquina, tienda de barrio`. La segunda, `Abre index.html en el navegador.`, no cambia.",
    hints: ["`git merge marca` se detiene y deja marcas en README.md. Míralo con `cat README.md`.", "Escribe el archivo como tiene que quedar, sin `<<<<<<<`, `=======` ni `>>>>>>>`.", "Con `printf '…\\n…\\n' > README.md` lo escribes entero. Después, `git add` y `git commit`."],
    explanation: "Git junta solo lo que cambió en lugares distintos. Cuando las dos ramas tocan la misma línea, no adivina: te muestra las dos y tú decides. La respuesta puede ser una, la otra o, como aquí, una tercera.",
    solution: "git merge marca\nprintf '# La Esquina, tienda de barrio\\nAbre index.html en el navegador.\\n' > README.md\ngit add README.md\ngit commit -m \"Une el nombre nuevo\"",
    tests: [
      { text: "README.md quedó bien y sin marcas", look: ["archivos", "README.md"], expected: "# La Esquina, tienda de barrio\nAbre index.html en el navegador.\n" },
      { text: "La unión tiene los commits de las dos ramas", look: "uniones", expected: 1 },
      { text: "No queda nada pendiente", look: "limpio", expected: true },
      { text: "Estás en main", look: "rama", expected: "main" }
    ]
  });
  alterno("git-subir-rama", "git-seguir-rama", "Seguir el trabajo de Luis", {
    base: "equipo", difficulty: "Media",
    extra: "@luis git switch -c ofertas\n@luis echo \"Pan: 2 por 1\" > ofertas.txt\n@luis git add ofertas.txt\n@luis git commit -m \"Empieza las ofertas\"\n@luis git push -u origin ofertas",
    description: "Luis empezó la rama `ofertas`, la subió y se fue de vacaciones. Continúa tú.\n\n- Trae su rama y pásate a ella.\n- Agrega a ofertas.txt la línea `Miel: 10 % menos` y guárdala: `Agrega la miel`.\n- Súbela.",
    hints: ["Tu computadora todavía no sabe que la rama existe: `git fetch` pregunta al servidor.", "Después, `git switch ofertas` crea la tuya a partir de la de Luis y las deja unidas.", "Con `>>` agregas una línea al final sin borrar lo anterior. Como ya están unidas, alcanza con `git push`."],
    explanation: "`fetch` trae lo nuevo sin tocar tus archivos. Al pasarte a una rama que solo está en el servidor, Git crea la tuya y recuerda de dónde viene: por eso el `push` no necesita más datos.",
    solution: "git fetch\ngit switch ofertas\necho \"Miel: 10 % menos\" >> ofertas.txt\ngit commit -am \"Agrega la miel\"\ngit push",
    tests: [
      { text: "En el servidor está lo de Luis y lo tuyo", look: ["servidor", "ofertas"], expected: ["Agrega la miel", "Empieza las ofertas", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "El archivo tiene las dos ofertas", look: ["subido", "ofertas", "ofertas.txt"], expected: "Pan: 2 por 1\nMiel: 10 % menos\n" },
      { text: "Estás en ofertas", look: "rama", expected: "ofertas" },
      { text: "main no cambió en el servidor", look: ["servidor", "main"], expected: ["Explica cómo abrirla", "Agrega el total", "Primera versión"] }
    ]
  });
  alterno("git-push-rechazado", "git-traer-antes", "Traer antes de empezar", {
    base: "equipo", difficulty: "Fácil",
    extra: "@luis echo \"Contacto: hola@tienda.com\" >> README.md\n@luis git commit -am \"Agrega el contacto\"\n@luis git push",
    description: "Luis subió un cambio a `main` y tú todavía no lo tienes. Trae lo nuevo antes de trabajar.\n\nDespués agrega al final de README.md la línea `Abierto de 9 a 18.`, guárdala con el mensaje `Agrega el horario` y súbela. No tiene que haber conflictos ni commits de unión.",
    hints: ["Si empiezas a escribir sin traer lo de Luis, los dos habrán tocado el final del mismo archivo.", "`git pull` trae los commits y actualiza tus archivos.", "Después: `echo … >> README.md`, `git commit -am …` y `git push`."],
    explanation: "Traer primero cuesta una orden; no hacerlo, un conflicto. Como no tenías nada nuevo, `pull` solo avanza tu `main` hasta el del servidor: no hace falta unir nada.",
    solution: "git pull\necho \"Abierto de 9 a 18.\" >> README.md\ngit commit -am \"Agrega el horario\"\ngit push",
    tests: [
      { text: "En el servidor están los dos, el tuyo al final", look: ["servidor", "main"], expected: ["Agrega el horario", "Agrega el contacto", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "README.md tiene las dos líneas", look: ["subido", "main", "README.md"], expected: "# Tienda\nAbre index.html en el navegador.\nContacto: hola@tienda.com\nAbierto de 9 a 18.\n" },
      { text: "Sin commits de unión", look: "uniones", expected: 0 }
    ]
  });
  alterno("git-al-dia", "git-juntar-commits", "Tres commits que son uno", {
    base: "tienda", difficulty: "Media",
    extra: "git switch -c cupones\necho \"// cupones\" > cupones.js\ngit add .\ngit commit -m \"cupones\"\necho \"const CUPON = 'SOL';\" >> cupones.js\ngit commit -am \"ahora sí\"\nsed -i 's/SOL/SOL10/' cupones.js\ngit commit -am \"arreglo\"",
    description: "En la rama `cupones` hiciste tres commits con mensajes que no dicen nada: «cupones», «ahora sí» y «arreglo». No subiste ninguno.\n\nConviértelos en un solo commit con el mensaje `Agrega los cupones`, con el mismo contenido final.",
    hints: ["Se puede volver atrás en el historial sin perder los archivos.", "`git reset --soft HEAD~3` deshace los tres commits y deja todo preparado.", "Después basta con un `git commit -m`. Con `--hard` habrías perdido el trabajo."],
    explanation: "`--soft` mueve la rama pero no toca los archivos ni lo preparado: los tres cambios quedan juntos, listos para un commit. Hazlo solo con commits que no subiste; si alguien ya los tiene, reescribirlos le rompe el historial.",
    solution: "git reset --soft HEAD~3\ngit commit -m \"Agrega los cupones\"",
    tests: [
      { text: "Queda un solo commit nuevo", look: "ultimos", expected: ["Agrega los cupones"] },
      { text: "Con el contenido final", look: ["archivos", "cupones.js"], expected: "// cupones\nconst CUPON = 'SOL10';\n" },
      { text: "Sigues en cupones, sin nada pendiente", look: "limpio", expected: true },
      { text: "main no cambió", look: ["ramas", "main"], expected: ["Explica cómo abrirla", "Agrega el total", "Primera versión"] }
    ]
  });
  alterno("git-amend", "git-clave-guardada", "Una clave que no debía estar", {
    base: "tienda", difficulty: "Media",
    extra: "echo \"CLAVE=abc123\" > claves.txt\necho \"// pagos\" > pagos.js\ngit add .\ngit commit -m \"Agrega los pagos\"",
    description: "Tu último commit incluyó claves.txt por error. Todavía no lo subiste.\n\nCorrige ese mismo commit, sin crear otro: tiene que llevar pagos.js y un .gitignore que ignore claves.txt, pero no claves.txt. El archivo sigue en tu carpeta, porque lo necesitas.",
    hints: ["`git rm` borra el archivo también de la carpeta, salvo que le agregues una opción.", "`git rm --cached claves.txt` lo quita de Git y lo deja en la carpeta.", "Crea el .gitignore, prepáralo con `git add` y termina con `git commit --amend --no-edit`."],
    explanation: "`.gitignore` no afecta a lo que Git ya sigue: primero hay que sacarlo. Corregir el commit funciona porque no lo subiste. Si ya estuviera en el servidor, la clave seguiría en el historial y lo correcto sería cambiarla.",
    solution: "git rm --cached claves.txt\necho \"claves.txt\" > .gitignore\ngit add .gitignore\ngit commit --amend --no-edit",
    tests: [
      { text: "Un solo commit nuevo, con el mismo mensaje", look: "ultimos", expected: ["Agrega los pagos"] },
      { text: "Lleva pagos.js y .gitignore, sin la clave", look: ["tocados", "0"], expected: [".gitignore", "pagos.js"] },
      { text: "La clave sigue en tu carpeta", look: ["carpeta", "claves.txt"], expected: "CLAVE=abc123\n" },
      { text: "Y Git la ignora", look: "limpio", expected: true }
    ]
  });
  alterno("git-revert", "git-recuperar-archivo", "Lo borré sin querer", {
    base: "tienda", difficulty: "Fácil",
    extra: "echo \"Contacto: hola@tienda.com\" >> README.md\nrm total.js\necho \"// prueba\" >> productos.js\ngit add productos.js",
    description: "Todavía no guardaste nada, y hay tres cambios en la carpeta:\n\n- total.js se borró sin querer: recupéralo.\n- productos.js tiene una línea de prueba y ya está preparado para el commit: deshaz ese cambio del todo.\n- README.md tiene el contacto: guárdalo en un commit, `Agrega el contacto`.",
    hints: ["`git status` dice en qué estado está cada uno.", "`git restore archivo` lo deja como en el último commit.", "Si ya está preparado, primero se saca: `git restore --staged productos.js`, y después otra vez sin `--staged`."],
    explanation: "Hay tres lugares: tu carpeta, lo preparado y lo guardado. `restore` trae de la derecha a la izquierda, y por eso un cambio ya preparado necesita dos pasos. Lo que nunca se preparó ni se guardó no se puede recuperar.",
    solution: "git restore total.js\ngit restore --staged productos.js\ngit restore productos.js\ngit commit -am \"Agrega el contacto\"",
    tests: [
      { text: "total.js volvió", look: ["carpeta", "total.js"], expected: "function total(precios) {\n  let suma = 0;\n  for (const p of precios) suma += p;\n  return suma;\n}\n" },
      { text: "Un commit nuevo, solo con README.md", look: "tocados", expected: [["README.md"]] },
      { text: "Con su mensaje", look: "ultimos", expected: ["Agrega el contacto"] },
      { text: "No queda nada pendiente", look: "limpio", expected: true }
    ]
  });
  alterno("git-arreglo-urgente", "git-interrupcion", "Te interrumpen a mitad de algo", {
    base: "tienda",
    extra: "git switch -c buscador\necho \"// buscador a medias\" >> productos.js",
    description: "Estás en la rama `buscador` con un cambio a medias en productos.js, y te piden un arreglo urgente en `main`.\n\n- Aparta tu cambio sin hacer un commit.\n- En `main`, agrega a README.md la línea `Cerrado los lunes.` y guárdala: `Avisa del cierre`.\n- Vuelve a `buscador` y recupera tu cambio, que sigue a medias.",
    hints: ["Hay un lugar para dejar cambios un rato: `git stash`.", "Guarda, cambia de rama, arregla, vuelve.", "`git stash pop` los trae de vuelta y vacía ese lugar."],
    explanation: "`stash` deja la carpeta limpia sin ensuciar el historial con un commit «a medias». Conviene recuperarlo pronto: es fácil olvidar que está ahí. Para algo que va a durar días, mejor un commit en su rama.",
    solution: "git stash\ngit switch main\necho \"Cerrado los lunes.\" >> README.md\ngit commit -am \"Avisa del cierre\"\ngit switch buscador\ngit stash pop",
    tests: [
      { text: "main tiene el arreglo", look: ["ramas", "main"], expected: ["Avisa del cierre", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "Estás en buscador", look: "rama", expected: "buscador" },
      { text: "Tu cambio sigue a medias", look: "modificado", expected: ["productos.js"] },
      { text: "Y no quedó nada apartado", look: "enStash", expected: 0 }
    ]
  });

  // ===== Java =====
  alterno("ja-presentar", "ja-recibo-cafe", "El recibo del café", {
    starter: "static void recibo(String producto, int cantidad, int precio) {\n  // Tu código aquí\n}\n",
    description: "Escribe `recibo`, que imprime tres líneas: el producto con la cantidad, como `Café x 2`; una línea de diez guiones; y `Total: 24`, con la cantidad por el precio.",
    hints: ["`System.out.println` imprime una línea y pasa a la siguiente.", "Con `+` unes texto y números, pero las cuentas van entre paréntesis.", "`\"-\".repeat(10)` da los diez guiones."],
    explanation: "Java lee `+` de izquierda a derecha: en cuanto aparece un texto, lo demás se pega como texto. Con `*` no pasaría porque va antes, pero los paréntesis dejan claro qué es cuenta y qué es texto.",
    solution: "static void recibo(String producto, int cantidad, int precio) {\n  System.out.println(producto + \" x \" + cantidad);\n  System.out.println(\"-\".repeat(10));\n  System.out.println(\"Total: \" + (cantidad * precio));\n}",
    try: "recibo(\"Café\", 2, 12);",
    tests: [
      { text: "Dos cafés", run: "recibo(\"Café\", 2, 12);", expected: "Café x 2\n----------\nTotal: 24" },
      { text: "Diez panes", run: "recibo(\"Pan\", 10, 5);", expected: "Pan x 10\n----------\nTotal: 50" },
      { text: "Gratis", run: "recibo(\"Agua\", 1, 0);", expected: "Agua x 1\n----------\nTotal: 0" }
    ]
  });
  alterno("ja-mayor", "ja-unir-palabras", "Unir todas las que haya", {
    difficulty: "Media",
    starter: "static String unir(String separador, String... partes) {\n  return null;\n}\n",
    description: "Escribe `unir`: junta todas las partes con el separador entre ellas, sin que sobre al principio ni al final. Sin partes, devuelve un texto vacío. No uses `String.join`.",
    hints: ["`String... partes` se usa dentro como un array: tiene `length` y se recorre con `for`.", "El separador va antes de cada parte, menos de la primera.", "Usa un `StringBuilder` y un `for` con índice: `if (i > 0) sb.append(separador);`"],
    explanation: "Los tres puntos dejan llamar con cualquier cantidad de datos; dentro son un array. Solo puede haber uno y va al final. `StringBuilder` agrega sin crear un texto nuevo en cada vuelta, que es lo que haría `+=`.",
    solution: "static String unir(String separador, String... partes) {\n  StringBuilder sb = new StringBuilder();\n  for (int i = 0; i < partes.length; i++) {\n    if (i > 0) sb.append(separador);\n    sb.append(partes[i]);\n  }\n  return sb.toString();\n}",
    try: "System.out.println(unir(\", \", \"pan\", \"miel\", \"té\"));",
    tests: [
      { text: "Tres partes", run: "System.out.println(unir(\", \", \"pan\", \"miel\", \"té\"));", expected: "pan, miel, té" },
      { text: "Una sola", run: "System.out.println(unir(\"-\", \"sol\"));", expected: "sol" },
      { text: "Ninguna", run: "System.out.println(unir(\"-\").length());", expected: "0" },
      { text: "Con una parte vacía al principio", run: "System.out.println(unir(\"/\", \"\", \"inicio\", \"fotos\"));", expected: "/inicio/fotos" }
    ]
  });
  alterno("ja-invertir", "ja-rotar", "El último pasa al principio", {
    difficulty: "Media",
    starter: "static int[] rotar(int[] datos) {\n  return null;\n}\n",
    description: "Escribe `rotar`: devuelve un array nuevo con todos los números corridos un lugar a la derecha, y el último al principio. El original no tiene que cambiar.",
    hints: ["Crea un array del mismo tamaño: `new int[datos.length]`.", "El número que estaba en `i` va a `i + 1`. ¿Y el último?", "`(i + 1) % datos.length` da el lugar correcto para todos, también para el último."],
    explanation: "El resto de la división hace que después del último lugar venga el 0, como en un reloj. Con un array vacío el bucle no da ninguna vuelta, así que nunca se llega a dividir entre 0.",
    solution: "static int[] rotar(int[] datos) {\n  int[] nuevo = new int[datos.length];\n  for (int i = 0; i < datos.length; i++) {\n    nuevo[(i + 1) % datos.length] = datos[i];\n  }\n  return nuevo;\n}",
    try: "System.out.println(Arrays.toString(rotar(new int[]{1, 2, 3})));",
    tests: [
      { text: "Tres números", run: "System.out.println(Arrays.toString(rotar(new int[]{1, 2, 3})));", expected: "[3, 1, 2]" },
      { text: "Uno solo", run: "System.out.println(Arrays.toString(rotar(new int[]{7})));", expected: "[7]" },
      { text: "Vacío", run: "System.out.println(Arrays.toString(rotar(new int[]{})));", expected: "[]" },
      { text: "El original no cambia", run: "int[] a = {1, 2};\nrotar(a);\nSystem.out.println(Arrays.toString(a));", expected: "[1, 2]" }
    ]
  });
  alterno("ja-termo", "ja-ascensor", "Un ascensor", {
    starter: "class Ascensor {\n  // Tu código aquí\n\n  Ascensor(int pisos) {\n  }\n\n  void subir() {\n  }\n\n  void bajar() {\n  }\n\n  int piso() {\n    return 0;\n  }\n}\n",
    description: "Completa `Ascensor`. Se crea con la cantidad de pisos y empieza en el 0. `subir` y `bajar` lo mueven un piso, pero no pasa del último ni baja del 0. Con 3 pisos, los pisos son 0, 1, 2 y 3. `piso` dice dónde está.",
    hints: ["Hacen falta dos campos: dónde está y hasta dónde llega.", "El segundo no cambia nunca: decláralo `final`.", "En `subir`: `if (piso < ultimo) piso++;`"],
    explanation: "Los campos guardan el estado de cada ascensor: dos objetos de la misma clase están en pisos distintos. Como los campos son privados, solo `subir` y `bajar` lo mueven, y las reglas se cumplen siempre.",
    solution: "class Ascensor {\n  private final int ultimo;\n  private int piso = 0;\n\n  Ascensor(int pisos) {\n    this.ultimo = pisos;\n  }\n\n  void subir() {\n    if (piso < ultimo) piso++;\n  }\n\n  void bajar() {\n    if (piso > 0) piso--;\n  }\n\n  int piso() {\n    return piso;\n  }\n}",
    try: "Ascensor a = new Ascensor(3);\na.subir();\nSystem.out.println(a.piso());",
    tests: [
      { text: "Sube y baja", run: "Ascensor a = new Ascensor(3);\na.subir();\na.subir();\na.bajar();\nSystem.out.println(a.piso());", expected: "1" },
      { text: "No pasa del último", run: "Ascensor a = new Ascensor(3);\nfor (int i = 0; i < 9; i++) a.subir();\nSystem.out.println(a.piso());", expected: "3" },
      { text: "No baja del 0", run: "Ascensor a = new Ascensor(3);\na.bajar();\na.subir();\nSystem.out.println(a.piso());", expected: "1" },
      { text: "Cada uno está en su piso", run: "Ascensor a = new Ascensor(5), b = new Ascensor(5);\na.subir();\nSystem.out.println(a.piso() + \" \" + b.piso());", expected: "1 0" }
    ]
  });
  alterno("ja-numerar", "ja-temperatura", "Crear de otra forma", {
    starter: "class Temperatura {\n  static final double CERO_ABSOLUTO = -273.15;\n\n  // Tu código aquí\n\n  Temperatura(double celsius) {\n  }\n\n  static Temperatura desdeFahrenheit(double f) {\n    return null;\n  }\n\n  double celsius() {\n    return 0;\n  }\n}\n",
    description: "Completa `Temperatura`, que guarda los grados Celsius. `Temperatura.desdeFahrenheit(f)` crea una a partir de Fahrenheit: resta 32, multiplica por 5 y divide entre 9. Si los grados quedan por debajo de `CERO_ABSOLUTO`, se guardan como `CERO_ABSOLUTO`, se cree como se cree.",
    hints: ["Un método `static` se llama desde la clase, sin tener ningún objeto: por eso puede crear el primero.", "`desdeFahrenheit` hace la cuenta y devuelve `new Temperatura(…)`.", "El límite va en el constructor, `Math.max(celsius, CERO_ABSOLUTO)`: así vale para las dos formas."],
    explanation: "`static` es de la clase, no de cada objeto. Dos constructores que reciben un `double` serían iguales para Java; un método con nombre dice qué recibe. Y como pasa por el constructor, la regla está en un solo lugar.",
    solution: "class Temperatura {\n  static final double CERO_ABSOLUTO = -273.15;\n\n  private final double celsius;\n\n  Temperatura(double celsius) {\n    this.celsius = Math.max(celsius, CERO_ABSOLUTO);\n  }\n\n  static Temperatura desdeFahrenheit(double f) {\n    return new Temperatura((f - 32) * 5 / 9);\n  }\n\n  double celsius() {\n    return celsius;\n  }\n}",
    try: "System.out.println(Temperatura.desdeFahrenheit(212).celsius());",
    tests: [
      { text: "Desde Celsius", run: "System.out.println(new Temperatura(21.5).celsius());", expected: "21.5" },
      { text: "Desde Fahrenheit", run: "System.out.println(Temperatura.desdeFahrenheit(212).celsius());\nSystem.out.println(Temperatura.desdeFahrenheit(32).celsius());", expected: "100.0\n0.0" },
      { text: "Nunca por debajo del límite", run: "System.out.println(new Temperatura(-500).celsius());\nSystem.out.println(Temperatura.desdeFahrenheit(-1000).celsius());", expected: "-273.15\n-273.15" }
    ]
  });
  alterno("ja-empleados", "ja-entradas-cine", "Entradas de cine", {
    starter: "abstract class Entrada {\n  protected final int base;\n\n  Entrada(int base) {\n    this.base = base;\n  }\n\n  abstract int precio();\n\n  // Escribe aquí toString\n}\n\n// Escribe aquí General, Infantil y Funcion3D\n",
    description: "Completa las entradas de un cine. `General` cuesta el precio base. `Infantil` cuesta la mitad. `Funcion3D` es una `General` que suma 4. Al imprimir cualquiera se ve su precio, como `Entrada: 10`; escribe `toString` una sola vez, en `Entrada`.",
    hints: ["Cada clase hereda con `extends` y le pasa la base a la de arriba con `super(base)`.", "`Funcion3D` hereda de `General` y puede reutilizar su cuenta: `super.precio() + 4`.", "En `Entrada`, `toString` llama a `precio()`: cada clase usa el suyo."],
    explanation: "`toString` está en la clase de arriba, que ni sabe cuánto cuesta cada entrada. Al llamar a `precio()`, Java usa el de la clase verdadera del objeto. Por eso se puede agregar otro tipo sin tocar lo que ya funciona.",
    solution: "abstract class Entrada {\n  protected final int base;\n\n  Entrada(int base) {\n    this.base = base;\n  }\n\n  abstract int precio();\n\n  @Override\n  public String toString() {\n    return \"Entrada: \" + precio();\n  }\n}\n\nclass General extends Entrada {\n  General(int base) {\n    super(base);\n  }\n\n  @Override\n  int precio() {\n    return base;\n  }\n}\n\nclass Infantil extends Entrada {\n  Infantil(int base) {\n    super(base);\n  }\n\n  @Override\n  int precio() {\n    return base / 2;\n  }\n}\n\nclass Funcion3D extends General {\n  Funcion3D(int base) {\n    super(base);\n  }\n\n  @Override\n  int precio() {\n    return super.precio() + 4;\n  }\n}",
    try: "System.out.println(new Funcion3D(10));",
    tests: [
      { text: "Los tres precios", run: "System.out.println(new General(10));\nSystem.out.println(new Infantil(10));\nSystem.out.println(new Funcion3D(10));", expected: "Entrada: 10\nEntrada: 5\nEntrada: 14" },
      { text: "Todas son entradas", run: "int total = 0;\nfor (Entrada e : List.of(new General(8), new Infantil(8), new Funcion3D(8))) total += e.precio();\nSystem.out.println(total);", expected: "24" },
      { text: "La de 3D es también general", run: "Entrada e = new Funcion3D(1);\nSystem.out.println(e instanceof General);", expected: "true" }
    ]
  });
  alterno("ja-figuras", "ja-avisos", "Avisar por donde sea", {
    starter: "interface Canal {\n  String enviar(String texto);\n}\n\n// Escribe aquí Correo y Mensaje\n\nstatic List<String> avisar(List<Canal> canales, String texto) {\n  return null;\n}\n",
    description: "`Correo` y `Mensaje` cumplen la interfaz `Canal`. `new Correo(\"ana@mail.com\").enviar(\"Hola\")` da `ana@mail.com: Hola`. `new Mensaje(5).enviar(\"Hola\")` da `[5] Hola`, y si el texto pasa de 10 letras, solo las primeras 10. `avisar` envía el texto por todos los canales y devuelve las respuestas.",
    hints: ["Cada clase usa `implements Canal` y escribe su propio `enviar`, que tiene que ser `public`.", "Para cortar sin pasarte: `texto.substring(0, Math.min(10, texto.length()))`.", "`avisar` recorre la lista y llama a `enviar` sin preguntar de qué tipo es cada canal."],
    explanation: "`avisar` solo conoce la interfaz. Si mañana hay un canal nuevo, funciona sin cambiarlo. Si dentro hubiera un `if` por cada tipo, habría que acordarse de tocarlo cada vez.",
    solution: "interface Canal {\n  String enviar(String texto);\n}\n\nclass Correo implements Canal {\n  private final String direccion;\n\n  Correo(String direccion) {\n    this.direccion = direccion;\n  }\n\n  @Override\n  public String enviar(String texto) {\n    return direccion + \": \" + texto;\n  }\n}\n\nclass Mensaje implements Canal {\n  private final int numero;\n\n  Mensaje(int numero) {\n    this.numero = numero;\n  }\n\n  @Override\n  public String enviar(String texto) {\n    String corto = texto.substring(0, Math.min(10, texto.length()));\n    return \"[\" + numero + \"] \" + corto;\n  }\n}\n\nstatic List<String> avisar(List<Canal> canales, String texto) {\n  List<String> respuestas = new ArrayList<>();\n  for (Canal c : canales) respuestas.add(c.enviar(texto));\n  return respuestas;\n}",
    try: "System.out.println(avisar(List.of(new Correo(\"ana@mail.com\"), new Mensaje(5)), \"Hola\"));",
    tests: [
      { text: "Por los dos canales", run: "System.out.println(avisar(List.of(new Correo(\"ana@mail.com\"), new Mensaje(5)), \"Hola\"));", expected: "[ana@mail.com: Hola, [5] Hola]" },
      { text: "El mensaje se corta en 10 letras", run: "System.out.println(new Mensaje(7).enviar(\"Tu pedido ya salió\"));", expected: "[7] Tu pedido " },
      { text: "El correo no se corta", run: "System.out.println(new Correo(\"a@b.c\").enviar(\"Tu pedido ya salió\"));", expected: "a@b.c: Tu pedido ya salió" },
      { text: "Con otro canal cualquiera", run: "System.out.println(avisar(List.of(t -> t.toUpperCase()), \"hola\"));", expected: "[HOLA]" }
    ]
  });
  alterno("ja-contar-palabras", "ja-ganador", "Quién ganó la votación", {
    conceptos: ["ja-mapas", "ja-bucles"],
    difficulty: "Media",
    starter: "static String ganador(List<String> votos) {\n  return null;\n}\n",
    description: "Escribe `ganador`: recibe un voto por persona y devuelve el nombre más votado. Si hay empate, el que va antes en orden alfabético. Sin votos, devuelve `Nadie`.",
    hints: ["Primero cuenta: un `Map` de nombre a cantidad, con `merge(voto, 1, Integer::sum)`.", "Con un `TreeMap`, los nombres se recorren en orden alfabético.", "Recorre `entrySet()` y cambia de ganador solo si tiene más votos, no si empata."],
    explanation: "El mapa evita recorrer la lista una vez por cada candidato. El desempate sale gratis: como `TreeMap` va en orden, el primero que alcanza el máximo se queda, siempre que compares con `>` y no con `>=`.",
    solution: "static String ganador(List<String> votos) {\n  Map<String, Integer> cuenta = new TreeMap<>();\n  for (String voto : votos) cuenta.merge(voto, 1, Integer::sum);\n  String mejor = \"Nadie\";\n  int maximo = 0;\n  for (Map.Entry<String, Integer> e : cuenta.entrySet()) {\n    if (e.getValue() > maximo) {\n      maximo = e.getValue();\n      mejor = e.getKey();\n    }\n  }\n  return mejor;\n}",
    try: "System.out.println(ganador(List.of(\"Ana\", \"Luis\", \"Ana\")));",
    tests: [
      { text: "Con mayoría", run: "System.out.println(ganador(List.of(\"Ana\", \"Luis\", \"Luis\", \"Eva\")));", expected: "Luis" },
      { text: "Con empate", run: "System.out.println(ganador(List.of(\"Teo\", \"Eva\", \"Teo\", \"Eva\", \"Ana\")));", expected: "Eva" },
      { text: "Un solo voto", run: "System.out.println(ganador(List.of(\"Zoe\")));", expected: "Zoe" },
      { text: "Sin votos", run: "System.out.println(ganador(List.of()));", expected: "Nadie" }
    ]
  });
  alterno("ja-ordenar-productos", "ja-ordenar-palabras", "De la más corta a la más larga", {
    difficulty: "Fácil",
    starter: "static List<String> porLargo(List<String> palabras) {\n  return null;\n}\n",
    description: "Escribe `porLargo`: devuelve las palabras de la más corta a la más larga. Si miden lo mismo, en orden alfabético. La lista que recibe no tiene que cambiar.",
    hints: ["Copia la lista antes de ordenar: `new ArrayList<>(palabras)`.", "`Comparator.comparing(String::length)` ordena por el largo.", "Para el desempate, `.thenComparing(Comparator.naturalOrder())`."],
    explanation: "`sort` cambia la lista que ordena, y la de quien te llama no es tuya: por eso se copia. `comparing` dice por qué dato comparar y `thenComparing` solo entra cuando el primero empata.",
    solution: "static List<String> porLargo(List<String> palabras) {\n  List<String> copia = new ArrayList<>(palabras);\n  copia.sort(Comparator.comparing(String::length)\n    .thenComparing(Comparator.naturalOrder()));\n  return copia;\n}",
    try: "System.out.println(porLargo(List.of(\"miel\", \"té\", \"pan\")));",
    tests: [
      { text: "Por el largo", run: "System.out.println(porLargo(List.of(\"miel\", \"té\", \"pan\")));", expected: "[té, pan, miel]" },
      { text: "Con empates", run: "System.out.println(porLargo(List.of(\"uva\", \"sal\", \"arroz\", \"ajo\")));", expected: "[ajo, sal, uva, arroz]" },
      { text: "La original no cambia", run: "List<String> l = new ArrayList<>(List.of(\"bb\", \"a\"));\nporLargo(l);\nSystem.out.println(l);", expected: "[bb, a]" },
      { text: "Vacía", run: "System.out.println(porLargo(List.of()));", expected: "[]" }
    ]
  });
  alterno("ja-cola-turnos", "ja-recientes", "Los últimos que viste", {
    starter: "class Recientes<T> {\n  // Tu código aquí\n\n  Recientes(int limite) {\n  }\n\n  void ver(T cosa) {\n  }\n\n  List<T> lista() {\n    return null;\n  }\n}\n",
    description: "Completa `Recientes<T>`, la lista de lo último que se vio, para cualquier tipo. `ver` pone la cosa al principio; si ya estaba, la mueve en lugar de repetirla. Guarda como máximo `limite` cosas y olvida las más viejas. `lista` devuelve una copia, de la más nueva a la más vieja.",
    hints: ["Un `ArrayDeque<T>` agrega y quita por los dos lados.", "En `ver`: quita la cosa si estaba, ponla al principio y, si te pasaste, saca la última.", "`remove(cosa)` no falla si no está. Después, `addFirst` y `removeLast`."],
    explanation: "`<T>` deja que quien la usa elija el tipo y el compilador lo revise: en unos `Recientes<String>` no entra un número. Quitar antes de agregar resuelve los dos casos, esté o no, sin preguntar.",
    solution: "class Recientes<T> {\n  private final int limite;\n  private final Deque<T> cosas = new ArrayDeque<>();\n\n  Recientes(int limite) {\n    this.limite = limite;\n  }\n\n  void ver(T cosa) {\n    cosas.remove(cosa);\n    cosas.addFirst(cosa);\n    if (cosas.size() > limite) cosas.removeLast();\n  }\n\n  List<T> lista() {\n    return new ArrayList<>(cosas);\n  }\n}",
    try: "Recientes<String> r = new Recientes<>(2);\nr.ver(\"Pan\");\nr.ver(\"Té\");\nr.ver(\"Miel\");\nSystem.out.println(r.lista());",
    tests: [
      { text: "La más nueva va primero", run: "Recientes<String> r = new Recientes<>(5);\nr.ver(\"Pan\");\nr.ver(\"Té\");\nSystem.out.println(r.lista());", expected: "[Té, Pan]" },
      { text: "Olvida las viejas", run: "Recientes<String> r = new Recientes<>(2);\nfor (String s : List.of(\"a\", \"b\", \"c\")) r.ver(s);\nSystem.out.println(r.lista());", expected: "[c, b]" },
      { text: "Si se repite, se mueve", run: "Recientes<Integer> r = new Recientes<>(4);\nfor (int n : new int[]{1000, 2000, 3000, 1000}) r.ver(n);\nSystem.out.println(r.lista());", expected: "[1000, 3000, 2000]" },
      { text: "Devuelve una copia", run: "Recientes<String> r = new Recientes<>(3);\nr.ver(\"a\");\nr.lista().clear();\nSystem.out.println(r.lista());", expected: "[a]" }
    ]
  });
  alterno("ja-deshacer", "ja-parentesis", "¿Están bien cerrados?", {
    difficulty: "Media",
    starter: "static boolean cerrados(String texto) {\n  return false;\n}\n",
    description: "Escribe `cerrados`: dice si cada `(`, `[` y `{` se cierra con su pareja y en el orden correcto. Los demás caracteres no importan. `(a[b])` está bien; `(a[b)]`, no.",
    hints: ["El último que se abrió es el primero que se tiene que cerrar: eso es una pila.", "Al abrir, guarda en la pila el cierre que esperas. Al cerrar, compáralo con el que saques.", "Al final la pila tiene que estar vacía. Si llega un cierre y no hay nada en la pila, está mal: `poll()` da `null`."],
    explanation: "Contar los que abren y los que cierran no alcanza: `(a[b)]` tiene la misma cantidad de cada uno. La pila recuerda además el orden. Es lo que hace tu editor cuando te marca una llave sin cerrar.",
    solution: "static boolean cerrados(String texto) {\n  Deque<Character> esperados = new ArrayDeque<>();\n  for (char c : texto.toCharArray()) {\n    if (c == '(') esperados.push(')');\n    else if (c == '[') esperados.push(']');\n    else if (c == '{') esperados.push('}');\n    else if (c == ')' || c == ']' || c == '}') {\n      Character ultimo = esperados.poll();\n      if (ultimo == null || ultimo != c) return false;\n    }\n  }\n  return esperados.isEmpty();\n}",
    try: "System.out.println(cerrados(\"(a[b])\"));",
    tests: [
      { text: "Bien cerrados", run: "System.out.println(cerrados(\"(a[b])\") + \" \" + cerrados(\"{x}[y](z)\"));", expected: "true true" },
      { text: "En otro orden", run: "System.out.println(cerrados(\"(a[b)]\"));", expected: "false" },
      { text: "Falta cerrar", run: "System.out.println(cerrados(\"((a)\"));", expected: "false" },
      { text: "Cierra sin abrir", run: "System.out.println(cerrados(\"a)\") + \" \" + cerrados(\")(\"));", expected: "false false" },
      { text: "Sin ninguno", run: "System.out.println(cerrados(\"hola\") + \" \" + cerrados(\"\"));", expected: "true true" }
    ]
  });
  alterno("ja-ventas-vendedor", "ja-por-edad", "Contar por grupo de edad", {
    starter: "record Persona(String nombre, int edad) {}\n\nstatic Map<String, Long> porGrupo(List<Persona> personas) {\n  return null;\n}\n",
    description: "Escribe `porGrupo` con un stream: cuántas personas hay en cada grupo, en un mapa ordenado por nombre del grupo. Los grupos son `menor`, hasta 17 años, y `mayor`, desde 18.",
    hints: ["Es agrupar, pero la clave no es un dato que ya exista: se calcula.", "`groupingBy` acepta una función: `p -> p.edad() < 18 ? \"menor\" : \"mayor\"`.", "Con tres datos: la clave, `TreeMap::new` y `Collectors.counting()`."],
    explanation: "La clave puede ser cualquier cálculo, no solo un campo. El tercer dato dice qué hacer con cada grupo: contar, sumar o juntar en una lista. `counting` da un `Long`, por eso el mapa no es de `Integer`.",
    solution: "record Persona(String nombre, int edad) {}\n\nstatic Map<String, Long> porGrupo(List<Persona> personas) {\n  return personas.stream()\n    .collect(Collectors.groupingBy(\n      p -> p.edad() < 18 ? \"menor\" : \"mayor\",\n      TreeMap::new,\n      Collectors.counting()));\n}",
    try: "System.out.println(porGrupo(List.of(new Persona(\"Ana\", 30), new Persona(\"Teo\", 9))));",
    tests: [
      { text: "De los dos grupos", run: "System.out.println(porGrupo(List.of(new Persona(\"Teo\", 9), new Persona(\"Ana\", 30), new Persona(\"Eva\", 41))));", expected: "{mayor=2, menor=1}" },
      { text: "Con 17 y con 18", run: "System.out.println(porGrupo(List.of(new Persona(\"a\", 17), new Persona(\"b\", 18))));", expected: "{mayor=1, menor=1}" },
      { text: "Solo uno de los grupos", run: "System.out.println(porGrupo(List.of(new Persona(\"a\", 5))));", expected: "{menor=1}" },
      { text: "Sin nadie", run: "System.out.println(porGrupo(List.of()));", expected: "{}" }
    ]
  });
  alterno("ja-sumar-archivo", "ja-limpiar-archivo", "Limpiar una lista", {
    starter: "static int limpiar(Path origen, Path destino) throws IOException {\n  return 0;\n}\n",
    description: "Escribe `limpiar`: lee los nombres de `origen`, uno por línea, y guarda en `destino` los que no están vacíos, sin espacios a los lados, sin repetir y en orden alfabético. Devuelve cuántos guardó. El archivo de origen no cambia.",
    hints: ["`Files.readAllLines(ruta)` da una lista con las líneas.", "Un `TreeSet` quita los repetidos y además los deja en orden.", "`Files.write(destino, nombres)` escribe una línea por elemento."],
    explanation: "Elegir bien dónde guardar resuelve la mitad del trabajo: `TreeSet` ordena y no repite sin que escribas nada. Limpia los espacios antes de agregar, o «Ana» y «Ana » serían dos nombres distintos.",
    solution: "static int limpiar(Path origen, Path destino) throws IOException {\n  Set<String> nombres = new TreeSet<>();\n  for (String linea : Files.readAllLines(origen)) {\n    if (!linea.isBlank()) nombres.add(linea.strip());\n  }\n  Files.write(destino, nombres);\n  return nombres.size();\n}",
    try: "Path a = Path.of(\"a.txt\");\nPath b = Path.of(\"b.txt\");\nFiles.writeString(a, \"Luis\\n Ana\\n\\nLuis\\n\");\nSystem.out.println(limpiar(a, b));\nSystem.out.println(Files.readString(b));",
    tests: [
      { text: "Quita vacíos y repetidos", run: "Path a = Path.of(\"l1.txt\"), b = Path.of(\"l2.txt\");\nFiles.writeString(a, \"Luis\\n Ana\\n\\nLuis\\n\");\nSystem.out.println(limpiar(a, b));\nSystem.out.println(Files.readAllLines(b));", expected: "2\n[Ana, Luis]" },
      { text: "El origen no cambia", run: "Path a = Path.of(\"l3.txt\"), b = Path.of(\"l4.txt\");\nFiles.writeString(a, \"b\\na\\n\");\nlimpiar(a, b);\nSystem.out.println(Files.readAllLines(a));", expected: "[b, a]" },
      { text: "Vacío", run: "Path a = Path.of(\"l5.txt\"), b = Path.of(\"l6.txt\");\nFiles.writeString(a, \"\");\nSystem.out.println(limpiar(a, b) + \" \" + Files.readAllLines(b).size());", expected: "0 0" }
    ]
  });
  alterno("ja-en-paralelo", "ja-contar-pares", "Contar entre varios", {
    starter: "static int contarPares(List<List<Integer>> partes) throws Exception {\n  return 0;\n}\n",
    description: "Escribe `contarPares`: la lista viene repartida en partes. Cuenta los números pares de cada parte en una tarea distinta de un `ExecutorService` y devuelve la suma de todas.",
    hints: ["Cada tarea cuenta su parte y devuelve un número: no comparten ninguna variable.", "`submit` devuelve un `Future`, que es el resultado que todavía no llegó.", "Primero envía todas, guardando los `Future`; después recorre esa lista y suma con `get()`."],
    explanation: "Como cada tarea tiene su propia cuenta, no hace falta `synchronized`: solo se juntan los resultados al final. Si llamaras a `get()` justo después de cada `submit`, esperarías a que termine una para empezar la otra.",
    solution: "static int contarPares(List<List<Integer>> partes) throws Exception {\n  try (ExecutorService equipo = Executors.newFixedThreadPool(4)) {\n    List<Future<Integer>> pendientes = new ArrayList<>();\n    for (List<Integer> parte : partes) {\n      pendientes.add(equipo.submit(() -> {\n        int pares = 0;\n        for (int n : parte) if (n % 2 == 0) pares++;\n        return pares;\n      }));\n    }\n    int total = 0;\n    for (Future<Integer> f : pendientes) total += f.get();\n    return total;\n  }\n}",
    try: "System.out.println(contarPares(List.of(List.of(1, 2, 4), List.of(6, 7))));",
    tests: [
      { text: "Dos partes", run: "System.out.println(contarPares(List.of(List.of(1, 2, 4), List.of(6, 7))));", expected: "3" },
      { text: "Con negativos y cero", run: "System.out.println(contarPares(List.of(List.of(-2, -3, 0))));", expected: "2" },
      { text: "Muchas partes", run: "List<List<Integer>> partes = new ArrayList<>();\nfor (int i = 0; i < 40; i++) partes.add(List.of(i, i + 1));\nSystem.out.println(contarPares(partes));", expected: "40" },
      { text: "Sin partes", run: "System.out.println(contarPares(List.of()));", expected: "0" }
    ]
  });
  alterno("ja-rango", "ja-dinero", "Dinero sin errores de redondeo", {
    starter: "record Dinero(int centavos) {\n  // Tu código aquí\n}\n",
    description: "Completa el record `Dinero`, que guarda centavos. No puede ser negativo: lanza `IllegalArgumentException` con el mensaje `No puede ser negativo`. `mas(otro)` devuelve la suma en un `Dinero` nuevo. Al imprimirlo se ve `$12.05`, siempre con dos cifras después del punto.",
    hints: ["En un record, el constructor compacto no repite los datos: `Dinero { if (…) throw …; }`", "Los campos de un record no cambian: `mas` tiene que crear otro.", "`String.format(\"$%d.%02d\", centavos / 100, centavos % 100)`: `%02d` completa con un cero."],
    explanation: "Con `double`, 0.1 + 0.2 no da 0.3: el dinero se guarda en enteros. La comprobación en el constructor hace que no pueda existir un `Dinero` mal hecho, así que nadie tiene que volver a revisarlo.",
    solution: "record Dinero(int centavos) {\n  Dinero {\n    if (centavos < 0) throw new IllegalArgumentException(\"No puede ser negativo\");\n  }\n\n  Dinero mas(Dinero otro) {\n    return new Dinero(centavos + otro.centavos);\n  }\n\n  @Override\n  public String toString() {\n    return String.format(\"$%d.%02d\", centavos / 100, centavos % 100);\n  }\n}",
    try: "System.out.println(new Dinero(1205).mas(new Dinero(95)));",
    tests: [
      { text: "Se imprime con dos cifras", run: "System.out.println(new Dinero(1205));\nSystem.out.println(new Dinero(7));\nSystem.out.println(new Dinero(0));", expected: "$12.05\n$0.07\n$0.00" },
      { text: "Suma sin cambiar los originales", run: "Dinero a = new Dinero(1205);\nSystem.out.println(a.mas(new Dinero(95)));\nSystem.out.println(a);", expected: "$13.00\n$12.05" },
      { text: "No acepta negativos", run: "try {\n  new Dinero(-1);\n} catch (IllegalArgumentException e) {\n  System.out.println(e.getMessage());\n}", expected: "No puede ser negativo" },
      { text: "Dos iguales son iguales", run: "System.out.println(new Dinero(5).equals(new Dinero(5)));", expected: "true" }
    ]
  });
  alterno("ja-semaforo", "ja-nivel", "Tu nivel según los puntos", {
    difficulty: "Media",
    starter: "enum Nivel {\n  BRONCE, PLATA, ORO;\n\n  // Tu código aquí\n}\n",
    description: "Completa el enum `Nivel`. Cada uno tiene los puntos desde los que empieza: `BRONCE` 0, `PLATA` 100 y `ORO` 500. `Nivel.para(puntos)` devuelve el nivel más alto que se alcanza con esos puntos; con puntos negativos, `BRONCE`. `faltan(puntos)` dice cuántos faltan para llegar a ese nivel, o 0 si ya se llegó.",
    hints: ["Cada constante puede llevar un dato: `PLATA(100)`, con un constructor y un campo.", "`values()` da las tres en el orden en que las escribiste.", "En `para`, recorre `values()` y quédate con la última cuyo mínimo no pase de los puntos."],
    explanation: "El dato vive junto a la constante: agregar `PLATINO(1000)` es una sola línea y `para` sigue funcionando. Con un `if` por nivel, los mínimos quedarían repartidos por el código.",
    solution: "enum Nivel {\n  BRONCE(0), PLATA(100), ORO(500);\n\n  private final int minimo;\n\n  Nivel(int minimo) {\n    this.minimo = minimo;\n  }\n\n  static Nivel para(int puntos) {\n    Nivel actual = BRONCE;\n    for (Nivel n : values()) {\n      if (puntos >= n.minimo) actual = n;\n    }\n    return actual;\n  }\n\n  int faltan(int puntos) {\n    return Math.max(0, minimo - puntos);\n  }\n}",
    try: "System.out.println(Nivel.para(120));\nSystem.out.println(Nivel.ORO.faltan(120));",
    tests: [
      { text: "En cada nivel", run: "System.out.println(Nivel.para(20) + \" \" + Nivel.para(120) + \" \" + Nivel.para(900));", expected: "BRONCE PLATA ORO" },
      { text: "En los límites", run: "System.out.println(Nivel.para(99) + \" \" + Nivel.para(100) + \" \" + Nivel.para(500));", expected: "BRONCE PLATA ORO" },
      { text: "Con puntos negativos", run: "System.out.println(Nivel.para(-5));", expected: "BRONCE" },
      { text: "Lo que falta", run: "System.out.println(Nivel.ORO.faltan(120) + \" \" + Nivel.PLATA.faltan(120));", expected: "380 0" }
    ]
  });
  alterno("ja-termometro", "ja-timbre", "Dejar de escuchar", {
    starter: "class Timbre {\n  // Tu código aquí\n\n  Runnable alSonar(Runnable quien) {\n    return null;\n  }\n\n  int sonar() {\n    return 0;\n  }\n}\n",
    description: "Completa `Timbre`. `alSonar` registra a quien quiere enterarse y devuelve un `Runnable` que, al ejecutarlo, lo quita de la lista. `sonar` les avisa a todos, en orden, y devuelve a cuántos. Si alguien se quita mientras suena, los demás igual se enteran.",
    hints: ["Guarda los `Runnable` en una lista. Avisar es llamar a `run()` en cada uno.", "`alSonar` devuelve otra función: `return () -> oyentes.remove(quien);`", "Quitar de una lista mientras la recorres lanza un error: recorre una copia, `new ArrayList<>(oyentes)`."],
    explanation: "Quien escucha tiene que poder dejar de hacerlo; si no, se acumulan avisos a cosas que ya no existen. Devolver la función para quitarse es cómodo: no hace falta guardar nada más. Es lo mismo que hace la limpieza de un efecto en React.",
    solution: "class Timbre {\n  private final List<Runnable> oyentes = new ArrayList<>();\n\n  Runnable alSonar(Runnable quien) {\n    oyentes.add(quien);\n    return () -> oyentes.remove(quien);\n  }\n\n  int sonar() {\n    List<Runnable> copia = new ArrayList<>(oyentes);\n    for (Runnable r : copia) r.run();\n    return copia.size();\n  }\n}",
    try: "Timbre t = new Timbre();\nRunnable quitar = t.alSonar(() -> System.out.println(\"¡Voy!\"));\nt.sonar();\nquitar.run();\nSystem.out.println(t.sonar());",
    tests: [
      { text: "Avisa a todos en orden", run: "Timbre t = new Timbre();\nt.alSonar(() -> System.out.println(\"Ana\"));\nt.alSonar(() -> System.out.println(\"Luis\"));\nSystem.out.println(t.sonar());", expected: "Ana\nLuis\n2" },
      { text: "Se puede dejar de escuchar", run: "Timbre t = new Timbre();\nRunnable quitar = t.alSonar(() -> System.out.println(\"Ana\"));\nt.alSonar(() -> System.out.println(\"Luis\"));\nquitar.run();\nSystem.out.println(t.sonar());", expected: "Luis\n1" },
      { text: "Quitarse mientras suena", run: "Timbre t = new Timbre();\nRunnable[] quitar = new Runnable[1];\nquitar[0] = t.alSonar(() -> { System.out.println(\"una vez\"); quitar[0].run(); });\nt.alSonar(() -> System.out.println(\"siempre\"));\nt.sonar();\nt.sonar();", expected: "una vez\nsiempre\nsiempre" },
      { text: "Sin nadie", run: "System.out.println(new Timbre().sonar());", expected: "0" }
    ]
  });

  // ===== JavaScript: lo que faltaba de los libros =====
  alterno("mover-ficha", "costo-envio-zona", "El envío según la zona", {
    fn: "costoEnvio",
    description: "Escribe costoEnvio(zona, kilos). \"centro\" cuesta 5; \"norte\" y \"sur\", 8; \"costa\" e \"isla\", 15. Desde el tercer kilo se suma 2 por cada kilo de más: con 3 kilos, 2; con 4, 4. En \"isla\" se suman además 10. Con otra zona, devuelve null. Usa switch.",
    example: "costoEnvio(\"norte\", 4) // 12",
    starter: "function costoEnvio(zona, kilos) {\n  // Tu código aquí\n}\n",
    hints: [
      "Guarda el precio de la zona en una variable y suma los kilos después del switch, una sola vez.",
      "\"norte\" y \"sur\" son dos case seguidos.",
      "Los kilos de más son Math.max(0, kilos - 2)."
    ],
    rules: [{ type: "require", pattern: "\\bswitch\\b", message: "Elige el precio con switch." }],
    explanation: "El switch decide solo lo que cambia con la zona. Lo que es igual para todas, los kilos, queda fuera y se escribe una vez. default devuelve enseguida y evita cobrar un envío a un lugar que no existe.",
    solution: "function costoEnvio(zona, kilos) {\n  let precio;\n  switch (zona) {\n    case \"centro\":\n      precio = 5;\n      break;\n    case \"norte\":\n    case \"sur\":\n      precio = 8;\n      break;\n    case \"costa\":\n      precio = 15;\n      break;\n    case \"isla\":\n      precio = 25;\n      break;\n    default:\n      return null;\n  }\n  return precio + Math.max(0, kilos - 2) * 2;\n}",
    tests: [
      { args: ["norte",4], expected: 12 },
      { args: ["centro",1], expected: 5 },
      { args: ["centro",2], expected: 5 },
      { args: ["sur",3], expected: 10 },
      { args: ["costa",2], expected: 15 },
      { args: ["isla",5], expected: 31 },
      { args: ["luna",1], expected: null }
    ]
  });
  alterno("a-binario", "columna-de-hoja", "El nombre de una columna", {
    difficulty: "Difícil",
    fn: "columna",
    description: "En una hoja de cálculo las columnas se llaman A, B… Z, AA, AB… Escribe columna(n), que devuelve el nombre de la columna número n, empezando en 1.",
    example: "columna(1)  // \"A\"\ncolumna(28) // \"AB\"",
    starter: "function columna(n) {\n  // Tu código aquí\n}\n",
    hints: [
      "Se parece a cambiar de base: se divide por 26 y los restos dan las letras, de la última a la primera.",
      "No hay una letra para el cero. Resta 1 antes de dividir: así A es 0 y Z es 25.",
      "En cada vuelta: n--; texto = letra(n % 26) + texto; n = Math.floor(n / 26). Se repite mientras n > 0. String.fromCharCode(65 + i) da la letra."
    ],
    explanation: "Restar 1 en cada vuelta es lo que corre las cuentas para que Z no se convierta en «A y nada». Con el do…while, siempre sale al menos una letra.",
    solution: "function columna(n) {\n  let texto = \"\";\n  do {\n    n--;\n    texto = String.fromCharCode(65 + (n % 26)) + texto;\n    n = Math.floor(n / 26);\n  } while (n > 0);\n  return texto;\n}",
    tests: [
      { args: [1], expected: "A" },
      { args: [28], expected: "AB" },
      { args: [26], expected: "Z" },
      { args: [27], expected: "AA" },
      { args: [52], expected: "AZ" },
      { args: [702], expected: "ZZ" },
      { args: [703], expected: "AAA" },
      { args: [16384], expected: "XFD" }
    ]
  });
  alterno("congelar-todo", "carrito-con-total", "Un total que no se guarda", {
    fn: "conTotal",
    description: "Escribe conTotal(carrito), que recibe un objeto con items, un array de { precio, cantidad }. Le agrega al mismo objeto la propiedad total, que se calcula cada vez que se lee, y lo devuelve. total no tiene que aparecer en Object.keys ni en JSON.stringify.",
    example: "const c = conTotal({ items: [{ precio: 5, cantidad: 2 }] });\nc.total // 10",
    starter: "function conTotal(carrito) {\n  // Tu código aquí\n}\n",
    hints: [
      "Object.defineProperty(objeto, \"total\", { … }) agrega una propiedad con sus permisos.",
      "En lugar de value, escribe get() { … }: así se calcula al leerla.",
      "Lo que no se escribe queda en false: sin enumerable, ya no aparece al recorrer. Dentro de get, this es el carrito."
    ],
    explanation: "Un total guardado se queda viejo en cuanto cambia un producto. Calculado y oculto, siempre es correcto y no ensucia lo que se guarda o se manda.",
    solution: "function conTotal(carrito) {\n  return Object.defineProperty(carrito, \"total\", {\n    get() {\n      return this.items.reduce((suma, i) => suma + i.precio * i.cantidad, 0);\n    }\n  });\n}",
    tests: [
      { text: "Calcula el total", run: "return conTotal({ items: [{ precio: 5, cantidad: 2 }, { precio: 3, cantidad: 1 }] }).total;", expected: 13 },
      { text: "Se actualiza solo", run: "const c = conTotal({ items: [] });\nconst antes = c.total;\nc.items.push({ precio: 4, cantidad: 3 });\nreturn [antes, c.total];", expected: [0,12] },
      { text: "No aparece al recorrer ni al guardar", run: "const c = conTotal({ items: [] });\nreturn [Object.keys(c), JSON.stringify(c)];", expected: [["items"],"{\"items\":[]}"] },
      { text: "Devuelve el mismo objeto", run: "const c = { items: [] };\nreturn conTotal(c) === c;", expected: true }
    ]
  });
  alterno("vigilar-cambios", "objeto-de-solo-lectura", "Mirar y no tocar", {
    difficulty: "Media",
    fn: "soloLectura",
    description: "Object.freeze ignora los cambios sin avisar. Escribe soloLectura(objeto), que devuelve un Proxy: leer funciona como siempre, pero asignar o borrar una propiedad lanza un Error con el mensaje \"No se puede cambiar: \" y el nombre de la propiedad. El objeto original se puede seguir cambiando, y el Proxy muestra esos cambios.",
    example: "const p = soloLectura({ nombre: \"Ana\" });\np.nombre       // \"Ana\"\np.nombre = \"Lu\" // Error: No se puede cambiar: nombre",
    starter: "function soloLectura(objeto) {\n  // Tu código aquí\n}\n",
    hints: [
      "Con new Proxy(objeto, {}) sin nada, todo pasa directo al objeto.",
      "Agrega set y deleteProperty: las dos reciben (destino, clave).",
      "Las dos hacen lo mismo, lanzar el error: escribe una función y úsala en ambas."
    ],
    explanation: "Sirve para compartir un estado con otra parte del programa sin que pueda romperlo. A diferencia de freeze, el dueño del objeto lo sigue cambiando y quien se equivoca se entera en el acto.",
    solution: "function soloLectura(objeto) {\n  const negar = (destino, clave) => {\n    throw new Error(\"No se puede cambiar: \" + clave);\n  };\n  return new Proxy(objeto, { set: negar, deleteProperty: negar });\n}",
    tests: [
      { text: "Se puede leer", run: "const p = soloLectura({ nombre: \"Ana\", n: 0 });\nreturn [p.nombre, p.n, Object.keys(p)];", expected: ["Ana",0,["nombre","n"]] },
      { text: "Asignar lanza el error", run: "const o = { nombre: \"Ana\" }, p = soloLectura(o);\ntry { p.nombre = \"Lu\"; return \"nada\"; } catch (e) { return [e.message, o.nombre]; }", expected: ["No se puede cambiar: nombre","Ana"] },
      { text: "Borrar también", run: "const o = { nombre: \"Ana\" }, p = soloLectura(o);\ntry { delete p.nombre; return \"nada\"; } catch (e) { return [e.message, \"nombre\" in o]; }", expected: ["No se puede cambiar: nombre",true] },
      { text: "Muestra los cambios del original", run: "const o = { puntos: 1 }, p = soloLectura(o);\no.puntos = 9;\nreturn p.puntos;", expected: 9 }
    ]
  });
  alterno("paso-pelota", "salto-con-gravedad", "Un salto con gravedad", {
    fn: "caer",
    description: "Escribe caer({ altura, velocidad }, ms), que devuelve cómo queda un personaje después de ms milisegundos. La gravedad le quita a la velocidad 1000 por segundo, y después la altura cambia según la velocidad nueva. Si la altura queda en 0 o menos, está en el piso: altura 0 y velocidad 0.",
    example: "caer({ altura: 0, velocidad: 400 }, 100)\n// { altura: 30, velocidad: 300 }",
    starter: "function caer({ altura, velocidad }, ms) {\n  // Tu código aquí\n}\n",
    hints: [
      "Pasa ms a segundos una sola vez y guárdalo en una variable.",
      "Primero la velocidad: velocidad - 1000 * segundos. Después la altura, con la velocidad nueva.",
      "Si la altura nueva es 0 o menos, devuelve el piso."
    ],
    explanation: "La gravedad actúa sobre la velocidad y la velocidad, sobre la altura. Por eso el salto se frena solo al subir y se acelera al bajar, sin un solo if para «subiendo» o «bajando».",
    solution: "function caer({ altura, velocidad }, ms) {\n  const segundos = ms / 1000;\n  const nueva = velocidad - 1000 * segundos;\n  const lugar = altura + nueva * segundos;\n  return lugar <= 0 ? { altura: 0, velocidad: 0 } : { altura: lugar, velocidad: nueva };\n}",
    tests: [
      { args: [{"altura":0,"velocidad":400},100], expected: {"altura":30,"velocidad":300} },
      { args: [{"altura":30,"velocidad":300},100], expected: {"altura":50,"velocidad":200} },
      { args: [{"altura":50,"velocidad":0},100], expected: {"altura":40,"velocidad":-100} },
      { args: [{"altura":5,"velocidad":-300},100], expected: {"altura":0,"velocidad":0} },
      { args: [{"altura":0,"velocidad":0},16], expected: {"altura":0,"velocidad":0} },
      { args: [{"altura":100,"velocidad":-500},125], expected: {"altura":21.875,"velocidad":-625} },
      { args: [{"altura":1,"velocidad":0}, 10], expected: {"altura":0.9,"velocidad":-10} },
      { args: [{"altura":5,"velocidad":50}, 100], expected: {"altura":0,"velocidad":0} }
    ]
  });
  alterno("leer-filtros", "cambiar-parametro", "Cambiar solo un parámetro", {
    fn: "conParametro",
    description: "Escribe conParametro(direccion, clave, valor), que devuelve la dirección completa con ese parámetro cambiado o agregado. Los demás parámetros y lo que haya después de # quedan igual. Si valor es null o \"\", el parámetro se quita.",
    example: "conParametro(\"https://t.com/ropa?talla=M&pag=3\", \"pag\", 1)\n// \"https://t.com/ropa?talla=M&pag=1\"",
    starter: "function conParametro(direccion, clave, valor) {\n  // Tu código aquí\n}\n",
    hints: [
      "new URL(direccion) la separa en partes, y su searchParams se puede cambiar.",
      "searchParams.set(clave, valor) cambia o agrega; delete(clave) quita.",
      "Al terminar, url.href es la dirección completa otra vez. Cuidado: 0 es un valor válido, no lo quites."
    ],
    explanation: "Al cambiar searchParams, la dirección se actualiza sola y los símbolos se convierten. Pegando textos habría que resolver a mano si ya había un ?, si el parámetro existía y dónde queda el #.",
    solution: "function conParametro(direccion, clave, valor) {\n  const url = new URL(direccion);\n  if (valor === null || valor === \"\") url.searchParams.delete(clave);\n  else url.searchParams.set(clave, valor);\n  return url.href;\n}",
    tests: [
      { args: ["https://t.com/ropa?talla=M&pag=3","pag",1], expected: "https://t.com/ropa?talla=M&pag=1" },
      { args: ["https://t.com/ropa","q","pan & queso"], expected: "https://t.com/ropa?q=pan+%26+queso" },
      { args: ["https://t.com/ropa?talla=M&pag=3#fotos","pag",null], expected: "https://t.com/ropa?talla=M#fotos" },
      { args: ["https://t.com/ropa?q=pan","q",""], expected: "https://t.com/ropa" },
      { args: ["https://t.com/ropa?min=5","min",0], expected: "https://t.com/ropa?min=0" }
    ]
  });
  alterno("tareas-con-corte", "pedido-con-limite", "Ponerle un límite a un pedido", {
    difficulty: "Difícil",
    fn: "conLimite",
    description: "Escribe conLimite(pedir, ms). pedir es una función que recibe una señal y devuelve una promesa, como url => fetch(url, { signal }). Si termina a tiempo, devuelve su resultado. Si pasan ms milisegundos, cancela la señal y devuelve \"tardó\". Si falla por otro motivo, deja pasar el error. Al terminar, no debe quedar ningún temporizador en marcha.",
    example: "await conLimite(async signal => \"hola\", 50) // \"hola\"",
    starter: "async function conLimite(pedir, ms) {\n  // Tu código aquí\n}\n",
    async: true,
    hints: [
      "Crea un AbortController y un setTimeout que lo cancele. A pedir le das control.signal.",
      "Al cancelar, pedir rechaza su promesa. En el catch, control.signal.aborted te dice si fuiste tú.",
      "clearTimeout va en finally, para que corra tanto si sale bien como si falla."
    ],
    explanation: "Mirar tu propia señal es más seguro que mirar el nombre del error: cada función puede fallar a su manera al cancelarla. Y sin clearTimeout, cada pedido dejaría un temporizador esperando para nada.",
    solution: "async function conLimite(pedir, ms) {\n  const control = new AbortController();\n  const id = setTimeout(() => control.abort(), ms);\n  try {\n    return await pedir(control.signal);\n  } catch (error) {\n    if (control.signal.aborted) return \"tardó\";\n    throw error;\n  } finally {\n    clearTimeout(id);\n  }\n}",
    tests: [
      { text: "A tiempo, devuelve el resultado", run: "return await conLimite(() => new Promise(ok => setTimeout(ok, 5, \"hola\")), 60);", expected: "hola" },
      { text: "Si tarda, cancela la señal", run: "let señal;\nconst r = await conLimite(signal => new Promise((ok, no) => {\n  señal = signal;\n  signal.addEventListener(\"abort\", () => no(new Error(\"cortado\")));\n}), 10);\nreturn [r, señal.aborted];", expected: ["tardó",true] },
      { text: "Otro error pasa de largo", run: "try {\n  await conLimite(async () => { throw new Error(\"sin conexión\"); }, 50);\n  return \"nada\";\n} catch (e) { return e.message; }", expected: "sin conexión" },
      { text: "Al terminar a tiempo, no cancela después", run: "let señal;\nawait conLimite(async s => { señal = s; }, 10);\nawait new Promise(ok => setTimeout(ok, 30));\nreturn señal.aborted;", expected: false }
    ]
  });
  alterno("leer-cookie", "armar-cookie", "Escribir una cookie", {
    difficulty: "Fácil",
    fn: "armarCookie",
    description: "Escribe armarCookie(nombre, valor, dias), que devuelve el texto para guardar con document.cookie: el nombre, el valor codificado con encodeURIComponent y la duración en segundos, como \"tema=oscuro; max-age=86400\". Si no se pasa dias, no lleva max-age. Si dias es 0, la cookie se borra: valor vacío y max-age=0.",
    example: "armarCookie(\"tema\", \"oscuro\", 1) // \"tema=oscuro; max-age=86400\"\narmarCookie(\"tema\", \"oscuro\")    // \"tema=oscuro\"",
    starter: "function armarCookie(nombre, valor, dias) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un día son 60 × 60 × 24 segundos.",
      "Hay tres casos: sin dias (undefined), 0 y el resto. No uses if (!dias), que confunde los dos primeros.",
      "Un punto y coma en el valor cortaría la cookie: por eso se codifica."
    ],
    explanation: "undefined y 0 son los dos falsos, pero aquí significan cosas opuestas: «hasta cerrar el navegador» y «bórrala ya». Comparar con === undefined los separa.",
    solution: "function armarCookie(nombre, valor, dias) {\n  if (dias === 0) return nombre + \"=; max-age=0\";\n  const texto = nombre + \"=\" + encodeURIComponent(valor);\n  return dias === undefined ? texto : texto + \"; max-age=\" + dias * 60 * 60 * 24;\n}",
    tests: [
      { args: ["tema","oscuro",1], expected: "tema=oscuro; max-age=86400" },
      { args: ["tema","oscuro"], expected: "tema=oscuro" },
      { args: ["tema","oscuro",0], expected: "tema=; max-age=0" },
      { args: ["nota","pan; leche",7], expected: "nota=pan%3B%20leche; max-age=604800" },
      { args: ["n",5,30], expected: "n=5; max-age=2592000" }
    ]
  });
  alterno("esperas-reconexion", "juntar-mensajes", "Mensajes sin repetir", {
    difficulty: "Media",
    fn: "juntarMensajes",
    description: "Al reconectar, el servidor vuelve a mandar algunos mensajes que ya tenías. Escribe juntarMensajes(viejos, nuevos), que devuelve una lista nueva con todos, sin repetir id y ordenados por id. Si un id está en las dos, vale el de nuevos, porque pudo editarse.",
    example: "juntarMensajes([{ id: 1, texto: \"hola\" }], [{ id: 2, texto: \"adiós\" }])\n// [{ id: 1, texto: \"hola\" }, { id: 2, texto: \"adiós\" }]",
    starter: "function juntarMensajes(viejos, nuevos) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un Map con el id como clave no puede tener repetidos: el último que guardas queda.",
      "Recorre primero los viejos y después los nuevos.",
      "[...mapa.values()] da los mensajes; ordénalos con sort((a, b) => a.id - b.id)."
    ],
    explanation: "El orden en que llegan los mensajes no es de fiar. Con el id como clave, recibir dos veces lo mismo no hace daño, y la app puede pedir «desde el 40» sin miedo a repetir alguno.",
    solution: "function juntarMensajes(viejos, nuevos) {\n  const porId = new Map([...viejos, ...nuevos].map(m => [m.id, m]));\n  return [...porId.values()].sort((a, b) => a.id - b.id);\n}",
    tests: [
      { args: [[{"id":1,"texto":"hola"}],[{"id":2,"texto":"adiós"}]], expected: [{"id":1,"texto":"hola"},{"id":2,"texto":"adiós"}] },
      { args: [[{"id":1,"texto":"a"},{"id":2,"texto":"b"}],[{"id":2,"texto":"b (editado)"},{"id":3,"texto":"c"}]], expected: [{"id":1,"texto":"a"},{"id":2,"texto":"b (editado)"},{"id":3,"texto":"c"}] },
      { args: [[{"id":5,"texto":"e"}],[{"id":4,"texto":"d"},{"id":12,"texto":"z"}]], expected: [{"id":4,"texto":"d"},{"id":5,"texto":"e"},{"id":12,"texto":"z"}] },
      { args: [[],[]], expected: [] }
    ]
  });

  // ===== El navegador a fondo =====
  alterno("dom-grafico-barras", "dom-tablero-ajedrez", "Un tablero de ajedrez", {
    description: "Dibuja al cargar un tablero de 8 por 8 en el lienzo, de 160 por 160: cada casilla mide 20. La de arriba a la izquierda es clara (#eeeed2) y se alternan con las oscuras (#769656). Al escribir una casilla en el campo, como e4, píntala de #f7c948 y despinta la anterior. La letra es la columna, de la a a la h, y el número la fila, que se cuenta desde abajo: a1 está abajo a la izquierda.",
    html: "<label>Casilla <input id=\"casilla\" maxlength=\"2\"></label>\n<canvas id=\"lienzo\" width=\"160\" height=\"160\"></canvas>",
    css: "canvas{display:block}",
    starter: "const lienzo = document.querySelector(\"#lienzo\");\nconst pincel = lienzo.getContext(\"2d\");\n\n// Tu código aquí\n",
    hints: [
      "Dos bucles, uno por fila y otro por columna. La casilla es clara si (fila + columna) % 2 es 0.",
      "\"abcdefgh\".indexOf(letra) da la columna. La fila contada desde arriba es 8 - número.",
      "Vuelve a dibujar todo el tablero en cada cambio y pinta encima la elegida: así no hay que recordar cuál estaba antes."
    ],
    explanation: "Dibujar todo otra vez parece un desperdicio, pero son 64 rectángulos: el navegador ni lo nota. A cambio, no hay que llevar la cuenta de qué despintar, y el dibujo siempre coincide con los datos.",
    solution: "const lienzo = document.querySelector(\"#lienzo\");\nconst pincel = lienzo.getContext(\"2d\");\nconst campo = document.querySelector(\"#casilla\");\n\nfunction dibujar() {\n  const elegidaX = \"abcdefgh\".indexOf(campo.value[0]);\n  const elegidaY = 8 - Number(campo.value[1]);\n  for (let fila = 0; fila < 8; fila++) {\n    for (let columna = 0; columna < 8; columna++) {\n      const es = fila === elegidaY && columna === elegidaX;\n      pincel.fillStyle = es ? \"#f7c948\" : (fila + columna) % 2 === 0 ? \"#eeeed2\" : \"#769656\";\n      pincel.fillRect(columna * 20, fila * 20, 20, 20);\n    }\n  }\n}\n\ncampo.addEventListener(\"input\", dibujar);\ndibujar();",
    tests: [
      { text: "Los colores se alternan", run: "const c = (x, y) => pixel(\"#lienzo\", x * 20 + 10, y * 20 + 10);\nreturn [c(0, 0), c(1, 0), c(0, 1), c(1, 1), c(7, 7), c(0, 7)];", expected: ["#eeeed2","#769656","#769656","#eeeed2","#eeeed2","#769656"] },
      { text: "a1 está abajo a la izquierda", run: "const c = (x, y) => pixel(\"#lienzo\", x * 20 + 10, y * 20 + 10);\nawait type(\"Casilla\", \"a1\");\nreturn [c(0, 7), c(0, 0)];", expected: ["#f7c948","#eeeed2"] },
      { text: "e4 y después h8", run: "const c = (x, y) => pixel(\"#lienzo\", x * 20 + 10, y * 20 + 10);\nawait type(\"Casilla\", \"e4\");\nconst uno = c(4, 4);\nawait type(\"Casilla\", \"h8\");\nreturn [uno, c(4, 4), c(7, 0)];", expected: ["#f7c948","#eeeed2","#f7c948"] },
      { text: "Con algo que no es una casilla, no marca nada", run: "const todos = () => Array.from({ length: 64 }, (_, i) => pixel(\"#lienzo\", i % 8 * 20 + 10, Math.floor(i / 8) * 20 + 10));\nawait type(\"Casilla\", \"z9\");\nreturn todos().includes(\"#f7c948\");", expected: false }
    ]
  });
  alterno("dom-reloj-progreso", "dom-svg-puntos", "Puntos en un mapa SVG", {
    description: "Al enviar el formulario, agrega al mapa SVG un circle en esas coordenadas, con radio 4 y dentro un title con el nombre. Al tocar un punto, se quita. cuenta dice siempre cuántos hay, como \"2 lugares\" o \"1 lugar\".",
    html: "<svg id=\"mapa\" viewBox=\"0 0 100 60\" width=\"100%\"><rect width=\"100\" height=\"60\" fill=\"#bfe3f5\"/></svg>\n<p id=\"cuenta\">0 lugares</p>\n<form>\n  <label>Nombre <input name=\"nombre\"></label>\n  <label>x <input name=\"x\" type=\"number\"></label>\n  <label>y <input name=\"y\" type=\"number\"></label>\n  <button>Agregar</button>\n</form>",
    css: "circle{fill:#e4572e;cursor:pointer}",
    starter: "// Tu código aquí\n",
    hints: [
      "Las figuras se crean con document.createElementNS(\"http://www.w3.org/2000/svg\", \"circle\"); title, también.",
      "La posición y el radio son atributos: cx, cy y r, con setAttribute.",
      "Un solo click en #mapa alcanza: e.target.closest(\"circle\") dice si fue un punto. Actualiza la cuenta con una función."
    ],
    explanation: "En SVG cada punto es un elemento más: tiene sus eventos, se puede borrar con remove() y title muestra su nombre. En un canvas habría que calcular a mano sobre cuál cayó el dedo.",
    solution: "const SVG = \"http://www.w3.org/2000/svg\";\nconst mapa = document.querySelector(\"#mapa\");\nconst form = document.querySelector(\"form\");\n\nfunction contar() {\n  const n = mapa.querySelectorAll(\"circle\").length;\n  document.querySelector(\"#cuenta\").textContent = n + (n === 1 ? \" lugar\" : \" lugares\");\n}\n\nform.addEventListener(\"submit\", e => {\n  e.preventDefault();\n  const { nombre, x, y } = Object.fromEntries(new FormData(form));\n  const punto = document.createElementNS(SVG, \"circle\");\n  punto.setAttribute(\"cx\", x);\n  punto.setAttribute(\"cy\", y);\n  punto.setAttribute(\"r\", 4);\n  const titulo = document.createElementNS(SVG, \"title\");\n  titulo.textContent = nombre;\n  punto.append(titulo);\n  mapa.append(punto);\n  contar();\n});\nmapa.addEventListener(\"click\", e => {\n  const punto = e.target.closest(\"circle\");\n  if (!punto) return;\n  punto.remove();\n  contar();\n});",
    tests: [
      { text: "Agrega el punto donde corresponde", run: "await type(\"Nombre\", \"Lima\");\nawait type(\"x\", \"30\");\nawait type(\"y\", \"40\");\nawait submit();\nreturn [attr(\"circle\", \"cx\"), attr(\"circle\", \"cy\"), attr(\"circle\", \"r\"), text(\"circle title\"), text(\"#cuenta\")];", expected: ["30","40","4","Lima","1 lugar"] },
      { text: "Es una figura que se ve", run: "await type(\"x\", \"30\");\nawait type(\"y\", \"40\");\nawait submit();\nreturn document.querySelector(\"#mapa circle\") instanceof SVGCircleElement;", expected: true },
      { text: "Al tocarlo se quita", run: "for (const n of [\"Uno\", \"Dos\", \"Tres\"]) {\n  await type(\"Nombre\", n);\n  await type(\"x\", \"10\");\n  await type(\"y\", \"10\");\n  await submit();\n}\ndocument.querySelectorAll(\"#mapa circle\")[1].dispatchEvent(new MouseEvent(\"click\", { bubbles: true }));\nreturn [texts(\"circle title\"), text(\"#cuenta\")];", expected: [["Uno","Tres"],"2 lugares"] },
      { text: "Tocar el fondo no hace nada", run: "await type(\"x\", \"10\");\nawait type(\"y\", \"10\");\nawait submit();\ndocument.querySelector(\"#mapa rect\").dispatchEvent(new MouseEvent(\"click\", { bubbles: true }));\nreturn text(\"#cuenta\");", expected: "1 lugar" }
    ]
  });
  alterno("dom-auto", "dom-numero-sube", "Un número que sube hasta el total", {
    description: "Al tocar \"Ver puntos\", el número de puntos sube de 0 a 500 en un segundo, a ritmo parejo y sin decimales, y se queda en 500. Usa requestAnimationFrame y el tiempo transcurrido. Al terminar no debe quedar ningún cuadro pedido. Si se toca otra vez mientras sube, empieza de nuevo sin que se mezclen las dos cuentas.",
    html: "<p id=\"puntos\">0</p>\n<button>Ver puntos</button>",
    css: "#puntos{font-size:40px;font-weight:700}",
    starter: "// Tu código aquí\n",
    hints: [
      "Anota el momento del primer cuadro. La parte recorrida es (ahora - inicio) / 1000, y nunca más de 1.",
      "El número que se ve es Math.round(500 * parte).",
      "Pide otro cuadro solo si parte es menor que 1. Al tocar, primero cancelAnimationFrame con el último número guardado."
    ],
    explanation: "Calcular el valor a partir del tiempo total, en lugar de ir sumando, garantiza que termine justo en 500 y a tiempo, aunque se pierda algún cuadro.",
    solution: "const puntos = document.querySelector(\"#puntos\");\nlet id;\n\ndocument.querySelector(\"button\").addEventListener(\"click\", () => {\n  cancelAnimationFrame(id);\n  let inicio = null;\n  function cuadro(ahora) {\n    inicio ??= ahora;\n    const parte = Math.min(1, (ahora - inicio) / 1000);\n    puntos.textContent = Math.round(500 * parte);\n    if (parte < 1) id = requestAnimationFrame(cuadro);\n  }\n  id = requestAnimationFrame(cuadro);\n});",
    tests: [
      { text: "A la mitad del tiempo, la mitad", run: "await click(\"Ver puntos\");\nawait frames(1);\nawait frames(10, 50);\nconst n = Number(text(\"#puntos\"));\nreturn Math.abs(n - 250) <= 10;", expected: true },
      { text: "Termina en 500 y para", run: "await click(\"Ver puntos\");\nawait frames(40, 50);\nreturn [text(\"#puntos\"), pendingFrames()];", expected: ["500",0] },
      { text: "Nunca muestra decimales", run: "await click(\"Ver puntos\");\nconst vistos = [];\nfor (let i = 0; i < 20; i++) { await frames(1, 33); vistos.push(text(\"#puntos\")); }\nreturn vistos.every(t => /^\\d+$/.test(t));", expected: true },
      { text: "Al tocar otra vez, empieza de nuevo", run: "await click(\"Ver puntos\");\nawait frames(15, 50);\nawait click(\"Ver puntos\");\nconst cuadros = pendingFrames();\nawait frames(3, 50);\nreturn [cuadros, Number(text(\"#puntos\")) < 100];", expected: [1,true] }
    ]
  });
  alterno("dom-leer-csv", "dom-soltar-archivos", "Soltar varios archivos", {
    description: "Al soltar archivos sobre zona, agrega un li por cada uno con su nombre y su tamaño, como \"foto.png (2 KB)\": 1 KB son 1024 bytes, se redondea hacia arriba y como mínimo es 1. Los que pesen más de 5 KB no se agregan, y aviso dice cuántos fueron, como \"2 archivos muy grandes\" o \"1 archivo muy grande\"; si no hay ninguno, queda vacío. Los nuevos se suman a los anteriores.",
    html: "<div id=\"zona\">Suelta aquí</div>\n<p id=\"aviso\"></p>\n<ul id=\"lista\"></ul>",
    css: "#zona{border:2px dashed #b9c2e0;border-radius:12px;padding:24px;text-align:center}",
    starter: "// Tu código aquí\n",
    hints: [
      "Hacen falta dos eventos, dragover y drop, y preventDefault en los dos.",
      "Los archivos están en e.dataTransfer.files. [...files] los convierte en un array.",
      "Sepáralos con filter según archivo.size. El tamaño en KB: Math.max(1, Math.ceil(archivo.size / 1024))."
    ],
    explanation: "Sin preventDefault en dragover, el navegador no deja soltar; sin él en drop, abre el archivo y se va de tu página. Mirar el tamaño antes de leer evita cargar algo enorme en la memoria.",
    solution: "const zona = document.querySelector(\"#zona\");\nconst lista = document.querySelector(\"#lista\");\nconst aviso = document.querySelector(\"#aviso\");\nconst LIMITE = 5 * 1024;\n\nzona.addEventListener(\"dragover\", e => e.preventDefault());\nzona.addEventListener(\"drop\", e => {\n  e.preventDefault();\n  const archivos = [...e.dataTransfer.files];\n  for (const archivo of archivos.filter(a => a.size <= LIMITE)) {\n    const li = document.createElement(\"li\");\n    li.textContent = archivo.name + \" (\" + Math.max(1, Math.ceil(archivo.size / 1024)) + \" KB)\";\n    lista.append(li);\n  }\n  const grandes = archivos.filter(a => a.size > LIMITE).length;\n  aviso.textContent = !grandes ? \"\" : grandes === 1 ? \"1 archivo muy grande\" : grandes + \" archivos muy grandes\";\n});",
    tests: [
      { text: "Muestra nombre y tamaño", run: "await drop(\"#zona\", { name: \"a.txt\", content: \"x\".repeat(1500) }, { name: \"b.txt\", content: \"hola\" });\nreturn [texts(\"#lista li\"), text(\"#aviso\")];", expected: [["a.txt (2 KB)","b.txt (1 KB)"],""] },
      { text: "Se suman a los anteriores", run: "await drop(\"#zona\", { name: \"a.txt\", content: \"x\" });\nawait drop(\"#zona\", { name: \"b.txt\", content: \"\" });\nreturn texts(\"#lista li\");", expected: ["a.txt (1 KB)","b.txt (1 KB)"] },
      { text: "Los grandes no entran", run: "await drop(\"#zona\", { name: \"g.txt\", content: \"x\".repeat(5121) }, { name: \"justo.txt\", content: \"x\".repeat(5120) });\nreturn [texts(\"#lista li\"), text(\"#aviso\")];", expected: [["justo.txt (5 KB)"],"1 archivo muy grande"] },
      { text: "El aviso se actualiza", run: "const g = { name: \"g\", content: \"x\".repeat(9000) };\nawait drop(\"#zona\", g, g);\nconst uno = text(\"#aviso\");\nawait drop(\"#zona\", { name: \"a\", content: \"x\" });\nreturn [uno, text(\"#aviso\")];", expected: ["2 archivos muy grandes",""] }
    ]
  });
  alterno("dom-descargar-notas", "dom-restaurar-copia", "Restaurar una copia de seguridad", {
    description: "Al elegir un archivo JSON, comprueba que sea un objeto con tareas, un array en el que todos los elementos son textos. Si lo es, reemplaza la lista por esas tareas y estado dice \"3 tareas restauradas\". Si no, deja la lista como estaba y estado dice \"Esa copia no sirve\". Después de leerlo, vacía el campo, para que se pueda elegir otra vez el mismo archivo.",
    html: "<label>Copia <input id=\"copia\" type=\"file\" accept=\".json\"></label>\n<p id=\"estado\"></p>\n<ul id=\"lista\"><li>Tarea de antes</li></ul>",
    starter: "// Tu código aquí\n",
    hints: [
      "await archivo.text() y JSON.parse, dentro de un try: el texto puede no ser JSON.",
      "JSON.parse(\"null\") no falla: da null. Usa datos?.tareas y Array.isArray antes de recorrer.",
      "campo.value = \"\" quita la elección. Hazlo tanto si la copia sirve como si no."
    ],
    explanation: "Se comprueba todo antes de tocar la lista: una copia dañada no puede borrar lo que ya tenías. El campo se vacía porque elegir dos veces el mismo archivo no dispara change.",
    solution: "const campo = document.querySelector(\"#copia\");\nconst lista = document.querySelector(\"#lista\");\nconst estado = document.querySelector(\"#estado\");\n\ncampo.addEventListener(\"change\", async () => {\n  const [archivo] = campo.files;\n  if (!archivo) return;\n  try {\n    const datos = JSON.parse(await archivo.text());\n    if (!Array.isArray(datos?.tareas) || !datos.tareas.every(t => typeof t === \"string\")) throw new Error(\"otra forma\");\n    lista.replaceChildren(...datos.tareas.map(tarea => {\n      const li = document.createElement(\"li\");\n      li.textContent = tarea;\n      return li;\n    }));\n    estado.textContent = datos.tareas.length + \" tareas restauradas\";\n  } catch {\n    estado.textContent = \"Esa copia no sirve\";\n  }\n  campo.value = \"\";\n});",
    tests: [
      { text: "Restaura las tareas", run: "await choose(\"Copia\", { name: \"c.json\", content: '{\"tareas\":[\"Pan\",\"Leer\",\"<i>x</i>\"]}' });\nawait wait(30);\nreturn [texts(\"#lista li\"), text(\"#estado\")];", expected: [["Pan","Leer","<i>x</i>"],"3 tareas restauradas"] },
      { text: "Si no es JSON, no toca la lista", run: "await choose(\"Copia\", { name: \"c.json\", content: \"{tareas: \" });\nawait wait(30);\nreturn [texts(\"#lista li\"), text(\"#estado\")];", expected: [["Tarea de antes"],"Esa copia no sirve"] },
      { text: "Si tiene otra forma, tampoco", run: "const dio = [];\nfor (const content of [\"null\", \"[]\", '{\"tareas\":\"Pan\"}', '{\"tareas\":[\"Pan\",5]}']) {\n  await choose(\"Copia\", { name: \"c.json\", content });\n  await wait(30);\n  dio.push(texts(\"#lista li\").join() + \"/\" + text(\"#estado\"));\n}\nreturn [...new Set(dio)];", expected: ["Tarea de antes/Esa copia no sirve"] },
      { text: "Vacía el campo", run: "await choose(\"Copia\", { name: \"c.json\", content: '{\"tareas\":[]}' });\nawait wait(30);\nreturn document.querySelector(\"#copia\").files.length;", expected: 0 }
    ]
  });
  alterno("dom-pestanas-url", "dom-filtro-en-url", "Un filtro que se puede compartir", {
    difficulty: "Media",
    description: "Al escribir en el campo, muestra solo los li que contienen ese texto, sin importar mayúsculas, y guárdalo en la dirección como ?q=…, con history.replaceState. Si el campo queda vacío, la dirección no lleva ?. Al cargar, usa el q de la dirección para llenar el campo y filtrar.",
    html: "<label>Filtrar <input id=\"filtro\"></label>\n<ul>\n  <li>Manzana</li>\n  <li>Mango</li>\n  <li>Pera</li>\n</ul>",
    starter: "// Tu código aquí\n",
    hints: [
      "Una función filtrar() que mire campo.value y ponga li.hidden en cada uno sirve al cargar y al escribir.",
      "new URLSearchParams({ q: texto }) convierte los símbolos por ti.",
      "Para una dirección sin ?, pasa location.pathname a replaceState: con \"\" quedaría la que está."
    ],
    explanation: "Con el filtro en la dirección, recargar no lo pierde y se puede mandar a otra persona. replaceState evita que cada letra sea un paso del botón Atrás.",
    solution: "const campo = document.querySelector(\"#filtro\");\n\nfunction filtrar() {\n  const texto = campo.value.toLowerCase();\n  for (const li of document.querySelectorAll(\"li\")) {\n    li.hidden = !li.textContent.toLowerCase().includes(texto);\n  }\n}\n\ncampo.value = new URLSearchParams(location.search).get(\"q\") ?? \"\";\nfiltrar();\n\ncampo.addEventListener(\"input\", () => {\n  filtrar();\n  const q = campo.value;\n  history.replaceState(null, \"\", location.pathname + (q ? \"?\" + new URLSearchParams({ q }) : \"\"));\n});",
    tests: [
      { text: "Filtra y cambia la dirección", run: "await type(\"Filtrar\", \"MAN\");\nreturn [texts(\"li:not([hidden])\"), location.search];", expected: [["Manzana","Mango"],"?q=MAN"] },
      { text: "Sin texto, muestra todo y quita el ?", run: "await type(\"Filtrar\", \"pera\");\nawait type(\"Filtrar\", \"\");\nreturn [texts(\"li:not([hidden])\").length, location.href];", expected: [3,"https://mi-app.com/"] },
      { text: "Al cargar usa la dirección", run: "history.pushState(null, \"\", \"/frutas?q=per\");\nawait reload();\nreturn [value(\"Filtrar\"), texts(\"li:not([hidden])\")];", expected: ["per",["Pera"]] },
      { text: "Los símbolos no la rompen", run: "await type(\"Filtrar\", \"a & b\");\nawait reload();\nreturn value(\"Filtrar\");", expected: "a & b" },
      { text: "Escribir no llena el historial", run: "const antes = history.length;\nfor (const t of [\"m\", \"ma\", \"man\"]) await type(\"Filtrar\", t);\nreturn history.length - antes;", expected: 0 }
    ]
  });
  alterno("dom-barra-lectura", "dom-boton-arriba", "El botón que aparece al bajar", {
    description: "El botón está escondido con hidden. Muéstralo cuando la lista se bajó más de 150 píxeles y escóndelo si vuelve a 150 o menos. Al tocarlo, la lista vuelve arriba de golpe. Además, posicion dice qué elemento está primero a la vista, como \"Elemento 4\": cada uno mide 50 píxeles.",
    html: "<p id=\"posicion\">Elemento 1</p>\n<div id=\"lista\"></div>\n<button hidden>Arriba</button>",
    css: "#lista{height:120px;overflow:auto;border:1px solid #b9c2e0;margin-bottom:12px;background:repeating-linear-gradient(#fff 0 50px,#eef1fb 50px 100px) local}#lista::after{content:\"\";display:block;height:1000px}",
    visible: true,
    starter: "// Tu código aquí\n",
    hints: [
      "Un solo evento scroll en #lista alcanza para las dos cosas.",
      "boton.hidden = lista.scrollTop <= 150 muestra y esconde en una línea.",
      "El primero a la vista es Math.floor(scrollTop / 50) + 1."
    ],
    explanation: "Al asignar hidden con una comparación no hay un camino para mostrar y otro para esconder: el botón siempre dice la verdad sobre dónde estás.",
    solution: "const lista = document.querySelector(\"#lista\");\nconst boton = document.querySelector(\"button\");\nconst posicion = document.querySelector(\"#posicion\");\n\nlista.addEventListener(\"scroll\", () => {\n  boton.hidden = lista.scrollTop <= 150;\n  posicion.textContent = \"Elemento \" + (Math.floor(lista.scrollTop / 50) + 1);\n});\nboton.addEventListener(\"click\", () => {\n  lista.scrollTop = 0;\n});",
    tests: [
      { text: "Aparece al bajar", run: "await scroll(\"#lista\", 151);\nreturn [has(\"button[hidden]\"), text(\"#posicion\")];", expected: [false,"Elemento 4"] },
      { text: "En 150 todavía no", run: "await scroll(\"#lista\", 150);\nreturn has(\"button[hidden]\");", expected: true },
      { text: "Se esconde al volver", run: "await scroll(\"#lista\", 400);\nawait scroll(\"#lista\", 20);\nreturn [has(\"button[hidden]\"), text(\"#posicion\")];", expected: [true,"Elemento 1"] },
      { text: "Al tocarlo vuelve arriba", run: "await scroll(\"#lista\", 400);\nawait click(\"Arriba\");\nawait wait(60);\nreturn [document.querySelector(\"#lista\").scrollTop, text(\"#posicion\")];", expected: [0,"Elemento 1"] }
    ]
  });
  alterno("dom-lista-infinita", "dom-chat-abajo", "Seguir los mensajes nuevos", {
    difficulty: "Media",
    visible: true,
    description: "Cada segundo, más o menos, llega un mensaje: aquí se simula con el botón \"Llega un mensaje\". Agrega al chat un p con \"Mensaje 1\", \"Mensaje 2\"… Si la persona estaba al final (a menos de 10 píxeles), baja para mostrar el nuevo. Si estaba leyendo más arriba, no la muevas: aparece el botón nuevos con cuántos no vio, como \"2 nuevos\" o \"1 nuevo\". Al tocarlo, o al llegar al final por su cuenta, se esconde y la cuenta vuelve a 0; al tocarlo, además, baja.",
    html: "<div id=\"chat\"></div>\n<button id=\"nuevos\" hidden></button>\n<button id=\"llega\">Llega un mensaje</button>",
    css: "#chat{height:100px;overflow:auto;border:1px solid #b9c2e0;margin-bottom:12px}#chat p{height:40px;margin:0;padding:0 12px;line-height:40px}",
    starter: "// Tu código aquí\n",
    hints: [
      "Estar al final es scrollHeight - scrollTop - clientHeight < 10. Compruébalo antes de agregar el mensaje: después, el final ya se movió.",
      "Para bajar: chat.scrollTop = chat.scrollHeight. El navegador lo limita solo.",
      "En el evento scroll, si está al final, pon la cuenta en 0 y esconde el botón."
    ],
    explanation: "El orden lo es todo: primero medir, después agregar y al final decidir si se baja. Mover la pantalla a quien está leyendo es una de las molestias más comunes de los chats mal hechos.",
    solution: "const chat = document.querySelector(\"#chat\");\nconst nuevos = document.querySelector(\"#nuevos\");\nlet total = 0, sinVer = 0;\n\nconst alFinal = () => chat.scrollHeight - chat.scrollTop - chat.clientHeight < 10;\nconst bajar = () => { chat.scrollTop = chat.scrollHeight; };\nfunction avisar(n) {\n  sinVer = n;\n  nuevos.hidden = n === 0;\n  nuevos.textContent = n + (n === 1 ? \" nuevo\" : \" nuevos\");\n}\n\ndocument.querySelector(\"#llega\").addEventListener(\"click\", () => {\n  const estaba = alFinal();\n  const p = document.createElement(\"p\");\n  p.textContent = \"Mensaje \" + ++total;\n  chat.append(p);\n  if (estaba) bajar();\n  else avisar(sinVer + 1);\n});\nchat.addEventListener(\"scroll\", () => {\n  if (alFinal()) avisar(0);\n});\nnuevos.addEventListener(\"click\", () => {\n  avisar(0);\n  bajar();\n});",
    tests: [
      { text: "Al final, sigue los mensajes", run: "for (let i = 0; i < 5; i++) await click(\"Llega un mensaje\");\nconst c = document.querySelector(\"#chat\");\nreturn [texts(\"#chat p\").at(-1), c.scrollTop, has(\"#nuevos[hidden]\")];", expected: ["Mensaje 5",100,true] },
      { text: "Leyendo arriba, no se mueve y avisa", run: "for (let i = 0; i < 5; i++) await click(\"Llega un mensaje\");\nawait scroll(\"#chat\", 20);\nawait click(\"Llega un mensaje\");\nawait click(\"Llega un mensaje\");\nreturn [document.querySelector(\"#chat\").scrollTop, text(\"#nuevos\"), has(\"#nuevos[hidden]\")];", expected: [20,"2 nuevos",false] },
      { text: "Al tocar el aviso, baja y se va", run: "for (let i = 0; i < 5; i++) await click(\"Llega un mensaje\");\nawait scroll(\"#chat\", 0);\nawait click(\"Llega un mensaje\");\nawait click(\"1 nuevo\");\nreturn [document.querySelector(\"#chat\").scrollTop, has(\"#nuevos[hidden]\")];", expected: [140,true] },
      { text: "También si llega al final por su cuenta", run: "for (let i = 0; i < 5; i++) await click(\"Llega un mensaje\");\nawait scroll(\"#chat\", 0);\nawait click(\"Llega un mensaje\");\nawait scroll(\"#chat\", 999);\nconst escondido = has(\"#nuevos[hidden]\");\nawait scroll(\"#chat\", 0);\nawait click(\"Llega un mensaje\");\nreturn [escondido, text(\"#nuevos\")];", expected: [true,"1 nuevo"] }
    ]
  });
  alterno("dom-buscar-ultimo", "dom-cancelar-informe", "Un informe que se puede cancelar", {
    difficulty: "Media",
    description: "Al tocar \"Generar\", pide \"/api/informe\", que tarda. Mientras tanto, estado dice \"Generando…\", Generar está desactivado y Cancelar, activado. Al llegar, estado muestra el campo titulo de la respuesta. Al tocar \"Cancelar\", se corta el pedido con AbortController y estado dice \"Cancelado\". Si falla por otro motivo, \"No se pudo generar\". Siempre, al terminar, los botones vuelven a estar como al principio.",
    html: "<button id=\"generar\">Generar</button>\n<button id=\"cancelar\" disabled>Cancelar</button>\n<p id=\"estado\"></p>",
    css: "button:disabled{opacity:.45}",
    starter: "// Tu código aquí\n",
    hints: [
      "Crea un AbortController nuevo en cada pedido y guárdalo fuera de la función, para que Cancelar lo alcance.",
      "En el catch, error.name === \"AbortError\" distingue lo cancelado de lo que falló.",
      "Los botones se restauran en finally: corre en los tres casos."
    ],
    explanation: "Cancelar no es un error: lo pidió la persona, y el mensaje tiene que decirlo así. Un control usado queda cancelado para siempre, por eso hace falta uno por pedido.",
    solution: "const generar = document.querySelector(\"#generar\");\nconst cancelar = document.querySelector(\"#cancelar\");\nconst estado = document.querySelector(\"#estado\");\nlet control;\n\ngenerar.addEventListener(\"click\", async () => {\n  control = new AbortController();\n  generar.disabled = true;\n  cancelar.disabled = false;\n  estado.textContent = \"Generando…\";\n  try {\n    const respuesta = await fetch(\"/api/informe\", { signal: control.signal });\n    if (!respuesta.ok) throw new Error(\"HTTP \" + respuesta.status);\n    estado.textContent = (await respuesta.json()).titulo;\n  } catch (error) {\n    estado.textContent = error.name === \"AbortError\" ? \"Cancelado\" : \"No se pudo generar\";\n  } finally {\n    generar.disabled = false;\n    cancelar.disabled = true;\n  }\n});\ncancelar.addEventListener(\"click\", () => control.abort());",
    previewSetup: "mockFetch(() => ({ delay: 3000, body: { titulo: \"Ventas de enero: 1240\" } }));",
    tests: [
      { text: "Mientras espera", run: "mockFetch(() => ({ delay: 100, body: {} }));\nawait click(\"Generar\");\nreturn [text(\"#estado\"), has(\"#generar:disabled\"), has(\"#cancelar:disabled\")];", expected: ["Generando…",true,false] },
      { text: "Muestra el informe y restaura los botones", run: "mockFetch(() => ({ body: { titulo: \"Enero\" } }));\nawait click(\"Generar\");\nawait wait(30);\nreturn [text(\"#estado\"), has(\"#generar:disabled\"), has(\"#cancelar:disabled\")];", expected: ["Enero",false,true] },
      { text: "Al cancelar, corta el pedido", run: "let señal;\nmockFetch((url, { signal }) => { señal = signal; return { delay: 60, body: { titulo: \"Enero\" } }; });\nawait click(\"Generar\");\nawait click(\"Cancelar\");\nawait wait(90);\nreturn [señal.aborted, text(\"#estado\"), has(\"#generar:disabled\")];", expected: [true,"Cancelado",false] },
      { text: "Después de cancelar se puede volver a generar", run: "mockFetch(() => ({ delay: 20, body: { titulo: \"Enero\" } }));\nawait click(\"Generar\");\nawait click(\"Cancelar\");\nawait wait(5);\nawait click(\"Generar\");\nawait wait(50);\nreturn text(\"#estado\");", expected: "Enero" },
      { text: "Otro error se avisa distinto", run: "mockFetch(() => ({ status: 500, body: null }));\nawait click(\"Generar\");\nawait wait(30);\nreturn text(\"#estado\");", expected: "No se pudo generar" }
    ]
  });
  alterno("dom-aviso-cookies", "dom-idioma-cookie", "Recordar el idioma", {
    difficulty: "Media",
    description: "Al elegir un idioma en la lista, saludo cambia al texto de SALUDOS y se guarda en la cookie idioma durante 30 días. Al cargar, usa el de la cookie: la lista y el saludo tienen que coincidir. Si no hay cookie, o su valor no está en SALUDOS, usa es.",
    html: "<label>Idioma\n  <select id=\"idioma\">\n    <option value=\"es\">Español</option>\n    <option value=\"pt\">Português</option>\n    <option value=\"en\">English</option>\n  </select>\n</label>\n<p id=\"saludo\"></p>",
    starter: "const SALUDOS = { es: \"Bienvenido\", pt: \"Bem-vindo\", en: \"Welcome\" };\n\n// Tu código aquí\n",
    hints: [
      "Object.fromEntries(document.cookie.split(\"; \").map(par => par.split(\"=\"))) da un objeto con todas las cookies.",
      "Comprueba el valor con Object.hasOwn(SALUDOS, valor) antes de usarlo.",
      "Una función mostrar(idioma) cambia la lista y el saludo. El evento es change, y 30 días son 60 * 60 * 24 * 30 segundos."
    ],
    explanation: "Una cookie la puede cambiar cualquiera, o puede quedar de una versión vieja con un idioma que ya no existe. Comprobarla contra la lista evita mostrar undefined.",
    solution: "const SALUDOS = { es: \"Bienvenido\", pt: \"Bem-vindo\", en: \"Welcome\" };\nconst lista = document.querySelector(\"#idioma\");\nconst saludo = document.querySelector(\"#saludo\");\n\nfunction mostrar(idioma) {\n  lista.value = idioma;\n  saludo.textContent = SALUDOS[idioma];\n}\n\nconst cookies = Object.fromEntries(document.cookie.split(\"; \").map(par => par.split(\"=\")));\nmostrar(Object.hasOwn(SALUDOS, cookies.idioma) ? cookies.idioma : \"es\");\n\nlista.addEventListener(\"change\", () => {\n  document.cookie = \"idioma=\" + lista.value + \"; max-age=\" + 60 * 60 * 24 * 30;\n  mostrar(lista.value);\n});",
    tests: [
      { text: "Sin cookie, español", run: "return [value(\"#idioma\"), text(\"#saludo\")];", expected: ["es","Bienvenido"] },
      { text: "Al elegir, cambia y guarda", run: "await type(\"#idioma\", \"pt\");\nreturn [text(\"#saludo\"), document.cookie];", expected: ["Bem-vindo","idioma=pt"] },
      { text: "Sigue al recargar", run: "await type(\"#idioma\", \"en\");\nawait reload();\nreturn [value(\"#idioma\"), text(\"#saludo\")];", expected: ["en","Welcome"] },
      { text: "Un valor desconocido no la rompe", run: "document.cookie = \"idioma=toString\";\nawait reload();\nreturn [value(\"#idioma\"), text(\"#saludo\")];", expected: ["es","Bienvenido"] },
      { text: "La encuentra entre otras", run: "document.cookie = \"tema=oscuro\";\ndocument.cookie = \"idioma=pt\";\nawait reload();\nreturn text(\"#saludo\");", expected: "Bem-vindo" }
    ]
  });
  alterno("dom-chat-vivo", "dom-precio-vivo", "Un precio que se actualiza solo", {
    description: "Al cargar, abre un WebSocket a \"wss://bolsa.test/precio\". Cada mensaje es un JSON con valor: muéstralo en precio con dos decimales, y en cambio escribe \"sube\", \"baja\" o \"igual\" según el anterior; con el primero, nada. Si la conexión se corta, estado dice \"Reconectando…\" y a los 50 milisegundos se abre otra. Al conectar, estado dice \"En vivo\".",
    html: "<p id=\"estado\">Conectando…</p>\n<p id=\"precio\">–</p>\n<p id=\"cambio\"></p>",
    css: "#precio{font-size:40px;font-weight:700;margin:0}",
    starter: "// Tu código aquí\n",
    hints: [
      "Pon todo lo que crea el canal y escucha sus eventos dentro de una función conectar().",
      "En close, setTimeout(conectar, 50). La nueva conexión necesita sus propios eventos: por eso se repite la función entera.",
      "El precio anterior va fuera de conectar, para que no se pierda al reconectar. Empieza en null."
    ],
    explanation: "Una conexión cortada no se puede reusar: hay que crear otra. Al tener todo en una función, volver a conectar es llamarla otra vez, y lo que tiene que sobrevivir se guarda fuera.",
    solution: "const estado = document.querySelector(\"#estado\");\nconst precio = document.querySelector(\"#precio\");\nconst cambio = document.querySelector(\"#cambio\");\nlet anterior = null;\n\nfunction conectar() {\n  const canal = new WebSocket(\"wss://bolsa.test/precio\");\n  canal.addEventListener(\"open\", () => { estado.textContent = \"En vivo\"; });\n  canal.addEventListener(\"message\", e => {\n    const { valor } = JSON.parse(e.data);\n    precio.textContent = valor.toFixed(2);\n    if (anterior !== null) cambio.textContent = valor > anterior ? \"sube\" : valor < anterior ? \"baja\" : \"igual\";\n    anterior = valor;\n  });\n  canal.addEventListener(\"close\", () => {\n    estado.textContent = \"Reconectando…\";\n    setTimeout(conectar, 50);\n  });\n}\nconectar();",
    previewSetup: "let valor = 100;\nsetInterval(() => {\n  valor += Math.random() * 4 - 2;\n  if (server.last) server.last.receive(JSON.stringify({ valor }));\n}, 1000);",
    tests: [
      { text: "Muestra el precio con dos decimales", run: "await wait(20);\nawait server.last.receive('{\"valor\":12.5}');\nreturn [text(\"#estado\"), text(\"#precio\"), text(\"#cambio\")];", expected: ["En vivo","12.50",""] },
      { text: "Dice si sube, baja o queda igual", run: "await wait(20);\nconst dio = [];\nfor (const valor of [10, 11, 9, 9]) {\n  await server.last.receive(JSON.stringify({ valor }));\n  dio.push(text(\"#cambio\"));\n}\nreturn dio;", expected: ["","sube","baja","igual"] },
      { text: "Al cortarse, vuelve a conectar", run: "await wait(20);\nawait server.last.cut();\nconst antes = [text(\"#estado\"), server.sockets.length];\nawait wait(90);\nreturn [...antes, server.sockets.length, text(\"#estado\")];", expected: ["Reconectando…",1,2,"En vivo"] },
      { text: "La conexión nueva también funciona y recuerda", run: "await wait(20);\nawait server.last.receive('{\"valor\":10}');\nawait server.last.cut();\nawait wait(90);\nawait server.last.receive('{\"valor\":8}');\nreturn [text(\"#precio\"), text(\"#cambio\")];", expected: ["8.00","baja"] }
    ]
  });

  // ===== Node: leer y escribir por partes =====
  alterno("node-linea-larga", "node-primeros-errores", "Los primeros errores del registro", {
    fn: "primerosErrores",
    async: true,
    description: "Escribe primerosErrores(ruta, cuantos), que lee un registro línea por línea y devuelve los números de las primeras líneas que contienen \"ERROR\". Cuando ya tiene cuantos, deja de leer. No uses readFile.",
    example: "// app.log: \"ok\\nERROR red\\nok\\nERROR disco\"\nawait primerosErrores(\"app.log\", 5) // [2, 4]",
    starter: "import { createReadStream } from \"node:fs\";\nimport { createInterface } from \"node:readline\";\n\nasync function primerosErrores(ruta, cuantos) {\n  // Tu código aquí\n}\n",
    hints: [
      "for await sobre createInterface da una línea por vuelta. Lleva la cuenta del número.",
      "Un return dentro del for await corta la lectura: no sigue hasta el final del archivo.",
      "Comprueba si ya tienes todos justo después de agregar uno. Con cuantos en 0 no hay que buscar nada."
    ],
    rules: [{ type: "forbid", pattern: "readFile", message: "Léelo por partes, con createReadStream." }],
    explanation: "Si el error está en la línea 10 de un registro de millones, el programa termina al instante. Con readFile habría que esperar a cargarlo todo para mirar diez líneas.",
    solution: "import { createReadStream } from \"node:fs\";\nimport { createInterface } from \"node:readline\";\n\nasync function primerosErrores(ruta, cuantos) {\n  const encontrados = [];\n  if (cuantos === 0) return encontrados;\n  let numero = 0;\n  for await (const linea of createInterface({ input: createReadStream(ruta), crlfDelay: Infinity })) {\n    numero++;\n    if (!linea.includes(\"ERROR\")) continue;\n    encontrados.push(numero);\n    if (encontrados.length === cuantos) return encontrados;\n  }\n  return encontrados;\n}",
    tests: [
      { text: "Los números de línea", run: "nodo.archivos({ \"app.log\": \"ok\\nERROR red\\nok\\nERROR disco\" });\nreturn await primerosErrores(\"app.log\", 5);", expected: [2,4] },
      { text: "No más de los pedidos", run: "nodo.archivos({ \"app.log\": \"ERROR\\n\".repeat(10) });\nreturn await primerosErrores(\"app.log\", 3);", expected: [1,2,3] },
      { text: "Si no hay ninguno", run: "nodo.archivos({ \"app.log\": \"ok\\nerror en minúsculas\\n\" });\nreturn await primerosErrores(\"app.log\", 3);", expected: [] },
      { text: "Con 0 no busca", run: "nodo.archivos({ \"app.log\": \"ERROR\" });\nreturn await primerosErrores(\"app.log\", 0);", expected: [] },
      { text: "También lejos del principio", run: "nodo.archivos({ \"app.log\": \"todo bien por aquí\\n\".repeat(9000) + \"ERROR final\" });\nreturn await primerosErrores(\"app.log\", 1);", expected: [9001] }
    ]
  });
  alterno("node-limpiar-registro", "node-reemplazar-texto", "Transformar mientras se copia", {
    difficulty: "Difícil",
    fn: "enMayusculas",
    async: true,
    description: "Escribe enMayusculas(origen, destino), que copia un archivo pasando todo a mayúsculas, con pipeline y un generador en el medio. Lee en partes de 4 bytes: una letra con tilde ocupa dos y puede quedar partida, y aun así tiene que salir bien. Si origen no existe, el error llega a quien llamó.",
    example: "// a.txt: \"mañana será otro día\"\nawait enMayusculas(\"a.txt\", \"b.txt\")\n// b.txt: \"MAÑANA SERÁ OTRO DÍA\"",
    starter: "import { createReadStream, createWriteStream } from \"node:fs\";\nimport { pipeline } from \"node:stream/promises\";\n\nasync function enMayusculas(origen, destino) {\n  // Tu código aquí\n}\n",
    hints: [
      "pipeline(lectura, transformar, escritura): el del medio puede ser una función async function* que recibe las partes y va entregando otras con yield.",
      "Convertir cada parte por separado con String(parte) rompe las letras partidas.",
      "createReadStream(origen, { encoding: \"utf8\", highWaterMark: 4 }) se guarda los bytes sueltos hasta completar la letra."
    ],
    rules: [{ type: "require", pattern: "pipeline\\s*\\(", message: "Une la lectura y la escritura con pipeline." }, { type: "require", pattern: "highWaterMark\\s*:\\s*4\\b", message: "Lee en partes de 4 bytes, con highWaterMark." }],
    explanation: "Los cortes de un stream caen en cualquier byte, también en medio de una letra. Con encoding, Node junta esos pedazos por ti. Es un error que no aparece en las pruebas con textos cortos y sin tildes.",
    solution: "import { createReadStream, createWriteStream } from \"node:fs\";\nimport { pipeline } from \"node:stream/promises\";\n\nasync function enMayusculas(origen, destino) {\n  await pipeline(\n    createReadStream(origen, { encoding: \"utf8\", highWaterMark: 4 }),\n    async function* (partes) {\n      for await (const parte of partes) yield parte.toUpperCase();\n    },\n    createWriteStream(destino)\n  );\n}",
    tests: [
      { text: "Pasa todo a mayúsculas", run: "nodo.archivos({ \"a.txt\": \"hola mundo\\nadiós\" });\nawait enMayusculas(\"a.txt\", \"b.txt\");\nreturn nodo.leer(\"b.txt\");", expected: "HOLA MUNDO\nADIÓS" },
      { text: "Las letras partidas salen bien", run: "nodo.archivos({ \"a.txt\": \"mañana será otro día: ñandú, pingüino, abcé\" });\nawait enMayusculas(\"a.txt\", \"b.txt\");\nreturn nodo.leer(\"b.txt\");", expected: "MAÑANA SERÁ OTRO DÍA: ÑANDÚ, PINGÜINO, ABCÉ" },
      { text: "Si no existe, avisa", run: "nodo.archivos();\ntry { await enMayusculas(\"no.txt\", \"b.txt\"); return \"nada\"; } catch (e) { return e.code; }", expected: "ENOENT" }
    ]
  });
  alterno("node-servir-archivo", "node-exportar-csv", "Exportar una tabla enorme", {
    difficulty: "Media",
    async: true,
    fn: "crearExportador",
    description: "Escribe crearExportador(filas), que devuelve un servidor. filas es una función que da un generador de { nombre, precio }: pueden ser millones, así que no las juntes en un array. GET /productos.csv responde 200, content-type text/csv, con \"nombre;precio\" y una línea por producto, todas terminadas en salto. Cualquier otra cosa, 404 con \"No existe\".",
    example: "crearExportador(function* () { yield { nombre: \"Pan\", precio: 2 }; })\n// GET /productos.csv → \"nombre;precio\\nPan;2\\n\"",
    starter: "import { createServer } from \"node:http\";\nimport { pipeline } from \"node:stream/promises\";\n\nfunction crearExportador(filas) {\n  // Tu código aquí\n}\n",
    hints: [
      "Escribe un generador lineas() que primero entregue el encabezado y después una línea por cada fila.",
      "pipeline acepta un generador como origen: await pipeline(lineas(), res).",
      "No hace falta res.end(): pipeline cierra la respuesta al acabarse las líneas."
    ],
    rules: [{ type: "forbid", pattern: "\\[\\s*\\.\\.\\.|Array\\.from|\\.push\\(", message: "No juntes las filas en un array: mándalas a medida que salen." }],
    explanation: "Las filas pasan de a una: se crea, se manda y se olvida. La descarga empieza al instante y el servidor usa la misma memoria para diez productos que para diez millones.",
    solution: "import { createServer } from \"node:http\";\nimport { pipeline } from \"node:stream/promises\";\n\nfunction crearExportador(filas) {\n  function* lineas() {\n    yield \"nombre;precio\\n\";\n    for (const { nombre, precio } of filas()) yield nombre + \";\" + precio + \"\\n\";\n  }\n  return createServer(async (req, res) => {\n    if (req.method !== \"GET\" || req.url !== \"/productos.csv\") {\n      res.writeHead(404, { \"content-type\": \"text/plain\" });\n      res.end(\"No existe\");\n      return;\n    }\n    res.writeHead(200, { \"content-type\": \"text/csv\" });\n    await pipeline(lineas(), res);\n  });\n}",
    tests: [
      { text: "Exporta las filas", run: "const s = crearExportador(function* () { yield { nombre: \"Pan\", precio: 2 }; yield { nombre: \"Té\", precio: 3.5 }; });\nreturn await nodo.pedir(s, \"GET\", \"/productos.csv\");", expected: {"estado":200,"tipo":"text/csv","cuerpo":"nombre;precio\nPan;2\nTé;3.5\n"} },
      { text: "Sin filas, solo el encabezado", run: "return (await nodo.pedir(crearExportador(function* () {}), \"GET\", \"/productos.csv\")).cuerpo;", expected: "nombre;precio\n" },
      { text: "Muchas filas", run: "const s = crearExportador(function* () { for (let i = 0; i < 2000; i++) yield { nombre: \"p\", precio: 1 }; });\nreturn (await nodo.pedir(s, \"GET\", \"/productos.csv\")).cuerpo.split(\"\\n\").length;", expected: 2002 },
      { text: "Se puede pedir dos veces", run: "const s = crearExportador(function* () { yield { nombre: \"Pan\", precio: 2 }; });\nconst uno = await nodo.pedir(s, \"GET\", \"/productos.csv\"), dos = await nodo.pedir(s, \"GET\", \"/productos.csv\");\nreturn uno.cuerpo === dos.cuerpo;", expected: true },
      { text: "Otra dirección o método, 404", run: "const s = crearExportador(function* () {});\nreturn [(await nodo.pedir(s, \"GET\", \"/\")).estado, (await nodo.pedir(s, \"POST\", \"/productos.csv\")).cuerpo];", expected: [404,"No existe"] }
    ]
  });

  // ===== Java, SQL, TypeScript y React: lo que faltaba de los libros =====
  alterno("ja-mayor-generico", "ja-limitar", "Dejar un valor entre dos", {
    difficulty: "Fácil",
    description: "Escribe `limitar`: devuelve el valor, pero nunca menos que `minimo` ni más que `maximo`. Tiene que servir para cualquier tipo que sepa compararse: números, textos, fechas.",
    starter: "static <T> T limitar(T valor, T minimo, T maximo) {\n  return valor;\n}",
    hints: [
      "Para comparar dos `T` hace falta pedirlo en la firma: `<T extends Comparable<T>>`.",
      "`valor.compareTo(minimo) < 0` significa que está por debajo.",
      "Son dos `if` con `return`, y al final `return valor`."
    ],
    explanation: "Sin genéricos harían falta tres métodos casi iguales, para `int`, `double` y `LocalDate`. El límite en `T` deja escribir la regla una sola vez.",
    solution: "static <T extends Comparable<T>> T limitar(T valor, T minimo, T maximo) {\n  if (valor.compareTo(minimo) < 0) return minimo;\n  if (valor.compareTo(maximo) > 0) return maximo;\n  return valor;\n}",
    try: "System.out.println(limitar(150, 0, 100));\nSystem.out.println(limitar(\"m\", \"a\", \"f\"));",
    tests: [
      { text: "Números", run: "System.out.println(limitar(150, 0, 100) + \" \" + limitar(-3, 0, 100) + \" \" + limitar(42, 0, 100));", expected: "100 0 42" },
      { text: "Con decimales", run: "System.out.println(limitar(0.25, 0.5, 1.5));", expected: "0.5" },
      { text: "Textos", run: "System.out.println(limitar(\"m\", \"a\", \"f\") + limitar(\"c\", \"a\", \"f\"));", expected: "fc" },
      { text: "En los bordes", run: "System.out.println(limitar(0, 0, 10) + \" \" + limitar(10, 0, 10));", expected: "0 10" }
    ]
  });
  alterno("ja-pasar-datos", "ja-sumar-numeros", "Sumar cualquier número", {
    difficulty: "Media",
    description: "Escribe `sumar`: recibe una colección de números de cualquier clase, `Integer`, `Double` o mezclados, y devuelve la suma como `double`. Tiene que aceptar una `List<Integer>`, un `Set<Double>` y una `List<Number>`. Los `null` no cuentan.",
    starter: "static double sumar(Collection<Number> numeros) {\n  return 0;\n}",
    hints: [
      "`List<Integer>` no es una `Collection<Number>`, aunque `Integer` sea un `Number`.",
      "Solo vas a leer: `Collection<? extends Number>`.",
      "Todo `Number` tiene `doubleValue()`."
    ],
    explanation: "`? extends Number` acepta cualquier colección de números a cambio de no poder agregarle nada. Como solo se lee, no se pierde nada.",
    solution: "static double sumar(Collection<? extends Number> numeros) {\n  double total = 0;\n  for (Number n : numeros) {\n    if (n != null) total += n.doubleValue();\n  }\n  return total;\n}",
    try: "System.out.println(sumar(List.of(1, 2, 3)));",
    tests: [
      { text: "Enteros", run: "List<Integer> l = List.of(1, 2, 3);\nSystem.out.println(sumar(l));", expected: "6.0" },
      { text: "Un conjunto de decimales", run: "Set<Double> s = Set.of(0.5, 1.25);\nSystem.out.println(sumar(s));", expected: "1.75" },
      { text: "Mezclados", run: "List<Number> l = List.of(1, 0.5, 10L);\nSystem.out.println(sumar(l));", expected: "11.5" },
      { text: "Vacía y con null", run: "System.out.println(sumar(new ArrayList<Integer>()) + \" \" + sumar(Arrays.asList(1, null, 2)));", expected: "0.0 3.0" }
    ]
  });
  alterno("ja-sala-chat", "ja-leer-pedido", "La primera línea de HTTP", {
    description: "Un pedido web empieza con una línea como `GET /buscar?q=pan&pag=2 HTTP/1.1`. Completa `Pedido.leer`, que la separa en método, ruta y parámetros. Un parámetro sin `=` vale `\"\"`. Si la línea no tiene tres partes o la última no empieza con `HTTP/`, lanza `IllegalArgumentException`.",
    starter: "record Pedido(String metodo, String ruta, Map<String, String> parametros) {\n  static Pedido leer(String linea) {\n    return null;\n  }\n}",
    hints: [
      "`linea.split(\" \")` da las tres partes. Comprueba `length` antes de usarlas.",
      "La dirección se corta en el primer `?`: `split(\"\\\\?\", 2)`. Puede no haber ninguno.",
      "Cada parámetro se corta con `split(\"=\", 2)`. Usa un `TreeMap` o un `LinkedHashMap` para guardarlos."
    ],
    explanation: "Esto es lo primero que hace cualquier servidor web. El protocolo es solo texto con reglas, y revisar que se cumplan antes de seguir evita que un pedido mal hecho rompa algo más adelante.",
    solution: "record Pedido(String metodo, String ruta, Map<String, String> parametros) {\n  static Pedido leer(String linea) {\n    String[] partes = linea.split(\" \");\n    if (partes.length != 3 || !partes[2].startsWith(\"HTTP/\")) {\n      throw new IllegalArgumentException(\"Pedido mal escrito\");\n    }\n    String[] direccion = partes[1].split(\"\\\\?\", 2);\n    Map<String, String> parametros = new TreeMap<>();\n    if (direccion.length > 1 && !direccion[1].isEmpty()) {\n      for (String par : direccion[1].split(\"&\")) {\n        String[] dos = par.split(\"=\", 2);\n        parametros.put(dos[0], dos.length > 1 ? dos[1] : \"\");\n      }\n    }\n    return new Pedido(partes[0], direccion[0], parametros);\n  }\n}",
    try: "System.out.println(Pedido.leer(\"GET /buscar?q=pan&pag=2 HTTP/1.1\"));",
    tests: [
      { text: "Con parámetros", run: "Pedido p = Pedido.leer(\"GET /buscar?q=pan&pag=2 HTTP/1.1\");\nSystem.out.println(p.metodo() + \" \" + p.ruta() + \" \" + p.parametros().get(\"q\") + \" \" + p.parametros().get(\"pag\"));", expected: "GET /buscar pan 2" },
      { text: "Sin parámetros", run: "Pedido p = Pedido.leer(\"DELETE /notas/7 HTTP/2\");\nSystem.out.println(p.metodo() + \" \" + p.ruta() + \" \" + p.parametros().size());", expected: "DELETE /notas/7 0" },
      { text: "Sin valor, o con un = dentro", run: "Pedido p = Pedido.leer(\"GET /?oferta&clave=a=b HTTP/1.1\");\nSystem.out.println(\"[\" + p.parametros().get(\"oferta\") + \"] \" + p.parametros().get(\"clave\"));", expected: "[] a=b" },
      { text: "Un ? sin nada detrás", run: "System.out.println(Pedido.leer(\"GET /a? HTTP/1.1\").parametros().size());", expected: "0" },
      { text: "Mal escrito", run: "for (String linea : List.of(\"GET /\", \"\", \"hola que tal\", \"GET / HTTP/1.1 algo\")) {\n  try {\n    Pedido.leer(linea);\n    System.out.println(\"aceptado\");\n  } catch (IllegalArgumentException e) {\n    System.out.println(\"no\");\n  }\n}", expected: "no\nno\nno\nno" }
    ]
  });
  alterno("ja-difundir", "ja-limite-pedidos", "Frenar a quien pide demasiado", {
    description: "Completa `Limite`, que protege un servidor. Se crea con cuántos pedidos se aceptan y en cuántos milisegundos. `permitir(quien, ahora)` devuelve `true` si esa persona hizo menos de `maximo` pedidos aceptados en los últimos `ventana` milisegundos. Los rechazados no cuentan. Cada persona tiene su propia cuenta. Lo usan varios hilos a la vez.",
    starter: "class Limite {\n  Limite(int maximo, long ventana) {\n  }\n\n  boolean permitir(String quien, long ahora) {\n    return true;\n  }\n}",
    hints: [
      "Guarda, por persona, una cola con el momento de cada pedido aceptado: `Map<String, Deque<Long>>`.",
      "Antes de decidir, saca del principio los que ya no cuentan: los que cumplen `momento <= ahora - ventana`.",
      "Con `synchronized` en el método, dos hilos no pueden decidir a la vez con la misma cuenta."
    ],
    explanation: "Mirar y anotar tienen que ir juntos: sin `synchronized`, dos pedidos podrían ver «queda uno» y pasar los dos. Tirar los viejos en cada llamada mantiene la cola corta.",
    solution: "class Limite {\n  private final int maximo;\n  private final long ventana;\n  private final Map<String, Deque<Long>> pedidos = new HashMap<>();\n\n  Limite(int maximo, long ventana) {\n    this.maximo = maximo;\n    this.ventana = ventana;\n  }\n\n  synchronized boolean permitir(String quien, long ahora) {\n    Deque<Long> suyos = pedidos.computeIfAbsent(quien, q -> new ArrayDeque<>());\n    while (!suyos.isEmpty() && suyos.peekFirst() <= ahora - ventana) suyos.pollFirst();\n    if (suyos.size() >= maximo) return false;\n    suyos.addLast(ahora);\n    return true;\n  }\n}",
    try: "Limite l = new Limite(2, 1000);\nSystem.out.println(l.permitir(\"ana\", 0));\nSystem.out.println(l.permitir(\"ana\", 10));\nSystem.out.println(l.permitir(\"ana\", 20));",
    tests: [
      { text: "Hasta el máximo", run: "Limite l = new Limite(2, 1000);\nSystem.out.println(l.permitir(\"ana\", 0) + \" \" + l.permitir(\"ana\", 10) + \" \" + l.permitir(\"ana\", 20));", expected: "true true false" },
      { text: "Cada persona, su cuenta", run: "Limite l = new Limite(1, 1000);\nSystem.out.println(l.permitir(\"ana\", 0) + \" \" + l.permitir(\"eva\", 0) + \" \" + l.permitir(\"ana\", 1));", expected: "true true false" },
      { text: "Al pasar el tiempo, otra vez", run: "Limite l = new Limite(2, 1000);\nl.permitir(\"ana\", 0);\nl.permitir(\"ana\", 500);\nSystem.out.println(l.permitir(\"ana\", 999) + \" \" + l.permitir(\"ana\", 1000) + \" \" + l.permitir(\"ana\", 1001));", expected: "false true false" },
      { text: "Los rechazados no cuentan", run: "Limite l = new Limite(1, 100);\nl.permitir(\"ana\", 0);\nfor (int i = 1; i < 100; i++) l.permitir(\"ana\", i);\nSystem.out.println(l.permitir(\"ana\", 100));", expected: "true" },
      { text: "Desde varios hilos, ni uno más", run: "Limite l = new Limite(50, 1000);\nAtomicInteger pasaron = new AtomicInteger();\nList<Thread> hilos = new ArrayList<>();\nfor (int i = 0; i < 6; i++) {\n  Thread h = new Thread(() -> { for (int k = 0; k < 100; k++) if (l.permitir(\"ana\", 5)) pasaron.incrementAndGet(); });\n  hilos.add(h);\n  h.start();\n}\nfor (Thread h : hilos) h.join();\nSystem.out.println(pasaron.get());", expected: "50" }
    ]
  });
  alterno("ja-acomodar", "ja-caber-foto", "Que la foto entre sin deformarse", {
    description: "Completa `caber`: una foto tiene que entrar en un marco sin deformarse, lo más grande posible, y quedar centrada. Devuelve dónde se dibuja y cuánto mide. Si la foto es más pequeña que el marco, se agranda. Calcula con enteros: primero multiplica y después divide.",
    starter: "record Marco(int x, int y, int ancho, int alto) {}\n\nstatic Marco caber(int fotoAncho, int fotoAlto, int marcoAncho, int marcoAlto) {\n  return null;\n}",
    hints: [
      "Prueba usando todo el ancho del marco: el alto sería `fotoAlto * marcoAncho / fotoAncho`.",
      "Si ese alto no entra, usa todo el alto y calcula el ancho con la cuenta contraria.",
      "Centrar es dejar la mitad de lo que sobra: `(marcoAncho - ancho) / 2`."
    ],
    explanation: "De las dos medidas, solo una puede ocupar todo el marco. Es `object-fit: contain` de CSS. Con decimales habría que redondear, y dos fotos iguales podrían diferir en un píxel.",
    solution: "record Marco(int x, int y, int ancho, int alto) {}\n\nstatic Marco caber(int fotoAncho, int fotoAlto, int marcoAncho, int marcoAlto) {\n  int ancho = marcoAncho, alto = fotoAlto * marcoAncho / fotoAncho;\n  if (alto > marcoAlto) {\n    alto = marcoAlto;\n    ancho = fotoAncho * marcoAlto / fotoAlto;\n  }\n  return new Marco((marcoAncho - ancho) / 2, (marcoAlto - alto) / 2, ancho, alto);\n}",
    try: "System.out.println(caber(400, 200, 100, 100));",
    tests: [
      { text: "Una apaisada", run: "System.out.println(caber(400, 200, 100, 100));", expected: "Marco[x=0, y=25, ancho=100, alto=50]" },
      { text: "Una vertical", run: "System.out.println(caber(300, 600, 200, 100));", expected: "Marco[x=75, y=0, ancho=50, alto=100]" },
      { text: "Una pequeña se agranda", run: "System.out.println(caber(10, 10, 100, 60));", expected: "Marco[x=20, y=0, ancho=60, alto=60]" },
      { text: "La misma forma ocupa todo", run: "System.out.println(caber(40, 30, 400, 300));", expected: "Marco[x=0, y=0, ancho=400, alto=300]" }
    ]
  });
  alterno("ja-mini-junit", "ja-archivo-de-clase", "Dónde está cada clase", {
    difficulty: "Fácil",
    description: "Escribe `archivoDe`: recibe el nombre completo de una clase, como `com.bernard.tienda.Producto`, y devuelve su archivo dentro del proyecto, `src/com/bernard/tienda/Producto.java`. Una clase dentro de otra, como `com.bernard.Caja$Ticket`, está en el archivo de la de fuera. Una sin paquete, como `Main`, está en `src/Main.java`.",
    starter: "static String archivoDe(String clase) {\n  return \"\";\n}",
    hints: [
      "Cada punto del nombre es una carpeta: `replace('.', '/')`.",
      "Lo que va desde `$` no cuenta. `indexOf('$')` da -1 si no hay.",
      "Quita primero la clase de dentro, después cambia los puntos y al final agrega `src/` y `.java`."
    ],
    explanation: "Java busca cada clase en la carpeta que dice su paquete. Por eso, si mueves un archivo sin cambiar la línea `package`, deja de compilar.",
    solution: "static String archivoDe(String clase) {\n  int corte = clase.indexOf('$');\n  String fuera = corte < 0 ? clase : clase.substring(0, corte);\n  return \"src/\" + fuera.replace('.', '/') + \".java\";\n}",
    try: "System.out.println(archivoDe(\"com.bernard.tienda.Producto\"));",
    tests: [
      { text: "Con paquete", run: "System.out.println(archivoDe(\"com.bernard.tienda.Producto\"));", expected: "src/com/bernard/tienda/Producto.java" },
      { text: "Sin paquete", run: "System.out.println(archivoDe(\"Main\"));", expected: "src/Main.java" },
      { text: "Dentro de otra", run: "System.out.println(archivoDe(\"com.bernard.Caja$Ticket\"));\nSystem.out.println(archivoDe(\"com.bernard.Caja$Ticket$Linea\"));", expected: "src/com/bernard/Caja.java\nsrc/com/bernard/Caja.java" }
    ]
  });
  alterno("sql-mas-que-bebidas", "sql-pallet-mas-grande", "Más cajas que alguno de Cera", {
    description: "Muestra el código y las cajas de los pallets que **no** son de Cera y tienen más cajas que **alguno** de Cera, de más cajas a menos.",
    base: "deposito",
    columns: ["codigo","cajas"],
    ordered: true,
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Tener más que alguno es tener más que el menor.",
      "Una subconsulta con MIN(cajas) y WHERE producto = 'Cera' da ese número.",
      "Son dos condiciones: el producto, distinto de Cera, y las cajas."
    ],
    explanation: "En SQL Server se escribe > ANY. «Alguno» compara con el menor y «todos», con el mayor: confundirlos da un resultado que parece bueno y no lo es.",
    solution: "SELECT codigo, cajas\nFROM pallets\nWHERE producto <> 'Cera'\n  AND cajas > (SELECT MIN(cajas) FROM pallets WHERE producto = 'Cera')\nORDER BY cajas DESC;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P105",48],["P100",40],["P103",36],["P106",30],["P101",24]] },
      { text: "Si el menor de Cera tiene más", extra: "UPDATE pallets SET cajas = 36 WHERE codigo = 'P104';", expected: [["P105",48],["P100",40]] }
    ]
  });
  alterno("sql-solo-entregados", "sql-pasillos-completos", "Pasillos sin lugares vacíos", {
    description: "Muestra los pasillos en los que **todas** las ubicaciones tienen al menos un pallet, por orden alfabético. Un pasillo con una sola ubicación vacía no aparece.",
    base: "deposito",
    columns: ["pasillo"],
    ordered: true,
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Dilo al revés: pasillos en los que no existe una ubicación vacía.",
      "Una ubicación está vacía si NOT EXISTS un pallet con ese código en ubicacion.",
      "Quedan dos NOT EXISTS, uno dentro del otro. Otra forma: agrupar por pasillo y pedir en HAVING que COUNT(*) sea igual a las que tienen pallet."
    ],
    explanation: "Dos «no existe» seguidos se leen como «para todos»: no existe una ubicación para la que no exista un pallet. Cuesta la primera vez y después aparece por todos lados.",
    solution: "SELECT DISTINCT u.pasillo\nFROM ubicaciones u\nWHERE NOT EXISTS (\n  SELECT 1 FROM ubicaciones v\n  WHERE v.pasillo = u.pasillo\n    AND NOT EXISTS (SELECT 1 FROM pallets p WHERE p.ubicacion = v.codigo)\n)\nORDER BY u.pasillo;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["A"],["B"]] },
      { text: "Si se vacía una ubicación", extra: "UPDATE pallets SET ubicacion = 'C-01' WHERE ubicacion = 'A-02';", expected: [["B"],["C"]] },
      { text: "Con otro pasillo a medias", extra: "INSERT INTO ubicaciones VALUES ('D-01', 'D', 2), ('D-02', 'D', 2); UPDATE pallets SET ubicacion = 'D-01' WHERE codigo = 'P104';", expected: [["A"],["B"]] }
    ]
  });
  alterno("sql-cliente-nuevo", "sql-movimiento-nuevo", "Anotar una salida", {
    difficulty: "Media",
    description: "Salen 10 cajas del pallet P102 el 2027-02-20. Agrega el movimiento, de tipo salida, sin elegir su id, y resta esas cajas al pallet. La primera sentencia devuelve el `id` del movimiento.",
    base: "deposito",
    columns: ["a","b","c","d"],
    starter: "-- Tu código aquí\n",
    hints: [
      "Son dos sentencias: un INSERT en movimientos y un UPDATE en pallets.",
      "En el INSERT, nombra pallet, tipo, cajas y fecha. El id se completa solo y RETURNING id lo muestra.",
      "UPDATE pallets SET cajas = cajas - 10 WHERE codigo = 'P102'."
    ],
    rules: [{ type: "require", pattern: "RETURNING", message: "Pide el id con RETURNING." }],
    explanation: "Los dos cambios van juntos: si se guarda uno solo, el stock y su historia ya no coinciden. En un programa irían dentro de una transacción.",
    solution: "INSERT INTO movimientos (pallet, tipo, cajas, fecha)\nVALUES ('P102', 'salida', 10, '2027-02-20')\nRETURNING id;\n\nUPDATE pallets SET cajas = cajas - 10 WHERE codigo = 'P102';",
    tests: [
      { text: "El movimiento", check: "SELECT id, tipo, cajas, fecha FROM movimientos WHERE pallet = 'P102' ORDER BY id DESC LIMIT 1", expected: [[11,"salida",10,"2027-02-20"]] },
      { text: "Las cajas del pallet", check: "SELECT codigo, cajas, 0, 0 FROM pallets WHERE codigo = 'P102'", expected: [["P102",50,0,0]] },
      { text: "Los demás no cambian", check: "SELECT SUM(cajas), COUNT(*), (SELECT COUNT(*) FROM movimientos), 0 FROM pallets", expected: [[240,7,11,0]] }
    ]
  });
  alterno("sql-borrar-en-cadena", "sql-autores-y-libros", "Libros, autores y copias", {
    description: "Una biblioteca necesita tres tablas:\n\n- `autores`: `id` (clave primaria) y `nombre`, obligatorio.\n- `libros`: `id` (clave primaria), `titulo` obligatorio y `autor_id`, obligatorio, que apunta a autores. No se puede borrar un autor que tenga libros.\n- `copias`: `codigo`, texto y clave primaria, y `libro_id`, obligatorio, que apunta a libros. Al borrar un libro se borran sus copias.",
    base: "tienda",
    columns: ["a","b"],
    starter: "-- Tu código aquí\n",
    hints: [
      "Si no dices nada en REFERENCES, la base ya impide borrar al que tiene algo apuntándole. También puedes escribir ON DELETE RESTRICT.",
      "Las copias llevan ON DELETE CASCADE.",
      "El orden de creación: autores, libros, copias."
    ],
    explanation: "Elegir qué pasa al borrar es una decisión del negocio, no de la base: perder las copias de un libro dado de baja está bien; perder libros por borrar un autor, no.",
    solution: "CREATE TABLE autores (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL\n);\n\nCREATE TABLE libros (\n  id INTEGER PRIMARY KEY,\n  titulo TEXT NOT NULL,\n  autor_id INTEGER NOT NULL REFERENCES autores(id) ON DELETE RESTRICT\n);\n\nCREATE TABLE copias (\n  codigo TEXT PRIMARY KEY,\n  libro_id INTEGER NOT NULL REFERENCES libros(id) ON DELETE CASCADE\n);",
    tests: [
      { text: "Al borrar un libro, se van sus copias", check: "INSERT INTO autores (nombre) VALUES ('Ana'); INSERT INTO libros (titulo, autor_id) VALUES ('Uno', 1), ('Dos', 1); INSERT INTO copias VALUES ('A1', 1), ('A2', 1), ('B1', 2); DELETE FROM libros WHERE id = 1; SELECT codigo, libro_id FROM copias", expected: [["B1",2]] },
      { text: "Un autor con libros no se borra solo ni borra", check: "SELECT \"from\", CASE WHEN on_delete IN ('RESTRICT', 'NO ACTION') THEN 'protege' ELSE on_delete END FROM pragma_foreign_key_list('libros')", expected: [["autor_id","protege"]] },
      { text: "Los datos obligatorios", check: "INSERT INTO autores (nombre) VALUES ('Ana'); INSERT OR IGNORE INTO libros (titulo, autor_id) VALUES (NULL, 1), ('Sin autor', NULL), ('Bien', 1); INSERT OR IGNORE INTO copias VALUES ('X', NULL); SELECT titulo, (SELECT COUNT(*) FROM copias) FROM libros", expected: [["Bien",0]] },
      { text: "Un código de copia no se repite", check: "INSERT INTO autores (nombre) VALUES ('Ana'); INSERT INTO libros (titulo, autor_id) VALUES ('Uno', 1); INSERT OR IGNORE INTO copias VALUES ('A1', 1); INSERT OR IGNORE INTO copias VALUES ('A1', 1); SELECT COUNT(*), 0 FROM copias", expected: [[1,0]] }
    ]
  });
  alterno("ts-buscar-varios", "ts-crear-campo", "Un campo según su tipo", {
    difficulty: "Difícil",
    fn: "leerCampo",
    description: "Escribe leerCampo(texto, tipo), que convierte lo escrito en un formulario. Con tipo \"numero\" devuelve un number, o null si no es un número completo; con \"si-no\", true si el texto es \"sí\" (sin importar mayúsculas) y false si no; con \"lista\", un array con las partes separadas por comas, sin espacios a los lados ni vacías. Quien llama recibe el tipo exacto: usa sobrecargas.",
    example: "leerCampo(\"42\", \"numero\")   // 42\nleerCampo(\"a, b\", \"lista\") // [\"a\", \"b\"]",
    starter: "function leerCampo(texto, tipo) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Cada firma lleva un texto exacto en tipo: tipo: \"numero\".",
      "La función de abajo recibe tipo: \"numero\" | \"si-no\" | \"lista\" y elige con switch.",
      "Number(\"\") es 0: comprueba el texto vacío antes. Para la lista: split, map con trim y filter(Boolean)."
    ],
    explanation: "Un texto exacto elige la firma, igual que el nombre del evento en addEventListener. Así, leerCampo(x, \"lista\").map(…) compila sin comprobar nada más.",
    solution: "function leerCampo(texto: string, tipo: \"numero\"): number | null;\nfunction leerCampo(texto: string, tipo: \"si-no\"): boolean;\nfunction leerCampo(texto: string, tipo: \"lista\"): string[];\nfunction leerCampo(texto: string, tipo: \"numero\" | \"si-no\" | \"lista\") {\n  switch (tipo) {\n    case \"numero\": {\n      const numero = Number(texto);\n      return texto.trim() === \"\" || Number.isNaN(numero) ? null : numero;\n    }\n    case \"si-no\":\n      return texto.trim().toLowerCase() === \"sí\";\n    case \"lista\":\n      return texto.split(\",\").map(p => p.trim()).filter(Boolean);\n  }\n}",
    typeTests: [
      { text: "numero da number o null", code: "const r = leerCampo(\"1\", \"numero\");\nconst x: Igual<typeof r, number | null> = true;" },
      { text: "si-no da boolean", code: "const r = leerCampo(\"1\", \"si-no\");\nconst x: Igual<typeof r, boolean> = true;" },
      { text: "lista da textos", code: "const r = leerCampo(\"1\", \"lista\");\nconst x: Igual<typeof r, string[]> = true;" },
      { text: "Rechaza otro tipo", code: "leerCampo(\"1\", \"fecha\");", error: true }
    ],
    tests: [
      { args: ["42","numero"], expected: 42 },
      { args: ["","numero"], expected: null },
      { args: ["42px","numero"], expected: null },
      { args: [" 0 ","numero"], expected: 0 },
      { args: ["Sí","si-no"], expected: true },
      { args: ["no","si-no"], expected: false },
      { args: ["a, b ,,c","lista"], expected: ["a","b","c"] },
      { args: ["","lista"], expected: [] }
    ]
  });
  alterno("ts-recordar-resultado", "ts-decorador-permiso", "Un decorador que pide permiso", {
    difficulty: "Media",
    fn: "Tienda",
    description: "Escribe solo(rol), que devuelve un decorador. El método decorado se ejecuta solo si this.rol es ese rol; si no, lanza un Error con el mensaje \"Hace falta ser \" y el rol. Los datos y el resultado del método no cambian. La clase Tienda ya lo usa: no la cambies.",
    example: "const t = new Tienda(\"cliente\");\nt.ver(\"pan\");  // \"Ves pan\"\nt.borrar(3);   // Error: Hace falta ser admin",
    starter: "type Rol = \"admin\" | \"cliente\";\n\nfunction solo(rol) {\n  // Agrega los tipos y tu código\n}\n\nclass Tienda {\n  constructor(public rol: Rol) {}\n\n  ver(producto: string) {\n    return \"Ves \" + producto;\n  }\n\n  @solo(\"admin\")\n  borrar(id: number) {\n    return \"Borrado \" + id;\n  }\n}\n",
    hints: [
      "Son tres niveles: solo(rol) devuelve el decorador, y el decorador devuelve el método nuevo.",
      "El método nuevo es una function: compara this.rol con rol y, si está bien, devuelve metodo.call(this, ...datos).",
      "Los tipos: <A extends unknown[], R>(metodo: (this: { rol: Rol }, ...datos: A) => R, contexto: ClassMethodDecoratorContext) => function (this: { rol: Rol }, ...datos: A): R."
    ],
    explanation: "La regla queda escrita junto al método y no se puede olvidar en una de las pantallas que lo llaman. A y R hacen que cada método conserve sus parámetros y su resultado.",
    solution: "type Rol = \"admin\" | \"cliente\";\n\nfunction solo(rol: Rol) {\n  return <A extends unknown[], R>(\n    metodo: (this: { rol: Rol }, ...datos: A) => R,\n    contexto: ClassMethodDecoratorContext\n  ) =>\n    function (this: { rol: Rol }, ...datos: A): R {\n      if (this.rol !== rol) throw new Error(\"Hace falta ser \" + rol);\n      return metodo.call(this, ...datos);\n    };\n}\n\nclass Tienda {\n  constructor(public rol: Rol) {}\n\n  ver(producto: string) {\n    return \"Ves \" + producto;\n  }\n\n  @solo(\"admin\")\n  borrar(id: number) {\n    return \"Borrado \" + id;\n  }\n}",
    typeTests: [
      { text: "El método conserva sus parámetros", code: "new Tienda(\"admin\").borrar(\"3\");", error: true },
      { text: "Y su resultado", code: "const x: Igual<ReturnType<Tienda[\"borrar\"]>, string> = true;" },
      { text: "Rechaza un rol que no existe", code: "class Otra { constructor(public rol: Rol) {} @solo(\"jefe\") a() {} }", error: true }
    ],
    tests: [
      { text: "Con permiso, funciona", run: "return new Tienda(\"admin\").borrar(3);", expected: "Borrado 3" },
      { text: "Sin permiso, lanza el error", run: "try { return new Tienda(\"cliente\").borrar(3); } catch (e) { return e.message; }", expected: "Hace falta ser admin" },
      { text: "Los demás métodos no cambian", run: "return new Tienda(\"cliente\").ver(\"pan\");", expected: "Ves pan" },
      { text: "Mira el rol del momento", run: "const t = new Tienda(\"cliente\");\nt.rol = \"admin\";\nreturn t.borrar(1);", expected: "Borrado 1" }
    ]
  });
  alterno("rx-con-carga", "rx-pestanas-carga", "Pestañas que se descargan al abrirlas", {
    difficulty: "Difícil",
    fn: "Pestanas",
    description: "Escribe Pestanas({ paginas }). paginas es un objeto que no cambia: cada clave es un título y cada valor, una función que da una promesa con el componente en default. Muestra un botón por título y la primera página abierta. Cada página se descarga la primera vez que se abre; mientras, se ve un p con \"Cargando…\". Volver a una ya abierta no la descarga otra vez. El botón de la que está abierta lleva aria-pressed en true.",
    example: "<Pestanas paginas={{\n  Ventas: () => import(\"./Ventas\"),\n  Ajustes: () => import(\"./Ajustes\")\n}} />",
    starter: "import { lazy, Suspense, useState } from \"react\";\n\nexport default function Pestanas({ paginas }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Cada página necesita su lazy, creado una sola vez. useState(() => …) calcula algo solo en el primer dibujo.",
      "Object.fromEntries(Object.entries(paginas).map(([titulo, traer]) => [titulo, lazy(traer)])) los arma todos. Crear un lazy no descarga nada.",
      "const Pagina = piezas[abierta], y se dibuja como <Pagina /> dentro de Suspense. Los botones van fuera."
    ],
    explanation: "Los botones están fuera de Suspense, así que se puede cambiar de pestaña aunque la anterior todavía se esté descargando. Guardar los lazy en el estado evita crearlos otra vez en cada toque.",
    solution: "import { lazy, Suspense, useState } from \"react\";\n\nexport default function Pestanas({ paginas }) {\n  const [piezas] = useState(() => Object.fromEntries(\n    Object.entries(paginas).map(([titulo, traer]) => [titulo, lazy(traer)])\n  ));\n  const titulos = Object.keys(paginas);\n  const [abierta, setAbierta] = useState(titulos[0]);\n  const Pagina = piezas[abierta];\n\n  return (\n    <>\n      {titulos.map(titulo => (\n        <button key={titulo} aria-pressed={titulo === abierta} onClick={() => setAbierta(titulo)}>\n          {titulo}\n        </button>\n      ))}\n      <Suspense fallback={<p>Cargando…</p>}>\n        <Pagina />\n      </Suspense>\n    </>\n  );\n}",
    preview: "React.createElement(function Prueba() {\n  const [paginas] = React.useState(() => Object.fromEntries([\"Ventas\", \"Gastos\", \"Ajustes\"].map(t => [t, () => new Promise(ok => setTimeout(() => ok({ default: () => <h2>{t}</h2> }), 800))])));\n  return <Pestanas paginas={paginas} />;\n})",
    tests: [
      { text: "Muestra la primera", run: "const paginas = { Ventas: () => new Promise(ok => setTimeout(() => ok({ default: () => <h2>120</h2> }), 15)), Ajustes: async () => ({ default: () => <h2>Tema</h2> }) };\nawait render(<Pestanas paginas={paginas} />);\nconst antes = text(\"p\");\nawait wait(50);\nreturn [antes, text(\"h2\"), texts(\"button\"), texts(\"[aria-pressed=true]\")];", expected: ["Cargando…","120",["Ventas","Ajustes"],["Ventas"]] },
      { text: "Cambia de página", run: "const paginas = { Ventas: async () => ({ default: () => <h2>120</h2> }), Ajustes: async () => ({ default: () => <h2>Tema</h2> }) };\nawait render(<Pestanas paginas={paginas} />);\nawait click(\"Ajustes\");\nawait wait(20);\nreturn [text(\"h2\"), texts(\"[aria-pressed=true]\")];", expected: ["Tema",["Ajustes"]] },
      { text: "Descarga solo lo que se abre, y una vez", run: "const pedidas = [];\nconst paginas = Object.fromEntries([\"A\", \"B\", \"C\"].map(t => [t, async () => { pedidas.push(t); return { default: () => <h2>{t}</h2> }; }]));\nawait render(<Pestanas paginas={paginas} />);\nawait wait(10);\nfor (const t of [\"B\", \"A\", \"B\"]) { await click(t); await wait(10); }\nreturn [pedidas, text(\"h2\")];", expected: [["A","B"],"B"] },
      { text: "Se puede cambiar sin esperar", run: "const paginas = { Lenta: () => new Promise(ok => setTimeout(() => ok({ default: () => <h2>L</h2> }), 300)), Rapida: async () => ({ default: () => <h2>R</h2> }) };\nawait render(<Pestanas paginas={paginas} />);\nawait click(\"Rapida\");\nawait wait(20);\nreturn text(\"h2\");", expected: "R" }
    ]
  });
  alterno("rx-grafico-ajeno", "rx-editor-ajeno", "Un editor de texto ajeno", {
    fn: "Editor",
    description: "crear es de una librería ajena: crear(elemento) arma un editor en ese elemento y devuelve poner(texto), leer(), alCambiar(fn) y destruir(). Escribe Editor({ crear, valor, onCambiar }). Se crea una sola vez y se destruye al desaparecer. Cuando la persona escribe, llama a onCambiar(texto) con la función del último dibujo. Cuando cambia valor desde fuera, llama a poner; pero si el editor ya tiene ese texto, no, porque el cursor saltaría al final.",
    example: "<Editor crear={crear} valor={nota} onCambiar={setNota} />",
    starter: "import { useEffect, useRef } from \"react\";\n\nexport default function Editor({ crear, valor, onCambiar }) {\n  // Tu código aquí\n  return <div />;\n}\n",
    hints: [
      "Un efecto con [] crea y devuelve la limpieza; otro, con [valor], lo mantiene al día.",
      "En el segundo: if (editor.current.leer() !== valor) editor.current.poner(valor).",
      "onCambiar cambia en cada dibujo. Guárdala en una ref que se actualiza en un efecto sin lista."
    ],
    explanation: "Al escribir, el texto va del editor a React y vuelve como valor. Sin la comparación, esa vuelta reemplazaría el texto en cada tecla y el cursor saltaría. Es el error más común al conectar un editor.",
    solution: "import { useEffect, useRef } from \"react\";\n\nexport default function Editor({ crear, valor, onCambiar }) {\n  const caja = useRef(null);\n  const editor = useRef(null);\n  const ultima = useRef(onCambiar);\n\n  useEffect(() => {\n    ultima.current = onCambiar;\n  });\n  useEffect(() => {\n    const nuevo = crear(caja.current);\n    nuevo.alCambiar(texto => ultima.current(texto));\n    editor.current = nuevo;\n    return () => nuevo.destruir();\n  }, []);\n  useEffect(() => {\n    if (editor.current.leer() !== valor) editor.current.poner(valor);\n  }, [valor]);\n\n  return <div ref={caja} />;\n}",
    preview: "React.createElement(function Prueba() {\n  const [nota, setNota] = React.useState(\"Hola\");\n  const [crear] = React.useState(() => caja => {\n    const t = document.createElement(\"textarea\");\n    caja.append(t);\n    return { poner: x => { t.value = x; }, leer: () => t.value, alCambiar: f => { t.oninput = () => f(t.value); }, destruir: () => t.remove() };\n  });\n  return <><Editor crear={crear} valor={nota} onCambiar={setNota} /><p>{nota.length} letras</p><button onClick={() => setNota(\"\")}>Vaciar</button></>;\n})",
    tests: [
      { text: "Empieza con el valor", run: "const reg = [];\nconst crear = caja => { let t = \"\"; reg.push(\"crear\"); return { poner: x => { t = x; reg.push(\"poner \" + x); caja.textContent = x; }, leer: () => t, alCambiar() {}, destruir: () => reg.push(\"destruir\") }; };\nawait render(<Editor crear={crear} valor=\"hola\" onCambiar={() => {}} />);\nreturn [reg, text(\"div\")];", expected: [["crear","poner hola"],"hola"] },
      { text: "Lo que se escribe no vuelve al editor", run: "const reg = [];\nlet escribir;\nconst crear = () => { let t = \"\", f; escribir = x => { t = x; f(x); }; return { poner: x => { t = x; reg.push(\"poner \" + x); }, leer: () => t, alCambiar: g => { f = g; }, destruir() {} }; };\nfunction Prueba() { const [v, setV] = React.useState(\"a\"); return <><Editor crear={crear} valor={v} onCambiar={setV} /><p>{v}</p><button onClick={() => escribir(v + \"b\")}>Tecla</button></>; }\nawait render(<Prueba />);\nawait click(\"Tecla\");\nawait click(\"Tecla\");\nreturn [reg, text(\"p\")];", expected: [["poner a"],"abb"] },
      { text: "Un cambio de fuera sí", run: "const reg = [];\nconst crear = () => { let t = \"\"; reg.push(\"crear\"); return { poner: x => { t = x; reg.push(\"poner \" + x); }, leer: () => t, alCambiar() {}, destruir() {} }; };\nawait render(<Editor crear={crear} valor=\"uno\" onCambiar={() => {}} />);\nawait render(<Editor crear={crear} valor=\"dos\" onCambiar={() => {}} />);\nreturn reg;", expected: ["crear","poner uno","poner dos"] },
      { text: "Usa la última onCambiar", run: "let f;\nconst dijo = [];\nconst crear = () => ({ poner() {}, leer: () => \"x\", alCambiar: g => { f = g; }, destruir() {} });\nawait render(<Editor crear={crear} valor=\"x\" onCambiar={t => dijo.push(\"vieja \" + t)} />);\nawait render(<Editor crear={crear} valor=\"x\" onCambiar={t => dijo.push(\"nueva \" + t)} />);\nf(\"hola\");\nreturn dijo;", expected: ["nueva hola"] },
      { text: "Se destruye al desaparecer", run: "let fin = 0;\nconst crear = () => ({ poner() {}, leer: () => \"\", alCambiar() {}, destruir: () => fin++ });\nawait render(<Editor crear={crear} valor=\"\" onCambiar={() => {}} />);\nawait unmount();\nreturn fin;", expected: 1 }
    ]
  });
}
