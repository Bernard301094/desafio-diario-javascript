## Columnas
`awk` parte cada línea en columnas: `$1` es la primera, `$2` la segunda y `$NF` la última. Sin decirle nada, separa por espacios. Lo que hace va entre llaves, con todo entre comillas simples.

```bash proyecto
awk '{print $1}' logs/app.log | sort -u
echo "ana ruiz 23" | awk '{print $NF, $1}'
```
> ERROR
> INFO
> WARN
> 23 ana

? ¿Qué es `$NF`?
+ La última columna
- La columna llamada NF | En `awk`, `$` va con un número de columna.
- El número de la línea | Ese es `NR`.
= `NF` es cuántas columnas hay, así que `$NF` es la última.

## Otro separador
`-F` dice qué separa las columnas: `-F,` para un CSV. La coma dentro de `print` pone un espacio; para poner otra cosa, escríbela entre comillas.

```bash proyecto
tail -n +2 datos/ventas.csv |
  awk -F, '{print $1 ": $" $3}'
```
> cafe: $12
> pan: $5
> te: $8
> torta: $20
> jugo: $10

? ¿Qué imprime?
```bash proyecto
echo "ana:25" | awk -F: '{print $2, $1}'
```
+ `25 ana`
- `25, ana` | La coma de `print` se convierte en un espacio.
- `ana 25` | Primero va `$2`.
= Columnas en el orden que quieras, separadas por un espacio.

## Elegir filas
Antes de las llaves puede ir una condición. `NR` es el número de línea, así que `NR > 1` salta el encabezado. `==` compara, `&&` une dos condiciones.

```bash proyecto
awk -F, 'NR > 1 && $3 >= 10 {print $1}' \
  datos/ventas.csv
awk -F, '$2 == "panaderia"' datos/ventas.csv
```
> cafe
> torta
> jugo
> pan,panaderia,5
> torta,panaderia,20

?? La segunda orden no tiene llaves. ¿Qué hace entonces `awk`?
+ Muestra la línea entera
- Nada | Sin acción hay una por defecto: mostrar la línea.
- Da un error | Es válido: una condición sola alcanza.
= Condición sin llaves muestra la línea; llaves sin condición, se aplican a todas.

## Sumar
`awk` también cuenta. Una variable empieza en 0 y no hay que crearla. Lo que va en `END` se ejecuta una sola vez, al final.

```bash proyecto
awk -F, 'NR > 1 {total += $3}
  END {print "Total:", total}' \
  datos/ventas.csv
```
> Total: 55

? ¿Por qué `print` va en `END` y no en las primeras llaves?
+ Para mostrar el total una sola vez, cuando ya se sumó todo
- Porque `print` solo funciona en `END` | Funciona en cualquier par de llaves.
- Para que no cuente el encabezado | De eso se ocupa `NR > 1`.
= Las llaves del medio se ejecutan con cada línea; `END`, después de la última.

## Agrupar
Entre corchetes puede ir un texto: `total[$2]` es un total por categoría. Al final se recorren con `for (c in total)`. El orden no está asegurado: por eso termina en `sort`.

```bash proyecto
awk -F, 'NR > 1 {total[$2] += $3}
  END {for (c in total) print c, total[c]}' \
  datos/ventas.csv | sort
```
> bebidas 30
> panaderia 25

?? ¿Qué guarda `total["bebidas"]`?
+ La suma de la columna 3 de las filas de bebidas
- Cuántas filas de bebidas hay | Para contar sería `total[$2]++`.
- La última venta de bebidas | `+=` suma; `=` solo guardaría la última.
= Es un GROUP BY de SQL en una línea.

## Con decimales
Bash solo cuenta con enteros, pero `awk` no. `BEGIN` se ejecuta antes de leer nada, así que sirve de calculadora. `printf "%.2f"` muestra dos decimales.

```bash proyecto
awk 'BEGIN {print 10 / 4}'
awk 'BEGIN {printf "%.2f\n", 10 / 3}'
```
> 2.5
> 3.33

? ¿Qué imprime?
```bash proyecto
awk 'BEGIN {printf "%.1f\n", 7 / 2}'
```
+ `3.5`
- `3` | `awk` guarda los decimales.
- `3.50` | `%.1f` pide un solo decimal.
= El número después del punto es cuántos decimales se ven.
