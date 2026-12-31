## Funciones puras
Piensa en una función pura como una calculadora: si le das los mismos números, siempre obtienes el mismo resultado y no cambia nada en tu bolsillo. No depende de variables externas que puedan cambiar sin que lo sepas.

En el código, `impura` usa la variable global `descuento`. Al cambiar `descuento` a 50, el resultado de `impura(100)` cambia. En cambio, `pura` recibe `descuento` como parámetro, así que `pura(100, 10)` siempre dará 90, sin importar lo que pase afuera.

Evita depender de variables globales o estado externo dentro de tus funciones. Pasa todos los datos necesarios como argumentos para garantizar que la función sea predecible y fácil de probar.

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
Modificar datos directamente es como editar un documento compartido: si alguien más lo lee mientras lo cambias, puede ver una versión inconsistente. Crear una copia nueva asegura que el original siga intacto para quien lo necesite.

Aquí usamos la sintaxis de propagación `...` para clonar `pedido` en `otro`. Añadimos "miel" a `items` y cambiamos `cuotas` a 3 solo en la copia. El `console.log` confirma que `pedido` sigue teniendo 1 item y 1 cuota, mientras `otro` tiene los cambios.

Recuerda que la propagación es superficial. Si un objeto tiene propiedades anidadas profundas, debes copiar cada nivel o usar herramientas específicas para evitar que los cambios afecten al original sin querer.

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
Una función que devuelve otra es como preparar una plantilla: defines la regla una vez y luego la aplicas a diferentes casos. Esto se llama curryficación cuando se hace paso a paso con cada argumento.

La función `campo` recibe un nombre y devuelve una función que extrae ese valor de cualquier objeto. `mayorQue` hace lo mismo con un mínimo. Al encadenar `map` y `filter`, filtramos productos por precio usando estas funciones preconfiguradas, manteniendo el código modular.

No intentes curryficar todo. Úsalo cuando necesites reutilizar la lógica de filtrado o mapeo con diferentes parámetros. Si la función solo se usa una vez, puede ser más claro simplemente escribirla directamente.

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
Componer funciones es como una cadena de montaje: cada estación recibe una pieza, le hace un trabajo específico y la pasa a la siguiente. El resultado final es la suma de todos los pasos pequeños y claros.

La función `tubo` usa `reduce` para aplicar una lista de funciones en secuencia. `aDireccion` encadena `limpiar`, `sinAcentos` y `conGuiones`. Al pasar " Café con Miel ", se limpia, se quitan acentos y espacios se convierten en guiones, generando un slug limpio.

Si la cadena se vuelve muy larga o difícil de leer, considera separar los pasos o usar una función intermedia. La legibilidad es más importante que la concisión extrema en la mayoría de los casos.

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
Suscribirse es como registrarse para recibir notificaciones: dices qué quieres saber y te avisan cuando pasa. La función que devuelve es tu botón de "cancelar suscripción" para dejar de recibir avisos cuando ya no los necesites.

Guardamos funciones en un `Set` llamado `oyentes`. `escuchar` añade la función y devuelve otra que la elimina. `avisar` llama a todas las funciones guardadas. Al llamar `salir()`, la función se elimina del `Set` y deja de recibir el mensaje "dos".

Siempre guarda la función de desuscripción que devuelve `escuchar`. Si la pierdes, no podrás eliminar la suscripción y causarás fugas de memoria o comportamientos inesperados en tu aplicación.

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
A veces, forzar un patrón funcional hace que el código sea más difícil de leer que una solución simple. Si un `for` tradicional explica mejor la intención, úsalo. La claridad gana a la pureza técnica cuando la legibilidad se ve afectada.

El `reduce` en `confuso` intenta agrupar ventas por persona usando propagación, lo cual es denso. El `for` en `claro` hace lo mismo de forma lineal y fácil de seguir. Ambos dan el mismo resultado, pero el `for` es más intuitivo para esta tarea.

No uses `reduce` si existe un método más específico como `map`, `filter` o `group by`. Si la lógica de acumulación es compleja, un bucle `for` con variables claras suele ser la mejor opción para el equipo que mantendrá el código.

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
