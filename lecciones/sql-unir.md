## Unir por una clave
Imagina que tienes una lista de pedidos y otra de clientes. En lugar de repetir el nombre del cliente en cada pedido, guardas solo su identificador. El JOIN actúa como un pegamento que une ambas listas basándose en ese identificador común.

En el código, `pedidos` se apoda como `p` y `clientes` como `c`. La cláusula `JOIN clientes c ON c.id = p.cliente_id` busca en la tabla de clientes la fila donde el `id` coincide con el `cliente_id` del pedido. Así, obtienes el nombre del cliente junto al estado del pedido.

Evita olvidar los apodos de las tablas. Si no usas `p` y `c`, tendrás que escribir el nombre completo de la tabla cada vez que refieras a una columna, lo que hace la consulta más larga y difícil de leer.

```sql tienda
SELECT p.id, c.nombre, p.estado
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
WHERE p.fecha < '2027-02-01';
```
> id | nombre | estado
> 1 | Ana Torres | entregado
> 2 | Luis Vega | entregado
> 3 | Ana Torres | entregado

? ¿Por qué el nombre no se guarda dentro de cada pedido?
+ Si cambia, se corrige en un solo lugar
- Porque los pedidos solo aceptan números | Una tabla puede tener textos, y `estado` lo es.
- Para que las consultas sean más rápidas | Unir cuesta algo. Se hace para no guardar lo mismo dos veces.
= Un dato repetido tarde o temprano queda distinto en dos lugares.

## Conservar a los que no tienen
A veces quieres ver a todos los clientes, incluso a aquellos que nunca han comprado. Un JOIN normal ocultaría a esos clientes porque no tienen coincidencia en la tabla de pedidos. El LEFT JOIN conserva todas las filas de la tabla izquierda y rellena con NULL las columnas de la derecha si no hay coincidencia.

Aquí usamos `LEFT JOIN pedidos p ON p.cliente_id = c.id`. Luego, el `WHERE p.id IS NULL` filtra solo las filas donde no se encontró ningún pedido. Esto te permite listar específicamente a los clientes que no tienen compras registradas.

No confundas LEFT JOIN con JOIN. Si solo usas JOIN, perderás a los clientes sin pedidos. Asegúrate de que la tabla que quieres conservar por completo esté a la izquierda de la palabra LEFT.

```sql tienda
SELECT c.nombre
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.id IS NULL;
```
> nombre
> Raúl Mena

? Quieres todos los pallets, con su pasillo si tienen ubicación. ¿Qué va en el hueco?
```sql deposito
SELECT COUNT(*) AS pallets
FROM pallets p
____ ubicaciones u ON u.codigo = p.ubicacion;
```
> pallets
> 7
+ `LEFT JOIN`
- `JOIN` | El P104 no tiene ubicación y se perdería: quedarían 6.
- `CROSS JOIN` | En SQLite, con ese `ON`, se porta como `JOIN`. En otras bases ni siquiera lo acepta.
= `LEFT` se refiere a la tabla que escribiste primero: esa queda entera.

## Más de dos tablas
Puedes unir más de dos tablas encadenando varias cláusulas JOIN. Piensa en ello como seguir un camino: desde el detalle del pedido, vas al pedido, luego al cliente y finalmente al producto. Cada JOIN agrega una nueva capa de información a la consulta.

El código empieza con `detalles d` y lo une a `pedidos p`, luego a `clientes c` y por último a `productos pr`. Cada `ON` especifica cómo se relacionan las claves foráneas. Así, obtienes el nombre del cliente, el producto y la cantidad en una sola fila de resultado.

Verifica el orden de las relaciones. Si intentas unir una tabla antes de la que le da el contexto, la consulta fallará o dará resultados incorrectos. Sigue siempre la lógica de las claves foráneas.

```sql tienda
SELECT c.nombre, pr.nombre AS producto, d.cantidad
FROM detalles d
JOIN pedidos p ON p.id = d.pedido_id
JOIN clientes c ON c.id = p.cliente_id
JOIN productos pr ON pr.id = d.producto_id
WHERE p.id = 3;
```
> nombre | producto | cantidad
> Ana Torres | Miel | 1
> Ana Torres | Galletas | 4

