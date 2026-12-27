# Desafío Diario JavaScript

Un desafío de lógica en JavaScript por día, con **modo tutor**: intentás primero tu solución, pedís pistas progresivas si te trabás y la solución completa solo aparece al completar el desafío.

Sin dependencias, sin build: HTML, CSS y JavaScript puro.

## Cómo usarlo

Abrí `index.html` en el navegador, o servilo con cualquier servidor estático:

```bash
npx serve .
# o
python3 -m http.server 8000
```

También funciona publicado con GitHub Pages (Settings → Pages → rama `main`, carpeta raíz).

## Qué incluye

- **32 ejercicios** de lógica (arrays, strings, objetos, algoritmos clásicos como Kadane, Euclides, Fibonacci, pilas…) que rotan según la fecha calendario de **America/Sao_Paulo**: cada día hay un desafío distinto y todos ven el mismo.
- **Editor de código** pensado para el celular (probado en pantallas tipo Galaxy A55): botones grandes de al menos 44 px, numeración de líneas y soporte de Tab.
- **Tests en el navegador**: tu función se ejecuta contra casos de prueba y ves qué pasó y qué falló, con valores esperados y obtenidos.
- **Ejecución segura**: tu código corre en un Web Worker aparte, sin acceso a la página. Si tarda más de 2 segundos (por ejemplo, un bucle infinito) se detiene solo y la app sigue funcionando.
- **Consola**: lo que imprimís con `console.log` se ve debajo de los tests, agrupado por test.
- **Reglas verificadas**: si el enunciado prohíbe algo (usar `indexOf`, modificar el array original…), se comprueba además de los tests.
- **Barra de símbolos** en pantallas táctiles: `{ }`, `( )`, `[ ]`, `=>` y otros sin cambiar de teclado.
- **Cambio de día automático**: a medianoche aparece el desafío nuevo sin recargar; si estás escribiendo, primero te avisa.
- **Pistas progresivas**: hasta 3 pistas por ejercicio, de la más general a la más concreta. Nunca la solución de entrada.
- **Explicación al completar**: por qué funciona la solución y su complejidad.
- **Racha e historial**: progreso guardado en `localStorage` (desafíos completados, racha de días, borrador del código del día).
- **Ruta de aprendizaje**: panorama ordenado JavaScript → TypeScript → React con los temas de cada etapa.

## Estructura

```
index.html   Estructura de la página (Desafío / Ruta / Historial)
styles.css   Diseño oscuro tipo IDE, mobile-first
app.js       Ejercicios, lógica del desafío diario, tests y progreso
```

## Agregar ejercicios

Sumá un objeto al array `EXERCISES` en `app.js` con `id`, `title`, `topic`, `difficulty`, `fn` (nombre de la función), `description`, `example`, `starter`, `hints` (3), `explanation`, `solution` y `tests` (`{ args: [...], expected: ... }`). Opcionalmente, `rules` con las restricciones del enunciado: `{ type: "forbid", pattern, message }`, `{ type: "loop", message }` o `{ type: "no-mutate", message }`. La rotación diaria se ajusta sola.
