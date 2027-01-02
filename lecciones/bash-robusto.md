## Detenerse cuando algo falla
Por defecto, un guion sigue aunque una orden falle. `set -e` lo detiene. Con `|| ...` dices que ese fallo está previsto, y entonces sigue.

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
`set -u` detiene el guion si usas una variable que no existe: un error de tipeo ya no pasa en silencio. `set -o pipefail` hace que una tubería falle si falla cualquiera de sus partes. Las tres juntas: `set -euo pipefail`.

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
`trap` ejecuta algo cuando el guion termina, también si falla. `mktemp` crea un archivo temporal con un nombre que no se repite. Juntos: lo temporal nunca queda tirado.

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
`getopts` lee opciones como `-n 5` o `-v`. En `"n:v"`, los dos puntos dicen que `n` lleva un valor, que queda en `$OPTARG`. Después, `shift` las descarta y queda el resto.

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
`bash -n guion.sh` comprueba si está bien escrito, sin ejecutarlo. `bash -x guion.sh` muestra cada orden antes de ejecutarla, con los valores puestos. `shellcheck`, que se instala aparte, encuentra comillas olvidadas y otros descuidos.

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
