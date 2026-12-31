## Un dato por casilla
Imagina una celda de Excel con varios teléfonos separados por comas. Parece cómodo, pero buscar uno específico o contarlos se vuelve un dolor de cabeza. La regla es simple: cada celda debe contener un solo valor atómico.

En el código se crea la tabla `telefonos` con `cliente_id` y `numero`. Se insertan filas individuales para cada número. Luego, una consulta con `LEFT JOIN` y `COUNT` permite saber cuántos teléfonos tiene cada cliente sin complicaciones.

Evita guardar listas en una sola columna. Si necesitas múltiples valores, crea una tabla separada donde cada fila represente un único elemento. Esto te permitirá usar funciones de agregación y filtros con facilidad.

```sql tienda
CREATE TABLE telefonos (
  cliente_id INTEGER NOT NULL REFERENCES clientes(id),
  numero TEXT NOT NULL,
  PRIMARY KEY (cliente_id, numero)
);
INSERT INTO telefonos VALUES
  (1, '555-1'), (1, '555-2'), (3, '555-9');

SELECT c.nombre, COUNT(t.numero) AS telefonos
FROM clientes c
LEFT JOIN telefonos t ON t.cliente_id = c.id
WHERE c.id <= 3
GROUP BY c.id;
```
> nombre | telefonos
> Ana Torres | 2
> Luis Vega | 0
> Marta Ríos | 1

? ¿Y si pongo columnas `telefono1`, `telefono2` y `telefono3`?
+ Es el mismo problema: buscar uno obliga a mirar las tres
- Es la solución correcta | Alguien tendrá cuatro, y casi todos tendrán dos vacías.
- Es más rápido | Buscar en tres columnas es más lento que en una.
= Una columna con número en el nombre casi siempre está pidiendo otra tabla.

## Cada dato, en un solo lugar
Si guardas la ciudad del cliente en cada pedido, al mudarse tendrás que actualizar todas las filas. Si te olvidas de una, tendrás datos contradictorios. La solución es guardar el dato una sola vez y referenciarlo.

El ejemplo muestra un `UPDATE` en la tabla `clientes` para cambiar la ciudad de Ana Torres. Después, un `SELECT` con `JOIN` recupera la ciudad correcta para sus pedidos. Así, un solo cambio actualiza toda la información relacionada.

No dupliques datos que pertenecen a otra entidad. Usa claves foráneas para conectar las tablas. Esto garantiza la integridad de los datos y reduce el esfuerzo de mantenimiento a largo plazo.

```sql tienda
UPDATE clientes SET ciudad = 'Arequipa'
WHERE nombre = 'Ana Torres';

SELECT p.id, c.nombre, c.ciudad
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
WHERE c.nombre = 'Ana Torres';
```
> id | nombre | ciudad
> 1 | Ana Torres | Arequipa
> 3 | Ana Torres | Arequipa
> 7 | Ana Torres | Arequipa

? `detalles` guarda el precio de cada venta, aunque ya está en `productos`. ¿Está mal?
+ No: es otro dato, lo que costaba ese día
- Sí, está repetido | Si el precio sube mañana, la venta de ayer no cambió.
- Sí, hay que quitarlo y usar `JOIN` | Las ventas viejas pasarían a mostrar el precio de hoy.
= La pregunta es si tienen que cambiar juntos. Si no, son dos datos distintos.

## Lo que no depende de la clave
Si una columna depende de otra que no es la clave primaria, estás rompiendo la normalización. Por ejemplo, el jefe de un sector no depende del empleado, sino del sector. Repetirlo en cada fila es ineficiente.

Se crea la tabla `pasillos` para guardar el `encargado` por código. La consulta une `ubicaciones` con `pasillos` para mostrar quién encarga cada pasillo. Esto evita repetir el nombre del encargado en cada ubicación.

Recuerda la regla: cada columna debe depender de la clave completa, de toda la clave y de nada más que la clave. Si encuentras dependencias parciales, considera separar la información en otra tabla.

