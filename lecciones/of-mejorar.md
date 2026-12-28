## Mejorar sin cambiar lo que hace
Refactorizar es ordenar el código sin que cambie su resultado. No se arregla nada ni se agrega nada: eso va aparte.

Necesitas tests antes de empezar. Un cambio pequeño, los tests, otro cambio. Si algo se rompe, sabes cuál fue.

```js
const antes = (a, b) => {
  let r;
  if (a > b) { r = a; } else { r = b; }
  return r;
};
const despues = (a, b) => (a > b ? a : b);

const casos = [[1, 2], [2, 1], [3, 3]];
console.log(casos.every(
  ([a, b]) => antes(a, b) === despues(a, b)
));
```
> true

? Mientras ordenas una función encuentras un error. ¿Qué haces?
+ Lo anoto y lo arreglo en otro commit
- Lo arreglo ahí mismo | Se mezclan dos cosas, y si algo falla no se sabe cuál fue.
- Lo ignoro | Ya lo encontraste: que quede escrito en algún lado.
= Un commit que «solo ordena» se revisa rápido. Uno que hace de todo, no.

## Salir antes
Cuando cada condición agrega un nivel, lo importante queda enterrado. Dale la vuelta: descarta primero los casos raros y sal con `return`. Lo normal queda al final, sin sangría.

```js
function enviar(pedido) {
  if (!pedido) return "sin pedido";
  if (!pedido.pagado) return "falta pagar";
  if (!pedido.direccion) return "falta la dirección";
  return "enviado a " + pedido.direccion;
}

console.log(enviar({ pagado: true, direccion: "Lima" }));
console.log(enviar({ pagado: false }));
```
> enviado a Lima
> falta pagar

? ¿Qué se gana con esta forma?
+ Cada regla se lee sola, y al final sabes que todo está bien
- El programa corre más rápido | La diferencia no se nota. Se gana al leer.
- Se usa menos memoria | Es la misma cantidad de comparaciones.
= Con los `if` uno dentro de otro, tienes que recordar todas las condiciones a la vez.

## Datos en lugar de ifs
Una cadena de `if` que solo elige un valor es una tabla disfrazada. Escríbela como un objeto: agregar un caso es agregar una línea, y la lógica no se toca.

```js
const ENVIO = { lima: 5, quito: 8, cusco: 10 };

const costo = ciudad => ENVIO[ciudad] ?? 15;

console.log(costo("quito"));
console.log(costo("bogotá"));
```
> 8
> 15

? ¿Cuándo es mejor dejar los `if`?
+ Cuando cada caso hace algo distinto, no solo elige un valor
- Cuando hay más de cinco casos | Con muchos casos la tabla se lee mejor.
- Nunca | Si cada rama tiene su propia lógica, la tabla complicaría todo.
= Si las ramas se ven iguales y cambia un número o un texto, es una tabla.

## Lo repetido y lo parecido
Si copias un bloque, el día que haya que cambiarlo vas a olvidar una de las copias. Ponlo en una función con un buen nombre.

Pero no te apures. Dos cosas que hoy se parecen pueden cambiar por razones distintas. Una regla práctica: a la tercera vez.

```js
const pesos = n => "$" + n.toFixed(2);

const recibo = (precio, envio) => [
  "Precio: " + pesos(precio),
  "Envío: " + pesos(envio),
  "Total: " + pesos(precio + envio)
].join("\n");

console.log(recibo(10, 2.5));
```
> Precio: $10.00
> Envío: $2.50
> Total: $12.50

?? Ahora piden mostrar los importes con dos decimales y una coma. ¿Cuántas líneas cambias?
+ Una
- Tres | Eso sería si el formato estuviera escrito en cada renglón.
- Ninguna | Hay que cambiar `pesos`, y con eso cambian los tres.
= Una decisión, un lugar.

## Error típico: hacerlo ingenioso
Lo más corto no es lo más claro. Una línea que hace cuatro cosas ahorra espacio y cuesta tiempo a todos los que vengan, incluido tú en tres meses.

```js
const dias = ["lun", "mar", "mié"];

// Ingenioso
const a = dias.reduce((o, d, i) => (o[d] = i + 1, o), {});

// Claro
const b = {};
for (const [i, dia] of dias.entries()) b[dia] = i + 1;

console.log(a.mar, b.mar);
```
> 2 2

? Tu compañera no entiende una línea tuya. ¿Qué haces?
+ La reescribo para que se entienda sola
- Se la explico | Le sirve a ella, hoy. La próxima persona va a preguntar lo mismo.
- Le agrego un comentario largo | Ayuda, pero primero intenta que no haga falta.
= Si hubo que explicarla, el código no alcanzó.
