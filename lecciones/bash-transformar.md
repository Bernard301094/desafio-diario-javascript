## Cambiar letras
`tr` sirve para traducir o eliminar caracteres en un flujo de texto. Piensa en él como un filtro que reemplaza cada letra que encuentra por otra, o la borra si se indica, sin modificar nada más del contenido. Es útil cuando necesitas uniformizar mayúsculas y minúsculas o eliminar símbolos innecesarios.

En el ejemplo, `head -n 1 notas.txt | tr a-z A-Z` toma la primera línea del archivo y la convierte a mayúsculas. Luego `echo "1.250.000" | tr -d .` elimina los puntos, dejando solo los dígitos. Por último, `tr -s ' '` recibe un texto con varios espacios seguidos y deja uno solo entre cada letra: `a b c`.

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
Ordenar datos en Bash se hace con `sort`, que organiza líneas según criterios que le indiques. El parámetro `-t,` define la coma como separador de campos, `-k3` elige la tercera columna y `-n` la trata como número, mientras que `-r` invierte el orden.

En el fragmento, `tail -n +2 datos/ventas.csv | sort -t, -k3 -nr | head -n 2` ignora la cabecera, ordena por la tercera columna de forma descendente y muestra las dos primeras filas. Los dos `printf` demuestran la diferencia: como texto, el 10 queda antes que el 9, porque «1» va antes que «9»; con `sort -n`, como números, el 9 va primero.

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
`uniq -c` cuenta cuántas veces se repite cada línea consecutiva, por eso suele usarse después de `sort` que agrupa iguales. El recuento se muestra al inicio de cada línea y, al combinarlo con otro `sort -nr`, obtenemos un ranking de frecuencias.

El ejemplo extrae la primera columna del log con `cut -d ' ' -f 1 logs/app.log`, la ordena, cuenta repeticiones y las ordena de mayor a menor, resultando en `3 INFO`, `2 ERROR` y `1 WARN`.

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
`paste` concatena líneas de un archivo o de varios, colocando un separador entre ellas. Con la opción `-sd,` une todas las líneas de un solo archivo usando comas, mientras que sin `-s` coloca los contenidos de varios archivos lado a lado.

En la práctica, `cut -d, -f1 datos/ventas.csv | tail -n +2 > nombres.txt` extrae los nombres y los guarda; `paste -sd, nombres.txt` los reúne en una sola línea separada por comas. Luego `seq 1 5 | paste -sd+` genera `1+2+3+4+5`, demostrando cómo `paste` puede usar cualquier carácter como delimitador.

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
`comm` compara dos archivos que ya están ordenados y muestra sus diferencias en tres columnas: líneas solo del primer archivo, solo del segundo y comunes a ambos. Los números después de `-` indican qué columnas ocultar, no qué mostrar.

En el ejemplo, `comm -12 lunes.txt martes.txt` elimina las columnas 1 y 2, dejando solo las líneas comunes (`eva` y `leo`). Después, `comm -23 lunes.txt martes.txt` suprime las columnas 2 y 3, mostrando únicamente lo que está en el primer archivo (`ana`).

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
