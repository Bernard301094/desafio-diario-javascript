## Crear una tabla
`CREATE TABLE` nombra las columnas y su tipo. Lo que agregues después del tipo son reglas: `NOT NULL` obliga a que haya un valor, y `DEFAULT` pone uno si no lo das.

En SQLite los tipos son pocos: `INTEGER`, `REAL` y `TEXT`. SQL Server tiene más, como `NVARCHAR(100)`, `DECIMAL(10, 2)` y `DATE`.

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
La clave primaria identifica cada fila: no se repite ni falta. La clave foránea, `REFERENCES`, dice que ese valor tiene que existir en otra tabla.

Con dos columnas también se arma una clave. Aquí, un producto puede tener muchas etiquetas, pero no la misma dos veces.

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
`UNIQUE` impide repetidos en una columna que no es la clave. `CHECK` pide que se cumpla una condición.

Tu programa también tiene que validar, para dar buenos mensajes. Pero la base es la última defensa.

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
Sin un índice, buscar por correo obliga a leer la tabla entera. Con uno, la base va directo, como con el índice de un libro.

No es gratis: ocupa lugar, y cada `INSERT` tiene que actualizarlo. Se ponen en las columnas por las que buscas o unes con frecuencia. La clave primaria ya tiene el suyo.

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
Guardar `'oferta,nuevo,importado'` en una sola columna parece cómodo. Después no puedes contar cuántos productos tienen cada etiqueta, ni cambiar una, ni evitar repetidas. Y buscar `'%nuevo%'` también encuentra «renuevo».

Un dato por casilla. Si son varios, van en otra tabla, una fila cada uno.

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
