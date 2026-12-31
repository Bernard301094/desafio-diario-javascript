## Qué hace for...of por dentro
`for...of` funciona con cualquier objeto que implemente el protocolo de iteración, es decir, que tenga un método `[Symbol.iterator]`. Piensa en ello como una cinta transportadora que sabe entregar el siguiente paquete cuando se le pide. El iterador es ese mecanismo interno con un método `next()` que devuelve `{value, done}`.

En el ejemplo se crea `colores` y se extrae su iterador con `colores[Symbol.iterator]()`. Cada llamada a `it.next()` muestra el siguiente color y, al agotarse, devuelve `done:true`. Así vemos paso a paso cómo el bucle `for...of` obtiene los valores sin que lo veas.

Consejo: no confundas `next()` con `for...of`. El iterador avanza solo cuando lo llamas; si lo llamas más veces de la cuenta obtendrás `{done:true}`. Evita usar `for...of` sobre objetos que no tengan `[Symbol.iterator]`, producirá error.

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
Para que tu propio objeto sea iterable, basta con añadirle un método `[Symbol.iterator]` que devuelva un iterador. Imagina que le das a tu objeto una llave que abre una puerta a una secuencia de valores. Cada llamada al iterador avanza esa secuencia.

En el código `rango` define `desde` y `hasta`, y su `[Symbol.iterator]` crea una variable `n` y devuelve un objeto con `next`. Cada `next` comprueba si `n` está dentro del rango y, si lo está, devuelve `{value:n++, done:false}`; cuando supera `hasta` devuelve `{done:true}`. Así `...rango` y `Math.max(...rango)` funcionan como con un array.

Tip: usa `let n = this.desde` dentro del método para que cada iteración empiece desde el valor correcto. Un error frecuente es usar una variable externa que se comparte entre iteraciones, lo que produce resultados inesperados.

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
Los generadores simplifican la creación de iteradores: `function*` escribe menos código y gestiona el estado automáticamente. Cada `yield` actúa como una pausa que devuelve un valor y espera al siguiente `next()`. Es como un libro con marcadores que se avanza página a página.

En el ejemplo `pasos` muestra `console.log("empieza")` antes del primer `yield`. Al crear `p = pasos()` nada se ejecuta. Sólo cuando llamas `p.next().value` se imprime "empieza" y se devuelve "uno"; la segunda llamada imprime "sigue" y devuelve "dos". Así ves la ejecución diferida.

Error típico: intentar acceder a `p.value` directamente sin llamar a `next()`. Recuerda que el generador no produce nada hasta que lo invoques con `next()`. Usa siempre `next()` o `for...of` para avanzar.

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
Un generador puede ser infinito porque calcula cada elemento bajo demanda. Piensa en una fuente de agua que nunca se agota; tú decides cuánta agua tomar. Esto permite crear secuencias como IDs sin límite, siempre que controles la salida.

En `ids` el bucle `while(true)` produce `"id-"+n++` indefinidamente. Cada `next()` avanza un número. El `for...of` recorre `ids()` pero incluye una condición `if (id === "id-3") break;` para detener el bucle. Así evitas quedarte atrapado en un ciclo sin fin.

Consejo: nunca uses un generador infinito directamente en un `for...of` sin una condición de salida; el programa se colgará. Siempre incluye una ruptura o un límite de iteraciones.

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
Los generadores son consumibles: una vez que llegan al final, no se reinician automáticamente. Es como una cinta transportadora que, al terminar la carga, queda vacía. Si la vuelves a usar sin recargar, no obtendrás nada.

En el código `letras` se crea `l = letras()`. La primera expansión `[...l]` consume los valores "a" y "b". La segunda `[...l]` no devuelve nada porque el generador ya está agotado. Para reutilizar, llama de nuevo a `letras()` o guarda los resultados en un array, como `lista = [...letras()]`.

Error común: intentar reutilizar el mismo generador pensando que se reinicia. Siempre crea una nueva instancia o almacena los valores si los necesitas varias veces.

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
