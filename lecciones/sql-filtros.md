## Varias condiciones
`AND` pide que se cumplan las dos; `OR`, que se cumpla alguna. Si los mezclas, `AND` va primero, igual que la multiplicación.

Cuando haya de los dos, pon paréntesis. Aunque no hagan falta, se entiende mejor.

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
`IN` es un atajo para varios `OR` con la misma columna. `BETWEEN` pide que esté entre dos valores, con los dos incluidos.

Las fechas con formato año-mes-día se comparan bien, porque el orden del texto y el del tiempo coinciden.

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
`LIKE` compara con un patrón. `%` es cualquier cantidad de caracteres y `_`, uno solo.

`'%pan%'` lo busca en cualquier lugar. Es cómodo, pero en una tabla grande es lento: tiene que leer todas las filas.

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
`NULL` quiere decir «no hay dato». No es cero ni un texto vacío, y no es igual a nada. Se pregunta con `IS NULL` o `IS NOT NULL`.

`COALESCE` devuelve el primer valor que no sea `NULL`. En SQL Server vas a ver también `ISNULL`.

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
Una condición con `<>` parece decir «todos los demás», pero deja afuera las filas con `NULL`: de ellas no se sabe si son distintas.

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
