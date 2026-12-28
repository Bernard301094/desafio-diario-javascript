## De muchas filas a un número
Las funciones de resumen juntan muchas filas en un valor: `COUNT` cuenta, `SUM` suma, `AVG` promedia, y `MIN` y `MAX` dan los extremos.

`COUNT(*)` cuenta filas. `COUNT(columna)`, solo las que tienen algo en esa columna.

```sql tienda
SELECT
  COUNT(*) AS productos,
  SUM(stock) AS unidades,
  ROUND(AVG(precio), 2) AS promedio,
  MAX(precio) AS mayor
FROM productos;
```
> productos | unidades | promedio | mayor
> 8 | 275 | 9.88 | 20

? ¿Qué devuelve esta consulta? Dos clientes no tienen correo.
```sql tienda
SELECT COUNT(*), COUNT(correo)
FROM clientes;
```
+ `6 | 4`
- `6 | 6` | `COUNT(correo)` se salta los que son `NULL`.
- `4 | 4` | El asterisco cuenta la fila entera, tenga lo que tenga.
= La diferencia entre los dos dice cuántos correos faltan.

## Un resumen por grupo
`GROUP BY` arma un grupo por cada valor distinto, y las funciones trabajan dentro de cada uno. Sale una fila por grupo.

```sql tienda
SELECT
  categoria,
  COUNT(*) AS cuantos,
  SUM(precio * stock) AS valor
FROM productos
GROUP BY categoria
ORDER BY valor DESC;
```
> categoria | cuantos | valor
> despensa | 4 | 1010
> panadería | 2 | 485
> bebidas | 2 | 480

? Quieres el total de cajas por producto. ¿Qué va en el hueco?
```sql deposito
SELECT producto, SUM(cajas) AS cajas
FROM pallets
____
ORDER BY producto;
```
> producto | cajas
> Cera | 72
> Desengrasante | 30
> Detergente | 64
> Shampoo | 84
+ `GROUP BY producto`
- `GROUP BY cajas` | Armaría un grupo por cada cantidad distinta.
- `WHERE producto` | `WHERE` filtra filas; no arma grupos.
= Se agrupa por lo que quieres ver en cada fila.

## Filtrar antes o después
`WHERE` descarta filas antes de agrupar. `HAVING` descarta grupos, cuando ya se hicieron las cuentas.

Por eso `SUM` o `COUNT` pueden ir en `HAVING`, pero no en `WHERE`.

```sql tienda
SELECT cliente_id, COUNT(*) AS pedidos
FROM pedidos
WHERE estado <> 'cancelado'
GROUP BY cliente_id
HAVING COUNT(*) > 1;
```
> cliente_id | pedidos
> 1 | 3

? Quieres las categorías con precio promedio mayor que 10. ¿Dónde va esa condición?
+ En `HAVING AVG(precio) > 10`
- En `WHERE AVG(precio) > 10` | Da un error: cuando actúa `WHERE`, el promedio todavía no existe.
- En `WHERE precio > 10` | Eso quita productos baratos antes de promediar, y cambia el promedio.
= Una condición sobre el resultado del grupo va en `HAVING`.

## Agrupar por mes
Puedes agrupar por un cálculo. De una fecha en texto, los primeros siete caracteres son el año y el mes.

`COUNT(DISTINCT columna)` cuenta valores distintos. En SQL Server, el mes sale con `YEAR(fecha)` y `MONTH(fecha)`.

```sql tienda
SELECT
  SUBSTR(fecha, 1, 7) AS mes,
  COUNT(*) AS pedidos,
  COUNT(DISTINCT cliente_id) AS clientes
FROM pedidos
GROUP BY SUBSTR(fecha, 1, 7)
ORDER BY mes;
```
> mes | pedidos | clientes
> 2027-01 | 3 | 2
> 2027-02 | 4 | 4

?? ¿Por qué en enero hay 3 pedidos y 2 clientes?
+ Una misma persona hizo dos
- Un pedido no tiene cliente | Esa columna es obligatoria en la tabla.
- `DISTINCT` descarta los cancelados | Solo descarta repetidos; del estado no sabe nada.
= Ana, la cliente 1, pidió el 5 y el 20 de enero.

## Error típico: una columna de más
Si agrupas por categoría y pides también `nombre`, ¿cuál de los nombres del grupo? SQL Server responde con un error. SQLite te da uno cualquiera, que es peor: parece que funciona.

Regla: en `SELECT` va lo que está en `GROUP BY`, o algo dentro de una función de resumen.

```sql tienda
SELECT
  categoria,
  MIN(precio) AS desde,
  MAX(precio) AS hasta
FROM productos
GROUP BY categoria
ORDER BY categoria;
```
> categoria | desde | hasta
> bebidas | 8 | 12
> despensa | 4 | 20
> panadería | 5 | 6

? ¿Cuál es correcta en cualquier base de datos?
+ `SELECT ciudad, COUNT(*) FROM clientes GROUP BY ciudad`
- `SELECT ciudad, nombre FROM clientes GROUP BY ciudad` | En Lima hay dos nombres: no se sabe cuál mostrar.
- `SELECT nombre, COUNT(*) FROM clientes GROUP BY ciudad` | `nombre` no está en `GROUP BY` ni dentro de una función.
= `ciudad` define el grupo y `COUNT(*)` lo resume.
