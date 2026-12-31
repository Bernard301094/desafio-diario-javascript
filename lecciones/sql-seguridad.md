## No todos pueden todo
Imagina una oficina donde cada empleado tiene una llave que solo abre su propia puerta. En SQL, cada persona o programa entra con un usuario específico. Así, si una clave se roba o hay un error, el daño se limita a lo que ese usuario puede tocar.

El código crea un login llamado informes con una contraseña y luego un usuario asociado. Después, la instrucción GRANT SELECT ON ventas TO informes le permite solo leer la tabla ventas. Esto es típico en SQL Server, ya que SQLite no maneja usuarios.

No uses la misma cuenta para todo. Crea usuarios específicos para cada aplicación o persona. Esto te permite auditar quién hizo qué y limitar el acceso a solo lo necesario para su trabajo.

```sql fijo
CREATE LOGIN informes WITH PASSWORD = '…';
CREATE USER informes FOR LOGIN informes;

GRANT SELECT ON ventas TO informes;
```

? ¿Qué puede hacer `informes` con esto?
+ Leer `ventas`, y nada más
- Leer cualquier tabla | Solo la que dice el permiso.
- Leer y corregir `ventas` | Para cambiar haría falta `UPDATE`.
= `LOGIN` es para entrar al servidor. `USER`, para una base en particular.

## Dar y quitar
Los permisos son como interruptores: GRANT los enciende y REVOKE los apaga. Puedes dar acceso a acciones como SELECT, INSERT, UPDATE o DELETE. También puedes limitar el permiso a columnas específicas, no a toda la tabla.

Aquí se da permiso de SELECT e INSERT en la tabla movimientos al usuario bipador. Luego se permite actualizar solo la columna ubicacion en pallets. Después se quita el permiso de INSERT y se prohíbe DELETE con DENY, que siempre tiene prioridad sobre otros permisos.

Cuidado con DENY: si lo usas, bloquea la acción aunque otro permiso la permita. Úsalo solo cuando necesites una prohibición estricta. Para el resto, prefiere GRANT y REVOKE para mayor flexibilidad.

```sql fijo
GRANT SELECT, INSERT ON movimientos TO bipador;
GRANT UPDATE (ubicacion) ON pallets TO bipador;

REVOKE INSERT ON movimientos FROM bipador;

DENY DELETE ON movimientos TO bipador;
```

? Después de todo eso, ¿qué puede cambiar `bipador`?
+ La ubicación de un pallet
- Los movimientos | El `INSERT` se quitó, y `DELETE` está prohibido.
- Cualquier dato de `pallets` | Solo la columna que está entre paréntesis.
= `DENY` existe en SQL Server. En PostgreSQL y MySQL solo hay dar y quitar.

## Roles
Dar permisos uno por uno a veinte personas es un caos. Un rol es como un grupo de trabajo: le das los permisos al grupo y luego agregas a las personas. Si cambias un permiso, solo lo haces una vez en el rol.

Se crea el rol deposito y se le dan permisos para leer pallets y ubicaciones, y ejecutar la función mover_pallet. Luego se agregan rosa e ivan al rol con ADD MEMBER, y se quita a hugo con DROP MEMBER. Así, todos los miembros del rol tienen los mismos accesos.

Usa roles para cualquier grupo de usuarios con necesidades similares. Evita dar permisos directos a usuarios individuales si puedes agruparlos. Esto simplifica la gestión y reduce errores al cambiar accesos.

```sql fijo
CREATE ROLE deposito;
GRANT SELECT ON pallets TO deposito;
GRANT SELECT ON ubicaciones TO deposito;
GRANT EXECUTE ON mover_pallet TO deposito;

ALTER ROLE deposito ADD MEMBER rosa;
ALTER ROLE deposito ADD MEMBER ivan;
ALTER ROLE deposito DROP MEMBER hugo;
```

? Llega una tabla nueva que todo el depósito debe ver. ¿Cuántos `GRANT` hacen falta?
+ Uno, al rol
- Uno por persona | Es lo que evita el rol.
- Ninguno: el rol ve todo | Un rol ve solo lo que se le dio.
= `mover_pallet` es un procedimiento: pueden moverlos con sus reglas, sin poder tocar la tabla directamente.

## La clave de la aplicación
Tu aplicación también es un usuario. No debe entrar como administrador, sino con una cuenta que solo toque las tablas que necesita. La contraseña nunca debe estar en el código, sino en una variable de entorno.

El código conecta a la base de datos usando process.env para obtener el servidor, usuario y contraseña. Luego ejecuta una consulta SELECT en la tabla clientes filtrando por ciudad. Esto mantiene las credenciales fuera del código fuente.

Nunca subas contraseñas a GitHub. Si lo haces, borrarlas no basta porque quedan en el historial. Debes cambiar la contraseña inmediatamente. Usa variables de entorno o gestores de secretos para protegerlas.

```js fijo
import sql from "mssql";

const base = await sql.connect({
  server: process.env.DB_SERVIDOR,
  database: "tienda",
  user: process.env.DB_USUARIO,
  password: process.env.DB_CLAVE
});

const r = await base.request()
  .input("ciudad", ciudad)
  .query("SELECT * FROM clientes WHERE ciudad = @ciudad");
```

? ¿Qué evita `@ciudad` en lugar de unir el texto?
+ Que alguien escriba SQL en ese campo y se ejecute
- Que la consulta sea lenta | Puede ayudar, pero lo importante es la seguridad.
- Que se vea la clave | De eso se ocupan las variables de entorno.
= Aun con un permiso de solo lectura, una consulta manipulada podría leer lo que no debe.

## Error típico: el permiso que arregla todo
Cuando algo falla por permisos, la tentación es hacer al usuario administrador para que funcione. Eso es un error grave: da acceso total y queda así para siempre. Es como dar la llave maestra a un visitante.

El mensaje de error indica que falta permiso SELECT en la tabla clientes. La solución mala es agregar al usuario al rol db_owner. La correcta es dar solo el permiso necesario: GRANT SELECT ON clientes_publico TO informes. Así se resuelve el problema sin riesgos.

Lee siempre el mensaje de error: te dice exactamente qué permiso falta. Da solo ese permiso específico. No uses roles de administrador para arreglar problemas de permisos, ya que comprometes la seguridad de toda la base de datos.

```sql fijo
-- The SELECT permission was denied on the
-- object 'clientes', database 'tienda'.

-- mal:
ALTER ROLE db_owner ADD MEMBER informes;

-- bien:
GRANT SELECT ON clientes_publico TO informes;
```

? ¿Por qué la segunda opción usa una vista?
+ `informes` ve los clientes sin su correo
- Las tablas no aceptan permisos | Los aceptan: es una elección.
- Es más rápida | La velocidad es la misma.
= Se llama «menor privilegio»: cada uno con lo justo para su trabajo.
