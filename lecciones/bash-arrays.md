## Varios valores en una variable
Una lista va entre paréntesis, separada por espacios. `${a[0]}` es el primero, `"${a[@]}"` son todos y `${#a[@]}`, cuántos. Con `+=( )` agregas.

```bash proyecto
frutas=(pera kiwi "uva negra")
echo "${frutas[0]}"
echo "${#frutas[@]}"
frutas+=(limón)
for f in "${frutas[@]}"; do
  echo "- $f"
done
```
> pera
> 3
> - pera
> - kiwi
> - uva negra
> - limón

? ¿Qué da `$frutas`, sin corchetes?
+ Solo el primero
- Todos, separados por espacios | Para eso hace falta `${frutas[@]}`.
- Un error | No avisa, y por eso confunde.
= Sin `[@]`, Bash toma la posición 0.

## Trozos y borrar
`"${a[@]:1:2}"` son dos valores desde la posición 1. `${a[-1]}` es el último. `unset 'a[0]'` quita uno, pero los demás conservan su número.

```bash proyecto
n=(10 20 30 40)
echo "${n[@]:1:2}"
echo "${n[-1]}"
unset 'n[0]'
echo "${!n[@]}"
```
> 20 30
> 40
> 1 2 3

?? ¿Qué muestra `"${!n[@]}"`?
+ Las posiciones que quedan
- Los valores al revés | El `!` no da la vuelta: pide los números.
- Los valores que faltan | Muestra 1, 2 y 3, que son las que siguen ahí.
= Después de `unset`, la posición 0 no existe: las otras no se corren.

## De un archivo a una lista
`mapfile -t` guarda cada línea en una posición. `-t` quita el salto de línea del final. Con `< <(orden)` guarda lo que escribe una orden.

```bash proyecto
mapfile -t notas < notas.txt
echo "${#notas[@]} notas"
echo "La segunda: ${notas[1]}"
mapfile -t js < <(ls src)
echo "${js[@]}"
```
> 4 notas
> La segunda: actualizar estilos
> app.js utils.js

? ¿Por qué `mapfile` es mejor que `a=($(cat notas.txt))`?
+ Porque guarda líneas enteras, sin partirlas en los espacios
- Porque ocupa menos memoria | No es esa la diferencia.
- Porque ordena las líneas | Las deja en el mismo orden.
= Con `$(cat ...)`, «revisar pruebas» serían dos valores.

## Con nombres en lugar de números
`declare -A` crea una lista con claves de texto, como un objeto de JavaScript. `"${!m[@]}"` son las claves. No tienen orden: si importa, pásalas por `sort`.

```bash proyecto
declare -A stock=([pan]=5 [leche]=0)
stock[miel]=2
echo "${stock[pan]}"
for p in $(printf '%s\n' "${!stock[@]}" |
  sort); do
  echo "$p: ${stock[$p]}"
done
```
> 5
> leche: 0
> miel: 2
> pan: 5

? ¿Qué pasa si olvidas `declare -A`?
+ Las claves de texto cuentan como 0 y se pisan entre sí
- Bash la crea sola al ver un texto | Solo crea listas con números.
- Da un error en la primera línea | No avisa: por eso cuesta encontrarlo.
= Entre corchetes, sin `-A`, Bash espera una cuenta; una palabra que no es variable vale 0.

## Contar con una lista
Cada vuelta suma 1 en la clave de esa palabra. Es lo mismo que `sort | uniq -c`, pero con el resultado a mano para seguir usándolo.

```bash proyecto
declare -A veces
while read -r nivel resto; do
  ((veces[$nivel]++))
done < logs/app.log
echo "INFO: ${veces[INFO]}"
echo "ERROR: ${veces[ERROR]}"
```
> INFO: 3
> ERROR: 2

?? ¿Cuánto vale `veces[WARN]` antes de la primera vez?
+ Nada, y al sumar cuenta como 0
- 1 | Llega a 1 después de sumar.
- Da un error porque no existe | En una cuenta, lo que falta vale 0.
= Por eso no hace falta poner nada en cero.
