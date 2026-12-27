# Desafío Diario JavaScript

Un desafío de lógica en JavaScript por día, con **modo tutor**: intentás primero tu solución, pedís pistas progresivas si te trabás y la solución completa solo aparece al completar el desafío.

Sin build: HTML, CSS y JavaScript puro. La única librería es el compilador de TypeScript, incluido en `vendor/`.

## Cómo usarlo

Abrí `index.html` en el navegador, o servilo con cualquier servidor estático:

```bash
npx serve .
# o
python3 -m http.server 8000
```

También funciona publicado con GitHub Pages (Settings → Pages → rama `main`, carpeta raíz).

## Qué incluye

- **86 ejercicios**: 70 de JavaScript (arrays, strings, objetos, closures, recursión, promesas, errores y algoritmos clásicos) y 16 de TypeScript.
- **Desafío diario** según la fecha de **America/Sao_Paulo**, igual para todos. La dificultad sube durante la semana: lunes y martes fácil, de miércoles a viernes media, sábado y domingo difícil. Solo salen ejercicios de JavaScript.
- **TypeScript de verdad**: el compilador 5.9 comprueba tus tipos en el navegador, en modo `strict` y con los errores en español. Se descarga (1 MB comprimido) la primera vez que abrís uno de estos ejercicios.
- **Repaso espaciado**: los ejercicios que resolviste con pistas o con 4 ejecuciones o más vuelven a los 2, 7 y 21 días.
- **Practicar**: biblioteca con todos los ejercicios y filtros por tema, dificultad y estado. La práctica no cambia la racha.
- **Editor de código** pensado para el celular (probado en pantallas tipo Galaxy A55): botones grandes de al menos 44 px, numeración de líneas y soporte de Tab.
- **Tests en el navegador**: tu función se ejecuta contra casos de prueba y ves qué pasó y qué falló, con valores esperados y obtenidos.
- **Ejecución segura**: tu código corre en un Web Worker aparte, sin acceso a la página. Si tarda más de 2 segundos (por ejemplo, un bucle infinito) se detiene solo y la app sigue funcionando.
- **Consola**: lo que imprimís con `console.log` se ve debajo de los tests, agrupado por test.
- **Reglas verificadas**: si el enunciado prohíbe algo (usar `indexOf`, modificar el array original…), se comprueba además de los tests.
- **Barra de símbolos** en pantallas táctiles: `{ }`, `( )`, `[ ]`, `=>` y otros sin cambiar de teclado.
- **Cambio de día automático**: a medianoche aparece el desafío nuevo sin recargar; si estás escribiendo, primero te avisa.
- **Pistas progresivas**: hasta 3 pistas por ejercicio, de la más general a la más concreta. Nunca la solución de entrada.
- **Explicación al completar**: por qué funciona la solución y su complejidad.
- **Racha con protector**: cada semana, de lunes a domingo, un día sin completar no corta la racha.
- **Progreso**: calendario mensual, 18 logros, estadísticas e historial. Se guarda en `localStorage`.
- **Copia de seguridad**: exportá tu progreso a un archivo e importalo en otro dispositivo. Al importar se suma, no se borra nada.
- **Instalable y sin conexión**: publicada con HTTPS se puede instalar y funciona sin internet después de la primera visita.
- **Colores de sintaxis** en el editor, los ejemplos y las lecciones.
- **Ruta de aprendizaje**: JavaScript → TypeScript → React. Los temas de JavaScript y TypeScript tienen lección corta, ejercicios y progreso; los de React, por ahora, se marcan a mano.

## Estructura

```
index.html     Estructura de la página (Hoy / Practicar / Ruta / Progreso)
styles.css     Diseño oscuro tipo IDE, mobile-first
exercises.js   Ejercicios con sus pistas, soluciones y tests
exercises-ts.js   Ejercicios de TypeScript, con pruebas de tipos
ruta.js        Temas, lecciones y ejercicios de cada tema
app.js         Desafío diario, ejecución de tests, práctica y navegación
progreso.js    Racha, logros, calendario y copia de seguridad
repaso.js      Repaso espaciado
tipos.js       Comprobación de tipos
resaltar.js    Colores de sintaxis
vendor/        TypeScript 5.9.3 (Microsoft, licencia Apache 2.0)
sw.js          Uso sin conexión (si agregás un archivo, sumalo a su lista FILES)
manifest.webmanifest, icons/   Datos e íconos para instalar la app
```

## Agregar ejercicios

1. Sumá un objeto **al final** del array `EXERCISES` en `exercises.js`. Los campos están explicados al principio de ese archivo.
2. Poné `since` con una **fecha futura** (`"AAAA-MM-DD"`): desde ese día entra en la rotación, sin cambiar los desafíos de días ya pasados.
   Los de TypeScript van en `exercises-ts.js` y no llevan `since`, porque no entran en el desafío diario.
3. Agregá su `id` al tema que corresponda en `ruta.js`.

Las restricciones del enunciado van en `rules`: `{ type: "forbid", pattern, message }`, `{ type: "require", pattern, message }`, `{ type: "loop", message }` o `{ type: "no-mutate", message }`.
