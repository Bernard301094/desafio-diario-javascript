## Qué hace for...of por dentro
`for...of` funciona con arrays, textos, `Map` y `Set` porque todos cumplen el mismo acuerdo: saben dar un iterador.

Un iterador es un objeto con `next()`. Cada llamada devuelve el siguiente valor y si ya terminó. `Symbol.iterator` es el nombre especial del método que lo crea.

```js
const colores = ["rojo", "azul"];
const it = colores[Symbol.iterator]();

console.log(it.next());
console.log(it.next());
console.log(it.next());
```
> { value: "rojo", done: false }
> { value: "azul", done: false }
> { value: undefined, done: true }

? ¿Cómo sabe `for...of` que tiene que parar?
+ `next()` devuelve `done: true`
- `value` es `undefined` | Una lista puede tener `undefined` en el medio y el bucle sigue.
- Compara con `length` | Un `Set` no tiene `length` y también se recorre.
= Por eso hay dos datos: `value` es el valor y `done`, si se acabó.

## Hacer que tu objeto se pueda recorrer
Si tu objeto tiene un método `[Symbol.iterator]` que devuelve un iterador, funciona en todos los lugares donde va una lista.

```js
const rango = {
  desde: 1,
  hasta: 3,
  [Symbol.iterator]() {
    let n = this.desde;
    const fin = this.hasta;
    return {
      next: () => n <= fin
        ? { value: n++, done: false }
        : { value: undefined, done: true }
    };
  }
};

console.log([...rango]);
console.log(Math.max(...rango));
```
> [1, 2, 3]
> 3

?? ¿Qué más puedes hacer ahora con `rango`?
+ `new Set(rango)` y `const [a] = rango`
- `rango.map(n => n * 2)` | `map` es un método de los arrays. Primero conviértelo: `[...rango]`.
- `rango[0]` | Se puede recorrer, pero no tiene posiciones.
= Todo lo que recorre usa el mismo acuerdo: `...`, destructuring, `Array.from`, `new Set`.

## Generadores: pausar y seguir
Escribir el iterador a mano es pesado. Una función con `function*` lo hace por ti: cada `yield` entrega un valor y se queda en pausa hasta el próximo `next()`.

Al llamarla no se ejecuta nada todavía.

```js
function* pasos() {
  console.log("empieza");
  yield "uno";
  console.log("sigue");
  yield "dos";
}

const p = pasos();
console.log("nada todavía");
console.log(p.next().value);
console.log(p.next().value);
```
> nada todavía
> empieza
> uno
> sigue
> dos

? ¿Qué va en el hueco?
```js
function* pares(max) {
  for (let n = 0; n <= max; n += 2) {
    ____;
  }
}
console.log([...pares(6)]);
```
> [0, 2, 4, 6]
+ `yield n`
- `return n` | `return` termina la función en la primera vuelta, y ese valor no entra en la lista.
- `next(n)` | `next` lo llama quien recorre, no el generador.
= `yield` entrega el valor y, al volver, el bucle continúa donde estaba.

## Listas que no terminan
Como solo calcula el siguiente valor cuando se lo piden, un generador puede describir una lista infinita. Tú decides cuándo parar.

```js
function* ids() {
  let n = 1;
  while (true) yield "id-" + n++;
}

const nuevo = ids();
console.log(nuevo.next().value);
console.log(nuevo.next().value);

for (const id of ids()) {
  if (id === "id-3") break;
  console.log(id);
}
```
> id-1
> id-2
> id-1
> id-2

?? ¿Qué pasa si escribes `[...ids()]`?
+ No termina nunca y el programa se cuelga
- Devuelve un array vacío | Pide valores hasta que `done` sea `true`, y eso nunca llega.
- Devuelve el primer valor | Los tres puntos piden todos, no uno.
= Con un generador infinito, siempre pon un límite: un `break` o una cantidad.

## Error típico: recorrerlo dos veces
Un generador se gasta. Cuando llega al final, no vuelve a empezar: la segunda vez no da nada, y sin ningún error.

Si lo necesitas más de una vez, guárdalo en un array o vuelve a llamar a la función.

```js
function* letras() {
  yield "a";
  yield "b";
}

const l = letras();
console.log([...l]);
console.log([...l]);

const lista = [...letras()];
console.log(lista);
```
> ["a", "b"]
> []
> ["a", "b"]

? ¿Qué imprime?
```js
const claves = new Map([["a", 1]]).keys();
console.log([...claves].length);
console.log([...claves].length);
```
+ `1, 0`
- `1, 1` | `keys()` da un iterador, no un array: después del primer uso queda vacío.
- `0, 0` | La primera vez sí tiene la clave "a".
= `keys`, `values` y `entries` de un `Map` también se gastan.
