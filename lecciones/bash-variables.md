## Guardar y usar
En Bash no se dejan espacios alrededor del `=` cuando guardas una variable, porque el shell interpreta cualquier espacio como un separador. Cuando usas la variable, se escribe con un `$`. Si el nombre de la variable está seguido de letras sin separación, se deben colocar entre llaves para que el shell sepa dónde termina el nombre.

En el ejemplo se crea la variable `archivo` con el valor `notas.txt` y la variable `copia` con el valor `2`. Al usar `echo "Abro $archivo"` el `$archivo` se sustituye por `notas.txt`. En la segunda línea, `${archivo}.v$copia` muestra cómo se puede concatenar el nombre de la variable con texto adicional, resultando en `notas.txt.v2`.

Un error común es escribir `archivo = "notas.txt"` con espacios; el shell lo interpreta como un comando llamado `archivo` con argumentos `=` y `"notas.txt"`, lo que provoca un error de comando no encontrado.

```bash proyecto
archivo="notas.txt"
copia=2
echo "Abro $archivo"
echo "${archivo}.v$copia"
```
> Abro notas.txt
> notas.txt.v2

? ¿Qué pasa con `edad = 23`?
+ Bash busca un comando llamado `edad` y no lo encuentra
- Guarda 23 en `edad` | Para eso no puede haber espacios: `edad=23`.
- Guarda « 23», con el espacio | No llega a guardar nada.
= El espacio separa una orden de sus datos. Por eso `=` va pegado.

## Comillas dobles y simples
Dentro de comillas dobles, el shell expande las variables, mientras que dentro de comillas simples se mantiene el texto tal cual. Cuando no se usan comillas, un valor con espacios se divide en varios argumentos, lo que suele causar problemas.

El script muestra que `nombre="Ana Ruiz"` guarda el nombre con espacios. `echo "$nombre"` imprime `Ana Ruiz` con los espacios intactos. `echo $nombre` elimina los espacios adicionales y muestra `Ana Ruiz`. `echo '$nombre'` muestra literalmente `$nombre` porque las comillas simples evitan la expansión.

Al usar comillas dobles, se evita que el shell interprete caracteres especiales como `$`, `` o `` dentro del texto, lo que garantiza que la variable se expanda correctamente.

```bash proyecto
nombre="Ana   Ruiz"
echo "$nombre"
echo $nombre
echo '$nombre'
```
> Ana   Ruiz
> Ana Ruiz
> $nombre

? ¿Qué imprime?
```bash proyecto
precio=5
echo 'Cuesta $precio'
```
+ `Cuesta $precio`
- `Cuesta 5` | Para eso hacen falta comillas dobles.
- `Cuesta` | La variable existe; es que aquí no se mira.
= Las comillas simples son literales: lo que ves es lo que sale.

## El resultado de una orden
El operador `$(...)` ejecuta un comando y reemplaza la expresión por la salida del comando. Esto permite capturar resultados y usarlos dentro de variables o en cadenas.

El ejemplo ejecuta `grep -c ERROR logs/app.log`, guardando el número de líneas con `ERROR` en `errores`. Luego `echo "Hay $errores errores"` muestra ese número. En la segunda línea, `$(wc -l < notas.txt)` cuenta líneas de `notas.txt` y se muestra como `Y 4 notas`.

Si el comando dentro de `$(...)` falla, la variable quedará vacía y el script seguirá ejecutándose; es importante comprobar el código de salida cuando el resultado sea crítico.

```bash proyecto
errores=$(grep -c ERROR logs/app.log)
echo "Hay $errores errores"
echo "Y $(wc -l < notas.txt) notas"
```
> Hay 2 errores
> Y 4 notas

? ¿Qué guarda `hoy=$(date +%F)`?
+ La fecha que escribe ese comando
- El texto `date +%F` | Sin los paréntesis, con comillas, sería el texto.
- La orden, para ejecutarla después | Se ejecuta en ese momento, una sola vez.
= Dentro puede ir cualquier tubería, por larga que sea.

## Un valor por si falta
Los parámetros de sustitución `${var:-valor}` y `${var:?mensaje}` permiten valores por defecto y validación. Si la variable está vacía o no existe, se usa el valor por defecto; si se usa `:?`, el script se detiene con un mensaje.

El script crea un archivo `saluda.sh` que usa `${1:-mundo}` para tomar el primer argumento o usar `mundo` si no se pasa ninguno. Al ejecutar `bash saluda.sh` se imprime `Hola, mundo`; con `bash saluda.sh Eva` se imprime `Hola, Eva`.

Un error frecuente es usar `${var:-valor}` sin verificar si la variable realmente está definida; si se necesita un error claro, se debe usar `${var:?mensaje}`.

```bash proyecto
cat > saluda.sh <<'FIN'
nombre="${1:-mundo}"
echo "Hola, $nombre"
FIN
bash saluda.sh
bash saluda.sh Eva
```
> Hola, mundo
> Hola, Eva

? ¿Qué imprime?
```bash proyecto
puerto=""
echo "${puerto:-8080}"
```
+ `8080`
- Una línea vacía | El `:-` también cubre el caso de una variable vacía.
- `puerto` | Se usa su valor o el otro, nunca el nombre.
= Así un argumento se vuelve opcional.

## Que llegue a otros programas
Las variables en Bash son locales al proceso actual. Para que programas externos las vean, se usan `export`. Con `readonly` se evita que la variable sea modificada después de su creación.

El ejemplo asigna `a=1` y `export b=2`. Luego se ejecuta un subshell con `bash -c 'echo "a=$a b=$b"'`. El subshell no ve `a` porque no se exportó, pero sí ve `b`, mostrando `a= b=2`.

Si se intenta cambiar una variable marcada como `readonly`, el shell mostrará un error y no permitirá la modificación; esto es útil para proteger valores críticos en scripts complejos.

```bash proyecto
a=1
export b=2
bash -c 'echo "a=$a b=$b"'
```
> a= b=2

?? ¿Por qué `a` sale vacía?
+ Porque no se exportó: el otro programa no la recibe
- Porque `1` no es un texto | Todo es texto en Bash, también los números.
- Porque se creó antes que `b` | El orden no importa aquí.
= `env` muestra todas las exportadas; `PATH` y `HOME` son dos de ellas.
