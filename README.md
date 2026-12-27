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

Sumá un objeto al array `EXERCISES` en `app.js` con `id`, `title`, `topic`, `difficulty`, `fn` (nombre de la función), `description`, `example`, `starter`, `hints` (3), `explanation`, `solution` y `tests` (`{ args: [...], expected: ... }`). La rotación diaria se ajusta sola.
