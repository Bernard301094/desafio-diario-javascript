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
