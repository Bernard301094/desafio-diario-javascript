"use strict";
/* Ejercicios de TypeScript. Usan los mismos campos que exercises.js, más:
   - lang: "ts" (no entran en el desafío diario)
   - typeTests: pruebas de tipos { text, code, error }. Sin error, el código tiene
     que compilar; con error: true, TypeScript tiene que rechazarlo. En code se
     puede usar Igual<A, B>, que es true si los dos tipos son idénticos. */

const NO_ANY = { type: "forbid", pattern: "\\bany\\b", message: "No uses any: busca el tipo correcto." };

EXERCISES.push(...[
  {
    id: "ts-saludar", title: "Tus primeros tipos", topic: "Tipos básicos", difficulty: "Fácil",
    fn: "presentar",
    description: "Agrega tipos a presentar(nombre, edad): nombre es un texto, edad es un número y devuelve un texto como \"Ana tiene 30 años\".",
    example: "presentar(\"Ana\", 30)   // \"Ana tiene 30 años\"\npresentar(\"Ana\", \"30\") // error de tipos",
    starter: "function presentar(nombre, edad) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "El tipo de un parámetro va después de su nombre, con dos puntos: (nombre: string).",
      "Los tipos básicos van en minúscula: string, number, boolean.",
      "El tipo que devuelve la función va después de los paréntesis: function f(): string { ... }."
    ],
    explanation: "Los parámetros necesitan tipo porque TypeScript no puede adivinar cómo te van a llamar. El tipo de retorno podría deducirlo solo, pero escribirlo te avisa si te equivocas dentro.",
    solution: "function presentar(nombre: string, edad: number): string {\n  return `${nombre} tiene ${edad} años`;\n}",
    typeTests: [
      { text: "Acepta un texto y un número", code: "presentar(\"Ana\", 30);" },
      { text: "Rechaza una edad escrita como texto", code: "presentar(\"Ana\", \"30\");", error: true },
      { text: "Rechaza un nombre que no es texto", code: "presentar(5, 30);", error: true },
      { text: "Devuelve string", code: "const x: Igual<ReturnType<typeof presentar>, string> = true;" }
    ],
    tests: [
      { args: ["Ana", 30], expected: "Ana tiene 30 años" },
      { args: ["Leo", 41], expected: "Leo tiene 41 años" }
    ]
  },
  {
    id: "ts-mayor", title: "Un resultado que puede faltar", topic: "Tipos básicos", difficulty: "Fácil",
    fn: "mayor",
    description: "Escribe mayor(numeros), que recibe un array de números y devuelve el más grande. Si el array está vacío devuelve undefined, y el tipo de retorno tiene que decirlo.",
    example: "mayor([3, 9, 2]) // 9\nmayor([])        // undefined",
    starter: "function mayor(numeros) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Un array de números se escribe number[].",
      "La barra | significa \"o\": number | undefined.",
      "Devuelve undefined al principio si numeros.length es 0."
    ],
    explanation: "Con undefined en el tipo de retorno, TypeScript obliga a quien llama a pensar en el caso vacío antes de usar el resultado.",
    solution: "function mayor(numeros: number[]): number | undefined {\n  if (numeros.length === 0) return undefined;\n  return Math.max(...numeros);\n}",
    typeTests: [
      { text: "Acepta un array de números", code: "mayor([1, 2]);" },
      { text: "Rechaza un array de textos", code: "mayor([\"a\"]);", error: true },
      { text: "Devuelve number | undefined", code: "const x: Igual<ReturnType<typeof mayor>, number | undefined> = true;" }
    ],
    tests: [
      { args: [[3, 9, 2]], expected: 9 },
      { args: [[-5, -1]], expected: -1 },
      { args: [[]], expected: undefined }
    ]
  },
  {
    id: "ts-producto", title: "Describir un producto", topic: "Interfaces", difficulty: "Fácil",
    fn: "etiqueta",
    description: "Completa la interfaz Producto con nombre (texto), precio (número) y descripcion (texto opcional). Después escribe etiqueta(producto), que devuelve \"Café: $10\".",
    example: "etiqueta({ nombre: \"Café\", precio: 10 }) // \"Café: $10\"",
    starter: "interface Producto {\n  // Completa las propiedades\n}\n\nfunction etiqueta(producto: Producto): string {\n  // Tu código aquí\n}\n",
    hints: [
      "Cada propiedad lleva nombre y tipo: nombre: string;",
      "Una propiedad opcional lleva ? antes de los dos puntos: descripcion?: string;",
      "En la plantilla, el signo $ suelto se escribe tal cual: `${producto.nombre}: $${producto.precio}`."
    ],
    explanation: "Una interfaz da nombre a la forma de un objeto. Si falta una propiedad obligatoria, el error aparece mientras escribes y no cuando alguien usa la app.",
    solution: "interface Producto {\n  nombre: string;\n  precio: number;\n  descripcion?: string;\n}\n\nfunction etiqueta(producto: Producto): string {\n  return `${producto.nombre}: $${producto.precio}`;\n}",
    typeTests: [
      { text: "Acepta un producto sin descripción", code: "etiqueta({ nombre: \"Café\", precio: 10 });" },
      { text: "Acepta un producto con descripción", code: "etiqueta({ nombre: \"Café\", precio: 10, descripcion: \"Molido\" });" },
      { text: "Rechaza un producto sin precio", code: "etiqueta({ nombre: \"Café\" });", error: true },
      { text: "Rechaza un precio escrito como texto", code: "etiqueta({ nombre: \"Café\", precio: \"10\" });", error: true },
      { text: "Rechaza un producto sin nombre", code: "etiqueta({ precio: 10 });", error: true },
      { text: "Rechaza una descripción que no es texto", code: "etiqueta({ nombre: \"Café\", precio: 10, descripcion: 5 });", error: true }
    ],
    tests: [
      { args: [{ nombre: "Café", precio: 10 }], expected: "Café: $10" },
      { args: [{ nombre: "Libro", precio: 25.5, descripcion: "Usado" }], expected: "Libro: $25.5" }
    ]
  },
  {
    id: "ts-empleado", title: "Extender una interfaz", topic: "Interfaces", difficulty: "Media",
    fn: "credencial",
    description: "Crea la interfaz Empleado, que extiende Persona y agrega puesto (texto). Escribe credencial(empleado), que devuelve \"Ana (Diseño)\".",
    example: "credencial({ nombre: \"Ana\", edad: 30, puesto: \"Diseño\" }) // \"Ana (Diseño)\"",
    starter: "interface Persona {\n  nombre: string;\n  edad: number;\n}\n\n// Crea aquí la interfaz Empleado\n\nfunction credencial(empleado) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Una interfaz hereda de otra con extends: interface B extends A { ... }.",
      "En Empleado escribe solo lo nuevo: nombre y edad ya vienen de Persona.",
      "El parámetro es de tipo Empleado y la función devuelve string."
    ],
    explanation: "Un Empleado sirve donde se pide una Persona, porque tiene todo lo que ella tiene. Al revés no: a una Persona le falta el puesto.",
    solution: "interface Persona {\n  nombre: string;\n  edad: number;\n}\n\ninterface Empleado extends Persona {\n  puesto: string;\n}\n\nfunction credencial(empleado: Empleado): string {\n  return `${empleado.nombre} (${empleado.puesto})`;\n}",
    typeTests: [
      { text: "Acepta un empleado completo", code: "credencial({ nombre: \"Ana\", edad: 30, puesto: \"Diseño\" });" },
      { text: "Rechaza una persona sin puesto", code: "credencial({ nombre: \"Ana\", edad: 30 });", error: true },
      { text: "Rechaza un empleado sin edad", code: "credencial({ nombre: \"Ana\", puesto: \"Diseño\" });", error: true },
      { text: "Un Empleado también es una Persona", code: "const e: Empleado = { nombre: \"Ana\", edad: 30, puesto: \"Diseño\" };\nconst p: Persona = e;" }
    ],
    tests: [
      { args: [{ nombre: "Ana", edad: 30, puesto: "Diseño" }], expected: "Ana (Diseño)" },
      { args: [{ nombre: "Leo", edad: 41, puesto: "TI" }], expected: "Leo (TI)" }
    ]
  },
  {
    id: "ts-id", title: "Texto o número", topic: "Uniones", difficulty: "Fácil",
    fn: "formatearId",
    description: "Escribe formatearId(id), que acepta un texto o un número. Si es número devuelve \"#7\"; si es texto, lo devuelve en mayúsculas.",
    example: "formatearId(7)     // \"#7\"\nformatearId(\"ab1\") // \"AB1\"",
    starter: "function formatearId(id) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "El parámetro puede ser de dos tipos: string | number.",
      "No puedes llamar a toUpperCase directamente: TypeScript no sabe si es un texto.",
      "Dentro de if (typeof id === \"number\") TypeScript sabe que es número; después del return, que es texto."
    ],
    explanation: "Comprobar el tipo con typeof va estrechando la unión: en cada rama, TypeScript sabe exactamente qué hay. Eso se llama narrowing.",
    solution: "function formatearId(id: string | number): string {\n  if (typeof id === \"number\") return \"#\" + id;\n  return id.toUpperCase();\n}",
    typeTests: [
      { text: "Acepta un número", code: "formatearId(7);" },
      { text: "Acepta un texto", code: "formatearId(\"ab1\");" },
      { text: "Rechaza un booleano", code: "formatearId(true);", error: true },
      { text: "Devuelve string", code: "const x: Igual<ReturnType<typeof formatearId>, string> = true;" }
    ],
    tests: [
      { args: [7], expected: "#7" },
      { args: ["ab1"], expected: "AB1" },
      { args: [0], expected: "#0" }
    ]
  },
  {
    id: "ts-semaforo", title: "El semáforo", topic: "Tipos literales", difficulty: "Media",
    fn: "siguienteLuz",
    description: "Crea el tipo Luz, que solo permite \"verde\", \"amarillo\" y \"rojo\". Escribe siguienteLuz(luz), que devuelve la que sigue: verde → amarillo → rojo → verde.",
    example: "siguienteLuz(\"verde\") // \"amarillo\"\nsiguienteLuz(\"azul\")  // error de tipos",
    starter: "// Crea aquí el tipo Luz\n\nfunction siguienteLuz(luz) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Un texto concreto también es un tipo. Se unen con |: type Talle = \"S\" | \"M\";",
      "La función recibe Luz y también devuelve Luz.",
      "Con if y return basta. Otra opción es un objeto: const orden: Record<Luz, Luz> = { ... }."
    ],
    explanation: "Con tipos literales, un error al teclear como \"verdee\" se detecta al escribir. Además, el editor te sugiere los valores posibles.",
    solution: "type Luz = \"verde\" | \"amarillo\" | \"rojo\";\n\nfunction siguienteLuz(luz: Luz): Luz {\n  if (luz === \"verde\") return \"amarillo\";\n  if (luz === \"amarillo\") return \"rojo\";\n  return \"verde\";\n}",
    typeTests: [
      { text: "Luz permite exactamente los tres colores", code: "const x: Igual<Luz, \"verde\" | \"amarillo\" | \"rojo\"> = true;" },
      { text: "Rechaza otro color", code: "siguienteLuz(\"azul\");", error: true },
      { text: "Devuelve Luz", code: "const x: Igual<ReturnType<typeof siguienteLuz>, Luz> = true;" }
    ],
    tests: [
      { args: ["verde"], expected: "amarillo" },
      { args: ["amarillo"], expected: "rojo" },
      { args: ["rojo"], expected: "verde" }
    ]
  },
  {
    id: "ts-figuras", title: "Área según la figura", topic: "Uniones discriminadas", difficulty: "Difícil",
    fn: "area",
    description: "Crea el tipo Figura: puede ser { tipo: \"circulo\", radio } o { tipo: \"rectangulo\", ancho, alto }, con medidas numéricas. Escribe area(figura). Para el círculo usa Math.PI * radio * radio.",
    example: "area({ tipo: \"rectangulo\", ancho: 2, alto: 3 }) // 6",
    starter: "// Crea aquí el tipo Figura\n\nfunction area(figura) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Es una unión de dos formas de objeto: type Figura = { ... } | { ... };",
      "La propiedad tipo tiene un valor literal distinto en cada forma: eso las distingue.",
      "Después de if (figura.tipo === \"circulo\"), TypeScript ya sabe que hay un radio."
    ],
    explanation: "Es una unión discriminada: una propiedad en común indica de qué forma se trata. Hace imposible crear un círculo con ancho o un rectángulo sin alto.",
    solution: "type Figura =\n  | { tipo: \"circulo\"; radio: number }\n  | { tipo: \"rectangulo\"; ancho: number; alto: number };\n\nfunction area(figura: Figura): number {\n  if (figura.tipo === \"circulo\") return Math.PI * figura.radio * figura.radio;\n  return figura.ancho * figura.alto;\n}",
    typeTests: [
      { text: "Acepta un círculo", code: "area({ tipo: \"circulo\", radio: 2 });" },
      { text: "Acepta un rectángulo", code: "area({ tipo: \"rectangulo\", ancho: 2, alto: 3 });" },
      { text: "Rechaza un círculo sin radio", code: "area({ tipo: \"circulo\" });", error: true },
      { text: "Rechaza un rectángulo sin alto", code: "area({ tipo: \"rectangulo\", ancho: 2 });", error: true },
      { text: "Rechaza un círculo con medidas de rectángulo", code: "area({ tipo: \"circulo\", ancho: 2, alto: 3 });", error: true },
      { text: "Rechaza una figura desconocida", code: "area({ tipo: \"triangulo\", ancho: 2, alto: 3 });", error: true }
    ],
    tests: [
      { args: [{ tipo: "rectangulo", ancho: 2, alto: 3 }], expected: 6 },
      { args: [{ tipo: "circulo", radio: 1 }], expected: Math.PI },
      { args: [{ tipo: "circulo", radio: 0 }], expected: 0 }
    ]
  },
  {
    id: "ts-primero", title: "El primero de cualquier lista", topic: "Genéricos", difficulty: "Media",
    fn: "primero",
    description: "Escribe primero(items), que devuelve el primer elemento de un array de cualquier tipo, o undefined si está vacío. El tipo del resultado tiene que ser el de los elementos: usa un genérico.",
    example: "primero([1, 2])     // 1, de tipo number | undefined\nprimero([\"a\", \"b\"]) // \"a\", de tipo string | undefined",
    starter: "function primero(items) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Un genérico es un tipo que se decide al llamar. Se declara entre < y >: function f<T>(...).",
      "Si los elementos son de tipo T, el array es T[].",
      "El resultado es un T, pero puede faltar: T | undefined."
    ],
    explanation: "T toma el tipo de lo que le pasas: con números, el resultado es un número; con textos, un texto. Con unknown[] también compilaría, pero el resultado sería desconocido y no podrías usarlo sin comprobarlo antes.",
    solution: "function primero<T>(items: T[]): T | undefined {\n  return items[0];\n}",
    typeTests: [
      { text: "Con números devuelve number | undefined", code: "const lista: number[] = [1];\nconst r = primero(lista);\nconst x: Igual<typeof r, number | undefined> = true;" },
      { text: "Con textos devuelve string | undefined", code: "const lista: string[] = [\"a\"];\nconst r = primero(lista);\nconst x: Igual<typeof r, string | undefined> = true;" },
      { text: "Rechaza algo que no es un array", code: "primero(5);", error: true }
    ],
    tests: [
      { args: [[1, 2]], expected: 1 },
      { args: [["a", "b"]], expected: "a" },
      { args: [[]], expected: undefined }
    ]
  },
  {
    id: "ts-obtener", title: "Leer una propiedad segura", topic: "Genéricos (keyof)", difficulty: "Difícil",
    fn: "obtener",
    description: "Escribe obtener(objeto, clave), que devuelve objeto[clave]. TypeScript tiene que rechazar una clave que no existe y conocer el tipo exacto del valor devuelto.",
    example: "const u = { nombre: \"Ana\", edad: 30 };\nobtener(u, \"edad\")  // 30, de tipo number\nobtener(u, \"email\") // error de tipos",
    starter: "function obtener(objeto, clave) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Hacen falta dos genéricos: uno para el objeto y otro para la clave.",
      "keyof T es la unión de las claves de T. Un genérico se limita con extends: <T, K extends keyof T>.",
      "El tipo del valor en esa clave se escribe T[K]."
    ],
    explanation: "K recuerda qué clave exacta pasaste, y T[K] busca su tipo. Si devolvieras T[keyof T], tendrías la mezcla de todos los tipos del objeto.",
    solution: "function obtener<T, K extends keyof T>(objeto: T, clave: K): T[K] {\n  return objeto[clave];\n}",
    typeTests: [
      { text: "La clave edad devuelve number", code: "const u = { nombre: \"Ana\", edad: 30 };\nconst r = obtener(u, \"edad\");\nconst x: Igual<typeof r, number> = true;" },
      { text: "La clave nombre devuelve string", code: "const u = { nombre: \"Ana\", edad: 30 };\nconst r = obtener(u, \"nombre\");\nconst x: Igual<typeof r, string> = true;" },
      { text: "Rechaza una clave que no existe", code: "obtener({ nombre: \"Ana\" }, \"email\");", error: true }
    ],
    tests: [
      { args: [{ nombre: "Ana", edad: 30 }, "edad"], expected: 30 },
      { args: [{ nombre: "Ana", edad: 30 }, "nombre"], expected: "Ana" }
    ]
  },
  {
    id: "ts-min-max", title: "Dos valores a la vez", topic: "Tuplas", difficulty: "Media",
    fn: "minMax",
    description: "Escribe minMax(numeros), que devuelve una tupla con el menor y el mayor: exactamente dos números. Puedes asumir que el array no está vacío.",
    example: "minMax([3, 9, 2]) // [2, 9]",
    starter: "function minMax(numeros) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "number[] es una lista de cualquier largo. Una tupla dice cuántos elementos hay y de qué tipo es cada uno.",
      "Una tupla de dos textos se escribe [string, string].",
      "Math.min(...numeros) y Math.max(...numeros) te dan los valores."
    ],
    explanation: "Con la tupla, TypeScript sabe que la posición 0 y la 1 existen, y rechaza la 2. Es lo que usa useState en React para devolver dos cosas.",
    solution: "function minMax(numeros: number[]): [number, number] {\n  return [Math.min(...numeros), Math.max(...numeros)];\n}",
    typeTests: [
      { text: "Devuelve una tupla de dos números", code: "const x: Igual<ReturnType<typeof minMax>, [number, number]> = true;" },
      { text: "Se puede desarmar en dos variables", code: "const [min, max] = minMax([1, 2]);\nconst resta: number = max - min;" },
      { text: "Rechaza leer una tercera posición", code: "minMax([1, 2])[2];", error: true }
    ],
    tests: [
      { args: [[3, 9, 2]], expected: [2, 9] },
      { args: [[5]], expected: [5, 5] },
      { args: [[-1, -7]], expected: [-7, -1] }
    ]
  },
  {
    id: "ts-estado", title: "Estados de un pedido", topic: "Enums", difficulty: "Media",
    fn: "estaCerrado",
    description: "Crea el enum Estado con Pendiente = \"PENDIENTE\", Enviado = \"ENVIADO\", Entregado = \"ENTREGADO\" y Cancelado = \"CANCELADO\". Escribe estaCerrado(estado): true si está entregado o cancelado.",
    example: "estaCerrado(Estado.Entregado) // true\nestaCerrado(Estado.Enviado)   // false",
    starter: "// Crea aquí el enum Estado\n\nfunction estaCerrado(estado) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Un enum agrupa constantes con nombre: enum Talle { Chico = \"S\", Grande = \"L\" }.",
      "El parámetro es de tipo Estado y la función devuelve boolean.",
      "Compara contra las constantes, no contra textos: estado === Estado.Entregado."
    ],
    explanation: "Un enum de textos solo acepta sus propias constantes: ni siquiera sirve escribir el texto igual. Eso evita errores, pero obliga a importarlo en todos lados. Por eso muchos prefieren una unión de textos, que además desaparece al ejecutar.",
    solution: "enum Estado {\n  Pendiente = \"PENDIENTE\",\n  Enviado = \"ENVIADO\",\n  Entregado = \"ENTREGADO\",\n  Cancelado = \"CANCELADO\"\n}\n\nfunction estaCerrado(estado: Estado): boolean {\n  return estado === Estado.Entregado || estado === Estado.Cancelado;\n}",
    typeTests: [
      { text: "Acepta las cuatro constantes", code: "[Estado.Pendiente, Estado.Enviado, Estado.Entregado, Estado.Cancelado].map(e => estaCerrado(e));" },
      { text: "Rechaza un texto suelto", code: "estaCerrado(\"ENTREGADO\");", error: true },
      { text: "Devuelve boolean", code: "const x: Igual<ReturnType<typeof estaCerrado>, boolean> = true;" }
    ],
    tests: [
      { args: ["ENTREGADO"], expected: true },
      { args: ["CANCELADO"], expected: true },
      { args: ["PENDIENTE"], expected: false },
      { args: ["ENVIADO"], expected: false }
    ]
  },
  {
    id: "ts-url", title: "Un parámetro opcional", topic: "Funciones", difficulty: "Fácil",
    fn: "crearUrl",
    description: "Escribe crearUrl(ruta, pagina). La página es un número opcional: si se pasa, agrega ?pagina=N; si no, devuelve la ruta sola.",
    example: "crearUrl(\"/libros\")    // \"/libros\"\ncrearUrl(\"/libros\", 2) // \"/libros?pagina=2\"",
    starter: "function crearUrl(ruta, pagina) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Un parámetro opcional lleva ? después del nombre: (a: string, b?: number).",
      "Adentro de la función, su tipo es number | undefined.",
      "Cuidado con if (pagina): la página 0 es un número válido, pero cuenta como falso."
    ],
    explanation: "El ? permite omitir el argumento y TypeScript te recuerda que puede ser undefined. Comparar con undefined evita el error clásico con el 0.",
    solution: "function crearUrl(ruta: string, pagina?: number): string {\n  if (pagina === undefined) return ruta;\n  return `${ruta}?pagina=${pagina}`;\n}",
    typeTests: [
      { text: "Se puede llamar sin página", code: "crearUrl(\"/libros\");" },
      { text: "Se puede llamar con página", code: "crearUrl(\"/libros\", 2);" },
      { text: "Rechaza una llamada sin ruta", code: "crearUrl();", error: true },
      { text: "Rechaza una página escrita como texto", code: "crearUrl(\"/libros\", \"2\");", error: true }
    ],
    tests: [
      { args: ["/libros"], expected: "/libros" },
      { args: ["/libros", 2], expected: "/libros?pagina=2" },
      { args: ["/libros", 0], expected: "/libros?pagina=0" }
    ]
  },
  {
    id: "ts-filtrar", title: "Tipar un callback", topic: "Funciones", difficulty: "Media",
    fn: "filtrar",
    description: "Escribe filtrar(numeros, criterio). criterio es una función que recibe un número y devuelve un booleano. Devuelve los números que lo cumplen.",
    example: "filtrar([1, 5, 8], n => n > 4) // [5, 8]",
    starter: "function filtrar(numeros, criterio) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "El tipo de una función se parece a una arrow function: (texto: string) => number.",
      "Para criterio: recibe un number y devuelve un boolean.",
      "Puedes usar numeros.filter(criterio), pero pásale solo el número: numeros.filter(n => criterio(n))."
    ],
    explanation: "Si describes qué recibe la función, quien la usa puede escribir n => n > 3 sin anotar nada: TypeScript ya sabe qué es n. El trabajo de escribir el tipo se hace una vez, en un solo lugar.",
    solution: "function filtrar(numeros: number[], criterio: (n: number) => boolean): number[] {\n  return numeros.filter(n => criterio(n));\n}",
    typeTests: [
      { text: "Acepta un criterio que devuelve boolean", code: "filtrar([1, 5], n => n > 4);" },
      { text: "Deduce que el parámetro es un número", code: "filtrar([1, 5], n => n.toFixed(0) === \"5\");" },
      { text: "Rechaza un criterio que devuelve texto", code: "filtrar([1, 5], n => \"si\");", error: true },
      { text: "Rechaza un criterio que espera textos", code: "filtrar([1, 5], (t: string) => t === \"a\");", error: true },
      { text: "Devuelve number[]", code: "const x: Igual<ReturnType<typeof filtrar>, number[]> = true;" }
    ],
    tests: [
      { run: "return filtrar([1, 5, 8], n => n > 4);", expected: [5, 8] },
      { run: "return filtrar([1, 2, 3, 4], n => n % 2 === 0);", expected: [2, 4] },
      { run: "return filtrar([], () => true);", expected: [] }
    ]
  },
  {
    id: "ts-actualizar", title: "Cambios parciales", topic: "Utility types (Partial)", difficulty: "Media",
    fn: "actualizar",
    description: "Escribe actualizar(usuario, cambios), que devuelve un Usuario nuevo con los cambios aplicados. cambios puede traer algunas propiedades de Usuario, todas o ninguna. No modifiques el original.",
    example: "actualizar({ id: 1, nombre: \"Ana\", activo: true }, { activo: false })\n// { id: 1, nombre: \"Ana\", activo: false }",
    starter: "interface Usuario {\n  id: number;\n  nombre: string;\n  activo: boolean;\n}\n\nfunction actualizar(usuario, cambios) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Existe un utility type que vuelve opcionales todas las propiedades de otro tipo.",
      "Es Partial<Usuario>.",
      "Con spread, lo último gana: { ...usuario, ...cambios }."
    ],
    rules: [{ type: "no-mutate", message: "No modifiques el usuario original: devuelve uno nuevo." }],
    explanation: "Partial se mantiene solo: si mañana Usuario tiene un campo más, cambios también lo acepta sin tocar esta función.",
    solution: "interface Usuario {\n  id: number;\n  nombre: string;\n  activo: boolean;\n}\n\nfunction actualizar(usuario: Usuario, cambios: Partial<Usuario>): Usuario {\n  return { ...usuario, ...cambios };\n}",
    typeTests: [
      { text: "Acepta un solo cambio", code: "actualizar({ id: 1, nombre: \"Ana\", activo: true }, { activo: false });" },
      { text: "Acepta un objeto sin cambios", code: "actualizar({ id: 1, nombre: \"Ana\", activo: true }, {});" },
      { text: "Rechaza una propiedad que no existe", code: "actualizar({ id: 1, nombre: \"Ana\", activo: true }, { email: \"a@b.c\" });", error: true },
      { text: "Rechaza un cambio de otro tipo", code: "actualizar({ id: 1, nombre: \"Ana\", activo: true }, { activo: \"no\" });", error: true },
      { text: "Rechaza un usuario incompleto", code: "actualizar({ id: 1 }, {});", error: true },
      { text: "Devuelve Usuario", code: "const x: Igual<ReturnType<typeof actualizar>, Usuario> = true;" }
    ],
    tests: [
      { args: [{ id: 1, nombre: "Ana", activo: true }, { activo: false }], expected: { id: 1, nombre: "Ana", activo: false } },
      { args: [{ id: 2, nombre: "Leo", activo: false }, {}], expected: { id: 2, nombre: "Leo", activo: false } }
    ]
  },
  {
    id: "ts-resumen", title: "Elegir propiedades", topic: "Utility types (Pick)", difficulty: "Media",
    fn: "resumir",
    description: "Crea el tipo Resumen a partir de Usuario, solo con id y nombre, usando Pick u Omit. Escribe resumir(usuario), que devuelve un objeto con esas dos propiedades y nada más.",
    example: "resumir({ id: 1, nombre: \"Ana\", clave: \"secreta\" }) // { id: 1, nombre: \"Ana\" }",
    starter: "interface Usuario {\n  id: number;\n  nombre: string;\n  clave: string;\n}\n\n// Crea aquí el tipo Resumen\n\nfunction resumir(usuario) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Pick<Tipo, \"a\" | \"b\"> se queda con esas propiedades; Omit<Tipo, \"c\"> quita las que digas.",
      "type Resumen = Pick<Usuario, ...>;",
      "Los tipos no borran datos al ejecutar: si devuelves usuario entero, la clave sigue ahí. Arma un objeto nuevo."
    ],
    explanation: "Los tipos desaparecen al ejecutar: ayudan a escribir, no filtran datos. Por eso hay que construir el objeto sin la clave.",
    solution: "interface Usuario {\n  id: number;\n  nombre: string;\n  clave: string;\n}\n\ntype Resumen = Pick<Usuario, \"id\" | \"nombre\">;\n\nfunction resumir(usuario: Usuario): Resumen {\n  return { id: usuario.id, nombre: usuario.nombre };\n}",
    rules: [{ type: "require", pattern: "\\b(Pick|Omit)\\s*<", message: "Crea Resumen con Pick u Omit." }],
    typeTests: [
      { text: "Resumen tiene solo id y nombre", code: "const r: Resumen = { id: 1, nombre: \"Ana\" };\nconst x: Igual<keyof Resumen, \"id\" | \"nombre\"> = true;" },
      { text: "resumir devuelve Resumen", code: "const x: Igual<ReturnType<typeof resumir>, Resumen> = true;" },
      { text: "No deja leer la clave del resumen", code: "resumir({ id: 1, nombre: \"Ana\", clave: \"x\" }).clave;", error: true },
      { text: "Rechaza un usuario sin clave", code: "resumir({ id: 1, nombre: \"Ana\" });", error: true }
    ],
    tests: [
      { args: [{ id: 1, nombre: "Ana", clave: "secreta" }], expected: { id: 1, nombre: "Ana" } },
      { args: [{ id: 9, nombre: "Leo", clave: "" }], expected: { id: 9, nombre: "Leo" } }
    ]
  },
  {
    id: "ts-contar", title: "Un diccionario tipado", topic: "Utility types (Record)", difficulty: "Media",
    fn: "contar",
    description: "Escribe contar(palabras), que devuelve cuántas veces aparece cada palabra. El resultado es un diccionario de texto a número: usa Record.",
    example: "contar([\"sol\", \"mar\", \"sol\"]) // { sol: 2, mar: 1 }",
    starter: "function contar(palabras) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Record<Clave, Valor> describe un objeto usado como diccionario.",
      "Una variable que empieza como {} necesita su tipo: const conteo: Record<string, number> = {};",
      "La primera vez que aparece una palabra, su valor es undefined: usa (conteo[p] ?? 0) + 1."
    ],
    explanation: "Sin el tipo, {} sería un objeto vacío y TypeScript no dejaría agregarle claves. Record sirve cuando las claves solo se conocen al ejecutar.",
    solution: "function contar(palabras: string[]): Record<string, number> {\n  const conteo: Record<string, number> = {};\n  for (const p of palabras) {\n    conteo[p] = (conteo[p] ?? 0) + 1;\n  }\n  return conteo;\n}",
    typeTests: [
      { text: "Acepta un array de textos", code: "contar([\"a\"]);" },
      { text: "Rechaza un array de números", code: "contar([1, 2]);", error: true },
      { text: "Los valores son números", code: "const n: number = contar([\"a\"])[\"a\"];\nconst x: Igual<ReturnType<typeof contar>, Record<string, number>> = true;" }
    ],
    tests: [
      { args: [["sol", "mar", "sol"]], expected: { sol: 2, mar: 1 } },
      { args: [[]], expected: {} }
    ]
  },
  {
    id: "ts-guard", title: "Una función que estrecha el tipo", topic: "Type guards", difficulty: "Media",
    fn: "esTexto",
    description: "Escribe esTexto(valor), que recibe cualquier cosa y devuelve true si es un string. Después de comprobarlo con if (esTexto(x)), TypeScript debe saber que x es string.",
    example: "const dato: unknown = \"hola\";\nif (esTexto(dato)) dato.toUpperCase(); // permitido",
    starter: "function esTexto(valor) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Para \"cualquier cosa\" usa unknown, no any: obliga a comprobar antes de usar.",
      "Si devuelves boolean, TypeScript no relaciona el resultado con el tipo del valor.",
      "El tipo de retorno especial se escribe valor is string."
    ],
    explanation: "valor is string es un predicado de tipo: le promete a TypeScript que, si la función devuelve true, el valor es un string. La promesa la cumples tú: si el código miente, el tipo también.",
    solution: "function esTexto(valor: unknown): valor is string {\n  return typeof valor === \"string\";\n}",
    typeTests: [
      { text: "Acepta cualquier valor", code: "esTexto(1); esTexto(null); esTexto({});" },
      { text: "Después de comprobar, el valor es string", code: "const d = null as unknown;\nif (esTexto(d)) {\n  const x: Igual<typeof d, string> = true;\n}" },
      { text: "Sin comprobar, no deja usarlo como texto", code: "const d = null as unknown;\nd.toUpperCase();", error: true }
    ],
    tests: [
      { args: ["hola"], expected: true },
      { args: [""], expected: true },
      { args: [5], expected: false },
      { args: [null], expected: false }
    ]
  },
  {
    id: "ts-exhaustivo", title: "Que no falte ningún caso", topic: "Type guards (never)", difficulty: "Difícil",
    fn: "precio",
    description: "Dado el tipo Plan, escribe precio(plan): 0 para gratis, 10 para mensual y meses * 8 para anual. Usa un switch y, en default, asigna plan a una variable de tipo never: así, si alguien agrega un plan nuevo, TypeScript avisa.",
    example: "precio({ tipo: \"mensual\" })          // 10\nprecio({ tipo: \"anual\", meses: 12 }) // 96",
    starter: "type Plan =\n  | { tipo: \"gratis\" }\n  | { tipo: \"mensual\" }\n  | { tipo: \"anual\"; meses: number };\n\nfunction precio(plan) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Usa switch (plan.tipo): dentro de cada case, TypeScript sabe qué forma tiene plan.",
      "never es el tipo de lo que no puede ocurrir. Si ya cubriste todos los casos, en default plan es never.",
      "En default: const nunca: never = plan; return nunca;"
    ],
    rules: [{ type: "require", pattern: ":\\s*never\\b", message: "Comprueba en default que no falte ningún caso, con una variable de tipo never." }],
    explanation: "Si mañana se agrega { tipo: \"semanal\" }, la asignación a never deja de compilar y señala justo dónde falta el caso. El compilador se convierte en tu lista de pendientes.",
    solution: "type Plan =\n  | { tipo: \"gratis\" }\n  | { tipo: \"mensual\" }\n  | { tipo: \"anual\"; meses: number };\n\nfunction precio(plan: Plan): number {\n  switch (plan.tipo) {\n    case \"gratis\":\n      return 0;\n    case \"mensual\":\n      return 10;\n    case \"anual\":\n      return plan.meses * 8;\n    default: {\n      const nunca: never = plan;\n      return nunca;\n    }\n  }\n}",
    typeTests: [
      { text: "Acepta los tres planes", code: "precio({ tipo: \"gratis\" }); precio({ tipo: \"mensual\" }); precio({ tipo: \"anual\", meses: 1 });" },
      { text: "Rechaza un plan anual sin meses", code: "precio({ tipo: \"anual\" });", error: true },
      { text: "Rechaza un plan desconocido", code: "precio({ tipo: \"semanal\" });", error: true },
      { text: "Devuelve number", code: "const x: Igual<ReturnType<typeof precio>, number> = true;" }
    ],
    tests: [
      { args: [{ tipo: "gratis" }], expected: 0 },
      { args: [{ tipo: "mensual" }], expected: 10 },
      { args: [{ tipo: "anual", meses: 12 }], expected: 96 }
    ]
  },
  {
    id: "ts-clase", title: "Una clase con tipos", topic: "Clases", difficulty: "Media",
    fn: "Contador",
    description: "Escribe la clase Contador. El constructor recibe un inicio opcional (0 por defecto). sumar(n) aumenta el valor y devuelve el nuevo; n es opcional y vale 1. La propiedad valor se puede leer desde fuera, pero no modificar.",
    example: "const c = new Contador(5);\nc.sumar();  // 6\nc.sumar(4); // 10\nc.valor = 0; // error de tipos",
    starter: "class Contador {\n  // Tu código aquí\n}\n",
    hints: [
      "Los campos se declaran con su tipo antes del constructor: private cuenta: number;",
      "private impide usar el campo fuera de la clase. Un getter permite leerlo: get valor(): number { ... }.",
      "Si hay getter y no setter, TypeScript trata la propiedad como de solo lectura."
    ],
    explanation: "private existe solo para TypeScript: al ejecutar, el campo es normal. Si necesitas protección real, usa #cuenta, que sí es privado en JavaScript.",
    solution: "class Contador {\n  private cuenta: number;\n\n  constructor(inicio: number = 0) {\n    this.cuenta = inicio;\n  }\n\n  get valor(): number {\n    return this.cuenta;\n  }\n\n  sumar(n: number = 1): number {\n    this.cuenta += n;\n    return this.cuenta;\n  }\n}",
    typeTests: [
      { text: "Se crea con o sin inicio", code: "new Contador(); new Contador(5);" },
      { text: "Rechaza un inicio que no es número", code: "new Contador(\"5\");", error: true },
      { text: "No deja modificar valor desde fuera", code: "new Contador().valor = 3;", error: true },
      { text: "sumar devuelve number", code: "const x: Igual<ReturnType<Contador[\"sumar\"]>, number> = true;" }
    ],
    tests: [
      { run: "const c = new Contador(5);\nreturn [c.sumar(), c.sumar(4), c.valor];", expected: [6, 10, 10] },
      { run: "const c = new Contador();\nreturn [c.valor, c.sumar()];", expected: [0, 1] }
    ]
  },
  {
    id: "ts-implements", title: "Cumplir un contrato", topic: "Clases (implements)", difficulty: "Difícil",
    fn: "Memoria",
    description: "Dada la interfaz Almacen<T>, escribe la clase genérica Memoria<T>, que la implementa guardando los datos en un Map. leer devuelve undefined si la clave no existe.",
    example: "const m = new Memoria<number>();\nm.guardar(\"a\", 1);\nm.leer(\"a\"); // 1\nm.guardar(\"b\", \"x\"); // error de tipos",
    starter: "interface Almacen<T> {\n  guardar(clave: string, valor: T): void;\n  leer(clave: string): T | undefined;\n  readonly cantidad: number;\n}\n\n// Escribe aquí la clase Memoria\n",
    hints: [
      "Una clase genérica se declara con class Memoria<T>, y T se usa dentro como un tipo más.",
      "implements Almacen<T> hace que TypeScript revise que no falte nada del contrato.",
      "Los datos van en un campo privado: private datos = new Map<string, T>(); y cantidad puede ser un getter."
    ],
    rules: [{ type: "require", pattern: "implements\\s+Almacen", message: "Declara que la clase implementa Almacen<T>." }],
    explanation: "Quien use un Almacen no necesita saber cómo guarda los datos. Mañana puedes crear otra clase que use una base de datos y el resto del código no cambia.",
    solution: "interface Almacen<T> {\n  guardar(clave: string, valor: T): void;\n  leer(clave: string): T | undefined;\n  readonly cantidad: number;\n}\n\nclass Memoria<T> implements Almacen<T> {\n  private datos = new Map<string, T>();\n\n  guardar(clave: string, valor: T): void {\n    this.datos.set(clave, valor);\n  }\n\n  leer(clave: string): T | undefined {\n    return this.datos.get(clave);\n  }\n\n  get cantidad(): number {\n    return this.datos.size;\n  }\n}",
    typeTests: [
      { text: "Se puede usar donde se pide un Almacen", code: "const a: Almacen<number> = new Memoria<number>();" },
      { text: "leer devuelve el tipo guardado o undefined", code: "const m = new Memoria<number>();\nconst v = m.leer(\"a\");\nconst x: Igual<typeof v, number | undefined> = true;" },
      { text: "Rechaza guardar otro tipo", code: "new Memoria<number>().guardar(\"a\", \"x\");", error: true }
    ],
    tests: [
      { run: "const m = new Memoria();\nm.guardar(\"a\", 1);\nm.guardar(\"b\", 2);\nreturn [m.leer(\"a\"), m.cantidad];", expected: [1, 2] },
      { run: "const m = new Memoria();\nreturn [m.leer(\"z\") === undefined, m.cantidad];", expected: [true, 0] },
      { run: "const m = new Memoria();\nm.guardar(\"a\", 1);\nm.guardar(\"a\", 5);\nreturn [m.leer(\"a\"), m.cantidad];", expected: [5, 1] }
    ]
  },
  {
    id: "ts-activos", title: "Listas de objetos", topic: "Tipos básicos", difficulty: "Fácil",
    fn: "nombresActivos",
    description: "Escribe nombresActivos(usuarios), que recibe un array de objetos con nombre (texto) y activo (booleano), y devuelve los nombres de los activos.",
    example: "nombresActivos([{ nombre: \"Ana\", activo: true }, { nombre: \"Leo\", activo: false }])\n// [\"Ana\"]",
    starter: "function nombresActivos(usuarios) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "El tipo de un objeto se puede escribir en el lugar: { nombre: string; ... }.",
      "Un array de algo lleva corchetes después: tipo[].",
      "El parámetro es { nombre: string; activo: boolean }[] y lo que devuelves es una lista de textos."
    ],
    explanation: "El tipo se escribe una sola vez, en el parámetro. A partir de ahí TypeScript sabe qué hay en cada usuario dentro de filter y map, y te avisa si pides una propiedad que no existe.",
    solution: "function nombresActivos(usuarios: { nombre: string; activo: boolean }[]): string[] {\n  return usuarios.filter(u => u.activo).map(u => u.nombre);\n}",
    typeTests: [
      { text: "Acepta una lista de usuarios", code: "nombresActivos([{ nombre: \"Ana\", activo: true }]);" },
      { text: "Devuelve una lista de textos", code: "const x: Igual<ReturnType<typeof nombresActivos>, string[]> = true;" },
      { text: "Rechaza un usuario sin activo", code: "nombresActivos([{ nombre: \"Ana\" }]);", error: true },
      { text: "Rechaza activo escrito como texto", code: "nombresActivos([{ nombre: \"Ana\", activo: \"sí\" }]);", error: true }
    ],
    tests: [
      { args: [[{"nombre": "Ana", "activo": true}, {"nombre": "Leo", "activo": false}]], expected: ["Ana"] },
      { args: [[]], expected: [] },
      { args: [[{"nombre": "B", "activo": true}, {"nombre": "C", "activo": true}]], expected: ["B", "C"] }
    ]
  },
  {
    id: "ts-solo-lectura", title: "Un punto que no cambia", topic: "Interfaces", difficulty: "Media",
    fn: "mover",
    description: "Crea la interfaz Punto con x e y numéricos y de solo lectura. Escribe mover(punto, dx, dy), que devuelve un Punto nuevo desplazado.",
    example: "mover({ x: 1, y: 2 }, 3, -1) // { x: 4, y: 1 }",
    starter: "interface Punto {\n  // Completa\n}\n\nfunction mover(punto, dx, dy) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "readonly va delante del nombre de la propiedad.",
      "Si no puedes cambiar el punto, crea otro.",
      "Devuelve un objeto literal con las dos coordenadas ya sumadas."
    ],
    explanation: "readonly solo existe mientras escribes: al ejecutar, nada impide el cambio. Sirve para que el editor te avise a tiempo. Devolver un objeto nuevo es lo que de verdad protege a quien tenga el original.",
    solution: "interface Punto {\n  readonly x: number;\n  readonly y: number;\n}\n\nfunction mover(punto: Punto, dx: number, dy: number): Punto {\n  return { x: punto.x + dx, y: punto.y + dy };\n}",
    typeTests: [
      { text: "Devuelve un Punto", code: "const x: Igual<ReturnType<typeof mover>, Punto> = true;" },
      { text: "No deja cambiar x", code: "const p: Punto = { x: 1, y: 2 };\np.x = 5;", error: true },
      { text: "No deja cambiar y", code: "const p: Punto = { x: 1, y: 2 };\np.y = 5;", error: true },
      { text: "Rechaza un punto incompleto", code: "mover({ x: 1 }, 1, 1);", error: true }
    ],
    tests: [
      { args: [{"x": 1, "y": 2}, 3, -1], expected: {"x": 4, "y": 1} },
      { args: [{"x": 0, "y": 0}, 0, 0], expected: {"x": 0, "y": 0} },
      { run: "const p = { x: 1, y: 1 };\nmover(p, 5, 5);\nreturn p;", expected: {"x": 1, "y": 1} }
    ]
  },
  {
    id: "ts-resultado", title: "Éxito o error", topic: "Uniones", difficulty: "Difícil",
    fn: "leerPrecio",
    description: "Crea el tipo Resultado: { ok: true, valor } con un número, o { ok: false, error } con un texto. Escribe leerPrecio(texto): si el texto es un número de 0 o más, devuelve el éxito; si no, el error \"Precio inválido\". Un texto vacío es inválido.",
    example: "leerPrecio(\"12.5\") // { ok: true, valor: 12.5 }\nleerPrecio(\"gratis\") // { ok: false, error: \"Precio inválido\" }",
    starter: "type Resultado = unknown; // Complétalo\n\nfunction leerPrecio(texto: string): Resultado {\n  // Tu código aquí\n}\n",
    hints: [
      "Une dos formas de objeto con |. El campo ok las distingue.",
      "Los valores true y false también son tipos: ok: true.",
      "Number(\"\") da 0: comprueba el texto vacío antes. Con NaN, la comparación >= 0 es falsa."
    ],
    explanation: "Es una unión discriminada: al comprobar ok, TypeScript sabe si hay valor o error, y no deja leer el que no corresponde.",
    solution: "type Resultado = { ok: true; valor: number } | { ok: false; error: string };\n\nfunction leerPrecio(texto: string): Resultado {\n  const valor = Number(texto);\n  if (texto.trim() === \"\" || !(valor >= 0)) return { ok: false, error: \"Precio inválido\" };\n  return { ok: true, valor };\n}",
    typeTests: [
      { text: "Con ok en true, hay valor", code: "const r = leerPrecio(\"1\");\nif (r.ok) {\n  const x: Igual<typeof r.valor, number> = true;\n}" },
      { text: "Con ok en false, hay error", code: "const r = leerPrecio(\"1\");\nif (!r.ok) {\n  const x: Igual<typeof r.error, string> = true;\n}" },
      { text: "Sin comprobar ok, no deja leer valor", code: "leerPrecio(\"1\").valor;", error: true },
      { text: "Un éxito no lleva error", code: "const r: Resultado = { ok: true, error: \"x\" };", error: true }
    ],
    tests: [
      { args: ["12.5"], expected: {"ok": true, "valor": 12.5} },
      { args: ["gratis"], expected: {"ok": false, "error": "Precio inválido"} },
      { args: ["0"], expected: {"ok": true, "valor": 0} },
      { args: [""], expected: {"ok": false, "error": "Precio inválido"} },
      { args: ["-3"], expected: {"ok": false, "error": "Precio inválido"} }
    ]
  },
  {
    id: "ts-etiquetas", title: "Cantidad libre de argumentos", topic: "Funciones", difficulty: "Media",
    fn: "unirEtiquetas",
    description: "Escribe unirEtiquetas(separador, ...etiquetas): un texto y después cualquier cantidad de textos. Devuelve las etiquetas unidas por el separador, sin las vacías.",
    example: "unirEtiquetas(\", \", \"js\", \"\", \"ts\") // \"js, ts\"\nunirEtiquetas(\"-\")                  // \"\"",
    starter: "function unirEtiquetas(separador, ...etiquetas) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Dentro de la función, los argumentos restantes son un array.",
      "Su tipo es, por lo tanto, el de un array de textos.",
      "Quita las vacías con filter y une con join."
    ],
    explanation: "Un parámetro rest se escribe con el tipo del array completo: ...etiquetas: string[]. Quien llama los pasa sueltos y TypeScript revisa cada uno.",
    solution: "function unirEtiquetas(separador: string, ...etiquetas: string[]): string {\n  return etiquetas.filter(e => e !== \"\").join(separador);\n}",
    typeTests: [
      { text: "Acepta varias etiquetas", code: "unirEtiquetas(\", \", \"a\", \"b\", \"c\");" },
      { text: "Acepta ninguna", code: "unirEtiquetas(\"-\");" },
      { text: "Rechaza un número entre las etiquetas", code: "unirEtiquetas(\"-\", \"a\", 2);", error: true },
      { text: "Rechaza un array sin repartir", code: "unirEtiquetas(\"-\", [\"a\", \"b\"]);", error: true }
    ],
    tests: [
      { args: [", ", "js", "", "ts"], expected: "js, ts" },
      { args: ["-"], expected: "" },
      { args: ["-", "a"], expected: "a" },
      { args: ["-", "a", "b", "c"], expected: "a-b-c" }
    ]
  },
  {
    id: "ts-tallas", title: "Un tipo a partir de una lista", topic: "Tuplas y constantes", difficulty: "Media",
    fn: "esTalla",
    description: "Dada la constante TALLAS, crea el tipo Talla a partir de ella, sin repetir los textos. Escribe esTalla(texto), que devuelve true si es una de las tallas y hace que TypeScript lo trate como Talla.",
    example: "esTalla(\"M\")   // true\nesTalla(\"XXL\") // false",
    starter: "const TALLAS = [\"S\", \"M\", \"L\"] as const;\ntype Talla = string; // Dedúcelo de TALLAS\n\nfunction esTalla(texto: string) {\n  // Tu código aquí\n}\n",
    hints: [
      "as const convierte la lista en una tupla de textos literales.",
      "typeof TALLAS es el tipo de la lista; con [number] pides el de sus elementos.",
      "El retorno es un predicado, texto is Talla. Para comparar, some funciona sin conversiones."
    ],
    rules: [{ type: "require", pattern: "typeof\\s+TALLAS", message: "Deduce Talla de la constante TALLAS." }],
    explanation: "La lista queda como única fuente: si agregas una talla, el tipo cambia solo. (typeof TALLAS)[number] es la unión de sus elementos.",
    solution: "const TALLAS = [\"S\", \"M\", \"L\"] as const;\ntype Talla = (typeof TALLAS)[number];\n\nfunction esTalla(texto: string): texto is Talla {\n  return TALLAS.some(t => t === texto);\n}",
    typeTests: [
      { text: "Talla es \"S\", \"M\" o \"L\"", code: "const x: Igual<Talla, \"S\" | \"M\" | \"L\"> = true;" },
      { text: "Después de comprobar, es una Talla", code: "const t = \"M\" as string;\nif (esTalla(t)) {\n  const x: Igual<typeof t, Talla> = true;\n}" },
      { text: "Rechaza una talla que no existe", code: "const t: Talla = \"XXL\";", error: true }
    ],
    tests: [
      { args: ["M"], expected: true },
      { args: ["XXL"], expected: false },
      { args: [""], expected: false },
      { args: ["m"], expected: false },
      { args: ["L"], expected: true }
    ]
  },
  {
    id: "ts-agrupar", title: "Agrupar cualquier cosa", topic: "Genéricos", difficulty: "Difícil",
    fn: "agrupar",
    description: "Escribe agrupar(items, clave), que sirve para arrays de cualquier tipo. clave es una función que recibe un elemento y devuelve un texto. Devuelve un objeto con un array de elementos por cada clave.",
    example: "agrupar([\"sol\", \"mar\", \"luna\"], p => String(p.length))\n// { \"3\": [\"sol\", \"mar\"], \"4\": [\"luna\"] }",
    starter: "function agrupar(items, clave) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "El tipo de los elementos es un parámetro: function agrupar<T>(...).",
      "La función clave recibe un T y devuelve string.",
      "El resultado es un Record de texto a T[]. Crea cada grupo la primera vez que aparece su clave."
    ],
    explanation: "T une las tres partes: lo que entra, lo que recibe la función y lo que sale. TypeScript lo deduce del primer argumento.",
    solution: "function agrupar<T>(items: T[], clave: (item: T) => string): Record<string, T[]> {\n  const grupos: Record<string, T[]> = {};\n  for (const item of items) {\n    const k = clave(item);\n    (grupos[k] ??= []).push(item);\n  }\n  return grupos;\n}",
    typeTests: [
      { text: "Conserva el tipo de los elementos", code: "const g = agrupar([{ n: 1 }], x => \"a\");\nconst x: Igual<typeof g, Record<string, { n: number }[]>> = true;" },
      { text: "La función conoce el elemento", code: "agrupar([1, 2], n => n.toFixed(1));" },
      { text: "Rechaza usar una propiedad que no existe", code: "agrupar([1, 2], n => n.nombre);", error: true },
      { text: "Rechaza una clave que no es texto", code: "agrupar([1, 2], n => n);", error: true }
    ],
    tests: [
      { run: "return agrupar([\"sol\", \"mar\", \"luna\"], p => String(p.length));", expected: {"3": ["sol", "mar"], "4": ["luna"]} },
      { run: "return agrupar([], () => \"x\");", expected: {} },
      { run: "return agrupar([1, 2, 3], n => (n % 2 ? \"impar\" : \"par\"));", expected: {"impar": [1, 3], "par": [2]} }
    ]
  },
  {
    id: "ts-desconocido", title: "Datos que vienen de fuera", topic: "Type guards", difficulty: "Difícil",
    fn: "leerEdad",
    description: "Escribe leerEdad(dato), que recibe un valor desconocido. Si es un objeto con una propiedad edad numérica, la devuelve; en cualquier otro caso devuelve null. No uses as.",
    example: "leerEdad({ edad: 30 })   // 30\nleerEdad({ edad: \"30\" }) // null",
    starter: "function leerEdad(dato) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "unknown obliga a comprobar antes de usar.",
      "typeof null también es \"object\": descártalo aparte.",
      "Con \"edad\" in dato, TypeScript aprende que la propiedad existe; falta comprobar que sea un número."
    ],
    rules: [{ type: "forbid", pattern: "\\bas\\b", message: "No uses as: comprueba el valor." }],
    explanation: "unknown obliga a preguntar antes de usar. Cada comprobación descarta posibilidades: es un objeto, no es null, tiene edad y es un número. Es la forma segura de leer lo que responde una API, que puede traer cualquier cosa.",
    solution: "function leerEdad(dato: unknown): number | null {\n  if (typeof dato === \"object\" && dato !== null && \"edad\" in dato && typeof dato.edad === \"number\") {\n    return dato.edad;\n  }\n  return null;\n}",
    typeTests: [
      { text: "Acepta cualquier valor", code: "leerEdad(1); leerEdad(null); leerEdad({ edad: 1 });" },
      { text: "Devuelve number o null", code: "const x: Igual<ReturnType<typeof leerEdad>, number | null> = true;" },
      { text: "No deja sumar sin descartar null", code: "leerEdad({}) + 1;", error: true }
    ],
    tests: [
      { args: [{"edad": 30}], expected: 30 },
      { args: [{"edad": "30"}], expected: null },
      { args: [null], expected: null },
      { args: [{}], expected: null },
      { args: [{"edad": 0}], expected: 0 },
      { args: ["edad"], expected: null }
    ]
  },
  {
    id: "ts-abstracta", title: "Una clase a medias", topic: "Clases", difficulty: "Media",
    fn: "Cuadrado",
    description: "Completa la clase abstracta Figura con el método abstracto area(), que devuelve un número. Escribe Cuadrado, que la extiende, recibe lado y calcula su área. describir() ya está hecho.",
    example: "new Cuadrado(3).describir() // \"Área: 9\"",
    starter: "abstract class Figura {\n  // Declara area()\n\n  describir(): string {\n    return \"Área: \" + this.area();\n  }\n}\n\nclass Cuadrado {\n  // Tu código aquí\n}\n",
    hints: [
      "Un método abstracto se declara sin cuerpo: solo la firma, con abstract delante.",
      "La clase hija llama a super() antes de usar this.",
      "constructor(private lado: number) guarda el parámetro como propiedad sin escribir más."
    ],
    explanation: "La clase abstracta define qué falta y aprovecha lo común. No se puede crear con new, y TypeScript exige que cada hija complete lo abstracto.",
    solution: "abstract class Figura {\n  abstract area(): number;\n\n  describir(): string {\n    return \"Área: \" + this.area();\n  }\n}\n\nclass Cuadrado extends Figura {\n  constructor(private lado: number) {\n    super();\n  }\n\n  area(): number {\n    return this.lado * this.lado;\n  }\n}",
    typeTests: [
      { text: "Un Cuadrado es una Figura", code: "const f: Figura = new Cuadrado(2);" },
      { text: "No deja crear una Figura suelta", code: "new Figura();", error: true },
      { text: "Exige completar area()", code: "class Vacia extends Figura {}", error: true },
      { text: "Rechaza un lado que no es número", code: "new Cuadrado(\"3\");", error: true }
    ],
    tests: [
      { run: "return new Cuadrado(3).describir();", expected: "Área: 9" },
      { run: "return new Cuadrado(1.5).area();", expected: 2.25 },
      { run: "return [new Cuadrado(1).area(), new Cuadrado(2).area()];", expected: [1, 4] }
    ]
  },
  {
    id: "ts-publico", title: "Sin la contraseña", topic: "Utility types", difficulty: "Media",
    fn: "hacerPublico",
    description: "Crea el tipo UsuarioPublico a partir de Usuario, con todo menos clave, usando Omit. Escribe hacerPublico(usuario), que devuelve un objeto nuevo sin esa propiedad.",
    example: "hacerPublico({ id: 1, nombre: \"Ana\", clave: \"x\" }) // { id: 1, nombre: \"Ana\" }",
    starter: "interface Usuario {\n  id: number;\n  nombre: string;\n  clave: string;\n}\n\ntype UsuarioPublico = Usuario; // Quita clave\n\nfunction hacerPublico(usuario: Usuario): UsuarioPublico {\n  // Tu código aquí\n}\n",
    hints: [
      "Omit recibe el tipo original y el nombre de lo que quieres quitar.",
      "El tipo no borra nada por sí solo: el objeto también tiene que perder la propiedad.",
      "Con destructuring puedes separar clave y juntar lo demás: { clave, ...publico }."
    ],
    explanation: "Omit cambia el tipo, no los datos. Si devolvieras el mismo objeto, compilaría igual, pero la contraseña seguiría viajando.",
    solution: "interface Usuario {\n  id: number;\n  nombre: string;\n  clave: string;\n}\n\ntype UsuarioPublico = Omit<Usuario, \"clave\">;\n\nfunction hacerPublico(usuario: Usuario): UsuarioPublico {\n  const { clave, ...publico } = usuario;\n  return publico;\n}",
    typeTests: [
      { text: "Conserva id y nombre", code: "const u: UsuarioPublico = { id: 1, nombre: \"Ana\" };" },
      { text: "No deja leer clave", code: "hacerPublico({ id: 1, nombre: \"Ana\", clave: \"x\" }).clave;", error: true },
      { text: "Exige un usuario completo", code: "hacerPublico({ id: 1, nombre: \"Ana\" });", error: true }
    ],
    tests: [
      { args: [{"id": 1, "nombre": "Ana", "clave": "x"}], expected: {"id": 1, "nombre": "Ana"} },
      { run: "return \"clave\" in hacerPublico({ id: 2, nombre: \"Leo\", clave: \"y\" });", expected: false },
      { run: "const u = { id: 3, nombre: \"Bia\", clave: \"z\" };\nhacerPublico(u);\nreturn u.clave;", expected: "z" }
    ]
  },
  {
    id: "ts-inventario", title: "Un diccionario con tipos", topic: "Objetos", difficulty: "Fácil",
    fn: "inventario",
    description: "Escribe inventario(entradas), que recibe un array de pares [producto, cantidad] y devuelve un objeto con el total de cada producto. El tipo de retorno tiene que decir que las claves son textos y los valores, números.",
    example: "inventario([[\"pan\", 2], [\"miel\", 1], [\"pan\", 3]])\n// { pan: 5, miel: 1 }",
    starter: "function inventario(entradas) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Un par es una tupla: [string, number]. Un array de pares, [string, number][].",
      "El diccionario se escribe Record<string, number>.",
      "La primera vez que aparece un producto no hay nada: usa (total[producto] ?? 0) + cantidad."
    ],
    explanation: "Con Record<string, number> TypeScript sabe que cualquier clave da un número, y no te deja guardar un texto por error. El ?? 0 cubre lo que el tipo no dice: que la clave puede no estar todavía.",
    solution: "function inventario(entradas: [string, number][]): Record<string, number> {\n  const total: Record<string, number> = {};\n  for (const [producto, cantidad] of entradas) {\n    total[producto] = (total[producto] ?? 0) + cantidad;\n  }\n  return total;\n}",
    typeTests: [
      { text: "Acepta pares de texto y número", code: "inventario([[\"pan\", 2]]);" },
      { text: "Rechaza una cantidad escrita como texto", code: "inventario([[\"pan\", \"2\"]]);", error: true },
      { text: "Devuelve un diccionario de números", code: "const x: Igual<ReturnType<typeof inventario>, Record<string, number>> = true;" }
    ],
    tests: [
      { args: [[["pan",2],["miel",1],["pan",3]]], expected: {"pan":5,"miel":1} },
      { args: [[]], expected: {} },
      { args: [[["sal",0]]], expected: {"sal":0} }
    ]
  },
  {
    id: "ts-combinar", title: "Juntar dos objetos", topic: "Objetos", difficulty: "Media",
    fn: "combinar",
    description: "Escribe combinar(a, b), que devuelve un objeto nuevo con las propiedades de los dos. Si una se repite, gana la de b. El tipo del resultado tiene que tener todo lo de a y todo lo de b.",
    example: "const r = combinar({ nombre: \"Ana\" }, { edad: 30 });\nr.nombre // string\nr.edad   // number",
    starter: "function combinar(a, b) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Hacen falta dos genéricos, uno por cada objeto: <A, B>.",
      "Limítalos a objetos: <A extends object, B extends object>.",
      "Lo que tiene todo de los dos es A & B."
    ],
    explanation: "Con un genérico por objeto, TypeScript recuerda qué tenía cada uno. A & B es una simplificación: si la misma propiedad tiene tipos distintos en los dos, el resultado no es exacto. Para eso sería Omit<A, keyof B> & B.",
    solution: "function combinar<A extends object, B extends object>(a: A, b: B): A & B {\n  return { ...a, ...b };\n}",
    typeTests: [
      { text: "Conserva lo de los dos", code: "const r = combinar({ nombre: \"Ana\" }, { edad: 30 });\nr.nombre.toUpperCase();\nr.edad.toFixed();" },
      { text: "No inventa propiedades", code: "combinar({ a: 1 }, { b: 2 }).c;", error: true },
      { text: "Rechaza lo que no es un objeto", code: "combinar({ a: 1 }, 5);", error: true }
    ],
    tests: [
      { args: [{"nombre":"Ana"},{"edad":30}], expected: {"nombre":"Ana","edad":30} },
      { args: [{"a":1,"b":1},{"b":2}], expected: {"a":1,"b":2} },
      { args: [{},{"x":0}], expected: {"x":0} }
    ]
  },
  {
    id: "ts-ordenar-por", title: "Ordenar por una propiedad", topic: "keyof y as const", difficulty: "Media",
    fn: "ordenarPor",
    description: "Escribe ordenarPor(items, clave), que devuelve un array nuevo ordenado de menor a mayor según esa propiedad. TypeScript tiene que rechazar una clave que no existe.",
    example: "const p = [{ nombre: \"Pan\", precio: 5 }, { nombre: \"Sal\", precio: 2 }];\nordenarPor(p, \"precio\") // Sal, Pan\nordenarPor(p, \"peso\")   // error de tipos",
    starter: "function ordenarPor(items, clave) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Un genérico para el elemento: <T>(items: T[], clave: keyof T): T[].",
      "No cambies el array que recibes: [...items].sort(...) o items.toSorted(...).",
      "Para que sirva con textos y números, compara con < y >: a[clave] < b[clave] ? -1 : a[clave] > b[clave] ? 1 : 0."
    ],
    explanation: "keyof T cambia con cada llamada: con productos acepta nombre y precio; con personas, otra cosa. El editor hasta te las sugiere mientras escribes.",
    solution: "function ordenarPor<T>(items: T[], clave: keyof T): T[] {\n  return [...items].sort((a, b) =>\n    a[clave] < b[clave] ? -1 : a[clave] > b[clave] ? 1 : 0);\n}",
    typeTests: [
      { text: "Acepta una clave que existe", code: "ordenarPor([{ nombre: \"Pan\", precio: 5 }], \"precio\");" },
      { text: "Rechaza una que no existe", code: "ordenarPor([{ nombre: \"Pan\", precio: 5 }], \"peso\");", error: true },
      { text: "Conserva el tipo de los elementos", code: "const r = ordenarPor([{ n: 1 }], \"n\");\nconst x: Igual<typeof r, { n: number }[]> = true;" }
    ],
    tests: [
      { args: [[{"n":"Pan","p":5},{"n":"Sal","p":2},{"n":"Té","p":8}],"p"], expected: [{"n":"Sal","p":2},{"n":"Pan","p":5},{"n":"Té","p":8}] },
      { args: [[{"n":"b"},{"n":"a"}],"n"], expected: [{"n":"a"},{"n":"b"}] },
      { args: [[{"n":10},{"n":9},{"n":100}],"n"], expected: [{"n":9},{"n":10},{"n":100}] },
      { text: "No cambia el array original", run: "const a = [{ n: 2 }, { n: 1 }];\nordenarPor(a, \"n\");\nreturn a[0].n;", expected: 2 }
    ]
  },
  {
    id: "ts-tallas-validas", title: "Una lista, un tipo", topic: "keyof y as const", difficulty: "Media",
    fn: "esTalla",
    description: "Declara la constante TALLAS con \"S\", \"M\" y \"L\", y saca de ella el tipo Talla, sin volver a escribir los valores. Después escribe esTalla(texto), que dice si un texto es una talla válida y enseña a TypeScript que, si da true, es una Talla.",
    example: "const t: string = \"M\";\nif (esTalla(t)) {\n  t; // aquí es \"S\" | \"M\" | \"L\"\n}",
    starter: "const TALLAS = [\"S\", \"M\", \"L\"];\n\ntype Talla = string;\n\nfunction esTalla(texto: string) {\n  // Tu código aquí\n}\n",
    hints: [
      "Con as const, TypeScript guarda los valores exactos: [\"S\", \"M\", \"L\"] as const.",
      "(typeof TALLAS)[number] es la unión de sus elementos.",
      "La función devuelve texto is Talla. Para buscar, (TALLAS as readonly string[]).includes(texto)."
    ],
    rules: [
      { type: "require", pattern: "typeof\\s+TALLAS", message: "Saca el tipo de la constante con typeof TALLAS." }
    ],
    explanation: "La lista es la única fuente: sirve al ejecutar, para comprobar o mostrar opciones, y también al compilar. Si agregas \"XL\", el tipo y la función ya la aceptan.",
    solution: "const TALLAS = [\"S\", \"M\", \"L\"] as const;\n\ntype Talla = (typeof TALLAS)[number];\n\nfunction esTalla(texto: string): texto is Talla {\n  return (TALLAS as readonly string[]).includes(texto);\n}",
    typeTests: [
      { text: "Talla es exactamente la unión de los tres", code: "const x: Igual<Talla, \"S\" | \"M\" | \"L\"> = true;" },
      { text: "Después de comprobar, es una Talla", code: "const t = \"M\" as string;\nif (esTalla(t)) { const y: Talla = t; }" },
      { text: "Sin comprobar, no lo es", code: "const t = \"M\" as string;\nconst y: Talla = t;", error: true }
    ],
    tests: [
      { args: ["M"], expected: true },
      { args: ["XL"], expected: false },
      { args: ["s"], expected: false },
      { args: [""], expected: false }
    ]
  },
  {
    id: "ts-validador", title: "Una regla por campo", topic: "Tipos mapeados", difficulty: "Difícil",
    fn: "validar",
    description: "Define el tipo Reglas<T>: un objeto con una función por cada propiedad de T, que recibe su valor y devuelve un booleano. Después escribe validar(datos, reglas), que devuelve un array con los nombres de los campos que no cumplen, en el orden de las reglas.",
    example: "validar({ nombre: \"\", edad: 30 }, {\n  nombre: n => n.length > 0,\n  edad: e => e >= 18\n}) // [\"nombre\"]",
    starter: "type Reglas<T> = unknown;\n\nfunction validar(datos, reglas) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Un tipo mapeado recorre las claves: { [K in keyof T]: (valor: T[K]) => boolean }.",
      "La función necesita un genérico: <T extends object>(datos: T, reglas: Reglas<T>): (keyof T)[].",
      "Object.keys da string[]: conviértelo con as (keyof T)[] y filtra los que no cumplen."
    ],
    explanation: "Como la regla de cada campo recibe T[K], dentro de edad ya sabes que e es un número, sin escribirlo. Y si falta la regla de un campo, no compila.",
    solution: "type Reglas<T> = { [K in keyof T]: (valor: T[K]) => boolean };\n\nfunction validar<T extends object>(datos: T, reglas: Reglas<T>): (keyof T)[] {\n  const claves = Object.keys(reglas) as (keyof T)[];\n  return claves.filter(clave => !reglas[clave](datos[clave]));\n}",
    typeTests: [
      { text: "Cada regla conoce el tipo de su campo", code: "validar({ nombre: \"\", edad: 30 }, { nombre: n => n.trim() !== \"\", edad: e => e.toFixed() !== \"0\" });" },
      { text: "Rechaza si falta una regla", code: "validar({ nombre: \"\", edad: 30 }, { nombre: n => n !== \"\" });", error: true },
      { text: "Reglas es un tipo mapeado", code: "const x: Igual<Reglas<{ a: number }>, { a: (valor: number) => boolean }> = true;" },
      { text: "Devuelve nombres de campos", code: "const r = validar({ a: 1, b: 2 }, { a: () => true, b: () => true });\nconst x: Igual<typeof r, (\"a\" | \"b\")[]> = true;" }
    ],
    tests: [
      { text: "Encuentra el que no cumple", run: "return validar({ nombre: \"\", edad: 30 }, { nombre: n => n.length > 0, edad: e => e >= 18 });", expected: ["nombre"] },
      { text: "Todos bien", run: "return validar({ a: 1 }, { a: n => n === 1 });", expected: [] },
      { text: "Todos mal, en el orden de las reglas", run: "return validar({ a: 1, b: 2 }, { b: () => false, a: () => false });", expected: ["b","a"] }
    ]
  },
  {
    id: "ts-solo-lectura-total", title: "Congelar con tipos", topic: "Tipos mapeados", difficulty: "Media",
    fn: "congelar",
    description: "Sin usar Readonly ni Partial, define dos tipos mapeados: SoloLectura<T>, con todas las propiedades readonly, y Opcional<T>, con todas opcionales. Después escribe congelar(objeto), que devuelve Object.freeze(objeto) con el tipo SoloLectura<T>.",
    example: "const c = congelar({ idioma: \"es\" });\nc.idioma        // \"es\"\nc.idioma = \"en\" // error de tipos",
    starter: "type SoloLectura<T> = T;\ntype Opcional<T> = T;\n\nfunction congelar<T extends object>(objeto: T) {\n  return Object.freeze(objeto);\n}\n",
    hints: [
      "{ [K in keyof T]: T[K] } copia un tipo tal como está.",
      "readonly va delante de los corchetes, y ? después.",
      "La función devuelve SoloLectura<T>."
    ],
    rules: [
      { type: "forbid", pattern: "\\b(Readonly|Partial)\\s*<", message: "Escríbelo con un tipo mapeado, sin Readonly ni Partial." }
    ],
    explanation: "Así están escritos los utility types de TypeScript: no son magia. Object.freeze protege al ejecutar, solo en el primer nivel, y readonly avisa antes.",
    solution: "type SoloLectura<T> = { readonly [K in keyof T]: T[K] };\ntype Opcional<T> = { [K in keyof T]?: T[K] };\n\nfunction congelar<T extends object>(objeto: T): SoloLectura<T> {\n  return Object.freeze(objeto);\n}",
    typeTests: [
      { text: "SoloLectura no deja reasignar", code: "const c: SoloLectura<{ a: number }> = { a: 1 };\nc.a = 2;", error: true },
      { text: "SoloLectura es exacto", code: "const x: Igual<SoloLectura<{ a: number }>, { readonly a: number }> = true;" },
      { text: "Opcional es exacto", code: "const x: Igual<Opcional<{ a: number; b: string }>, { a?: number; b?: string }> = true;" },
      { text: "congelar devuelve SoloLectura", code: "congelar({ idioma: \"es\" }).idioma = \"en\";", error: true }
    ],
    tests: [
      { text: "Conserva los datos", run: "return Object.assign({}, congelar({ a: 1, b: \"x\" }));", expected: {"a":1,"b":"x"} },
      { text: "Queda congelado", run: "return Object.isFrozen(congelar({ a: 1 }));", expected: true }
    ]
  },
  {
    id: "ts-a-lista", title: "Siempre una lista", topic: "Tipos condicionales", difficulty: "Media",
    fn: "aLista",
    description: "Define el tipo Lista<T>: si T ya es un array, es T; si no, un array de T. Después escribe aLista(valor), que devuelve el mismo array si recibe uno y, si no, un array con el valor.",
    example: "aLista(5)        // [5], de tipo number[]\naLista([\"a\"])    // [\"a\"], de tipo string[]",
    starter: "type Lista<T> = T[];\n\nfunction aLista<T>(valor: T) {\n  // Tu código aquí\n}\n",
    hints: [
      "Un tipo condicional: T extends unknown[] ? T : T[].",
      "Array.isArray(valor) distingue los dos casos al ejecutar.",
      "TypeScript no puede unir la comprobación con el tipo condicional: aquí es razonable un as Lista<T>."
    ],
    explanation: "Es uno de los casos en que as está justificado: la comprobación con Array.isArray hace que la promesa sea cierta. Quien llama recibe el tipo exacto.",
    solution: "type Lista<T> = T extends unknown[] ? T : T[];\n\nfunction aLista<T>(valor: T): Lista<T> {\n  return (Array.isArray(valor) ? valor : [valor]) as Lista<T>;\n}",
    typeTests: [
      { text: "Lista de un número", code: "const x: Igual<Lista<number>, number[]> = true;" },
      { text: "Lista de un array lo deja igual", code: "const x: Igual<Lista<string[]>, string[]> = true;" },
      { text: "La función usa ese tipo", code: "const n: number = 5;\nconst r = aLista(n);\nconst x: Igual<typeof r, number[]> = true;" }
    ],
    tests: [
      { args: [5], expected: [5] },
      { args: [["a","b"]], expected: ["a","b"] },
      { args: [[]], expected: [] },
      { args: [null], expected: [null] }
    ]
  },
  {
    id: "ts-ruta-con-datos", title: "Rutas que se revisan solas", topic: "Tipos condicionales (infer)", difficulty: "Difícil",
    fn: "armarRuta",
    description: "En \"/clientes/:id/pedidos/:pedido\" los parámetros empiezan con dos puntos. Define Parametros<R>, la unión de sus nombres (\"id\" | \"pedido\"), y escribe armarRuta(ruta, datos), que los reemplaza por sus valores. datos es un objeto con un texto por cada parámetro.",
    example: "armarRuta(\"/clientes/:id\", { id: \"7\" }) // \"/clientes/7\"\narmarRuta(\"/clientes/:id\", { nro: \"7\" }) // error de tipos",
    starter: "type Parametros<R extends string> = string;\n\nfunction armarRuta(ruta, datos) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Un tipo se puede llamar a sí mismo. Primer caso: R extends `${string}:${infer P}/${infer Resto}` ? P | Parametros<Resto> : …",
      "Segundo caso, cuando el parámetro está al final: R extends `${string}:${infer P}` ? P : never.",
      "La función: <R extends string>(ruta: R, datos: Record<Parametros<R>, string>): string. Adentro, ruta.replace(/:(\\w+)/g, …)."
    ],
    explanation: "infer también abre textos: toma lo que hay entre dos partes fijas. Así funcionan los routers modernos con TypeScript, que saben qué parámetros tiene cada página.",
    solution: "type Parametros<R extends string> =\n  R extends `${string}:${infer P}/${infer Resto}`\n    ? P | Parametros<Resto>\n    : R extends `${string}:${infer P}`\n      ? P\n      : never;\n\nfunction armarRuta<R extends string>(ruta: R, datos: Record<Parametros<R>, string>): string {\n  const valores = datos as Record<string, string>;\n  return ruta.replace(/:(\\w+)/g, (_, nombre: string) => valores[nombre]);\n}",
    typeTests: [
      { text: "Encuentra los dos parámetros", code: "const x: Igual<Parametros<\"/clientes/:id/pedidos/:pedido\">, \"id\" | \"pedido\"> = true;" },
      { text: "Uno solo, al final", code: "const x: Igual<Parametros<\"/clientes/:id\">, \"id\"> = true;" },
      { text: "Sin parámetros no hay nada", code: "const x: Igual<Parametros<\"/inicio\">, never> = true;" },
      { text: "Rechaza un nombre equivocado", code: "armarRuta(\"/clientes/:id\", { nro: \"7\" });", error: true },
      { text: "Rechaza si falta uno", code: "armarRuta(\"/a/:x/:y\", { x: \"1\" });", error: true }
    ],
    tests: [
      { args: ["/clientes/:id",{"id":"7"}], expected: "/clientes/7" },
      { args: ["/clientes/:id/pedidos/:pedido",{"id":"7","pedido":"22"}], expected: "/clientes/7/pedidos/22" },
      { args: ["/inicio",{}], expected: "/inicio" }
    ]
  },
  {
    id: "ts-buscar-varios", title: "Uno o varios", topic: "Sobrecargas", difficulty: "Media",
    fn: "buscar",
    description: "Escribe buscar(productos, id). Si id es un número, devuelve el producto con ese id, o undefined. Si es un array de números, devuelve un array con los que encuentre, en el orden de los ids pedidos. Quien llama tiene que recibir el tipo exacto en cada caso, sin uniones: usa sobrecargas.",
    example: "buscar(lista, 2)      // Producto | undefined\nbuscar(lista, [2, 1]) // Producto[]",
    starter: "interface Producto {\n  id: number;\n  nombre: string;\n}\n\nfunction buscar(productos, id) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "Son tres líneas que empiezan con function buscar: dos firmas que terminan en punto y coma y, debajo, la función con llaves.",
      "La de abajo recibe id: number | number[] y dentro distingue con Array.isArray o typeof.",
      "Para el array: recorre los ids y busca cada uno. Después quita los undefined con un filter que diga (p): p is Producto => p !== undefined, o usa flatMap."
    ],
    explanation: "Con una sola firma y una unión, cada llamada tendría que comprobar si llegó uno o varios, aunque ya lo supiera. Las sobrecargas pasan ese conocimiento al tipo.",
    solution: "interface Producto {\n  id: number;\n  nombre: string;\n}\n\nfunction buscar(productos: Producto[], id: number): Producto | undefined;\nfunction buscar(productos: Producto[], id: number[]): Producto[];\nfunction buscar(productos: Producto[], id: number | number[]) {\n  const uno = (n: number) => productos.find(p => p.id === n);\n  return typeof id === \"number\"\n    ? uno(id)\n    : id.map(uno).filter((p): p is Producto => p !== undefined);\n}",
    typeTests: [
      { text: "Con un número, uno o undefined", code: "const r = buscar([], 2);\nconst x: Igual<typeof r, Producto | undefined> = true;" },
      { text: "Con un array, un array", code: "const r = buscar([], [2, 1]);\nconst x: Igual<typeof r, Producto[]> = true;" },
      { text: "Rechaza un texto", code: "buscar([], \"2\");", error: true }
    ],
    tests: [
      { args: [[{"id":1,"nombre":"Pan"},{"id":2,"nombre":"Miel"}],2], expected: {"id":2,"nombre":"Miel"} },
      { args: [[{"id":1,"nombre":"Pan"},{"id":2,"nombre":"Miel"}],[2,1]], expected: [{"id":2,"nombre":"Miel"},{"id":1,"nombre":"Pan"}] },
      { args: [[{"id":1,"nombre":"Pan"}],[9,1,8]], expected: [{"id":1,"nombre":"Pan"}] },
      { args: [[{"id":1,"nombre":"Pan"}],[]], expected: [] },
      { run: "return buscar([{ id: 1, nombre: \"Pan\" }], 9) === undefined;", expected: true }
    ]
  },
  {
    id: "ts-recordar-resultado", title: "Un decorador que recuerda", topic: "Decoradores", difficulty: "Difícil",
    fn: "Cotizador",
    description: "Escribe el decorador recordar, para métodos que reciben un solo texto. La primera vez que se llama con un texto, ejecuta el método y guarda el resultado; las siguientes, devuelve lo guardado sin ejecutarlo. Cada objeto tiene su propia memoria. La clase Cotizador ya lo usa: no la cambies.",
    example: "const c = new Cotizador();\nc.precio(\"café\"); // calcula\nc.precio(\"café\"); // lo recuerda\nc.consultas      // 1",
    starter: "function recordar(metodo, contexto) {\n  // Agrega los tipos y tu código\n}\n\nclass Cotizador {\n  consultas = 0;\n\n  @recordar\n  precio(producto: string): number {\n    this.consultas++;\n    return producto.length * 10;\n  }\n}\n",
    hints: [
      "Devuelve una function nueva, no una flecha: necesita su propio this para llamar a metodo.call(this, texto).",
      "Una sola Map para todos mezclaría los objetos. Un WeakMap con this como clave da una Map a cada uno.",
      "Los tipos: function recordar<T extends object, R>(metodo: (this: T, texto: string) => R, contexto: ClassMethodDecoratorContext) y dentro, function (this: T, texto: string): R."
    ],
    explanation: "El método no sabe que lo están recordando: eso es lo que da un decorador. El WeakMap deja que, cuando un objeto ya no se usa, su memoria desaparezca con él. Y has distingue «guardé undefined» de «no guardé nada».",
    solution: "function recordar<T extends object, R>(\n  metodo: (this: T, texto: string) => R,\n  contexto: ClassMethodDecoratorContext\n) {\n  const memorias = new WeakMap<T, Map<string, R>>();\n  return function (this: T, texto: string): R {\n    let memoria = memorias.get(this);\n    if (!memoria) memorias.set(this, memoria = new Map());\n    if (!memoria.has(texto)) memoria.set(texto, metodo.call(this, texto));\n    return memoria.get(texto) as R;\n  };\n}\n\nclass Cotizador {\n  consultas = 0;\n\n  @recordar\n  precio(producto: string): number {\n    this.consultas++;\n    return producto.length * 10;\n  }\n}",
    typeTests: [
      { text: "El método conserva sus tipos", code: "const x: Igual<ReturnType<Cotizador[\"precio\"]>, number> = true;" },
      { text: "Sirve para métodos que devuelven otra cosa", code: "class Otra { @recordar nombre(x: string) { return x.toUpperCase(); } }\nconst t: string = new Otra().nombre(\"a\");" },
      { text: "Rechaza un método que recibe un número", code: "class Otra { @recordar doble(x: number) { return x * 2; } }", error: true }
    ],
    tests: [
      { text: "La segunda vez no calcula", run: "const c = new Cotizador();\nreturn [c.precio(\"café\"), c.precio(\"café\"), c.consultas];", expected: [40,40,1] },
      { text: "Otro texto sí", run: "const c = new Cotizador();\nreturn [c.precio(\"café\"), c.precio(\"té\"), c.precio(\"café\"), c.consultas];", expected: [40,20,40,2] },
      { text: "Cada objeto recuerda lo suyo", run: "const a = new Cotizador(), b = new Cotizador();\na.precio(\"café\");\nb.precio(\"café\");\nreturn [a.consultas, b.consultas];", expected: [1,1] },
      { text: "También recuerda el texto vacío", run: "const c = new Cotizador();\nc.precio(\"\");\nc.precio(\"\");\nreturn [c.precio(\"\"), c.consultas];", expected: [0,1] }
    ]
  },
  {
    id: "ts-declarar-sdk", title: "Tipar una librería externa", topic: "Tipos para librerías", difficulty: "Media",
    fn: "enviarMetrica",
    conceptos: ["ts-objetos", "ts-funciones"],
    description: "Vas a envolver una librería de analítica que viene sin tipos. Define la interfaz `ClienteAnalitica` con `registrar(evento: string, datos?: Record<string, string | number>): void` y `version: string`, y escribe `enviarMetrica(cliente, nombre, duracionMs)` que llame a `cliente.registrar(nombre, { ms: duracionMs })` y devuelva `\"${cliente.version}:${nombre}\"`.",
    example: "enviarMetrica(sdk, 'login', 120) // '2.1:login'",
    starter: "interface ClienteAnalitica {\n  // Define los tipos del SDK\n}\n\nfunction enviarMetrica(cliente, nombre, duracionMs) {\n  // Agrega los tipos y tu código\n}\n",
    hints: [
      "En ClienteAnalitica define version: string y registrar(evento: string, datos?: Record<string, string | number>): void.",
      "Tipa enviarMetrica(cliente: ClienteAnalitica, nombre: string, duracionMs: number): string.",
      "Llama a cliente.registrar(nombre, { ms: duracionMs }) y devuelve `${cliente.version}:${nombre}`."
    ],
    explanation: "Cuando una librería JavaScript no trae archivo .d.ts, declarar una interfaz mínima con solo los métodos que realmente usas te da seguridad de tipos sin recurrir a any.",
    solution: "interface ClienteAnalitica {\n  version: string;\n  registrar(evento: string, datos?: Record<string, string | number>): void;\n}\n\nfunction enviarMetrica(cliente: ClienteAnalitica, nombre: string, duracionMs: number): string {\n  cliente.registrar(nombre, { ms: duracionMs });\n  return `${cliente.version}:${nombre}`;\n}",
    typeTests: [
      { text: "Acepta un cliente compatible", code: "const sdk: ClienteAnalitica = { version: \"1.0\", registrar(e, d) {} };\nconst r: string = enviarMetrica(sdk, \"clic\", 40);" },
      { text: "Rechaza un cliente sin registrar", code: "enviarMetrica({ version: \"1.0\" }, \"clic\", 40);", error: true },
      { text: "Rechaza duracionMs como texto", code: "const sdk: ClienteAnalitica = { version: \"1.0\", registrar() {} };\nenviarMetrica(sdk, \"clic\", \"40\");", error: true }
    ],
    tests: [
      { text: "Registra el evento y devuelve version:nombre", run: "const log = [];\nconst sdk = { version: \"2.1\", registrar(e, d) { log.push([e, d]); } };\nreturn [enviarMetrica(sdk, \"login\", 120), log];", expected: ["2.1:login", [["login", { ms: 120 }]]] },
      { text: "Funciona con duración cero", run: "let cap = null;\nconst sdk = { version: \"3.0\", registrar(e, d) { cap = d; } };\nreturn [enviarMetrica(sdk, \"inicio\", 0), cap];", expected: ["3.0:inicio", { ms: 0 }] }
    ]
  },
  {
    id: "ts-estricto-nulos", title: "Acceso seguro en modo estricto", topic: "Configuración con tsconfig", difficulty: "Fácil",
    fn: "primerCorreoActivo",
    conceptos: ["ts-guards", "condiciones"],
    description: "Con `strictNullChecks` y `noUncheckedIndexedAccess` en `tsconfig.json`, TypeScript exige comprobar posibles `null` y `undefined` antes de leer propiedades. Define `Usuario` (`{ nombre: string; activo: boolean; correo?: string | null }`) y escribe `primerCorreoActivo(usuarios: readonly (Usuario | null)[]): string | null` que devuelva el correo en minúsculas del primer usuario no nulo que esté activo y tenga correo no vacío, o `null` si no hay ninguno.",
    example: "primerCorreoActivo([null, { nombre: 'Ana', activo: true, correo: 'ANA@mail.com' }]) // 'ana@mail.com'",
    starter: "interface Usuario {\n  nombre: string;\n  activo: boolean;\n  correo?: string | null;\n}\n\nfunction primerCorreoActivo(usuarios: readonly (Usuario | null)[]): string | null {\n  // Tu código aquí\n}\n",
    hints: [
      "Recorre usuarios y descarta con if (!u || !u.activo || !u.correo) continue;.",
      "Limpia espacios con u.correo.trim() antes de decidir si está vacío.",
      "Si queda texto, devuélvelo con .toLowerCase(); al salir del bucle devuelve null."
    ],
    explanation: "Activar strict y noUncheckedIndexedAccess en tsconfig.json obliga a estrechar valores nulos y opcionales explícitamente, eliminando los típicos TypeError: Cannot read properties of null en producción.",
    solution: "interface Usuario {\n  nombre: string;\n  activo: boolean;\n  correo?: string | null;\n}\n\nfunction primerCorreoActivo(usuarios: readonly (Usuario | null)[]): string | null {\n  for (const u of usuarios) {\n    if (!u || !u.activo || !u.correo) continue;\n    const limpio = u.correo.trim();\n    if (limpio) return limpio.toLowerCase();\n  }\n  return null;\n}",
    typeTests: [
      { text: "Acepta arrays readonly con nulos", code: "const r: string | null = primerCorreoActivo([null, { nombre: \"Ana\", activo: true, correo: null }]);" },
      { text: "El resultado no es string directo sin comprobar null", code: "const r: string = primerCorreoActivo([]);", error: true }
    ],
    tests: [
      { args: [[null, { nombre: "Luis", activo: false, correo: "l@a.com" }, { nombre: "Ana", activo: true, correo: " ANA@Mail.com " }]], expected: "ana@mail.com" },
      { args: [[{ nombre: "Eva", activo: true, correo: "   " }, { nombre: "Noe", activo: true }]], expected: null },
      { args: [[]], expected: null }
    ]
  }
].map(e => ({ ...e, lang: "ts", rules: [NO_ANY, ...(e.rules || [])] })));
