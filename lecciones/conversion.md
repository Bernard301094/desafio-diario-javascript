## JavaScript convierte sin avisar
Cuando una operación recibe un tipo que no espera, JavaScript no se queja: convierte el valor y sigue.

`+` prefiere el texto: si uno de los dos lados es texto, junta. `-`, `*` y `/` solo saben de números, así que convierten.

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
Un `if` acepta cualquier valor y lo convierte en verdadero o falso. Solo unos pocos cuentan como falsos: `false`, `0`, `""`, `null`, `undefined` y `NaN`.

Todo lo demás es verdadero, también `"0"`, `[]` y `{}`.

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
Los dos sirven para dar un valor por defecto. La diferencia es cuándo lo usan.

`||` lo usa si el valor cuenta como falso, y ahí caen el `0` y el texto vacío. `??` lo usa solo si no hay valor: `null` o `undefined`.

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
`Number` exige que todo el texto sea un número. `parseInt` y `parseFloat` leen hasta donde pueden e ignoran el resto.

`Number` tiene una trampa: el texto vacío se convierte en 0.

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
Todo lo que escribe una persona llega como texto. Si lo sumas sin convertir, se junta.

Convierte en la entrada, una sola vez, y trabaja con números en el resto del programa.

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