```sql deposito
CREATE TABLE pasillos (
  codigo TEXT PRIMARY KEY,
  encargado TEXT NOT NULL
);
INSERT INTO pasillos VALUES
  ('A', 'Rosa'), ('B', 'Iván'), ('C', 'Rosa');

SELECT u.codigo, u.pasillo, p.encargado
FROM ubicaciones u
JOIN pasillos p ON p.codigo = u.pasillo
WHERE u.capacidad < 3
ORDER BY u.codigo;
```
> codigo | pasillo | encargado
> A-01 | A | Rosa
> A-02 | A | Rosa
> C-01 | C | Rosa

? ¿Qué pasaría con `encargado` dentro de `ubicaciones`?
+ Al cambiar el encargado de un pasillo habría que tocar varias filas
- Nada, es lo mismo | Es lo mismo hasta el primer cambio.
- No se podría consultar | Sería más fácil de consultar y más difícil de mantener.
= Estas tres ideas son las tres primeras «formas normales». Con ellas alcanza para casi todo.

## Muchos con muchos
Cuando dos entidades se relacionan muchas con muchas, ninguna de las dos tablas puede guardar la relación directamente. Necesitas una tabla intermedia que actúe como puente entre ambas.

Se crea `lista_productos` con `lista_id` y `producto_id`. Cada fila representa una pareja específica. La consulta final une las tres tablas para mostrar qué productos están en cada lista, ordenando por nombre.

No intentes guardar IDs separados por comas en una columna. Usa siempre una tabla de asociación. Esta tabla puede incluir datos adicionales, como la cantidad o la fecha de la relación.

```sql tienda
CREATE TABLE listas (id INTEGER PRIMARY KEY, nombre TEXT);
CREATE TABLE lista_productos (
  lista_id INTEGER NOT NULL REFERENCES listas(id),
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  PRIMARY KEY (lista_id, producto_id)
);
INSERT INTO listas VALUES (1, 'Desayuno'), (2, 'Regalo');
INSERT INTO lista_productos VALUES
  (1, 1), (1, 3), (2, 1), (2, 8);

SELECT l.nombre AS lista, p.nombre AS producto
FROM listas l
JOIN lista_productos lp ON lp.lista_id = l.id
JOIN productos p ON p.id = lp.producto_id
ORDER BY lista, producto;
```
> lista | producto
> Desayuno | Café
> Desayuno | Pan integral
> Regalo | Café
> Regalo | Chocolate

? En la tienda ya hay una tabla así. ¿Cuál?
+ `detalles`, que une pedidos con productos
- `pedidos`, que une clientes con fechas | Una fecha no es una cosa con su propia tabla.
- `clientes` | No une nada: es una de las cosas.
= Uno a muchos: la clave va del lado de los muchos. Muchos a muchos: una tabla en el medio.

## Error típico: separar de más
Crear tablas por cada pequeño detalle puede complicar innecesariamente las consultas. Cada tabla nueva requiere un `JOIN` adicional, lo que puede ralentizar el sistema si no aporta valor real.

El ejemplo muestra una tabla `ventas_por_mes` creada con `SELECT` y `GROUP BY`. Aquí se decide denormalizar a propósito para que un informe pesado sea rápido. Es una decisión válida si se controla.

No normalices hasta el extremo si no es necesario. A veces, duplicar un dato para mejorar el rendimiento de lecturas frecuentes es una buena práctica, siempre que tengas una sola fuente de verdad para las escrituras.

```sql tienda
CREATE TABLE ventas_por_mes AS
SELECT
  substr(p.fecha, 1, 7) AS mes,
  SUM(d.cantidad * d.precio) AS total
FROM pedidos p
JOIN detalles d ON d.pedido_id = p.id
WHERE p.estado = 'entregado'
GROUP BY mes;

SELECT * FROM ventas_por_mes;
```
> mes | total
> 2027-01 | 79
> 2027-02 | 48

? ¿Qué problema tiene `ventas_por_mes`?
+ Queda vieja con la próxima venta: hay que volver a calcularla
- Ninguno: se actualiza sola | Es una copia del momento en que se creó.
- Está prohibido guardar totales | Se hace mucho; hay que saber cuándo se actualizan.
= Primero bien separado. Se repite después, cuando algo es lento y lo mediste.
