## El número lo pone la base
Si cada programa calcula el próximo id, dos personas a la vez pueden elegir el mismo. Déjaselo a la base: con `INTEGER PRIMARY KEY`, SQLite pone el siguiente si no lo das.

En SQL Server es `INT IDENTITY(1,1)`; en MySQL, `AUTO_INCREMENT`.

```sql tienda
INSERT INTO clientes (nombre, ciudad)
VALUES ('Eva Luna', 'Lima'), ('Iván Gil', 'Quito');

SELECT id, nombre FROM clientes
WHERE id > 5;
```
> id | nombre
> 6 | Raúl Mena
> 7 | Eva Luna
> 8 | Iván Gil

? ¿Por qué no calcular `SELECT MAX(id) + 1` y usar ese número?
+ Dos pedidos al mismo tiempo obtendrían el mismo
- Porque `MAX` es muy lento | Con la clave es instantáneo: el problema es otro.
- Porque los ids no se pueden sumar | Son números como cualquier otro.
= Funciona cuando pruebas solo y falla el día con más ventas.

## Saber cuál te tocó
Al guardar un pedido necesitas su id para guardar después sus productos. `RETURNING` devuelve la fila que se acaba de crear.

En SQL Server se escribe `OUTPUT inserted.id`, o después `SCOPE_IDENTITY()`.

```sql tienda
INSERT INTO pedidos (cliente_id, fecha, estado)
VALUES (3, '2027-03-01', 'pendiente')
RETURNING id, estado;
```
> id | estado
> 8 | pendiente

? Guardas el pedido y después buscas el de fecha más reciente para saber su id. ¿Qué puede salir mal?
+ Que otra persona haya guardado uno justo después
- Que la fecha no se haya guardado | La fecha está: puede no ser la única.
- Nada, siempre es el tuyo | En una base con más usuarios, no.
= `RETURNING` da exactamente la fila que creaste tú.

## Los huecos no importan
Si borras el pedido 5, queda un hueco. Y si una transacción se deshace, su número puede perderse. Está bien: el id es para distinguir, no para contar.

En SQLite, además, el último número puede volver a usarse si borras la última fila. Con `AUTOINCREMENT` eso no pasa nunca.

```sql tienda
CREATE TABLE turnos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL
);
INSERT INTO turnos (nombre)
VALUES ('Ana'), ('Luis'), ('Eva');

DELETE FROM turnos WHERE id = 3;
INSERT INTO turnos (nombre) VALUES ('Iván');

SELECT * FROM turnos;
```
> id | nombre
> 1 | Ana
> 2 | Luis
> 4 | Iván

? Una factura tiene que llevar números seguidos, sin huecos. ¿Usas el id?
+ No: hace falta un número aparte, controlado por el programa
- Sí, siempre es seguido | Un guardado que se deshace deja un hueco.
- Sí, si nadie borra | No alcanza: los huecos también aparecen al deshacer.
= El id es de la base; el número de factura es del negocio. Mezclarlos trae problemas.

## Qué pasa al borrar el original
Si borras un pedido que tiene productos, ¿qué hacemos con ellos? Sin decir nada, la base no te deja. Con `ON DELETE CASCADE` se borran también; con `ON DELETE SET NULL` quedan, pero sin dueño.

```sql tienda
CREATE TABLE listas (
  id INTEGER PRIMARY KEY, nombre TEXT
);
CREATE TABLE items (
  lista_id INTEGER REFERENCES listas(id)
    ON DELETE CASCADE,
  texto TEXT
);
INSERT INTO listas VALUES (1, 'Casa'), (2, 'Viaje');
INSERT INTO items VALUES
  (1, 'pan'), (1, 'sal'), (2, 'mapa');

DELETE FROM listas WHERE id = 1;
SELECT * FROM items;
```
> lista_id | texto
> 2 | mapa

? Se da de baja a un empleado y no quieres perder las ventas que hizo. ¿Qué pones?
+ `ON DELETE SET NULL`, o marcarlo como inactivo sin borrarlo
- `ON DELETE CASCADE` | Borraría todas sus ventas en el acto.
- Nada, y borrar igual | La base lo impide mientras haya ventas suyas.
= En la práctica casi nadie borra: una columna `activo` conserva la historia.

## Error típico: la cascada que se lleva todo
Una cascada puede llevar a otra: borras un cliente y con él se van sus pedidos, y con ellos sus detalles. La base no pregunta ni avisa cuántas filas fueron.

Úsala solo cuando la parte no tiene sentido sin el todo. Y antes de borrar, cuenta.

```sql tienda
SELECT c.nombre,
  COUNT(DISTINCT p.id) AS pedidos,
  COUNT(d.producto_id) AS detalles
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
LEFT JOIN detalles d ON d.pedido_id = p.id
WHERE c.id = 1
GROUP BY c.id, c.nombre;
```
> nombre | pedidos | detalles
> Ana Torres | 3 | 6

? ¿En cuál de estos casos la cascada es buena idea?
+ Al borrar un pedido, borrar sus renglones
- Al borrar un producto, borrar los pedidos que lo tienen | Desaparecerían ventas que sí ocurrieron.
- Al borrar una ciudad, borrar a sus clientes | Los clientes existen aunque la ciudad salga de la lista.
= Un renglón no es nada sin su pedido. Un cliente, sin su ciudad, sigue siendo un cliente.
