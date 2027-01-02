# Lecciones por pasos

Cada archivo de `lecciones/` es la lección de un tema de la ruta: el nombre es el `id` del tema en `ruta.js` (`arrays.md` → tema `arrays`). Un tema sin archivo muestra el texto corto de `ruta.js`.

Después de cambiar algo:

```bash
npm install
npm run lecciones
```

Ejecuta cada ejemplo y cada pregunta con el motor de la app y, si todo da lo que dice, escribe `lecciones.js`. Usa Chrome, o el navegador que indiques en `CHROME_PATH`. En GitHub se comprueba en cada cambio.

Una lección enseña todo lo que piden los ejercicios de su tema: si agregas uno que usa algo nuevo, agrega antes el paso que lo explica.

Escribe siempre el texto y los ejemplos con tus palabras. Si un libro ayuda a ampliar el tema, agrega la página en `LECTURAS`, al final de `ruta.js`: aparece al terminar la lección, en «Para leer más».

## Formato

````
## Título del paso
Texto. El código va entre `comillas invertidas`. Una línea en blanco separa párrafos.

```js
console.log(1 + 1);
```
> 2

? ¿Qué imprime?
```js
console.log("1" + 1);
```
+ `11`
- `2` | Por qué esta respuesta no es.
- `NaN` | Por qué esta tampoco.
= Por qué la correcta es correcta.
````

- `>` es lo que tiene que imprimir el ejemplo, una línea por cada `console.log`. No se muestra en la app: quien aprende lo ve al ejecutarlo.
- Cada paso lleva una pregunta con una respuesta correcta (`+`), dos equivocadas (`-`) y la explicación (`=`). El orden se mezcla en la app.
- Las preguntas vuelven a salir en el entrenamiento, fuera de la lección. Si una habla del ejemplo del paso, empieza con `??` en lugar de `?` y allí se muestra con él.
- Si la pregunta empieza por «¿Qué imprime», la respuesta correcta es la salida real; varias líneas se separan con coma y espacio.
- Si el código tiene `____`, las respuestas van en ese hueco. Hace falta `>` con el resultado esperado, y las equivocadas no pueden darlo.
- Un bloque `html` antes del `js` es la página sobre la que trabaja el ejemplo.
- Un bloque `ts` se comprueba con TypeScript antes de ejecutarlo. Si tiene errores a propósito, van debajo como `! línea código` (por ejemplo, `! 2 2322`), uno por renglón, tanto en el ejemplo como en la pregunta. Con errores no se ejecuta.
- En «¿Qué tipo tiene `x`?» y «¿Qué es el tipo `X`?» se comprueba que la respuesta correcta sea exactamente ese tipo y las otras no.
- Un bloque `jsx` o `tsx` dibuja el componente `App`. Debajo va lo que se ve, `@ texto`, y lo que se ve después de usarlo: `@ await click("Sumar"); | texto`. El texto es el de toda la página, sin separar los elementos. Se usan las mismas funciones que en los tests de `vista.js`.
- Un bloque `html` solo es una página; un `html` seguido de `css`, la página y su aspecto. Lo que tiene que cumplirse va en `@ = expresión | valor`, por ejemplo `@ = style("p", "color") | rgb(0, 128, 0)`. Hay `text`, `texts`, `has`, `attr`, `style`, `box` y `declared`, y `await viewport(360);` cambia el ancho. Con `html ancho` la vista previa se puede ver como en una pantalla grande.
- Un bloque `node` corre con el Node de práctica (`nodo.js`): archivos, carpetas, servidores, streams, `readline` y `events`. `npm run nodo` lo ejecuta además con el de verdad, en una carpeta vacía: tiene que dar lo mismo, así que imprime textos y números, cierra los servidores y no dependas del orden de los archivos.
- Un bloque `sql tienda` ejecuta una consulta sobre esa base de `bases.js` (`tienda` o `deposito`), recién creada. En `>` van los nombres de las columnas y después cada fila, separados por ` | `. En una pregunta que empieza por «¿Qué devuelve», la respuesta son las filas separadas por coma, sin los nombres.
- Un bloque `git tienda` son órdenes de la terminal, una por línea, sobre un proyecto de `REPOS` en `git.js` (`vacio`, `tienda` o `equipo`). Con `@luis` delante, las ejecuta un compañero en su computadora. En `>` va todo lo que responden, sin las órdenes. `npm run git` lo ejecuta además con Git de verdad: tiene que dar lo mismo.
- Un bloque `python` corre con el intérprete de la app ([python.md](python.md)). `< texto`, debajo del código, es lo que alguien respondería a cada `input()`. Un gráfico se anota como `> [gráfico]`. Con `# archivo: nombre.py` empieza otro archivo, y `python django` lo ejecuta sobre un proyecto de Django ya creado.
- Un bloque `bash proyecto` es un guion que empieza en `/proyecto`, con los archivos de `BASH_BASES` ([bash.md](bash.md)). `< texto` es lo que alguien respondería a cada `read`.
- `js red`, antes del `jsx`, es una API de práctica con `mockFetch`; `espera` es lo que tarda.
- Un bloque `java` es un programa entero, con su `main`, o solo unas líneas: `java.js` agrega la clase y los `import` más usados. Se ejecuta con el compilador de la app, y `npm run java:real` compara la salida con la del JDK instalado (21 o más nuevo).
- `js fijo`, `java fijo`, `bash fijo`, `sql fijo` o `html fijo` es un ejemplo que se lee y no se ejecuta, como los que usan varios archivos.

Las líneas de código de hasta 44 caracteres se ven completas en un celular.
