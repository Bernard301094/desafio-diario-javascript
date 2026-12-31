"use strict";
/* Ejercicios de Git. La solución son órdenes, una por línea, que se ejecutan en la
   terminal de práctica (git.js) sobre un proyecto de REPOS: base dice cuál y extra, qué
   más pasó antes de empezar ("@luis" es un compañero en su computadora). Cada test mira
   cómo quedó todo: look es una parte de git.state() y expected, su valor. */

EXERCISES.push(...[
  {
    id: "git-primer-commit", title: "Tu primer repositorio", topic: "Guardar versiones", difficulty: "Fácil", base: "vacio",
    extra: "echo \"# Mi tienda\" > README.md\necho \"console.log('hola');\" > app.js\necho \"CLAVE=123\" > .env",
    description: "En esta carpeta hay tres archivos y ningún repositorio. Crea el repositorio y haz un solo commit, con el mensaje `Primera versión`.\n\nTienen que quedar guardados README.md, app.js y un .gitignore que haga que Git ignore .env.",
    hints: ["Empieza por git init. Después, mira con git status qué ve Git.", "El .gitignore va antes de preparar nada: echo \".env\" > .gitignore.", "Con eso, git add . ya no toma el .env. Compruébalo con git status y haz el commit con git commit -m \"Primera versión\"."],
    explanation: "El .gitignore se escribe antes del primer git add. Así la clave no entra nunca al historial, de donde es muy difícil sacarla.",
    solution: "git init\necho \".env\" > .gitignore\ngit add .\ngit commit -m \"Primera versión\"",
    tests: [
      { text: "Hay un solo commit: Primera versión", look: "commits", expected: ["Primera versión"] },
      { text: "Guardaste README.md, app.js y .gitignore", look: "guardados", expected: [".gitignore", "README.md", "app.js"] },
      { text: "No queda nada pendiente: .env está ignorado", look: "limpio", expected: true },
      { text: ".env sigue en tu carpeta", look: ["carpeta", ".env"], expected: "CLAVE=123\n" }
    ]
  },
  {
    id: "git-dos-commits", title: "Dos cambios, dos commits", topic: "Guardar versiones", difficulty: "Fácil", base: "tienda",
    extra: "echo \"Horario: 9 a 18.\" >> README.md\nsed -i 's/Miel/Miel de abeja/' productos.js\necho \"borrar después\" > prueba.txt",
    description: "Hay cambios en dos archivos, que no tienen nada que ver entre sí, y un archivo de prueba. Guárdalos por separado.\n\n- Primero, un commit `Agrega el horario`, solo con README.md.\n- Después, otro `Detalla la miel`, solo con productos.js.\n- prueba.txt no va en ningún commit, pero se queda en la carpeta.",
    hints: ["git status y git diff te muestran qué hay para guardar.", "Prepara un archivo por su nombre: git add README.md. Después, el commit.", "Repite con productos.js. No uses git add . ni git commit -a la primera vez: tomarían los dos."],
    explanation: "Si mañana el horario está mal, se deshace ese commit y la miel queda. Para eso sirve preparar por partes.",
    solution: "git add README.md\ngit commit -m \"Agrega el horario\"\ngit add productos.js\ngit commit -m \"Detalla la miel\"",
    tests: [
      { text: "Los dos commits, en ese orden", look: "ultimos", expected: ["Detalla la miel", "Agrega el horario"] },
      { text: "Cada uno tiene solo su archivo", look: "tocados", expected: [["productos.js"], ["README.md"]] },
      { text: "prueba.txt sigue sin guardar", look: "sinSeguir", expected: ["prueba.txt"] }
    ]
  },
  {
    id: "git-buscar-cambio", title: "¿Cuándo se rompió?", topic: "Leer el historial", difficulty: "Media", base: "tienda",
    extra: "sed -i 's/suma += p/suma += Number(p)/' total.js\ngit commit -am \"Acepta precios como texto\"\necho \"export const IVA = 0.21;\" > impuestos.js\ngit add .\ngit commit -m \"Agrega el impuesto\"\nsed -i 's/suma += Number(p)/suma = Number(p)/' total.js\necho \"// ordenado\" >> productos.js\ngit commit -am \"Ordena el código\"\necho \"Envíos a todo el país.\" >> README.md\ngit commit -am \"Anuncia los envíos\"",
    description: "El total de la tienda da siempre el último precio. Antes funcionaba. Mira el historial de total.js y busca qué commit lo rompió.\n\nDespués crea en ese commit una etiqueta llamada `error` con `git tag error código`, y deja total.js como estaba antes de ese commit, en uno nuevo: `Corrige el total`. No toques los demás archivos.",
    hints: ["git log --oneline total.js muestra solo los commits que tocaron ese archivo. Mira cada uno con git show.", "Es «Ordena el código»: cambió += por =. Es HEAD~1, así que git tag error HEAD~1.", "Para traer el archivo de antes: git restore --source=error~1 total.js. Después, el commit con git commit -am."],
    explanation: "Un commit que decía «Ordena el código» cambiaba lo que el código hacía. No se podía deshacer entero sin perder el resto: por eso se trajo un solo archivo.",
    solution: "git log --oneline total.js\ngit show HEAD~1\ngit tag error HEAD~1\ngit restore --source=error~1 total.js\ngit commit -am \"Corrige el total\"",
    tests: [
      { text: "La etiqueta error está en el commit que lo rompió", look: ["etiquetas", "error"], expected: "Ordena el código" },
      { text: "total.js volvió a sumar", look: ["archivos", "total.js"], expected: "function total(precios) {\n  let suma = 0;\n  for (const p of precios) suma += Number(p);\n  return suma;\n}\n" },
      { text: "En un commit nuevo, sin borrar los anteriores", look: "ultimos", expected: ["Corrige el total", "Anuncia los envíos", "Ordena el código", "Agrega el impuesto", "Acepta precios como texto"] },
      { text: "Ese commit cambia solo total.js", look: ["tocados", "0"], expected: ["total.js"] }
    ]
  },
  {
    id: "git-amend", title: "Me olvidé un archivo", topic: "Deshacer", difficulty: "Fácil", base: "tienda",
    extra: "echo \"// carrito\" > carrito.js\necho \"// estilos del carrito\" > carrito.css\ngit add carrito.js\ngit commit -m \"Agega el carito\"\necho \"// probando\" >> total.js",
    description: "Tu último commit tiene dos problemas: le falta carrito.css y el mensaje está mal escrito. Todavía no lo subiste.\n\nCorrígelo, sin crear otro commit, con el mensaje `Agrega el carrito`. Y descarta el cambio de total.js, que era una prueba.",
    hints: ["Son dos tareas separadas. Mira git status antes de empezar.", "Prepara lo que falta con git add carrito.css y usa git commit --amend -m \"...\".", "Para descartar la prueba: git restore total.js."],
    explanation: "--amend no corrige el commit: hace otro nuevo y descarta el anterior. Si ya lo habías subido, tus compañeros tendrían uno que ya no existe en tu historia. Por eso se usa solo antes de compartirlo.",
    solution: "git add carrito.css\ngit commit --amend -m \"Agrega el carrito\"\ngit restore total.js",
    tests: [
      { text: "Un solo commit nuevo, con el mensaje corregido", look: "ultimos", expected: ["Agrega el carrito"] },
      { text: "Tiene los dos archivos", look: ["tocados", "0"], expected: ["carrito.css", "carrito.js"] },
      { text: "No queda nada pendiente", look: "limpio", expected: true }
    ]
  },
  {
    id: "git-revert", title: "Deshacer sin borrar la historia", topic: "Deshacer", difficulty: "Media", base: "equipo",
    extra: "sed -i 's/suma = 0/suma = 10/' total.js\ngit commit -am \"Agrega el costo de envío al total\"\necho \"Contacto: hola@tienda.com\" >> README.md\ngit commit -am \"Agrega el contacto\"\ngit push",
    description: "Hay dos commits que ya subiste a `main`. El primero, «Agrega el costo de envío al total», está mal: se cobra dos veces. El segundo está bien.\n\nDeshaz solo el primero, de manera que el resto del equipo pueda recibirlo sin problemas, y súbelo.",
    hints: ["Ya está compartido: no se puede sacar de la historia con reset.", "git revert crea un commit que hace lo contrario. Sirve con cualquiera, no solo con el último.", "El que está mal es HEAD~1: git revert HEAD~1. Después, git push."],
    explanation: "La historia cuenta lo que pasó: se agregó y se quitó. Quien ya tenía esos commits recibe uno más, y nada se rompe.",
    solution: "git revert HEAD~1\ngit push",
    tests: [
      { text: "Los commits anteriores siguen y hay uno nuevo", look: ["servidor", "main"], expected: ["Revert \"Agrega el costo de envío al total\"", "Agrega el contacto", "Agrega el costo de envío al total", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "En el servidor, el total vuelve a empezar en 0", look: ["subido", "main", "total.js"], expected: "function total(precios) {\n  let suma = 0;\n  for (const p of precios) suma += p;\n  return suma;\n}\n" },
      { text: "Y el contacto sigue", look: ["subido", "main", "README.md"], expected: "# Tienda\nAbre index.html en el navegador.\nContacto: hola@tienda.com\n" }
    ]
  },
  {
    id: "git-rescate", title: "El rescate", topic: "Deshacer", difficulty: "Media", base: "tienda",
    extra: "echo \"// buscador\" > buscador.js\ngit add .\ngit commit -m \"Agrega el buscador\"\necho \"// filtros\" > filtros.js\ngit add .\ngit commit -m \"Agrega los filtros\"\ngit reset --hard HEAD~2",
    description: "Alguien escribió `git reset --hard HEAD~2` y desaparecieron dos commits: «Agrega el buscador» y «Agrega los filtros».\n\nRecupéralos en una rama nueva llamada `rescate` y quédate en ella. `main` no cambia.",
    hints: ["Los commits siguen guardados. ¿Qué orden muestra todos los lugares por los que pasaste?", "git reflog. Busca «commit: Agrega los filtros»: es HEAD@{1}.", "Una rama puede empezar en cualquier commit: git switch -c rescate HEAD@{1}."],
    explanation: "Los filtros tienen como padre al buscador, así que con recuperar el último volvieron los dos. Una rama nueva permite mirar con calma antes de tocar main.",
    solution: "git reflog\ngit switch -c rescate HEAD@{1}",
    tests: [
      { text: "La rama rescate tiene los dos commits", look: ["ramas", "rescate"], expected: ["Agrega los filtros", "Agrega el buscador", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "main sigue igual", look: ["ramas", "main"], expected: ["Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "Estás en rescate", look: "rama", expected: "rescate" }
    ]
  },
  {
    id: "git-rama-nueva", title: "De la rama a main", topic: "Ramas", difficulty: "Fácil", base: "tienda",
    description: "Haz el recorrido completo de un cambio.\n\n- Crea la rama `horario` y pásate a ella.\n- Agrega a README.md una línea con `Abierto de 9 a 18.` y guárdala en un commit: `Agrega el horario`.\n- Vuelve a `main`, une la rama y bórrala.",
    hints: ["git switch -c horario crea la rama y te pasa a ella.", "Para agregar una línea al final: echo \"Abierto de 9 a 18.\" >> README.md, con dos >. Con uno solo se reemplaza todo.", "Para terminar: git switch main, git merge horario y git branch -d horario."],
    explanation: "Vas a repetir este recorrido en cada cambio. En un equipo, el merge lo hace GitHub al aceptar el pull request.",
    solution: "git switch -c horario\necho \"Abierto de 9 a 18.\" >> README.md\ngit commit -am \"Agrega el horario\"\ngit switch main\ngit merge horario\ngit branch -d horario",
    tests: [
      { text: "Estás en main, y es la única rama", look: "ramas", expected: { main: ["Agrega el horario", "Explica cómo abrirla", "Agrega el total", "Primera versión"] } },
      { text: "README.md tiene el horario al final", look: ["archivos", "README.md"], expected: "# Tienda\nAbre index.html en el navegador.\nAbierto de 9 a 18.\n" },
      { text: "No queda nada pendiente", look: "limpio", expected: true },
      { text: "El cambio pasó por una rama", look: "pasos", expected: ["horario", "main"] }
    ]
  },
  {
    id: "git-rama-equivocada", title: "En la rama equivocada", topic: "Ramas", difficulty: "Media", base: "tienda",
    extra: "echo \"// pagos\" > pagos.js\ngit add .\ngit commit -m \"Agrega los pagos\"\necho \"// tarjeta\" >> pagos.js\ngit commit -am \"Acepta tarjeta\"\necho \"// falta probar\" >> pagos.js",
    description: "Hiciste dos commits de pagos en `main`, y tenían que ir en una rama. Además, hay un cambio en pagos.js sin guardar en ningún commit. No subiste nada.\n\nDeja `main` como estaba antes de los pagos, y los dos commits en una rama llamada `pagos`. Quédate en ella, con el cambio sin guardar en su lugar.",
    hints: ["Una rama es un nombre que apunta a un commit. ¿Y si primero le pones otro nombre a donde estás?", "git switch -c pagos te pasa a la rama nueva, con los dos commits y también con el cambio sin guardar.", "Falta mover main sin pasarte a ella: git branch -f main HEAD~2. O guarda el cambio con git stash, ve a main, git reset --hard HEAD~2, vuelve y git stash pop."],
    explanation: "Los commits no se movieron nunca: cambiaron los nombres que apuntan a ellos. Con esa idea, casi todo en Git se vuelve simple.",
    solution: "git switch -c pagos\ngit branch -f main HEAD~2",
    tests: [
      { text: "main está como antes de los pagos", look: ["ramas", "main"], expected: ["Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "pagos tiene los dos commits", look: ["ramas", "pagos"], expected: ["Acepta tarjeta", "Agrega los pagos", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "Estás en pagos", look: "rama", expected: "pagos" },
      { text: "El cambio sin guardar sigue ahí", look: ["carpeta", "pagos.js"], expected: "// pagos\n// tarjeta\n// falta probar\n" },
      { text: "No quedó nada olvidado en el stash", look: "enStash", expected: 0 }
    ]
  },
  {
    id: "git-conflicto", title: "Dos precios de envío", topic: "Conflictos", difficulty: "Media", base: "tienda",
    extra: "echo \"const envio = 5;\" > envio.js\ngit add .\ngit commit -m \"Agrega el envío\"\ngit switch -c gratis\nprintf 'const envio = 5;\\nconst gratisDesde = 50;\\n' > envio.js\ngit commit -am \"Envío gratis desde 50\"\ngit switch main\necho \"const envio = 8;\" > envio.js\ngit commit -am \"Aumenta el envío a 8\"",
    description: "Une la rama `gratis` en `main`. Va a haber un conflicto en envio.js: `main` aumentó el precio y `gratis` agregó una regla.\n\nHacen falta las dos cosas. envio.js tiene que quedar con estas dos líneas: `const envio = 8;` y `const gratisDesde = 50;`.",
    hints: ["Empieza con git merge gratis y mira el archivo con cat envio.js.", "Edita el archivo: ábrelo en «Archivos», borra las tres marcas y la línea que sobra, y guarda.", "Después, git add envio.js avisa que está resuelto, y git commit -m \"...\" termina la unión."],
    explanation: "Ninguna de las dos versiones era la correcta: había que juntar lo que buscaba cada una. Por eso Git no puede hacerlo solo.",
    solution: "git merge gratis\nprintf 'const envio = 8;\\nconst gratisDesde = 50;\\n' > envio.js\ngit add envio.js\ngit commit -m \"Une el envío gratis\"",
    tests: [
      { text: "envio.js tiene las dos líneas y ninguna marca", look: ["archivos", "envio.js"], expected: "const envio = 8;\nconst gratisDesde = 50;\n" },
      { text: "La unión tiene los commits de las dos ramas", look: "uniones", expected: 1 },
      { text: "Estás en main y terminaste", look: "rama", expected: "main" },
      { text: "No queda nada pendiente", look: "limpio", expected: true }
    ]
  },
  {
    id: "git-tomar-uno", title: "Elegir una versión", topic: "Conflictos", difficulty: "Difícil", base: "tienda",
    extra: "echo \"version 1\" > datos.json\necho \"Teléfono: 100\" > contacto.txt\ngit add .\ngit commit -m \"Agrega los datos\"\ngit switch -c nueva\necho \"version 3\" > datos.json\necho \"Teléfono: 300\" > contacto.txt\ngit commit -am \"Datos de la versión nueva\"\ngit switch main\necho \"version 2\" > datos.json\necho \"Teléfono: 200\" > contacto.txt\ngit commit -am \"Datos de main\"",
    description: "Une `nueva` en `main`. Hay conflicto en dos archivos, y ya sabes cómo se resuelven.\n\n- datos.json lo genera un programa: queda el de `nueva`, entero.\n- contacto.txt queda como está en `main`.",
    hints: ["Con git merge nueva empiezan los dos conflictos. git status los muestra.", "Para quedarse con un archivo entero: git checkout --theirs archivo, o --ours.", "Estás en main: ours es main y theirs es nueva. Después, git add de los dos y git commit -m."],
    explanation: "Un archivo que crea una herramienta no se arregla línea por línea: sería fácil dejarlo a medias y roto. Se toma una versión completa o, mejor, se vuelve a generar. Es lo habitual con package-lock.json.",
    solution: "git merge nueva\ngit checkout --theirs datos.json\ngit checkout --ours contacto.txt\ngit add .\ngit commit -m \"Une la versión nueva\"",
    tests: [
      { text: "datos.json es el de nueva", look: ["archivos", "datos.json"], expected: "version 3\n" },
      { text: "contacto.txt es el de main", look: ["archivos", "contacto.txt"], expected: "Teléfono: 200\n" },
      { text: "Las dos ramas quedaron unidas", look: "uniones", expected: 1 },
      { text: "No queda nada pendiente", look: "limpio", expected: true }
    ]
  },
  {
    id: "git-subir-rama", title: "Lista para revisar", topic: "Trabajar con otros", difficulty: "Fácil", base: "equipo",
    description: "Prepara un cambio para que tu equipo lo revise.\n\n- En una rama `ayuda`, crea el archivo ayuda.md con el texto `Escribe a hola@tienda.com` y guárdalo: `Agrega la ayuda`.\n- Sube la rama, y que quede unida con la del servidor.\n- Vuelve a `main`, que no cambia.",
    hints: ["git switch -c ayuda y, para crear el archivo, echo \"...\" > ayuda.md.", "Es un archivo nuevo: git commit -a no lo toma. Hace falta git add.", "La primera vez: git push -u origin ayuda. Después, git switch main."],
    explanation: "En GitHub aparecería el botón para abrir el pull request. Desde Termux, gh pr create hace lo mismo.",
    solution: "git switch -c ayuda\necho \"Escribe a hola@tienda.com\" > ayuda.md\ngit add ayuda.md\ngit commit -m \"Agrega la ayuda\"\ngit push -u origin ayuda\ngit switch main",
    tests: [
      { text: "La rama ayuda está en el servidor", look: ["servidor", "ayuda"], expected: ["Agrega la ayuda", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "Con el archivo ayuda.md", look: ["subido", "ayuda", "ayuda.md"], expected: "Escribe a hola@tienda.com\n" },
      { text: "Tu rama está unida con la del servidor", look: ["seguimiento", "ayuda"], expected: "origin/ayuda" },
      { text: "main no cambió en el servidor", look: ["servidor", "main"], expected: ["Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "Terminaste en main", look: "rama", expected: "main" }
    ]
  },
  {
    id: "git-push-rechazado", title: "Push rechazado", topic: "Trabajar con otros", difficulty: "Media", base: "equipo",
    extra: "@luis echo \"// revisado\" >> productos.js\n@luis git commit -am \"Revisa los productos\"\n@luis git push\necho \"Aceptamos tarjeta.\" >> README.md\ngit commit -am \"Agrega los medios de pago\"",
    description: "Tienes un commit en `main` y quieres subirlo, pero Luis subió otro antes. Haz que en el servidor queden los dos, con el tuyo encima y sin un commit de unión.",
    hints: ["Prueba git push y lee la respuesta: te falta algo que está en el servidor.", "Hay que traer lo de Luis y poner lo tuyo encima. git pull tiene una opción para eso.", "git pull --rebase, y después git push."],
    explanation: "Tu commit se rehízo encima del de Luis. Nadie lo tenía todavía, así que no molesta a nadie, y la historia se lee en línea recta.",
    solution: "git pull --rebase\ngit push",
    tests: [
      { text: "En el servidor están los dos, el tuyo al final", look: ["servidor", "main"], expected: ["Agrega los medios de pago", "Revisa los productos", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "Sin commits de unión", look: "uniones", expected: 0 },
      { text: "No queda nada pendiente", look: "limpio", expected: true }
    ]
  },
  {
    id: "git-al-dia", title: "Poner la rama al día", topic: "Historial claro", difficulty: "Difícil", base: "tienda",
    extra: "git switch -c iva\nsed -i 's/return suma;/return suma * 1.21;/' total.js\ngit commit -am \"Suma el impuesto\"\ngit switch main\nsed -i 's/return suma;/return Math.round(suma);/' total.js\ngit commit -am \"Redondea el total\"\ngit switch iva",
    description: "Estás en la rama `iva`, y `main` avanzó. Pon tu rama al día con `rebase`, para que tu commit quede encima del último de `main`.\n\nHay un conflicto en total.js. Tiene que terminar en `return Math.round(suma * 1.21);`.",
    hints: ["Estando en iva: git rebase main. Mira qué quedó en total.js.", "Edita el archivo en «Archivos»: deja una sola línea con return y ninguna marca.", "Después, git add total.js y git rebase --continue. En un rebase no se usa git commit."],
    explanation: "Con el conflicto resuelto en tu rama, unirla después en main será un simple avance. El trabajo difícil queda de tu lado.",
    solution: "git rebase main\nprintf 'function total(precios) {\\n  let suma = 0;\\n  for (const p of precios) suma += p;\\n  return Math.round(suma * 1.21);\\n}\\n' > total.js\ngit add total.js\ngit rebase --continue",
    tests: [
      { text: "Tu commit está encima del último de main", look: ["ramas", "iva"], expected: ["Suma el impuesto", "Redondea el total", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "total.js redondea y suma el impuesto", look: ["archivos", "total.js"], expected: "function total(precios) {\n  let suma = 0;\n  for (const p of precios) suma += p;\n  return Math.round(suma * 1.21);\n}\n" },
      { text: "Sin commits de unión", look: "uniones", expected: 0 },
      { text: "Terminaste el rebase, en la rama iva", look: "rama", expected: "iva" }
    ]
  },
  {
    id: "git-arreglo-urgente", title: "Solo el arreglo", topic: "Historial claro", difficulty: "Media", base: "equipo",
    extra: "git switch -c rediseno\necho \"// a medias\" > nuevo.js\ngit add .\ngit commit -m \"Empieza el rediseño\"\nsed -i 's/suma += p/suma += Number(p)/' total.js\ngit commit -am \"Acepta precios como texto\"\necho \"// sigue\" >> nuevo.js\ngit commit -am \"Sigue el rediseño\"",
    description: "En la rama `rediseno` hay tres commits. Uno de ellos, «Acepta precios como texto», corrige un error que ya está molestando a los clientes. Los otros dos no están listos.\n\nLleva solo ese arreglo a `main` y súbelo.",
    hints: ["Busca el commit con git log --oneline: es el del medio.", "Para copiar un solo commit: ve a main y usa git cherry-pick.", "Desde main, es rediseno~1: git cherry-pick rediseno~1. Falta git push."],
    explanation: "cherry-pick copia un solo commit a otra rama y deja el resto donde estaba. Se pudo porque el arreglo iba solo en su commit; mezclado con otros cambios, habría que haberlo separado a mano.",
    solution: "git switch main\ngit cherry-pick rediseno~1\ngit push",
    tests: [
      { text: "En el servidor, main tiene solo el arreglo de más", look: ["servidor", "main"], expected: ["Acepta precios como texto", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "Y el arreglo está completo", look: ["subido", "main", "total.js"], expected: "function total(precios) {\n  let suma = 0;\n  for (const p of precios) suma += Number(p);\n  return suma;\n}\n" },
      { text: "La rama rediseno conserva sus tres commits", look: ["ramas", "rediseno"], expected: ["Sigue el rediseño", "Acepta precios como texto", "Empieza el rediseño", "Explica cómo abrirla", "Agrega el total", "Primera versión"] }
    ]
  },
  {
    id: "git-stash-urgente", title: "Guardar a medias con stash", topic: "Deshacer sin miedo", difficulty: "Media", base: "tienda",
    conceptos: ["git-deshacer", "git-ramas"],
    extra: "git switch -c mejoras\necho \"// borrador\" >> total.js",
    description: "Estás en la rama `mejoras` con un cambio sin terminar en `total.js`. Necesitas pasar a `main` para agregar la línea `v1.1` al final de `README.md` y hacer un commit llamado `Actualiza versión`, y luego volver a `mejoras` recuperando tu borrador en `total.js` sin dejar nada en el stash.",
    hints: [
      "Guarda el cambio pendiente con git stash antes de cambiar a main.",
      "En main ejecuta echo \"v1.1\" >> README.md y git commit -am \"Actualiza versión\".",
      "Vuelve con git switch mejoras y recupera tu cambio con git stash pop."
    ],
    explanation: "git stash aparta tus cambios sin commitear para dejarte la carpeta limpia, cambiar de rama para un arreglo rápido y retomar exactamente donde estabas con git stash pop.",
    solution: "git stash\ngit switch main\necho \"v1.1\" >> README.md\ngit commit -am \"Actualiza versión\"\ngit switch mejoras\ngit stash pop",
    tests: [
      { text: "main tiene el commit «Actualiza versión»", look: ["ramas", "main"], expected: ["Actualiza versión", "Explica cómo abrirla", "Agrega el total", "Primera versión"] },
      { text: "Volviste a mejoras con el borrador recuperado en total.js", look: ["rama"], expected: "mejoras" },
      { text: "total.js sigue modificado sin haberse mezclado en main", look: "modificado", expected: ["total.js"] },
      { text: "No quedó nada pendiente en el stash", look: "enStash", expected: 0 }
    ]
  },
  {
    id: "git-lanzar-version", title: "Etiquetar una versión publicada", topic: "Leer el historial", difficulty: "Fácil", base: "tienda",
    conceptos: ["git-historial", "git-guardar"],
    description: "La versión actual de `main` está lista para salir. Agrega la línea `1.0.0` en un archivo nuevo llamado `VERSION`, haz un commit con mensaje `Versión 1.0.0` y marca ese commit con la etiqueta `v1.0.0`.",
    hints: [
      "Crea el archivo con echo \"1.0.0\" > VERSION y agrégalo con git add VERSION.",
      "Guarda el commit con git commit -m \"Versión 1.0.0\".",
      "Crea la etiqueta sobre HEAD con git tag v1.0.0."
    ],
    explanation: "Las etiquetas (git tag) fijan un nombre permanente y legible a un commit exacto para identificar lanzamientos en producción.",
    solution: "echo \"1.0.0\" > VERSION\ngit add VERSION\ngit commit -m \"Versión 1.0.0\"\ngit tag v1.0.0",
    tests: [
      { text: "Existe el commit «Versión 1.0.0» con el archivo VERSION", look: ["archivos", "VERSION"], expected: "1.0.0\n" },
      { text: "La etiqueta v1.0.0 apunta al commit «Versión 1.0.0»", look: ["etiquetas", "v1.0.0"], expected: "Versión 1.0.0" }
    ]
  }
].map(ex => ({ ...ex, lang: "git", fn: "", example: "", starter: "" })));
