## Guardar un valor
Una variable es un nombre para un valor. Con `const` el nombre queda unido a ese valor; con `let` puedes darle otro más tarde.

Empieza siempre con `const`. Cambia a `let` solo cuando el valor de verdad tenga que cambiar: así, quien lea tu código sabe qué se mueve y qué no.

```js
const precio = 10;
let total = precio * 3;
total = total + 5;

console.log("Total:", total);
```
> Total: 35

? ¿Qué pasa al ejecutar este código?
```js
const edad = 30;
edad = 31;
```
+ Lanza un error
- La edad pasa a ser 31 | Eso pasaría con `let`. Con `const` no se puede asignar otro valor.
- No pasa nada y sigue en 30 | No falla en silencio: el programa se detiene con un `TypeError`.
= `const` no acepta una segunda asignación. Si el valor debe cambiar, declárala con `let`.

## Cada valor tiene un tipo
Los tipos que más vas a usar son `number` para números, `string` para texto y `boolean` para `true` o `false`. `typeof` te dice cuál es.

`undefined` significa que todavía no hay valor. `null` significa que alguien decidió dejarlo vacío.

```js
let ciudad;

console.log(typeof 42);
console.log(typeof "42");
console.log(typeof true);
console.log(ciudad);
```
> number
> string
> boolean
> undefined

? ¿Qué imprime?
```js
const codigo = "2026";
console.log(typeof codigo);
```
+ `string`
- `number` | Parece un número, pero está entre comillas: es texto.
- `2026` | `typeof` da el nombre del tipo, no el valor.
= Las comillas mandan. `"2026"` es texto aunque solo tenga dígitos.

## Calcular con operadores
Además de `+`, `-`, `*` y `/`, hay dos muy útiles: `%` da el resto de una división y `**` es la potencia.

El resto sirve para mucho más de lo que parece: saber si un número es par, repartir en grupos o quedarte con la última cifra.

```js
console.log(17 % 5);
console.log(8 % 2);
console.log(1234 % 10);
console.log(2 ** 3);
console.log(Math.floor(17 / 5));
```
> 2
> 0
> 4
> 8
> 3

? ¿Qué va en el hueco para saber si `n` es par?
```js
const n = 14;
const esPar = ____;
console.log(esPar);
```
> true
+ `n % 2 === 0`
- `n / 2 === 0` | Eso divide: 14 / 2 es 7. Necesitas el resto, no el resultado.
- `n % 2 === 1` | Resto 1 significa que es impar.
= Un número par no deja resto al dividirlo entre 2.

## De texto a número
Lo que escribe una persona en un formulario siempre llega como texto. Conviértelo con `Number()` antes de calcular. Para el camino inverso, usa `String()`.

Si el texto no es un número, obtienes `NaN` (not a number). Compruébalo con `Number.isNaN()`.

```js
const escrito = "42";

console.log(escrito + 1);
console.log(Number(escrito) + 1);
console.log(Number("hola"));
console.log(Number.isNaN(Number("hola")));
```
> 421
> 43
> NaN
> true

? ¿Qué imprime?
```js
const a = "5";
const b = "2";
console.log(a + b);
```
+ `52`
- `7` | Sumaría si fueran números. Son textos, así que `+` los une.
- `NaN` | `+` con dos textos funciona: los pega uno detrás del otro.
= Con textos, `+` une. Para sumar: `Number(a) + Number(b)`.

## Redondear y comparar números
`Math` es una caja de herramientas para números. Para redondear hay tres: `Math.floor` va hacia abajo, `Math.ceil` hacia arriba y `Math.round` al más cercano.

`Math.min` y `Math.max` dan el menor y el mayor de los que les pases. `Math.abs` quita el signo: sirve para saber la distancia entre dos números.

```js
const cajas = 50 / 12; // 4.16…

console.log(Math.floor(cajas));
console.log(Math.ceil(cajas));
console.log(Math.round(cajas));
console.log(Math.max(3, 9, 5));
console.log(Math.abs(4 - 10));
```
> 4
> 5
> 4
> 9
> 6

? 25 personas van en autos de 4 lugares. ¿Qué da la cantidad de autos?
+ `Math.ceil(25 / 4)`
- `Math.floor(25 / 4)` | Da 6, y una persona se queda sin lugar.
- `Math.round(25 / 4)` | 6.25 se redondea a 6: falta un auto.
= Cuando no puede sobrar nadie, se redondea hacia arriba.

## Una fecha también es un número
`Date.parse` convierte una fecha escrita como `"2026-12-29"` en un número: los milisegundos que pasaron desde 1970. Con dos números ya puedes restar.

Un día tiene 24 horas × 60 minutos × 60 segundos × 1000 milisegundos.

```js
const DIA = 24 * 60 * 60 * 1000;
const lunes = Date.parse("2026-12-28");
const jueves = Date.parse("2026-12-31");

console.log((jueves - lunes) / DIA);
```
> 3

? ¿Qué imprime?
```js
const a = Date.parse("2026-01-01");
const b = Date.parse("2026-01-02");
console.log(a - b < 0);
```
+ `true`
- `false` | La fecha anterior es el número menor, así que la resta da negativo.
- `NaN` | Saldría si el texto no fuera una fecha.
= La más antigua siempre es menor. Con `Math.abs` no importa el orden en que restes.

## Error típico: comparar con ==
`==` convierte los tipos antes de comparar, y el resultado sorprende. `===` compara el valor y el tipo, sin convertir nada.

Usa siempre `===` y `!==`. Si dos cosas de distinto tipo deberían ser iguales, conviértelas tú primero.

```js
console.log(1 == "1");
console.log(1 === "1");
console.log(0 == "");
console.log(0 === "");
```
> true
> false
> true
> false

? `opcion` viene de un formulario y vale `"3"`. ¿Qué va en el hueco?
```js
const opcion = "3";
const elegida = ____;
console.log(elegida);
```
> true
+ `Number(opcion) === 3`
- `opcion === 3` | Compara texto con número: siempre es `false`.
- `opcion = 3` | Un solo `=` asigna, no compara. Aquí además falla, porque `opcion` es `const`.
= Primero conviertes y después comparas con `===`. Así queda claro qué está pasando.
