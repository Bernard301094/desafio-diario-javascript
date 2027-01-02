## Repetir con una lista
`for` toma cada valor de una lista y ejecuta lo que hay entre `do` y `done`. La lista puede ser palabras, números con `{1..5}` o archivos con un comodín.

```bash proyecto
for dia in lunes martes; do
  echo "Hoy es $dia"
done
for n in {1..3}; do
  echo "$n x 7 = $((n * 7))"
done
```
> Hoy es lunes
> Hoy es martes
> 1 x 7 = 7
> 2 x 7 = 14
> 3 x 7 = 21

? ¿Cuántas veces se repite `for x in {0..5}`?
+ 6
- 5 | El 0 también cuenta: 0, 1, 2, 3, 4 y 5.
- 4 | Los dos extremos están incluidos.
= `{0..5}` incluye el primero y el último.

## Con archivos
Con un comodín, cada vuelta es un archivo. Pon la variable entre comillas: así funciona también con los nombres que tienen espacios.

```bash proyecto
for f in src/*.js; do
  echo "$f: $(wc -l < "$f") líneas"
done
```
> src/app.js: 2 líneas
> src/utils.js: 2 líneas

? ¿Por qué no conviene `for f in $(ls)`?
+ Porque parte los nombres que tienen espacios
- Porque `ls` no muestra los archivos | Los muestra, pero como texto suelto.
- Porque es más largo | El problema no es el largo.
= El comodín da los nombres enteros, sin pasar por texto.

## Renombrar muchos
Un bucle con un recorte cambia el nombre de todos. Prueba primero con `echo` delante de `mv`: muestra lo que haría, sin hacerlo.

```bash proyecto
touch a.jpeg b.jpeg
for f in *.jpeg; do
  mv "$f" "${f%.jpeg}.jpg"
done
ls *.jpg
```
> a.jpg
> b.jpg

?? ¿Qué da `${f%.jpeg}.jpg` cuando `f` es `a.jpeg`?
+ `a.jpg`
- `a.jpeg.jpg` | `%.jpeg` quita el final antes de agregar el nuevo.
- `.jpg` | Queda la `a`, que es lo que no coincide.
= Primero quita un final y después escribe otro.

## Sumar mientras recorres
Una variable creada antes del bucle guarda lo que se va juntando. Aquí, los números que recibe el guion, con `"$@"`.

```bash proyecto
cat > suma.sh <<'FIN'
total=0
for n in "$@"; do
  ((total += n))
done
echo "$total"
FIN
bash suma.sh 5 10 20
bash suma.sh
```
> 35
> 0

? ¿Qué pasa si `total=0` va dentro del bucle?
+ Vuelve a 0 en cada vuelta y queda solo el último
- Suma más rápido | No es más rápido, y el resultado es otro.
- Da un error | Funciona, pero no suma.
= Lo que se acumula se prepara antes de empezar.

## Contar con tres partes
`for ((i = 1; i <= 3; i++))` es el `for` de otros lenguajes: dónde empieza, hasta cuándo y qué cambia. Hace falta cuando el límite está en una variable, porque `{1..$n}` no funciona.

```bash proyecto
n=3
for ((i = n; i >= 1; i--)); do
  echo "$i..."
done
echo {1..$n}
```
> 3...
> 2...
> 1...
> {1..3}

?? ¿Por qué la última línea no escribe `1 2 3`?
+ Porque Bash abre las llaves antes de mirar las variables
- Porque `n` cambió en el bucle | `n` sigue valiendo 3; la que cambia es `i`.
- Porque falta un espacio | Con espacios tampoco funciona.
= Con una variable, usa esta forma o `seq 1 "$n"`.
