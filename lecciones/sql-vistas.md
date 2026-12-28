## Una consulta con nombre
Una vista guarda una consulta y se usa como si fuera una tabla. No guarda datos: cada vez que la usas, se ejecuta.

Sirve para no repetir el mismo `JOIN` en veinte lugares.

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
Una vista también sirve para esconder. A quien hace informes le das acceso a la vista, sin las columnas que no debe ver.

Además protege de los cambios: puedes reorganizar las tablas y dejar la vista igual.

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
`CHECK` rechaza los datos que no cumplen una condición, vengan de donde vengan: tu app, otra app o alguien que escribe a mano.

Puede comparar columnas de la misma fila. Con nombre, el error se entiende.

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
Una transacción cumple cuatro cosas: se hace todo o nada, los datos quedan válidos, no se ven los cambios de otra a medio hacer y, una vez confirmada, no se pierde. En inglés forman la palabra ACID.

`SAVEPOINT` marca un punto intermedio al que puedes volver sin perder lo anterior.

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
Tu app lee `cajas = 40`, resta 10 y guarda 30. Si otra hizo lo mismo en el medio, un descuento se pierde.

Deja que la cuenta la haga la base, y que la condición esté en el mismo `UPDATE`.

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
