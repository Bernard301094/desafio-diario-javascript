## Unir por una clave
Cada tabla guarda una sola clase de cosas. El pedido no repite el nombre del cliente: guarda su `id`. `JOIN` los vuelve a juntar.

`ON` dice cómo se relacionan. Un nombre corto para cada tabla, como `p` y `c`, evita repetir y aclara de dónde sale cada columna.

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
`JOIN` deja solo lo que coincide: un cliente sin pedidos desaparece. `LEFT JOIN` conserva todas las filas de la primera tabla y completa con `NULL` lo que falta.

Con eso puedes encontrar justamente a los que no tienen nada.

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
Se encadenan: cada `JOIN` agrega una tabla a lo que ya tienes. Lee el camino en voz alta: el detalle es de un pedido, y es de un producto.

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
Es la consulta más común en un reporte: unes para tener los nombres y agrupas para tener los totales.

Agrupa por el `id`, no solo por el nombre: puede haber dos personas que se llamen igual.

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
Si pones en `WHERE` una condición sobre la segunda tabla, las filas con `NULL` no la cumplen y desaparecen: acabas de convertirlo en un `JOIN` común.

La condición sobre la tabla que puede faltar va en el `ON`.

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
