## Lo menos posible
Los cuantificadores `*` y `+` son codiciosos: intentan consumir la mayor cantidad posible de caracteres. Al añadirles `?`, como en `*?` o `+?`, se vuelven no codiciosos y se detienen en la primera coincidencia viable, evitando capturas excesivas.

En el código, `".*"` captura desde la primera comilla hasta la última, mientras que `".*?"` solo captura la primera cadena entre comillas. Usa la bandera `g` si necesitas todas las coincidencias; de lo contrario, el patrón no codicioso te dará resultados más controlados.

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
Los lookahead `(?=…)` y lookbehind `(?<=…)` verifican lo que sigue o precede sin incluir esos caracteres en la coincidencia. `(?=…)` exige que después haya un patrón concreto, y `(?<=…)` exige que antes haya uno; ambos son cero‑anchos, es decir, no consumen texto.

El ejemplo muestra `\d+(?= kg)` que devuelve solo los números antes de `kg`, y `(?<=\$)\d+` que extrae los dígitos que siguen al símbolo `$`. Un error frecuente es olvidar que estos grupos no forman parte de la coincidencia real, por lo que el resultado no incluye los caracteres de la condición.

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
Los grupos con nombre permiten acceder directamente a partes de la coincidencia usando `groups`. En `(?<anio>\d+)` el número se almacena bajo la clave `anio`, y `matchAll` devuelve cada aparición con sus grupos.

El bucle `for (const { groups } of t.matchAll(patron))` imprime cada palabra y número del texto. En `replace`, la función recibe la coincidencia y devuelve su doble, demostrando cómo transformar dinámicamente el contenido.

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
Construir un patrón con datos dinámicos requiere escapar caracteres especiales. La función `escapar` reemplaza cada carácter que tiene significado en regex con una barra invertida, evitando que el patrón sea interpretado de forma inesperada.

El ejemplo crea `mal` con `new RegExp(dato, "g")`, que interpreta el punto como cualquier carácter, y `bien` con `escapar(dato)`, que busca literalmente "1.5". Recuerda siempre escapar antes de usar variables en expresiones regulares.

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
La bandera `g` hace que la expresión recuerde la posición de la última coincidencia en `lastIndex`. Si reutilizas el mismo objeto y llamas a `test` varias veces, obtendrás resultados alternados.

En el ejemplo, `conG.test("ana")` devuelve `true` la primera vez y `false` la segunda, porque la búsqueda continúa desde el final de la coincidencia anterior. Para comprobar simplemente si algo existe, elimina la `g` y usa una nueva expresión cada vez.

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
