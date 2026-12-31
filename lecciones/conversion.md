## JavaScript convierte sin avisar
Imagina que JavaScript es un traductor que siempre intenta que la conversación continúe, aunque los interlocutores hablen diferentes idiomas. Cuando una operación recibe un tipo que no espera, él traduce sin preguntar; por eso + prefiere concatenar si alguno de los operandos es texto, mientras que -, * y / solo entienden números y convierten los demás.

En el ejemplo console.log("3" + 4) el número 4 se transforma en la cadena "4" y se unen, mientras que "3" * 4 obliga a "3" a pasar a número antes de multiplicar. Observa también "10" - "4" y 1 + 2 + "3" para ver la diferencia entre suma numérica y concatenación.

Una buena práctica es siempre observar el tipo de los operandos antes de operar. Si esperas una suma numérica, convierte explícitamente con Number o parseInt. Un error típico es confiar en que + siempre suma, cuando al mezclar cadenas produce concatenación inesperada.

```js
console.log("3" + 4);
console.log("3" * 4);
console.log("10" - "4");
console.log(1 + 2 + "3");
```
> 34
> 12
> 6
> 33

? ¿Qué imprime?
```js
console.log("5" + 2 - 1);
```
+ `51`
- `6` | Eso sería si `+` sumara. Con un texto delante, junta: "52".
- `521` | La resta no sabe juntar textos: convierte "52" en número.
= Va de izquierda a derecha: "5" + 2 es "52", y "52" - 1 es 51.

## Qué cuenta como falso
En JavaScript cualquier valor puede usarse en una condición, pero internamente se convierte en verdadero o falso. Solo unos pocos valores específicos cuentan como falsos: false, 0, la cadena vacía, null, undefined y NaN. Todo lo demás, incluyendo cadenas con texto, arrays vacíos y objetos, se considera verdadero.

El código muestra esto con Boolean(0) y Boolean("") que devuelven false, mientras que Boolean("0") y Boolean([]) devuelven true. Nota que la cadena "0" no es el número cero, por eso es verdadera. También verás que Boolean(NaN) es false, lo cual es contraintuitivo pero importante para validar datos.

Un error común es pensar que un array vacío o un objeto vacío son falsos. Recuerda que solo los seis valores mencionados antes son falsos. Si necesitas verificar si un array tiene elementos, usa su propiedad length en lugar de confiar en la conversión a booleano.

```js
console.log(Boolean(0));
console.log(Boolean(""));
console.log(Boolean("0"));
console.log(Boolean([]));
console.log(Boolean(NaN));
```
> false
> false
> true
> true
> false

? ¿Qué imprime?
```js
const carrito = [];
if (carrito) console.log("hay compras");
else console.log("vacío");
```
+ `hay compras`
- `vacío` | Un array vacío es un objeto, y todos los objetos cuentan como verdaderos.
- `false` | El `if` usa la conversión para decidir, pero no la imprime.
= Para saber si está vacío, pregunta por `carrito.length`.

## ?? no es lo mismo que ||
Ambos operadores sirven para asignar un valor por defecto, pero difieren en cuándo lo activan. El operador || usa el valor por defecto si el primero es falso, lo que incluye 0 y cadenas vacías. En cambio, ?? solo usa el valor por defecto si el primero es null o undefined, respetando valores válidos como 0 o "".

En el ejemplo, config.volumen es 0. Al usar ||, el resultado es 50 porque 0 es falso. Al usar ??, el resultado es 0 porque 0 no es null ni undefined. Para config.brillo, que no existe (undefined), ?? devuelve 80. Esto demuestra que ?? es más preciso para valores numéricos o de texto que pueden ser válidos.

Evita usar || cuando el valor por defecto podría ser 0 o una cadena vacía, ya que se sobrescribirá incorrectamente. Usa ?? cuando quieras respetar cualquier valor que no sea null o undefined. Este operador es más seguro para configuraciones donde 0 es un valor válido.

```js
const config = { volumen: 0 };

console.log(config.volumen || 50);
console.log(config.volumen ?? 50);
console.log(config.brillo ?? 80);
```
> 50
> 0
> 80

? ¿Qué va en el hueco para que un descuento de 0 se respete?
```js
function total(precio, descuento) {
  return precio - (descuento ____ 10);
}
console.log(total(100, 0), total(100));
```
> 100 90
+ `??`
- `||` | El 0 cuenta como falso, así que se aplicaría el descuento de 10.
- `&&` | Sin descuento, la cuenta sería 100 menos `undefined`: `NaN`.
= Un 0 es un dato. Lo que falta es `undefined`, y solo eso reemplaza `??`.

## Number y parseInt leen distinto
Number exige que toda la cadena sea un número válido, mientras que parseInt y parseFloat leen desde el inicio hasta encontrar un carácter no numérico y ignoran el resto. Number es más estricto, mientras que parseInt y parseFloat son más tolerantes con unidades o texto adicional.

En el código, Number("42px") devuelve NaN porque "px" no es parte de un número. parseInt("42px", 10) devuelve 42, leyendo solo el número inicial. parseFloat("3.5 kg") devuelve 3.5. Nota que Number("") devuelve 0, lo cual puede ser una trampa si esperas validar entradas vacías.

Un error típico es usar Number para cadenas con unidades, esperando que ignore el texto. Si necesitas extraer números de cadenas con unidades, usa parseInt o parseFloat. Recuerda que Number("") es 0, así que valida la entrada antes de convertirla si el vacío no es un valor válido.

```js
console.log(Number("42px"));
console.log(parseInt("42px", 10));
console.log(parseFloat("3.5 kg"));
console.log(Number(""));
```
> NaN
> 42
> 3.5
> 0

? Alguien deja un campo vacío y haces `Number(campo.value)`. ¿Qué obtienes?
+ `0`
- `NaN` | Eso pasa con letras. El texto vacío, o con solo espacios, se convierte en 0.
- `undefined` | `Number` siempre devuelve un número, aunque sea `NaN`.
= Revisa si está vacío antes de convertir: «no contestó» y «puso cero» no son lo mismo.

## Error típico: sumar lo que llega de un formulario
Todo lo que llega de un formulario es texto, incluso si el usuario escribe números. Si sumas estas cadenas sin convertirlas, JavaScript las concatenará en lugar de sumarlas. Es crucial convertir los datos en la entrada, una sola vez, para trabajar con números en el resto del programa.

En el ejemplo, entradas contiene cadenas. La variable mal usa reduce con +, produciendo "010205" por concatenación. La variable bien convierte cada x con Number(x) antes de sumar, obteniendo 35. Esto muestra la diferencia entre tratar los datos como texto o como números desde el inicio.

Siempre convierte los datos de formularios a su tipo correcto inmediatamente al recibirlos. No esperes a operar con ellos para convertirlos. Un error común es asumir que los inputs numéricos llegan como números, cuando siempre son cadenas. Valida y convierte en la entrada para evitar bugs sutiles.

```js
const entradas = ["10", "20", "5"];

const mal = entradas
  .reduce((t, x) => t + x, 0);
const bien = entradas
  .reduce((t, x) => t + Number(x), 0);

console.log(mal);
console.log(bien);
```
> 010205
> 35

? ¿Qué imprime?
```js
console.log([10, 9, 1].sort());
```
+ `[1, 10, 9]`
- `[1, 9, 10]` | Sin una función, `sort` convierte cada elemento en texto antes de comparar.
- `[10, 9, 1]` | `sort` sí ordena, pero como si fueran palabras.
= Como texto, "10" va antes que "9". Para números: `sort((a, b) => a - b)`.
