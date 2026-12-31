## El número lo pone la base
Imagina una cola donde el cajero asigna el número de turno. Si cada cliente eligiera su propio número, habría colisiones. Al delegar esta tarea a la base de datos, garantizas que cada fila reciba un identificador único y secuencial sin intervención manual.

En el ejemplo, insertamos dos clientes en la tabla `clientes` sin especificar su `id`. La base de datos asigna automáticamente los siguientes números disponibles. Luego, la consulta `SELECT` recupera solo los registros cuyo `id` sea mayor que 5, demostrando que el sistema ha gestionado la numeración por detrás.

Evita intentar calcular el siguiente id manualmente en tu aplicación. Confía en las restricciones de clave primaria como `INTEGER PRIMARY KEY` en SQLite o `AUTO_INCREMENT` en MySQL para asegurar la integridad de los datos ante múltiples conexiones.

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
Después de guardar un registro, a menudo necesitas su id inmediato para crear registros relacionados, como los productos de un pedido. Sin saber cuál fue el último insertado, no podrías vincular correctamente las tablas hijas con sus padres.

El código muestra un `INSERT` en la tabla `pedidos` que incluye la cláusula `RETURNING id, estado`. Esto hace que la operación no solo guarde el pedido del cliente 3, sino que también devuelva directamente el nuevo `id` generado y su estado inicial, listo para usarse en la siguiente consulta.

No asumas que el último id insertado es simplemente el máximo de la tabla, ya que otros procesos podrían haber insertado registros entre tu consulta y tu inserción. Usa siempre `RETURNING` o funciones equivalentes para obtener el id exacto de tu operación específica.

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
Los identificadores no son contadores perfectos; son etiquetas únicas. Si borras un registro, ese número no se reutiliza necesariamente, dejando un hueco en la secuencia. Esto es normal y no afecta la funcionalidad, ya que el id sirve para identificar, no para enumerar visualmente.

En el ejemplo, creamos la tabla `turnos` con `AUTOINCREMENT`, insertamos tres nombres y luego borramos el de `Eva` (id 3). Al insertar `Iván`, este recibe el id 4, no el 3. La consulta final muestra que la secuencia continúa ascendente, confirmando que el hueco permanece y el nuevo registro no reutiliza el número anterior.

No intentes reemplazar ids existentes ni asumas que los números serán consecutivos sin huecos. Si necesitas una secuencia estricta que nunca repita números, usa `AUTOINCREMENT` en SQLite, pero recuerda que esto impide la reutilización de ids liberados.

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
Cuando eliminas un registro principal, debes definir qué sucede con los registros que dependen de él. La opción `ON DELETE CASCADE` elimina automáticamente los hijos, mientras que `ON DELETE SET NULL` conserva los hijos pero elimina su referencia al padre, dejándolos huérfanos.

El código define la tabla `items` con una referencia a `listas` usando `ON DELETE CASCADE`. Al borrar la lista con `id` 1, los items `pan` y `sal` desaparecen automáticamente. La consulta final a `items` muestra que solo queda el item `mapa`, que pertenecía a la lista 2, confirmando el efecto en cascada.

Usa `CASCADE` solo cuando los datos hijos no tengan sentido sin el padre. Si necesitas conservar el historial, considera `SET NULL` en lugar de borrar todo. Verifica siempre el comportamiento de borrado antes de aplicar estas restricciones en producción.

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
Las cascadas pueden encadenarse: borrar un cliente elimina sus pedidos, y estos eliminan sus detalles. La base de datos ejecuta todo este proceso sin avisar ni permitir cancelación parcial, lo que puede resultar en la pérdida masiva de datos si no se planifica bien.

El ejemplo muestra una consulta que cuenta los `pedidos` y `detalles` asociados a un cliente específico antes de borrarlo. Al usar `LEFT JOIN` y `COUNT`, puedes visualizar el impacto total de la eliminación. Esto te permite decidir si realmente quieres borrar el cliente o si es mejor desactivarlo o reasignar sus datos.

Nunca ejecutes un borrado en cascada sin antes verificar el volumen de datos afectados. Implementa lógica en tu aplicación para contar las filas dependientes y solicitar confirmación al usuario si la cantidad es significativa, evitando así la pérdida accidental de información crítica.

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
