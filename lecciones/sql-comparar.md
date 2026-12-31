## Más caro que todos
Imagina una carrera donde debes superar la marca más alta de un grupo específico. En SQL, esto se logra comparando tu valor contra el máximo de esa lista, ya que si superas al más alto, superas a todos los demás.

En el ejemplo, seleccionamos productos donde el `precio` es mayor que el resultado de `SELECT MAX(precio)` filtrado por la categoría 'panadería'. Esto garantiza que solo aparezcan artículos cuyo costo supere al más caro de esa categoría específica.

Recuerda que en SQLite no existe el operador `ALL`, por lo que usar `MAX` es la forma estándar de lograr esta comparación. En SQL Server podrías usar `> ALL`, pero el resultado es idéntico al comparar contra el máximo.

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
Aquí la lógica cambia: solo necesitas superar a uno de los competidores, es decir, al más bajo. Esto es más fácil de lograr que superar a todos, ya que el umbral de entrada es mucho menor.

El código busca productos de 'despensa' cuyo `precio` sea mayor que el `MIN(precio)` de la categoría 'bebidas'. Al usar `MIN`, aseguramos que el producto seleccionado cueste más que el artículo más barato de bebidas, cumpliendo la condición de superar a 'alguno'.

No confundas `> ANY` con `> ALL`. Si usas `ANY` o `SOME`, estás buscando una comparación parcial. Si necesitas que supere a todos, debes usar el máximo. Confundirlos cambiará completamente los resultados de tu consulta.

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
Un problema común ocurre cuando la lista de comparación está vacía. Matemáticamente, superar a nadie es cierto, pero en SQL, funciones como `MAX` sobre filas vacías devuelven `NULL`, lo que invalida cualquier comparación numérica.

El primer `SELECT` cuenta filas donde `precio` es mayor que `MAX(precio)` de 'juguetes'. Si no hay juguetes, `MAX` da `NULL` y el conteo será cero. El segundo `SELECT` usa `COALESCE` para reemplazar ese `NULL` por 0, permitiendo que la comparación funcione correctamente.

Siempre considera si la subconsulta puede devolver resultados vacíos. Usar `COALESCE` o manejar explícitamente el `NULL` es una buena práctica para evitar que tus consultas fallen silenciosamente cuando no hay datos de referencia.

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
Para verificar que 'todos' los elementos de un grupo cumplen una condición, es más eficiente pensar en negativo: buscar los que NO tienen ningún elemento que falle esa condición. Esta técnica se conoce como doble negación.

La consulta selecciona clientes que tienen al menos un pedido (`EXISTS`) y a la vez no tienen ningún pedido cuyo `estado` sea diferente a 'entregado' (`NOT EXISTS`). Esto asegura que todos sus pedidos estén efectivamente entregados, sin importar cuántos tengan.

Evita intentar contar pedidos y comparar con el total, ya que es más complejo y propenso a errores. La combinación de `EXISTS` y `NOT EXISTS` es la forma más limpia y performante de expresar lógica universal en SQL.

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
A veces necesitas combinar cada fila de una tabla con todas las filas de otra, creando todas las posibles parejas. Esto se llama producto cartesiano y es útil para generar matrices o calendarios de datos.

El ejemplo usa una tabla temporal `meses` con valores de enero y febrero. Al hacer `CROSS JOIN` con `ubicaciones`, cada pasillo se asocia con ambos meses. El resultado muestra todas las combinaciones posibles entre pasillos y meses, ordenadas por pasillo y mes.

Ten cuidado con `CROSS JOIN` si las tablas son grandes, ya que el resultado puede crecer exponencialmente. También evita `NATURAL JOIN` en producción, ya que depende de nombres de columnas y puede romper si se agregan columnas nuevas con nombres coincidentes.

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
Un error frecuente es usar el operador de igualdad `=` con una subconsulta que devuelve múltiples filas. SQL espera un único valor para comparar, por lo que múltiples resultados causan errores o comportamientos inesperados.

El primer `SELECT` falla porque `SELECT producto_id` para el pedido 5 puede devolver varios IDs, y `id =` no sabe cuál usar. El segundo `SELECT` corrige esto usando `IN`, que está diseñado para comparar contra una lista de valores, devolviendo todos los productos asociados a ese pedido.

Siempre verifica cuántas filas devuelve tu subconsulta. Si puede ser más de una, usa `IN` en lugar de `=`. En SQLite, usar `=` con múltiples valores puede tomar el primero silenciosamente, lo que es un riesgo grave de datos incorrectos.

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
