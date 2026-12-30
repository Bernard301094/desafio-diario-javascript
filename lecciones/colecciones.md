## Set: sin repetidos
Un `Set` guarda cada valor una sola vez. Agregas con `add`, preguntas con `has` y cuentas con `size`.

La forma más corta de quitar repetidos de un array es pasarlo por un `Set` y volver.

```js
const vistos = new Set();
vistos.add("ana");
vistos.add("leo");
vistos.add("ana");

console.log(vistos.size);
console.log(vistos.has("leo"));
console.log([...new Set([3, 1, 3, 2, 1])]);
```
> 2
> true
> [3, 1, 2]

? ¿Qué imprime?
```js
const s = new Set("banana");
console.log(s.size);
```
+ `3`
- `6` | Es el largo del texto. El `Set` no guarda letras repetidas.
- `1` | Un `Set` recorre lo que recibe: guarda cada letra, no el texto entero.
= Quedan "b", "a" y "n".

## Por qué es rápido
`array.includes(x)` revisa los elementos uno por uno. `set.has(x)` va directo, tenga diez elementos o un millón.

Si vas a preguntar muchas veces «¿está?», convierte primero la lista en un `Set`.

```js
const bloqueados = new Set(["spam", "bot"]);
const usuarios = ["ana", "bot", "leo", "spam"];

const validos = usuarios
  .filter(u => !bloqueados.has(u));

console.log(validos);
```
> ["ana", "leo"]

? ¿Qué va en el hueco para obtener los valores que están en las dos listas?
```js
const a = [1, 2, 3];
const b = new Set([2, 3, 4]);
const comunes = a.filter(n => ____);
console.log(comunes);
```
> [2, 3]
+ `b.has(n)`
- `!b.has(n)` | Con `!` te quedas con los que no están en `b`: `[1]`.
- `b.includes(n)` | `includes` es de los arrays. En un `Set` es `has`.
= Recorres una lista y preguntas a la otra, que responde al instante.

## Map: claves y valores
Un `Map` asocia una clave con un valor. Guardas con `set`, lees con `get` y sabes si existe con `has`.

A diferencia de un objeto, acepta cualquier cosa como clave, conoce su tamaño y se recorre directamente.

```js
const edades = new Map();
edades.set("Ana", 30);
edades.set("Leo", 25);
edades.set("Ana", 31);

console.log(edades.get("Ana"));
console.log(edades.size);

for (const [nombre, edad] of edades) {
  console.log(nombre, edad);
}
```
> 31
> 2
> Ana 31
> Leo 25

? ¿Qué imprime?
```js
const m = new Map();
m.set(1, "número");
m.set("1", "texto");
console.log(m.get(1));
```
+ `número`
- `texto` | En un objeto la segunda pisaría a la primera, porque las claves son texto. En un `Map`, no.
- `undefined` | La clave 1 existe: se guardó en la segunda línea.
= Para un `Map`, el número 1 y el texto "1" son claves distintas.

## Contar y agrupar
Es el uso estrella de `Map`: recorres los datos y vas actualizando la cuenta de cada clave.

`get` da `undefined` la primera vez. Con `?? 0` empiezas desde cero.

```js
const votos = ["sí", "no", "sí", "sí"];
const cuenta = new Map();

for (const v of votos) {
  cuenta.set(v, (cuenta.get(v) ?? 0) + 1);
}

console.log(cuenta);

const orden = [...cuenta]
  .sort((a, b) => b[1] - a[1]);
console.log(orden[0]);
```
> Map {"sí" => 3, "no" => 1}
> ["sí", 3]

?? ¿Qué pasa si quitas el `?? 0` del ejemplo?
+ Todas las cuentas dan `NaN`
- Todas empiezan en 1 y sigue bien | La primera vez sería `undefined + 1`, que no es 1.
- Lanza un error | Sumar con `undefined` no falla: da `NaN`, y ese valor contagia a los siguientes.
= `undefined + 1` es `NaN`, y `NaN + 1` también. Pruébalo en el ejemplo.

## Borrar, y saber quién llegó primero
`delete` quita una clave y `size` dice cuántas quedan. Un `Map` recuerda el orden en que entraron: `keys().next().value` da la más antigua.

Volver a guardar una clave que ya está no la mueve. Para mandarla al final, bórrala y guárdala otra vez.

```js
const visitas = new Map();
visitas.set("inicio", 1);
visitas.set("tienda", 2);

visitas.delete("inicio");
visitas.set("inicio", 3);

console.log(visitas.keys().next().value);
console.log(visitas.size);
```
> tienda
> 2

? ¿Qué imprime?
```js
const m = new Map([["a", 1], ["b", 2]]);
m.set("a", 9);
console.log([...m.keys()].join(""));
```
+ `ab`
- `ba` | Cambiar el valor no cambia el lugar. Habría que borrar «a» antes.
- `aba` | Las claves no se repiten.
= El valor de «a» es otro, pero sigue siendo la primera.

## Error típico: tratarlo como un objeto
`mapa.clave = valor` no da error, pero no guarda nada en el `Map`. Siempre `set` y `get`.

Y elige bien: un objeto para describir una cosa con propiedades fijas; un `Map` para un diccionario que crece y cambia.

```js
const precios = new Map();
precios.pan = 2;

console.log(precios.size);
console.log(precios.get("pan"));

precios.set("pan", 2);
console.log(precios.size);
```
> 0
> undefined
> 1

? ¿Qué imprime?
```js
const s = new Set();
s.add([1, 2]);
console.log(s.has([1, 2]));
```
+ `false`
- `true` | Se ven iguales, pero son dos arrays distintos.
- Lanza un error | Un `Set` acepta arrays; el problema es cómo los compara.
= Los arrays y objetos se comparan por identidad. Para buscarlos, guarda un texto, como `"1,2"`.
