## Datos con nombre
Un objeto agrupa datos que van juntos, cada uno con su clave. Lees y cambias una propiedad con punto.

Pedir una clave que no existe da `undefined`, no un error.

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
Con punto escribes el nombre exacto de la clave. Con corchetes, JavaScript usa el valor de la variable como clave.

Los necesitas cuando la clave se conoce al ejecutar: contar palabras, agrupar, leer un formulario.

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
El destructuring crea variables a partir de las propiedades, por nombre. Puedes dar un valor por defecto y también usarlo en los parámetros de una función.

Con `...resto` te quedas con todo lo que no sacaste.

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
`for...of` no funciona directamente sobre un objeto. Primero conviértelo en un array con `Object.keys`, `Object.values` o `Object.entries`.

`Object.fromEntries` hace el camino inverso. Juntos permiten usar `map` y `filter` con objetos.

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
Al asignar un objeto a otra variable no se copia nada: las dos apuntan al mismo. `{ ...obj }` sí crea uno nuevo, pero solo el primer nivel.

Para copiar también lo de dentro, usa `structuredClone(obj)`.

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
