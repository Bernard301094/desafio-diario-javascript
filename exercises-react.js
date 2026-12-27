"use strict";
/* Ejercicios de React. Usan los mismos campos que exercises.js, con estos cambios:
   - lang: "jsx", o "tsx" si además se comprueban los tipos (con typeTests)
   - fn: nombre del componente o del hook
   - tests: { text, run, expected }. run es código con JSX que puede usar render,
     click, type, submit, wait, text, texts, has, value, content, warned, unmount,
     activeTimers y mockFetch (están en vista.js); text es lo que ve la persona.
   - preview: JSX que se muestra en la vista previa
   - previewSetup (opcional): código previo, para simular fetch con mockFetch */

EXERCISES.push(
  {
    id: "rx-saludo", title: "Tu primer componente", topic: "JSX", difficulty: "Fácil", lang: "jsx",
    fn: "Saludo",
    description: "Escribí el componente Saludo. Tiene que mostrar un título h1 con \"Hola, React\" y debajo un párrafo p con \"Mi primer componente\".",
    example: "<Saludo />\n// Hola, React\n// Mi primer componente",
    starter: "export default function Saludo() {\n  // Devolvé el JSX acá\n}\n",
    hints: [
      "Un componente es una función que devuelve JSX: return ( ... );",
      "Hay que devolver un solo elemento que contenga a los demás.",
      "Si no querés un div de más, usá un fragmento: <> ... </>."
    ],
    explanation: "El JSX se convierte en llamadas de JavaScript, y una función devuelve un solo valor: por eso hace falta un único elemento que envuelva todo. El nombre va con mayúscula para distinguirlo de las etiquetas HTML.",
    solution: "export default function Saludo() {\n  return (\n    <>\n      <h1>Hola, React</h1>\n      <p>Mi primer componente</p>\n    </>\n  );\n}",
    preview: "<Saludo />",
    tests: [
      { text: "Muestra el título en un h1", run: "await render(<Saludo />);\nreturn text(\"h1\");", expected: "Hola, React" },
      { text: "Muestra el párrafo en un p", run: "await render(<Saludo />);\nreturn text(\"p\");", expected: "Mi primer componente" }
    ]
  },
  {
    id: "rx-perfil-fijo", title: "Datos dentro del JSX", topic: "JSX", difficulty: "Fácil", lang: "jsx",
    fn: "Tarjeta",
    description: "Mostrá los datos de usuario: su nombre en un h2 y \"Vive en Lima\" en un p, con la ciudad sacada del objeto. Envolvé todo en un div con la clase CSS tarjeta.",
    example: "<Tarjeta />\n// Ana\n// Vive en Lima",
    starter: "const usuario = { nombre: \"Ana\", ciudad: \"Lima\" };\n\nexport default function Tarjeta() {\n  // Tu código acá\n}\n",
    hints: [
      "Entre llaves podés poner cualquier expresión de JavaScript: {usuario.nombre}.",
      "El texto y las llaves se combinan: <p>Vive en {usuario.ciudad}</p>.",
      "En JSX la clase se escribe className, porque class es una palabra reservada."
    ],
    rules: [
      { type: "require", pattern: "usuario\\s*\\.\\s*nombre|\\{[^}]*nombre[^}]*\\}\\s*=\\s*usuario", message: "Sacá el nombre del objeto usuario." },
      { type: "require", pattern: "usuario\\s*\\.\\s*ciudad|\\{[^}]*ciudad[^}]*\\}\\s*=\\s*usuario", message: "Sacá la ciudad del objeto usuario." }
    ],
    explanation: "Las llaves abren una ventana a JavaScript dentro del JSX. Aceptan expresiones, como una variable o una cuenta, pero no instrucciones como if o for.",
    solution: "const usuario = { nombre: \"Ana\", ciudad: \"Lima\" };\n\nexport default function Tarjeta() {\n  return (\n    <div className=\"tarjeta\">\n      <h2>{usuario.nombre}</h2>\n      <p>Vive en {usuario.ciudad}</p>\n    </div>\n  );\n}",
    preview: "<Tarjeta />",
    tests: [
      { text: "Muestra el nombre en un h2", run: "await render(<Tarjeta />);\nreturn text(\"h2\");", expected: "Ana" },
      { text: "Muestra la ciudad en un p", run: "await render(<Tarjeta />);\nreturn text(\"p\");", expected: "Vive en Lima" },
      { text: "Todo está dentro de un div con la clase tarjeta", run: "await render(<Tarjeta />);\nreturn has(\"div.tarjeta h2\") && has(\"div.tarjeta p\");", expected: true }
    ]
  },
  {
    id: "rx-bienvenida", title: "Recibir props", topic: "Props", difficulty: "Fácil", lang: "jsx",
    fn: "Bienvenida",
    description: "Escribí Bienvenida, que recibe la prop nombre y muestra un p con \"Hola, Ana\". Si no recibe nombre, usa \"invitado\".",
    example: "<Bienvenida nombre=\"Ana\" /> // Hola, Ana\n<Bienvenida />              // Hola, invitado",
    starter: "export default function Bienvenida() {\n  // Tu código acá\n}\n",
    hints: [
      "Las props llegan como un objeto en el primer parámetro de la función.",
      "Lo habitual es desarmarlo ahí mismo: function Bienvenida({ nombre }) { ... }.",
      "El destructuring acepta un valor por defecto: { nombre = \"invitado\" }."
    ],
    explanation: "Las props son los parámetros de un componente: con el mismo código mostrás datos distintos. Son de solo lectura; un componente no debe modificarlas.",
    solution: "export default function Bienvenida({ nombre = \"invitado\" }) {\n  return <p>Hola, {nombre}</p>;\n}",
    preview: "<><Bienvenida nombre=\"Ana\" /><Bienvenida /></>",
    tests: [
      { text: "Saluda a Ana", run: "await render(<Bienvenida nombre=\"Ana\" />);\nreturn text(\"p\");", expected: "Hola, Ana" },
      { text: "Saluda a otra persona", run: "await render(<Bienvenida nombre=\"Leo\" />);\nreturn text(\"p\");", expected: "Hola, Leo" },
      { text: "Sin nombre, saluda a invitado", run: "await render(<Bienvenida />);\nreturn text(\"p\");", expected: "Hola, invitado" }
    ]
  },
  {
    id: "rx-panel", title: "Un componente que envuelve", topic: "Composición", difficulty: "Media", lang: "jsx",
    fn: "Panel",
    description: "Escribí Panel, que recibe titulo y contenido entre sus etiquetas. Muestra una section con el título en un h2 y, debajo, el contenido.",
    example: "<Panel titulo=\"Oferta\">\n  <p>Solo por hoy</p>\n</Panel>",
    starter: "export default function Panel() {\n  // Tu código acá\n}\n",
    hints: [
      "Lo que se escribe entre <Panel> y </Panel> también llega como prop.",
      "Esa prop se llama children.",
      "Mostrala entre llaves, igual que cualquier otro valor: {children}."
    ],
    explanation: "Con children, Panel no necesita saber qué lleva adentro. Así se arman ventanas, tarjetas y diseños de página reutilizables.",
    solution: "export default function Panel({ titulo, children }) {\n  return (\n    <section>\n      <h2>{titulo}</h2>\n      {children}\n    </section>\n  );\n}",
    preview: "<><Panel titulo=\"Oferta\"><p>Solo por hoy</p></Panel><Panel titulo=\"Contacto\"><button>Escribir</button></Panel></>",
    tests: [
      { text: "Muestra el título en un h2, dentro de una section", run: "await render(<Panel titulo=\"Oferta\"><p>Solo por hoy</p></Panel>);\nreturn text(\"section h2\");", expected: "Oferta" },
      { text: "Muestra el contenido dentro de la section", run: "await render(<Panel titulo=\"Oferta\"><p>Solo por hoy</p></Panel>);\nreturn text(\"section p\");", expected: "Solo por hoy" },
      { text: "Acepta varios elementos", run: "await render(<Panel titulo=\"X\"><button>A</button><button>B</button></Panel>);\nreturn texts(\"section button\");", expected: ["A", "B"] }
    ]
  },
  {
    id: "rx-stock", title: "Mostrar según el caso", topic: "Condicionales", difficulty: "Media", lang: "jsx",
    fn: "Stock",
    description: "Escribí Stock, que recibe cantidad y muestra un p: \"Agotado\" si es 0, \"Quedan 3\" si hay de 1 a 5, y \"Disponible\" si hay más. Con 5 o menos, agregá un span con \"¡Última oportunidad!\", salvo que esté agotado.",
    example: "<Stock cantidad={3} />\n// Quedan 3\n// ¡Última oportunidad!",
    starter: "export default function Stock({ cantidad }) {\n  // Tu código acá\n}\n",
    hints: [
      "Podés calcular el texto antes del return, con if o con el operador ? :.",
      "Para mostrar algo solo a veces, usá && dentro del JSX: {condicion && <span>...</span>}.",
      "Cuidado con {cantidad && ...}: si cantidad es 0, React muestra el 0. Usá una comparación, como cantidad > 0."
    ],
    explanation: "React no dibuja false, null ni undefined, pero sí el número 0. Por eso, a la izquierda de && conviene poner siempre una comparación.",
    solution: "export default function Stock({ cantidad }) {\n  let mensaje = \"Disponible\";\n  if (cantidad === 0) mensaje = \"Agotado\";\n  else if (cantidad <= 5) mensaje = `Quedan ${cantidad}`;\n\n  return (\n    <div>\n      <p>{mensaje}</p>\n      {cantidad > 0 && cantidad <= 5 && <span>¡Última oportunidad!</span>}\n    </div>\n  );\n}",
    preview: "<><Stock cantidad={0} /><Stock cantidad={3} /><Stock cantidad={20} /></>",
    tests: [
      { text: "Con 0, solo muestra Agotado", run: "await render(<Stock cantidad={0} />);\nreturn content();", expected: "Agotado" },
      { text: "Con 3, avisa cuántos quedan", run: "await render(<Stock cantidad={3} />);\nreturn text(\"p\");", expected: "Quedan 3" },
      { text: "Con 5, agrega el aviso de última oportunidad", run: "await render(<Stock cantidad={5} />);\nreturn text(\"span\");", expected: "¡Última oportunidad!" },
      { text: "Con 6, solo muestra Disponible", run: "await render(<Stock cantidad={6} />);\nreturn content();", expected: "Disponible" }
    ]
  },
  {
    id: "rx-contador", title: "Un contador", topic: "Estado", difficulty: "Fácil", lang: "jsx",
    fn: "Contador",
    description: "Escribí Contador: un p con \"Clics: 0\" y un botón \"Sumar\" que aumenta el número en 1.",
    example: "<Contador />\n// Clics: 0  [Sumar]",
    starter: "import { useState } from \"react\";\n\nexport default function Contador() {\n  // Tu código acá\n}\n",
    hints: [
      "Una variable común no sirve: React no se entera de que cambió. Necesitás useState.",
      "const [clics, setClics] = useState(0); te da el valor y la función para cambiarlo.",
      "En el botón: onClick={() => setClics(clics + 1)}. Pasá una función, no el resultado de llamarla."
    ],
    explanation: "Al llamar a setClics, React vuelve a ejecutar el componente con el valor nuevo y actualiza solo lo que cambió. Si escribieras onClick={setClics(clics + 1)}, se ejecutaría al dibujar y daría un bucle.",
    solution: "import { useState } from \"react\";\n\nexport default function Contador() {\n  const [clics, setClics] = useState(0);\n\n  return (\n    <div>\n      <p>Clics: {clics}</p>\n      <button onClick={() => setClics(clics + 1)}>Sumar</button>\n    </div>\n  );\n}",
    preview: "<Contador />",
    tests: [
      { text: "Empieza en 0", run: "await render(<Contador />);\nreturn text(\"p\");", expected: "Clics: 0" },
      { text: "Al tocar Sumar una vez, muestra 1", run: "await render(<Contador />);\nawait click(\"Sumar\");\nreturn text(\"p\");", expected: "Clics: 1" },
      { text: "Al tocar Sumar tres veces, muestra 3", run: "await render(<Contador />);\nawait click(\"Sumar\");\nawait click(\"Sumar\");\nawait click(\"Sumar\");\nreturn text(\"p\");", expected: "Clics: 3" }
    ]
  },
  {
    id: "rx-detalle", title: "Mostrar y ocultar", topic: "Estado", difficulty: "Media", lang: "jsx",
    fn: "Detalle",
    description: "Escribí Detalle, con un botón \"Ver más\". Al tocarlo aparece un p con \"Envío gratis en 24 horas\" y el botón pasa a decir \"Ver menos\". Al tocarlo otra vez, todo vuelve a como estaba.",
    example: "<Detalle />\n// [Ver más]",
    starter: "import { useState } from \"react\";\n\nexport default function Detalle() {\n  // Tu código acá\n}\n",
    hints: [
      "Alcanza con un solo estado booleano, por ejemplo abierto.",
      "Para invertirlo: setAbierto(!abierto).",
      "El texto del botón y el párrafo dependen de ese estado: abierto ? \"Ver menos\" : \"Ver más\"."
    ],
    explanation: "El texto del botón no necesita su propio estado: se calcula a partir de abierto. Guardar lo mínimo evita que dos estados se contradigan.",
    solution: "import { useState } from \"react\";\n\nexport default function Detalle() {\n  const [abierto, setAbierto] = useState(false);\n\n  return (\n    <div>\n      <button onClick={() => setAbierto(!abierto)}>\n        {abierto ? \"Ver menos\" : \"Ver más\"}\n      </button>\n      {abierto && <p>Envío gratis en 24 horas</p>}\n    </div>\n  );\n}",
    preview: "<Detalle />",
    tests: [
      { text: "Al principio, el párrafo no está", run: "await render(<Detalle />);\nreturn has(\"p\");", expected: false },
      { text: "Al tocar Ver más, aparece el párrafo", run: "await render(<Detalle />);\nawait click(\"Ver más\");\nreturn text(\"p\");", expected: "Envío gratis en 24 horas" },
      { text: "El botón cambia a Ver menos", run: "await render(<Detalle />);\nawait click(\"Ver más\");\nreturn text(\"button\");", expected: "Ver menos" },
      { text: "Al tocar Ver menos, vuelve al principio", run: "await render(<Detalle />);\nawait click(\"Ver más\");\nawait click(\"Ver menos\");\nreturn [has(\"p\"), text(\"button\")];", expected: [false, "Ver más"] }
    ]
  },
  {
    id: "rx-compras", title: "Dibujar una lista", topic: "Listas", difficulty: "Fácil", lang: "jsx",
    fn: "Compras",
    description: "Escribí Compras, que recibe items, un array de { id, nombre }. Mostralos en una lista ul con un li por cada uno. Si no hay ninguno, mostrá solo un p con \"La lista está vacía\".",
    example: "<Compras items={[{ id: 1, nombre: \"Pan\" }]} />\n// • Pan",
    starter: "export default function Compras({ items }) {\n  // Tu código acá\n}\n",
    hints: [
      "Un array de elementos JSX se puede dibujar directamente: usá map().",
      "Cada li necesita una prop key única y estable: el id.",
      "Resolvé primero el caso vacío, con un return antes del principal."
    ],
    explanation: "La key le dice a React qué elemento es cuál cuando la lista cambia. Usar el índice puede mezclar datos si se borran o se reordenan elementos.",
    solution: "export default function Compras({ items }) {\n  if (items.length === 0) return <p>La lista está vacía</p>;\n\n  return (\n    <ul>\n      {items.map(item => (\n        <li key={item.id}>{item.nombre}</li>\n      ))}\n    </ul>\n  );\n}",
    preview: "<><Compras items={[{ id: 1, nombre: \"Pan\" }, { id: 2, nombre: \"Queso\" }]} /><Compras items={[]} /></>",
    tests: [
      { text: "Muestra un li por elemento, en orden", run: "await render(<Compras items={[{ id: 7, nombre: \"Pan\" }, { id: 3, nombre: \"Queso\" }]} />);\nreturn texts(\"ul li\");", expected: ["Pan", "Queso"] },
      { text: "Cada li tiene su key", run: "await render(<Compras items={[{ id: 7, nombre: \"Pan\" }, { id: 3, nombre: \"Queso\" }]} />);\nreturn !warned(\"key\");", expected: true },
      { text: "Sin elementos, muestra el mensaje", run: "await render(<Compras items={[]} />);\nreturn content();", expected: "La lista está vacía" },
      { text: "Sin elementos, no dibuja la lista", run: "await render(<Compras items={[]} />);\nreturn has(\"ul\");", expected: false }
    ]
  },
  {
    id: "rx-notas", title: "Agregar sin mutar", topic: "Listas y estado", difficulty: "Media", lang: "jsx",
    fn: "Notas",
    description: "Escribí Notas: una lista ul vacía y dos botones. \"Agregar\" suma un li con \"Nota 1\", después \"Nota 2\", y así. \"Quitar\" borra la última; si no hay ninguna, no hace nada.",
    example: "<Notas />\n// [Agregar] [Quitar]",
    starter: "import { useState } from \"react\";\n\nexport default function Notas() {\n  const [notas, setNotas] = useState([]);\n\n  // Tu código acá\n}\n",
    hints: [
      "push modifica el mismo array: React compara y cree que nada cambió. Hay que crear uno nuevo.",
      "Para agregar: setNotas([...notas, nueva]).",
      "Para quitar la última: setNotas(notas.slice(0, -1)). slice no modifica el original."
    ],
    explanation: "React decide si vuelve a dibujar comparando referencias. Con un array nuevo la diferencia se ve al instante; con push, el array sigue siendo el mismo y la pantalla no cambia.",
    solution: "import { useState } from \"react\";\n\nexport default function Notas() {\n  const [notas, setNotas] = useState([]);\n\n  return (\n    <div>\n      <button onClick={() => setNotas([...notas, `Nota ${notas.length + 1}`])}>Agregar</button>\n      <button onClick={() => setNotas(notas.slice(0, -1))}>Quitar</button>\n      <ul>\n        {notas.map(nota => (\n          <li key={nota}>{nota}</li>\n        ))}\n      </ul>\n    </div>\n  );\n}",
    preview: "<Notas />",
    tests: [
      { text: "Empieza sin notas", run: "await render(<Notas />);\nreturn texts(\"li\");", expected: [] },
      { text: "Agregar suma notas numeradas", run: "await render(<Notas />);\nawait click(\"Agregar\");\nawait click(\"Agregar\");\nreturn texts(\"li\");", expected: ["Nota 1", "Nota 2"] },
      { text: "Quitar borra la última", run: "await render(<Notas />);\nawait click(\"Agregar\");\nawait click(\"Agregar\");\nawait click(\"Quitar\");\nreturn texts(\"li\");", expected: ["Nota 1"] },
      { text: "Quitar sin notas no falla", run: "await render(<Notas />);\nawait click(\"Quitar\");\nreturn texts(\"li\");", expected: [] }
    ]
  },
  {
    id: "rx-buscador", title: "Filtrar mientras escribís", topic: "Formularios", difficulty: "Media", lang: "jsx",
    fn: "Buscador",
    description: "Escribí Buscador, que recibe nombres, un array de textos sin repetir. Tiene un input con placeholder \"Buscar\" y un li por cada nombre que contiene lo escrito, sin distinguir mayúsculas.",
    example: "<Buscador nombres={[\"Ana\", \"Leo\", \"Mariana\"]} />\n// al escribir \"ana\": Ana, Mariana",
    starter: "import { useState } from \"react\";\n\nexport default function Buscador({ nombres }) {\n  // Tu código acá\n}\n",
    hints: [
      "Guardá en el estado lo que se escribe, no la lista filtrada.",
      "Un campo controlado tiene value y onChange: onChange={e => setTexto(e.target.value)}.",
      "Calculá la lista en cada dibujo: nombres.filter(n => n.toLowerCase().includes(texto.toLowerCase()))."
    ],
    explanation: "La lista filtrada se puede calcular a partir de nombres y texto, así que no hace falta guardarla. Si estuviera en otro estado, habría que mantener los dos sincronizados.",
    solution: "import { useState } from \"react\";\n\nexport default function Buscador({ nombres }) {\n  const [texto, setTexto] = useState(\"\");\n  const visibles = nombres.filter(n => n.toLowerCase().includes(texto.toLowerCase()));\n\n  return (\n    <div>\n      <input placeholder=\"Buscar\" value={texto} onChange={e => setTexto(e.target.value)} />\n      <ul>\n        {visibles.map(nombre => (\n          <li key={nombre}>{nombre}</li>\n        ))}\n      </ul>\n    </div>\n  );\n}",
    preview: "<Buscador nombres={[\"Ana\", \"Leo\", \"Mariana\", \"Bia\"]} />",
    tests: [
      { text: "Al principio muestra todos", run: "await render(<Buscador nombres={[\"Ana\", \"Leo\", \"Mariana\"]} />);\nreturn texts(\"li\");", expected: ["Ana", "Leo", "Mariana"] },
      { text: "Al escribir \"ana\", filtra sin distinguir mayúsculas", run: "await render(<Buscador nombres={[\"Ana\", \"Leo\", \"Mariana\"]} />);\nawait type(\"Buscar\", \"ana\");\nreturn texts(\"li\");", expected: ["Ana", "Mariana"] },
      { text: "Al escribir \"LEO\", también lo encuentra", run: "await render(<Buscador nombres={[\"Ana\", \"Leo\", \"Mariana\"]} />);\nawait type(\"Buscar\", \"LEO\");\nreturn texts(\"li\");", expected: ["Leo"] },
      { text: "Al borrar el texto, vuelven todos", run: "await render(<Buscador nombres={[\"Ana\", \"Leo\"]} />);\nawait type(\"Buscar\", \"x\");\nawait type(\"Buscar\", \"\");\nreturn texts(\"li\");", expected: ["Ana", "Leo"] }
    ]
  },
  {
    id: "rx-tareas", title: "Un formulario completo", topic: "Formularios", difficulty: "Media", lang: "jsx",
    fn: "Tareas",
    description: "Escribí Tareas: un form con un input de placeholder \"Tarea nueva\" y un botón \"Agregar\". Al enviarlo se suma un li con el texto y el campo queda vacío. Si el texto está vacío o son solo espacios, no agregues nada.",
    example: "<Tareas />\n// [Tarea nueva      ] [Agregar]",
    starter: "import { useState } from \"react\";\n\nexport default function Tareas() {\n  // Tu código acá\n}\n",
    hints: [
      "Usá dos estados: el texto del campo y la lista de tareas.",
      "Escuchá onSubmit en el form, no onClick en el botón: así también funciona la tecla Enter.",
      "Un form recarga la página al enviarse. Evitalo con e.preventDefault() al principio."
    ],
    explanation: "onSubmit cubre el botón y la tecla Enter a la vez. Como el campo es controlado, vaciarlo es solo cambiar el estado a un texto vacío.",
    solution: "import { useState } from \"react\";\n\nexport default function Tareas() {\n  const [texto, setTexto] = useState(\"\");\n  const [tareas, setTareas] = useState([]);\n\n  function agregar(e) {\n    e.preventDefault();\n    const limpio = texto.trim();\n    if (limpio === \"\") return;\n    setTareas([...tareas, { id: tareas.length + 1, texto: limpio }]);\n    setTexto(\"\");\n  }\n\n  return (\n    <form onSubmit={agregar}>\n      <input placeholder=\"Tarea nueva\" value={texto} onChange={e => setTexto(e.target.value)} />\n      <button>Agregar</button>\n      <ul>\n        {tareas.map(tarea => (\n          <li key={tarea.id}>{tarea.texto}</li>\n        ))}\n      </ul>\n    </form>\n  );\n}",
    preview: "<Tareas />",
    tests: [
      { text: "Agrega una tarea con el botón", run: "await render(<Tareas />);\nawait type(\"Tarea nueva\", \"Estudiar\");\nawait click(\"Agregar\");\nreturn texts(\"li\");", expected: ["Estudiar"] },
      { text: "También funciona con la tecla Enter", run: "await render(<Tareas />);\nawait type(\"Tarea nueva\", \"Leer\");\nawait submit();\nreturn texts(\"li\");", expected: ["Leer"] },
      { text: "Vacía el campo después de agregar", run: "await render(<Tareas />);\nawait type(\"Tarea nueva\", \"Estudiar\");\nawait click(\"Agregar\");\nreturn value(\"Tarea nueva\");", expected: "" },
      { text: "Conserva las anteriores, en orden", run: "await render(<Tareas />);\nfor (const t of [\"A\", \"B\"]) {\n  await type(\"Tarea nueva\", t);\n  await click(\"Agregar\");\n}\nreturn texts(\"li\");", expected: ["A", "B"] },
      { text: "Ignora un texto de solo espacios", run: "await render(<Tareas />);\nawait type(\"Tarea nueva\", \"   \");\nawait click(\"Agregar\");\nreturn texts(\"li\");", expected: [] }
    ]
  },
  {
    id: "rx-titulo", title: "Sincronizar el título", topic: "Efectos", difficulty: "Media", lang: "jsx",
    fn: "Mensajes",
    description: "Escribí Mensajes, con un botón \"Recibir\" que suma mensajes. Usá useEffect para que el título de la pestaña (document.title) diga siempre \"Mensajes: 0\", \"Mensajes: 1\"…",
    example: "<Mensajes />\n// document.title: \"Mensajes: 0\"",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Mensajes() {\n  // Tu código acá\n}\n",
    hints: [
      "El título está fuera de React: cambiarlo es un efecto.",
      "useEffect(() => { ... }) ejecuta el código después de dibujar.",
      "El segundo argumento dice cuándo repetirlo: [cantidad] significa \"cuando cambie cantidad\"."
    ],
    rules: [{ type: "require", pattern: "\\buseEffect\\s*\\(", message: "Usá useEffect para cambiar el título." }],
    explanation: "Un efecto sincroniza React con algo externo: el título, un temporizador o la red. La lista de dependencias evita repetirlo cuando nada importante cambió.",
    solution: "import { useEffect, useState } from \"react\";\n\nexport default function Mensajes() {\n  const [cantidad, setCantidad] = useState(0);\n\n  useEffect(() => {\n    document.title = `Mensajes: ${cantidad}`;\n  }, [cantidad]);\n\n  return <button onClick={() => setCantidad(cantidad + 1)}>Recibir</button>;\n}",
    preview: "<Mensajes />",
    tests: [
      { text: "El título empieza en 0", run: "await render(<Mensajes />);\nreturn document.title;", expected: "Mensajes: 0" },
      { text: "Al recibir dos mensajes, el título cambia", run: "await render(<Mensajes />);\nawait click(\"Recibir\");\nawait click(\"Recibir\");\nreturn document.title;", expected: "Mensajes: 2" }
    ]
  },
  {
    id: "rx-cronometro", title: "Un temporizador que se limpia", topic: "Efectos (limpieza)", difficulty: "Difícil", lang: "jsx",
    fn: "Cronometro",
    description: "Escribí Cronometro, que muestra un p con \"Van 0\" y suma 1 cada cierto tiempo con setInterval. La prop cada son los milisegundos (1000 por defecto). Tiene que haber un solo temporizador, y hay que frenarlo cuando el componente desaparece.",
    example: "<Cronometro />\n// Van 0… Van 1… Van 2…",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Cronometro({ cada = 1000 }) {\n  // Tu código acá\n}\n",
    hints: [
      "Creá el setInterval dentro de un useEffect.",
      "La función que devuelve el efecto es su limpieza: ahí va clearInterval(id).",
      "Usá setVan(v => v + 1): recibe el valor actual, así el efecto no depende de van y no se reinicia en cada paso."
    ],
    explanation: "Sin limpieza, el temporizador sigue vivo aunque el componente ya no esté. La forma v => v + 1 evita trabajar con un valor viejo capturado por el efecto.",
    solution: "import { useEffect, useState } from \"react\";\n\nexport default function Cronometro({ cada = 1000 }) {\n  const [van, setVan] = useState(0);\n\n  useEffect(() => {\n    const id = setInterval(() => setVan(v => v + 1), cada);\n    return () => clearInterval(id);\n  }, [cada]);\n\n  return <p>Van {van}</p>;\n}",
    preview: "<Cronometro />",
    tests: [
      { text: "Empieza en 0", run: "await render(<Cronometro cada={5000} />);\nreturn text(\"p\");", expected: "Van 0" },
      { text: "Avanza solo", run: "await render(<Cronometro cada={20} />);\nawait wait(250);\nreturn Number(text(\"p\").replace(\"Van \", \"\")) >= 3;", expected: true },
      { text: "Usa un solo temporizador", run: "await render(<Cronometro cada={20} />);\nawait wait(150);\nreturn activeTimers();", expected: 1 },
      { text: "Al desaparecer, frena el temporizador", run: "await render(<Cronometro cada={20} />);\nawait wait(50);\nawait unmount();\nreturn activeTimers();", expected: 0 }
    ]
  },
  {
    id: "rx-usuarios", title: "Cargar datos", topic: "fetch", difficulty: "Difícil", lang: "jsx",
    fn: "Usuarios",
    description: "Escribí Usuarios, que al aparecer pide \"/api/usuarios\" con fetch. Mientras espera muestra un p con \"Cargando…\". Después, un li con el nombre de cada usuario ({ id, nombre }). Si falla la conexión o la respuesta no es ok, muestra un p con role=\"alert\" y \"No se pudo cargar\".",
    example: "<Usuarios />\n// Cargando…\n// • Ana  • Leo",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Usuarios() {\n  // Tu código acá\n}\n",
    hints: [
      "Pensá en tres situaciones: cargando, con datos y con error. Un estado para los datos (null al principio) y otro para el error alcanzan.",
      "El efecto no puede ser async: creá una función async adentro y llamala. Usá [] para pedir una sola vez.",
      "fetch no falla con un 404 o un 500. Comprobalo: if (!respuesta.ok) throw new Error(...), y atrapá todo con try/catch."
    ],
    explanation: "Cargando, error y datos son los tres estados de casi cualquier pantalla que usa la red. En proyectos grandes, librerías como TanStack Query resuelven esto y además guardan los resultados.",
    solution: "import { useEffect, useState } from \"react\";\n\nexport default function Usuarios() {\n  const [usuarios, setUsuarios] = useState(null);\n  const [error, setError] = useState(false);\n\n  useEffect(() => {\n    async function cargar() {\n      try {\n        const respuesta = await fetch(\"/api/usuarios\");\n        if (!respuesta.ok) throw new Error(\"HTTP \" + respuesta.status);\n        setUsuarios(await respuesta.json());\n      } catch {\n        setError(true);\n      }\n    }\n    cargar();\n  }, []);\n\n  if (error) return <p role=\"alert\">No se pudo cargar</p>;\n  if (!usuarios) return <p>Cargando…</p>;\n  return (\n    <ul>\n      {usuarios.map(u => (\n        <li key={u.id}>{u.nombre}</li>\n      ))}\n    </ul>\n  );\n}",
    previewSetup: "mockFetch(() => ({ body: [{ id: 1, nombre: \"Ana\" }, { id: 2, nombre: \"Leo\" }], delay: 1200 }));",
    preview: "<Usuarios />",
    tests: [
      { text: "Mientras espera, muestra Cargando…", run: "mockFetch(() => ({ body: [], delay: 300 }));\nawait render(<Usuarios />);\nreturn content();", expected: "Cargando…" },
      { text: "Muestra los usuarios que llegan", run: "mockFetch(url => url === \"/api/usuarios\" ? { body: [{ id: 1, nombre: \"Ana\" }, { id: 2, nombre: \"Leo\" }] } : { status: 404 });\nawait render(<Usuarios />);\nawait wait(60);\nreturn texts(\"li\");", expected: ["Ana", "Leo"] },
      { text: "Si el servidor responde 500, avisa", run: "mockFetch(() => ({ status: 500, body: { error: \"x\" } }));\nawait render(<Usuarios />);\nawait wait(60);\nreturn text(\"[role=alert]\");", expected: "No se pudo cargar" },
      { text: "Si falla la conexión, avisa", run: "mockFetch(() => ({ status: 0 }));\nawait render(<Usuarios />);\nawait wait(60);\nreturn text(\"[role=alert]\");", expected: "No se pudo cargar" },
      { text: "Pide los datos una sola vez", run: "let pedidos = 0;\nmockFetch(() => { pedidos++; return { body: [{ id: 1, nombre: \"Ana\" }] }; });\nawait render(<Usuarios />);\nawait wait(120);\nreturn pedidos;", expected: 1 }
    ]
  },
  {
    id: "rx-perfil", title: "La respuesta que llega tarde", topic: "fetch (carreras)", difficulty: "Difícil", lang: "jsx",
    fn: "Perfil",
    description: "Escribí Perfil, que recibe id, pide \"/api/usuarios/\" + id y muestra el nombre en un h2. Hasta que llega, muestra un p con \"Cargando…\". Si el id cambia, pide de nuevo y descarta la respuesta anterior, aunque llegue después.",
    example: "<Perfil id={1} />\n// Cargando…\n// Ana",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Perfil({ id }) {\n  // Tu código acá\n}\n",
    hints: [
      "El efecto depende de id: tiene que ir en su lista de dependencias.",
      "Al empezar cada pedido, volvé al estado de carga para no mostrar a la persona anterior.",
      "Usá una variable dentro del efecto, let vigente = true, y ponela en false en la limpieza. Solo guardá la respuesta si sigue vigente."
    ],
    explanation: "Las respuestas no llegan siempre en el orden en que se pidieron. La limpieza del efecto se ejecuta antes del siguiente, así que es el lugar justo para descartar lo viejo.",
    solution: "import { useEffect, useState } from \"react\";\n\nexport default function Perfil({ id }) {\n  const [usuario, setUsuario] = useState(null);\n\n  useEffect(() => {\n    let vigente = true;\n    setUsuario(null);\n    fetch(\"/api/usuarios/\" + id)\n      .then(respuesta => respuesta.json())\n      .then(datos => {\n        if (vigente) setUsuario(datos);\n      });\n    return () => { vigente = false; };\n  }, [id]);\n\n  if (!usuario) return <p>Cargando…</p>;\n  return <h2>{usuario.nombre}</h2>;\n}",
    previewSetup: "mockFetch(() => ({ body: { id: 1, nombre: \"Ana\" }, delay: 1000 }));",
    preview: "<Perfil id={1} />",
    tests: [
      { text: "Primero muestra Cargando…", run: "mockFetch(() => ({ body: { nombre: \"Ana\" }, delay: 300 }));\nawait render(<Perfil id={1} />);\nreturn content();", expected: "Cargando…" },
      { text: "Muestra el nombre del usuario pedido", run: "mockFetch(url => ({ body: { nombre: url === \"/api/usuarios/2\" ? \"Leo\" : \"otro\" } }));\nawait render(<Perfil id={2} />);\nawait wait(60);\nreturn text(\"h2\");", expected: "Leo" },
      { text: "Si cambia el id, pide el nuevo", run: "mockFetch(url => ({ body: { nombre: url.endsWith(\"/1\") ? \"Ana\" : \"Leo\" } }));\nawait render(<Perfil id={1} />);\nawait wait(60);\nawait render(<Perfil id={2} />);\nawait wait(60);\nreturn text(\"h2\");", expected: "Leo" },
      { text: "Al cambiar el id, vuelve a Cargando…", run: "mockFetch(url => ({ body: { nombre: \"Ana\" }, delay: url.endsWith(\"/1\") ? 5 : 300 }));\nawait render(<Perfil id={1} />);\nawait wait(60);\nawait render(<Perfil id={2} />);\nreturn content();", expected: "Cargando…" },
      { text: "Descarta una respuesta vieja que llega tarde", run: "// el 1 tarda más que el 2\nmockFetch(url => url.endsWith(\"/1\") ? { body: { nombre: \"Ana\" }, delay: 150 } : { body: { nombre: \"Leo\" }, delay: 10 });\nawait render(<Perfil id={1} />);\nawait render(<Perfil id={2} />);\nawait wait(300);\nreturn text(\"h2\");", expected: "Leo" }
    ]
  },
  {
    id: "rx-use-interruptor", title: "Tu primer hook", topic: "Hooks", difficulty: "Media", lang: "jsx",
    fn: "useInterruptor",
    description: "Escribí el hook useInterruptor(inicial), que devuelve [valor, alternar]. valor es un booleano (false por defecto) y alternar() lo invierte.",
    example: "const [abierto, alternar] = useInterruptor();\n<button onClick={alternar}>{abierto ? \"Sí\" : \"No\"}</button>",
    starter: "import { useState } from \"react\";\n\nexport function useInterruptor(inicial) {\n  // Tu código acá\n}\n",
    hints: [
      "Un hook propio es una función común cuyo nombre empieza con use y que llama a otros hooks.",
      "Adentro usá useState, igual que en un componente.",
      "Devolvé un array con el valor y una función: return [valor, alternar]."
    ],
    explanation: "Un hook comparte lógica, no datos: cada componente que lo usa tiene su propio estado. El prefijo use permite que las herramientas comprueben las reglas de los hooks.",
    solution: "import { useState } from \"react\";\n\nexport function useInterruptor(inicial = false) {\n  const [valor, setValor] = useState(inicial);\n  const alternar = () => setValor(v => !v);\n  return [valor, alternar];\n}",
    preview: "React.createElement(function Prueba() {\n  const [valor, alternar] = useInterruptor();\n  return <button onClick={() => alternar()}>{valor ? \"Encendido\" : \"Apagado\"}</button>;\n})",
    tests: [
      { text: "Empieza en false", run: "function Prueba() {\n  const [valor] = useInterruptor();\n  return <p>{String(valor)}</p>;\n}\nawait render(<Prueba />);\nreturn text(\"p\");", expected: "false" },
      { text: "Acepta un valor inicial", run: "function Prueba() {\n  const [valor] = useInterruptor(true);\n  return <p>{String(valor)}</p>;\n}\nawait render(<Prueba />);\nreturn text(\"p\");", expected: "true" },
      { text: "alternar invierte el valor, ida y vuelta", run: "function Prueba() {\n  const [valor, alternar] = useInterruptor();\n  return <button onClick={() => alternar()}>{String(valor)}</button>;\n}\nawait render(<Prueba />);\nawait click(\"false\");\nconst primero = text(\"button\");\nawait click(\"true\");\nreturn [primero, text(\"button\")];", expected: ["true", "false"] },
      { text: "Cada uso tiene su propio estado", run: "function Prueba() {\n  const [a, alternarA] = useInterruptor();\n  const [b] = useInterruptor();\n  return <button onClick={() => alternarA()}>{a + \"/\" + b}</button>;\n}\nawait render(<Prueba />);\nawait click(\"false/false\");\nreturn text(\"button\");", expected: "true/false" }
    ]
  },
  {
    id: "rx-use-retardo", title: "Esperar a que termine de escribir", topic: "Hooks (debounce)", difficulty: "Difícil", lang: "jsx",
    fn: "useRetardo",
    description: "Escribí el hook useRetardo(valor, ms), que devuelve el último valor, pero solo cuando pasaron ms milisegundos sin cambios. Al principio devuelve el valor inicial.",
    example: "const busqueda = useRetardo(texto, 300);\n// busqueda cambia 300 ms después de dejar de escribir",
    starter: "import { useEffect, useState } from \"react\";\n\nexport function useRetardo(valor, ms) {\n  // Tu código acá\n}\n",
    hints: [
      "El hook guarda en un estado el valor \"demorado\", que es el que devuelve.",
      "En un efecto que depende de valor, programá la actualización con setTimeout.",
      "Si valor cambia antes de tiempo, la limpieza del efecto cancela el temporizador anterior con clearTimeout."
    ],
    explanation: "Cada cambio cancela la espera anterior y empieza otra, así que solo llega el último valor. Se usa para no pedir datos al servidor con cada letra.",
    solution: "import { useEffect, useState } from \"react\";\n\nexport function useRetardo(valor, ms) {\n  const [demorado, setDemorado] = useState(valor);\n\n  useEffect(() => {\n    const id = setTimeout(() => setDemorado(valor), ms);\n    return () => clearTimeout(id);\n  }, [valor, ms]);\n\n  return demorado;\n}",
    preview: "React.createElement(function Prueba() {\n  const [texto, setTexto] = React.useState(\"\");\n  const demorado = useRetardo(texto, 600);\n  return <div><input placeholder=\"Escribí algo\" value={texto} onChange={e => setTexto(e.target.value)} /><p>Buscando: {demorado}</p></div>;\n})",
    tests: [
      { text: "Al principio devuelve el valor inicial", run: "function Prueba({ v }) { return <p>{useRetardo(v, 80)}</p>; }\nawait render(<Prueba v=\"a\" />);\nreturn text(\"p\");", expected: "a" },
      { text: "Justo después de un cambio, sigue el valor anterior", run: "function Prueba({ v }) { return <p>{useRetardo(v, 400)}</p>; }\nawait render(<Prueba v=\"a\" />);\nawait render(<Prueba v=\"b\" />);\nreturn text(\"p\");", expected: "a" },
      { text: "Pasado el tiempo, llega el valor nuevo", run: "function Prueba({ v }) { return <p>{useRetardo(v, 40)}</p>; }\nawait render(<Prueba v=\"a\" />);\nawait render(<Prueba v=\"b\" />);\nawait wait(150);\nreturn text(\"p\");", expected: "b" },
      { text: "Con cambios seguidos, solo llega el último", run: "const vistos = [];\nfunction Prueba({ v }) {\n  const d = useRetardo(v, 120);\n  if (vistos.at(-1) !== d) vistos.push(d);\n  return <p>{d}</p>;\n}\nfor (const v of [\"a\", \"ab\", \"abc\"]) await render(<Prueba v={v} />);\nawait wait(300);\nreturn vistos;", expected: ["a", "abc"] }
    ]
  },
  {
    id: "rx-ts-aviso", title: "Props con tipos", topic: "React + TypeScript", difficulty: "Media", lang: "tsx",
    fn: "Aviso",
    description: "Definí las props de Aviso: tipo (\"info\" o \"error\"), texto (string) y onCerrar, una función opcional sin parámetros. Muestra un div con la clase aviso-info o aviso-error y el texto en un p. El botón \"Cerrar\" aparece solo si hay onCerrar.",
    example: "<Aviso tipo=\"error\" texto=\"Sin conexión\" onCerrar={() => {}} />",
    starter: "interface Props {\n  // Completá las props\n}\n\nexport default function Aviso(props: Props) {\n  // Tu código acá\n}\n",
    hints: [
      "Las dos opciones de tipo son una unión de literales: \"info\" | \"error\".",
      "El tipo de una función que no recibe ni devuelve nada es () => void. Opcional: onCerrar?: () => void;",
      "La clase se arma con una plantilla: className={`aviso-${tipo}`}. El botón, con {onCerrar && <button ...>}."
    ],
    rules: [NO_ANY],
    explanation: "Tipar las props convierte cada uso del componente en una comprobación: un tipo mal escrito o un texto que falta se marcan en el editor, antes de abrir la página.",
    solution: "interface Props {\n  tipo: \"info\" | \"error\";\n  texto: string;\n  onCerrar?: () => void;\n}\n\nexport default function Aviso({ tipo, texto, onCerrar }: Props) {\n  return (\n    <div className={`aviso-${tipo}`}>\n      <p>{texto}</p>\n      {onCerrar && <button onClick={onCerrar}>Cerrar</button>}\n    </div>\n  );\n}",
    preview: "<><Aviso tipo=\"info\" texto=\"Guardado\" /><Aviso tipo=\"error\" texto=\"Sin conexión\" onCerrar={() => console.log(\"cerrar\")} /></>",
    typeTests: [
      { text: "Acepta un aviso sin onCerrar", code: "<Aviso tipo=\"info\" texto=\"Hola\" />;" },
      { text: "Acepta un aviso con onCerrar", code: "<Aviso tipo=\"error\" texto=\"Hola\" onCerrar={() => {}} />;" },
      { text: "Rechaza otro valor de tipo", code: "<Aviso tipo=\"peligro\" texto=\"Hola\" />;", error: true },
      { text: "Rechaza un aviso sin texto", code: "<Aviso tipo=\"info\" />;", error: true },
      { text: "Rechaza un texto que es número", code: "<Aviso tipo=\"info\" texto={5} />;", error: true },
      { text: "Rechaza un onCerrar que no es función", code: "<Aviso tipo=\"info\" texto=\"Hola\" onCerrar=\"si\" />;", error: true }
    ],
    tests: [
      { text: "Usa la clase según el tipo", run: "await render(<Aviso tipo=\"error\" texto=\"Sin conexión\" />);\nreturn text(\"div.aviso-error p\");", expected: "Sin conexión" },
      { text: "Sin onCerrar no hay botón", run: "await render(<Aviso tipo=\"info\" texto=\"Hola\" />);\nreturn has(\"button\");", expected: false },
      { text: "El botón Cerrar llama a onCerrar", run: "let veces = 0;\nawait render(<Aviso tipo=\"info\" texto=\"Hola\" onCerrar={() => { veces++; }} />);\nawait click(\"Cerrar\");\nreturn veces;", expected: 1 }
    ]
  },
  {
    id: "rx-ts-lista", title: "Un componente genérico", topic: "React + TypeScript", difficulty: "Difícil", lang: "tsx",
    fn: "Lista",
    description: "Escribí Lista, que sirve para cualquier tipo de dato. Recibe items (un array), clave (una función que da la key de cada item) y dibujar (una función que da lo que se muestra). Genera un ul con un li por item. TypeScript tiene que conocer el tipo de cada item dentro de las funciones.",
    example: "<Lista\n  items={[{ id: 1, nombre: \"Ana\" }]}\n  clave={u => u.id}\n  dibujar={u => u.nombre}\n/>",
    starter: "export default function Lista(props) {\n  // Agregá los tipos y tu código\n}\n",
    hints: [
      "Un componente también puede ser genérico: function Lista<T>(props: Props<T>).",
      "La interfaz lleva el mismo parámetro: interface Props<T> { items: T[]; ... }.",
      "clave devuelve string | number, y dibujar devuelve React.ReactNode: cualquier cosa que React pueda mostrar."
    ],
    rules: [NO_ANY],
    explanation: "T se deduce de items, y con él TypeScript conoce el parámetro de clave y dibujar. Tablas, listas y selectores reutilizables se tipan así.",
    solution: "interface Props<T> {\n  items: T[];\n  clave: (item: T) => string | number;\n  dibujar: (item: T) => React.ReactNode;\n}\n\nexport default function Lista<T>({ items, clave, dibujar }: Props<T>) {\n  return (\n    <ul>\n      {items.map(item => (\n        <li key={clave(item)}>{dibujar(item)}</li>\n      ))}\n    </ul>\n  );\n}",
    preview: "<Lista items={[{ id: 1, nombre: \"Ana\" }, { id: 2, nombre: \"Leo\" }]} clave={u => u.id} dibujar={u => <strong>{u.nombre}</strong>} />",
    typeTests: [
      { text: "Conoce el tipo de cada item", code: "<Lista items={[{ id: 1, nombre: \"Ana\" }]} clave={u => u.id} dibujar={u => u.nombre.toUpperCase()} />;" },
      { text: "Sirve para una lista de textos", code: "<Lista items={[\"a\", \"b\"]} clave={t => t} dibujar={t => <b>{t}</b>} />;" },
      { text: "Rechaza una propiedad que el item no tiene", code: "<Lista items={[{ id: 1 }]} clave={u => u.id} dibujar={u => u.nombre} />;", error: true },
      { text: "Rechaza una clave que no es texto ni número", code: "<Lista items={[{ id: 1 }]} clave={u => u} dibujar={u => u.id} />;", error: true },
      { text: "Rechaza una lista sin dibujar", code: "<Lista items={[1]} clave={n => n} />;", error: true }
    ],
    tests: [
      { text: "Dibuja objetos", run: "await render(<Lista items={[{ id: 1, nombre: \"Ana\" }, { id: 2, nombre: \"Leo\" }]} clave={u => u.id} dibujar={u => u.nombre} />);\nreturn texts(\"ul li\");", expected: ["Ana", "Leo"] },
      { text: "Acepta JSX en dibujar", run: "await render(<Lista items={[\"a\"]} clave={t => t} dibujar={t => <strong>{t}</strong>} />);\nreturn text(\"li strong\");", expected: "a" },
      { text: "Cada li tiene su key", run: "await render(<Lista items={[1, 2]} clave={n => n} dibujar={n => n} />);\nreturn !warned(\"key\");", expected: true }
    ]
  }
);
