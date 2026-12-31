## Datos con nombre
Los objetos agrupan datos bajo una clave y un valor. Usar la notación con punto sirve cuando ya conoces la clave; si la clave no está, el resultado es `undefined` y no se lanza error.

En el ejemplo `user.edad = 31;` modifica la edad, `user.pais = "Perú";` añade una nueva propiedad y `console.log(user.correo);` devuelve `undefined` porque esa clave no existe.

Recuerda que leer una propiedad inexistente nunca rompe el programa, pero si necesitas asegurarte de que exista, verifica con `if ("correo" in user)` antes de usarla.

```js
const user = { nombre: "Ana", edad: 30 };

user.edad = 31;
user.pais = "Perú";

console.log(user.nombre);
console.log(user);
console.log(user.correo);
```
> Ana
> { nombre: "Ana", edad: 31, pais: "Perú" }
> undefined

?? `user` se declaró con `const`. ¿Por qué se puede cambiar `user.edad`?
+ `const` protege la variable, no lo que hay dentro del objeto
- Porque `edad` es un número | El tipo no importa: podrías cambiar cualquier propiedad.
- No se puede: lanza un error | Pruébalo en el ejemplo de arriba: funciona.
= Lo que no puedes hacer es `user = otroObjeto`. Lo de dentro sigue siendo modificable.

## La clave en una variable
Con corchetes puedes usar el valor de una variable como clave. JavaScript evalúa la variable y busca esa clave en el objeto, lo que permite crear o actualizar propiedades de forma dinámica.

En el código `votos[clave] = 1;` crea la propiedad `no` con valor 1, `votos["si"]++` incrementa la existente y `console.log(votos.clave);` muestra `undefined` porque `clave` no es una clave literal del objeto.

No confundas `votos.clave` con `votos[clave]`: la primera busca una propiedad llamada literalmente "clave", mientras que la segunda usa el contenido de la variable `clave`.

```js
const votos = { si: 2 };
const clave = "no";

votos[clave] = 1;
votos["si"]++;

console.log(votos);
console.log(votos.clave);
```
> { si: 3, no: 1 }
> undefined

? ¿Qué va en el hueco para contar cada letra?
```js
const cuenta = {};
for (const letra of "ana") {
  ____ = (cuenta[letra] ?? 0) + 1;
}
console.log(cuenta);
```
> { a: 2, n: 1 }
+ `cuenta[letra]`
- `cuenta.letra` | Crea una única clave llamada "letra" y la pisa en cada vuelta.
- `cuenta[letras]` | Esa variable no existe.
= `cuenta[letra] ?? 0` usa 0 la primera vez, cuando todavía no hay nada guardado.

## Sacar propiedades
El destructuring extrae propiedades del objeto y las asigna a variables con el mismo nombre. Puedes dar valores por defecto y usar el operador rest `...` para capturar lo que queda.

En el ejemplo `const { nombre, pais = "Perú", ...resto } = user;` crea `nombre`, asigna `"Perú"` a `pais` porque no existía, y guarda el resto en `resto`. Luego `saludo` recibe un objeto y extrae `nombre` directamente en su parámetro.

Al usar destructuring, evita escribir `user.nombre` repetidamente; sin embargo, si la propiedad no existe y no pones un valor por defecto, la variable resultará `undefined`.

```js
const user = { nombre: "Ana", edad: 30, id: 7 };
const { nombre, pais = "Perú", ...resto } = user;

console.log(nombre, pais);
console.log(resto);

const saludo = ({ nombre }) => "Hola, " + nombre;
console.log(saludo(user));
```
> Ana Perú
> { edad: 30, id: 7 }
> Hola, Ana

? ¿Qué imprime?
```js
const { ancho, alto = 5 } = { ancho: 2 };
console.log(ancho * alto);
```
+ `10`
- `NaN` | Sería así sin el valor por defecto: 2 por `undefined`.
- `2` | `alto` no es 1: su valor por defecto es 5.
= `alto` no viene en el objeto, así que toma el 5.

## Recorrer un objeto
Los objetos no son iterables directamente, por eso `for...of` no funciona sobre ellos. Convierte el objeto a un array con `Object.keys`, `Object.values` o `Object.entries` para poder recorrerlo.

En el fragmento se usan `Object.keys(stock)` para obtener las claves, `Object.entries(stock)` para obtener pares `[clave, valor]` y luego se filtra con `filter`. Finalmente `Object.fromEntries` vuelve a crear un objeto con los pares filtrados.

Cuando necesites transformar un objeto, siempre elige la forma adecuada: `keys` para solo nombres, `values` para solo valores y `entries` para pares. Olvidar convertirlo a array provocará errores de tipo.

```js
const stock = { pan: 4, leche: 0, sal: 9 };

console.log(Object.keys(stock));

for (const [nombre, n] of Object.entries(stock)) {
  if (n === 0) console.log("Falta", nombre);
}

const hay = Object.entries(stock)
  .filter(([, n]) => n > 0);
console.log(Object.fromEntries(hay));
```
> ["pan", "leche", "sal"]
> Falta leche
> { pan: 4, sal: 9 }

? ¿Qué imprime?
```js
const notas = { mate: 8, arte: 10 };
const suma = Object.values(notas)
  .reduce((a, n) => a + n, 0);
console.log(suma);
```
+ `18`
- `matearte` | Eso saldría de unir las claves. `Object.values` da los valores.
- `[8, 10]` | Es el array intermedio. Falta aplicar el `reduce`.
= `Object.values(notas)` es `[8, 10]`, y `reduce` los suma.

## Error típico: copiar sin copiar
Asignar un objeto a otra variable no crea una copia, solo una referencia al mismo espacio de memoria; cualquier cambio afecta a ambos. El spread `{ ...obj }` copia solo el primer nivel, dejando referencias internas sin romperse.

En el ejemplo `mismo = original` comparte referencia, por eso `mismo.a = 99` cambia `original`. `copia = { ...original }` crea un nuevo objeto superficial; sin embargo, `copia.datos.n = 50` también modifica `original.datos` porque esa sub‑objeto sigue siendo la misma referencia.

Para copias profundas usa `structuredClone(original)` o una librería de deep clone; de lo contrario, cambios en objetos anidados seguirán reflejándose en el original.

```js
const original = { a: 1, datos: { n: 1 } };
const mismo = original;
const copia = { ...original };

mismo.a = 99;
copia.datos.n = 50;

console.log(original);
```
> { a: 99, datos: { n: 50 } }

? ¿Qué imprime?
```js
const a = { x: 1 };
const b = { x: 1 };
console.log(a === b);
```
+ `false`
- `true` | Tienen el mismo contenido, pero son dos objetos distintos.
- Lanza un error | Comparar objetos es válido; lo que sorprende es el resultado.
= `===` pregunta si son el mismo objeto, no si se parecen. Para eso compara sus propiedades.
