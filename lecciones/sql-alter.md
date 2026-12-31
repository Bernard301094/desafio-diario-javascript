## Agregar una columna
Imagina que tienes una hoja de cálculo y necesitas añadir una nueva columna para registrar puntos. En SQL, usamos `ALTER TABLE` para hacer esto sin borrar las filas que ya existen. Es como ampliar una carpeta sin vaciarla.

En el ejemplo, agregamos la columna `puntos` a la tabla `clientes` con un valor inicial de cero. Luego, usamos `UPDATE` para asignar cien puntos específicamente a los clientes de Lima. Finalmente, seleccionamos el nombre y los puntos de los tres primeros registros para verificar el cambio.

Recuerda que si agregas una columna con `NOT NULL`, debes indicar un `DEFAULT`. Si olvidas el valor por defecto, la base de datos podría rechazar la operación o llenar las filas antiguas con nulos, lo cual puede causar errores en tu aplicación.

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
Renombrar es útil cuando la nomenclatura inicial no era la mejor. `RENAME COLUMN` cambia el nombre de un campo y `RENAME TO` cambia el de la tabla completa. Los datos internos permanecen intactos, solo cambia la etiqueta que usamos para referirnos a ellos.

Aquí cambiamos `correo` por `email` en la tabla `clientes` y renombramos la tabla `productos` a `articulos`. Después, ejecutamos consultas que usan los nuevos nombres para confirmar que el sistema ya no reconoce los anteriores y que los datos siguen accesibles.

El mayor riesgo al renombrar es romper el código de tu aplicación que aún usa el nombre antiguo. Antes de ejecutar este comando, busca en tu proyecto todas las referencias a `correo` o `productos` y actualízalas para evitar fallos en tiempo de ejecución.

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
A veces necesitas reorganizar la información, como separar el nombre y el apellido en una sola columna. Primero creamos el nuevo espacio vacío con `ALTER TABLE` y luego usamos `UPDATE` para mover los datos desde la columna original hacia la nueva.

En el código, añadimos la columna `apellido`. Luego, usamos funciones como `SUBSTR` e `INSTR` para cortar el texto de `nombre` en dos partes: la primera parte se queda en `nombre` y la segunda se mueve a `apellido`. La consulta final muestra cómo se separaron los datos correctamente.

Al mover datos con `UPDATE`, ten cuidado con los registros que no tengan un espacio en el texto. Si `INSTR` no encuentra un espacio, la función puede devolver resultados inesperados. Siempre revisa los datos atípicos antes de ejecutar una transformación masiva.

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
Eliminar elementos libera espacio y simplifica el esquema, pero es una acción irreversible. `DROP COLUMN` quita un campo y `DROP TABLE` borra la tabla completa con todos sus registros. No existe una papelera de reciclaje en SQL para estos casos.

Primero eliminamos la columna `ciudad` de `clientes`. Luego, usamos `DROP TABLE IF EXISTS` para borrar la tabla `detalles` y una tabla inexistente llamada `no_existe`. La última consulta lista las tablas restantes en la base de datos para confirmar que `detalles` ya no aparece.

Usa siempre `IF EXISTS` al borrar tablas para evitar errores si la tabla ya fue eliminada previamente. Esto es especialmente útil en scripts de limpieza o migraciones que podrían ejecutarse más de una vez sin causar interrupciones en el proceso.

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
Hacer cambios directamente en la base de datos de producción es peligroso porque no queda registro de qué se modificó. Esto crea desajustes entre tu equipo y la base de datos de pruebas. Las migraciones son archivos de código que documentan y aplican cada cambio en orden.

El ejemplo muestra un archivo de migración numerado, `003_puntos_de_clientes.sql`. Dentro, usamos `BEGIN` y `COMMIT` para agrupar las acciones. Añadimos la columna `puntos` y registramos la operación en la tabla `migraciones` para saber que este paso ya se completó.

Nunca edites la base de datos manualmente en producción. Cada cambio debe estar en un archivo de migración dentro del repositorio de código. Esto permite que cualquier miembro del equipo pueda reconstruir la base de datos desde cero y mantener la consistencia del proyecto.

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
