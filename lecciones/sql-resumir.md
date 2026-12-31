## De muchas filas a un número
Imagina que tienes una caja llena de piezas de LEGO; contar cuántas hay, sumar su peso o hallar la pieza más alta son operaciones que convierten la multitud en un solo número. En SQL, `COUNT(*)` cuenta todas las filas, `COUNT(columna)` solo las que no son nulas, `SUM` suma, `AVG` promedia y `MAX`/`MIN` devuelven los extremos.

El ejemplo `SELECT COUNT(*) AS productos, SUM(stock) AS unidades, ROUND(AVG(precio),2) AS promedio, MAX(precio) AS mayor FROM productos;` muestra cómo obtener esos cuatro valores en una sola fila. Consejo: usa `COUNT(*)` para contar filas totales y `COUNT(columna)` cuando quieras excluir los nulos; olvidar los nulos es un error frecuente.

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
Agrupar es como separar libros por género en distintas estanterías; cada estantería representa un grupo y dentro puedes contar cuántos libros hay o sumar su valor. En SQL, `GROUP BY` crea esos grupos a partir de los valores distintos de una columna, y las funciones de resumen trabajan dentro de cada uno.

El código `SELECT categoria, COUNT(*) AS cuantos, SUM(precio * stock) AS valor FROM productos GROUP BY categoria ORDER BY valor DESC;` genera una fila por categoría con el conteo y el valor total. Recuerda que toda columna en `SELECT` que no esté dentro de una función de agregación debe aparecer en `GROUP BY`.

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
Pensar en filtrar es como limpiar una lista antes de hacer cuentas: `WHERE` descarta filas individuales antes de agrupar, mientras que `HAVING` elimina grupos completos después de que se hayan hecho los cálculos. Por eso puedes usar `SUM` o `COUNT` en `HAVING`, pero no en `WHERE`.

En el ejemplo `SELECT cliente_id, COUNT(*) AS pedidos FROM pedidos WHERE estado <> 'cancelado' GROUP BY cliente_id HAVING COUNT(*) > 1;` se excluyen los pedidos cancelados primero y luego se muestran solo los clientes con más de un pedido. Evita poner funciones de agregación en `WHERE`, ya que SQL no permite evaluarlas antes de agrupar.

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
Agrupar por un cálculo es como organizar facturas por mes aunque la fecha esté guardada como texto; solo necesitas extraer la parte relevante. `COUNT(DISTINCT columna)` cuenta valores únicos, útil para saber cuántos clientes distintos compraron en un periodo.

El código `SELECT SUBSTR(fecha, 1, 7) AS mes, COUNT(*) AS pedidos, COUNT(DISTINCT cliente_id) AS clientes FROM pedidos GROUP BY SUBSTR(fecha, 1, 7) ORDER BY mes;` usa `SUBSTR` para tomar los primeros siete caracteres de la fecha y agrupar por mes. En SQL Server usarías `YEAR` y `MONTH` en lugar de `SUBSTR`, pero la lógica de agrupar por un valor derivado es la misma.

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
Un error común es pedir una columna que no está en `GROUP BY` ni dentro de una función de resumen; SQL no sabe qué valor mostrar si hay varios en el grupo. SQL Server lanza un error, pero SQLite puede devolver uno al azar, lo cual es peor porque parece funcionar.

El ejemplo correcto `SELECT categoria, MIN(precio) AS desde, MAX(precio) AS hasta FROM productos GROUP BY categoria ORDER BY categoria;` solo incluye `categoria` y funciones de agregación. Regla práctica: en `SELECT` solo van columnas del `GROUP BY` o valores dentro de funciones de resumen; si necesitas otra columna, agrúpala o resúmela.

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
