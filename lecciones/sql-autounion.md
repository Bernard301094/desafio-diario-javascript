## Una tabla unida a sí misma
Imagina que tienes una lista de empleados donde cada uno apunta a otro como su jefe. Para ver quién es el jefe de quién, necesitas mirar la tabla dos veces a la vez, como si tuvieras dos copias del mismo documento frente a ti.

En el código, usamos los alias `e` para el empleado actual y `j` para su jefe. La cláusula `LEFT JOIN` busca en la copia `j` el registro donde `j.id` sea igual a `e.jefe_id`, mostrando el nombre del jefe al lado del empleado.

Evita usar el mismo nombre para ambas copias de la tabla. Si no pones alias distintos, la base de datos no sabrá a cuál de las dos copias te refieres y la consulta fallará.

```sql tienda
CREATE TABLE empleados (
  id INTEGER PRIMARY KEY, nombre TEXT,
  jefe_id INTEGER REFERENCES empleados(id)
);
INSERT INTO empleados VALUES
  (1, 'Rosa', NULL), (2, 'Iván', 1),
  (3, 'Sara', 1), (4, 'Hugo', 3);

SELECT e.nombre, j.nombre AS jefe
FROM empleados e
LEFT JOIN empleados j ON j.id = e.jefe_id
ORDER BY e.id;
```
> nombre | jefe
> Rosa | NULL
> Iván | Rosa
> Sara | Rosa
> Hugo | Sara

? ¿Qué cambia si usas `JOIN` en lugar de `LEFT JOIN`?
+ Rosa desaparece, porque no tiene jefe
- Nada | Rosa tiene `NULL`, y no coincide con nadie.
- Da un error por repetir la tabla | Se puede repetir, si los alias son distintos.
= Los alias son obligatorios aquí: sin ellos, `nombre` no se sabe de cuál es.

## Comparar filas entre sí
A veces necesitas encontrar pares de elementos que comparten algo, como clientes de la misma ciudad. Al unir la tabla consigo misma, creas todas las combinaciones posibles, pero eso genera duplicados y pares consigo mismos.

La condición `a.id < b.id` en la cláusula `ON` es la clave. Garantiza que solo se muestre cada pareja una vez y que un cliente nunca se empareje consigo mismo, ya que un número nunca es menor que él mismo.

No olvides la condición de orden en el `JOIN`. Si solo pones `ON a.ciudad = b.ciudad`, obtendrás cada pareja dos veces (A con B y B con A), lo que duplica innecesariamente tus resultados.

```sql tienda
SELECT a.nombre AS uno, b.nombre AS otro, a.ciudad
FROM clientes a
JOIN clientes b
  ON b.ciudad = a.ciudad AND a.id < b.id
ORDER BY a.id;
```
> uno | otro | ciudad
> Ana Torres | Marta Ríos | Lima
> Luis Vega | Julia Paz | Quito

? ¿Qué saldría con `a.id <> b.id`?
+ Cada pareja dos veces: Ana con Marta y Marta con Ana
- Lo mismo | El signo `<` elige un solo orden; `<>` deja los dos.
- Cada cliente consigo mismo | Eso es justo lo que `<>` sí evita.
= Sin ninguna condición sobre el id, saldrían las parejas repetidas y también cada uno consigo mismo.

## Unir resultados, uno debajo del otro
Mientras que `JOIN` coloca columnas lado a lado, `UNION` apila filas una debajo de otra. Es ideal cuando quieres combinar resultados de dos consultas distintas que tienen la misma estructura de columnas.

El ejemplo junta clientes de Cusco y productos sin stock. Usamos `UNION ALL` para mantener todas las filas, incluso si hubiera nombres repetidos. El `ORDER BY` final ordena todo el resultado combinado por nombre.

Recuerda que `UNION` elimina duplicados automáticamente, lo que puede ser lento en tablas grandes. Si no te importan las repeticiones, usa siempre `UNION ALL` para mejorar el rendimiento.

```sql tienda
SELECT nombre, 'cliente' AS tipo FROM clientes
WHERE ciudad = 'Cusco'
UNION ALL
SELECT nombre, 'producto' FROM productos
WHERE stock = 0
ORDER BY nombre;
```
> nombre | tipo
> Raúl Mena | cliente
> Té verde | producto

