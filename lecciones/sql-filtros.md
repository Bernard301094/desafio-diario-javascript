## Varias condiciones
`AND` y `OR` son como señales de tráfico: `AND` exige que todas las condiciones se cumplan, mientras que `OR` basta con una. En la lógica de SQL, `AND` tiene prioridad, igual que la multiplicación antes que la suma, por eso se evalúa primero.

En el ejemplo se seleccionan `nombre`, `categoria` y `precio` de `productos`. La cláusula `WHERE` usa paréntesis para agrupar `(categoria = 'bebidas' OR categoria = 'panadería')` y después `AND precio < 10`. Así se obtienen bebidas o panes cuyo precio sea menor a diez.

Consejo: siempre agrupa condiciones mixtas con paréntesis, aunque el orden de precedencia sea correcto; evita errores de interpretación y facilita la lectura a otros programadores.

```sql tienda
SELECT nombre, categoria, precio
FROM productos
WHERE (categoria = 'bebidas' OR categoria = 'panadería')
  AND precio < 10;
```
> nombre | categoria | precio
> Té verde | bebidas | 8
> Pan integral | panadería | 5
> Galletas | panadería | 6

?? ¿Qué cambia si quitas los paréntesis?
+ Aparece también el Café, que cuesta 12
- Nada | Sin ellos, el precio solo se compara en panadería.
- Da un error | Es válido, y por eso cuesta notarlo.
= Se leería: bebidas, a cualquier precio, o panadería de menos de 10.

## Listas y rangos
`IN` funciona como una lista de opciones, evitando escribir varios `OR` repetidos. `BETWEEN` indica un rango inclusivo, similar a decir “entre 5 y 10, inclusive”.

El código pide `id`, `fecha` y `estado` de `pedidos` donde `estado` está en la lista `('entregado','pendiente')` y la `fecha` está entre `'2027-02-01'` y `'2027-02-11'`. Como las fechas están en formato `YYYY-MM-DD`, la comparación textual coincide con la cronológica.

Tip: usa `BETWEEN` solo cuando ambos extremos son inclusivos; si necesitas excluir uno, combina `>=` y `<` para mayor claridad y evitar sorpresas.

```sql tienda
SELECT id, fecha, estado
FROM pedidos
WHERE estado IN ('entregado', 'pendiente')
  AND fecha BETWEEN '2027-02-01' AND '2027-02-11';
```
> id | fecha | estado
> 5 | 2027-02-10 | entregado
> 6 | 2027-02-11 | pendiente

? La columna guarda también la hora: `2027-02-28 15:30`. ¿Qué pasa con `BETWEEN '2027-02-01' AND '2027-02-28'`?
+ Se pierde casi todo el día 28
- Funciona igual | El final es el 28 a las 00:00, y las 15:30 vienen después.
- Incluye marzo | Queda corto, no largo.
= Con horas, usa `fecha >= '2027-02-01' AND fecha < '2027-03-01'`.

## Buscar por una parte
`LIKE` busca patrones dentro de texto. El comodín `%` representa cualquier cadena (incluso vacía) y `_` solo un carácter. Es útil para encontrar palabras parciales, pero puede ser costoso en tablas grandes porque obliga a escanear todas las filas.

En la consulta se selecciona `nombre` de `productos` donde el nombre contiene `te` (`'%te%'`) o coincide con una cadena de cuatro caracteres que empiece con `M` (`'M___'`). El primer patrón busca en cualquier posición, el segundo fija la longitud y la posición inicial.

Evita usar `%` al inicio del patrón en bases de datos con muchos registros; si es posible, coloca el comodín al final o crea índices de texto completo para mejorar el rendimiento.

```sql tienda
SELECT nombre
FROM productos
WHERE nombre LIKE '%te%'
   OR nombre LIKE 'M___';
```
> nombre
> Pan integral
> Miel
> Aceite
> Chocolate

?? El Té verde no aparece. ¿Por qué?
+ Para la base, `é` y `e` son letras distintas
- `LIKE` distingue mayúsculas | En SQLite no las distingue, pero las tildes sí.
- Porque «Té» está al principio | El `%` también acepta que no haya nada delante.
= En SQL Server depende de cómo se configuró la base: algunas ignoran las tildes.

## Lo que no se sabe
`NULL` representa la ausencia de valor, no es cero ni cadena vacía. Por eso no se compara con `=`; se usa `IS NULL` o `IS NOT NULL`. La función `COALESCE` devuelve el primer argumento que no sea `NULL`, útil para sustituir valores faltantes.

El ejemplo muestra `nombre` y, si `correo` es `NULL`, reemplaza ese valor por `'sin correo'` usando `COALESCE`. La cláusula `WHERE ciudad <> 'Lima'` filtra las filas cuya ciudad es distinta de Lima, pero no afecta a los `NULL` de `ciudad`.

Cuidado: nunca mezcles `=` o `<>` con columnas que pueden ser `NULL`; siempre verifica con `IS NULL` cuando necesites incluir o excluir esos casos.

```sql tienda
SELECT nombre, COALESCE(correo, 'sin correo') AS contacto
FROM clientes
WHERE ciudad <> 'Lima';
```
> nombre | contacto
> Luis Vega | sin correo
> Pedro Sosa | pedro@mail.com
> Julia Paz | julia@mail.com
> Raúl Mena | sin correo

? ¿Cuántas filas da `SELECT * FROM clientes WHERE correo = NULL`?
+ Ninguna
- Dos, las que no tienen correo | Esas se encuentran con `IS NULL`.
- Un error | Es válido: por eso puede pasar semanas sin que nadie lo note.
= Comparar con lo desconocido da «no se sabe», y `WHERE` solo deja pasar lo que es cierto.

## Error típico: los NULL que se escapan
Una condición con `<>` parece decir “todos los demás”, pero los registros cuyo valor es `NULL` quedan fuera porque no se sabe si son diferentes o iguales. Por eso es común combinar la comparación con una verificación de `NULL`.

En la consulta se buscan clientes cuyo `correo` no sea `'ana@mail.com'`. Como los `NULL` no cumplen `<>`, se añade `OR correo IS NULL` para incluir también a los clientes sin correo registrado. Así la lista es completa.

Error típico: olvidar el `OR ... IS NULL` y perder filas. Recuerda siempre pensar si la columna puede contener `NULL` y, de ser así, añadir la condición explícita para manejarlos.

```sql tienda
SELECT nombre
FROM clientes
WHERE correo <> 'ana@mail.com'
   OR correo IS NULL;
```
> nombre
> Luis Vega
> Marta Ríos
> Pedro Sosa
> Julia Paz
> Raúl Mena

?? ¿Cuántos clientes aparecen si quitas la última línea?
+ Tres: se van Luis y Raúl
- Cinco, los mismos | Luis y Raúl no tienen correo, y sin esa línea no pasan.
- Ninguno | Los que tienen otro correo sí cumplen la condición.
= Si una columna puede ser `NULL`, decide qué hacer con esas filas y escríbelo.
