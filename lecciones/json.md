## Datos en forma de texto
Una API y el almacenamiento del navegador solo manejan texto. JSON es la forma de escribir objetos y arrays como texto.

`JSON.stringify` va de dato a texto, y `JSON.parse`, de texto a dato.

```js
const pedido = { id: 7, items: ["pan"] };
const texto = JSON.stringify(pedido);

console.log(texto);
console.log(typeof texto);
console.log(JSON.parse(texto).items[0]);
```
> {"id":7,"items":["pan"]}
> string
> pan

? ¿Cuál es JSON válido?
+ `{"nombre": "Ana"}`
- `{nombre: "Ana"}` | Eso es JavaScript. En JSON las claves llevan comillas.
- `{'nombre': 'Ana'}` | Las comillas tienen que ser dobles.
= JSON es más estricto que JavaScript: comillas dobles y sin coma final ni comentarios.

## Lo que se pierde en el viaje
JSON solo conoce textos, números, booleanos, `null`, arrays y objetos. Lo demás desaparece o cambia, sin avisar.

`undefined` y las funciones se borran, `NaN` pasa a `null` y una fecha se vuelve texto.

```js
const dato = {
  a: undefined,
  b: () => 1,
  c: NaN,
  d: new Date(Date.UTC(2027, 0, 1))
};

console.log(JSON.stringify(dato));
```
> {"c":null,"d":"2027-01-01T00:00:00.000Z"}

? ¿Qué imprime?
```js
const m = new Map([["a", 1]]);
console.log(JSON.stringify(m));
```
+ `{}`
- `{"a":1}` | Lo que guarda un `Map` no son propiedades, así que JSON no lo ve.
- `[["a",1]]` | Eso lo consigues tú, con `JSON.stringify([...m])`.
= Convierte antes: `[...mapa]` o `Object.fromEntries(mapa)`.

## Elegir qué sale
El segundo parámetro de `stringify` filtra: puede ser una lista de claves o una función que decide valor por valor.

El tercero es la sangría. `JSON.stringify(dato, null, 2)` da un texto cómodo para leer.

```js
const u = { nombre: "Ana", clave: "123" };

console.log(JSON.stringify(u, ["nombre"]));

const sinClave = (k, v) =>
  k === "clave" ? undefined : v;
console.log(JSON.stringify(u, sinClave));
```
> {"nombre":"Ana"}
> {"nombre":"Ana"}

? Si un objeto tiene un método `toJSON()`, `stringify` usa lo que devuelve. ¿Qué imprime?
```js
const precio = {
  valor: 10,
  toJSON() { return "$" + this.valor; }
};
console.log(JSON.stringify({ precio }));
```
+ `{"precio":"$10"}`
- `{"precio":{"valor":10}}` | Sería así sin `toJSON`.
- `{}` | La función no se guarda, pero sí se usa su resultado.
= Es lo que hace `Date`: su `toJSON` devuelve el texto ISO.

## Copiar de verdad
`{ ...objeto }` copia solo el primer nivel: lo de adentro sigue siendo compartido. `structuredClone` copia todo, y conserva fechas, `Map` y `Set`.

```js
const original = { tags: ["a"] };
const plana = { ...original };
const copia = structuredClone(original);

original.tags.push("b");

console.log(plana.tags);
console.log(copia.tags);
```
> ["a", "b"]
> ["a"]

? ¿Qué ventaja tiene sobre `JSON.parse(JSON.stringify(x))`?
+ Una fecha sigue siendo una fecha
- También copia las funciones | Con una función dentro, `structuredClone` da un error.
- Copia solo lo que cambió | Copia todo, igual que el otro.
= El viaje por JSON convierte las fechas en texto y vacía los `Map`.

## Error típico: confiar en lo que llega
`JSON.parse` lanza un error si el texto está mal. Y aunque esté bien, puede no tener la forma que esperas: `null`, `5` y `"hola"` también son JSON válido.

```js
function leerEdad(texto) {
  try {
    const d = JSON.parse(texto);
    return d?.edad ?? "sin edad";
  } catch {
    return "texto dañado";
  }
}

console.log(leerEdad('{"edad": 30}'));
console.log(leerEdad("null"));
console.log(leerEdad("{edad: 30}"));
```
> 30
> sin edad
> texto dañado

?? ¿Por qué `d?.edad` y no `d.edad`?
+ Porque `d` puede ser `null`
- Porque `edad` puede no existir | Para eso alcanza con `??`: leer una propiedad que falta da `undefined`.
- Porque `parse` devuelve una promesa | `JSON.parse` responde al momento.
= Leer una propiedad de `null` es un error; con `?.` da `undefined`.