? Sumas ventas de dos sucursales con `UNION`. ¿Qué puede salir mal?
+ Si dos ventas son iguales, una desaparece
- Nada: `UNION` suma todo | Quita las filas repetidas, y dos ventas iguales pueden ser reales.
- Las columnas se mezclan | Se unen por posición, y eso pasa con las dos formas.
= Usa `UNION ALL` salvo que quieras quitar repetidas. Además es más rápido.

## Los que están en las dos, o en una sola
Para responder preguntas como 'quién compró en ambos meses' o 'quién nunca compró', puedes usar operaciones de conjunto. `INTERSECT` deja solo lo que está en ambas listas, y `EXCEPT` resta la segunda lista de la primera.

En el código, la primera parte usa `INTERSECT` para encontrar clientes que aparecen en pedidos de enero y febrero. La segunda usa `EXCEPT` para listar clientes que no tienen ningún pedido, combinando ambos resultados con `UNION ALL`.

Verifica que ambas consultas dentro de `INTERSECT` o `EXCEPT` tengan exactamente el mismo número de columnas y tipos de datos compatibles, o la base de datos rechazará la consulta.

```sql tienda
SELECT 'compró en enero y febrero' AS que, cliente_id
FROM (
  SELECT cliente_id FROM pedidos
  WHERE fecha < '2027-02-01'
  INTERSECT
  SELECT cliente_id FROM pedidos
  WHERE fecha >= '2027-02-01'
)
UNION ALL
SELECT 'nunca compró', id
FROM (
  SELECT id FROM clientes
  EXCEPT
  SELECT cliente_id FROM pedidos
);
```
> que | cliente_id
> compró en enero y febrero | 1
> nunca compró | 6

? ¿Importa el orden de las consultas en `EXCEPT`?
+ Sí: es una resta
- No, es como `UNION` | Clientes sin pedidos no es lo mismo que pedidos sin clientes.
- Solo si hay `NULL` | Importa siempre.
= Hacen lo mismo que `EXISTS` y `NOT EXISTS`. Elige la que se lea mejor.

## Error típico: RIGHT JOIN y FULL JOIN
A veces necesitas ver qué falta en una lista comparada con otra. `RIGHT JOIN` es solo un `LEFT JOIN` invertido, pero `FULL JOIN` es más potente porque conserva las filas que no tienen coincidencia en ninguno de los dos lados.

El ejemplo compara el sistema (`pallets`) con el conteo físico (`contado`). El `FULL JOIN` muestra todos los pallets, incluso si no se contaron o si se contaron códigos que no existen en el sistema, usando `COALESCE` para mostrar el código disponible.

No confíes en `RIGHT JOIN` para legibilidad; es más fácil de leer como `LEFT JOIN` con las tablas intercambiadas. Usa `FULL JOIN` solo cuando realmente necesites ver las discrepancias de ambos lados a la vez.

```sql deposito
CREATE TABLE contado (codigo TEXT, cajas INTEGER);
INSERT INTO contado VALUES
  ('P100', 40), ('P101', 20), ('P999', 5);

SELECT
  COALESCE(p.codigo, c.codigo) AS pallet,
  p.cajas AS sistema,
  c.cajas AS contadas
FROM pallets p
FULL JOIN contado c ON c.codigo = p.codigo
WHERE p.cajas IS NOT c.cajas
  AND (c.codigo IS NOT NULL OR p.producto = 'Cera')
ORDER BY pallet;
```
> pallet | sistema | contadas
> P101 | 24 | 20
> P102 | 60 | NULL
> P104 | 12 | NULL
> P999 | NULL | 5

? ¿Qué significa que `sistema` sea `NULL`?
+ Ese pallet se contó, pero no está en el sistema
- Que tiene 0 cajas | 0 sería un número: aquí no hay fila.
- Que falta contarlo | En ese caso el `NULL` estaría en `contadas`.
= `IS NOT` compara también los `NULL`; con `<>` esas filas no saldrían. En SQL Server 2022 es `IS DISTINCT FROM`.
