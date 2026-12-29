## Más caro que todos
¿Qué productos cuestan más que cualquiera de panadería? En SQL Server y MySQL se escribe `precio > ALL (…)`: tiene que ganarles a todos los valores de la lista.

SQLite no tiene `ALL`, pero la idea es la misma: ganarles a todos es ganarle al mayor.

```sql tienda
SELECT nombre, precio
FROM productos
WHERE precio > (
  SELECT MAX(precio) FROM productos
  WHERE categoria = 'panadería'
)
ORDER BY precio;
```
> nombre | precio
> Té verde | 8
> Chocolate | 9
> Café | 12
> Miel | 15
> Aceite | 20

? En SQL Server, `precio > ALL (SELECT precio …)` equivale a comparar con…
+ el máximo de la lista
- el mínimo de la lista | Superar al menor no garantiza superar a los demás.
- el promedio | Algún valor puede estar por encima del promedio.
= Y `precio < ALL (…)` es ser menor que el mínimo.

## Más caro que alguno
`> ANY (…)` pide ganarle por lo menos a uno, es decir, al menor. `SOME` significa lo mismo. Y `= ANY (…)` no es más que `IN`.

```sql tienda
SELECT nombre, precio
FROM productos
WHERE categoria = 'despensa'
  AND precio > (
    SELECT MIN(precio) FROM productos
    WHERE categoria = 'bebidas'
  )
ORDER BY precio;
```
> nombre | precio
> Chocolate | 9
> Miel | 15
> Aceite | 20

? ¿Qué es lo mismo que `ciudad = ANY (SELECT ciudad FROM clientes)`?
+ `ciudad IN (SELECT ciudad FROM clientes)`
- `ciudad = (SELECT ciudad FROM clientes)` | Eso espera un solo valor, y en muchas bases da un error si hay varios.
- `EXISTS (SELECT ciudad FROM clientes)` | Sería cierto siempre que haya algún cliente, sin mirar la ciudad.
= `IN` se lee mejor. `ANY` se reserva para `<`, `>` y `<>`.

## La lista vacía
¿Y si no hay ninguno con qué comparar? `ALL` sobre una lista vacía es cierto: no hay nadie que te gane. Con `MAX` es distinto: da `NULL`, y comparar con `NULL` no es cierto.

Si puede pasar, decide qué quieres y escríbelo.

```sql tienda
SELECT COUNT(*) AS con_max
FROM productos
WHERE precio > (
  SELECT MAX(precio) FROM productos
  WHERE categoria = 'juguetes'
);

SELECT COUNT(*) AS con_coalesce
FROM productos
WHERE precio > COALESCE((
  SELECT MAX(precio) FROM productos
  WHERE categoria = 'juguetes'
), 0);
```
> con_max
> 0
> con_coalesce
> 8

?? ¿Por qué la primera consulta no da ninguna fila?
+ No hay juguetes: `MAX` da `NULL` y nada es mayor que `NULL`
- Porque los juguetes son más caros | No hay ninguno en la tabla.
- Porque falta un `GROUP BY` | Sin él, `MAX` resume toda la lista en un valor, como se quiere.
= Es otro disfraz del mismo error: `NULL` hace desaparecer filas sin avisar.

## Todos los que cumplen siempre
«Clientes cuyos pedidos están todos entregados» se piensa al revés: los que no tienen ninguno sin entregar. En SQL casi todo «para todos» se escribe como «no existe uno que no».

```sql tienda
SELECT c.nombre
FROM clientes c
WHERE EXISTS (
    SELECT 1 FROM pedidos p
    WHERE p.cliente_id = c.id
  )
  AND NOT EXISTS (
    SELECT 1 FROM pedidos p
    WHERE p.cliente_id = c.id
      AND p.estado <> 'entregado'
  )
ORDER BY c.nombre;
```
> nombre
> Luis Vega
> Pedro Sosa

?? ¿Para qué está el primer `EXISTS`?
+ Para dejar fuera a quien no tiene ningún pedido
- Para que vaya más rápido | Cambia el resultado, no la velocidad.
- Para unir las dos tablas | Unir es trabajo de `JOIN`; aquí solo se pregunta.
= Raúl no tiene pedidos sin entregar, porque no tiene pedidos. Sin el primer `EXISTS`, aparecería.

## Otras formas de unir
`CROSS JOIN` combina cada fila con todas las de la otra tabla: sirve para armar todas las posibilidades. `NATURAL JOIN` une solo por las columnas que se llaman igual.

Evita `NATURAL JOIN`: si mañana alguien agrega una columna con el mismo nombre en las dos tablas, el resultado cambia sin que toques la consulta.

```sql deposito
WITH meses(mes) AS (
  VALUES ('enero'), ('febrero')
)
SELECT DISTINCT u.pasillo, m.mes
FROM ubicaciones u
CROSS JOIN meses m
ORDER BY u.pasillo, m.mes DESC;
```
> pasillo | mes
> A | febrero
> A | enero
> B | febrero
> B | enero
> C | febrero
> C | enero

? `clientes` y `productos` tienen `id` y `nombre`. ¿Qué haría un `NATURAL JOIN` entre ellas?
+ Uniría las filas con el mismo id y el mismo nombre: casi seguro, ninguna
- Daría un error por nombres repetidos | No avisa nada: hace lo que parece y da vacío.
- Uniría solo por `id` | Usa todas las columnas que coinciden de nombre.
= Escribir `ON` dice qué querías unir. Por eso casi nadie usa `NATURAL JOIN`.

## Error típico: = con muchas filas
Una subconsulta con `=` tiene que dar un solo valor. SQL Server se detiene con un error si da varios. SQLite es más peligroso: usa el primero y no dice nada.

```sql tienda
SELECT nombre FROM productos
WHERE id = (
  SELECT producto_id FROM detalles
  WHERE pedido_id = 5
);

SELECT nombre FROM productos
WHERE id IN (
  SELECT producto_id FROM detalles
  WHERE pedido_id = 5
)
ORDER BY nombre;
```
> nombre
> Café
> nombre
> Arroz
> Café
> Té verde

? ¿Cuándo es seguro usar `=` con una subconsulta?
+ Cuando solo puede dar una fila: un `MAX`, un `COUNT` o una búsqueda por la clave
- Cuando hoy da una fila | Mañana puede dar dos, y el error aparece lejos.
- Siempre que lleve `LIMIT 1` | Deja de fallar, pero elige una cualquiera.
= Un `LIMIT 1` puesto para callar el error suele esconder una pregunta mal hecha.
