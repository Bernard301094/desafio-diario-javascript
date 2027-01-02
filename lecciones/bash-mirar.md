## Ver un archivo sin abrirlo
`cat` muestra un archivo entero. Si es largo, `head -n 3` da solo las tres primeras líneas y `tail -n 2`, las dos últimas. Los registros de un servidor se miran casi siempre con `tail`, porque lo nuevo está al final.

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
Con un signo más, `tail -n +2` no cuenta desde el final: empieza en la línea 2 y sigue hasta terminar. Es la forma más corta de quitar el encabezado de un CSV.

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
`wc` cuenta: `-l` líneas, `-w` palabras y `-c` bytes. Con un archivo, escribe también su nombre. Si se lo pasas con `<`, recibe solo el contenido y da el número a secas.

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
No hace falta recordar las opciones: casi todos los comandos las explican con `--help`. En tu terminal también está `man ls`, el manual completo, del que se sale con la letra `q`. Con `type -t` sabes qué es un nombre: `file` es un programa y `builtin`, algo que trae el propio Bash.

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
`diff` compara dos archivos. Las líneas que empiezan con `<` están solo en el primero y las de `>`, solo en el segundo. Si son iguales, no escribe nada.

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
