## Trabajar con textos
Las funciones de texto son como herramientas de edición en un procesador: convierten o combinan palabras una a una. `UPPER` y `LOWER` cambian el estilo de las letras, `LENGTH` cuenta cuántas hay, `SUBSTR` corta un fragmento y `REPLACE` sustituye partes. El operador `||` simplemente pega dos textos, como unir piezas de un rompecabezas.

El ejemplo muestra `SELECT` con cuatro columnas calculadas: `UPPER(nombre)` devuelve el nombre en mayúsculas, `LENGTH(nombre)` cuenta sus caracteres, `SUBSTR(nombre, 1, 3)` extrae las tres primeras letras y `nombre || ' (' || ciudad || ')'` crea una etiqueta combinando nombre y ciudad. La cláusula `WHERE ciudad = 'Quito'` filtra antes de aplicar las funciones, manteniendo el índice.

Tip: evita envolver columnas en funciones dentro del `WHERE`, porque eso impide que el motor use índices y ralentiza la consulta. En este caso la condición está fuera, por lo que la búsqueda sigue siendo rápida.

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
`INSTR` actúa como la función “buscar” de un editor: te dice en qué posición aparece una subcadena, o 0 si no está. Con esa posición puedes extraer partes usando `SUBSTR`. `TRIM` es como la herramienta de recorte que elimina espacios al inicio y al final, errores típicos al cargar datos.

En el código se extrae el primer nombre con `SUBSTR(nombre, 1, INSTR(nombre, ' ') - 1)`, tomando los caracteres hasta el primer espacio. Luego `SUBSTR(correo, INSTR(correo, '@') + 1)` devuelve el dominio del correo, empezando justo después del símbolo `@`. La cláusula `WHERE correo IS NOT NULL` asegura que solo se procesen valores existentes y `ORDER BY nombre` ordena el resultado.

Cuidado: si `INSTR` devuelve 0 (no hay espacio), la resta `- 1` producirá un índice negativo y `SUBSTR` fallará. Verifica siempre que la subcadena exista o usa `CASE` para manejar esos casos.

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
Las funciones numéricas son como la calculadora de tu bolsillo: `ROUND` redondea decimales, `ABS` elimina el signo y `CAST` cambia el tipo de dato, por ejemplo de entero a texto. En SQLite, dividir dos enteros descarta los decimales, mientras que al incluir un número con punto (`7.0`) obtienes un resultado con fracción. `MAX` y `MIN` con dos argumentos eligen el mayor o menor valor, similar a `GREATEST`/`LEAST` en otros sistemas.

El ejemplo calcula `stock / 7` para obtener semanas sin decimales, y `ROUND(stock / 7.0, 1)` para obtener un número con un decimal. `MAX(50 - stock, 0)` indica cuántas unidades pedir, nunca negativo porque el `MAX` elige 0 si el cálculo da un número menor. La condición `WHERE categoria = 'panadería'` filtra los productos relevantes.

Error frecuente: olvidar que la división entre enteros trunca. Si necesitas precisión, escribe al menos uno de los operandos como número flotante (`7.0`).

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
Las fechas en SQLite se guardan como texto con formato `AAAA-MM-DD`, lo que permite ordenarlas directamente. `strftime` extrae partes (mes, año, etc.), `date` permite sumar o restar días y `julianday` convierte una fecha a un número de días juliano, útil para calcular diferencias entre fechas.

En la consulta se muestra `strftime('%m/%Y', vence)` que devuelve mes/año, `date(vence, '-30 days')` que calcula una fecha 30 días antes del vencimiento y `CAST(julianday(vence) - julianday('2027-02-01') AS INTEGER)` que cuenta cuántos días hay entre `vence` y una fecha fija. El `WHERE vence < '2027-04-01'` filtra los registros próximos a expirar y `ORDER BY vence` los ordena cronológicamente.

Consejo: siempre usa el formato ISO (`AAAA-MM-DD`) al comparar fechas; de lo contrario SQLite podría interpretar cadenas de forma alfabética y dar resultados incorrectos.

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
Cuando colocas una columna dentro de una función en la cláusula `WHERE`, el motor debe evaluar esa función para cada fila, lo que impide usar índices y vuelve la consulta lenta, sobre todo con millones de registros. Es mejor dejar la columna tal cual y mover la lógica al otro lado de la comparación.

El primer `SELECT` cuenta los pedidos de enero usando `strftime('%Y-%m', fecha) = '2027-01'`; aquí SQLite tiene que aplicar `strftime` a todas las filas, sin aprovechar el índice de `fecha`. En cambio, la segunda consulta usa rangos de fechas (`fecha >= '2027-01-01' AND fecha < '2027-02-01'`), lo que permite al motor buscar directamente en el índice y obtener el resultado mucho más rápido.

Tip práctico: siempre que puedas, escribe condiciones de rango sobre la columna original en lugar de envolverla en funciones. Si necesitas transformar la columna, considera crear una columna calculada o un índice funcional, si tu motor lo soporta.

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
