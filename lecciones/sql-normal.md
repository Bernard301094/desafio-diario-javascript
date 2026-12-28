## Un dato por casilla
Una tabla con `telefonos = '555-1, 555-2'` parece cómoda, hasta que hay que buscar uno, contarlos o cambiar solo el segundo.

Primera regla: en cada casilla, un solo valor. Si puede haber varios, van en otra tabla, uno por fila.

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
Si cada pedido guarda el nombre y la ciudad del cliente, al mudarse hay que cambiar todos sus pedidos. Si te olvidas de uno, el cliente vive en dos ciudades.

Se guarda una vez, en su tabla, y los demás apuntan con la clave.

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
Mira esta tabla de empleados: `id, nombre, sector_id, sector_jefe`. El jefe no depende del empleado, sino de su sector. Se repite en cada fila.

Regla para recordar: cada columna habla de la clave, de toda la clave y de nada más que la clave.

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
Un producto está en varias listas, y una lista tiene varios productos. Ninguna de las dos tablas puede guardar la relación: hace falta una en el medio, con una fila por cada pareja.

La tabla del medio puede tener sus propios datos, como la cantidad.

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
Cada tabla nueva es otro `JOIN`. Si `ciudad` no tiene datos propios, una tabla de ciudades con solo un nombre puede no aportar nada.

Y a veces se repite a propósito, para que un informe pesado sea rápido. Eso está bien si es una decisión, y si hay una sola fuente de verdad.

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
