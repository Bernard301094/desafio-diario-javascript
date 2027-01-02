## Columnas
`awk` separa cada línea en columnas: `$1` es la primera, `$2` la segunda y `$NF` la última. Sin indicarle nada, usa espacios como delimitador. El bloque entre llaves contiene el código que se ejecuta por cada línea, y todo el bloque se escribe entre comillas simples.

En el ejemplo, `awk '{print $1}' logs/app.log | sort -u` imprime la primera columna de cada línea del archivo y elimina duplicados. Luego, `echo "ana ruiz 23" | awk '{print $NF, $1}'` muestra la última columna seguida de la primera, produciendo `23 ana`.

El uso de `sort -u` garantiza que los valores únicos se presenten ordenados, lo que evita repeticiones en la salida.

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
`-F` especifica el carácter que separa columnas. En un CSV se usa `-F,` y la coma dentro de `print` introduce un espacio; para otro separador, inclúyelo entre comillas.

El comando `tail -n +2 datos/ventas.csv | awk -F, '{print $1 ": $" $3}'` omite la primera línea (encabezado) y muestra la primera columna seguida de un signo de dólar y la tercera columna, generando líneas como `cafe: $12`.

Al usar `-F,` `awk` interpreta cada coma como límite de campo, lo que permite trabajar con archivos CSV sin necesidad de preprocesarlos.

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

En el primer `awk` se filtran las líneas con `NR > 1 && $3 >= 10` y se imprime la primera columna, mostrando productos cuyo valor sea al menos 10. El segundo `awk` muestra líneas donde la segunda columna es exactamente `panaderia`.

El operador `&&` asegura que ambas condiciones se cumplan simultáneamente, evitando que se impriman líneas que solo cumplan una de ellas.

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
`awk` también cuenta. Una variable empieza en 0 y no hay que declararla. Lo que va en `END` se ejecuta una sola vez, al final.

El ejemplo `awk -F, 'NR > 1 {total += $3} END {print "Total:", total}' datos/ventas.csv` suma la tercera columna de todas las líneas excepto la primera y muestra el total final.

La suma se acumula en la variable `total` sin necesidad de inicializarla explícitamente, ya que `awk` la crea automáticamente con valor 0.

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

El comando `awk -F, 'NR > 1 {total[$2] += $3} END {for (c in total) print c, total[c]}' datos/ventas.csv | sort` agrupa los valores de la tercera columna por la segunda columna y los imprime ordenados alfabéticamente.

El uso de `for (c in total)` recorre todas las claves del array, pero el orden no es predecible, por lo que se añade `sort` para obtener una salida ordenada.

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

El primer `awk 'BEGIN {print 10 / 4}'` muestra la división 10/4 como 2.5. El segundo `awk 'BEGIN {printf "%.2f\n", 10 / 3}'` muestra 10/3 con dos decimales, resultando en 3.33.

El bloque `BEGIN` permite ejecutar código antes de procesar cualquier línea, lo que es útil para cálculos iniciales o configuraciones.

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
