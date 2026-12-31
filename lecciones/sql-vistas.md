## Una consulta con nombre
Una vista funciona como una receta que guardas para no volver a escribir los pasos cada vez que cocinas. En vez de repetir el mismo `JOIN` veinte veces, la defines una sola vez y la llamas como si fuera una tabla. El código `CREATE VIEW ventas AS SELECT … FROM pedidos … GROUP BY p.id;` crea esa receta, y después `SELECT * FROM ventas WHERE total > 30;` la usa para obtener solo los pedidos cuyo total supera 30.

El beneficio principal es evitar la duplicación de lógica y reducir errores. Cuando la tabla subyacente cambia, la vista se actualiza automáticamente, lo que mantiene la consistencia sin tocar el código que la consume. Consejo: no confundas la vista con una tabla física; si cambias los datos subyacentes, la vista refleja esos cambios automáticamente.

```sql tienda
CREATE VIEW ventas AS
SELECT p.id AS pedido, c.nombre AS cliente,
  SUM(d.cantidad * d.precio) AS total
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
JOIN detalles d ON d.pedido_id = p.id
WHERE p.estado <> 'cancelado'
GROUP BY p.id;

SELECT * FROM ventas WHERE total > 30;
```
> pedido | cliente | total
> 3 | Ana Torres | 38
> 5 | Pedro Sosa | 48
> 7 | Ana Torres | 52

? Llega un pedido nuevo. ¿Qué hay que hacer con la vista?
+ Nada: la próxima consulta ya lo incluye
- Volver a crearla | No guarda datos, solo la consulta.
- Un `INSERT` en la vista | Los datos van en las tablas de verdad.
= Si mañana cambia cómo se calcula el total, se cambia en un solo lugar.

## Mostrar solo una parte
Imagina una vitrina que muestra solo lo que el cliente debe ver; la vista `clientes_publico` oculta columnas confidenciales y protege la estructura interna. El `CREATE VIEW clientes_publico AS SELECT id, nombre, ciudad, correo IS NOT NULL AS tiene_correo FROM clientes;` define esa vista y `SELECT * FROM clientes_publico LIMIT 3;` muestra los primeros tres registros.

Al dar permisos, otorga acceso a la vista y no a la tabla original, así mantienes la seguridad y la independencia de la lógica de negocio. Un error común es olvidar revocar los permisos sobre la tabla base, lo que permitiría a usuarios ver datos sensibles. Tip: revisa los privilegios con `GRANT` y `REVOKE` para asegurar que solo la vista sea accesible.

```sql tienda
CREATE VIEW clientes_publico AS
SELECT id, nombre, ciudad,
  correo IS NOT NULL AS tiene_correo
FROM clientes;

SELECT * FROM clientes_publico LIMIT 3;
```
> id | nombre | ciudad | tiene_correo
> 1 | Ana Torres | Lima | 1
> 2 | Luis Vega | Quito | 0
> 3 | Marta Ríos | Lima | 1

? Una vista usa otra vista, que usa otra más. ¿Qué problema puede traer?
+ Una consulta que parece simple esconde un trabajo enorme
- La base solo permite un nivel | Permite muchos, y por eso ocurre.
- Los datos se duplican | Ninguna vista guarda datos.
= Dos niveles suelen alcanzar. Cuando algo sea lento, mira qué hay detrás.

## Reglas que cuida la base
`CHECK` es una regla que la base aplica antes de aceptar cualquier fila. Si la condición no se cumple, la operación falla. En el ejemplo, `CHECK (descuento BETWEEN 1 AND 90)` garantiza que el descuento esté entre 1 y 90, y `CHECK (desde <= hasta)` asegura que la fecha de inicio no sea posterior a la fecha de fin.

El código muestra cómo se definen dos restricciones con nombres claros: `descuento_posible` y `fechas_en_orden`. Cuando intentas insertar una fila con descuento 95 o fechas en orden inverso, la base rechaza la operación y no se inserta la fila.

Tip: al usar `INSERT OR IGNORE`, la base ignora la fila sin mostrar error; si quieres saber por qué falló, usa `INSERT` normal y revisa el mensaje de error. Evita usar `OR IGNORE` a menos que realmente quieras suprimir el error.

