## Resumir sin perder las filas
`GROUP BY` deja una fila por grupo. A veces quieres el total y también cada fila. Una función de ventana calcula sobre varias filas, pero no las junta.

Se reconoce por `OVER`. Con los paréntesis vacíos, la ventana es todo el resultado.

```sql tienda
SELECT
  nombre,
  stock,
  SUM(stock) OVER () AS total,
  ROUND(100.0 * stock / SUM(stock) OVER (), 1) AS parte
FROM productos
WHERE categoria = 'despensa'
ORDER BY stock DESC;
```
> nombre | stock | total | parte
> Arroz | 100 | 150 | 66.7
> Chocolate | 30 | 150 | 20
> Miel | 12 | 150 | 8
> Aceite | 8 | 150 | 5.3

? ¿Por qué se multiplica por `100.0` y no por `100`?
+ Entre enteros, la división corta los decimales
- Para que muestre un punto | Eso lo decide `ROUND`.
- `100` no se puede usar con `OVER` | Se puede; el problema es la división.
= Pasa igual en SQL Server: `8 / 150` da 0. Con un decimal en la cuenta, ya no.

## Una ventana por grupo
`PARTITION BY` divide las filas en grupos, y cada una se compara solo con los suyos. Es como `GROUP BY`, pero sin juntarlas.

```sql tienda
SELECT
  nombre,
  categoria,
  precio - MIN(precio) OVER (PARTITION BY categoria) AS diferencia
FROM productos
WHERE categoria <> 'despensa'
ORDER BY categoria, diferencia;
```
> nombre | categoria | diferencia
> Té verde | bebidas | 0
> Café | bebidas | 4
> Pan integral | panadería | 0
> Galletas | panadería | 1

?? ¿Qué mide `diferencia`?
+ Cuánto más cuesta que el más barato de su categoría
- Cuánto más cuesta que el más barato de la tienda | Eso sería con `OVER ()`, sin `PARTITION BY`.
- La diferencia con la fila anterior | Para eso está `LAG`.
= Cada fila ve el mínimo de su propio grupo.

## Numerar y hacer rankings
`ROW_NUMBER` numera las filas según el `ORDER BY` de la ventana. `RANK` es parecido, pero da el mismo número a los empatados.

Para quedarte con «el primero de cada grupo», numera en un paso y filtra en el siguiente: `WHERE` no puede usar una ventana directamente.

```sql tienda
WITH ordenados AS (
  SELECT
    cliente_id,
    fecha,
    ROW_NUMBER() OVER (
      PARTITION BY cliente_id
      ORDER BY fecha DESC
    ) AS puesto
  FROM pedidos
)
SELECT cliente_id, fecha AS ultimo
FROM ordenados
WHERE puesto = 1
ORDER BY cliente_id;
```
> cliente_id | ultimo
> 1 | 2027-02-15
> 2 | 2027-01-08
> 3 | 2027-02-02
> 4 | 2027-02-10
> 5 | 2027-02-11

? Tres productos cuestan 20, 15 y 15, y el siguiente, 12. ¿Qué da `RANK` para el de 12, de mayor a menor?
+ 4
- 3 | Eso da `DENSE_RANK`, que no deja huecos.
- 2 | Hay tres productos más caros que él.
= Los dos de 15 comparten el puesto 2, y el 3 queda vacío, como en una carrera.

## Acumular y comparar con el anterior
Con `ORDER BY` dentro de `OVER`, `SUM` va acumulando: suma desde la primera fila hasta la actual. `LAG` trae el valor de la fila anterior.

```sql deposito
SELECT
  fecha,
  cajas,
  SUM(cajas) OVER (ORDER BY id) AS acumulado,
  cajas - LAG(cajas) OVER (ORDER BY id) AS cambio
FROM movimientos
WHERE tipo = 'entrada' AND id <= 4;
```
> fecha | cajas | acumulado | cambio
> 2027-01-04 | 50 | 50 | NULL
> 2027-01-05 | 24 | 74 | -26
> 2027-01-10 | 60 | 134 | 36
> 2027-01-11 | 48 | 182 | -12

?? ¿Por qué el primer `cambio` es `NULL`?
+ No hay ninguna fila antes
- La fecha es feriado | La base no sabe de feriados.
- `LAG` empieza a contar en la segunda | Actúa en todas; en la primera no encuentra nada.
= Con `LAG(cajas, 1, 0)` puedes decir qué usar cuando no hay anterior.

## Error típico: acumular con empates
Si ordenas por algo que se repite, las filas empatadas se suman juntas: todas muestran el total del grupo, y el acumulado da saltos.

Agrega una columna que no se repita, como el `id`, para que el orden sea único.

```sql tienda
SELECT
  nombre,
  stock,
  SUM(stock) OVER (ORDER BY categoria) AS con_empates,
  SUM(stock) OVER (ORDER BY categoria, id) AS bien
FROM productos
WHERE categoria <> 'despensa'
ORDER BY categoria, id;
```
> nombre | stock | con_empates | bien
> Café | 40 | 40 | 40
> Té verde | 0 | 40 | 40
> Pan integral | 25 | 125 | 65
> Galletas | 60 | 125 | 125

? Quieres el saldo de una cuenta después de cada movimiento, y hay varios el mismo día. ¿Por qué ordenas?
+ Por fecha y por id
- Solo por fecha | Los del mismo día mostrarían todos el mismo saldo.
- Por importe | El saldo depende de cuándo pasó cada cosa, no de cuánto fue.
= Un orden sin empates da siempre el mismo resultado, y uno por fila.
