## Describir un patrón
Las expresiones regulares en JavaScript se escriben entre barras, por ejemplo `/\d/`. El método `test` devuelve `true` si el patrón aparece en la cadena. Los metacaracteres como `\d` (cualquier dígito) o `\w` (letra, número o guion bajo) simplifican la búsqueda.

El ejemplo muestra `console.log(/\d/.test("Piso 4"));` que devuelve `true` porque hay un dígito, y `console.log(/\d/.test("Planta baja"));` que devuelve `false`. También se compara `gato` con y sin la bandera `i` para ignorar mayúsculas.

Tip: no confundas `\d` con la letra `d`. Usa siempre la barra `/` para delimitar la expresión y añade la bandera `i` solo cuando necesites que la búsqueda ignore mayúsculas y minúsculas.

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
Los cuantificadores indican cuántas veces puede repetirse un carácter. `+` significa una o más, `*` ninguna o más, `?` cero o una, y `{4}` exactamente cuatro repeticiones. Los corchetes `[aeiou]` aceptan cualquiera de los caracteres listados, y `[a-z]` cualquier letra minúscula.

En el código `texto.match(/\d+/g)` extrae todas las secuencias de uno o más dígitos, devolviendo `['57','3','1200']`. Luego `texto.match(/\d{4}/)[0]` busca exactamente cuatro dígitos consecutivos y devuelve `'1200'`. Finalmente, `"murciélago".match(/[aeiou]/g)` lista todas las vocales encontradas.

Error frecuente: olvidar la bandera `g` cuando se quiere obtener todas las coincidencias. Sin `g` solo se devuelve la primera coincidencia.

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
Las anclas `^` y `$` fijan el inicio y el final de la cadena. Sin ellas el patrón puede aparecer en cualquier posición; con ambas el patrón debe coincidir con todo el texto, útil para validaciones completas.

El ejemplo `console.log(/\d{4}/.test("abc12345"));` devuelve `true` porque encuentra cuatro dígitos dentro de la cadena. En cambio `console.log(/^\d{4}$/.test("abc12345"));` devuelve `false` al exigir que toda la cadena sea solo cuatro dígitos. Finalmente `console.log(/^\d{4}$/.test("1234"));` devuelve `true` al cumplir la condición completa.

Consejo: siempre incluye `^` y `$` cuando necesites validar formatos exactos, como códigos postales o números de identificación, para evitar coincidencias parciales.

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
Los paréntesis crean grupos de captura que guardan partes del texto encontrado. En `match`, el índice 0 contiene la coincidencia completa y los índices posteriores los grupos. En `replace`, `$1`, `$2`, etc., insertan esos grupos en la cadena resultante.

En el código, `fecha.match(/(\d+)-(\d+)/)` captura el año y el mes; la desestructuración `[, anio, mes]` extrae esos valores y los muestra invertidos. Luego `fecha.replace(/(\d+)-(\d+)-(\d+)/, "$3/$2/$1")` reordena la fecha a día/mes/año. Finalmente, `"a1b22c".replace(/\d+/g, "#")` sustituye todos los números por `#`.

Error típico: olvidar que `match` devuelve `null` si no hay coincidencias; siempre verifica el resultado antes de acceder a índices o usa el operador opcional `?.`.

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
Cuando `match` no encuentra nada devuelve `null`, y acceder a `null[0]` produce un error. Usa el operador de encadenamiento opcional `?.` o el operador de coalescencia `??` para manejar ese caso de forma segura.

El ejemplo `const sin = "sin números".match(/\d+/); console.log(sin); console.log(sin?.[0]);` muestra que `sin` es `null` y `sin?.[0]` devuelve `undefined` sin lanzar excepción. Luego `("nada".match(/\d/g) ?? []).length` cuenta cero coincidencias de forma segura. Finalmente, se muestra la diferencia entre `/.a.c/.test("abc")` (falla porque `.` es cualquier carácter) y `/a\.c/.test("abc")` (funciona al escapar el punto).

Tip: siempre escapa los caracteres especiales como `.` con `\.` cuando quieras que representen su valor literal, y protege los accesos a resultados de `match` con `?.` o `??` para evitar errores en tiempo de ejecución.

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
