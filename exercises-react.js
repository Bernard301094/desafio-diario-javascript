"use strict";
/* Ejercicios de React. Usan los mismos campos que exercises.js, con estos cambios:
   - lang: "jsx", o "tsx" si además se comprueban los tipos (con typeTests)
   - fn: nombre del componente o del hook
   - tests: { text, run, expected }. run es código con JSX que puede usar render,
     click, type, submit, wait, text, texts, has, value, content, warned, unmount,
     activeTimers, focused y mockFetch (están en vista.js); text es lo que ve la persona.
   - preview: JSX que se muestra en la vista previa
   - previewSetup (opcional): código previo, para simular fetch con mockFetch */

EXERCISES.push(
  {
    id: "rx-saludo", title: "Tu primer componente", topic: "JSX", difficulty: "Fácil", lang: "jsx",
    fn: "Saludo",
    description: "Escribe el componente Saludo. Tiene que mostrar un título h1 con \"Hola, React\" y debajo un párrafo p con \"Mi primer componente\".",
    example: "<Saludo />\n// Hola, React\n// Mi primer componente",
    starter: "export default function Saludo() {\n  // Devuelve el JSX aquí\n}\n",
    hints: [
      "Un componente es una función que devuelve JSX: return ( ... );",
      "Hay que devolver un solo elemento que contenga a los demás.",
      "Si no quieres un div de más, usa un fragmento: <> ... </>."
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
    description: "Muestra los datos de usuario: su nombre en un h2 y \"Vive en Lima\" en un p, con la ciudad sacada del objeto. Envuelve todo en un div con la clase CSS tarjeta.",
    example: "<Tarjeta />\n// Ana\n// Vive en Lima",
    starter: "const usuario = { nombre: \"Ana\", ciudad: \"Lima\" };\n\nexport default function Tarjeta() {\n  // Tu código aquí\n}\n",
    hints: [
      "Entre llaves puedes poner cualquier expresión de JavaScript: {usuario.nombre}.",
      "El texto y las llaves se combinan: <p>Vive en {usuario.ciudad}</p>.",
      "En JSX la clase se escribe className, porque class es una palabra reservada."
    ],
    rules: [
      { type: "require", pattern: "usuario\\s*\\.\\s*nombre|\\{[^}]*nombre[^}]*\\}\\s*=\\s*usuario", message: "Saca el nombre del objeto usuario." },
      { type: "require", pattern: "usuario\\s*\\.\\s*ciudad|\\{[^}]*ciudad[^}]*\\}\\s*=\\s*usuario", message: "Saca la ciudad del objeto usuario." }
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
    description: "Escribe Bienvenida, que recibe la prop nombre y muestra un p con \"Hola, Ana\". Si no recibe nombre, usa \"invitado\".",
    example: "<Bienvenida nombre=\"Ana\" /> // Hola, Ana\n<Bienvenida />              // Hola, invitado",
    starter: "export default function Bienvenida() {\n  // Tu código aquí\n}\n",
    hints: [
      "Las props llegan como un objeto en el primer parámetro de la función.",
      "Lo habitual es desarmarlo ahí mismo: function Bienvenida({ nombre }) { ... }.",
      "El destructuring acepta un valor por defecto: { nombre = \"invitado\" }."
    ],
    explanation: "Las props son los parámetros de un componente: con el mismo código muestras datos distintos. Son de solo lectura; un componente no debe modificarlas.",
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
    description: "Escribe Panel, que recibe titulo y contenido entre sus etiquetas. Muestra una section con el título en un h2 y, debajo, el contenido.",
    example: "<Panel titulo=\"Oferta\">\n  <p>Solo por hoy</p>\n</Panel>",
    starter: "export default function Panel() {\n  // Tu código aquí\n}\n",
    hints: [
      "Lo que se escribe entre <Panel> y </Panel> también llega como prop.",
      "Esa prop se llama children.",
      "Muéstrala entre llaves, igual que cualquier otro valor: {children}."
    ],
    explanation: "Con children, Panel no necesita saber qué lleva dentro. Así se arman ventanas, tarjetas y diseños de página reutilizables.",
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
    description: "Escribe Stock, que recibe cantidad y muestra un p: \"Agotado\" si es 0, \"Quedan 3\" si hay de 1 a 5, y \"Disponible\" si hay más. Con 5 o menos, agrega un span con \"¡Última oportunidad!\", salvo que esté agotado.",
    example: "<Stock cantidad={3} />\n// Quedan 3\n// ¡Última oportunidad!",
    starter: "export default function Stock({ cantidad }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Puedes calcular el texto antes del return, con if o con el operador ? :.",
      "Para mostrar algo solo a veces, usa && dentro del JSX: {condicion && <span>...</span>}.",
      "Cuidado con {cantidad && ...}: si cantidad es 0, React muestra el 0. Usa una comparación, como cantidad > 0."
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
    description: "Escribe Contador: un p con \"Clics: 0\" y un botón \"Sumar\" que aumenta el número en 1.",
    example: "<Contador />\n// Clics: 0  [Sumar]",
    starter: "import { useState } from \"react\";\n\nexport default function Contador() {\n  // Tu código aquí\n}\n",
    hints: [
      "Una variable común no sirve: React no se entera de que cambió. Necesitas useState.",
      "const [clics, setClics] = useState(0); te da el valor y la función para cambiarlo.",
      "En el botón: onClick={() => setClics(clics + 1)}. Pasa una función, no el resultado de llamarla."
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
    description: "Escribe Detalle, con un botón \"Ver más\". Al tocarlo aparece un p con \"Envío gratis en 24 horas\" y el botón pasa a decir \"Ver menos\". Al tocarlo otra vez, todo vuelve a como estaba.",
    example: "<Detalle />\n// [Ver más]",
    starter: "import { useState } from \"react\";\n\nexport default function Detalle() {\n  // Tu código aquí\n}\n",
    hints: [
      "Basta con un solo estado booleano, por ejemplo abierto.",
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
    description: "Escribe Compras, que recibe items, un array de { id, nombre }. Muéstralos en una lista ul con un li por cada uno. Si no hay ninguno, muestra solo un p con \"La lista está vacía\".",
    example: "<Compras items={[{ id: 1, nombre: \"Pan\" }]} />\n// • Pan",
    starter: "export default function Compras({ items }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un array de elementos JSX se puede dibujar directamente: usa map().",
      "Cada li necesita una prop key única y estable: el id.",
      "Resuelve primero el caso vacío, con un return antes del principal."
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
    description: "Escribe Notas: una lista ul vacía y dos botones. \"Agregar\" suma un li con \"Nota 1\", después \"Nota 2\", y así. \"Quitar\" borra la última; si no hay ninguna, no hace nada.",
    example: "<Notas />\n// [Agregar] [Quitar]",
    starter: "import { useState } from \"react\";\n\nexport default function Notas() {\n  const [notas, setNotas] = useState([]);\n\n  // Tu código aquí\n}\n",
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
    id: "rx-buscador", title: "Filtrar mientras escribes", topic: "Formularios", difficulty: "Media", lang: "jsx",
    fn: "Buscador",
    description: "Escribe Buscador, que recibe nombres, un array de textos sin repetir. Tiene un input con placeholder \"Buscar\" y un li por cada nombre que contiene lo escrito, sin distinguir mayúsculas.",
    example: "<Buscador nombres={[\"Ana\", \"Leo\", \"Mariana\"]} />\n// al escribir \"ana\": Ana, Mariana",
    starter: "import { useState } from \"react\";\n\nexport default function Buscador({ nombres }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Guarda en el estado lo que se escribe, no la lista filtrada.",
      "Un campo controlado tiene value y onChange: onChange={e => setTexto(e.target.value)}.",
      "Calcula la lista en cada dibujo: nombres.filter(n => n.toLowerCase().includes(texto.toLowerCase()))."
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
    description: "Escribe Tareas: un form con un input de placeholder \"Tarea nueva\" y un botón \"Agregar\". Al enviarlo se suma un li con el texto y el campo queda vacío. Si el texto está vacío o son solo espacios, no agregues nada.",
    example: "<Tareas />\n// [Tarea nueva      ] [Agregar]",
    starter: "import { useState } from \"react\";\n\nexport default function Tareas() {\n  // Tu código aquí\n}\n",
    hints: [
      "Usa dos estados: el texto del campo y la lista de tareas.",
      "Escucha onSubmit en el form, no onClick en el botón: así también funciona la tecla Enter.",
      "Un form recarga la página al enviarse. Evítalo con e.preventDefault() al principio."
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
    description: "Escribe Mensajes, con un botón \"Recibir\" que suma mensajes. Usa useEffect para que el título de la pestaña (document.title) diga siempre \"Mensajes: 0\", \"Mensajes: 1\"…",
    example: "<Mensajes />\n// document.title: \"Mensajes: 0\"",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Mensajes() {\n  // Tu código aquí\n}\n",
    hints: [
      "El título está fuera de React: cambiarlo es un efecto.",
      "useEffect(() => { ... }) ejecuta el código después de dibujar.",
      "El segundo argumento dice cuándo repetirlo: [cantidad] significa \"cuando cambie cantidad\"."
    ],
    rules: [{ type: "require", pattern: "\\buseEffect\\s*\\(", message: "Usa useEffect para cambiar el título." }],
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
    description: "Escribe Cronometro, que muestra un p con \"Van 0\" y suma 1 cada cierto tiempo con setInterval. La prop cada son los milisegundos (1000 por defecto). Tiene que haber un solo temporizador, y hay que frenarlo cuando el componente desaparece.",
    example: "<Cronometro />\n// Van 0… Van 1… Van 2…",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Cronometro({ cada = 1000 }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Crea el setInterval dentro de un useEffect.",
      "La función que devuelve el efecto es su limpieza: ahí va clearInterval(id).",
      "Usa setVan(v => v + 1): recibe el valor actual, así el efecto no depende de van y no se reinicia en cada paso."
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
    description: "Escribe Usuarios, que al aparecer pide \"/api/usuarios\" con fetch. Mientras espera muestra un p con \"Cargando…\". Después, un li con el nombre de cada usuario ({ id, nombre }). Si falla la conexión o la respuesta no es ok, muestra un p con role=\"alert\" y \"No se pudo cargar\".",
    example: "<Usuarios />\n// Cargando…\n// • Ana  • Leo",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Usuarios() {\n  // Tu código aquí\n}\n",
    hints: [
      "Piensa en tres situaciones: cargando, con datos y con error. Un estado para los datos (null al principio) y otro para el error son suficientes.",
      "El efecto no puede ser async: crea una función async dentro y llámala. Usa [] para pedir una sola vez.",
      "fetch no falla con un 404 o un 500. Compruébalo: if (!respuesta.ok) throw new Error(...), y atrapa todo con try/catch."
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
    description: "Escribe Perfil, que recibe id, pide \"/api/usuarios/\" + id y muestra el nombre en un h2. Hasta que llega, muestra un p con \"Cargando…\". Si el id cambia, pide de nuevo y descarta la respuesta anterior, aunque llegue después.",
    example: "<Perfil id={1} />\n// Cargando…\n// Ana",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Perfil({ id }) {\n  // Tu código aquí\n}\n",
    hints: [
      "El efecto depende de id: tiene que ir en su lista de dependencias.",
      "Al empezar cada pedido, vuelve al estado de carga para no mostrar a la persona anterior.",
      "Usa una variable dentro del efecto, let vigente = true, y ponla en false en la limpieza. Solo guarda la respuesta si sigue vigente."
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
    description: "Escribe el hook useInterruptor(inicial), que devuelve [valor, alternar]. valor es un booleano (false por defecto) y alternar() lo invierte.",
    example: "const [abierto, alternar] = useInterruptor();\n<button onClick={alternar}>{abierto ? \"Sí\" : \"No\"}</button>",
    starter: "import { useState } from \"react\";\n\nexport function useInterruptor(inicial) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un hook propio es una función común cuyo nombre empieza con use y que llama a otros hooks.",
      "Adentro usa useState, igual que en un componente.",
      "Devuelve un array con el valor y una función: return [valor, alternar]."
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
    description: "Escribe el hook useRetardo(valor, ms), que devuelve el último valor, pero solo cuando pasaron ms milisegundos sin cambios. Al principio devuelve el valor inicial.",
    example: "const busqueda = useRetardo(texto, 300);\n// busqueda cambia 300 ms después de dejar de escribir",
    starter: "import { useEffect, useState } from \"react\";\n\nexport function useRetardo(valor, ms) {\n  // Tu código aquí\n}\n",
    hints: [
      "El hook guarda en un estado el valor \"demorado\", que es el que devuelve.",
      "En un efecto que depende de valor, programa la actualización con setTimeout.",
      "Si valor cambia antes de tiempo, la limpieza del efecto cancela el temporizador anterior con clearTimeout."
    ],
    explanation: "Cada cambio cancela la espera anterior y empieza otra, así que solo llega el último valor. Se usa para no pedir datos al servidor con cada letra.",
    solution: "import { useEffect, useState } from \"react\";\n\nexport function useRetardo(valor, ms) {\n  const [demorado, setDemorado] = useState(valor);\n\n  useEffect(() => {\n    const id = setTimeout(() => setDemorado(valor), ms);\n    return () => clearTimeout(id);\n  }, [valor, ms]);\n\n  return demorado;\n}",
    preview: "React.createElement(function Prueba() {\n  const [texto, setTexto] = React.useState(\"\");\n  const demorado = useRetardo(texto, 600);\n  return <div><input placeholder=\"Escribe algo\" value={texto} onChange={e => setTexto(e.target.value)} /><p>Buscando: {demorado}</p></div>;\n})",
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
    description: "Define las props de Aviso: tipo (\"info\" o \"error\"), texto (string) y onCerrar, una función opcional sin parámetros. Muestra un div con la clase aviso-info o aviso-error y el texto en un p. El botón \"Cerrar\" aparece solo si hay onCerrar.",
    example: "<Aviso tipo=\"error\" texto=\"Sin conexión\" onCerrar={() => {}} />",
    starter: "interface Props {\n  // Completa las props\n}\n\nexport default function Aviso(props: Props) {\n  // Tu código aquí\n}\n",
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
    description: "Escribe Lista, que sirve para cualquier tipo de dato. Recibe items (un array), clave (una función que da la key de cada item) y dibujar (una función que da lo que se muestra). Genera un ul con un li por item. TypeScript tiene que conocer el tipo de cada item dentro de las funciones.",
    example: "<Lista\n  items={[{ id: 1, nombre: \"Ana\" }]}\n  clave={u => u.id}\n  dibujar={u => u.nombre}\n/>",
    starter: "export default function Lista(props) {\n  // Agrega los tipos y tu código\n}\n",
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
  },
  {
    id: "rx-foco", title: "Poner el foco en un campo", topic: "useRef", difficulty: "Media", lang: "jsx",
    fn: "Busqueda",
    description: "Escribe Busqueda, con un input de placeholder \"Buscar\" y un botón \"Escribir\". Al tocar el botón, el cursor debe quedar en el campo.",
    example: "<Busqueda />\n// [Buscar      ] [Escribir]",
    starter: "import { useRef } from \"react\";\n\nexport default function Busqueda() {\n  // Tu código aquí\n}\n",
    hints: [
      "Para dar el foco necesitas el elemento real de la página, no el JSX.",
      "Crea una referencia con const campo = useRef(null) y conéctala: <input ref={campo} />.",
      "Después de dibujar, el elemento está en campo.current: llama a campo.current.focus()."
    ],
    explanation: "Una ref guarda algo entre dibujos sin provocar otro. Úsala para hablar con el DOM: foco, desplazamiento o medidas. Para lo que se ve en pantalla, usa estado.",
    solution: "import { useRef } from \"react\";\n\nexport default function Busqueda() {\n  const campo = useRef(null);\n\n  return (\n    <div>\n      <input ref={campo} placeholder=\"Buscar\" />\n      <button onClick={() => campo.current.focus()}>Escribir</button>\n    </div>\n  );\n}",
    preview: "<Busqueda />",
    tests: [
      { text: "Al principio, el foco no está en el campo", run: "await render(<Busqueda />);\nreturn focused(\"input\");", expected: false },
      { text: "Al tocar Escribir, el foco pasa al campo", run: "await render(<Busqueda />);\nawait click(\"Escribir\");\nreturn focused(\"input\");", expected: true }
    ]
  },
  {
    id: "rx-reductor", title: "Una función que decide el estado", topic: "useReducer", difficulty: "Media", lang: "jsx",
    fn: "reductor",
    description: "Escribe solo la función reductor(estado, accion) de un carrito. estado es un array de { id, cantidad }. Acciones: { tipo: \"agregar\", id } suma 1 a ese producto, o lo añade al final con cantidad 1; { tipo: \"quitar\", id } lo elimina; { tipo: \"vaciar\" } deja la lista vacía. No modifiques el estado recibido.",
    example: "reductor([], { tipo: \"agregar\", id: 7 })\n// [{ id: 7, cantidad: 1 }]",
    starter: "export function reductor(estado, accion) {\n  // Tu código aquí\n}\n",
    hints: [
      "Usa switch (accion.tipo) y devuelve el estado nuevo en cada caso.",
      "Para sumar 1 sin modificar: estado.map(p => p.id === accion.id ? { ...p, cantidad: p.cantidad + 1 } : p).",
      "Antes de sumar, mira si ya existe con some(). Si no está, devuelve [...estado, { id: accion.id, cantidad: 1 }]."
    ],
    explanation: "Un reductor reúne en un solo lugar todas las formas de cambiar el estado. Como es una función pura, se prueba sin dibujar nada. Se conecta con useReducer(reductor, []).",
    solution: "export function reductor(estado, accion) {\n  switch (accion.tipo) {\n    case \"agregar\":\n      if (estado.some(p => p.id === accion.id)) {\n        return estado.map(p => (p.id === accion.id ? { ...p, cantidad: p.cantidad + 1 } : p));\n      }\n      return [...estado, { id: accion.id, cantidad: 1 }];\n    case \"quitar\":\n      return estado.filter(p => p.id !== accion.id);\n    case \"vaciar\":\n      return [];\n    default:\n      return estado;\n  }\n}",
    preview: "React.createElement(function Prueba() {\n  const [carrito, enviar] = React.useReducer(reductor, []);\n  return <div><button onClick={() => enviar({ tipo: \"agregar\", id: 1 })}>Agregar pan</button><button onClick={() => enviar({ tipo: \"quitar\", id: 1 })}>Quitar pan</button><p>{carrito.length ? \"Pan: \" + carrito[0].cantidad : \"Carrito vacío\"}</p></div>;\n})",
    tests: [
      { text: "Agrega un producto nuevo", run: "return reductor([], { tipo: \"agregar\", id: 7 });", expected: [{ id: 7, cantidad: 1 }] },
      { text: "Suma 1 si ya estaba, sin cambiar el orden", run: "return reductor([{ id: 7, cantidad: 1 }, { id: 8, cantidad: 2 }], { tipo: \"agregar\", id: 7 });", expected: [{ id: 7, cantidad: 2 }, { id: 8, cantidad: 2 }] },
      { text: "Quita un producto", run: "return reductor([{ id: 7, cantidad: 3 }, { id: 8, cantidad: 1 }], { tipo: \"quitar\", id: 7 });", expected: [{ id: 8, cantidad: 1 }] },
      { text: "Vacía el carrito", run: "return reductor([{ id: 7, cantidad: 3 }], { tipo: \"vaciar\" });", expected: [] },
      { text: "No modifica el estado recibido", run: "const antes = [{ id: 7, cantidad: 1 }];\nreductor(antes, { tipo: \"agregar\", id: 7 });\nreductor(antes, { tipo: \"agregar\", id: 9 });\nreturn antes;", expected: [{ id: 7, cantidad: 1 }] }
    ]
  },
  {
    id: "rx-deshacer", title: "Contador con deshacer", topic: "useReducer", difficulty: "Difícil", lang: "jsx",
    fn: "Contador",
    description: "Escribe Contador con useReducer: un p con \"Valor: 0\" y los botones \"Sumar\", \"Duplicar\" y \"Deshacer\". Deshacer vuelve al valor anterior, tantas veces como cambios hubo, y está desactivado (disabled) cuando no hay nada que deshacer.",
    example: "<Contador />\n// Valor: 0  [Sumar] [Duplicar] [Deshacer]",
    starter: "import { useReducer } from \"react\";\n\nexport default function Contador() {\n  // Tu código aquí\n}\n",
    hints: [
      "El estado necesita dos cosas: el valor actual y la lista de los anteriores: { valor: 0, anteriores: [] }.",
      "Al sumar o duplicar, guarda el valor actual al final de anteriores.",
      "Al deshacer, el valor pasa a ser anteriores.at(-1), y la lista pierde el último con slice(0, -1)."
    ],
    rules: [{ type: "require", pattern: "\\buseReducer\\s*\\(", message: "Usa useReducer para manejar el estado." }],
    explanation: "Cuando un cambio afecta a varios datos a la vez, un reductor evita que queden desincronizados. Con useState habría que actualizar dos estados y recordar siempre los dos.",
    solution: "import { useReducer } from \"react\";\n\nfunction reductor(estado, accion) {\n  const { valor, anteriores } = estado;\n  switch (accion) {\n    case \"sumar\":\n      return { valor: valor + 1, anteriores: [...anteriores, valor] };\n    case \"duplicar\":\n      return { valor: valor * 2, anteriores: [...anteriores, valor] };\n    case \"deshacer\":\n      return { valor: anteriores.at(-1), anteriores: anteriores.slice(0, -1) };\n    default:\n      return estado;\n  }\n}\n\nexport default function Contador() {\n  const [estado, enviar] = useReducer(reductor, { valor: 0, anteriores: [] });\n\n  return (\n    <div>\n      <p>Valor: {estado.valor}</p>\n      <button onClick={() => enviar(\"sumar\")}>Sumar</button>\n      <button onClick={() => enviar(\"duplicar\")}>Duplicar</button>\n      <button disabled={estado.anteriores.length === 0} onClick={() => enviar(\"deshacer\")}>\n        Deshacer\n      </button>\n    </div>\n  );\n}",
    preview: "<Contador />",
    tests: [
      { text: "Suma y duplica", run: "await render(<Contador />);\nfor (const b of [\"Sumar\", \"Sumar\", \"Duplicar\"]) await click(b);\nreturn text(\"p\");", expected: "Valor: 4" },
      { text: "Deshacer vuelve paso a paso", run: "await render(<Contador />);\nfor (const b of [\"Sumar\", \"Sumar\", \"Duplicar\", \"Deshacer\"]) await click(b);\nconst uno = text(\"p\");\nawait click(\"Deshacer\");\nreturn [uno, text(\"p\")];", expected: ["Valor: 2", "Valor: 1"] },
      { text: "Al principio, Deshacer está desactivado", run: "await render(<Contador />);\nreturn has(\"button:disabled\");", expected: true },
      { text: "Se activa con un cambio y se desactiva al deshacerlo", run: "await render(<Contador />);\nawait click(\"Sumar\");\nconst conCambio = has(\"button:disabled\");\nawait click(\"Deshacer\");\nreturn [conCambio, has(\"button:disabled\"), text(\"p\")];", expected: [false, true, "Valor: 0"] }
    ]
  },
  {
    id: "rx-tema", title: "Datos para todo el árbol", topic: "Contexto", difficulty: "Media", lang: "jsx",
    fn: "App",
    description: "Hay un botón muy dentro que necesita saber el tema. Usa el contexto Tema: App guarda \"claro\" en su estado y lo comparte; Boton lo lee y muestra \"Tema: claro\". En App, un segundo botón \"Cambiar\" alterna entre \"claro\" y \"oscuro\". No pases el tema por props.",
    example: "<App />\n// [Cambiar] [Tema: claro]",
    starter: "import { createContext, useContext, useState } from \"react\";\n\nconst Tema = createContext(\"claro\");\n\nfunction Boton() {\n  // Lee el tema y muéstralo\n}\n\n// Este componente no sabe nada del tema: no lo cambies\nfunction Barra() {\n  return <div><Boton /></div>;\n}\n\nexport default function App() {\n  // Tu código aquí\n}\n",
    hints: [
      "Boton lee el valor con const tema = useContext(Tema).",
      "App envuelve a Barra con <Tema.Provider value={tema}> ... </Tema.Provider>. En React 19 también puedes escribir <Tema value={tema}>.",
      "Guarda el tema con useState y cámbialo con setTema(tema === \"claro\" ? \"oscuro\" : \"claro\")."
    ],
    rules: [{ type: "require", pattern: "\\buseContext\\s*\\(|\\buse\\s*\\(\\s*Tema", message: "Lee el tema con useContext." }],
    explanation: "El contexto evita pasar una prop por componentes que no la usan. Conviene para datos de toda la app, como el tema, el idioma o la sesión. Para uno o dos niveles, las props son más claras.",
    solution: "import { createContext, useContext, useState } from \"react\";\n\nconst Tema = createContext(\"claro\");\n\nfunction Boton() {\n  const tema = useContext(Tema);\n  return <button>Tema: {tema}</button>;\n}\n\n// Este componente no sabe nada del tema: no lo cambies\nfunction Barra() {\n  return <div><Boton /></div>;\n}\n\nexport default function App() {\n  const [tema, setTema] = useState(\"claro\");\n\n  return (\n    <Tema.Provider value={tema}>\n      <button onClick={() => setTema(tema === \"claro\" ? \"oscuro\" : \"claro\")}>Cambiar</button>\n      <Barra />\n    </Tema.Provider>\n  );\n}",
    preview: "<App />",
    tests: [
      { text: "El botón interior muestra el tema inicial", run: "await render(<App />);\nreturn text(\":scope div button\");", expected: "Tema: claro" },
      { text: "Al tocar Cambiar, el botón interior se entera", run: "await render(<App />);\nawait click(\"Cambiar\");\nreturn text(\":scope div button\");", expected: "Tema: oscuro" },
      { text: "Al tocarlo otra vez, vuelve a claro", run: "await render(<App />);\nawait click(\"Cambiar\");\nawait click(\"Cambiar\");\nreturn text(\":scope div button\");", expected: "Tema: claro" }
    ]
  },
  {
    id: "rx-sesion", title: "Un proveedor con su hook", topic: "Contexto", difficulty: "Difícil", lang: "jsx",
    fn: "crearSesion",
    description: "Dentro de crearSesion arma y devuelve { ProveedorSesion, useSesion }. ProveedorSesion guarda el usuario (null al principio) y muestra sus children. useSesion() devuelve { usuario, entrar, salir }: entrar(nombre) lo guarda y salir() vuelve a null. Si se usa fuera del proveedor, useSesion lanza un Error con el mensaje \"Falta ProveedorSesion\".",
    example: "const { usuario, entrar, salir } = useSesion();\nentrar(\"Ana\"); // usuario pasa a ser \"Ana\"",
    starter: "import { createContext, useContext, useState } from \"react\";\n\nexport function crearSesion() {\n  const Sesion = createContext(null);\n\n  // Define aquí ProveedorSesion y useSesion\n\n  return { ProveedorSesion, useSesion };\n}\n",
    hints: [
      "ProveedorSesion recibe { children }, tiene un useState y devuelve <Sesion.Provider value={...}>{children}</Sesion.Provider>.",
      "El valor compartido es un objeto: { usuario, entrar: nombre => setUsuario(nombre), salir: () => setUsuario(null) }.",
      "Fuera del proveedor, useContext(Sesion) da el valor inicial, null: en ese caso lanza el error."
    ],
    explanation: "Es un patrón muy usado: el contexto queda oculto y el resto de la app solo conoce el hook. El error avisa enseguida si alguien olvida el proveedor, en lugar de fallar más tarde con un mensaje confuso.",
    solution: "import { createContext, useContext, useState } from \"react\";\n\nexport function crearSesion() {\n  const Sesion = createContext(null);\n\n  function ProveedorSesion({ children }) {\n    const [usuario, setUsuario] = useState(null);\n    const valor = {\n      usuario,\n      entrar: nombre => setUsuario(nombre),\n      salir: () => setUsuario(null)\n    };\n    return <Sesion.Provider value={valor}>{children}</Sesion.Provider>;\n  }\n\n  function useSesion() {\n    const sesion = useContext(Sesion);\n    if (!sesion) throw new Error(\"Falta ProveedorSesion\");\n    return sesion;\n  }\n\n  return { ProveedorSesion, useSesion };\n}",
    preview: "(() => {\n  const { ProveedorSesion, useSesion } = crearSesion();\n  function Menu() {\n    const { usuario, entrar, salir } = useSesion();\n    return usuario ? <button onClick={() => salir()}>Salir ({usuario})</button> : <button onClick={() => entrar(\"Ana\")}>Entrar</button>;\n  }\n  return <ProveedorSesion><Menu /></ProveedorSesion>;\n})()",
    tests: [
      { text: "Empieza sin usuario", run: "const { ProveedorSesion, useSesion } = crearSesion();\nfunction Ver() { return <p>{String(useSesion().usuario)}</p>; }\nawait render(<ProveedorSesion><Ver /></ProveedorSesion>);\nreturn text(\"p\");", expected: "null" },
      { text: "entrar avisa a otros componentes", run: "const { ProveedorSesion, useSesion } = crearSesion();\nfunction Ver() { return <p>{String(useSesion().usuario)}</p>; }\nfunction Boton() { const { entrar } = useSesion(); return <button onClick={() => entrar(\"Ana\")}>Entrar</button>; }\nawait render(<ProveedorSesion><Boton /><Ver /></ProveedorSesion>);\nawait click(\"Entrar\");\nreturn text(\"p\");", expected: "Ana" },
      { text: "salir vuelve a dejarlo sin usuario", run: "const { ProveedorSesion, useSesion } = crearSesion();\nfunction Menu() { const { usuario, entrar, salir } = useSesion(); return <button onClick={() => usuario ? salir() : entrar(\"Leo\")}>{usuario ?? \"nadie\"}</button>; }\nawait render(<ProveedorSesion><Menu /></ProveedorSesion>);\nawait click(\"nadie\");\nconst dentro = text(\"button\");\nawait click(\"Leo\");\nreturn [dentro, text(\"button\")];", expected: ["Leo", "nadie"] },
      { text: "Sin el proveedor, lanza un error claro", run: "const { useSesion } = crearSesion();\nfunction Ver() { return <p>{useSesion().usuario}</p>; }\ntry {\n  await render(<Ver />);\n  return \"no lanzó\";\n} catch (e) {\n  return e.message;\n}", expected: "Falta ProveedorSesion" }
    ]
  },
  {
    id: "rx-formulario", title: "Un estado para varios campos", topic: "Estado", difficulty: "Media", lang: "jsx",
    fn: "Perfil",
    description: "Escribe Perfil con dos campos, de placeholder \"Nombre\" y \"Ciudad\", guardados en un solo estado: { nombre, ciudad }. Debajo, un p muestra \"Ana, de Lima\". Mientras falte alguno de los dos, muestra \"Completa tus datos\".",
    example: "<Perfil />\n// [Nombre] [Ciudad]\n// Completa tus datos",
    starter: "import { useState } from \"react\";\n\nexport default function Perfil() {\n  const [datos, setDatos] = useState({ nombre: \"\", ciudad: \"\" });\n\n  // Tu código aquí\n}\n",
    hints: [
      "Al cambiar un campo, conserva los demás: setDatos({ ...datos, nombre: e.target.value }).",
      "Con un atributo name en cada input puedes usar una sola función: { ...datos, [e.target.name]: e.target.value }.",
      "Un texto vacío cuenta como falso: datos.nombre && datos.ciudad."
    ],
    explanation: "A diferencia de las clases de React antiguas, setDatos reemplaza el objeto entero. Si olvidas ...datos, al escribir la ciudad desaparece el nombre.",
    solution: "import { useState } from \"react\";\n\nexport default function Perfil() {\n  const [datos, setDatos] = useState({ nombre: \"\", ciudad: \"\" });\n\n  function cambiar(e) {\n    setDatos({ ...datos, [e.target.name]: e.target.value });\n  }\n\n  const completo = datos.nombre && datos.ciudad;\n\n  return (\n    <div>\n      <input name=\"nombre\" placeholder=\"Nombre\" value={datos.nombre} onChange={cambiar} />\n      <input name=\"ciudad\" placeholder=\"Ciudad\" value={datos.ciudad} onChange={cambiar} />\n      <p>{completo ? `${datos.nombre}, de ${datos.ciudad}` : \"Completa tus datos\"}</p>\n    </div>\n  );\n}",
    preview: "<Perfil />",
    tests: [
      { text: "Al principio pide los datos", run: "await render(<Perfil />);\nreturn text(\"p\");", expected: "Completa tus datos" },
      { text: "Con un solo campo, los sigue pidiendo", run: "await render(<Perfil />);\nawait type(\"Nombre\", \"Ana\");\nreturn text(\"p\");", expected: "Completa tus datos" },
      { text: "Con los dos, muestra el resumen", run: "await render(<Perfil />);\nawait type(\"Nombre\", \"Ana\");\nawait type(\"Ciudad\", \"Lima\");\nreturn text(\"p\");", expected: "Ana, de Lima" },
      { text: "Escribir la ciudad no borra el nombre", run: "await render(<Perfil />);\nawait type(\"Nombre\", \"Ana\");\nawait type(\"Ciudad\", \"Lima\");\nreturn value(\"Nombre\");", expected: "Ana" }
    ]
  },
  {
    id: "rx-boton", title: "Pasar el resto de las props", topic: "Props", difficulty: "Media", lang: "jsx",
    fn: "Boton",
    description: "Escribe Boton, que recibe tono (\"normal\" si no se indica), children y cualquier otra prop de un botón. Muestra un button con la clase boton-normal o la del tono que corresponda, y le pasa todo lo demás, como onClick o disabled.",
    example: "<Boton tono=\"peligro\" disabled>Borrar</Boton>\n// un botón rojo y desactivado",
    starter: "export default function Boton() {\n  // Tu código aquí\n}\n",
    hints: [
      "En el destructuring, ...resto junta las props que no nombraste.",
      "En JSX puedes repartir un objeto como props: {...resto}.",
      "children también va en el resto si no lo separas: de cualquiera de las dos formas llega al botón."
    ],
    explanation: "Reenviar el resto hace que el componente admita todo lo que admite un botón, sin listar cada prop. La clase propia va después para que no la pisen.",
    solution: "export default function Boton({ tono = \"normal\", children, ...resto }) {\n  return (\n    <button {...resto} className={\"boton-\" + tono}>\n      {children}\n    </button>\n  );\n}",
    preview: "<Boton tono=\"peligro\">Borrar</Boton>",
    tests: [
      { text: "Muestra el contenido", run: "await render(<Boton>Guardar</Boton>);\nreturn text(\"button\");", expected: "Guardar" },
      { text: "Usa el tono normal si no se indica", run: "await render(<Boton>Guardar</Boton>);\nreturn has(\"button.boton-normal\");", expected: true },
      { text: "Usa el tono indicado", run: "await render(<Boton tono=\"peligro\">Borrar</Boton>);\nreturn has(\"button.boton-peligro\");", expected: true },
      { text: "Pasa disabled al botón", run: "await render(<Boton disabled>Borrar</Boton>);\nreturn has(\"button:disabled\");", expected: true },
      { text: "Pasa onClick al botón", run: "let clics = 0;\nawait render(<Boton onClick={() => { clics++; }}>Sumar</Boton>);\nawait click(\"Sumar\");\nreturn clics;", expected: 1 }
    ]
  },
  {
    id: "rx-entradas", title: "Calcular en lugar de guardar", topic: "Estado", difficulty: "Media", lang: "jsx",
    fn: "Entradas",
    description: "Escribe Entradas, que recibe precio. Muestra un p con \"1 entrada: $10\" y los botones \"Más\" y \"Menos\". La cantidad va de 1 a 5: en cada extremo, su botón queda desactivado. En plural dice \"2 entradas: $20\".",
    example: "<Entradas precio={10} />\n// 1 entrada: $10  [Menos] [Más]",
    starter: "import { useState } from \"react\";\n\nexport default function Entradas({ precio }) {\n  // Tu código aquí\n}\n",
    hints: [
      "¿Qué es lo único que cambia con los botones? Eso va en el estado.",
      "El total y el plural se pueden calcular en cada dibujo a partir de la cantidad.",
      "disabled recibe una condición: cantidad === 5, por ejemplo."
    ],
    explanation: "El total no es estado: se deduce de la cantidad y del precio. Si lo guardaras aparte, tendrías que acordarte de actualizar los dos.",
    solution: "import { useState } from \"react\";\n\nexport default function Entradas({ precio }) {\n  const [cantidad, setCantidad] = useState(1);\n  const palabra = cantidad === 1 ? \"entrada\" : \"entradas\";\n\n  return (\n    <div>\n      <p>{`${cantidad} ${palabra}: $${cantidad * precio}`}</p>\n      <button disabled={cantidad === 1} onClick={() => setCantidad(cantidad - 1)}>Menos</button>\n      <button disabled={cantidad === 5} onClick={() => setCantidad(cantidad + 1)}>Más</button>\n    </div>\n  );\n}",
    preview: "<Entradas precio={10} />",
    tests: [
      { text: "Empieza con una entrada", run: "await render(<Entradas precio={10} />);\nreturn text(\"p\");", expected: "1 entrada: $10" },
      { text: "Con Más, cambia el total y el plural", run: "await render(<Entradas precio={10} />);\nawait click(\"Más\");\nreturn text(\"p\");", expected: "2 entradas: $20" },
      { text: "Con Menos, baja una entrada", run: "await render(<Entradas precio={10} />);\nawait click(\"Más\");\nawait click(\"Más\");\nawait click(\"Menos\");\nreturn text(\"p\");", expected: "2 entradas: $20" },
      { text: "En 1, Menos está desactivado", run: "await render(<Entradas precio={10} />);\nreturn texts(\"button:disabled\");", expected: ["Menos"] },
      { text: "En 5, Más está desactivado", run: "await render(<Entradas precio={3} />);\nfor (let i = 0; i < 4; i++) await click(\"Más\");\nreturn [text(\"p\"), texts(\"button:disabled\")];", expected: ["5 entradas: $15", ["Más"]] },
      { text: "Si cambia el precio, cambia el total", run: "await render(<Entradas precio={10} />);\nawait click(\"Más\");\nawait render(<Entradas precio={7} />);\nreturn text(\"p\");", expected: "2 entradas: $14" }
    ]
  },
  {
    id: "rx-hechas", title: "Cambiar un elemento de la lista", topic: "Listas y estado", difficulty: "Media", lang: "jsx",
    fn: "Pendientes",
    description: "Escribe Pendientes, que recibe iniciales, un array de { id, texto, hecha }. Muestra un li por tarea con su texto y un botón: \"Hacer\" o \"Deshacer\", según el caso. Las hechas llevan la clase hecha en el li. Debajo, un p dice \"Faltan 2\".",
    example: "<Pendientes iniciales={[{ id: 1, texto: \"Leer\", hecha: false }]} />\n// Leer [Hacer]\n// Faltan 1",
    starter: "import { useState } from \"react\";\n\nexport default function Pendientes({ iniciales }) {\n  // Tu código aquí\n}\n",
    hints: [
      "No cambies la tarea dentro del array: crea un array nuevo con map.",
      "Para la tarea tocada devuelve una copia con hecha invertida; para las demás, la misma.",
      "Cuántas faltan se calcula en cada dibujo, contando las que no están hechas."
    ],
    explanation: "map crea un array nuevo y {...tarea, hecha: !tarea.hecha} una tarea nueva: React compara referencias, y si mutaras las viejas podría no enterarse.",
    solution: "import { useState } from \"react\";\n\nexport default function Pendientes({ iniciales }) {\n  const [tareas, setTareas] = useState(iniciales);\n  const alternar = id => setTareas(tareas.map(t => (t.id === id ? { ...t, hecha: !t.hecha } : t)));\n\n  return (\n    <div>\n      <ul>\n        {tareas.map(t => (\n          <li key={t.id} className={t.hecha ? \"hecha\" : \"\"}>\n            {t.texto}{\" \"}\n            <button onClick={() => alternar(t.id)}>{t.hecha ? \"Deshacer\" : \"Hacer\"}</button>\n          </li>\n        ))}\n      </ul>\n      <p>Faltan {tareas.filter(t => !t.hecha).length}</p>\n    </div>\n  );\n}",
    preview: "<Pendientes iniciales={[{ id: 1, texto: \"Leer\", hecha: false }, { id: 2, texto: \"Correr\", hecha: true }]} />",
    tests: [
      { text: "Muestra las tareas y cuántas faltan", run: "await render(<Pendientes iniciales={[{ id: 1, texto: \"Leer\", hecha: false }, { id: 2, texto: \"Correr\", hecha: true }]} />);\nreturn [texts(\"li\"), text(\"p\")];", expected: [["Leer Hacer", "Correr Deshacer"], "Faltan 1"] },
      { text: "Marca solo la tarea tocada", run: "await render(<Pendientes iniciales={[{ id: 1, texto: \"A\", hecha: false }, { id: 2, texto: \"B\", hecha: false }]} />);\nawait click(\"li:nth-child(2) button\");\nreturn [texts(\"li.hecha\"), text(\"p\")];", expected: [["B Deshacer"], "Faltan 1"] },
      { text: "Se puede deshacer", run: "await render(<Pendientes iniciales={[{ id: 1, texto: \"A\", hecha: false }]} />);\nawait click(\"Hacer\");\nawait click(\"Deshacer\");\nreturn text(\"p\");", expected: "Faltan 1" },
      { text: "No modifica los datos recibidos", run: "const datos = [{ id: 1, texto: \"A\", hecha: false }];\nawait render(<Pendientes iniciales={datos} />);\nawait click(\"Hacer\");\nreturn datos[0].hecha;", expected: false }
    ]
  },
  {
    id: "rx-conexion", title: "Escuchar a la ventana", topic: "Efectos (limpieza)", difficulty: "Difícil", lang: "jsx",
    fn: "Conexion",
    description: "Escribe Conexion, que muestra un p con \"En línea\" y cambia a \"Sin conexión\" cuando la ventana recibe el evento offline, y de vuelta con online. Al desaparecer el componente, no deben quedar eventos registrados.",
    example: "<Conexion />\n// En línea",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Conexion() {\n  // Tu código aquí\n}\n",
    hints: [
      "window.addEventListener va dentro de un useEffect, no en el cuerpo del componente.",
      "Se registra una sola vez: ¿qué lista de dependencias corresponde?",
      "La función que devuelve el efecto quita los dos eventos. removeEventListener necesita la misma función que usaste al agregar."
    ],
    explanation: "Sin limpieza, cada aparición del componente dejaría eventos vivos que intentan cambiar un estado que ya no existe. Guardar las funciones en constantes permite quitarlas.",
    solution: "import { useEffect, useState } from \"react\";\n\nexport default function Conexion() {\n  const [enLinea, setEnLinea] = useState(true);\n\n  useEffect(() => {\n    const conectar = () => setEnLinea(true);\n    const desconectar = () => setEnLinea(false);\n    window.addEventListener(\"online\", conectar);\n    window.addEventListener(\"offline\", desconectar);\n    return () => {\n      window.removeEventListener(\"online\", conectar);\n      window.removeEventListener(\"offline\", desconectar);\n    };\n  }, []);\n\n  return <p>{enLinea ? \"En línea\" : \"Sin conexión\"}</p>;\n}",
    preview: "<Conexion />",
    tests: [
      { text: "Empieza en línea", run: "await render(<Conexion />);\nreturn text(\"p\");", expected: "En línea" },
      { text: "Reacciona al perder y recuperar la conexión", run: "await render(<Conexion />);\nconst vistos = [];\nfor (const e of [\"offline\", \"online\"]) {\n  setTimeout(() => window.dispatchEvent(new Event(e)), 1);\n  await wait(10);\n  vistos.push(text(\"p\"));\n}\nreturn vistos;", expected: ["Sin conexión", "En línea"] },
      { text: "Registra los eventos una sola vez", run: "let registrados = 0;\nconst agregar = window.addEventListener;\nwindow.addEventListener = (t, ...x) => { if (/line$/.test(t)) registrados++; return agregar.call(window, t, ...x); };\ntry {\n  await render(<Conexion />);\n  setTimeout(() => window.dispatchEvent(new Event(\"offline\")), 1);\n  await wait(10);\n  return registrados;\n} finally {\n  window.addEventListener = agregar;\n}", expected: 2 },
      { text: "Al desaparecer, quita sus eventos", run: "let activos = 0;\nconst agregar = window.addEventListener, quitar = window.removeEventListener;\nwindow.addEventListener = (t, ...x) => { if (/line$/.test(t)) activos++; return agregar.call(window, t, ...x); };\nwindow.removeEventListener = (t, ...x) => { if (/line$/.test(t)) activos--; return quitar.call(window, t, ...x); };\ntry {\n  await render(<Conexion />);\n  const durante = activos;\n  await unmount();\n  return [durante, activos];\n} finally {\n  window.addEventListener = agregar;\n  window.removeEventListener = quitar;\n}", expected: [2, 0] }
    ]
  },
  {
    id: "rx-reintentar", title: "Volver a intentar", topic: "fetch", difficulty: "Difícil", lang: "jsx",
    fn: "Clima",
    description: "Escribe Clima, que al aparecer pide \"/api/clima\" y muestra un p con la temperatura: \"24 grados\" ({ grados }). Mientras espera dice \"Cargando…\". Si falla la conexión o la respuesta, muestra \"No se pudo cargar\" y un botón \"Reintentar\", que vuelve a pedir.",
    example: "<Clima />\n// Cargando…\n// 24 grados",
    starter: "import { useEffect, useState } from \"react\";\n\nexport default function Clima() {\n  // Tu código aquí\n}\n",
    hints: [
      "Son tres situaciones: cargando, con datos y con error. Un solo estado puede guardar cuál es.",
      "El efecto se repite cuando cambia algo de su lista de dependencias: usa un número de intento.",
      "El botón vuelve a poner \"cargando\" y suma 1 al intento."
    ],
    explanation: "Cambiar una dependencia es la forma de pedirle a React que repita un efecto. Un estado con la situación evita combinaciones imposibles, como error y datos a la vez.",
    solution: "import { useEffect, useState } from \"react\";\n\nexport default function Clima() {\n  const [intento, setIntento] = useState(0);\n  const [estado, setEstado] = useState({ tipo: \"cargando\" });\n\n  useEffect(() => {\n    let vigente = true;\n    fetch(\"/api/clima\")\n      .then(r => (r.ok ? r.json() : Promise.reject(new Error(\"HTTP \" + r.status))))\n      .then(datos => { if (vigente) setEstado({ tipo: \"listo\", grados: datos.grados }); })\n      .catch(() => { if (vigente) setEstado({ tipo: \"error\" }); });\n    return () => { vigente = false; };\n  }, [intento]);\n\n  const reintentar = () => {\n    setEstado({ tipo: \"cargando\" });\n    setIntento(intento + 1);\n  };\n\n  if (estado.tipo === \"cargando\") return <p>Cargando…</p>;\n  if (estado.tipo === \"listo\") return <p>{estado.grados} grados</p>;\n  return (\n    <div>\n      <p>No se pudo cargar</p>\n      <button onClick={reintentar}>Reintentar</button>\n    </div>\n  );\n}",
    preview: "<Clima />",
    previewSetup: "let n = 0;\nmockFetch(() => ({ status: n++ ? 200 : 500, body: { grados: 24 }, delay: 600 }));",
    tests: [
      { text: "Primero avisa que está cargando", run: "mockFetch(() => ({ body: { grados: 24 }, delay: 100 }));\nawait render(<Clima />);\nreturn content();", expected: "Cargando…" },
      { text: "Muestra la temperatura", run: "mockFetch(() => ({ body: { grados: 24 } }));\nawait render(<Clima />);\nawait wait(30);\nreturn content();", expected: "24 grados" },
      { text: "Con un error del servidor, ofrece reintentar", run: "mockFetch(() => ({ status: 500, body: {} }));\nawait render(<Clima />);\nawait wait(30);\nreturn [text(\"p\"), text(\"button\")];", expected: ["No se pudo cargar", "Reintentar"] },
      { text: "Reintentar vuelve a pedir y muestra el dato", run: "let pedidos = 0;\nmockFetch(() => ({ status: pedidos++ ? 200 : 0, body: { grados: 18 } }));\nawait render(<Clima />);\nawait wait(30);\nawait click(\"Reintentar\");\nawait wait(30);\nreturn [content(), pedidos];", expected: ["18 grados", 2] },
      { text: "Mientras reintenta, dice Cargando…", run: "let n = 0;\nmockFetch(() => ({ status: n++ ? 200 : 500, body: { grados: 1 }, delay: n > 1 ? 200 : 5 }));\nawait render(<Clima />);\nawait wait(30);\nawait click(\"Reintentar\");\nreturn content();", expected: "Cargando…" }
    ]
  },
  {
    id: "rx-cronica", title: "Recordar sin volver a dibujar", topic: "useRef", difficulty: "Difícil", lang: "jsx",
    fn: "Cronica",
    description: "Escribe Cronica, un cronómetro manual: el botón \"Empezar\" arranca un setInterval que suma 1 al p cada tantos milisegundos como diga la prop cada, y \"Parar\" lo detiene. Empezar dos veces no debe crear dos temporizadores. Guarda el temporizador en un ref.",
    example: "<Cronica cada={1000} />\n// 0  [Empezar] [Parar]",
    starter: "import { useRef, useState } from \"react\";\n\nexport default function Cronica({ cada = 1000 }) {\n  // Tu código aquí\n}\n",
    hints: [
      "El identificador del temporizador no se muestra: por eso va en un ref y no en el estado.",
      "Antes de crear uno, comprueba si ref.current ya tiene otro.",
      "Dentro del intervalo usa la forma con función: setSegundos(s => s + 1). Al parar, límpialo y vuelve el ref a null."
    ],
    rules: [{ type: "require", pattern: "\\buseRef\\s*\\(", message: "Guarda el temporizador en un ref." }],
    explanation: "Cambiar un ref no vuelve a dibujar y su valor sobrevive entre dibujos: es el lugar para lo que se necesita recordar pero no se ve.",
    solution: "import { useRef, useState } from \"react\";\n\nexport default function Cronica({ cada = 1000 }) {\n  const [segundos, setSegundos] = useState(0);\n  const reloj = useRef(null);\n\n  function empezar() {\n    if (reloj.current !== null) return;\n    reloj.current = setInterval(() => setSegundos(s => s + 1), cada);\n  }\n  function parar() {\n    clearInterval(reloj.current);\n    reloj.current = null;\n  }\n\n  return (\n    <div>\n      <p>{segundos}</p>\n      <button onClick={empezar}>Empezar</button>\n      <button onClick={parar}>Parar</button>\n    </div>\n  );\n}",
    preview: "<Cronica cada={1000} />",
    tests: [
      { text: "Empieza en 0 y sin temporizador", run: "await render(<Cronica cada={10} />);\nreturn [text(\"p\"), activeTimers()];", expected: ["0", 0] },
      { text: "Al empezar, avanza", run: "await render(<Cronica cada={10} />);\nawait click(\"Empezar\");\nawait wait(60);\nreturn Number(text(\"p\")) >= 2;", expected: true },
      { text: "Empezar dos veces no duplica el temporizador", run: "await render(<Cronica cada={1000} />);\nawait click(\"Empezar\");\nawait click(\"Empezar\");\nreturn activeTimers();", expected: 1 },
      { text: "Parar lo detiene", run: "await render(<Cronica cada={10} />);\nawait click(\"Empezar\");\nawait click(\"Parar\");\nconst antes = text(\"p\");\nawait wait(40);\nreturn [text(\"p\") === antes, activeTimers()];", expected: [true, 0] },
      { text: "Se puede volver a empezar", run: "await render(<Cronica cada={1000} />);\nawait click(\"Empezar\");\nawait click(\"Parar\");\nawait click(\"Empezar\");\nreturn activeTimers();", expected: 1 }
    ]
  },
  {
    id: "rx-use-lista", title: "Un hook para listas", topic: "Hooks", difficulty: "Media", lang: "jsx",
    fn: "useLista",
    description: "Escribe el hook useLista(inicial), que devuelve { items, agregar, quitar }. inicial es un array ([] por defecto). agregar(x) lo suma al final y quitar(i) saca el de esa posición. Dos agregar seguidos en el mismo clic deben sumar los dos.",
    example: "const { items, agregar, quitar } = useLista([\"a\"]);\nagregar(\"b\"); // [\"a\", \"b\"]\nquitar(0);    // [\"b\"]",
    starter: "import { useState } from \"react\";\n\nexport default function useLista(inicial = []) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un hook es una función que usa otros hooks: empieza con useState.",
      "No cambies el array: crea uno nuevo al agregar y al quitar.",
      "Si dos cambios ocurren juntos, el segundo tiene que partir del resultado del primero: usa la forma con función."
    ],
    explanation: "setItems(actual => ...) recibe siempre el último valor, aunque haya varios cambios en el mismo clic. Con setItems([...items, x]), el segundo pisaría al primero.",
    solution: "import { useState } from \"react\";\n\nexport default function useLista(inicial = []) {\n  const [items, setItems] = useState(inicial);\n  const agregar = x => setItems(actual => [...actual, x]);\n  const quitar = i => setItems(actual => actual.filter((_, j) => j !== i));\n  return { items, agregar, quitar };\n}",
    preview: "React.createElement(function Prueba() {\n  const { items, agregar, quitar } = useLista([\"Leer\"]);\n  return (\n    <div>\n      <ul>{items.map((x, i) => <li key={i}>{x} <button onClick={() => quitar(i)}>Quitar</button></li>)}</ul>\n      <button onClick={() => agregar(\"Tarea \" + (items.length + 1))}>Agregar</button>\n    </div>\n  );\n})",
    tests: [
      { text: "Empieza con la lista inicial", run: "function Prueba() { const { items } = useLista([\"a\", \"b\"]); return <p>{items.join(\",\")}</p>; }\nawait render(<Prueba />);\nreturn text(\"p\");", expected: "a,b" },
      { text: "Sin argumento, empieza vacía", run: "function Prueba() { const { items } = useLista(); return <p>{items.length}</p>; }\nawait render(<Prueba />);\nreturn text(\"p\");", expected: "0" },
      { text: "Agregar suma al final", run: "function Prueba() { const l = useLista([1]); return <div><p>{l.items.join(\",\")}</p><button onClick={() => l.agregar(2)}>Agregar</button></div>; }\nawait render(<Prueba />);\nawait click(\"Agregar\");\nreturn text(\"p\");", expected: "1,2" },
      { text: "Quitar saca solo esa posición", run: "function Prueba() { const l = useLista([1, 1, 2]); return <div><p>{l.items.join(\",\")}</p><button onClick={() => l.quitar(0)}>Quitar</button></div>; }\nawait render(<Prueba />);\nawait click(\"Quitar\");\nreturn text(\"p\");", expected: "1,2" },
      { text: "Dos agregar en el mismo clic suman los dos", run: "function Prueba() { const l = useLista(); return <div><p>{l.items.join(\",\")}</p><button onClick={() => { l.agregar(\"x\"); l.agregar(\"y\"); }}>Agregar</button></div>; }\nawait render(<Prueba />);\nawait click(\"Agregar\");\nreturn text(\"p\");", expected: "x,y" }
    ]
  },
  {
    id: "rx-ts-opciones", title: "Opciones con su tipo", topic: "React + TypeScript", difficulty: "Difícil", lang: "tsx",
    fn: "Opciones",
    description: "Escribe Opciones, para elegir entre textos fijos. Recibe opciones (un array de textos), valor (la elegida) y onElegir, una función que recibe la opción tocada. Muestra un botón por opción; el elegido lleva la clase activa. TypeScript debe saber que valor y onElegir usan solo textos de opciones.",
    example: "<Opciones opciones={[\"día\", \"mes\"]} valor=\"mes\" onElegir={o => {}} />\n// [día] [mes]",
    starter: "export default function Opciones(props) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "El componente puede ser genérico: function Opciones<T extends string>(...).",
      "opciones es T[], valor es T y onElegir recibe un T.",
      "La función devuelve un botón por opción con map; no olvides key."
    ],
    rules: [{ type: "forbid", pattern: "\\bany\\b", message: "No uses any: busca el tipo correcto." }],
    explanation: "T extends string se queda con los textos exactos en lugar de string. Así, comparar o recibir una opción que no existe es un error al compilar.",
    solution: "interface OpcionesProps<T extends string> {\n  opciones: readonly T[];\n  valor: NoInfer<T>;\n  onElegir: (opcion: T) => void;\n}\n\nexport default function Opciones<T extends string>({ opciones, valor, onElegir }: OpcionesProps<T>) {\n  return (\n    <div>\n      {opciones.map(o => (\n        <button key={o} className={o === valor ? \"activa\" : \"\"} onClick={() => onElegir(o)}>{o}</button>\n      ))}\n    </div>\n  );\n}",
    preview: "<Opciones opciones={[\"día\", \"mes\", \"año\"]} valor=\"mes\" onElegir={() => {}} />",
    typeTests: [
      { text: "onElegir recibe una de las opciones", code: "<Opciones opciones={[\"a\", \"b\"]} valor=\"a\" onElegir={o => { const x: Igual<typeof o, \"a\" | \"b\"> = true; }} />;" },
      { text: "Rechaza opciones que no son texto", code: "<Opciones opciones={[1, 2]} valor={1} onElegir={() => {}} />;", error: true },
      { text: "Exige onElegir", code: "<Opciones opciones={[\"a\"]} valor=\"a\" />;", error: true }
    ],
    tests: [
      { text: "Muestra un botón por opción", run: "await render(<Opciones opciones={[\"día\", \"mes\"]} valor=\"mes\" onElegir={() => {}} />);\nreturn texts(\"button\");", expected: ["día", "mes"] },
      { text: "Marca la elegida", run: "await render(<Opciones opciones={[\"día\", \"mes\"]} valor=\"mes\" onElegir={() => {}} />);\nreturn texts(\"button.activa\");", expected: ["mes"] },
      { text: "Avisa cuál se tocó", run: "let elegida = \"\";\nawait render(<Opciones opciones={[\"día\", \"mes\"]} valor=\"mes\" onElegir={o => { elegida = o; }} />);\nawait click(\"día\");\nreturn elegida;", expected: "día" }
    ]
  },
  {
    id: "rx-carpetas", title: "Un componente dentro de sí mismo", topic: "React por dentro", difficulty: "Media", lang: "jsx",
    fn: "Carpeta",
    description: "Escribe Carpeta, que recibe la prop nodo: { nombre, hijos }. Muestra un li con el nombre y, si tiene hijos, un ul dentro con una Carpeta por cada uno. hijos puede faltar o estar vacío: en ese caso no hay ul.",
    example: "<Carpeta nodo={{ nombre: \"src\", hijos: [{ nombre: \"app.js\" }] }} />\n// • src\n//   • app.js",
    starter: "export default function Carpeta({ nodo }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un componente puede usarse a sí mismo, igual que una función puede llamarse.",
      "Lo que detiene la recursión es que un nodo sin hijos no dibuja más Carpetas.",
      "nodo.hijos?.length > 0 && <ul>…</ul>. Cada Carpeta lleva una key: su nombre."
    ],
    explanation: "Los datos tienen forma de árbol y el componente también. No hace falta saber cuántos niveles hay: cada uno se ocupa solo de sus hijos.",
    solution: "export default function Carpeta({ nodo }) {\n  return (\n    <li>\n      {nodo.nombre}\n      {nodo.hijos?.length > 0 && (\n        <ul>\n          {nodo.hijos.map(hijo => <Carpeta key={hijo.nombre} nodo={hijo} />)}\n        </ul>\n      )}\n    </li>\n  );\n}",
    preview: "<ul><Carpeta nodo={{ nombre: \"src\", hijos: [{ nombre: \"app.js\" }, { nombre: \"vistas\", hijos: [{ nombre: \"Inicio.jsx\" }] }] }} /></ul>",
    tests: [
      { text: "Un archivo solo, sin ul", run: "await render(<ul id=\"r\"><Carpeta nodo={{ nombre: \"app.js\" }} /></ul>);\nreturn [text(\"li\"), has(\"li ul\")];", expected: ["app.js",false] },
      { text: "Una carpeta con dos archivos", run: "await render(<ul><Carpeta nodo={{ nombre: \"src\", hijos: [{ nombre: \"a.js\" }, { nombre: \"b.js\" }] }} /></ul>);\nreturn texts(\"li ul > li\");", expected: ["a.js","b.js"] },
      { text: "Tres niveles", run: "await render(<ul><Carpeta nodo={{ nombre: \"a\", hijos: [{ nombre: \"b\", hijos: [{ nombre: \"c\" }] }] }} /></ul>);\nreturn text(\"li li li\");", expected: "c" },
      { text: "Una carpeta vacía no tiene ul", run: "await render(<ul id=\"r\"><Carpeta nodo={{ nombre: \"nada\", hijos: [] }} /></ul>);\nreturn has(\"li ul\");", expected: false },
      { text: "No avisa por las keys", run: "await render(<ul><Carpeta nodo={{ nombre: \"src\", hijos: [{ nombre: \"a\" }, { nombre: \"b\" }] }} /></ul>);\nreturn warned(\"key\");", expected: false }
    ]
  },
  {
    id: "rx-estrellas", title: "El padre tiene el dato", topic: "Repartir el estado", difficulty: "Fácil", lang: "jsx",
    fn: "Estrellas",
    description: "Escribe Estrellas, que recibe valor y alElegir. Muestra 5 botones: ★ en los que llegan hasta valor y ☆ en los demás. Al tocar el tercero, llama a alElegir(3). No guarda nada: el dato es de quien lo usa.",
    example: "<Estrellas valor={3} alElegir={setValor} />\n// ★★★☆☆",
    starter: "export default function Estrellas({ valor, alElegir }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Recorre [1, 2, 3, 4, 5] con map y dale a cada botón su key.",
      "El texto: n <= valor ? \"★\" : \"☆\".",
      "onClick={() => alElegir(n)}. No hace falta useState."
    ],
    rules: [
      { type: "forbid", pattern: "useState", message: "No guardes el valor: ya llega por las props." }
    ],
    explanation: "Un componente así se llama controlado: muestra lo que le dicen y avisa lo que pasó. Por eso sirve igual en un formulario, en una lista o para mostrar un puntaje ajeno.",
    solution: "export default function Estrellas({ valor, alElegir }) {\n  return (\n    <div>\n      {[1, 2, 3, 4, 5].map(n => (\n        <button key={n} aria-label={n + \" de 5\"} onClick={() => alElegir(n)}>\n          {n <= valor ? \"★\" : \"☆\"}\n        </button>\n      ))}\n    </div>\n  );\n}",
    preview: "React.createElement(function Prueba() {\n  const [v, setV] = React.useState(3);\n  return <Estrellas valor={v} alElegir={setV} />;\n})",
    tests: [
      { text: "Muestra tres llenas", run: "await render(<Estrellas valor={3} alElegir={() => {}} />);\nreturn texts(\"button\").join(\"\");", expected: "★★★☆☆" },
      { text: "Con 0, todas vacías", run: "await render(<Estrellas valor={0} alElegir={() => {}} />);\nreturn texts(\"button\").join(\"\");", expected: "☆☆☆☆☆" },
      { text: "Avisa cuál se tocó", run: "const avisos = [];\nawait render(<Estrellas valor={1} alElegir={n => avisos.push(n)} />);\nawait click(\"button:nth-child(4)\");\nawait click(\"button:nth-child(1)\");\nreturn avisos;", expected: [4,1] },
      { text: "Si el padre no cambia el valor, no cambia nada", run: "await render(<Estrellas valor={2} alElegir={() => {}} />);\nawait click(\"button:nth-child(5)\");\nreturn texts(\"button\").join(\"\");", expected: "★★☆☆☆" }
    ]
  },
  {
    id: "rx-dos-monedas", title: "Dos campos, un solo dato", topic: "Repartir el estado", difficulty: "Media", lang: "jsx",
    fn: "Cambio",
    description: "Escribe Cambio, que recibe la prop tasa: cuántos pesos vale un dólar. Muestra dos campos, con id dolares y pesos. Al escribir en uno, el otro muestra la conversión, con 2 decimales. Si el campo se vacía, el otro también.",
    example: "<Cambio tasa={20} />\n// dólares: 5   → pesos: 100.00\n// pesos: 50    → dólares: 2.50",
    starter: "import { useState } from \"react\";\n\nexport default function Cambio({ tasa }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Con dos estados, uno por campo, tienes que mantenerlos de acuerdo. Guarda uno solo: lo que se escribió y dónde.",
      "const [dato, setDato] = useState({ texto: \"\", moneda: \"dolares\" });",
      "El campo donde se escribe muestra dato.texto tal cual. El otro, la cuenta: dólares × tasa o pesos ÷ tasa, con toFixed(2)."
    ],
    explanation: "El otro valor no se guarda: se calcula al dibujar. Así los dos campos nunca pueden decir cosas distintas, y si cambia la tasa se actualiza solo.",
    solution: "import { useState } from \"react\";\n\nexport default function Cambio({ tasa }) {\n  const [dato, setDato] = useState({ texto: \"\", moneda: \"dolares\" });\n  const mostrar = moneda => {\n    if (moneda === dato.moneda || dato.texto === \"\") return dato.texto;\n    const n = Number(dato.texto);\n    return (moneda === \"pesos\" ? n * tasa : n / tasa).toFixed(2);\n  };\n  const campo = moneda => (\n    <input\n      id={moneda}\n      value={mostrar(moneda)}\n      onChange={e => setDato({ texto: e.target.value, moneda })}\n    />\n  );\n  return (\n    <>\n      <label>Dólares {campo(\"dolares\")}</label>\n      <label>Pesos {campo(\"pesos\")}</label>\n    </>\n  );\n}",
    preview: "<Cambio tasa={20} />",
    tests: [
      { text: "De dólares a pesos", run: "await render(<Cambio tasa={20} />);\nawait type(\"#dolares\", \"5\");\nreturn value(\"#pesos\");", expected: "100.00" },
      { text: "De pesos a dólares", run: "await render(<Cambio tasa={20} />);\nawait type(\"#pesos\", \"50\");\nreturn value(\"#dolares\");", expected: "2.50" },
      { text: "No cambia lo que estás escribiendo", run: "await render(<Cambio tasa={20} />);\nawait type(\"#dolares\", \"5.5\");\nreturn value(\"#dolares\");", expected: "5.5" },
      { text: "Vacío en uno, vacío en el otro", run: "await render(<Cambio tasa={20} />);\nawait type(\"#dolares\", \"5\");\nawait type(\"#dolares\", \"\");\nreturn value(\"#pesos\");", expected: "" },
      { text: "Primero en uno y después en el otro", run: "await render(<Cambio tasa={10} />);\nawait type(\"#dolares\", \"5\");\nawait type(\"#pesos\", \"20\");\nreturn [value(\"#dolares\"), value(\"#pesos\")];", expected: ["2.00","20"] }
    ]
  },
  {
    id: "rx-lista-flexible", title: "Que decida quien la usa", topic: "Patrones", difficulty: "Fácil", lang: "jsx",
    fn: "Lista",
    description: "Escribe Lista, que recibe items, vacio y children, que es una función. Muestra un ul con un li por elemento, y dentro lo que devuelva children(item). Si no hay elementos, muestra un p con el texto vacio. Cada item tiene un id.",
    example: "<Lista items={productos} vacio=\"Sin productos\">\n  {p => <b>{p.nombre}</b>}\n</Lista>",
    starter: "export default function Lista({ items, vacio, children }) {\n  // Tu código aquí\n}\n",
    hints: [
      "children no siempre es un elemento: aquí es una función y se llama.",
      "Primero el caso vacío: if (items.length === 0) return <p>{vacio}</p>;",
      "items.map(item => <li key={item.id}>{children(item)}</li>)."
    ],
    explanation: "Lista sabe recorrer y mostrar el caso vacío; quien la usa sabe cómo se ve cada cosa. Las dos partes cambian por separado.",
    solution: "export default function Lista({ items, vacio, children }) {\n  if (items.length === 0) return <p>{vacio}</p>;\n  return (\n    <ul>\n      {items.map(item => <li key={item.id}>{children(item)}</li>)}\n    </ul>\n  );\n}",
    preview: "<Lista items={[{ id: 1, nombre: \"Pan\" }, { id: 2, nombre: \"Miel\" }]} vacio=\"Nada\">{p => <b>{p.nombre}</b>}</Lista>",
    tests: [
      { text: "Muestra cada uno a su manera", run: "await render(<Lista items={[{ id: 1, n: \"Pan\" }, { id: 2, n: \"Miel\" }]} vacio=\"Nada\">{p => <b>{p.n + \"!\"}</b>}</Lista>);\nreturn texts(\"li b\");", expected: ["Pan!","Miel!"] },
      { text: "Sin elementos, el mensaje", run: "await render(<Lista items={[]} vacio=\"Sin productos\">{p => p.id}</Lista>);\nreturn [text(\"p\"), has(\"ul\")];", expected: ["Sin productos",false] },
      { text: "No avisa por las keys", run: "await render(<Lista items={[{ id: 1 }, { id: 2 }]} vacio=\"\">{p => p.id}</Lista>);\nreturn warned(\"key\");", expected: false }
    ]
  },
  {
    id: "rx-limite", title: "Un límite para los errores", topic: "Patrones", difficulty: "Difícil", lang: "jsx",
    fn: "Limite",
    description: "Escribe la clase Limite. Si lo que tiene dentro falla al dibujarse, muestra un p con \"Algo falló\" y un botón \"Reintentar\", que vuelve a intentarlo. Si no falla nada, muestra sus children.",
    example: "<Limite>\n  <Grafico datos={datos} />\n</Limite>",
    starter: "import { Component } from \"react\";\n\nexport default class Limite extends Component {\n  // Tu código aquí\n\n  render() {\n    return this.props.children;\n  }\n}\n",
    hints: [
      "El estado de una clase es un campo: state = { fallo: false };",
      "static getDerivedStateFromError() devuelve el estado nuevo: { fallo: true }.",
      "El botón vuelve atrás: onClick={() => this.setState({ fallo: false })}. Si el error sigue, se atrapará de nuevo."
    ],
    explanation: "No hay un hook para esto: es el único lugar donde hoy se escribe una clase. Con un límite por zona, un gráfico roto no se lleva el resto de la pantalla.",
    solution: "import { Component } from \"react\";\n\nexport default class Limite extends Component {\n  state = { fallo: false };\n\n  static getDerivedStateFromError() {\n    return { fallo: true };\n  }\n\n  render() {\n    if (!this.state.fallo) return this.props.children;\n    return (\n      <div>\n        <p>Algo falló</p>\n        <button onClick={() => this.setState({ fallo: false })}>Reintentar</button>\n      </div>\n    );\n  }\n}",
    preview: "React.createElement(function Prueba() {\n  const Roto = () => { throw new Error(\"roto\"); };\n  return <><p>Lo demás sigue</p><Limite><Roto /></Limite></>;\n})",
    tests: [
      { text: "Sin errores, muestra lo de dentro", run: "await render(<Limite><p>Todo bien</p></Limite>);\nreturn text(\"p\");", expected: "Todo bien" },
      { text: "Con un error, avisa", run: "const Roto = () => { throw new Error(\"x\"); };\nawait render(<Limite><Roto /></Limite>);\nreturn [text(\"p\"), text(\"button\")];", expected: ["Algo falló","Reintentar"] },
      { text: "Lo de fuera sigue en pantalla", run: "const Roto = () => { throw new Error(\"x\"); };\nawait render(<><h1>Tienda</h1><Limite><Roto /></Limite></>);\nreturn text(\"h1\");", expected: "Tienda" },
      { text: "Reintentar vuelve a dibujar", run: "let roto = true;\nconst Quizas = () => { if (roto) throw new Error(\"x\"); return <p>Listo</p>; };\nawait render(<Limite><Quizas /></Limite>);\nroto = false;\nawait click(\"button\");\nreturn text(\"p\");", expected: "Listo" }
    ]
  },
  {
    id: "rx-tienda", title: "Conectar una tienda", topic: "Una tienda", difficulty: "Difícil", lang: "jsx",
    fn: "useTienda",
    description: "tienda es un objeto con leer(), que da el estado, y escuchar(fn), que avisa cada cambio y devuelve una función para dejar de escuchar. Escribe el hook useTienda(tienda, elegir), que devuelve elegir(estado) y vuelve a dibujar el componente cuando cambia.",
    example: "const total = useTienda(tienda, e => e.total);",
    starter: "import { useSyncExternalStore } from \"react\";\n\nexport function useTienda(tienda, elegir) {\n  // Tu código aquí\n}\n",
    hints: [
      "React ya trae un hook para leer algo de fuera: useSyncExternalStore(escuchar, leer).",
      "El primer argumento es la función que se suscribe: tienda.escuchar.",
      "El segundo devuelve lo que interesa: () => elegir(tienda.leer())."
    ],
    explanation: "React compara lo que da leer con lo anterior: si es igual, no vuelve a dibujar. Por eso conviene elegir solo la parte que se usa, y que no sea un objeto nuevo en cada lectura.",
    solution: "import { useSyncExternalStore } from \"react\";\n\nexport function useTienda(tienda, elegir) {\n  return useSyncExternalStore(\n    tienda.escuchar,\n    () => elegir(tienda.leer())\n  );\n}",
    preview: "React.createElement(function Prueba() {\n  const [tienda] = React.useState(() => {\n    let e = { n: 0 }; const f = new Set();\n    return { leer: () => e, escuchar: g => { f.add(g); return () => f.delete(g); }, sumar: () => { e = { n: e.n + 1 }; f.forEach(g => g()); } };\n  });\n  const n = useTienda(tienda, e => e.n);\n  return <button onClick={tienda.sumar}>Van {n}</button>;\n})",
    tests: [
      { text: "Lee el estado", run: "const oyentes = new Set();\nlet estado = { n: 1, otro: 0 };\nconst tienda = {\n  leer: () => estado,\n  escuchar: f => { oyentes.add(f); return () => oyentes.delete(f); },\n  cambiar: p => { estado = { ...estado, ...p }; oyentes.forEach(f => f()); }\n};\nconst V = () => <p>{useTienda(tienda, e => e.n)}</p>;\nawait render(<V />);\nreturn text(\"p\");", expected: "1" },
      { text: "Se actualiza cuando la tienda cambia", run: "const oyentes = new Set();\nlet estado = { n: 1, otro: 0 };\nconst tienda = {\n  leer: () => estado,\n  escuchar: f => { oyentes.add(f); return () => oyentes.delete(f); },\n  cambiar: p => { estado = { ...estado, ...p }; oyentes.forEach(f => f()); }\n};\nconst V = () => <button onClick={() => tienda.cambiar({ n: 5 })}>{useTienda(tienda, e => e.n)}</button>;\nawait render(<V />);\nawait click(\"button\");\nreturn text(\"button\");", expected: "5" },
      { text: "Dos componentes ven lo mismo", run: "const oyentes = new Set();\nlet estado = { n: 1, otro: 0 };\nconst tienda = {\n  leer: () => estado,\n  escuchar: f => { oyentes.add(f); return () => oyentes.delete(f); },\n  cambiar: p => { estado = { ...estado, ...p }; oyentes.forEach(f => f()); }\n};\nconst V = () => <i>{useTienda(tienda, e => e.n * 2)}</i>;\nawait render(<><V /><V /><button onClick={() => tienda.cambiar({ n: 4 })}>x</button></>);\nawait click(\"button\");\nreturn texts(\"i\");", expected: ["8","8"] },
      { text: "No se dibuja si cambia otra parte", run: "const oyentes = new Set();\nlet estado = { n: 1, otro: 0 };\nconst tienda = {\n  leer: () => estado,\n  escuchar: f => { oyentes.add(f); return () => oyentes.delete(f); },\n  cambiar: p => { estado = { ...estado, ...p }; oyentes.forEach(f => f()); }\n};\nlet veces = 0;\nconst V = () => { veces++; return <button onClick={() => tienda.cambiar({ otro: 9 })}>{useTienda(tienda, e => e.n)}</button>; };\nawait render(<V />);\nconst antes = veces;\nawait click(\"button\");\nreturn veces === antes;", expected: true },
      { text: "Deja de escuchar al desaparecer", run: "const oyentes = new Set();\nlet estado = { n: 1, otro: 0 };\nconst tienda = {\n  leer: () => estado,\n  escuchar: f => { oyentes.add(f); return () => oyentes.delete(f); },\n  cambiar: p => { estado = { ...estado, ...p }; oyentes.forEach(f => f()); }\n};\nconst V = () => <p>{useTienda(tienda, e => e.n)}</p>;\nawait render(<V />);\nawait unmount();\nreturn oyentes.size;", expected: 0 }
    ]
  },
  {
    id: "rx-a-texto", title: "Un componente hecho texto", topic: "React en el servidor", difficulty: "Difícil", lang: "jsx",
    fn: "aHtml",
    description: "Escribe aHtml(elemento), que convierte JSX en un texto con HTML. Tiene que aceptar etiquetas con children, componentes, arrays, textos y números. null, undefined, true y false no muestran nada. En los textos, cambia & por &amp; y < por &lt;. Ignora las demás props.",
    example: "aHtml(<p>Hola <b>Ana</b></p>) // \"<p>Hola <b>Ana</b></p>\"",
    starter: "export function aHtml(elemento) {\n  // Tu código aquí\n}\n",
    hints: [
      "Ve caso por caso, con un return en cada uno: nada, texto o número, array, componente y etiqueta.",
      "Un componente tiene una función en type: aHtml(elemento.type(elemento.props)).",
      "Una etiqueta es `<${type}>${aHtml(props.children)}</${type}>`. Un fragmento (<>…</>) no tiene type de texto ni de función: devuelve solo sus children."
    ],
    explanation: "Es lo que hace renderToString en el servidor, en pequeño. Cambiar < por &lt; no es un detalle: sin eso, un nombre con <script> se ejecutaría en la página de otra persona.",
    solution: "export function aHtml(elemento) {\n  if (elemento == null || typeof elemento === \"boolean\") return \"\";\n  if (typeof elemento !== \"object\") {\n    return String(elemento).replaceAll(\"&\", \"&amp;\").replaceAll(\"<\", \"&lt;\");\n  }\n  if (Array.isArray(elemento)) return elemento.map(aHtml).join(\"\");\n  const { type, props } = elemento;\n  if (typeof type === \"function\") return aHtml(type(props));\n  const adentro = aHtml(props.children);\n  return typeof type === \"string\" ? `<${type}>${adentro}</${type}>` : adentro;\n}",
    preview: "<code>{aHtml(<p>Hola <b>Ana</b></p>)}</code>",
    tests: [
      { text: "Etiquetas anidadas", run: "return aHtml(<p>Hola <b>Ana</b></p>);", expected: "<p>Hola <b>Ana</b></p>" },
      { text: "Un componente con props", run: "const Saludo = ({ n }) => <h1>Hola, {n}</h1>;\nreturn aHtml(<main><Saludo n=\"Leo\" /></main>);", expected: "<main><h1>Hola, Leo</h1></main>" },
      { text: "Una lista y un número", run: "return aHtml(<ul>{[1, 2].map(n => <li key={n}>{n}</li>)}</ul>);", expected: "<ul><li>1</li><li>2</li></ul>" },
      { text: "Lo que no se muestra, y el cero sí", run: "return aHtml(<p>{null}{false}{true}{undefined}{0}</p>);", expected: "<p>0</p>" },
      { text: "Un fragmento", run: "return aHtml(<><i>a</i><i>b</i></>);", expected: "<i>a</i><i>b</i>" },
      { text: "No deja pasar HTML escrito por alguien", run: "return aHtml(<p>{\"<script> & más\"}</p>);", expected: "<p>&lt;script> &amp; más</p>" }
    ]
  },
  {
    id: "rx-con-carga", title: "Descargar al mostrar", topic: "Cargar cuando hace falta", difficulty: "Media",
    lang: "jsx",
    fn: "conCarga",
    description: "Escribe conCarga(traer, aviso), que devuelve un componente. traer es una función como () => import(\"./Mapa\"): da una promesa con el componente en default. La primera vez que se dibuja, lo descarga; mientras tanto muestra un p con el aviso. Después dibuja el componente con las props que reciba. traer se llama una sola vez, aunque se dibuje en varios lugares, y nunca antes de hacer falta.",
    example: "const Mapa = conCarga(() => import(\"./Mapa\"), \"Cargando el mapa…\");\n<Mapa ciudad=\"Lima\" />",
    starter: "import { lazy, Suspense } from \"react\";\n\nexport function conCarga(traer, aviso) {\n  // Tu código aquí\n}\n",
    hints: [
      "lazy(traer) da un componente que se descarga al dibujarse por primera vez.",
      "lazy va en conCarga, fuera del componente que devuelves: dentro, se crearía uno nuevo en cada dibujo.",
      "Devuelve props => <Suspense fallback={<p>{aviso}</p>}><Pieza {...props} /></Suspense>."
    ],
    explanation: "lazy guarda la promesa de la primera vez y la reutiliza. Por eso tiene que crearse una sola vez: si estuviera dentro del componente, cada dibujo volvería a empezar y perdería lo escrito en él.",
    solution: "import { lazy, Suspense } from \"react\";\n\nexport function conCarga(traer, aviso) {\n  const Pieza = lazy(traer);\n  return function Cargable(props) {\n    return (\n      <Suspense fallback={<p>{aviso}</p>}>\n        <Pieza {...props} />\n      </Suspense>\n    );\n  };\n}",
    preview: "React.createElement(function Prueba() {\n  const [Mapa] = React.useState(() => conCarga(() => new Promise(ok => setTimeout(() => ok({ default: ({ ciudad }) => <h2>Mapa de {ciudad}</h2> }), 900)), \"Cargando el mapa…\"));\n  const [ver, setVer] = React.useState(false);\n  return <><button onClick={() => setVer(!ver)}>{ver ? \"Cerrar\" : \"Ver el mapa\"}</button>{ver && <Mapa ciudad=\"Lima\" />}</>;\n})",
    tests: [
      { text: "Primero el aviso y después el componente", run: "const Mapa = conCarga(() => new Promise(ok => setTimeout(() => ok({ default: () => <h2>Mapa</h2> }), 20)), \"Cargando…\");\nawait render(<Mapa />);\nconst antes = content();\nawait wait(60);\nreturn [antes, content()];", expected: ["Cargando…","Mapa"] },
      { text: "Le pasa las props", run: "const Mapa = conCarga(async () => ({ default: ({ ciudad }) => <h2>Mapa de {ciudad}</h2> }), \"…\");\nawait render(<Mapa ciudad=\"Lima\" />);\nawait wait(20);\nawait render(<Mapa ciudad=\"Quito\" />);\nreturn text(\"h2\");", expected: "Mapa de Quito" },
      { text: "No descarga hasta que hace falta, y una sola vez", run: "let veces = 0;\nconst Mapa = conCarga(async () => { veces++; return { default: () => <i>x</i> }; }, \"…\");\nawait render(<p>Nada</p>);\nconst antes = veces;\nawait render(<><Mapa /><Mapa /></>);\nawait wait(20);\nawait render(<><Mapa /><Mapa /><Mapa /></>);\nreturn [antes, veces, texts(\"i\").length];", expected: [0,1,3] },
      { text: "Al volver a dibujar no se pierde lo escrito", run: "const Nota = conCarga(async () => ({ default: () => <input aria-label=\"Nota\" /> }), \"…\");\nawait render(<Nota n={1} />);\nawait wait(20);\nawait type(\"Nota\", \"hola\");\nawait render(<Nota n={2} />);\nreturn value(\"Nota\");", expected: "hola" }
    ]
  },
  {
    id: "rx-grafico-ajeno", title: "Un gráfico que no es de React", topic: "Usar librerías ajenas", difficulty: "Difícil",
    lang: "jsx",
    fn: "Grafico",
    description: "crear es la función de una librería ajena: crear(elemento) dibuja en ese elemento y devuelve un objeto con mostrar(datos), alTocar(fn) y quitar(). Escribe Grafico({ crear, datos, onElegir }), que le da un div vacío. La crea una sola vez y la quita al desaparecer. Cada vez que cambian los datos, llama a mostrar, sin volver a crear. Al tocar algo, llama a la onElegir del último dibujo.",
    example: "<Grafico crear={crear} datos={[3, 5]} onElegir={d => alert(d)} />",
    starter: "import { useEffect, useRef } from \"react\";\n\nexport default function Grafico({ crear, datos, onElegir }) {\n  // Tu código aquí\n  return <div />;\n}\n",
    hints: [
      "Hacen falta tres refs: el div, el gráfico y la última onElegir.",
      "Un efecto con [] crea, conecta alTocar y devuelve la limpieza. Otro, con [datos], llama a mostrar. El orden importa: primero el que crea.",
      "La última función se guarda en un efecto sin lista: ultima.current = onElegir. alTocar llama a ultima.current(d), así nunca usa una vieja."
    ],
    explanation: "Cada efecto tiene un trabajo: crear, actualizar y recordar la función. Si onElegir estuviera en la lista del que crea, el gráfico se destruiría en cada dibujo, porque la función es nueva cada vez.",
    solution: "import { useEffect, useRef } from \"react\";\n\nexport default function Grafico({ crear, datos, onElegir }) {\n  const caja = useRef(null);\n  const grafico = useRef(null);\n  const ultima = useRef(onElegir);\n\n  useEffect(() => {\n    ultima.current = onElegir;\n  });\n  useEffect(() => {\n    const nuevo = crear(caja.current);\n    nuevo.alTocar(dato => ultima.current(dato));\n    grafico.current = nuevo;\n    return () => nuevo.quitar();\n  }, []);\n  useEffect(() => {\n    grafico.current.mostrar(datos);\n  }, [datos]);\n\n  return <div ref={caja} />;\n}",
    preview: "React.createElement(function Prueba() {\n  const [datos, setDatos] = React.useState([3, 5, 2]);\n  const [elegido, setElegido] = React.useState(null);\n  const [crear] = React.useState(() => caja => {\n    let tocar;\n    return {\n      mostrar(d) { caja.replaceChildren(...d.map(n => { const b = document.createElement(\"button\"); b.textContent = n; b.style.height = 44 + n * 12 + \"px\"; b.onclick = () => tocar(n); return b; })); },\n      alTocar(f) { tocar = f; }, quitar() { caja.replaceChildren(); }\n    };\n  });\n  return <><Grafico crear={crear} datos={datos} onElegir={setElegido} /><p>Elegiste {elegido ?? \"nada\"}</p><button onClick={() => setDatos(datos.map(() => 1 + Math.floor(Math.random() * 6)))}>Otros datos</button></>;\n})",
    tests: [
      { text: "Crea y muestra los datos", run: "const registro = [];\nconst crear = caja => {\n  let tocar = null;\n  registro.push(\"crear\");\n  return {\n    mostrar(datos) { registro.push(\"mostrar \" + datos.join(\"-\")); caja.innerHTML = datos.map(d => \"<b>\" + d + \"</b>\").join(\"\"); },\n    alTocar(fn) { tocar = fn; },\n    simular(d) { tocar && tocar(d); },\n    quitar() { registro.push(\"quitar\"); caja.innerHTML = \"\"; }\n  };\n};\nconst datos = [3, 5];\nawait render(<Grafico crear={crear} datos={datos} onElegir={() => {}} />);\nreturn [registro, texts(\"b\")];", expected: [["crear","mostrar 3-5"],["3","5"]] },
      { text: "Con datos nuevos, actualiza sin volver a crear", run: "const registro = [];\nconst crear = caja => {\n  let tocar = null;\n  registro.push(\"crear\");\n  return {\n    mostrar(datos) { registro.push(\"mostrar \" + datos.join(\"-\")); caja.innerHTML = datos.map(d => \"<b>\" + d + \"</b>\").join(\"\"); },\n    alTocar(fn) { tocar = fn; },\n    simular(d) { tocar && tocar(d); },\n    quitar() { registro.push(\"quitar\"); caja.innerHTML = \"\"; }\n  };\n};\nawait render(<Grafico crear={crear} datos={[1]} onElegir={() => {}} />);\nawait render(<Grafico crear={crear} datos={[2, 4]} onElegir={() => {}} />);\nreturn registro;", expected: ["crear","mostrar 1","mostrar 2-4"] },
      { text: "Si los datos son los mismos, no hace nada", run: "const registro = [];\nconst crear = caja => {\n  let tocar = null;\n  registro.push(\"crear\");\n  return {\n    mostrar(datos) { registro.push(\"mostrar \" + datos.join(\"-\")); caja.innerHTML = datos.map(d => \"<b>\" + d + \"</b>\").join(\"\"); },\n    alTocar(fn) { tocar = fn; },\n    simular(d) { tocar && tocar(d); },\n    quitar() { registro.push(\"quitar\"); caja.innerHTML = \"\"; }\n  };\n};\nconst datos = [1];\nawait render(<Grafico crear={crear} datos={datos} onElegir={() => 1} />);\nawait render(<Grafico crear={crear} datos={datos} onElegir={() => 2} />);\nreturn registro;", expected: ["crear","mostrar 1"] },
      { text: "Usa la última onElegir", run: "const registro = [];\nconst crear = caja => {\n  let tocar = null;\n  registro.push(\"crear\");\n  return {\n    mostrar(datos) { registro.push(\"mostrar \" + datos.join(\"-\")); caja.innerHTML = datos.map(d => \"<b>\" + d + \"</b>\").join(\"\"); },\n    alTocar(fn) { tocar = fn; },\n    simular(d) { tocar && tocar(d); },\n    quitar() { registro.push(\"quitar\"); caja.innerHTML = \"\"; }\n  };\n};\nlet g;\nconst espia = caja => (g = crear(caja));\nconst datos = [1], dijo = [];\nawait render(<Grafico crear={espia} datos={datos} onElegir={d => dijo.push(\"vieja \" + d)} />);\nawait render(<Grafico crear={espia} datos={datos} onElegir={d => dijo.push(\"nueva \" + d)} />);\ng.simular(7);\nreturn dijo;", expected: ["nueva 7"] },
      { text: "Al desaparecer, la quita", run: "const registro = [];\nconst crear = caja => {\n  let tocar = null;\n  registro.push(\"crear\");\n  return {\n    mostrar(datos) { registro.push(\"mostrar \" + datos.join(\"-\")); caja.innerHTML = datos.map(d => \"<b>\" + d + \"</b>\").join(\"\"); },\n    alTocar(fn) { tocar = fn; },\n    simular(d) { tocar && tocar(d); },\n    quitar() { registro.push(\"quitar\"); caja.innerHTML = \"\"; }\n  };\n};\nawait render(<Grafico crear={crear} datos={[1]} onElegir={() => {}} />);\nawait unmount();\nreturn registro.at(-1);", expected: "quitar" }
    ]
  },
  {
    id: "rx-ts-tarjeta-accesible", title: "Tarjeta lista para probar", topic: "Probar componentes", difficulty: "Fácil", lang: "tsx",
    fn: "TarjetaProducto",
    conceptos: ["rx-tipos", "rx-props"],
    rules: [NO_ANY],
    description: "Escribe el componente `TarjetaProducto` en React + TypeScript con props `{ nombre: string; precio: number; stock: number; onAgregar: (nombre: string) => void }`. Muestra un `<article aria-label={nombre}>` con un `<h3>` para el nombre, un `<p>` con `$precio` (ej. `$25`), y un botón `Agregar` que quede `disabled` cuando `stock === 0` y que al hacer clic llame a `onAgregar(nombre)`.",
    example: "<TarjetaProducto nombre=\"Teclado\" precio={45} stock={3} onAgregar={console.log} />",
    starter: "interface Props {\n  nombre: string;\n  precio: number;\n  stock: number;\n  onAgregar: (nombre: string) => void;\n}\n\nexport default function TarjetaProducto(props: Props) {\n  // Tu código aquí\n}\n",
    hints: [
      "Usa etiquetas semánticas: <article aria-label={nombre}>, <h3>{nombre}</h3> y <button disabled={stock === 0}>.",
      "Al hacer clic en el botón, llama a onAgregar(nombre).",
      "Formatea el precio con `$${precio}` dentro de un <p>."
    ],
    explanation: "Usar roles y etiquetas accesibles (article, heading, button, disabled) no solo mejora la accesibilidad: también permite que las pruebas encuentren elementos como lo hace una persona real.",
    solution: "interface Props {\n  nombre: string;\n  precio: number;\n  stock: number;\n  onAgregar: (nombre: string) => void;\n}\n\nexport default function TarjetaProducto({ nombre, precio, stock, onAgregar }: Props) {\n  return (\n    <article aria-label={nombre}>\n      <h3>{nombre}</h3>\n      <p>{`$${precio}`}</p>\n      <button type=\"button\" disabled={stock === 0} onClick={() => onAgregar(nombre)}>\n        Agregar\n      </button>\n    </article>\n  );\n}",
    preview: "<TarjetaProducto nombre=\"Teclado\" precio={45} stock={2} onAgregar={n => console.log(\"Agregado:\", n)} />",
    typeTests: [
      { text: "Acepta props válidas", code: "<TarjetaProducto nombre=\"Mouse\" precio={20} stock={5} onAgregar={n => { const s: string = n; }} />;" },
      { text: "Rechaza precio como texto", code: "<TarjetaProducto nombre=\"Mouse\" precio=\"20\" stock={5} onAgregar={() => {}} />;", error: true }
    ],
    tests: [
      { text: "Muestra nombre, precio y llama a onAgregar", run: "let elegido = \"\";\nawait render(<TarjetaProducto nombre=\"Teclado\" precio={45} stock={3} onAgregar={n => { elegido = n; }} />);\nawait click(\"Agregar\");\nreturn [text(\"article[aria-label='Teclado'] h3\"), text(\"p\"), elegido];", expected: ["Teclado", "$45", "Teclado"] },
      { text: "Deshabilita el botón cuando stock es 0", run: "let veces = 0;\nawait render(<TarjetaProducto nombre=\"Monitor\" precio={200} stock={0} onAgregar={() => { veces++; }} />);\nconst btn = document.querySelector(\"button\");\nreturn [btn.disabled, veces];", expected: [true, 0] }
    ]
  },
  {
    id: "rx-ts-lista-claves", title: "Lista limpia con estado vacío", topic: "ESLint, cobertura y snapshots", difficulty: "Fácil", lang: "tsx",
    fn: "ListaTareas",
    conceptos: ["rx-tipos", "rx-listas", "rx-estado"],
    rules: [NO_ANY],
    description: "Escribe `ListaTareas` en TSX que reciba `{ tareas: { id: number; titulo: string; hecha: boolean }[] }`. Incluye un botón `Solo pendientes` / `Ver todas` que alterne entre mostrar todas las tareas o solo las no hechas (`!t.hecha`). Si la lista visible queda vacía, muestra `<p>Sin tareas pendientes</p>`; si no, un `<ul>` con un `<li>` por tarea usando `key={t.id}`.",
    example: "<ListaTareas tareas={[{ id: 1, titulo: 'Tests', hecha: true }]} />",
    starter: "import { useState } from \"react\";\n\ninterface Tarea {\n  id: number;\n  titulo: string;\n  hecha: boolean;\n}\n\nexport default function ListaTareas({ tareas }: { tareas: Tarea[] }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Guarda un booleano soloPendientes con useState(false).",
      "Calcula visibles = soloPendientes ? tareas.filter(t => !t.hecha) : tareas.",
      "Si visibles.length === 0 renderiza <p>Sin tareas pendientes</p>; si no, el <ul> con key={t.id}."
    ],
    explanation: "Mantener el filtrado como valor derivado (sin duplicarlo en otro useState) y cubrir explícitamente la rama vacía hace que el componente sea predecible, fácil de testear y sin avisos de ESLint.",
    solution: "import { useState } from \"react\";\n\ninterface Tarea {\n  id: number;\n  titulo: string;\n  hecha: boolean;\n}\n\nexport default function ListaTareas({ tareas }: { tareas: Tarea[] }) {\n  const [soloPendientes, setSoloPendientes] = useState(false);\n  const visibles = soloPendientes ? tareas.filter(t => !t.hecha) : tareas;\n  return (\n    <section>\n      <button type=\"button\" onClick={() => setSoloPendientes(s => !s)}>\n        {soloPendientes ? \"Ver todas\" : \"Solo pendientes\"}\n      </button>\n      {visibles.length === 0 ? (\n        <p>Sin tareas pendientes</p>\n      ) : (\n        <ul>\n          {visibles.map(t => (\n            <li key={t.id}>{t.titulo}</li>\n          ))}\n        </ul>\n      )}\n    </section>\n  );\n}",
    preview: "<ListaTareas tareas={[{ id: 1, titulo: 'Escribir tests', hecha: true }, { id: 2, titulo: 'Revisar ESLint', hecha: false }]} />",
    typeTests: [
      { text: "Acepta tareas tipadas", code: "<ListaTareas tareas={[{ id: 1, titulo: \"A\", hecha: false }]} />;" },
      { text: "Rechaza tarea sin hecha", code: "<ListaTareas tareas={[{ id: 1, titulo: \"A\" }]} />;", error: true }
    ],
    tests: [
      { text: "Muestra todas y al filtrar deja solo pendientes", run: "await render(<ListaTareas tareas={[{ id: 1, titulo: \"A\", hecha: true }, { id: 2, titulo: \"B\", hecha: false }]} />);\nconst antes = texts(\"li\");\nawait click(\"Solo pendientes\");\nreturn [antes, texts(\"li\")];", expected: [["A", "B"], ["B"]] },
      { text: "Muestra el estado vacío cuando todas están hechas", run: "await render(<ListaTareas tareas={[{ id: 1, titulo: \"A\", hecha: true }]} />);\nawait click(\"Solo pendientes\");\nreturn [has(\"ul\"), text(\"p\")];", expected: [false, "Sin tareas pendientes"] }
    ]
  },
  {
    id: "rx-ts-router-mini", title: "Navegación entre rutas SPA", topic: "React Router", difficulty: "Media", lang: "tsx",
    fn: "Navegador",
    conceptos: ["rx-tipos", "rx-estado"],
    rules: [NO_ANY],
    description: "Escribe `Navegador` en TSX con prop opcional `rutaInicial?: string` (por defecto `\"/\"`). Muestra un `<nav>` con tres botones: `Inicio` (`\"/\"`), `Perfil` (`\"/perfil\"`) y `Ajustes` (`\"/ajustes\"`); el botón de la ruta activa debe tener `aria-current=\"page\"`. En `<main>` muestra `<h1>Inicio</h1>`, `<h1>Perfil</h1>`, `<h1>Ajustes</h1>`, o `<h1>404: Ruta no encontrada</h1>` si la ruta no coincide con ninguna.",
    example: "<Navegador rutaInicial=\"/perfil\" />",
    starter: "import { useState } from \"react\";\n\ninterface Props {\n  rutaInicial?: string;\n}\n\nexport default function Navegador({ rutaInicial = \"/\" }: Props) {\n  // Tu código aquí\n}\n",
    hints: [
      "Guarda la ruta actual en useState<string>(rutaInicial).",
      "Define un arreglo de rutas [{ path: '/', label: 'Inicio' }, ...] para generar los botones del <nav> con aria-current={ruta === r.path ? 'page' : undefined}.",
      "Busca la ruta activa con find; si no existe, muestra <h1>404: Ruta no encontrada</h1>."
    ],
    explanation: "Un router de SPA mantiene la ruta actual como estado, marca el enlace activo con aria-current=\"page\" y renderiza una vista de respaldo (404) cuando la dirección no coincide con ninguna ruta declarada.",
    solution: "import { useState } from \"react\";\n\ninterface Props {\n  rutaInicial?: string;\n}\n\nconst RUTAS = [\n  { path: \"/\", label: \"Inicio\" },\n  { path: \"/perfil\", label: \"Perfil\" },\n  { path: \"/ajustes\", label: \"Ajustes\" }\n] as const;\n\nexport default function Navegador({ rutaInicial = \"/\" }: Props) {\n  const [ruta, setRuta] = useState<string>(rutaInicial);\n  const activa = RUTAS.find(r => r.path === ruta);\n  return (\n    <div>\n      <nav>\n        {RUTAS.map(r => (\n          <button\n            key={r.path}\n            type=\"button\"\n            aria-current={ruta === r.path ? \"page\" : undefined}\n            onClick={() => setRuta(r.path)}\n          >\n            {r.label}\n          </button>\n        ))}\n      </nav>\n      <main>\n        <h1>{activa ? activa.label : \"404: Ruta no encontrada\"}</h1>\n      </main>\n    </div>\n  );\n}",
    preview: "<Navegador />",
    typeTests: [
      { text: "Funciona con o sin rutaInicial", code: "<><Navegador /><Navegador rutaInicial=\"/perfil\" /></>;" },
      { text: "Rechaza rutaInicial numérica", code: "<Navegador rutaInicial={404} />;", error: true }
    ],
    tests: [
      { text: "Navega entre vistas y actualiza aria-current", run: "await render(<Navegador />);\nconst inicio = [text(\"main h1\"), document.querySelector(\"button[aria-current='page']\")?.textContent];\nawait click(\"Ajustes\");\nconst despues = [text(\"main h1\"), document.querySelector(\"button[aria-current='page']\")?.textContent];\nreturn [inicio, despues];", expected: [["Inicio", "Inicio"], ["Ajustes", "Ajustes"]] },
      { text: "Muestra 404 para una ruta desconocida y permite volver", run: "await render(<Navegador rutaInicial=\"/desconocida\" />);\nconst err = text(\"main h1\");\nawait click(\"Perfil\");\nreturn [err, text(\"main h1\")];", expected: ["404: Ruta no encontrada", "Perfil"] }
    ]
  },
  {
    id: "rx-ts-panel-despliegue", title: "Panel de entornos y despliegue", topic: "Proyecto final y despliegue", difficulty: "Media", lang: "tsx",
    fn: "PanelEntornos",
    conceptos: ["rx-tipos", "rx-estado-objetos", "rx-listas"],
    rules: [NO_ANY],
    description: "Escribe `PanelEntornos` en TSX con props `{ servicios: { id: string; nombre: string; entorno: \"prod\" | \"staging\"; activo: boolean }[] }`. Permite filtrar con botones `Todos`, `prod` y `staging`, y muestra cada servicio en un `<li>` con su nombre, estado (`Activo` o `Pausado`) y un botón `Alternar` que cambia su estado `activo` de forma inmutable.",
    example: "<PanelEntornos servicios={[{ id: 'api', nombre: 'API', entorno: 'prod', activo: true }]} />",
    starter: "import { useState } from \"react\";\n\ninterface Servicio {\n  id: string;\n  nombre: string;\n  entorno: \"prod\" | \"staging\";\n  activo: boolean;\n}\n\nexport default function PanelEntornos({ servicios }: { servicios: Servicio[] }) {\n  // Tu código aquí\n}\n",
    hints: [
      "Copia servicios en useState<Servicio[]>(servicios) y guarda el filtro en useState<\"todos\" | \"prod\" | \"staging\">(\"todos\").",
      "Al pulsar Alternar en un servicio, actualiza con map creando un objeto nuevo: s.id === id ? { ...s, activo: !s.activo } : s.",
      "Filtra la lista según el entorno elegido antes de renderizar los <li>."
    ],
    explanation: "Combinar tipos literales estrictos (\"prod\" | \"staging\"), actualizaciones inmutables y filtros derivados resume el patrón principal de cualquier panel de administración en producción.",
    solution: "import { useState } from \"react\";\n\ninterface Servicio {\n  id: string;\n  nombre: string;\n  entorno: \"prod\" | \"staging\";\n  activo: boolean;\n}\n\ntype Filtro = \"todos\" | \"prod\" | \"staging\";\n\nexport default function PanelEntornos({ servicios }: { servicios: Servicio[] }) {\n  const [lista, setLista] = useState<Servicio[]>(servicios);\n  const [filtro, setFiltro] = useState<Filtro>(\"todos\");\n  const visibles = filtro === \"todos\" ? lista : lista.filter(s => s.entorno === filtro);\n  const alternar = (id: string) =>\n    setLista(prev => prev.map(s => (s.id === id ? { ...s, activo: !s.activo } : s)));\n  return (\n    <section>\n      <div>\n        <button type=\"button\" onClick={() => setFiltro(\"todos\")}>Todos</button>\n        <button type=\"button\" onClick={() => setFiltro(\"prod\")}>prod</button>\n        <button type=\"button\" onClick={() => setFiltro(\"staging\")}>staging</button>\n      </div>\n      <ul>\n        {visibles.map(s => (\n          <li key={s.id}>\n            <span>{s.nombre}</span> — <strong>{s.activo ? \"Activo\" : \"Pausado\"}</strong>\n            <button type=\"button\" onClick={() => alternar(s.id)}>Alternar</button>\n          </li>\n        ))}\n      </ul>\n    </section>\n  );\n}",
    preview: "<PanelEntornos servicios={[{ id: '1', nombre: 'API', entorno: 'prod', activo: true }, { id: '2', nombre: 'Worker', entorno: 'staging', activo: false }]} />",
    typeTests: [
      { text: "Acepta servicios de prod y staging", code: "<PanelEntornos servicios={[{ id: \"1\", nombre: \"API\", entorno: \"prod\", activo: true }]} />;" },
      { text: "Rechaza un entorno inválido", code: "<PanelEntornos servicios={[{ id: \"1\", nombre: \"API\", entorno: \"dev\", activo: true }]} />;", error: true }
    ],
    tests: [
      { text: "Filtra por entorno prod y staging", run: "await render(<PanelEntornos servicios={[{ id: \"1\", nombre: \"API\", entorno: \"prod\", activo: true }, { id: \"2\", nombre: \"Beta\", entorno: \"staging\", activo: false }]} />);\nawait click(\"prod\");\nconst soloProd = texts(\"li span\");\nawait click(\"staging\");\nreturn [soloProd, texts(\"li span\")];", expected: [["API"], ["Beta"]] },
      { text: "Alterna el estado de un servicio", run: "await render(<PanelEntornos servicios={[{ id: \"1\", nombre: \"API\", entorno: \"prod\", activo: true }]} />);\nconst antes = text(\"li strong\");\nawait click(\"Alternar\");\nreturn [antes, text(\"li strong\")];", expected: ["Activo", "Pausado"] }
    ]
  }
);
