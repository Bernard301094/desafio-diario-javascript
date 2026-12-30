## Una lista en orden
Un array guarda valores en orden. La primera posición es la 0, así que la última es `length - 1`. Con `at(-1)` llegas a la última sin hacer cuentas.

Pedir una posición que no existe no da error: devuelve `undefined`.

```js
const frutas = ["pera", "uva", "kiwi"];

console.log(frutas[0]);
console.log(frutas.length);
console.log(frutas.at(-1));
console.log(frutas[3]);
```
> pera
> 3
> kiwi
> undefined

? ¿Qué imprime?
```js
const dias = ["lun", "mar", "mié"];
console.log(dias[dias.length]);
```
+ `undefined`
- `mié` | Es la posición 2. `dias.length` es 3, una más allá del final.
- Lanza un error | Leer fuera del array no falla: da `undefined`.
= El último está en `dias[dias.length - 1]`, o más corto: `dias.at(-1)`.

## map: transformar todos
`map` llama a tu función con cada elemento y arma un array nuevo con lo que devuelve. Entran tres elementos, salen tres.

El array original no cambia.

```js
const precios = [10, 20, 30];
const conEnvio = precios.map(p => p + 5);

console.log(conEnvio);
console.log(precios);
```
> [15, 25, 35]
> [10, 20, 30]

? ¿Qué va en el hueco para obtener solo los nombres?
```js
const gente = [
  { nombre: "Ana", edad: 30 },
  { nombre: "Leo", edad: 25 }
];
const nombres = gente.map(____);
console.log(nombres);
```
> ["Ana", "Leo"]
+ `p => p.nombre`
- `p => { p.nombre }` | Con llaves falta el `return`: daría `[undefined, undefined]`.
- `nombre => nombre` | El parámetro recibe el objeto entero, se llame como se llame.
= Cada `p` es una persona; devuelves la parte que te interesa.

## filter: quedarte con algunos
`filter` conserva los elementos para los que tu función devuelve `true`. Puede salir un array más corto, o vacío.

Si buscas uno solo, usa `find`: te da el elemento, no un array.

```js
const notas = [4, 9, 7, 3];

console.log(notas.filter(n => n >= 6));
console.log(notas.filter(n => n > 10));
console.log(notas.find(n => n >= 6));
```
> [9, 7]
> []
> 9

? ¿Qué imprime?
```js
const datos = [1, 2, 3, 4];
const r = datos
  .filter(n => n % 2 === 0)
  .map(n => n * 10);
console.log(r);
```
+ `[20, 40]`
- `[10, 20, 30, 40]` | Antes de multiplicar, `filter` ya quitó los impares.
- `[2, 4]` | Falta el segundo paso: `map` multiplica por 10.
= Se leen de arriba abajo: primero los pares, después cada uno por 10.

## reduce: de muchos a uno
`reduce` recorre el array llevando un resultado parcial, el acumulador. Tu función recibe el acumulador y el elemento, y devuelve el nuevo acumulador.

El segundo argumento es el valor inicial: 0 para sumar, 1 para multiplicar. Ponlo siempre.

```js
const compras = [12, 8, 20];

const total = compras.reduce((suma, n) => {
  console.log("llevo", suma, "llega", n);
  return suma + n;
}, 0);

console.log(total);
```
> llevo 0 llega 12
> llevo 12 llega 8
> llevo 20 llega 20
> 40

? ¿Qué va en el hueco para obtener el mayor?
```js
const datos = [3, 9, 5];
const mayor = datos.reduce(
  (max, n) => ____,
  -Infinity
);
console.log(mayor);
```
> 9
+ `(n > max ? n : max)`
- `max + n` | Eso suma todo.
- `n > max` | Devuelve `true` o `false`, y ese sería el nuevo acumulador.
= En cada paso devuelves el que gana entre el mejor hasta ahora y el nuevo.

## Un trozo de la lista
`slice(desde, hasta)` copia una parte y no toca la original. El `hasta` no se incluye. Con un número negativo se cuenta desde el final.

Con los tres puntos, `...`, se vuelven a unir los trozos en el orden que quieras.

