# Compila

Aprender a programar un poco cada día: HTML y CSS, JavaScript, TypeScript, React, Node.js, SQL, Git y Java, con lecciones, proyectos y un desafío diario. Antes se llamaba «Desafío Diario JavaScript»: el repositorio y el identificador de la app conservan ese nombre, para que las actualizaciones y el progreso sigan funcionando.

Todo tiene **modo tutor**: intentas primero tu solución, pides pistas progresivas si te atascas y la solución completa solo aparece al completar el desafío.

HTML, CSS y JavaScript puro. Las únicas librerías son el compilador de TypeScript y React, incluidos en `vendor/` y usados solo en sus ejercicios, el SDK de Appwrite para la cuenta, una parte de Motion para la bienvenida, Prettier para ordenar el código y canvas-confetti. Los iconos son de Lucide y las fechas de los repasos las calcula ts-fsrs.

## Cómo usarlo

Está pensada para usarse publicada (GitHub Pages, Vercel…). Para probarla en tu equipo, sírvela con cualquier servidor estático:

```bash
npx serve .
# o
python3 -m http.server 8000
```

Así funciona sin cuenta, para desarrollar. La versión publicada pide iniciar sesión y sincroniza entre dispositivos: `npm run build` genera `dist/` con tu configuración de Appwrite. La guía de Appwrite y Vercel está en [docs/appwrite.md](docs/appwrite.md).

## Qué incluye

