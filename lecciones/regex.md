## Describir un patrón
Una expresión regular describe cómo es un texto en lugar de escribirlo exacto. Va entre barras, y `test` responde si el patrón aparece.

`\d` es un dígito, `\w` una letra, un número o un guion bajo, y `\s` un espacio. En mayúscula significan lo contrario: `\D` es todo lo que no es un dígito.

```js
console.log(/\d/.test("Piso 4"));
console.log(/\d/.test("Planta baja"));
console.log(/gato/.test("dos gatos"));
console.log(/GATO/i.test("dos gatos"));
```
> true
> false
> true
> true

? ¿Qué imprime?
```js
console.log(/\s/.test("hola"));
```
+ `false`
- `true` | `\s` busca un espacio, y "hola" no tiene ninguno.
- Lanza un error | El patrón es válido; `test` siempre responde `true` o `false`.
= Con "hola mundo" sería `true`.

## Cuántas veces
Después de un carácter puedes decir cuántas veces se repite: `+` una o más, `*` ninguna o más, `?` ninguna o una, `{4}` exactamente cuatro.

Los corchetes aceptan uno de varios: `[aeiou]` es una vocal y `[a-z]` una letra minúscula.

```js
const texto = "Pedido 57, mesa 3, total 1200";

console.log(texto.match(/\d+/g));
console.log(texto.match(/\d{4}/)[0]);
console.log("murciélago".match(/[aeiou]/g));
```
> ["57", "3", "1200"]
> 1200
> ["u", "i", "a", "o"]

?? En el último ejemplo no aparece la «é». ¿Por qué?
+ Para el patrón, `é` y `e` son caracteres distintos
- Porque `match` solo encuentra cuatro | La `g` hace que encuentre todos los que coincidan.
- Porque está en mitad de la palabra | La posición no importa: no hay `^` ni `$`.
= Agrégalas al patrón: `[aeiouáéíóú]`. Con textos en español es un olvido frecuente.

## De principio a fin
Sin anclas, el patrón puede aparecer en cualquier parte. `^` marca el principio y `$` el final: juntos obligan a que coincida el texto completo.

Para validar casi siempre necesitas los dos.

```js
console.log(/\d{4}/.test("abc12345"));
console.log(/^\d{4}$/.test("abc12345"));
console.log(/^\d{4}$/.test("1234"));
```
> true
> false
> true

? ¿Qué va en el hueco para aceptar solo códigos como `AB-123`?
```js
const patron = ____;
console.log(
  ["AB-123", "xAB-1234"]
    .map(c => patron.test(c))
);
```
> [true, false]
+ `/^[A-Z]{2}-\d{3}$/`
- `/[A-Z]{2}-\d{3}/` | Sin anclas también acepta "xAB-1234", porque lo contiene.
- `/^[A-Z]-\d$/` | Pide una sola letra y un solo número.
= Dos mayúsculas, un guion, tres dígitos, y nada antes ni después.

## Capturar y reemplazar
Los paréntesis guardan un trozo de lo encontrado. Con `match` los lees por posición: el 0 es todo y el 1, el primer grupo.

En `replace`, `$1` y `$2` usan esos grupos. Con `g` cambia todas las apariciones.

```js
const fecha = "2026-12-24";
const [, anio, mes] = fecha.match(/(\d+)-(\d+)/);
console.log(mes, anio);

console.log(
  fecha.replace(/(\d+)-(\d+)-(\d+)/, "$3/$2/$1")
);
console.log("a1b22c".replace(/\d+/g, "#"));
```
> 12 2026
> 24/12/2026
> a#b#c

? ¿Qué imprime?
```js
const t = "uno dos tres";
console.log(t.replace(/\s/, "_"));
```
+ `uno_dos tres`
- `uno_dos_tres` | Hace falta la `g` para cambiar todos.
- `uno dos tres` | Sí cambia uno: el primer espacio.
= Sin `g`, `replace` se detiene en el primero.

## Error típico: match puede ser null
Si no encuentra nada, `match` devuelve `null`, y leer `null[0]` rompe el programa. Prepárate con `?.` o `?? []`.

Los caracteres especiales, como el punto, se escriben con barra: `\.` es un punto; `.` solo es cualquier carácter.

```js
const sin = "sin números".match(/\d+/);
console.log(sin);
console.log(sin?.[0]);

const n = ("nada".match(/\d/g) ?? []).length;
console.log(n);

console.log(/a.c/.test("abc"));
console.log(/a\.c/.test("abc"));
```
> null
> undefined
> 0
> true
> false

? ¿Cuándo conviene no usar una expresión regular?
+ Cuando un método de texto, como `includes` o `split`, ya lo resuelve
- Cuando el texto es largo | El largo no es el problema.
- Cuando hay números | Buscar números es uno de sus mejores usos.
= Si el patrón se vuelve ilegible, divide el problema en pasos más simples.