```js
const dias = ["lun", "mar", "mié", "jue"];

console.log(dias.slice(1, 3));
console.log(dias.slice(-1));
console.log([...dias.slice(2), ...dias.slice(0, 2)]);
```
> ["mar", "mié"]
> ["jue"]
> ["mié", "jue", "lun", "mar"]

? ¿Qué imprime?
```js
const n = [10, 20, 30, 40];
console.log(n.slice(2).length);
```
+ `2`
- `3` | Se cuenta desde la posición 2, y la primera es la 0.
- `4` | Esa es la lista original, que sigue igual.
= Desde la posición 2 quedan 30 y 40.

## Preguntar por toda la lista
`some` dice si al menos uno cumple; `every`, si cumplen todos. `includes` busca un valor exacto. `findIndex` da la posición del primero que cumple, o `-1` si no hay ninguno.

Todos se detienen en cuanto saben la respuesta.

```js
const notas = [8, 5, 9];

console.log(notas.some(n => n < 6));
console.log(notas.every(n => n < 6));
console.log(notas.includes(9));
console.log(notas.findIndex(n => n < 6));
```
> true
> false
> true
> 1

? ¿Qué imprime?
```js
console.log([].every(n => n > 100));
```
+ `true`
- `false` | Para dar `false` tiene que encontrar uno que no cumpla, y no hay ninguno.
- `undefined` | `every` siempre responde `true` o `false`.
= En una lista vacía nadie incumple. Si eso te molesta, comprueba antes `length`.

## Listas que contienen listas
Un elemento puede ser otra lista. Para saberlo se usa `Array.isArray`, porque `typeof` dice `"object"` tanto para una lista como para un objeto.

`flat` quita un nivel. Para quitarlos todos, `flat(Infinity)`.

```js
const mezcla = [1, [2, [3]]];

for (const x of mezcla) {
  console.log(Array.isArray(x));
}
console.log(mezcla.flat());
console.log(typeof []);
```
> false
> true
> [1, 2, [3]]
> object

? ¿Cómo compruebas que `x` es una lista?
+ `Array.isArray(x)`
- `typeof x === "array"` | `typeof` nunca responde «array».
- `x.length > 0` | Un texto también tiene `length`, y una lista vacía no pasaría.
= Es la única forma segura.

## Lo que está en las dos listas
Con `includes` dentro de `filter` ya puedes comparar dos listas. Si la segunda es larga, conviértela primero en un `Set`: su método `has` responde al instante, sin recorrerla.

```js
const pedido = ["pan", "té", "miel"];
const hay = new Set(["miel", "pan", "sal"]);

console.log(pedido.filter(p => hay.has(p)));
console.log(pedido.filter(p => !hay.has(p)));
```
> ["pan", "miel"]
> ["té"]

? ¿Qué imprime?
```js
const vistos = new Set([1, 2, 2]);
console.log(vistos.has(2), vistos.size);
```
+ `true 2`
- `true 3` | Un `Set` no guarda repetidos.
- `2 2` | `has` responde sí o no, no da el valor.
= En el tema «Map y Set» lo verás a fondo.

## Error típico: cambiar el original
`sort`, `reverse`, `push` y `splice` modifican el mismo array. Si alguien más lo está usando, le cambias los datos sin avisar.

Haz una copia con `[...array]` antes de ordenar. Y dale a `sort` una función: sin ella, ordena los números como si fueran texto.

```js
const datos = [10, 9, 1];

console.log([...datos].sort());
console.log([...datos].sort((a, b) => a - b));
console.log(datos);
```
> [1, 10, 9]
> [1, 9, 10]
> [10, 9, 1]

? ¿Qué imprime?
```js
const a = [3, 1, 2];
const b = a.sort((x, y) => x - y);
console.log(a);
```
+ `[1, 2, 3]`
- `[3, 1, 2]` | `sort` no hace una copia: ordena `a` y devuelve ese mismo array.
- `undefined` | `sort` sí devuelve algo: el array ya ordenado.
= `a` y `b` son el mismo array. Para conservar `a`: `[...a].sort(...)`.
