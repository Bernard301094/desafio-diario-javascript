## Una lista en orden
Un array es como una fila de casilleros numerados, donde el primero tiene el índice 0 y el último el índice `length‑1`. Usar `at(-1)` es como decir “dame el último casillero” sin contar. Si preguntas por un índice que no existe, JavaScript devuelve `undefined`, no lanza error.

En el ejemplo se declara `const frutas = ["pera","uva","kiwi"]`. `frutas[0]` muestra "pera", `frutas.length` vale 3, `frutas.at(-1)` devuelve "kiwi" y `frutas[3]` produce `undefined` porque no hay cuarto elemento.

Tip: nunca confíes en que un índice exista; siempre verifica con `array.length` o usa `at()` que evita cálculos manuales y mejora la legibilidad.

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
`map` funciona como una cinta transportadora que pasa cada elemento por una función y coloca el resultado en un nuevo contenedor. La función se ejecuta exactamente tantas veces como elementos haya, y el orden se conserva.

En el código `precios.map(p => p + 5)` crea `conEnvio` con los valores `[15,25,35]`. El array original `precios` sigue siendo `[10,20,30]` porque `map` nunca lo modifica, solo devuelve el nuevo array.

Error frecuente: intentar modificar el elemento dentro de `map` pensando que cambiará el original. Recuerda que `map` siempre devuelve un nuevo array; si necesitas mutar, usa `forEach` o un bucle tradicional.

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
`filter` actúa como un colador que deja pasar solo los elementos que cumplen una condición (`true`). Cada elemento se evalúa y los que no pasan se descartan, produciendo un array más pequeño o vacío.

En el ejemplo `notas.filter(n => n >= 6)` devuelve `[9,7]`. Cuando la condición nunca se cumple (`n > 10`) el resultado es `[]`. Si solo buscas el primer elemento que cumpla, `find` devuelve directamente ese valor, no un array.

Truco: no confundas `filter` con `find`. Si tu intención es obtener un solo elemento, `find` es más eficiente porque se detiene en el primer acierto.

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
`reduce` es como una calculadora que lleva un acumulador mientras recorre la lista. Cada paso recibe el valor acumulado y el elemento actual, y devuelve el nuevo acumulado.

En el fragmento, `compras.reduce((suma,n)=>{…},0)` empieza con `0`. En cada iteración muestra por consola el estado y al final `total` vale `40`. El segundo argumento (`0`) es esencial para que la suma empiece en cero y no en el primer elemento.

Consejo: siempre pasa un valor inicial; si lo omites, `reduce` usará el primer elemento como acumulador, lo que puede producir resultados inesperados con arrays vacíos.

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
`slice(desde, hasta)` corta una porción del array sin tocar el original; el índice `hasta` es exclusivo. Usar índices negativos cuenta desde el final, como `slice(-1)` que devuelve el último elemento en un nuevo array.

El código muestra `dias.slice(1,3)` → `['mar','mié']`, `dias.slice(-1)` → `['jue']`. Luego, con el operador de propagación `...`, se recombinan los trozos: `[...dias.slice(2), ...dias.slice(0,2)]` produce `['mié','jue','lun','mar']`.

Cuidado: `slice` nunca modifica el array original, pero si lo asignas a la misma variable sin usar una copia, perderás los datos originales.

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
`some` verifica si al menos un elemento cumple la condición, `every` exige que todos la cumplan, `includes` busca un valor exacto y `findIndex` devuelve la posición del primer elemento que satisface la condición o `-1` si no lo hay. Todos se detienen tan pronto como conocen la respuesta.

En el ejemplo `notas.some(n=>n<6)` devuelve `true` porque hay un 5; `notas.every(n=>n<6)` da `false`; `notas.includes(9)` es `true`; y `notas.findIndex(n=>n<6)` retorna `1`, la posición del 5.

Error típico: usar `findIndex` cuando solo necesitas saber si existe; `some` es más legible y ligeramente más rápido porque no necesita devolver el índice.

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
Un array puede contener otros arrays; para distinguirlos de objetos genéricos se usa `Array.isArray`, ya que `typeof []` también devuelve `object`. `flat` aplana un nivel de anidamiento, y `flat(Infinity)` elimina todos los niveles.

En el código `mezcla` contiene `[1,[2,[3]]]`. El bucle imprime `false` para `1` y `true` para `[2,[3]]`. `mezcla.flat()` produce `[1,2,[3]]`. Además, `typeof []` sigue siendo `object`, por eso `Array.isArray` es la forma segura de detectar arrays.

Tip: si trabajas con datos muy anidados, usa `flat(Infinity)` o un método recursivo; evita confiar en `instanceof Array` en entornos donde pueden existir múltiples contextos (iframes).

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
Para obtener la intersección de dos listas, combina `filter` con `includes`. Cuando la segunda lista es grande, conviene convertirla a un `Set`; su método `has` es O(1) y evita recorrerla en cada iteración.

El ejemplo crea `hay` como `Set` con "miel","pan","sal". `pedido.filter(p=>hay.has(p))` devuelve `['pan','miel']`; el filtro negado devuelve `['té']`. Así se logra la intersección y la diferencia de forma eficiente.

Error frecuente: usar `array.includes` dentro del filtro con una lista grande, lo que produce O(n²). Cambiar a `Set` reduce drásticamente el tiempo de ejecución.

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
Métodos como `sort`, `reverse`, `push` y `splice` mutan el array original, lo que puede provocar efectos colaterales si otras partes del programa lo comparten. Para evitarlo, crea una copia antes de operar.

En el fragmento `[...]` crea una copia de `datos`. `sort()` sin comparador ordena como texto, dando `[1,10,9]`. Con `sort((a,b)=>a-b)` se obtiene el orden numérico `[1,9,10]`. El array `datos` original permanece sin cambios.

Consejo: siempre copia con `[...array]` o `array.slice()` antes de usar métodos mutantes, y nunca olvides pasar una función de comparación a `sort` cuando trabajes con números.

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
