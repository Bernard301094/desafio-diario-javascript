"use strict";
/* Cursos: el índice de cada libro de LIBROS (ruta.js) con los temas de la app que
   enseñan lo mismo. Las lecciones y los ejercicios son propios; del libro salen el
   orden, los temas y la página donde seguir leyendo.
   chapters: [título, página, [temas de la ruta]] */
const CURSOS = [
  {
    id: "java", book: "java", stage: "java", title: "Java",
    note: "El libro usa el JDK 17. Las lecciones agregan lo que llegó después, como los patrones con records.",
    chapters: [
      ["Tu primer programa", 1, ["ja-empezar", "ja-control"]],
      ["Pensar en objetos", 27, ["ja-clases"]],
      ["Variables, primitivos y referencias", 49, ["ja-tipos", "ja-arrays"]],
      ["Cómo se comporta un objeto", 71, ["ja-metodos", "ja-encapsular"]],
      ["Métodos y bucles para armar un programa", 95, ["ja-metodos", "ja-control"]],
      ["La biblioteca de Java", 125, ["ja-arrays", "ja-encapsular"]],
      ["Herencia y polimorfismo", 167, ["ja-herencia"]],
      ["Interfaces y clases abstractas", 199, ["ja-interfaces"]],
      ["Constructores y memoria", 237, ["ja-clases", "ja-herencia"]],
      ["Números, formato y static", 275, ["ja-tipos", "ja-textos", "ja-clases"]],
      ["Colecciones y genéricos", 309, ["ja-colecciones", "ja-genericos"]],
      ["Lambdas y streams", 369, ["ja-lambdas", "ja-streams"]],
      ["Excepciones", 421, ["ja-excepciones"]],
      ["Ventanas, eventos y clases internas", 461, ["ja-eventos", "ja-dibujar", "ja-lambdas"]],
      ["Componentes de Swing", 509, ["ja-dibujar"]],
      ["Guardar objetos y archivos", 539, ["ja-archivos"]],
      ["Red e hilos", 587, ["ja-red", "ja-hilos"]],
      ["Hilos que comparten datos", 639, ["ja-hilos"]],
      ["Apéndice: enums, records, var y paquetes", 683, ["ja-modernos", "ja-empaquetar", "ja-encapsular"]]
    ],
    extra: []
  },
  {
    id: "sql", book: "sql", stage: "sql", title: "SQL",
    note: "El libro usa MySQL. La app usa SQLite, y las lecciones avisan cuando algo cambia en SQL Server.",
    chapters: [
      ["Tablas y tipos de datos", 1, ["sql-tablas"]],
      ["SELECT: pedir justo lo que buscas", 53, ["sql-consultas", "sql-filtros"]],
      ["DELETE y UPDATE", 119, ["sql-cambiar"]],
      ["Diseñar bien una tabla", 159, ["sql-normal", "sql-tablas", "sql-ids"]],
      ["ALTER: cambiar lo que ya existe", 197, ["sql-alter", "sql-funciones"]],
      ["Ordenar, agrupar y resumir", 235, ["sql-resumir", "sql-subconsultas"]],
      ["Una base con varias tablas", 281, ["sql-normal"]],
      ["Unir tablas", 343, ["sql-unir"]],
      ["Una consulta dentro de otra", 379, ["sql-subconsultas", "sql-comparar"]],
      ["Uniones externas, consigo misma y UNION", 417, ["sql-autounion", "sql-unir"]],
      ["Reglas, vistas y transacciones", 455, ["sql-vistas", "sql-cambiar"]],
      ["Usuarios y permisos", 493, ["sql-seguridad"]]
    ],
    extra: ["sql-ventanas", "sql-js"]
  },
  {
    id: "ts", book: "ts", stage: "ts", title: "TypeScript",
    note: "El libro es de 2022. Lo que llegó después, como satisfies, está en las lecciones.",
    chapters: [
      ["De JavaScript a TypeScript", 3, ["ts-tipos"]],
      ["El sistema de tipos", 17, ["ts-tipos"]],
      ["Uniones y literales", 29, ["ts-uniones"]],
      ["Objetos", 43, ["ts-objetos", "ts-interfaces"]],
      ["Funciones", 61, ["ts-funciones", "ts-sobrecargas"]],
      ["Arrays y tuplas", 75, ["ts-enums"]],
      ["Interfaces", 87, ["ts-interfaces", "ts-objetos"]],
      ["Clases", 103, ["ts-clases"]],
      ["unknown, keyof, typeof y as", 125, ["ts-guards", "ts-modificadores"]],
      ["Genéricos", 141, ["ts-genericos"]],
      ["Archivos de declaración", 165, ["ts-declaraciones"]],
      ["La ayuda del editor", 181, []],
      ["Configuración", 199, ["ts-config"]],
      ["Sintaxis propia de TypeScript", 235, ["ts-enums", "ts-decoradores", "ts-clases"]],
      ["Operaciones con tipos", 253, ["ts-mapeados", "ts-condicionales"]]
    ],
    extra: ["ts-utility"]
  },
  {
    id: "react", book: "react", stage: "react", title: "React",
    note: "El libro es de 2017 y escribe los componentes con clases. Las ideas siguen valiendo; las lecciones las enseñan con hooks, que es como se hace hoy.",
    chapters: [
      ["Qué es React", 1, ["re-jsx"]],
      ["El JavaScript que hace falta", 9, ["variables", "funciones", "arrays", "async", "modulos"]],
      ["Programación funcional", 31, ["funcional"]],
      ["React sin JSX", 59, ["re-piezas"]],
      ["React con JSX", 81, ["re-jsx", "re-listas"]],
      ["Props, estado y el árbol", 109, ["re-props", "re-estado", "re-ref", "re-arbol"]],
      ["Efectos, datos y patrones", 141, ["re-efectos", "re-apis", "re-librerias", "re-patrones"]],
      ["Redux", 183, ["re-tienda", "re-reducer"]],
      ["Unir Redux y React", 211, ["re-contexto", "re-tienda"]],
      ["Pruebas", 229, ["pruebas", "re-pruebas", "re-calidad"]],
      ["Navegar entre páginas", 273, ["re-router"]],
      ["React en el servidor", 297, ["re-servidor"]]
    ],
    extra: ["re-hooks", "re-cargar", "re-ts", "re-proyecto"]
  }
];
const topicById = id => TOPICS.find(t => t.id === id);
const courseTopics = course => [...new Set([...course.chapters.flatMap(c => c[2]), ...course.extra])].map(topicById);
const coursePaper = course => paperOfStage(RUTA.find(s => s.id === course.stage));
function courseProgress(topics) {
  const total = topics.reduce((n, t) => n + topicTotal(t), 0), done = topics.reduce((n, t) => n + topicDone(t), 0);
  return { total, done, part: total ? done / total : 0 };
}
// El primer tema que falta, en el orden del libro.
const courseNext = course => courseTopics(course).find(t => topicDone(t) < topicTotal(t));

