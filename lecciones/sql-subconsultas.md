## Una consulta dentro de otra
Para saber qué productos cuestan más que el promedio, primero hace falta el promedio. Una subconsulta va entre paréntesis y se resuelve antes: su resultado se usa como un valor.

Tiene que dar una sola fila y una sola columna.

```sql tienda
SELECT nombre, precio
FROM productos
WHERE precio > (SELECT AVG(precio) FROM productos)
ORDER BY precio;
```
> nombre | precio
> Café | 12
> Miel | 15
> Aceite | 20

? ¿Por qué no sirve `WHERE precio > AVG(precio)`?
+ `WHERE` mira una fila por vez, y ahí todavía no hay promedio
- Porque `AVG` solo funciona con enteros | Funciona con cualquier número.
- Porque falta un `GROUP BY` | Aunque lo agregues, `WHERE` actúa antes de agrupar.
= La subconsulta es otra consulta completa: recorre toda la tabla por su cuenta.

## Está en la lista, o existe
Con `IN`, la subconsulta da una lista de valores. Con `EXISTS`, solo importa si encuentra algo: se ejecuta una vez por cada fila de afuera y puede usar sus datos.

`NOT EXISTS` es la forma más clara de decir «los que no tienen».

```sql tienda
SELECT c.nombre
FROM clientes c
WHERE NOT EXISTS (
  SELECT 1
  FROM pedidos p
  WHERE p.cliente_id = c.id
    AND p.estado = 'entregado'
);
```
> nombre
> Marta Ríos
> Julia Paz
> Raúl Mena

?? ¿Qué significa el `1` de `SELECT 1`?
+ Nada: a `EXISTS` solo le importa si hay filas
- Que trae la primera fila | No limita nada. Podría decir `SELECT *` y daría igual.
- Que busca al cliente 1 | El cliente se compara en el `WHERE`, con `c.id`.
= Se escribe algo corto para dejar claro que el valor no se usa.

## Ponerle nombre a un paso
Una consulta con tres niveles de paréntesis se lee de adentro hacia afuera, y cuesta. `WITH` les pone nombre a los pasos y los deja en orden.

Es lo primero que se hace para entender una consulta larga de otra persona.

```sql tienda
WITH totales AS (
  SELECT pedido_id, SUM(cantidad * precio) AS total
  FROM detalles
  GROUP BY pedido_id
)
SELECT p.fecha, t.total
FROM totales t
JOIN pedidos p ON p.id = t.pedido_id
WHERE t.total > 30
ORDER BY t.total DESC;
```
> fecha | total
> 2027-02-15 | 52
> 2027-02-10 | 48
> 2027-01-20 | 38

? ¿Qué pasa con `totales` cuando termina la consulta?
+ Desaparece: solo existe en esa consulta
- Queda guardada como una tabla | Para eso está `CREATE TABLE`, o `CREATE VIEW` para guardar la consulta.
- Queda en memoria hasta cerrar la sesión | Eso es una tabla temporal, que es otra cosa.
= Puedes encadenar varios pasos separados por comas, y cada uno puede usar los anteriores.

## Elegir un valor por fila
`CASE` es el `if` de SQL. Revisa las condiciones en orden y se queda con la primera que se cumple. Si ninguna se cumple y no hay `ELSE`, da `NULL`.

```sql deposito
SELECT
  codigo,
  CASE
    WHEN cajas >= 48 THEN 'lleno'
    WHEN cajas >= 30 THEN 'medio'
    ELSE 'casi vacío'
  END AS nivel
FROM pallets
WHERE producto IN ('Cera', 'Shampoo')
ORDER BY codigo;
```
> codigo | nivel
> P102 | lleno
> P103 | medio
> P104 | casi vacío
> P105 | lleno

?? ¿Qué pasa si inviertes las dos primeras condiciones?
+ Nadie sería «lleno»: 60 también es mayor que 30
- Nada, se revisan todas | Se queda con la primera que se cumple y no mira más.
- Da un error | Es válido, y el resultado parece razonable: por eso cuesta notarlo.
= Va primero la condición más exigente.

## Error típico: NOT IN con un NULL adentro
Buscas las ubicaciones vacías con `NOT IN` y no sale ninguna. El pallet P104 no tiene ubicación, y con un solo `NULL` en la lista, `NOT IN` nunca es verdadero: no se puede asegurar que no esté.

Quita los `NULL` de la lista o usa `NOT EXISTS`, que no tiene ese problema.

```sql deposito
SELECT COUNT(*) AS con_not_in
FROM ubicaciones
WHERE codigo NOT IN (SELECT ubicacion FROM pallets);

SELECT codigo AS vacia
FROM ubicaciones
WHERE codigo NOT IN (
  SELECT ubicacion FROM pallets
  WHERE ubicacion IS NOT NULL
);
```
> con_not_in
> 0
> vacia
> C-01

? ¿Le pasa lo mismo a `IN`, sin el `NOT`?
+ No: si el valor está en la lista, es verdadero, haya o no un `NULL`
- Sí, tampoco encuentra nada | Encontrar una coincidencia alcanza; el `NULL` no molesta.
- Depende del orden de la lista | El orden no importa.
= El problema aparece solo al querer asegurar que algo no está.