```sql tienda
CREATE TABLE ofertas (
  producto_id INTEGER REFERENCES productos(id),
  desde TEXT NOT NULL,
  hasta TEXT NOT NULL,
  descuento INTEGER NOT NULL,
  CONSTRAINT descuento_posible
    CHECK (descuento BETWEEN 1 AND 90),
  CONSTRAINT fechas_en_orden CHECK (desde <= hasta)
);
INSERT INTO ofertas
VALUES (1, '2027-03-01', '2027-03-15', 20);
INSERT OR IGNORE INTO ofertas
VALUES (1, '2027-03-15', '2027-03-01', 20);
INSERT OR IGNORE INTO ofertas
VALUES (1, '2027-04-01', '2027-04-02', 95);

SELECT * FROM ofertas;
```
> producto_id | desde | hasta | descuento
> 1 | 2027-03-01 | 2027-03-15 | 20

? Tu app ya revisa el descuento. ¿Para qué repetirlo en la base?
+ La app no es la única que escribe, y puede tener un error
- Para que sea más rápido | Agrega una comprobación: no acelera nada.
- No hace falta | Hasta que alguien carga datos por otro lado.
= La app revisa para explicarle bien el error a la persona. La base, para que el dato malo no entre nunca.

## Transacciones, más de cerca
Una transacción garantiza que un conjunto de cambios se aplique de forma atómica. El bloque `BEGIN; … COMMIT;` asegura que todas las actualizaciones se confirmen juntas o se reviertan si algo falla. `SAVEPOINT antes; … ROLLBACK TO antes;` permite deshacer parte de la transacción sin perder lo anterior.

El ejemplo resta 10 cajas de `P100`, luego crea un punto de guardado, intenta poner todas las cajas a cero y revierte a ese punto, dejando el decremento inicial intacto. Al final, `COMMIT;` confirma los cambios que permanecen.

Práctica: siempre coloca `COMMIT;` solo cuando estés seguro de que la operación es correcta. Un error frecuente es olvidar `COMMIT;`, lo que deja la transacción abierta y bloquea la tabla.

```sql deposito
BEGIN;
UPDATE pallets SET cajas = cajas - 10
WHERE codigo = 'P100';

SAVEPOINT antes;
UPDATE pallets SET cajas = 0;
ROLLBACK TO antes;

COMMIT;

SELECT codigo, cajas FROM pallets
WHERE codigo IN ('P100', 'P104')
ORDER BY codigo;
```
> codigo | cajas
> P100 | 30
> P104 | 12

? Dos personas descuentan del mismo pallet a la vez. ¿Qué hace la base?
+ Una espera a que la otra termine
- Las dos escriben juntas | Se perdería uno de los descuentos.
- Rechaza a las dos | Solo si se bloquean entre sí, cancela a una.
= Por eso las transacciones tienen que ser cortas: mientras dura una, las demás esperan.

## Error típico: leer, calcular y escribir
El patrón “leer, calcular y escribir” puede provocar pérdida de datos cuando dos procesos compiten. En el ejemplo, cada `UPDATE` resta 10 solo si `cajas >= 10`, pero si dos procesos hacen la misma operación simultáneamente, uno puede sobreescribir el resultado del otro.

La solución es dejar que la base haga la resta en una sola instrucción: `UPDATE pallets SET cajas = cajas - 10 WHERE codigo = 'P104' AND cajas >= 10;`. Así la condición se evalúa en el mismo paso que la actualización, evitando la carrera.

Consejo: evita leer el valor, modificarlo en la aplicación y volver a escribirlo. Usa siempre `UPDATE` con la condición dentro de la misma sentencia para garantizar la atomicidad.

```sql deposito
-- en lugar de: SET cajas = 30
UPDATE pallets SET cajas = cajas - 10
WHERE codigo = 'P104' AND cajas >= 10;
SELECT changes() AS cambiadas;

UPDATE pallets SET cajas = cajas - 10
WHERE codigo = 'P104' AND cajas >= 10;
SELECT changes() AS cambiadas;
```
> cambiadas
> 1
> cambiadas
> 0

?? ¿Qué significa que la segunda vez dé 0?
+ Ya no había 10 cajas, y no se cambió nada
- Hubo un error | No es un error: ninguna fila cumplía la condición.
- El pallet se borró | Sigue ahí, con 2 cajas.
= Tu app mira cuántas filas cambiaron: si son 0, avisa que no alcanza el stock.
