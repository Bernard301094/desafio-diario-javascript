## Guardar y usar
Una variable se guarda **sin espacios** alrededor del `=` y se usa con `$`. Si después del nombre siguen letras, ponlo entre llaves: `${nombre}s`.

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
Entre comillas dobles, `$variable` se reemplaza por su valor. Entre simples, todo queda tal cual. Usa dobles casi siempre: sin comillas, un valor con espacios se parte en varios.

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
`$(...)` ejecuta una orden y deja en su lugar lo que escribió. Así guardas un resultado en una variable o lo metes en un texto.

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
`${nombre:-otro}` usa `otro` si la variable está vacía o no existe. `${nombre:?mensaje}` detiene el guion con ese mensaje. Van muy bien con los argumentos.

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
Una variable común vive solo en tu guion. Con `export` la reciben también los programas que ejecutes. Con `readonly` no se puede cambiar.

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
