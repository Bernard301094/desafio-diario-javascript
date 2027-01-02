## Ver un archivo sin abrirlo
`cat` muestra todo el contenido, pero cuando el archivo es grande resulta incómodo. Imagina que es como leer un libro entero de una sola vez; prefieres ver solo el comienzo o el final. `head -n 3` te entrega las tres primeras líneas y `tail -n 2` las dos últimas, ideal para logs donde lo nuevo está al final.

En el ejemplo se ejecuta `head -n 2 logs/app.log` y muestra las dos primeras entradas del log, luego `echo "..."` imprime una línea de separación y `tail -n 1 logs/app.log` muestra la última línea del archivo. La salida combina esas tres partes, simulando una vista rápida del archivo.

```bash proyecto
head -n 2 logs/app.log
echo "..."
tail -n 1 logs/app.log
```
> INFO inicio del servidor
> WARN memoria al 70%
> ...
> INFO peticion POST /login

? ¿Qué comando muestra las últimas 5 líneas de `app.log`?
+ `tail -n 5 app.log`
- `head -n 5 app.log` | `head` empieza por el principio.
- `cat -5 app.log` | `cat` muestra siempre todo.
= `tail` es «cola»: el final del archivo. `head` es «cabeza».

## Saltarse el encabezado
`tail -n +2` no cuenta desde el final, sino que empieza a imprimir a partir de la línea indicada. El signo `+` indica “desde esta línea en adelante”, lo que permite eliminar la primera fila de un CSV sin usar herramientas extra.

Primero `head -n 1 datos/ventas.csv` muestra la cabecera del CSV, luego `echo "---"` separa visualmente y `tail -n +2 datos/ventas.csv` imprime todo excepto la primera línea. La salida muestra la línea de separación y las filas de datos, demostrando cómo quitar el encabezado de forma sencilla.

```bash proyecto
head -n 1 datos/ventas.csv
echo "---"
tail -n +2 datos/ventas.csv
```
> producto,categoria,monto
> ---
> cafe,bebidas,12
> pan,panaderia,5
> te,bebidas,8
> torta,panaderia,20
> jugo,bebidas,10

? ¿Qué hace `tail -n +3 lista.txt`?
+ Muestra desde la línea 3 hasta el final
- Muestra las últimas 3 líneas | Eso es `tail -n 3`, sin el signo más.
- Agrega 3 líneas al archivo | `tail` solo lee: nunca cambia el archivo.
= Con `+` el número es la línea donde empieza, no cuántas muestra.

## Contar líneas y palabras
`wc` (word count) resume información del archivo: `-l` cuenta líneas, `-w` palabras y `-c` bytes. Cuando se le pasa el nombre del archivo, incluye el nombre en la salida; si se usa redirección `<`, solo devuelve el número porque el nombre no forma parte del flujo.

El primer comando `wc -l notas.txt` devuelve `4 notas.txt`, indicando que el archivo tiene cuatro líneas. Luego `wc -l < notas.txt` recibe solo el contenido y muestra `4`. Finalmente `wc -w < notas.txt` cuenta palabras y muestra `8`. Así ves cómo cambia la salida según la forma de pasar el archivo.

```bash proyecto
wc -l notas.txt
wc -l < notas.txt
wc -w < notas.txt
```
> 4 notas.txt
> 4
> 8

? ¿Por qué `wc -l < notas.txt` no muestra el nombre del archivo?
+ Porque recibe el contenido, sin saber de qué archivo viene
- Porque `-l` oculta el nombre | Con `wc -l notas.txt` sí aparece.
- Porque el archivo está vacío | Entonces daría 0, pero no cambiaría el nombre.
= Con `<` es Bash quien abre el archivo. `wc` solo ve el texto que le llega.

## Pedir ayuda
`--help` muestra una breve descripción de las opciones de cualquier comando, mientras que `man` abre el manual completo que se cierra con `q`. `type -t` indica el tipo de un nombre: si es `file` (programa externo) o `builtin` (integrado en Bash).

En el ejemplo `type cd` indica que `cd` es un builtin del shell. `type -t ls` devuelve `file`, señalando que `ls` es un ejecutable externo. Finalmente `type -t echo` muestra `builtin`, confirmando que `echo` está dentro de Bash. Así puedes identificar rápidamente la naturaleza de un comando.

```bash proyecto
type cd
type -t ls
type -t echo
```
> cd is a shell builtin
> file
> builtin

? ¿Cómo ves rápido las opciones de `sort`?
+ `sort --help`
- `help.sort` | No es la forma de un comando: falta el espacio y la opción.
- `cat sort` | Busca un archivo llamado `sort` en tu carpeta.
= `--help` funciona en casi todos. `man sort` da el manual completo, si está instalado.

## ¿Qué cambió entre dos archivos?
`diff` compara dos archivos línea a línea. Las líneas que empiezan con `<` aparecen solo en el primer archivo, y las que empiezan con `>` solo en el segundo. Si los archivos son idénticos, `diff` no produce salida.

Se copia `notas.txt` a `copia.txt`, se agrega la línea `probar` y se ejecuta `diff notas.txt copia.txt`, que muestra `4a5` y `> probar`, indicando que la línea nueva está en el segundo archivo. Luego `diff notas.txt notas.txt && echo "iguales"` no muestra diferencias y, gracias al `&&`, imprime `iguales`.

```bash proyecto
cp notas.txt copia.txt
echo "probar" >> copia.txt
diff notas.txt copia.txt
diff notas.txt notas.txt && echo "iguales"
```
> 4a5
> > probar
> iguales

? `diff a.txt b.txt` no escribe nada. ¿Qué significa?
+ Los dos archivos son iguales
- No pudo leerlos | Entonces mostraría un error.
- Los dos están vacíos | Puede ser, pero lo que dice es que son iguales.
= En la terminal, el silencio suele ser buena noticia: nada que avisar.
