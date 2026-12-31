## Agregar filas
Imagina que `INSERT` es como llenar formularios de alta. Escribes el nombre de la tabla y las columnas específicas donde quieres meter los datos. Es la forma de dar de entrada nuevos elementos en tu sistema.

En el ejemplo, se agregan dos productos: Avena y Jugo. Se especifican nombre, categoría, precio y stock. Al final, un SELECT muestra los nuevos registros para confirmar que la inserción fue correcta y los datos están bien ubicados.

Siempre lista las columnas explícitamente. Si dejas el nombre de la tabla vacío o olvidas una columna, el orden de los valores puede desajustarse y guardar datos en el lugar equivocado.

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
Pensar en `UPDATE` como editar un documento existente. Primero indicas qué tabla tocar, luego con `SET` defines el nuevo valor y con `WHERE` precisas exactamente qué filas deben cambiar. Sin el WHERE, cambiarías todo.

Aquí se actualiza el pallet P105: se le restan 10 cajas y se cambia su ubicación a C-01. Después, un SELECT verifica el estado de los pallets que contienen Shampoo para asegurar que el cambio se aplicó solo donde debía.

Cuidado con los cálculos en `SET`. Puedes usar la columna misma (como `cajas - 10`) para modificar valores dinámicamente. Verifica siempre con un SELECT antes de ejecutar el UPDATE en producción.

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
Borrar con `DELETE` es definitivo, no hay papelera de reciclaje. Es como arrancar una página de un libro. Debes tener certeza absoluta de que quieres eliminar esos registros, ya que no se pueden recuperar fácilmente.

El ejemplo borra primero los detalles del pedido 4 y luego el pedido principal. Esto respeta la integridad referencial: no puedes borrar un padre si aún tiene hijos. El SELECT final cuenta cuántos pedidos quedan para validar la limpieza.

Respeta el orden de borrado: elimina primero las tablas hijas (detalles) y luego las principales (pedidos). Si intentas borrar el pedido primero, la base de datos te bloqueará la operación por las restricciones de integridad.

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
Una transacción es como un paquete indivisible. Todo lo que hagas entre `BEGIN` y `COMMIT` se aplica a la vez o no se aplica nada. Es vital para operaciones que dependen de varias acciones encadenadas.

Se intenta mover 5 cajas del pallet P100 al P101. Se inicia la transacción, se hacen los dos UPDATE y luego se ejecuta `ROLLBACK`. Al final, el SELECT muestra que las cantidades volvieron a su estado original, como si nada hubiera pasado.

Usa `ROLLBACK` cuando algo sale mal o para practicar sin miedo. En producción, solo usa `COMMIT` cuando estés seguro de que todas las partes de la operación fueron exitosas y consistentes.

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
Olvidar el `WHERE` en un UPDATE o DELETE es el error más peligroso. Es como pintar toda la pared cuando solo querías una esquina. Afecta a todas las filas de la tabla y puede destruir datos críticos en segundos.

La estrategia segura es dos pasos: primero un SELECT con la condición para ver qué filas se tocarán. Si el resultado es correcto, copias esa misma condición al UPDATE. En el ejemplo, se verifica la categoría panadería antes de subir el precio.

Haz de la costumbre escribir el SELECT antes del UPDATE o DELETE. Nunca ejecutes una modificación sin haber validado visualmente qué registros cumplirán la condición. Es tu mejor seguro contra accidentes de datos.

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
