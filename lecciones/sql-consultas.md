## Pedir columnas
Una base de datos guarda tablas: cada fila es una cosa y cada columna, un dato suyo. Con SQL no dices cómo buscar, sino qué quieres.

`SELECT` nombra las columnas y `FROM`, la tabla. `SELECT *` trae todas: sirve para mirar, pero en un programa es mejor nombrarlas.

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
`WHERE` pone una condición, y solo pasan las filas que la cumplen. Los signos son `=`, `<>` (distinto), `<`, `>`, `<=` y `>=`.

Los textos van entre comillas simples. Las palabras de SQL se pueden escribir en minúsculas; en mayúsculas se leen mejor.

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
`ORDER BY` ordena, y con `DESC` va de mayor a menor. Si hay empates, agrega otra columna separada por una coma.

`LIMIT` se queda con las primeras. En SQL Server se escribe distinto: `SELECT TOP 3 nombre…`.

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
En `SELECT` puedes hacer cuentas, y con `AS` le pones nombre al resultado. Los textos se unen con `||`; en SQL Server, con `+`.

La tabla no cambia: el cálculo existe solo en la respuesta.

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
Sin `ORDER BY`, la base entrega las filas como le conviene. Hoy parecen ordenadas; mañana, con más datos o un índice nuevo, no.

Si el orden importa, pídelo. Y con `LIMIT` importa siempre: sin orden, «las 3 primeras» son tres cualquiera.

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
