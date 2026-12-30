## El texto no se modifica
Un string es una fila de caracteres: puedes leer cada posición, pero no cambiarla. Todos sus métodos devuelven un texto nuevo y dejan igual el original.

Por eso hay que guardar el resultado.

```js
const texto = "  Hola Mundo ";

texto.trim();
console.log("[" + texto + "]");

const limpio = texto.trim().toLowerCase();
console.log("[" + limpio + "]");
console.log(limpio[0], limpio.length);
```
> [  Hola Mundo ]
> [hola mundo]
> h 10

? ¿Qué imprime?
```js
let nombre = "ana";
nombre.toUpperCase();
console.log(nombre);
```
+ `ana`
- `ANA` | `toUpperCase` devolvió "ANA", pero nadie guardó ese resultado.
- `Ana` | `toUpperCase` cambia todas las letras, no solo la primera.
= Hay que guardarlo: `nombre = nombre.toUpperCase()`.

## Plantillas
Entre comillas invertidas puedes insertar cualquier expresión con `${}`. Se lee mejor que unir trozos con `+` y permite saltos de línea.

```js
const producto = "Café";
const precio = 4.5;
const cantidad = 2;

console.log(`${cantidad} x ${producto}`);
console.log(`Total: ${precio * cantidad}`);
console.log(`Total: ${(9).toFixed(2)}`);
```
> 2 x Café
> Total: 9
> Total: 9.00

? ¿Qué imprime?
```js
const n = 3;
console.log("Hay ${n} mensajes");
```
+ `Hay ${n} mensajes`
- `Hay 3 mensajes` | Para eso hacen falta comillas invertidas.
- Lanza un error | Es un texto válido, solo que se muestra tal cual.
= Con comillas normales, `${n}` es texto como cualquier otro.

## Cortar y buscar
`slice(desde, hasta)` corta un trozo; `hasta` no entra. Con números negativos cuenta desde el final. `includes`, `startsWith` e `indexOf` buscan.

`indexOf` da la posición, o `-1` si no está.

```js
const archivo = "foto-playa.jpg";

console.log(archivo.slice(0, 4));
console.log(archivo.slice(-3));
console.log(archivo.includes("playa"));
console.log(archivo.indexOf("-"));
console.log(archivo.indexOf("z"));
```
> foto
> jpg
> true
> 4
> -1

? ¿Qué va en el hueco para poner en mayúscula solo la primera letra?
```js
const p = "lima";
const r = p[0].toUpperCase() + ____;
console.log(r);
```
> Lima
+ `p.slice(1)`
- `p` | Repetiría la primera letra: "Llima".
- `p.slice(0, 1)` | Eso es justo la primera letra: "Ll".
= `slice(1)` da todo desde la posición 1 hasta el final.

## Separar, trabajar y unir
Es el patrón más útil con textos: `split` los convierte en array, trabajas con los métodos de array y `join` los vuelve a unir.

`split("")` separa en letras y `split(" ")` en palabras.

```js
const frase = "aprender paso a paso";
const palabras = frase.split(" ");

console.log(palabras);
console.log(palabras.length);
console.log(
  palabras.map(p => p[0]).join("")
);
```
> ["aprender", "paso", "a", "paso"]
> 4
> apap

? ¿Qué imprime?
```js
const r = "abc"
  .split("")
  .reverse()
  .join("-");
console.log(r);
```
+ `c-b-a`
- `cba` | `join` pone entre las letras lo que le pasas: aquí, un guion.
- `a-b-c` | Falta `reverse`, que da la vuelta al array.
= Separa en letras, invierte el array y une con guiones.

## La primera letra
Cada letra tiene una posición, desde 0. `texto[0]` y `texto.charAt(0)` dan la primera. La diferencia aparece con un texto vacío: `charAt` da `""`, y los corchetes, `undefined`.

Como el texto no se modifica, se arma uno nuevo: la primera en mayúscula y el resto con `slice(1)`.

```js
const nombre = "ana";
const primera = nombre.charAt(0).toUpperCase();

console.log(primera + nombre.slice(1));
console.log("".charAt(0) === "");
console.log(""[0]);
```
> Ana
> true
> undefined

? ¿Qué falla con `""[0].toUpperCase()`?
+ `""[0]` es `undefined`, y no tiene métodos
- Que `toUpperCase` necesita más de una letra | Funciona con cualquier texto, también vacío.
- Nada: devuelve `""` | Eso pasa con `"".charAt(0).toUpperCase()`.
= Con `charAt` el texto vacío no es un caso aparte.

## Ordenar textos y quitar tildes
Con `<`, las mayúsculas van antes que las minúsculas y las tildes quedan al final. `localeCompare` compara como un diccionario: da un número negativo, cero o positivo, justo lo que pide `sort`.

Para quitar tildes, `normalize("NFD")` separa cada letra de su tilde, y un `replace` borra las tildes sueltas.

```js
const nombres = ["Zoe", "álvaro", "Eva"];
nombres.sort((a, b) => a.localeCompare(b));
console.log(nombres);

const sinTildes = "canción"
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");
console.log(sinTildes);
```
> ["álvaro", "Eva", "Zoe"]
> cancion

? ¿Qué devuelve `"a".localeCompare("b")`?
+ Un número negativo
- `true` | `sort` necesita un número, no un sí o un no.
- `"a"` | Compara, no elige.
= Negativo quiere decir «el primero va antes».

## Error típico: replace cambia solo uno
Con un texto como primer argumento, `replace` cambia únicamente la primera aparición. Para cambiarlas todas usa `replaceAll`.

Otro detalle: `split(" ")` con espacios dobles deja textos vacíos. Quítalos con `filter`.

```js
const fecha = "24/12/2026";
console.log(fecha.replace("/", "-"));
console.log(fecha.replaceAll("/", "-"));

const doble = "hola  mundo".split(" ");
console.log(doble);
console.log(doble.filter(p => p !== ""));
```
> 24-12/2026
> 24-12-2026
> ["hola", "", "mundo"]
> ["hola", "mundo"]

? ¿Qué imprime?
```js
console.log("banana".replace("a", "o"));
```
+ `bonana`
- `bonono` | Para eso hace falta `replaceAll`.
- `banana` | Sí cambia: devuelve un texto nuevo, y es el que se imprime.
= Solo cambia la primera "a".
