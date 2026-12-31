## Resumir sin perder las filas
Piensa en una ventana como una lente que mira varias filas a la vez, pero no las funde en una sola. A diferencia de GROUP BY, que resume y oculta el detalle, aquí cada fila conserva su identidad mientras accede a un cálculo colectivo sobre un conjunto de datos.

En el ejemplo, SUM(stock) OVER () calcula el total de stock de toda la tabla filtrada por despensa. Como los paréntesis están vacíos, la ventana abarca todas las filas. Luego, se divide el stock de cada producto por ese total para obtener su porcentaje de participación.

No olvides que la cláusula WHERE se aplica antes de calcular la ventana. Si necesitas filtrar basándote en el resultado de una función de ventana, no puedes hacerlo directamente en WHERE; deberás usar una subconsulta o una CTE.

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
PARTITION BY actúa como un divisor que separa las filas en grupos independientes, similar a GROUP BY, pero sin eliminar las filas individuales. Cada fila solo ve los datos de su propio grupo para realizar el cálculo, lo que permite comparaciones dentro de categorías específicas.

Aquí, MIN(precio) OVER (PARTITION BY categoria) encuentra el precio mínimo dentro de cada categoría. La columna diferencia resta ese mínimo al precio actual de cada producto, mostrando cuánto cuesta más que el más barato de su mismo grupo.

Un error común es olvidar el PARTITION BY cuando necesitas cálculos por grupo. Si lo omites, la función calculará sobre todo el conjunto de datos, dando resultados incorrectos si tu objetivo es comparar elementos dentro de categorías específicas.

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
ROW_NUMBER asigna un número único a cada fila dentro de su partición, incluso si hay empates en los valores de orden. RANK, en cambio, da el mismo número a los empatados y salta el siguiente. Para obtener el 'primer' elemento de cada grupo, necesitas forzar un orden único.

La CTE ordenados usa ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY fecha DESC) para numerar las compras de cada cliente de más reciente a más antigua. Luego, la consulta principal filtra solo las filas donde puesto es 1, obteniendo así la última fecha de compra por cliente.

Recuerda que WHERE no puede referenciar alias de funciones de ventana directamente. Si intentas filtrar por un número de fila calculado, debes hacerlo en una capa externa, como se muestra usando WITH para separar el cálculo del filtrado.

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
Cuando incluyes ORDER BY dentro de OVER, la función de ventana se vuelve acumulativa. En lugar de ver todo el grupo a la vez, procesa las filas en orden, sumando o calculando desde el inicio hasta la fila actual. LAG permite acceder al valor de la fila inmediatamente anterior.

En movimientos, SUM(cajas) OVER (ORDER BY id) crea una suma acumulada que crece con cada fila. LAG(cajas) OVER (ORDER BY id) trae la cantidad de la fila previa. La columna cambio resta el valor anterior al actual, mostrando la variación entre entradas consecutivas.

Si no especificas ORDER BY dentro de la ventana, el orden de acumulación es indeterminado. Para cálculos secuenciales como acumulación o comparación con el anterior, siempre define un orden claro, idealmente por una columna única como id.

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
Si ordenas la ventana por una columna con valores repetidos, las filas empatadas se tratan como un bloque. La función de ventana calculará el resultado sobre todas las filas del empate antes de avanzar, lo que puede causar saltos o valores duplicados inesperados en el acumulado.

El ejemplo muestra dos cálculos: SUM(stock) OVER (ORDER BY categoria) agrupa los empates de categoría, mostrando el total del grupo para cada fila empatada. En cambio, SUM(stock) OVER (ORDER BY categoria, id) usa el id único para forzar un orden estricto, acumulando fila por fila sin saltos.

Para evitar problemas de acumulación con empates, añade siempre una columna única (como un identificador primario) al ORDER BY de la ventana. Esto garantiza que cada fila tenga un posición distinta y el cálculo sea progresivo y predecible.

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
