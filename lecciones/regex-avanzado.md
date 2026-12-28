## Lo menos posible
`*` y `+` son codiciosos: toman todo lo que pueden. Con dos pares de comillas en el texto, `".*"` va desde la primera hasta la última.

Un `?` detrás los vuelve prudentes: `*?` y `+?` se detienen en cuanto pueden.

```js
const t = 'dijo "sí" y luego "no"';

console.log(t.match(/".*"/)[0]);
console.log(t.match(/".*?"/)[0]);
console.log(t.match(/".*?"/g).length);
```
> "sí" y luego "no"
> "sí"
> 2

? ¿Qué imprime?
```js
const t = "(a)(b)";
console.log(t.replace(/\(.*\)/, "-"));
```
+ `-`
- `-(b)` | Eso daría `.*?`. Sin el `?`, llega hasta el último paréntesis.
- `--` | Sin la `g` hay un solo reemplazo.
= `.*` toma todo, y retrocede solo lo justo para encontrar un `)`.

## Mirar sin tomar
A veces importa lo que hay al lado, pero no lo quieres en el resultado. `(?=...)` pide que siga algo y `(?!...)` que no siga. Con `(?<=...)` miras hacia atrás.

Ninguno toma caracteres: solo comprueban.

```js
const t = "5 kg, 30 cm, $12 y 8 kg";

console.log(t.match(/\d+(?= kg)/g));
console.log(t.match(/(?<=\$)\d+/g));
console.log(/^(?!.*\s)/.test("sin_espacios"));
```
> ["5", "8"]
> ["12"]
> true

? ¿Qué va en el hueco para aceptar solo claves que tengan algún número?
```js
const ok = ____;
console.log(
  ["abc1", "abcd"].map(c => ok.test(c))
);
```
> [true, false]
+ `/^(?=.*\d).{4,}$/`
- `/^\d.{3,}$/` | Pide que el número esté al principio.
- `/^(?!.*\d).{4,}$/` | Con `!` pide lo contrario: que no haya ninguno.
= Mira si más adelante hay un dígito y vuelve al principio para contar los caracteres.

## Grupos con nombre
Contar paréntesis cansa. `(?<anio>\d+)` le pone nombre al grupo y lo lees en `groups`.

`matchAll` recorre todas las apariciones con sus grupos. Y `replace` acepta una función: recibe lo encontrado y devuelve lo que va en su lugar.

```js
const t = "pan 3, leche 2";
const patron = /(?<que>\w+) (?<n>\d+)/g;

for (const { groups } of t.matchAll(patron)) {
  console.log(groups.que, groups.n);
}
console.log(
  t.replace(/\d+/g, n => n * 2)
);
```
> pan 3
> leche 2
> pan 6, leche 4

? ¿Qué imprime?
```js
const t = "hola mundo";
console.log(
  t.replace(/\w+/g, p => p[0].toUpperCase())
);
```
+ `H M`
- `Hola Mundo` | La función devuelve solo la inicial, y eso reemplaza a la palabra entera.
- `Hola mundo` | Con `g` la función se llama una vez por palabra.
= Lo que devuelve la función ocupa el lugar de todo lo encontrado.

## Un patrón con un dato
Si lo que buscas está en una variable, usa `new RegExp(texto, "g")`. Dentro de un texto, cada barra invertida se escribe dos veces: `"\\d"`.

Cuidado con lo que escribe otra persona: un `+` o un punto tienen significado. Ponles una barra delante antes de armar el patrón.

```js
const escapar = t =>
  t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const texto = "1.5 no es 1x5";
const dato = "1.5";

const mal = new RegExp(dato, "g");
const bien = new RegExp(escapar(dato), "g");
console.log(texto.match(mal));
console.log(texto.match(bien));
```
> ["1.5", "1x5"]
> ["1.5"]

? ¿Qué pasa si alguien busca `(` y no lo escapas?
+ `new RegExp("(")` lanza un error
- No encuentra nada | Ni siquiera llega a buscar: el patrón está mal formado.
- Encuentra todos los paréntesis | Solo si escribes `\(`.
= Un paréntesis sin cerrar no es un patrón válido. Un buscador sin escapar se rompe con una tecla.

## Error típico: test con la g
Un patrón con `g` recuerda dónde se quedó, en `lastIndex`. Si lo guardas y llamas a `test` varias veces, sigue desde ahí y da resultados alternados.

Para preguntar sí o no, quita la `g`.

```js
const conG = /ana/g;
console.log(conG.test("ana"));
console.log(conG.test("ana"));

const sinG = /ana/;
console.log(sinG.test("ana"));
console.log(sinG.test("ana"));
```
> true
> false
> true
> true

? `\b` marca el borde de una palabra, pero solo conoce letras sin tilde. ¿Qué imprime?
```js
console.log(/\bser\b/.test("será tarde"));
console.log(/\bser\b/.test("serpiente"));
```
+ `true, false`
- `false, false` | Para `\b`, la «á» no es una letra: ahí cree que termina la palabra.
- `true, true` | En "serpiente" sigue una p, que sí es letra.
= En español, usa `\p{L}` con la bandera `u`: es cualquier letra, también con tilde.
