## Primero, que falle siempre
Un error que aparece «a veces» no se puede arreglar. El primer paso es encontrar los datos con los que falla siempre, y escribirlos.

Pregunta: qué hiciste, qué esperabas y qué pasó. Las tres respuestas son el informe del error.

```js
function iniciales(nombre) {
  return nombre.split(" ").map(p => p[0]).join("");
}

console.log(iniciales("Ana Torres"));
console.log(iniciales("Ana  Torres"));
console.log("Ana  Torres".split(" "));
```
> AT
> AT
> ["Ana", "", "Torres"]

? Te escriben: «no funciona el buscador». ¿Qué preguntas primero?
+ Qué escribiste, qué apareció y qué esperabas ver
- Qué teléfono tienes | Puede importar después. Sin saber qué falla, no.
- Si probaste reiniciando | Quizá tape el problema, y no te dice nada de la causa.
= Con esas tres respuestas puedes repetirlo en tu máquina.

## Corta el problema por la mitad
Hay un dato que entra bien y sale mal. Mira el valor en el medio: si ahí todavía está bien, el error viene después; si ya está mal, antes. Repite con la mitad que queda.

En veinte pasos encuentras un error entre un millón de líneas.

```js
const texto = "10;20;x;40";

const partes = texto.split(";");
const numeros = partes.map(Number);
console.log(numeros); // aquí ya está mal

const total = numeros.reduce((a, b) => a + b, 0);
console.log(total);
```
> [10, 20, NaN, 40]
> NaN

?? ¿Dónde está la causa?
+ En los datos: hay una `x` donde debía ir un número
- En `reduce` | Hace bien su parte: suma lo que le dan.
- En `split` | Cortó donde tenía que cortar.
= El error se ve al final, pero nació antes. Decide qué hacer con lo que no es un número, y hazlo al convertir.

## Una hipótesis por vez
Escribe qué crees que pasa y haz una prueba que lo confirme o lo descarte. Si cambias tres cosas a la vez y se arregla, no sabes cuál era, ni si las otras dos rompieron algo.

```js
// Hipótesis: el descuento 0 se ignora
function precio(base, descuento) {
  return base - (descuento || 10);
}

console.log(precio(100, 20));
console.log(precio(100, 0));
```
> 80
> 90

?? ¿Qué confirma la hipótesis?
+ Con 0 resta 10, y debía dar 100
- Que con 20 da 80 | Eso está bien: no dice nada del 0.
- Que `descuento` llega como texto | Aquí llegan números; sería otra hipótesis.
= `||` toma el 0 como si faltara. La solución es `??`.

## Arregla la causa
Puedes tapar un síntoma con un `if` justo donde se nota. El error sigue ahí y va a aparecer en otro lado.

Pregunta «¿y por qué?» hasta llegar a algo que, si lo arreglas, hace innecesario el parche. Después escribe un test con el caso que fallaba: así no vuelve.

```js
const promedio = notas => {
  if (notas.length === 0) return null;
  return notas.reduce((a, b) => a + b, 0) / notas.length;
};

console.log(promedio([8, 6]) === 7);
console.log(promedio([]) === null);
```
> true
> true

? La pantalla muestra «NaN años». ¿Cuál es la mejor solución?
+ Encontrar por qué la fecha de nacimiento llega vacía
- Mostrar «0 años» si es `NaN` | Cambia un error visible por un dato falso, que es peor.
- Ocultar el texto si es `NaN` | El dato sigue faltando, y ahora nadie se entera.
= A veces el parche hace falta hoy. Hazlo, pero anota la causa y vuelve.

## Error típico: culpar a lo de afuera
«Es el navegador», «es la librería». Pasa, pero muy poco: millones de personas usan esa función, y tu línea la escribiste ayer.

Empieza por lo último que cambió. Con Git, `git diff` te lo muestra.

```js
const numeros = [5, 20, 100];
console.log(numeros.includes("20"));
console.log(["1", "2", "3"].map(parseInt));
```
> false
> [1, NaN, NaN]

?? ¿Por qué `map(parseInt)` da eso?
+ `map` le pasa también la posición, y `parseInt` la toma como la base
- Hay un error en `parseInt` | Hace lo que dice su documentación: el segundo parámetro es la base.
- Los textos tienen espacios | No tienen ninguno.
= Cuando algo «no puede ser», lee la documentación de lo que estás usando. Casi siempre está ahí.
