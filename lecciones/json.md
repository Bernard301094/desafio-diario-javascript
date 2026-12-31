## Datos en forma de texto
JSON solo puede representar datos simples, por eso las APIs y el almacenamiento local usan texto. `JSON.stringify` convierte un objeto a una cadena y `JSON.parse` la vuelve a un objeto.

En el ejemplo, `pedido` se convierte a texto y se muestra su tipo, luego se vuelve a un objeto y se accede al primer ítem.

Evita usar `JSON.stringify` en objetos que contengan funciones o fechas si quieres conservar esos valores, porque se perderán.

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
Al serializar, `JSON` ignora `undefined`, funciones y `Map`, convierte `NaN` a `null` y transforma fechas en texto.

El ejemplo muestra cómo un objeto con esos valores se convierte a una cadena que solo contiene los datos que `JSON` entiende.

No confundir `null` con `undefined`; al parsear, un campo que no existe se vuelve `undefined`, mientras que `null` es un valor válido.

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
El segundo parámetro de `JSON.stringify` filtra qué propiedades se incluyen; puede ser un array de claves o una función que decide por valor.

El ejemplo filtra solo la propiedad `nombre` y luego usa una función que omite la clave `clave`.

Si quieres incluir todas las propiedades, pasa `null` como segundo argumento; de lo contrario, asegúrate de que la función de filtrado devuelva el valor correcto.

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
El operador spread (`{ ...objeto }`) solo copia el primer nivel; las referencias internas siguen compartidas. `structuredClone` hace una copia profunda, manteniendo fechas, Map y Set.

El ejemplo muestra que al modificar `original.tags`, la copia plana sigue apuntando al mismo array, mientras que la copia profunda no.

Para evitar efectos secundarios, usa `structuredClone` cuando necesites una copia completamente independiente.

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
`JSON.parse` lanza una excepción si el texto no es JSON válido, pero cualquier valor válido (incluido `null` o un número) será aceptado.

El ejemplo muestra cómo capturar errores y cómo manejar casos donde el JSON no contiene la propiedad esperada.

Nunca asumas que el JSON tendrá la estructura que necesitas; siempre valida y maneja los casos de error.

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
