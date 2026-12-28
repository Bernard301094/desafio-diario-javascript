## Trabajar con textos
Las funciones transforman un valor por fila. `UPPER` y `LOWER` cambian las mayúsculas, `LENGTH` cuenta letras, `SUBSTR` toma un trozo y `REPLACE` cambia una parte por otra. `||` une textos.

```sql tienda
SELECT
  UPPER(nombre) AS nombre,
  LENGTH(nombre) AS letras,
  SUBSTR(nombre, 1, 3) AS clave,
  nombre || ' (' || ciudad || ')' AS etiqueta
FROM clientes
WHERE ciudad = 'Quito';
```
> nombre | letras | clave | etiqueta
> LUIS VEGA | 9 | Lui | Luis Vega (Quito)
> JULIA PAZ | 9 | Jul | Julia Paz (Quito)

? En SQL Server cambian algunos nombres. ¿Cuál es el par correcto?
+ `LENGTH` es `LEN`, y para unir se usa `+` o `CONCAT`
- `UPPER` es `MAYUS` | `UPPER` y `LOWER` son iguales en todos.
- No cambia ninguno | Las funciones son lo que más varía entre bases.
= También `SUBSTR` es `SUBSTRING`. La idea es la misma: busca el nombre en la documentación.

## Buscar dentro de un texto
`INSTR` dice en qué posición está algo, o 0 si no está. Con eso y `SUBSTR` puedes separar una parte.

`TRIM` quita los espacios de los extremos, que casi siempre llegan por error.

```sql tienda
SELECT
  SUBSTR(nombre, 1, INSTR(nombre, ' ') - 1) AS nombre,
  SUBSTR(correo, INSTR(correo, '@') + 1) AS servidor
FROM clientes
WHERE correo IS NOT NULL
ORDER BY nombre;
```
> nombre | servidor
> Ana | mail.com
> Julia | mail.com
> Marta | mail.com
> Pedro | mail.com

? ¿Por qué se resta 1 en la primera línea?
+ Para no llevarse también el espacio
- Porque las posiciones empiezan en 0 | En SQL empiezan en 1.
- Para saltar la primera letra | El 1 del principio dice que arranca en la primera.
= Si separas siempre la misma columna, quizá deberían ser dos columnas desde el principio.

## Números
`ROUND` redondea, `ABS` quita el signo y `CAST` cambia el tipo. Los enteros se dividen como en muchos lenguajes: sin decimales.

`MIN` y `MAX` con dos valores eligen uno de ellos en SQLite. En SQL Server serían `LEAST` y `GREATEST`.

```sql tienda
SELECT
  nombre,
  stock / 7 AS semanas,
  ROUND(stock / 7.0, 1) AS exacto,
  MAX(50 - stock, 0) AS pedir
FROM productos
WHERE categoria = 'panadería';
```
> nombre | semanas | exacto | pedir
> Pan integral | 3 | 3.6 | 25
> Galletas | 8 | 8.6 | 0

? ¿Para qué sirve `MAX(50 - stock, 0)`?
+ Si sobra stock, da 0 en lugar de un número negativo
- Da el stock más alto de la tabla | Con un solo valor sí. Con dos, compara dentro de la fila.
- Limita el pedido a 50 | El límite aquí está por abajo.
= Leído al revés: «lo que falta para 50, pero nunca menos de 0».

## Fechas
SQLite guarda las fechas como textos `AAAA-MM-DD`, y así se ordenan solas. `strftime` saca una parte, `date` suma o resta días, y `julianday` sirve para saber cuántos días hay entre dos.

```sql deposito
SELECT
  codigo,
  strftime('%m/%Y', vence) AS mes,
  date(vence, '-30 days') AS avisar,
  CAST(julianday(vence) - julianday('2027-02-01')
    AS INTEGER) AS dias
FROM pallets
WHERE vence < '2027-04-01'
ORDER BY vence;
```
> codigo | mes | avisar | dias
> P106 | 02/2027 | 2027-01-11 | 9
> P103 | 03/2027 | 2027-01-30 | 28
> P101 | 03/2027 | 2027-02-13 | 42

? ¿Por qué `31/01/2027` es un mal formato para guardar?
+ Al ordenar iría después de `01/12/2030`
- Ocupa más lugar | Ocupa lo mismo; el problema es el orden.
- Las barras no se permiten | Se permiten, y por eso el error pasa sin avisar.
= En SQL Server hay un tipo `DATE`, y funciones como `DATEDIFF(day, a, b)` y `DATEADD(day, -30, vence)`.

## Error típico: funciones en el WHERE
Si envuelves la columna en una función, la base tiene que calcularla en todas las filas y no puede usar el índice. Con pocas no se nota; con un millón, sí.

Deja la columna sola y mueve la cuenta al otro lado.

```sql tienda
-- mira todas las filas
SELECT COUNT(*) AS enero FROM pedidos
WHERE strftime('%Y-%m', fecha) = '2027-01';

-- va directo a enero
SELECT COUNT(*) AS enero FROM pedidos
WHERE fecha >= '2027-01-01'
  AND fecha < '2027-02-01';
```
> enero
> 3
> enero
> 3

? ¿Por qué se usa `< '2027-02-01'` y no `<= '2027-01-31'`?
+ Si algún día la columna guarda también la hora, sigue funcionando
- `<=` no se puede usar con fechas | Se puede.
- Enero no siempre tiene 31 días | Siempre los tiene; febrero es el que cambia.
= «Desde el primero, hasta antes del primero siguiente» sirve para cualquier mes, sin saber cuántos días tiene.
