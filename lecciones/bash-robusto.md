## Detenerse cuando algo falla
En Bash, cada orden se ejecuta una tras otra sin preguntar si la anterior tuvo éxito; por eso, si una copia falla, el script sigue y puede producir resultados inesperados. `set -e` cambia ese comportamiento: al encontrar un error, el intérprete sale inmediatamente. En el ejemplo, `cp nada.txt copia.txt` genera un error, y gracias a `set -e` el `echo "nunca llego"` nunca se ejecuta. El script termina con código 1, que capturamos con `|| echo "falló: $?"`.

Usar `||` después del script permite ejecutar una acción alternativa solo cuando el script finaliza con error. Así, el mensaje "falló: 1" se muestra porque el código de salida fue 1. No hay errores adicionales en este fragmento.

```bash proyecto
cat > frena.sh <<'FIN'
set -e
cp nada.txt copia.txt 2> /dev/null
echo "nunca llego"
FIN
bash frena.sh || echo "falló: $?"
```
> falló: 1

? Sin `set -e`, `cd carpeta` falla y la línea siguiente es `rm *`. ¿Qué pasa?
+ Borra los archivos de la carpeta donde estabas
- Nada: el guion se detiene | Para eso hace falta `set -e`.
- Borra los de `carpeta` igual | Nunca entró en ella.
= Es uno de los accidentes más conocidos. También sirve `cd carpeta || exit 1`.

## Variables vacías y tuberías
`set -u` obliga a que cualquier variable no declarada cause la terminación del script, evitando que un typo pase desapercibido. En el ejemplo, la variable `carpeta` está bien escrita, pero `carpetta` no existe; al llegar a esa línea, Bash aborta. `set -o pipefail` hace que una tubería falle si cualquiera de sus componentes falla, y al combinarlo con `-e` y `-u` obtenemos `set -euo pipefail`, que detiene el script en cualquier situación inesperada.

La salida muestra "Copio datos" antes del fallo y luego el mensaje "se detuvo", confirmando que el script se interrumpió justo cuando intentó usar la variable inexistente.

```bash proyecto
cat > estricto.sh <<'FIN'
set -euo pipefail
carpeta="datos"
echo "Copio $carpeta"
echo "Borro $carpetta"
FIN
bash estricto.sh 2> /dev/null ||
  echo "se detuvo"
```
> Copio datos
> se detuvo

? ¿Por qué es peligroso `rm -rf "$carpeta/"` si `carpeta` está vacía?
+ Porque queda `rm -rf /`
- Porque borra dos veces | El problema es qué borra.
- Porque `-f` no avisa si no existe | Eso es lo de menos.
= Con `set -u`, o con `${carpeta:?}`, el guion se detiene antes.

## Limpiar siempre
`trap` permite registrar una acción que se ejecutará cuando el script termine, sea por éxito o por error. En el ejemplo, `t=$(mktemp)` crea un archivo temporal con nombre único; la línea `trap 'rm -f "$t"; echo "limpié"' EXIT` indica que al salir se debe borrar ese archivo y mostrar "limpié".

Después, `sort notas.txt > "$t"` escribe el contenido ordenado en el archivo temporal y `wc -l < "$t"` cuenta sus líneas, mostrando "4". Finalmente, `exit 1` fuerza un error; al salir, el `trap` se dispara, elimina el archivo y muestra "limpié". El mensaje final "código 1" proviene del `|| echo "código $?"` externo.

```bash proyecto
cat > limpio.sh <<'FIN'
t=$(mktemp)
trap 'rm -f "$t"; echo "limpié"' EXIT
sort notas.txt > "$t"
wc -l < "$t"
exit 1
FIN
bash limpio.sh || echo "código $?"
```
> 4
> limpié
> código 1

?? ¿Cuándo se ejecuta lo que se dejó en `trap ... EXIT`?
+ Al terminar el guion, salga bien o mal
- En el momento de escribir `trap` | Ahí solo queda anotado.
- Solo si hay un error | También cuando todo sale bien.
= Se escribe una vez, al principio, y vale para todas las salidas.

## Opciones propias
`getopts` analiza opciones de línea de comandos de forma estructurada. En el script, `while getopts "n:v" op; do` indica que la opción `-n` espera un argumento (por el `:`) y `-v` es una bandera sin argumento. Cuando se procesa `-v`, el caso `v)` ejecuta `echo "leyendo..."`; cuando se procesa `-n 1`, el caso `n)` asigna `n="$OPTARG"`, quedando `n=1`.

Después del bucle, `shift $((OPTIND - 1))` descarta las opciones procesadas, dejando solo los argumentos restantes, que en este caso es `notas.txt`. Finalmente, `head -n "$n" "$1"` muestra la primera línea del archivo, produciendo la salida "revisar pruebas" junto al mensaje previo "leyendo...".

```bash proyecto
cat > ver.sh <<'FIN'
n=10
while getopts "n:v" op; do
  case "$op" in
    n) n="$OPTARG" ;;
    v) echo "leyendo..." ;;
    *) exit 1 ;;
  esac
done
shift $((OPTIND - 1))
head -n "$n" "$1"
FIN
bash ver.sh -v -n 1 notas.txt
```
> leyendo...
> revisar pruebas

?? ¿Para qué va `shift $((OPTIND - 1))`?
+ Para quitar las opciones y que `$1` sea el archivo
- Para repetir el bucle | El bucle ya terminó.
- Para contar las opciones | `OPTIND` ya las contó: aquí se descartan.
= Sin esa línea, `$1` sería `-v`.

## Encontrar el error
`bash -n guion.sh` verifica la sintaxis del script sin ejecutarlo, útil para detectar errores de escritura antes de correrlo. `bash -x guion.sh` habilita el modo de depuración, mostrando cada orden antes de ejecutarla junto con los valores de variables, lo que ayuda a seguir el flujo del script.

`shellcheck` es una herramienta externa que analiza scripts en busca de problemas comunes como comillas faltantes, uso de variables sin declarar o construcciones poco seguras. Instalarla con `pkg install shellcheck` y ejecutarla (`shellcheck respaldo.sh`) brinda recomendaciones que mejoran la calidad y robustez del código.

```bash fijo
bash -n respaldo.sh
bash -x respaldo.sh
pkg install shellcheck
shellcheck respaldo.sh
```

? Un guion borra algo que no debía. ¿Qué usas para ver con qué valores se ejecuta cada orden?
+ `bash -x`
- `bash -n` | Solo revisa la sintaxis: no ejecuta nada.
- `set -e` | Detiene el guion si algo falla, pero no muestra valores.
= Y mientras pruebas, pon `echo` delante de los `rm`.
