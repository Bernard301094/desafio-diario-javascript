## Crear una tabla
Piensa en CREATE TABLE como el plano de una casa: define qué habitaciones (columnas) hay y qué material usan (tipos). Las reglas como NOT NULL aseguran que ninguna habitación quede vacía.

El código crea la tabla tareas con id como clave, titulo obligatorio y hecha con valor por defecto 0. Luego inserta dos tareas y las recupera, mostrando cómo se almacenan los datos iniciales.

Recuerda que en SQLite los tipos son simples: INTEGER, REAL y TEXT. No uses nombres largos si no es necesario; la claridad ayuda a ti y a otros a leer el esquema.

```sql tienda
CREATE TABLE tareas (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL,
  hecha INTEGER NOT NULL DEFAULT 0
);

INSERT INTO tareas (titulo)
VALUES ('Contar el stock'), ('Llamar a Luis');

SELECT * FROM tareas;
```
> id | titulo | hecha
> 1 | Contar el stock | 0
> 2 | Llamar a Luis | 0

? ¿Qué tipo usarías para el dinero en SQL Server?
+ `DECIMAL`, que guarda los decimales exactos
- `FLOAT`, que acepta decimales | Los guarda aproximados: 0.1 + 0.2 no da 0.3 justo.
- `NVARCHAR`, así se ve el signo | Con textos no se puede sumar, y el signo se agrega al mostrar.
= Otra solución muy usada es guardar centavos en un entero.

## Las claves
La clave primaria es como el DNI de cada fila: única e inexistente. La clave foránea es un puente: dice que ese valor debe existir en otra tabla, manteniendo los datos conectados y válidos.

Aquí, etiquetas usa una clave compuesta por producto_id y etiqueta. Esto permite que un producto tenga varias etiquetas, pero impide repetir la misma combinación, garantizando unicidad por producto.

Evita usar claves foráneas sin definir la relación en la tabla destino. Si borras un producto, decide si sus etiquetas se borran también o se quedan huérfanas.

```sql tienda
CREATE TABLE etiquetas (
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  etiqueta TEXT NOT NULL,
  PRIMARY KEY (producto_id, etiqueta)
);

INSERT INTO etiquetas
VALUES (1, 'oferta'), (1, 'nuevo'), (4, 'oferta');

SELECT p.nombre, COUNT(*) AS etiquetas
FROM etiquetas e
JOIN productos p ON p.id = e.producto_id
GROUP BY p.id, p.nombre
ORDER BY p.id;
```
> nombre | etiquetas
> Café | 2
> Miel | 1

? ¿Qué pasa si agregas la etiqueta `(99, 'oferta')`?
+ La base la rechaza: no existe el producto 99
- Se guarda, y después se corrige | Para eso está `REFERENCES`: para que no pueda pasar.
- Se crea un producto 99 vacío | La base nunca inventa filas en otra tabla.
= La regla vale para todos los programas que usen la base, también el que alguien escriba mañana.

## Reglas que la base cuida
UNIQUE y CHECK son guardias de seguridad: UNIQUE evita duplicados en columnas no clave, y CHECK fuerza que los datos cumplan una lógica, como un rango de valores aceptable.

En cupones, CHECK limita el descuento entre 1 y 90. Al intentar insertar 150, la base lo rechaza. INSERT OR IGNORE evita errores si el código ya existe, saltando la fila duplicada.

No confíes solo en la base de datos. Valida en tu aplicación para dar mensajes claros al usuario, pero mantén las reglas en SQL como última barrera contra datos corruptos.

```sql tienda
CREATE TABLE cupones (
  codigo TEXT PRIMARY KEY,
  descuento INTEGER NOT NULL
    CHECK (descuento BETWEEN 1 AND 90)
);

INSERT OR IGNORE INTO cupones
VALUES ('VERANO', 20), ('LOCURA', 150), ('VERANO', 30);

SELECT * FROM cupones;
```
> codigo | descuento
> VERANO | 20

?? ¿Por qué quedó una sola fila?
+ Una no cumple el `CHECK` y otra repite la clave
- `IGNORE` solo guarda la primera | Guarda todas las que cumplen; las otras dos fallaban.
- `VALUES` acepta una fila | Acepta varias, separadas por comas.
= `INSERT OR IGNORE` es de SQLite. Sin él, la primera fila mala da un error y no se guarda ninguna.

## Índices
Un índice es como el índice de un libro: en vez de leer página por página, saltas directo a la sección. Sin él, buscar por correo obliga a revisar toda la tabla, lo cual es lento.

El comando CREATE INDEX crea un índice en cliente_id de pedidos. La consulta final lista los índices existentes en la base, mostrando que tu nuevo índice está activo y listo para usar.

No crees índices en todas las columnas. Cada uno consume espacio y ralentiza las inserciones. Úsalos solo en columnas que consultas o unes con frecuencia.

```sql tienda
CREATE INDEX idx_pedidos_cliente
ON pedidos (cliente_id);

SELECT name AS indice, tbl_name AS tabla
FROM sqlite_master
WHERE type = 'index' AND name LIKE 'idx%';
```
> indice | tabla
> idx_pedidos_cliente | pedidos

? Hay un índice en `correo`. ¿Qué búsqueda no lo puede aprovechar?
+ `WHERE correo LIKE '%mail.com'`
- `WHERE correo = 'ana@mail.com'` | Es el caso ideal: va directo a ese valor.
- `ORDER BY correo` | El índice ya está ordenado, así que también ayuda.
= Es como buscar en un diccionario las palabras que terminan en «ción»: el orden alfabético no sirve.

## Error típico: varios datos en una columna
Guardar varios valores en una sola celda, como 'oferta,nuevo', es como meter tres libros en una sola caja. No puedes sacar uno sin abrir todo, ni contar cuántas cajas tienen 'nuevo'.

La tabla etiquetas separa cada valor en su propia fila. La consulta agrupa por etiqueta y cuenta productos, mostrando claramente cuántos tienen 'oferta' o 'nuevo' sin confusión.

Siempre aplica la regla de un dato por casilla. Si necesitas múltiples valores, crea una tabla de relación. Esto permite consultas precisas y evita errores de búsqueda parcial.

```sql tienda
CREATE TABLE etiquetas (producto_id INTEGER, etiqueta TEXT);
INSERT INTO etiquetas
VALUES (1, 'oferta'), (1, 'nuevo'), (4, 'oferta');

SELECT etiqueta, COUNT(*) AS productos
FROM etiquetas
GROUP BY etiqueta
ORDER BY productos DESC;
```
> etiqueta | productos
> oferta | 2
> nuevo | 1

? ¿Cuál es otra señal de una tabla mal armada?
+ Columnas `telefono1`, `telefono2` y `telefono3`
- Una tabla con solo dos columnas | Es normal: así son las que unen a otras dos.
- Dos tablas con una columna `id` | Cada una tiene la suya; es lo habitual.
= Quien tiene cuatro teléfonos no entra, y para buscar uno hay que mirar tres columnas.
