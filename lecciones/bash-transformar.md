## Cambiar letras
`tr` cambia unas letras por otras: `tr a-z A-Z` pasa a mayúsculas. `-d` las borra y `-s` junta las repetidas. Solo lee lo que le llega: va en una tubería o con `<`.

```bash proyecto
head -n 1 notas.txt | tr a-z A-Z
echo "1.250.000" | tr -d .
echo "a    b  c" | tr -s ' '
```
> REVISAR PRUEBAS
> 1250000
> a b c

? ¿Qué imprime?
```bash proyecto
echo "a,b,c" | tr , ' '
```
+ `a b c`
- `a b,c` | `tr` cambia todas, no solo la primera.
- `abc` | Eso sería borrarlas, con `-d`.
= `tr` trabaja letra por letra, con todas las que encuentra.

## Ordenar por una columna
`sort -t, -k3 -n` ordena por la tercera columna, separada por comas, como número. Con `-r`, de mayor a menor. Sin `-n` compara como texto, y 9 queda después de 10.

```bash proyecto
tail -n +2 datos/ventas.csv |
  sort -t, -k3 -nr | head -n 2
printf '9\n10\n' | sort
printf '9\n10\n' | sort -n
```
> torta,panaderia,20
> cafe,bebidas,12
> 10
> 9
> 9
> 10

?? ¿Por qué `sort` sin `-n` pone el 10 antes que el 9?
+ Porque compara letra por letra, y «1» va antes que «9»
- Porque ordena de mayor a menor | Eso es `-r`.
- Porque 10 tiene más letras | El largo no cuenta: cuenta la primera letra distinta.
= Con números, siempre `-n`.

## Contar repetidos
`uniq -c` cuenta líneas seguidas iguales; por eso va después de `sort`. Con otro `sort -nr` al final tienes un ranking. Esta tubería resuelve la mitad de las preguntas sobre un registro.

```bash proyecto
cut -d ' ' -f 1 logs/app.log |
  sort | uniq -c | sort -nr
```
>       3 INFO
>       2 ERROR
>       1 WARN

? ¿Para qué va el primer `sort` antes de `uniq -c`?
+ Para juntar las líneas iguales, porque `uniq` solo mira las seguidas
- Para que los números queden en orden | De eso se ocupa el último.
- Es opcional | Sin él, la misma línea puede salir varias veces.
= Ordenar, contar, ordenar por cantidad: una receta para recordar.

## Unir líneas
`paste -sd, ` junta todas las líneas en una, separadas por comas. Con dos archivos, `paste` los pone lado a lado.

```bash proyecto
cut -d, -f1 datos/ventas.csv | tail -n +2 \
  > nombres.txt
paste -sd, nombres.txt
seq 1 5 | paste -sd+
```
> cafe,pan,te,torta,jugo
> 1+2+3+4+5

? ¿Qué imprime?
```bash proyecto
printf 'a\nb\n' | paste -sd-
```
+ `a-b`
- `a, b` | El separador es lo que va después de la `d`: un guion.
- `-ab` | El signo va entre una línea y la siguiente.
= `-s` pone todo en una línea y `-d` dice con qué separar.

## Lo que tienen en común
`comm` compara dos archivos ordenados. `comm -12` da las líneas que están en los dos; `comm -23`, las que están solo en el primero. Los números son las columnas que **quita**.

```bash proyecto
printf 'ana\neva\nleo\n' > lunes.txt
printf 'eva\nleo\nsol\n' > martes.txt
comm -12 lunes.txt martes.txt
echo "---"
comm -23 lunes.txt martes.txt
```
> eva
> leo
> ---
> ana

? ¿Qué hace falta antes de usar `comm`?
+ Que los dos archivos estén ordenados
- Que tengan la misma cantidad de líneas | No importa cuántas tengan.
- Que no tengan encabezado | Un encabezado es una línea más.
= Si no lo están, pásalos antes por `sort`.