function courseMeter(topics) {
  const { done, total, part } = courseProgress(topics), bar = node("i");
  bar.style.setProperty("--part", part * 100 + "%");
  return [node("div", "meter", bar), node("p", "progress-text", done + " de " + total + " completados")];
}
function courseTopicLink(topic) {
  const total = topicTotal(topic), done = topicDone(topic), ready = done === total, mark = node("span", "state", ready ? "✓" : "");
  if (ready) {
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", "Terminado");
  }
  const exercises = (topic.exercises || []).length;
  const a = node("a", "", mark, node("span", "name", topic.title, node("small", "", exercises ? "Lección y " + (exercises === 1 ? "1 ejercicio" : exercises + " ejercicios") : "Lección")), node("span", "count", ready ? "" : done + " de " + total));
  a.href = "#leccion/" + topic.id;
  return node("li", "", a);
}

// ===== La lista de cursos =====
function renderCourses() {
  $("courses").replaceChildren(
    courseBack("ruta", "Ruta"),
    node("header", "head", node("h1", "", "Cursos")),
    node("p", "muted", "Tus libros, capítulo por capítulo, con las lecciones y ejercicios que practican lo mismo."),
    ...CURSOS.map(course => {
      const { title, author } = LIBROS[course.book], card = node("a", "stage-head course-card", iconMark(STAGE_ICONS[course.stage].icon), node("h2", "", course.title), node("p", "", node("cite", "", title), ", de " + author.split(",")[0] + ". " + course.chapters.filter(c => !/^Apéndice/.test(c[0])).length + " capítulos"), ...courseMeter(courseTopics(course)));
      card.href = "#curso/" + course.id;
      card.dataset.paper = coursePaper(course);
      return card;
    }));
}
function courseBack(to, text) {
  const back = node("a", "quiet-btn");
  back.href = "#" + to;
  back.innerHTML = icon("chevron-left");
  back.append(text);
  return node("div", "note-top", back);
}

// ===== Un curso =====
function renderCourse(id) {
  const course = CURSOS.find(c => c.id === id), { title, author, pdf } = LIBROS[course.book], next = courseNext(course);
  const hero = node("div", "hero", node("p", "", node("cite", "", title), ", de " + author), ...courseMeter(courseTopics(course)));
  if (next) {
    const go = node("a", "btn btn-main", "Seguir con: " + next.title), pending = byLevel(next.exercises || []).find(e => !state.solved[e]);
    go.href = LESSONS[next.id] && (!lessonDone(next.id) || !pending) ? "#leccion/" + next.id : "#ejercicio/" + pending;
    hero.append(go);
  }
  $("courses").replaceChildren(
    courseBack("cursos", "Cursos"),
    node("header", "head", node("h1", "", course.title)),
    hero,
    node("p", "muted", course.note),
    ...course.chapters.map(([name, page, ids], i) => node("section", "chapter",
      node("h2", "", node("span", "chapter-number", /^Apéndice/.test(name) ? "A" : String(i + 1)), node("span", "", name, node("small", "", "pág. " + page + " (PDF " + (page + pdf) + ")"))),
      ids.length ? node("ul", "exercise-list", ...ids.map(t => courseTopicLink(topicById(t)))) : node("p", "muted", "Se aprende usando el editor: sugerencias, errores al escribir e ir a la definición. En la app ya lo haces en cada ejercicio."))),
    ...(course.extra.length ? [node("section", "chapter", node("h2", "", node("span", "", "Lo que el libro no tiene")), node("ul", "exercise-list", ...course.extra.map(t => courseTopicLink(topicById(t)))))] : []));
}
