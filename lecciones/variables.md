## Guardar un valor
Imagina una variable como una caja con una etiqueta. `const` es una caja sellada donde el contenido no cambia, mientras que `let` permite abrir la caja y sustituir el objeto por otro. Esta distinción ayuda a otros desarrolladores a entender qué datos son fijos y cuáles son dinámicos en tu programa.

En el ejemplo, `const precio` fija el valor en 10. Luego, `let total` se calcula multiplicando el precio por 3. Después, `total` se actualiza sumándole 5. Esto demuestra que `let` permite reasignar el valor, algo imposible con `const`, y el resultado final se muestra en la consola.

Un error común es usar `let` por costumbre. Recuerda: empieza siempre con `const`. Solo cambia a `let` si realmente necesitas modificar el valor más adelante. Esto hace tu código más seguro y fácil de leer para cualquier persona que lo revise.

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
Cada dato tiene una identidad, o tipo. `number` es para cálculos, `string` para texto y `boolean` para decisiones de sí o no. Conocer el tipo es vital porque JavaScript trata cada uno de forma distinta al procesar la información en tu aplicación.

El código usa `typeof` para revelar la identidad de 42, "42" y true. También muestra `ciudad`, que no tiene valor asignado. Al ejecutarlo, verás que `ciudad` es `undefined`, lo que significa que la variable existe pero aún no contiene nada, a diferencia de `null` que indica ausencia intencional.

No confundas `undefined` con `null`. `undefined` es el estado natural de una variable vacía, mientras que `null` es un valor que tú asignas deliberadamente para indicar que algo está vacío. Usar `typeof` es tu mejor herramienta para depurar problemas de tipo.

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
Además de la suma y resta, JavaScript ofrece operadores potentes. El módulo `%` devuelve el resto de una división, útil para saber si un número es par o extraer la última cifra. La potencia `**` eleva un número a otro, simplificando cálculos matemáticos complejos.

El ejemplo calcula `17 % 5`, que da 2 porque 17 dividido entre 5 deja resto 2. `8 % 2` es 0, indicando que 8 es par. `1234 % 10` extrae el 4 final. `2 ** 3` resulta en 8. Finalmente, `Math.floor` redondea 17/5 hacia abajo, dando 3.

Muchos principiantes olvidan que `%` no es un porcentaje, sino el resto. Úsalo para lógica de turnos, validaciones de paridad o extracción de dígitos. Si necesitas la parte entera de una división, combina `%` o `Math.floor` según si quieres el resto o el cociente.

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
Los datos de formularios llegan siempre como texto, aunque parezcan números. Para hacer cálculos, debes convertirlos explícitamente. `Number()` transforma texto en número, y `String()` hace lo contrario. Si el texto no es un número válido, obtendrás `NaN`.

En el código, `escrito` es "42". Sumar 1 directamente da "421" por concatenación. Usando `Number(escrito) + 1`, obtienes 43. Al convertir "hola", se genera `NaN`. La función `Number.isNaN()` confirma que ese resultado no es un número válido, permitiendo manejar el error.

Nunca asumas que un texto es un número. Siempre valida con `Number.isNaN()` antes de operar. Si el usuario escribe letras donde van números, tu programa debe detectar `NaN` y mostrar un mensaje de error claro en lugar de fallar silenciosamente.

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
`Math` es tu caja de herramientas para números. `Math.floor` redondea hacia abajo, `Math.ceil` hacia arriba y `Math.round` al entero más cercano. También tienes `Math.max` y `Math.min` para encontrar extremos, y `Math.abs` para obtener el valor absoluto o distancia.

Con `cajas` en 4.16, `Math.floor` da 4, `Math.ceil` da 5 y `Math.round` da 4. `Math.max(3, 9, 5)` identifica el 9 como el mayor. `Math.abs(4 - 10)` calcula la distancia entre 4 y 10, resultando en 6, eliminando el signo negativo de la resta.

Elige bien la función de redondeo: para repartir recursos usa `floor` (no sobrepases), para asegurar capacidad usa `ceil` (no te quedes corto). Usa `Math.abs` siempre que necesites distancias o magnitudes, sin importar la dirección del cambio.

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
Las fechas en JavaScript son números que representan milisegundos desde 1970. `Date.parse` convierte una fecha legible en ese número. Al restar dos fechas, obtienes la diferencia en milisegundos, que puedes convertir a días dividiendo por la constante de un día.

El código define `DIA` como los milisegundos de 24 horas. `lunes` y `jueves` se parsean de sus strings. Al restar `jueves - lunes` y dividir por `DIA`, el resultado es 3. Esto demuestra cómo calcular intervalos de tiempo de forma precisa y sencilla.

No intentes restar fechas directamente como objetos. Conviértelas siempre a números con `Date.parse` o `getTime()`. Define constantes para unidades de tiempo (segundos, minutos, días) para que tu código sea más legible y menos propenso a errores de cálculo manual.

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
El operador `==` es peligroso porque convierte tipos automáticamente antes de comparar, lo que puede dar resultados inesperados. `===` es estricto: compara el valor y el tipo sin conversiones. En la mayoría de los casos, la igualdad estricta es lo que realmente necesitas.

El ejemplo muestra que `1 == "1"` es true porque convierte el texto a número. Pero `1 === "1"` es false porque los tipos difieren. Similarmente, `0 == ""` es true, pero `0 === ""` es false. Esto ilustra por qué la conversión implícita puede ocultar errores lógicos.

Usa siempre `===` y `!==` por defecto. Si necesitas comparar valores de distintos tipos, conviértelos explícitamente tú mismo antes de comparar. Evitar `==` te protege de bugs sutiles que son difíciles de encontrar y corregir en etapas avanzadas del proyecto.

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
