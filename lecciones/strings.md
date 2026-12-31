## El texto no se modifica
Un string es una fila de caracteres que no se puede cambiar; cada método devuelve una copia modificada y deja el original igual. Por eso debes asignar el resultado a una nueva variable para usarlo.

En el ejemplo `texto.trim()` devuelve un nuevo string sin espacios, pero `texto` sigue igual. Al asignar a `limpio` guardas el resultado y puedes usarlo más adelante.

Evita olvidar asignar el resultado; si llamas a `texto.trim()` sin guardar, el cambio se pierde y seguirás con el texto original.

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
Las plantillas literales entre comillas invertidas permiten insertar expresiones con `${}` de forma legible y sin concatenar con `+`.

El código muestra cómo crear mensajes con variables `producto`, `precio` y `cantidad`, y cómo usar `toFixed` dentro de la plantilla.

Un error común es usar comillas simples o dobles en lugar de invertidas, lo que hace que `${}` se trate como texto literal.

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
`slice(desde, hasta)` corta un segmento; el límite superior no se incluye y los índices negativos cuentan desde el final. `includes`, `startsWith` e `indexOf` buscan subcadenas.

En el ejemplo `archivo.slice(0, 4)` devuelve "foto" y `archivo.slice(-3)` devuelve "jpg". `indexOf("-")` devuelve 4, mientras que `indexOf("z")` devuelve -1 porque no existe.

Ten cuidado con el segundo parámetro de `slice`: si lo omites, obtendrás hasta el final. También recuerda que `indexOf` devuelve -1 cuando no encuentra la cadena.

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
El patrón `split` → trabajar → `join` es el más útil: convierte el string en array, permite usar métodos de array y luego vuelve a unirlo.

En el ejemplo `frase.split(" ")` crea un array de palabras; `palabras.map(p => p[0]).join("")` toma la primera letra de cada palabra y las concatena.

Evita usar `split("")` si no necesitas separar por caracteres, ya que crea un array de cada letra, lo que puede ser costoso en memoria.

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
Para obtener la primera letra de un string, se usa `texto[0]` o `texto.charAt(0)`. La diferencia aparece con textos vacíos: `charAt` devuelve "" y los corchetes `undefined`.

El ejemplo muestra cómo crear un nombre con la primera letra en mayúscula usando `charAt(0).toUpperCase()` y `slice(1)` para el resto.

Un error típico es usar `texto[0]` en una cadena vacía y obtener `undefined`; usar `charAt` evita este problema.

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
Al ordenar strings, `localeCompare` compara como un diccionario y maneja acentos. Para quitar tildes, `normalize("NFD")` separa la letra y la tilde, y un `replace` las elimina.

El código ordena el array `nombres` y luego elimina la tilde de "canción".

Ten en cuenta que `normalize("NFD")` solo funciona en navegadores modernos; en entornos antiguos puede fallar.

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
`replace` cambia solo la primera aparición; para todas se usa `replaceAll`. Además, `split(" ")` con espacios dobles deja elementos vacíos que se pueden filtrar.

El ejemplo muestra cómo reemplazar todas las barras con `replaceAll` y cómo eliminar los elementos vacíos con `filter`.

Un error común es usar `replace` cuando necesitas reemplazar todas las ocurrencias, lo que deja texto sin modificar en las posiciones posteriores.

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
