## Una tabla unida a sí misma
A veces la relación está dentro de la misma tabla: el jefe de un empleado es otro empleado. Se une la tabla consigo misma, con dos alias distintos.

Piensa en dos copias: `e` es el empleado y `j`, su jefe.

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
Unir una tabla consigo misma también sirve para buscar parejas: clientes de la misma ciudad, turnos que se pisan, productos con el mismo precio.

La condición `a.id < b.id` evita que cada pareja salga dos veces, y que alguien haga pareja consigo mismo.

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
`JOIN` pone columnas al lado. `UNION` pone filas debajo: junta dos consultas con la misma cantidad de columnas y quita las repetidas. `UNION ALL` las deja todas.

El `ORDER BY` va una sola vez, al final.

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
`INTERSECT` deja lo que aparece en las dos consultas y `EXCEPT`, lo que está en la primera pero no en la segunda.

Es la forma más corta de contestar «quiénes sí» y «quiénes no».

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
`RIGHT JOIN` es un `LEFT JOIN` con las tablas al revés: casi nadie lo usa, porque se lee peor. `FULL JOIN` conserva lo que falta de los dos lados, y es útil para comparar dos listas.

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
