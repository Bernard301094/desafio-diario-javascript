## Una cosa a la vez
JavaScript ejecuta una sola tarea a la vez. Cuando algo debe esperar, se coloca en una cola y no se procesa hasta que el código actual termina.

En el ejemplo, `console.log("1")` se ejecuta primero, luego `setTimeout` coloca la función en la cola, y `console.log("3")` se ejecuta antes de que la función del temporizador se active.

Evita usar `setTimeout` con 0 para esperar a que termine el código; recuerda que solo indica que se ejecutará cuando el hilo esté libre.

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
console.log("3");
```
> 1
> 3
> 2

? ¿Qué imprime?
```js
setTimeout(() => console.log("A"), 30);
setTimeout(() => console.log("B"), 0);
console.log("C");
```
+ `C, B, A`
- `A, B, C` | El orden de escritura no manda: los dos primeros quedan esperando.
- `B, C, A` | Aunque sea 0, `B` espera a que termine el código actual.
= Primero todo el código; después, la cola, según a quién le toca.

## Las promesas pasan primero
Hay dos colas: la de microtareas (promesas) y la de macrotareas (temporizadores). Las microtareas se vacían antes de que se atienda la siguiente macrotarea.

En el código, `Promise.resolve().then(...)` se coloca en la cola de microtareas y se ejecuta antes de `setTimeout`, por eso la consola muestra "promesa" antes de "timer".

No confundir microtareas con macrotareas; las microtareas tienen prioridad y se procesan inmediatamente después del bloque de código actual.

```js
setTimeout(() => console.log("timer"), 0);
Promise.resolve()
  .then(() => console.log("promesa"));
console.log("código");
```
> código
> promesa
> timer

? ¿Qué imprime?
```js
async function f() {
  console.log("a");
  await null;
  console.log("b");
}
f();
console.log("c");
```
+ `a, c, b`
- `a, b, c` | `await` siempre cede el turno, aunque no haya nada que esperar.
- `c, a, b` | Una función `async` empieza al llamarla, como cualquier otra.
= Hasta el primer `await` corre de inmediato; el resto espera a que termine el código actual.

## El código lento bloquea todo
Un bucle sin fin bloquea todo el hilo, impidiendo que se ejecuten temporizadores, eventos de usuario o el repintado de la pantalla.

El ejemplo muestra un bucle que espera 100 ms, durante el cual el temporizador programado a 10 ms no se dispara, haciendo que la página parezca congelada.

Para evitar bloqueos, reemplaza bucles pesados por operaciones asíncronas o divide el trabajo en fragmentos con `setTimeout` o `requestAnimationFrame`.

```js
const inicio = Date.now();
setTimeout(() => {
  const tarde = Date.now() - inicio;
  console.log(tarde >= 100);
}, 10);

while (Date.now() - inicio < 100) {}
console.log("terminó el bucle");
```
> terminó el bucle
> true

? Un cálculo tarda 3 segundos y la página se congela. ¿Qué ayuda?
+ Partirlo en trozos, o pasarlo a un Web Worker
- Ponerle `async` a la función | `async` no la hace correr en paralelo: sin un `await` real, bloquea igual.
- Llamarla con `setTimeout(fn, 0)` | Solo la atrasa: cuando le toque, bloqueará igual.
= Entre trozo y trozo la página respira. Un Worker corre en otro hilo.

## Esperar a que dejen de escribir
Debounce evita que una función se ejecute repetidamente cuando se dispara un evento con frecuencia, como escribir en un campo de búsqueda.

La función `enCalma` crea un temporizador que se reinicia cada vez que se llama, garantizando que solo se ejecute después de 50 ms sin nuevas llamadas.

Asegúrate de limpiar el temporizador con `clearTimeout` antes de crear uno nuevo, de lo contrario podrías ejecutar varias instancias simultáneamente.

```js
function enCalma(fn, ms) {
  let id;
  return (...args) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), ms);
  };
}

const buscar = enCalma(
  t => console.log("buscar", t), 50
);
buscar("j");
buscar("ja");
buscar("jav");
```
> buscar jav

?? ¿Qué cambia si quitas `clearTimeout(id)`?
+ Busca tres veces, un poco más tarde
- Nada, porque `id` se reemplaza | Perder el número no cancela el temporizador: sigue en marcha.
- No busca nunca | Los tres temporizadores se cumplen.
= Sin cancelar, las tres llamadas llegan igual. Solo se atrasan.

## Error típico: un await en medio de una cuenta
Un `await` interrumpe la ejecución, permitiendo que otras tareas se procesen y puedan modificar variables compartidas.

En el ejemplo, `agregar` lee `total` antes de esperar; mientras espera, otra llamada puede cambiar `total`, y al volver se sobrescribe el valor actualizado.

Evita leer y escribir la misma variable en contextos concurrentes; usa mecanismos de sincronización o actualiza el valor directamente dentro de la función asíncrona.

```js
const espera = ms => new Promise(
  r => setTimeout(r, ms)
);
let total = 0;

async function agregar(n) {
  const antes = total;
  await espera(10);
  total = antes + n;
}

await Promise.all([agregar(5), agregar(3)]);
console.log(total);
```
> 3

?? El resultado debería ser 8. ¿Cómo lo arreglas?
+ Esperar primero y después `total += n`
- Cambiar `const antes` por `let antes` | El problema no es si cambia, sino cuándo se leyó.
- Quitar el `Promise.all` y no esperar | Se imprimiría 0: todavía no habría terminado ninguna.
= Lee y escribe sin ningún `await` en el medio, y nadie se podrá meter.
