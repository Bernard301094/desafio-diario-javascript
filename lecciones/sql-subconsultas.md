## Una consulta dentro de otra
Imagina que necesitas saber si un número es mayor que el promedio de una clase. Primero calculas el promedio y luego lo comparas. En SQL, una subconsulta hace exactamente eso: se resuelve primero y entrega un valor único.

En el ejemplo, `SELECT AVG(precio) FROM productos` calcula el precio medio. La consulta principal compara cada `precio` con ese valor usando `WHERE precio > (...)`. Esto permite filtrar productos costosos sin hacer dos consultas separadas.

Recuerda que esta subconsulta debe devolver siempre una sola fila y una sola columna. Si devuelve varias filas, la consulta fallará. Úsala cuando necesites un valor de referencia, no una lista.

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
La función `EXISTS` actúa como un detector: solo verifica si existe al menos un registro que cumpla una condición. Es más eficiente que `IN` cuando no necesitas los valores, solo saber si están presentes.

Aquí, `NOT EXISTS` busca clientes `c` que no tengan pedidos `p` con estado 'entregado'. La subconsulta interna se ejecuta para cada cliente. Si no encuentra coincidencias, el cliente se incluye en el resultado final.

Usa `NOT EXISTS` para encontrar registros que no tienen relación con otra tabla. Evita `NOT IN` en estos casos, ya que puede fallar silenciosamente si hay valores nulos en la tabla interna.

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
Las consultas anidadas profundas son difíciles de leer. `WITH` (Common Table Expressions) te permite nombrar subconsultas temporales, como si fueran tablas virtuales. Esto divide el problema en pasos claros y ordenados.

En el código, `totales` calcula la suma de `cantidad * precio` por pedido. Luego, la consulta principal une `totales` con `pedidos` para filtrar por `total > 30`. Esto hace que la lógica sea lineal y fácil de seguir.

Empieza siempre con `WITH` cuando tengas más de dos niveles de anidamiento. Facilita la depuración y permite reutilizar el mismo cálculo varias veces dentro de la misma consulta sin repetir código.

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
`CASE` es la forma de tomar decisiones fila por fila en SQL. Evalúa condiciones en orden y devuelve el resultado de la primera que se cumpla. Si ninguna se cumple y no hay `ELSE`, devuelve `NULL`.

En el ejemplo, se clasifica el nivel de llenado de `pallets`. Si `cajas >= 48`, devuelve 'lleno'. Si no, pero `cajas >= 30`, devuelve 'medio'. De lo contrario, usa `ELSE` para asignar 'casi vacío'.

El orden de las `WHEN` es crucial. Si pones la condición más amplia primero, las demás nunca se evaluarán. Asegúrate de que las condiciones sean mutuamente excluyentes o estén ordenadas de la más específica a la más general.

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
Un error clásico es usar `NOT IN` con una subconsulta que contiene `NULL`. Lógicamente, si no sabes si un valor está en la lista, no puedes afirmar que no esté. Por eso, `NOT IN` con `NULL` devuelve vacío.

El primer `SELECT` falla porque `pallets` tiene una ubicación `NULL`. El segundo `SELECT` corrige esto añadiendo `WHERE ubicacion IS NOT NULL` en la subconsulta. Así, la lista solo contiene valores válidos para comparar.

Siempre verifica si tu subconsulta puede generar `NULL` antes de usar `NOT IN`. La alternativa segura es usar `NOT EXISTS` o filtrar explícitamente los nulos en la subconsulta interna.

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
