## Funciones puras
Una función pura da siempre lo mismo con los mismos datos y no cambia nada de afuera. Es la más fácil de probar, de reutilizar y de entender: todo lo que hace está a la vista.

```js
let descuento = 10;
const impura = precio => precio - descuento;
const pura = (precio, descuento) => precio - descuento;

console.log(impura(100), pura(100, 10));
descuento = 50;
console.log(impura(100), pura(100, 10));
```
> 90 90
> 50 90

? ¿Cuál es pura?
+ `texto => texto.trim().length`
- `() => Date.now()` | Da algo distinto cada vez.
- `x => { lista.push(x); return x; }` | Cambia una lista de afuera.
= Un programa sin efectos no serviría de nada. La idea es juntarlos en pocos lugares y dejar puro todo lo demás.

## No modificar: crear
Si nadie cambia un dato, nadie se sorprende. En lugar de modificar un array o un objeto, creas otro con el cambio.

Es lo que pide React, y lo que hace predecible a cualquier programa.

```js
const pedido = { id: 1, items: ["pan"], pago: { cuotas: 1 } };

const otro = {
  ...pedido,
  items: [...pedido.items, "miel"],
  pago: { ...pedido.pago, cuotas: 3 }
};

console.log(pedido.items.length, pedido.pago.cuotas);
console.log(otro.items.length, otro.pago.cuotas);

const orden = [3, 1, 2];
console.log(orden.toSorted(), orden.with(0, 9), orden);
```
> 1 1
> 2 3
> [1, 2, 3] [9, 1, 2] [3, 1, 2]

? ¿Qué pasa si escribes `const otro = { ...pedido }; otro.pago.cuotas = 3;`?
+ Cambia también `pedido`: `pago` es el mismo objeto en los dos
- Solo cambia `otro` | La copia es de un nivel: lo de adentro se comparte.
- Da un error | No avisa de nada, y por eso cuesta encontrarlo.
= Cada nivel que cambias necesita su propia copia. `structuredClone` copia todo.

## Funciones que hacen funciones
Una función puede devolver otra que recuerda lo que recibió. Así preparas una vez y usas muchas.

Cuando se hace con cada parámetro por separado, se llama currificar.

```js
const mayorQue = minimo => n => n > minimo;
const campo = nombre => objeto => objeto[nombre];

const productos = [
  { nombre: "Pan", precio: 5 },
  { nombre: "Miel", precio: 15 },
  { nombre: "Café", precio: 12 }
];

console.log(productos.map(campo("precio")).filter(mayorQue(10)));
console.log(productos.map(campo("nombre")).join(", "));
```
> [15, 12]
> Pan, Miel, Café

? ¿Qué imprime?
```js
const sumar = a => b => a + b;
const mas5 = sumar(5);
console.log(mas5(2));
```
+ `7`
- `52` | Son números: se suman, no se pegan.
- `NaN` | `a` no se pierde: la función de adentro recuerda el 5.
= Funciona gracias a las clausuras: la función de adentro conserva las variables de donde nació.

## Encadenar pasos
Componer es unir funciones pequeñas: la salida de una es la entrada de la siguiente. Con `reduce` cabe en una línea.

Se lee de arriba abajo, y cada paso se puede probar solo.

```js
const tubo = (...pasos) => dato =>
  pasos.reduce((valor, paso) => paso(valor), dato);

const limpiar = s => s.trim().toLowerCase();
const sinAcentos = s =>
  s.normalize("NFD").replace(/\p{M}/gu, "");
const conGuiones = s => s.replace(/\s+/g, "-");

const aDireccion = tubo(limpiar, sinAcentos, conGuiones);
console.log(aDireccion("  Café con Miel "));
console.log(tubo()(5));
```
> cafe-con-miel
> 5

? ¿Qué tienen que cumplir dos pasos para poder encadenarse?
+ Que lo que devuelve uno sea lo que espera el otro
- Que devuelvan un texto | Puede ser cualquier cosa, si coinciden.
- Que tengan el mismo nombre de parámetro | Los nombres no importan.
= Con TypeScript, eso lo revisa el compilador.

## Suscribirse y dejar de hacerlo
Un patrón muy usado: guardas funciones en un `Set` y, cuando algo cambia, las llamas a todas. Suscribirse devuelve otra función, que hace `delete` y te saca de la lista.

Quien se suscribe no necesita saber cómo se guarda.

```js
const oyentes = new Set();

function escuchar(f) {
  oyentes.add(f);
  return () => oyentes.delete(f);
}
const avisar = x => oyentes.forEach(f => f(x));

const salir = escuchar(x => console.log(x));
avisar("uno");
salir();
avisar("dos");
```
> uno

? ¿Por qué `escuchar` devuelve una función?
+ Para poder darse de baja sin tocar el `Set`
- Para volver a avisar | Eso lo hace `avisar`.
- Porque un `Set` no se puede devolver | Se puede, pero dejaría que cualquiera lo cambie.
= Es una closure: recuerda qué función tiene que quitar.

## Error típico: reduce para todo
`reduce` puede hacer cualquier cosa, y por eso puede volverse ilegible. Si existe un método con nombre propio, o si un `for` se entiende mejor, úsalo.

Lo mismo con copiar dentro de un `reduce`: en cada vuelta se copia todo de nuevo.

```js
const ventas = [
  { quien: "Ana", monto: 5 },
  { quien: "Luis", monto: 2 },
  { quien: "Ana", monto: 4 }
];

const confuso = ventas.reduce(
  (t, v) => ({ ...t, [v.quien]: (t[v.quien] || 0) + v.monto }), {});

const claro = {};
for (const { quien, monto } of ventas) {
  claro[quien] = (claro[quien] ?? 0) + monto;
}
console.log(confuso, claro);
console.log(Object.keys(Object.groupBy(ventas, v => v.quien)));
```
> { Ana: 9, Luis: 2 } { Ana: 9, Luis: 2 }
> ["Ana", "Luis"]

? `claro` se modifica en el bucle. ¿Rompe las reglas?
+ No: nace y cambia adentro, y nadie de afuera lo ve a medias
- Sí, nunca se modifica nada | La regla es no cambiar lo que otros están usando.
- Sí, por usar `for` | Un `for` no tiene nada de malo.
= Desde afuera, una función que hace eso es pura. Y eso es lo que cuenta.