?? ¿Para qué hace falta `pedidos`, si no muestras nada de esa tabla?
+ Es el único camino entre el detalle y el cliente
- Para ordenar el resultado | No hay ningún `ORDER BY`.
- No hace falta | El detalle no guarda el cliente: sin el pedido no se puede llegar.
= Dibuja las tablas y sus flechas: los `JOIN` siguen esas flechas.

## Unir y resumir
Los reportes suelen necesitar totales por categoría o cliente. Primero unes las tablas para tener los nombres legibles y luego agrupas los datos para calcular sumas o promedios. Esto transforma filas detalladas en resúmenes útiles para la toma de decisiones.

En el ejemplo, unimos clientes, pedidos y detalles. La cláusula `GROUP BY c.id, c.nombre` agrupa los datos por cada cliente único. Luego, `SUM(d.cantidad * d.precio)` calcula el total gastado por cada uno, y `ORDER BY total DESC` muestra primero a los que más compraron.

Agrupa siempre por la clave primaria (`id`), no solo por el nombre. Si dos personas se llaman igual, agrupar solo por nombre mezclaría sus datos. Incluir el `id` garantiza que cada persona sea tratada como un grupo separado.

```sql tienda
SELECT c.nombre, SUM(d.cantidad * d.precio) AS total
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
JOIN detalles d ON d.pedido_id = p.id
WHERE p.estado = 'entregado'
GROUP BY c.id, c.nombre
ORDER BY total DESC;
```
> nombre | total
> Ana Torres | 67
> Pedro Sosa | 48
> Luis Vega | 12

? Con esas mismas tablas, alguien usa `COUNT(*)` para saber cuántos pedidos hizo cada cliente. ¿Qué sale mal?
+ Cuenta detalles: un pedido con 3 productos suma 3
- Nada | Al unir con `detalles`, cada pedido se repite una vez por producto.
- Cuenta clientes | Cada grupo es un cliente; adentro están sus filas ya unidas.
= Después de unir, una fila ya no es un pedido. Usa `COUNT(DISTINCT p.id)`.

## Error típico: el LEFT JOIN que deja de serlo
Un error común es poner condiciones de filtrado en la segunda tabla dentro del WHERE cuando usas LEFT JOIN. Esto elimina las filas con NULL, convirtiendo tu LEFT JOIN en un JOIN normal y perdiendo los registros que querías conservar.

Para mantener el comportamiento de LEFT JOIN, la condición `p.estado = 'pendiente'` debe ir en la cláusula `ON`, no en el `WHERE`. Así, solo se unen los pedidos pendientes, pero los clientes sin pedidos pendientes siguen apareciendo con un conteo de cero o NULL.

Recuerda: si la condición aplica a la tabla que puede faltar (la derecha en un LEFT JOIN), ponla en el ON. Si la pones en el WHERE, estás filtrando después de la unión y eliminando las filas nulas.

```sql tienda
SELECT c.nombre, COUNT(p.id) AS pendientes
FROM clientes c
LEFT JOIN pedidos p
  ON p.cliente_id = c.id AND p.estado = 'pendiente'
GROUP BY c.id, c.nombre
ORDER BY c.id;
```
> nombre | pendientes
> Ana Torres | 1
> Luis Vega | 0
> Marta Ríos | 0
> Pedro Sosa | 0
> Julia Paz | 1
> Raúl Mena | 0

?? ¿Por qué `COUNT(p.id)` y no `COUNT(*)`?
+ Luis tiene una fila con `p.id` en `NULL`, y no debe contar
- Son lo mismo | `COUNT(*)` daría 1 a quien no tiene ningún pendiente.
- Porque `COUNT(*)` no se puede usar con `JOIN` | Se puede, pero cuenta filas, también las completadas con `NULL`.
= `LEFT JOIN` siempre deja una fila por cliente. Contar el `id` del pedido distingue «una fila vacía» de «un pedido».
