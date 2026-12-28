## Agregar filas
`INSERT INTO` nombra la tabla y las columnas; `VALUES`, los datos en ese mismo orden. Con una coma agregas varias filas.

Nombra siempre las columnas. Si no, el día que la tabla tenga una más, tu código deja de funcionar.

```sql tienda
INSERT INTO productos (nombre, categoria, precio, stock)
VALUES
  ('Avena', 'despensa', 7, 20),
  ('Jugo', 'bebidas', 5, 15);

SELECT id, nombre, precio
FROM productos
WHERE id > 7;
```
> id | nombre | precio
> 8 | Chocolate | 9
> 9 | Avena | 7
> 10 | Jugo | 5

?? ¿De dónde salió el `id` 9?
+ Lo asignó la base, porque es la clave primaria
- Es la posición de la fila en la tabla | Una tabla no tiene posiciones. Si borras una fila, los demás `id` no cambian.
- Hay que escribirlo antes | Puedes, pero si no lo das lo elige ella y no se repite.
= En SQL Server se consigue declarando la columna con `IDENTITY`.

## Cambiar filas
`UPDATE` dice la tabla, `SET` qué cambia y `WHERE` en qué filas. El valor nuevo puede usar el anterior.

```sql deposito
UPDATE pallets
SET cajas = cajas - 10, ubicacion = 'C-01'
WHERE codigo = 'P105';

SELECT codigo, cajas, ubicacion
FROM pallets
WHERE producto = 'Shampoo';
```
> codigo | cajas | ubicacion
> P103 | 36 | B-01
> P105 | 38 | C-01

? Dos personas descuentan 10 cajas al mismo tiempo. ¿Qué es más seguro?
+ `SET cajas = cajas - 10`
- Leer las cajas, restar en el programa y guardar el resultado | Las dos leen 48 y guardan 38: se pierde una salida.
- Es igual | Cambia quién hace la cuenta, y cuándo.
= La base hace la cuenta con el valor de ese instante, sin nadie en el medio.

## Borrar filas
`DELETE FROM` borra las filas que cumplen el `WHERE`. No hay papelera.

La base también cuida los vínculos: no deja borrar un pedido que todavía tiene detalles. Primero lo que depende, después lo principal.

```sql tienda
DELETE FROM detalles WHERE pedido_id = 4;
DELETE FROM pedidos WHERE id = 4;

SELECT COUNT(*) AS quedan FROM pedidos;
```
> quedan
> 6

? Intentas borrar un cliente que tiene pedidos y la base no te deja. ¿Qué te está evitando?
+ Pedidos que apuntan a un cliente que ya no existe
- Que la tabla de clientes quede vacía | Puede quedar vacía sin problema.
- Que borres sin contraseña | Los permisos son otra cosa; esto es el vínculo entre las tablas.
= Muchas veces lo mejor es no borrar: una columna `activo` conserva la historia.

## O todo, o nada
Mover mercadería son dos cambios: sale de un lugar y entra en otro. Si la luz se corta en el medio, falta uno.

Entre `BEGIN` y `COMMIT` los cambios son uno solo. Con `ROLLBACK` vuelves al principio, como si nada hubiera pasado.

```sql deposito
BEGIN;
UPDATE pallets SET cajas = cajas - 5 WHERE codigo = 'P100';
UPDATE pallets SET cajas = cajas + 5 WHERE codigo = 'P101';
ROLLBACK;

SELECT codigo, cajas
FROM pallets
WHERE codigo IN ('P100', 'P101');
```
> codigo | cajas
> P100 | 40
> P101 | 24

?? ¿Qué habría que cambiar para que el traspaso quede hecho?
+ `ROLLBACK` por `COMMIT`
- Quitar `BEGIN` | Sin él, cada cambio queda firme por separado, y `ROLLBACK` da un error.
- Nada | `ROLLBACK` deshizo los dos cambios: los números son los de antes.
= En SQL Server empieza con `BEGIN TRANSACTION`. Lo demás es igual.

## Error típico: olvidar el WHERE
`UPDATE productos SET precio = 5` cambia todos los precios, sin preguntar. Es el accidente más famoso de SQL.

La costumbre que te salva: escribe primero un `SELECT` con ese `WHERE`, mira las filas y solo entonces cámbialo por `UPDATE` o `DELETE`.

```sql tienda
-- 1. Miro qué filas voy a tocar
SELECT id, nombre, precio
FROM productos
WHERE categoria = 'panadería';

-- 2. Son las que quiero: ahora sí
UPDATE productos
SET precio = precio + 1
WHERE categoria = 'panadería';
```
> id | nombre | precio
> 3 | Pan integral | 5
> 6 | Galletas | 6

? Vas a corregir datos en la base de producción. ¿Qué haces además?
+ Abro una transacción y miro cuántas filas cambió antes del `COMMIT`
- Lo hago de noche | Con menos gente, pero el error sería el mismo.
- Pruebo directamente: después lo arreglo | Sin una copia, los valores anteriores ya no están en ningún lado.
= Si esperabas 2 filas y dice 5000, `ROLLBACK` y aquí no pasó nada.
