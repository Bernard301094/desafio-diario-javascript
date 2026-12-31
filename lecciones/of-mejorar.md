## Mejorar sin cambiar lo que hace
Refactorizar es como limpiar tu habitación: mueves las cosas a mejores lugares, pero no compras nada nuevo ni tiras nada. El objetivo es que el código funcione exactamente igual, pero sea mucho más fácil de leer y mantener para ti y otros.

En el ejemplo, la función `antes` usa una variable `r` y un bloque `if` largo. La versión `despues` usa el operador ternario para lograr lo mismo en una línea. El código final verifica con `console.log` que ambas funciones devuelven el mismo resultado para los pares de números definidos en `casos`.

Siempre escribe tus pruebas antes de tocar el código. Si eliminas una línea y una prueba falla, sabrás exactamente qué parte de la lógica rompiste. Nunca refactorices sin una red de seguridad que confirme que el comportamiento no cambió.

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
Imagina que estás en una fila y solo puedes avanzar si cumples ciertos requisitos. En vez de anidar condiciones dentro de otras, revisa cada requisito por separado. Si falla uno, sales del proceso de inmediato. Esto se llama 'guard clauses' y mantiene el código plano.

La función `enviar` revisa si el `pedido` existe, si está `pagado` y si tiene `direccion`. Si cualquiera de estos es falso, la función devuelve un mensaje de error y termina. Solo si todo es cierto, llega al `return` final que confirma el envío a la dirección indicada.

Evita anidar `if` dentro de `if` dentro de `if`. Cada nivel de sangría hace que sea más difícil seguir el flujo mental. Al poner las salidas tempranas al inicio, el caso principal queda al final, sin indentación extra, lo que facilita leer la lógica principal.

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
Cuando tienes una lista de `if` que solo asigna un valor según una condición, estás usando lógica donde deberías usar datos. Un objeto actúa como una tabla de búsqueda directa: le das la clave y te da el valor, sin necesidad de comparar una por una.

El objeto `ENVIO` guarda el costo para cada ciudad. La función `costo` busca la ciudad en el objeto. Si la encuentra, devuelve ese número. Si no existe, usa el operador `??` para devolver el valor por defecto de 15, como se ve en la prueba con `bogotá`.

Si necesitas agregar una nueva ciudad, solo añades una línea al objeto `ENVIO`. No tienes que tocar la lógica de la función ni añadir otro `if`. Esto reduce errores y hace que el código sea mucho más fácil de actualizar a medida que crece el negocio.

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
Si te pillas copiando y pegando un bloque de código, es una señal de alerta. Si mañana necesitas cambiar ese formato, tendrás que buscar todas las copias y actualizarlas manualmente. Es mejor crear una función que haga esa tarea una sola vez.

La función `pesos` formatea un número con dos decimales y el símbolo de dólar. La función `recibo` usa `pesos` tres veces para construir las líneas de precio, envío y total. Al final, `.join` une esas líneas con saltos de línea para mostrar el recibo completo.

Una regla práctica es la 'regla de tres': no crees una función hasta que veas la misma lógica tres veces. A veces, dos casos que parecen iguales hoy pueden divergir mañana. Esperar a la tercera repetición te ayuda a identificar el patrón real sin sobre-optimizar prematuramente.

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
El código ingenioso suele ser corto pero difícil de entender. Ahorra espacio en la pantalla, pero gasta tiempo mental de todos los que lo lean, incluido tú mismo en el futuro. La claridad siempre debe ser la prioridad número uno en el desarrollo de software.

El código 'ingenioso' usa `reduce` con una función anónima que asigna índices a las claves del objeto `a`. El código 'claro' usa un bucle `for...of` con `entries` para hacer lo mismo paso a paso. Ambos generan el mismo objeto, pero el segundo es mucho más fácil de leer y depurar.

No intentes impresionar con trucos de una línea. Si tienes que leer el código dos veces para entender qué hace, es demasiado complejo. Escribe código que se lea como prosa: simple, directo y sin sorpresas. La mantenibilidad a largo plazo vale más que la brevedad inicial.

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
