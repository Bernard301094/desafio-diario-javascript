## Pedir columnas
Una base de datos organiza la información en tablas, donde cada fila representa un registro y cada columna un atributo. Cuando quieres ver datos, no buscas, simplemente pides lo que necesitas. `SELECT` indica las columnas que quieres ver y `FROM` la tabla de origen. Usar `SELECT *` trae todo, útil para inspeccionar, pero en producción es mejor especificar las columnas para ahorrar recursos.

En el ejemplo se seleccionan las columnas `nombre` y `precio` de la tabla `productos`. Al ejecutar, la base devuelve solo esas dos columnas para cada registro, evitando traer datos innecesarios.

Evita usar `SELECT *` en consultas reales; especificar columnas mejora rendimiento y claridad.

```sql tienda
SELECT nombre, precio
FROM productos;
```
> nombre | precio
> Café | 12
> Té verde | 8
> Pan integral | 5
> Miel | 15
> Arroz | 4
> Galletas | 6
> Aceite | 20
> Chocolate | 9

? ¿Por qué no conviene `SELECT *` dentro de un programa?
+ Si mañana la tabla cambia, recibes columnas que no esperabas
- Porque es un error de sintaxis | Es válido, y muy cómodo para explorar.
- Porque solo trae la primera fila | Trae todas las filas y todas las columnas.
= Además viajan datos que no usas. Nombrar las columnas dice qué necesitas.

## Quedarte con algunas filas
`WHERE` actúa como un filtro que permite pasar solo las filas que cumplen una condición. Los operadores comunes son `=`, `<>`, `<`, `>`, `<=` y `>=`. Los valores de texto deben ir entre comillas simples y SQL es insensible a mayúsculas/minúsculas.

El ejemplo muestra cómo obtener los nombres y ciudades de clientes que viven en 'Quito'. Al ejecutar, solo se devuelven filas donde la columna `ciudad` coincide exactamente con 'Quito'.

Un error frecuente es olvidar las comillas en valores de texto, lo que provoca errores de sintaxis o resultados inesperados.

```sql tienda
SELECT nombre, ciudad
FROM clientes
WHERE ciudad = 'Quito';
```
> nombre | ciudad
> Luis Vega | Quito
> Julia Paz | Quito

? ¿Qué va en el hueco para obtener los productos que cuestan más de 10?
```sql tienda
SELECT nombre
FROM productos
WHERE ____;
```
> nombre
> Café
> Miel
> Aceite
+ `precio > 10`
- `precio >= 15` | Deja fuera el Café, que cuesta 12.
- `stock > 10` | Mira cuántos quedan, no cuánto cuestan.
= La condición se revisa fila por fila, con los datos de esa fila.

## Ordenar y cortar
`ORDER BY` organiza los resultados según una o más columnas; `DESC` indica descendente. Si hay empates, puedes añadir otra columna separada por coma. `LIMIT` corta el conjunto a un número especificado, útil para paginación.

En el ejemplo se ordenan los productos por `precio` descendente y se limitan a los tres más caros. En SQL Server usarías `SELECT TOP 3` en lugar de `LIMIT`.

No confundir `ORDER BY` con `LIMIT`; sin orden explícito, `LIMIT` puede devolver cualquier fila, lo que puede cambiar resultados entre ejecuciones.

```sql tienda
SELECT nombre, precio
FROM productos
ORDER BY precio DESC
LIMIT 3;
```
> nombre | precio
> Aceite | 20
> Miel | 15
> Café | 12

? ¿Qué hace `ORDER BY categoria, precio DESC`?
+ Ordena por categoría y, dentro de cada una, del más caro al más barato
- Ordena las dos de mayor a menor | `DESC` vale solo para la columna que tiene al lado.
- Ordena solo por precio | Primero manda la categoría; el precio decide los empates.
= La segunda columna solo cuenta cuando la primera es igual.

## Columnas que se calculan
Puedes realizar cálculos dentro de `SELECT` y asignarles un alias con `AS`. Los textos se concatenan con `||` (o `+` en SQL Server). La tabla original permanece sin cambios; el cálculo solo aparece en la respuesta.

El ejemplo concatena `nombre` y `categoria` en una sola columna llamada `producto` y calcula el valor total multiplicando `precio` por `stock`. Solo se muestran productos con más de 50 unidades en stock.

Ten cuidado con la sintaxis de concatenación; usar el operador incorrecto (`+` en lugar de `||`) generará errores o resultados inesperados.

```sql tienda
SELECT
  nombre || ' (' || categoria || ')' AS producto,
  precio * stock AS valor
FROM productos
WHERE stock > 50;
```
> producto | valor
> Arroz (despensa) | 400
> Galletas (panadería) | 360

? ¿Qué devuelve esta consulta?
```sql tienda
SELECT DISTINCT categoria
FROM productos
WHERE precio < 9
ORDER BY categoria;
```
+ `bebidas, despensa, panadería`
- `bebidas, panadería, despensa, panadería` | `DISTINCT` quita los repetidos, y además está ordenado.
- `bebidas, panadería` | El Arroz cuesta 4 y es de despensa.
= Hay cuatro productos de menos de 9, de tres categorías distintas.

## Error típico: confiar en un orden que no pediste
Sin `ORDER BY`, el orden de las filas no está garantizado; puede cambiar con nuevas inserciones o índices. Cuando uses `LIMIT`, el conjunto de filas devuelto depende del orden solicitado.

El ejemplo muestra cómo obtener el pedido más reciente: ordena por `fecha` descendente y limita a una fila. Si omites `ORDER BY`, la fila devuelta sería arbitraria.

Evita confiar en el orden por defecto; siempre especifica `ORDER BY` cuando el orden importa, especialmente antes de usar `LIMIT`.

```sql tienda
-- El pedido más reciente
SELECT id, fecha
FROM pedidos
ORDER BY fecha DESC
LIMIT 1;
```
> id | fecha
> 7 | 2027-02-15

? Quieres el cliente que se registró último y escribes `SELECT nombre FROM clientes LIMIT 1`. ¿Qué obtienes?
+ Uno cualquiera: falta `ORDER BY id DESC`
- El último, porque las tablas van en orden inverso | Una tabla no tiene ningún orden propio.
- El primero, siempre | Suele salir ese, pero nada lo garantiza.
= Que funcione en tu prueba no quiere decir que lo hayas pedido.
