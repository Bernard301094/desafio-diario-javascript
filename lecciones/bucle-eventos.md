## Una cosa a la vez
JavaScript hace una sola cosa a la vez. Lo que tiene que esperar se anota en una cola, y nada de la cola empieza hasta que termina el código que se está ejecutando.

Por eso `setTimeout` con 0 no significa «ahora», sino «en cuanto puedas».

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
Hay dos colas. La de las promesas tiene prioridad: se vacía entera antes de atender el próximo temporizador o toque en la pantalla.

Todo lo que va después de un `await` entra en esa cola.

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
Mientras un cálculo largo corre, nadie más tiene turno: ni los temporizadores, ni los toques, ni el dibujo de la pantalla. La página parece colgada.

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
Un buscador no debería pedir datos con cada letra. La técnica se llama *debounce*: cada llamada cancela la anterior y pone un temporizador nuevo.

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
Durante un `await` puede correr otro código y cambiar tus variables. Si leíste un valor antes de esperar, al volver ya puede ser viejo.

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