- **403 ejercicios**: 30 de HTML y CSS, 172 de JavaScript (arrays, strings, objetos, clases, Map y Set, recursión, expresiones regulares, promesas, errores, algoritmos, DOM, canvas, animación, archivos, direcciones, cookies, tiempo real, programación funcional, los temas «a fondo» y código para leer, arreglar, mejorar y probar), 39 de TypeScript, 42 de React, 17 de Node.js, 41 de SQL, 14 de Git y 48 de Java.
- **App para Android**: [descarga el APK](https://github.com/Bernard301094/desafio-diario-javascript/releases/latest) o crea el tuyo con [docs/android.md](docs/android.md). Misma cuenta y mismo progreso que en la web; funciona sin conexión y recibe los desafíos nuevos.
- **Desafíos nuevos cada semana**: los crea una IA para los conceptos con menos ejercicios, en seis lenguajes; se comprueban ejecutándolos y nadie los ve hasta que se aprueban. Cómo funciona: [docs/fabrica.md](docs/fabrica.md).
- **Desafío diario** según lo que estudias: los lenguajes con lecciones terminadas o ejercicios resueltos se turnan, y cuentan más los recientes. Repasa los conceptos que ya viste, empezando por los que estás por olvidar, siempre con un ejercicio que no resolviste. Si no queda ninguno, vuelve el que resolviste hace más tiempo, nunca uno de las últimas dos semanas. La dificultad va con el día: lunes y martes fácil, de miércoles a viernes media, sábado y domingo difícil. Se puede cambiar por el de otro lenguaje. Si todavía no estudiaste nada, sale uno de JavaScript del calendario. El día cambia a medianoche de **America/Sao_Paulo**.
- **TypeScript de verdad**: el compilador 5.9 comprueba tus tipos en el navegador, en modo `strict` y con los errores en español. Se descarga (1 MB comprimido) la primera vez que abres uno de estos ejercicios.
- **React y DOM con vista previa**: escribes componentes, o código sobre una página de ejemplo, y los usas ahí mismo. Los tests tocan botones y escriben en los campos como una persona. Todo corre en un iframe aislado, protegido contra bucles infinitos.
- **HTML y CSS con vista previa**: escribes la página o su aspecto y ves el resultado, también como en una pantalla ancha. Los tests miden lo que se ve, y la app avisa de lo que el navegador ignora en silencio: una propiedad mal escrita, un punto y coma o una etiqueta sin cerrar.
- **Node.js sin salir de la app**: archivos, carpetas y servidores dentro de un Node de práctica, con los mismos `import` y los mismos errores. `npm run nodo` comprueba que cada ejemplo y cada solución den lo mismo en Node de verdad, y cada ejemplo se copia listo para pegar en Termux.
- **SQL de verdad**: SQLite dentro de la app, sin conexión. Las consultas corren sobre una tienda y un depósito de práctica, los resultados se ven como tablas y los errores se explican en español. Las lecciones señalan lo que cambia en SQL Server.
- **Java de verdad**: el compilador del JDK dentro de la app, con los errores en español. Puedes escribir un programa entero o solo unas líneas. Se descarga (4,5 MB comprimido) la primera vez que lo usas; en el APK ya viene. `npm run java:real` comprueba con el JDK instalado que cada ejemplo y cada solución den lo mismo.
- **Python completo**: Python 3.14, el mismo intérprete de una computadora, con la biblioteca estándar, matplotlib, numpy, pygame, pygal, requests y Django. Viene entero con la app (33 MB) y funciona sin conexión. `input()` pregunta en la consola, los gráficos y las páginas de Django se ven debajo del código, los juegos se juegan con botones en la pantalla y los errores se explican en español. Cómo funciona: [docs/python.md](docs/python.md).
- **Bash completo**: la terminal de Linux sin conexión, con guiones, funciones, listas y unos 80 programas (`grep`, `sed`, `awk`, `find`, `jq`, `tar`…) sobre una carpeta de práctica. Un guion se ejecuta con sus datos, `read` pregunta en la consola y los errores se explican en español. Cada ejemplo y cada solución dieron lo mismo en GNU Bash. Cómo funciona: [docs/bash.md](docs/bash.md).
- **Cursos de tus libros**: *Head First Java*, *Head First SQL*, *Learning TypeScript*, *Learning React* y *Curso Intensivo de Python*, capítulo por capítulo, con los temas de la ruta que enseñan lo mismo, tu avance y la página donde seguir leyendo.
- **Terminal de Git**: escribes los comandos y ves su respuesta, el historial dibujado y los archivos. Hay ramas, conflictos, `rebase`, `stash`, un servidor y un compañero que también sube cambios. `npm run git` ejecuta lo mismo con Git de verdad y compara cada respuesta, hasta el código de cada commit.
- **Cuaderno**: notas con tu propio código, sin enunciado ni tests: JavaScript, TypeScript, páginas completas, React, Node.js, SQL, Git y Java. Los ejemplos de las lecciones se pueden mandar ahí para seguirlos. Van en la copia de seguridad y en tu cuenta.
- **Entrenador**: mide cada tema con tus respuestas y ejercicios, y cada día arma hasta 8 preguntas con lo que estás por olvidar. Lo que aciertas vuelve justo antes de que lo olvides; lo que fallas, mañana. Muestra tu punto más flojo y cuántos ejercicios resuelves a la primera y sin pistas.
- **Prueba de nivel** por etapa: una o dos preguntas por tema, sin decir qué estuvo bien hasta el final. Dice por dónde empezar y se puede repetir para comparar.
- **Recordatorio diario** en la app de Android, a la hora que elijas y solo si falta el desafío del día.
- **Repaso espaciado**: los ejercicios que resolviste con pistas o con 4 envíos o más vuelven a los 2 días, y después cada vez más tarde según cómo te salgan: al primer envío, con más envíos o con pistas. Las fechas las calcula [FSRS](https://github.com/open-spaced-repetition/ts-fsrs), un modelo de la memoria. En el segundo repaso, 42 de ellos cambian de enunciado, para practicar el concepto y no la memoria.
- **Practicar**: biblioteca con todos los ejercicios y filtros por tema, dificultad y estado. La práctica no cambia la racha.
- **Ejecutar y enviar** son dos botones. Ejecutar corre tu código con los valores que elijas en «Probar con» y muestra el resultado y la consola, sin contar como intento. Enviar solución lo evalúa con todos los tests.
- **Editor con sugerencias**: mientras escribes ofrece métodos, variables, atributos y propiedades, con su explicación en español y los parámetros de cada función. Usa el motor de TypeScript, y en los ejercicios de JavaScript deduce los tipos de los tests. Cierra paréntesis y comillas, pone la sangría y da un color a cada parte del código. En HTML y React basta con el nombre de la etiqueta: `h1` se completa como `<h1></h1>`, con el cursor en el centro. Se apaga en Progreso.
- **Ordenar**: pone la sangría, los espacios y los saltos de línea con Prettier en JavaScript, TypeScript, React, HTML y CSS. También con Shift + Alt + F.
- **Sonidos, vibración y confeti** al responder. Los sonidos se crean en el momento, sin archivos, y se silencian con el altavoz de cada pantalla o en Progreso.
- **Diseño para el celular** (Galaxy A55): bloques de color grandes y redondeados, un fondo que se tiñe con la sección y una barra flotante. Los días seguidos se unen en una banda y el círculo ondulado marca lo que completaste. La hoja de ayer se va al empezar el día, los resultados aparecen uno a uno y los botones responden con rebote. Respeta la opción de reducir movimiento, y la vibración se puede apagar en Progreso. Temas claro, oscuro y del sistema.
- **Editor para el celular**: mientras escribes, los símbolos y el botón de ejecutar quedan pegados al teclado.
- **Tests en el navegador**: tu función se ejecuta contra casos de prueba y ves qué pasó y qué falló, con valores esperados y obtenidos.
- **Ejecución segura**: tu código corre en un Web Worker aparte, sin acceso a la página. Si tarda más de 2 segundos (por ejemplo, un bucle infinito) se detiene solo y la app sigue funcionando.
- **Consola**: lo que imprimes con `console.log` se ve debajo de los tests, agrupado por test.
- **Reglas verificadas**: si el enunciado prohíbe algo (usar `indexOf`, modificar el array original…), se comprueba además de los tests.
- **Cambio de día automático**: a medianoche aparece el desafío nuevo sin recargar; si estás escribiendo, primero te avisa.
- **Tutor con IA** (opcional): disponible en todos los ejercicios y proyectos, antes o después de fallar. Da una pista, después una pregunta y, si sigues sin verlo, un ejemplo parecido; nunca la solución. También puedes escribirle tu duda. Usa los planes gratuitos de Groq y OpenRouter; sin conexión o sin cuota quedan las pistas. Con el ejercicio resuelto, puede revisar tu código: un acierto y una mejora. Cómo activarlo: [docs/ia.md](docs/ia.md).
- **Errores frecuentes**: si tu resultado coincide con el de un error conocido, ves una pregunta sobre él, sin IA ni conexión.
- **Pistas progresivas**: hasta 3 pistas por ejercicio, de la más general a la más concreta. Nunca la solución desde el principio.
- **Explicación al completar**: por qué funciona la solución y qué fallaría de otra forma, en palabras simples.
- **Racha con protector**: cada semana, de lunes a domingo, un día sin completar no corta la racha.
- **Progreso**: calendario mensual, 34 logros, estadísticas e historial. Se guarda en `localStorage`.
- **Cuenta**: sin iniciar sesión solo se ve la pantalla de acceso. Entras con un código que llega a tu correo y tu progreso se combina en todos tus dispositivos. Después también funciona sin conexión y se sincroniza al volver. Al cerrar la sesión, el progreso se borra del dispositivo y queda en tu cuenta.
- **Copia de seguridad**: exporta tu progreso a un archivo e impórtalo en otro dispositivo. Al importar se suma, no se borra nada.
- **Instalable y sin conexión**: publicada con HTTPS se puede instalar y funciona sin internet después de la primera visita.
- **Lecciones por pasos** en los 146 temas de HTML, CSS, JavaScript, TypeScript, React, Node.js, SQL, depurar y mejorar código, Git y Java: explicación corta, ejemplo que puedes cambiar y ejecutar (con los errores de tipos en español y la vista previa de cada componente) y una pregunta que explica cada respuesta. Cómo se escriben: [docs/lecciones.md](docs/lecciones.md).
- **Proyectos guiados**: una lista de tareas, un juego de memoria, un buscador con API, un carrito en React, un editor de pixel art, un lenguaje de programación propio, un robot repartidor, un sitio con avisos en vivo y un juego de plataformas, en 5 o 6 etapas con tests. Cada etapa sigue con tu propio código y al final te llevas la app completa. Cómo se escriben: [docs/proyectos.md](docs/proyectos.md).
- **Colores de sintaxis** en el editor, los ejemplos y las lecciones.
- **Ruta de aprendizaje**: HTML y CSS → JavaScript → TypeScript → React → Node.js → SQL → depurar y mejorar → Git → Java. Un índice lleva a cada curso. Cada tema tiene su lección y casi todos, ejercicios con progreso. Los que no (como módulos, tsconfig, React Router o los permisos de SQL) se completan al terminar la lección.

## Estructura

```
index.html     Estructura de la página (Hoy / Practicar / Ruta / Progreso)
styles.css     Diseño y temas, mobile-first
fuentes/       Google Sans Flex, reducida a lo que se usa, y JetBrains Mono (licencia OFL)
exercises.js   Ejercicios con sus pistas, soluciones y tests
exercises-fondo.js   Ejercicios de los temas «a fondo» de JavaScript
exercises-ts.js      Ejercicios de TypeScript, con pruebas de tipos
exercises-react.js   Ejercicios de React
exercises-dom.js     Ejercicios del DOM, sobre una página de ejemplo
exercises-html.js    Ejercicios de HTML y CSS
exercises-node.js    Ejercicios de Node.js
exercises-sql.js     Ejercicios de SQL
exercises-oficio.js  Ejercicios de «Depurar y mejorar», SQL desde JavaScript y programación funcional
exercises-git.js     Ejercicios de Git
exercises-java.js    Ejercicios de Java
exercises-ia.js      Ejercicios creados con IA y aprobados (no editar a mano)
android.js     Lo propio del APK: botón «atrás», barras, desafíos nuevos y aviso de versión
ruta.js        Temas, resumen y ejercicios de cada tema
lecciones/     Lecciones por pasos, en texto
lecciones.js   Las mismas, para la app (se genera con npm run lecciones; no editar a mano)
leccion.js     Pantalla de la lección y ejecución de los ejemplos
proyectos/     Proyectos guiados, en texto
proyectos.js   Los mismos, para la app (se genera con npm run proyectos; no editar a mano)
proyecto.js    Pantalla del proyecto y etapas
app.js         Desafío diario, ejecución de tests, práctica y navegación
progreso.js    Racha, logros, calendario y copia de seguridad
memoria.js     Cuánto recuerdas de cada cosa y cuándo conviene repasarla (FSRS)
repaso.js      Repaso espaciado de ejercicios
entrenador.js  Preguntas del día, dominio de cada tema y pruebas de nivel
recordatorio.js  Avisos diarios del APK
tipos.js       Comprobación de tipos
vista.js       Vista previa y tests de React, el DOM, HTML y CSS
pagina.js      Lo propio de HTML y CSS: avisos y vista ancha
bases.js       Bases de datos de práctica
consultas.js   Consultas, tablas de resultados, tests y errores de SQL
sql-motor.js   SQLite, en un hilo aparte
git.js         Git de práctica: comandos, historial, archivos y servidor simulados
terminal.js    Pantalla de la terminal, dibujo del historial y tests de Git
java.js        Java: arma el programa, lo ejecuta y explica sus errores
java-motor.js  El compilador de Java, en un hilo aparte
cuaderno.js    Notas con código propio
elegir.js      Qué desafío toca cada día, según lo que estudias
conceptos.js   Qué practica cada ejercicio, para que «Hoy» repase sin repetir
cursos.js      Los libros, capítulo por capítulo
nodo.js        Node de práctica: archivos, servidores y terminal simulados
resaltar.js    Colores de sintaxis
probar.js      Botón Ejecutar y «Probar con»
resultado.js    El resultado de los tests: lo esperado, lo obtenido y su diferencia
sugerencias.js  Sugerencias, parámetros, pares y sangría del editor
sugerencias-java.js  Las sugerencias de Java: tipos, métodos y explicaciones
sugerencias-bash.js  Bash en el editor: colores, sugerencias y sangría
ordenar.js     Botón «Ordenar», con Prettier
referencia.js  Explicaciones en español, atajos y listas de HTML y CSS
idioma.js      Motor de las sugerencias, en un hilo aparte
vendor/        TypeScript 5.9.3 (Microsoft, licencia Apache 2.0), React 19.3.1 (Meta, licencia MIT) y SQLite, con sql.js 1.17.0 (licencia MIT). vendor/java/ se crea con npm run java, a partir del paquete @live-codes/java-wasm 0.1.0: javac (OpenJDK, GPL 2 con la excepción de Classpath) y TeaVM (Apache 2.0). prettier/ se copia con npm run prettier (Prettier 3.10.3, licencia MIT). confetti.js se crea con npm run confeti (canvas-confetti 1.9.4, licencia ISC). fsrs.js se crea con npm run fsrs (ts-fsrs 6.0.1, licencia MIT). motion.js se crea con npm run motion: solo `animate` y `spring` de Motion 15.0.3 (licencia MIT)
tutor.js       Tutor con IA, revisión de código, errores frecuentes y respaldo local
errores.js     Errores frecuentes (se genera con npm run errores; no editar a mano)
variantes.js   Otros enunciados para el repaso
alternativos.js  Más alternativas, de todos los lenguajes, para que «Hoy» no repita
funciones/tutor/     Función de Appwrite que pregunta a Groq y OpenRouter
scripts/ia/    Fábrica de desafíos, verificación de ejercicios y del calendario
nube.js        Acceso, cuenta y sincronización con Appwrite
config.js      Conexión con Appwrite (la completa npm run build)
scripts/       Compilación, creación de las tablas y proyecto de Android
iconos.js      Iconos de Lucide (están en index.html; se copian con npm run iconos, licencia ISC)
efectos.js     Sonidos, vibración y confeti al responder
vida.js        Colores de cada sección, animaciones y selector de temas
sw.js          Uso sin conexión (si agregas un archivo, súmalo a su lista FILES)
manifest.webmanifest, icons/   Datos e íconos para instalar la app
```

## Libros de apoyo

Los temas «a fondo» de JavaScript, Node.js, los cursos y las páginas de «Para leer más» se apoyan en seis libros. Los textos, los ejemplos y los ejercicios de la app son propios: de los libros solo se toman los temas y la página donde ampliarlos. También las ideas generales de dos proyectos, el editor de pixel art y el lenguaje.

- *Eloquent JavaScript*, 4.ª edición, de Marijn Haverbeke ([eloquentjavascript.net](https://eloquentjavascript.net/)), con licencia [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/). Las páginas son las de su traducción al español.
- *JavaScript: O Guia Definitivo*, 6.ª edición, de David Flanagan (O'Reilly y Bookman), con todos los derechos reservados.
- *Head First Java*, 3.ª edición, de Kathy Sierra, Bert Bates y Trisha Gee; *Head First SQL*, de Lynn Beighley; *Learning TypeScript*, de Josh Goldberg, y *Learning React*, de Alex Banks y Eve Porcello (O'Reilly), con todos los derechos reservados. Están en inglés: la app no los traduce ni los copia. El índice de cada curso está en `cursos.js`.

## Agregar ejercicios

1. Suma un objeto **al final** del array `EXERCISES` en `exercises.js`. Los campos están explicados al principio de ese archivo.
2. Pon `since` con una **fecha futura** (`"AAAA-MM-DD"`): desde ese día entra en la rotación, sin cambiar los desafíos de días ya pasados.
   Los de los temas «a fondo» van en `exercises-fondo.js` y los de «Depurar y mejorar», en `exercises-oficio.js`.
   Los de HTML y CSS en `exercises-html.js`, los de TypeScript en `exercises-ts.js`, los de React en `exercises-react.js`, los de Node en `exercises-node.js`, los de SQL en `exercises-sql.js`, los de Git en `exercises-git.js` y los de Java en `exercises-java.js`; no llevan `since`, porque no entran en el desafío diario.
3. Agrega su `id` al tema que corresponda en `ruta.js`, y sus conceptos en `conceptos.js` (se comprueba con `npm run conceptos`).
4. Opcional: sus errores frecuentes en `scripts/ia/errores-fuente.mjs` y otra versión del mismo concepto, en `variantes.js` (JavaScript) o `alternativos.js` (cualquier lenguaje). Cuantas más haya, menos se repite «Hoy».
5. Comprueba todo con `npm run errores` y `npm run verificar` (ver [docs/ia.md](docs/ia.md)).

Las restricciones del enunciado van en `rules`: `{ type: "forbid", pattern, message }`, `{ type: "require", pattern, message }`, `{ type: "loop", message }` o `{ type: "no-mutate", message }`.

## Rendimiento

- `npm run build` quita comentarios y espacios de los `.js` y del `.css`. Los nombres no cambian, porque algunas funciones se envían como texto a los marcos aislados.
- Practicar dibuja cada grupo cuando está por verse, y los temas de la ruta crean su contenido al abrirlos. Al salir de esas secciones, se vacían.
- Lo que escribes se guarda en la primera pausa y al salir de la app, no en cada letra.
- Los motores de TypeScript, SQL y Java se cierran tras un minuto en segundo plano, o un minuto y medio en pantallas sin código.
- En `styles.css` no hay `:has()` sobre `html` o `body`: obligan a recalcular la página entera con cada cambio.

## Pruebas

```bash
npm run pruebas      # la app en un Chrome del tamaño del teléfono, y su accesibilidad (axe-core)
npm run verificar    # las soluciones pasan sus tests, y los tests notan los errores
```

Con `CARPETA=dist npm run pruebas` se prueba la versión compilada, después de `npm run build`.

Las de `pruebas/` recorren lo principal: el desafío del día, un ejercicio de cada lenguaje, las lecciones, el cuaderno, la copia de seguridad y cada pantalla en claro y en oscuro. Usan el Chrome instalado, o el de `CHROME_PATH`. GitHub ejecuta todo en cada cambio.
