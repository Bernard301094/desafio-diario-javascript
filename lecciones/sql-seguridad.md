## No todos pueden todo
En un servidor, cada persona y cada programa entra con su propio usuario. Tiene solo los permisos que necesita: así, un error o una clave robada hacen menos daño.

SQLite no tiene usuarios, porque es un archivo. Estos ejemplos son para leer, y funcionan en SQL Server.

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
`GRANT` da un permiso y `REVOKE` lo quita. Los permisos son por acción: `SELECT`, `INSERT`, `UPDATE`, `DELETE`. Se pueden limitar a algunas columnas.

`DENY` prohíbe, y gana siempre, aunque otro permiso lo autorice.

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
Con veinte personas en el depósito, dar permisos uno por uno es buscar problemas. Un rol es un grupo con permisos: le das los permisos al rol y agregas a las personas.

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
Tu app también es un usuario. No tiene que entrar como administrador, sino con uno que solo toque sus tablas.

Su clave va en una variable de entorno, nunca en el código ni en GitHub. Si alguna vez se subió, no alcanza con borrarla: queda en el historial y hay que cambiarla.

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
Algo falla por permisos, hay apuro y alguien pone al usuario como administrador. Funciona, y queda así para siempre.

Lee qué permiso falta: el mensaje lo dice. Da solo ese.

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
