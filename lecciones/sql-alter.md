## Agregar una columna
Una tabla en uso cambia con `ALTER TABLE`, sin perder sus datos. Las filas que ya existían reciben el valor de `DEFAULT`, o `NULL` si no hay.

```sql tienda
ALTER TABLE clientes
ADD COLUMN puntos INTEGER NOT NULL DEFAULT 0;

UPDATE clientes SET puntos = 100
WHERE ciudad = 'Lima';

SELECT nombre, puntos FROM clientes
ORDER BY id LIMIT 3;
```
> nombre | puntos
> Ana Torres | 100
> Luis Vega | 0
> Marta Ríos | 100

? ¿Qué pasa si la agregas con `NOT NULL` y sin `DEFAULT`?
+ Da un error: no sabe qué poner en las filas que ya están
- Las llena con 0 | No inventa un valor.
- Las deja en `NULL` | Es justo lo que `NOT NULL` prohíbe.
= En SQL Server se escribe `ADD puntos INT …`, sin la palabra `COLUMN`.

## Cambiar nombres
`RENAME COLUMN` y `RENAME TO` cambian el nombre de una columna o de la tabla. Los datos quedan igual.

El que se rompe es el código que usaba el nombre anterior: búscalo antes.

```sql tienda
ALTER TABLE clientes
RENAME COLUMN correo TO email;

ALTER TABLE productos RENAME TO articulos;

SELECT email FROM clientes WHERE id = 1;
SELECT COUNT(*) AS cuantos FROM articulos;
```
> email
> ana@mail.com
> cuantos
> 8

? Una app en producción usa la columna `correo`. ¿Cuál es la forma segura de cambiarla?
+ Agregar `email`, copiar los datos, pasar la app y al final borrar `correo`
- Renombrarla de noche | La app fallará igual hasta que se actualice.
- Renombrarla y avisar | El aviso no evita los errores del medio.
= Se llama «expandir y contraer»: durante un tiempo conviven las dos.

## Pasar datos a una columna nueva
Muchas veces el cambio incluye mover datos. Primero la columna, después un `UPDATE` que la llena a partir de las otras.

```sql tienda
ALTER TABLE clientes ADD COLUMN apellido TEXT;

UPDATE clientes
SET apellido = SUBSTR(nombre, INSTR(nombre, ' ') + 1),
    nombre = SUBSTR(nombre, 1, INSTR(nombre, ' ') - 1);

SELECT nombre, apellido FROM clientes
ORDER BY apellido LIMIT 3;
```
> nombre | apellido
> Raúl | Mena
> Julia | Paz
> Marta | Ríos

?? `nombre` cambia en el mismo `UPDATE`. ¿Por qué `apellido` sale bien?
+ Todas las cuentas usan los valores de antes del cambio
- Porque está escrito primero | Al revés daría lo mismo.
- Fue suerte | Es una regla del `UPDATE`.
= En JavaScript habría que guardar el original en una variable. SQL lo hace solo.

## Quitar
`DROP COLUMN` borra una columna y `DROP TABLE`, la tabla entera, con todos sus datos. No hay papelera.

`IF EXISTS` evita el error si ya no estaba, y sirve para poder ejecutar el mismo archivo dos veces.

```sql tienda
ALTER TABLE clientes DROP COLUMN ciudad;
SELECT * FROM clientes WHERE id = 1;

DROP TABLE IF EXISTS detalles;
DROP TABLE IF EXISTS no_existe;
SELECT name FROM sqlite_master
WHERE type = 'table' ORDER BY name;
```
> id | nombre | correo
> 1 | Ana Torres | ana@mail.com
> name
> clientes
> pedidos
> productos

? ¿Por qué se borró `detalles` y no `pedidos`?
+ `detalles` apunta a `pedidos`, y no al revés
- Es más pequeña | El tamaño no importa: importa quién depende de quién.
- `pedidos` no se puede borrar nunca | Se puede, después de quitar lo que la usa.
= Se crea de la que no depende de nadie hacia las demás, y se borra en el orden contrario.

## Error típico: cambiar a mano
Un cambio hecho directamente en la base de producción no queda escrito en ningún lado. La de pruebas y la de tu compañero quedan distintas, y nadie sabe por qué.

Cada cambio va en un archivo numerado, dentro del repositorio. Se llaman migraciones, y se ejecutan en orden, una sola vez.

```sql fijo
-- 003_puntos_de_clientes.sql
BEGIN;

ALTER TABLE clientes
ADD COLUMN puntos INTEGER NOT NULL DEFAULT 0;

INSERT INTO migraciones (numero, fecha)
VALUES (3, '2027-02-20');

COMMIT;
```

? Una migración ya aplicada tenía un error. ¿Qué haces?
+ Escribo otra que lo corrija
- Corrijo el archivo | Las bases donde ya se ejecutó no se enteran.
- Borro el archivo | Las bases nuevas quedarían sin ese cambio.
= Herramientas como Flyway, Prisma o Knex llevan la cuenta por ti.
