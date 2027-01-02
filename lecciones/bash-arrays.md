## Varios valores en una variable
En Bash, una lista se escribe entre paréntesis y cada valor ocupa una posición numerada. El primer valor se accede con `${a[0]}`, todos con `${a[@]}` y la longitud con `${#a[@]}`. El operador `+=` añade un nuevo elemento al final, manteniendo el orden.

El ejemplo declara `frutas=(pera kiwi "uva negra")`, muestra el primero con `${frutas[0]}` y la cantidad con `${#frutas[@]}`. Luego añade `limón` con `frutas+=(limón)` y recorre la lista con un bucle `for`, imprimiendo cada fruta con un guión.

El valor `"uva negra"` demuestra que los espacios se conservan cuando se citan los elementos. Si se omiten las comillas, Bash los dividiría en dos tokens.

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
Los índices negativos permiten acceder desde el final: `${a[-1]}` devuelve el último elemento. La sintaxis `${a[@]:1:2}` extrae dos valores empezando en la posición 1. El comando `unset 'a[0]'` elimina el primer elemento pero deja los índices de los demás intactos, por lo que el siguiente elemento pasa a ser el índice 1.

El ejemplo crea `n=(10 20 30 40)`, muestra los valores 20 y 30 con `${n[@]:1:2}` y el último con `${n[-1]}`. Después `unset 'n[0]'` elimina el primer elemento y `${!n[@]}` lista los índices restantes: 1 2 3.

Al usar `unset`, el índice 0 desaparece, pero los índices 1, 2 y 3 permanecen. Si luego se intenta acceder con `${n[0]}`, se obtendrá un valor vacío, lo que puede provocar errores si no se comprueba la existencia del índice.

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
Para leer un archivo línea por línea en una lista, `mapfile -t` asigna cada línea a una posición, eliminando el salto de línea gracias a la opción `-t`. La redirección `< <(orden)` captura la salida de un comando y la almacena en la lista.

El ejemplo lee `notas.txt` en la lista `notas`, muestra su longitud y la segunda línea. Luego lee el contenido del directorio `src` con `ls src` y almacena cada nombre de archivo en `js`, que se imprime como una lista separada por espacios.

Si el archivo está vacío, `mapfile` crea una lista vacía y `${#notas[@]}` será 0. Es importante verificar la longitud antes de acceder a índices para evitar mensajes de error.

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
Con `declare -A` se crean listas asociativas donde cada elemento tiene una clave de texto. Se accede a los valores con `${m[clave]}` y a las claves con `${!m[@]}`. Como las claves no tienen orden, se pueden ordenar con `sort` si se necesita una presentación ordenada.

El ejemplo declara `stock` con claves `pan` y `leche`, añade `miel`, muestra el valor de `pan` y luego recorre las claves ordenadas con `sort`, imprimiendo cada clave y su valor.

Al usar `sort`, el orden de salida cambia, pero la asociación clave‑valor permanece. Si se intenta acceder a una clave que no existe, Bash devuelve una cadena vacía sin error, lo que puede llevar a resultados inesperados si no se verifica la existencia de la clave.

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
Para contar ocurrencias, se puede usar una lista asociativa donde cada clave es una palabra y su valor es el contador. En cada iteración se incrementa con `((veces[$nivel]++))`. Al final, se imprime el contador de cada nivel.

El ejemplo lee `logs/app.log` línea por línea, separa el nivel (`INFO`, `ERROR`) y aumenta su contador. Luego muestra los contadores de `INFO` y `ERROR` con `echo`.

Si el archivo contiene líneas vacías o con un formato inesperado, la lectura con `read -r nivel resto` puede asignar valores incorrectos a `nivel`, lo que afectaría el conteo. Es recomendable validar el formato antes de incrementar el contador.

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
