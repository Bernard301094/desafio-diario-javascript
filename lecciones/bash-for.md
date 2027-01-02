## Repetir con una lista
El `for` funciona como una cinta transportadora: cada elemento de la lista pasa por la misma estación de trabajo entre `do` y `done`. La lista puede estar formada por palabras simples, rangos numéricos como `{1..5}` o por los nombres que devuelve un comodín.

En el ejemplo, la primera estructura `for dia in lunes martes; do … done` toma la palabra `lunes` y luego `martes`, ejecutando `echo "Hoy es $dia"` en cada paso. La segunda, `for n in {1..3}; do … done`, genera los números 1, 2 y 3 y muestra el resultado de multiplicarlos por 7.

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
Usar un comodín es como abrir una caja que contiene todos los archivos que coinciden con el patrón. Cada vuelta del bucle asigna a la variable `f` el nombre completo del archivo, por eso se recomienda encerrarla entre comillas para que los nombres con espacios no se rompan.

En el ejemplo `for f in src/*.js; do … done` recorre `src/app.js` y `src/utils.js`. Con `wc -l < "$f"` se cuenta cuántas líneas tiene cada archivo, mostrando `src/app.js: 2 líneas` y `src/utils.js: 2 líneas`.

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
Renombrar varios archivos con un bucle es como cambiar la etiqueta de cada caja en una línea. El recorte `${f%.jpeg}` elimina la extensión antigua del nombre, permitiendo construir el nuevo nombre con la extensión `.jpg`.

El código crea `a.jpeg` y `b.jpeg`, luego `for f in *.jpeg; do … done` ejecuta `mv "$f" "${f%.jpeg}.jpg"`. Al final, `ls *.jpg` muestra `a.jpg` y `b.jpg`. Prueba siempre con `echo` antes de `mv` para ver qué haría el comando sin ejecutarlo.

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
Una variable creada antes del bucle actúa como un acumulador que guarda lo que se va sumando. Aquí, los números que recibe el guion se recorren con `"$@"`, que representa todos los argumentos pasados al script.

El script `suma.sh` inicia `total=0` y usa `for n in "$@"; do … done` para sumar cada número con `((total += n))`. Al ejecutar `bash suma.sh 5 10 20` muestra `35`, y `bash suma.sh` muestra `0` porque no hay argumentos.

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
El formato `for ((i = 1; i <= 3; i++))` es el `for` clásico de otros lenguajes: define dónde empieza, hasta cuándo y cómo cambia la variable. Es necesario cuando el límite está en una variable, porque `{1..$n}` no se expande correctamente.

El código define `n=3` y usa `for ((i = n; i >= 1; i--)); do … done` para contar hacia atrás, mostrando `3...`, `2...` y `1...`. Luego `echo {1..$n}` muestra `{1..3}` literalmente, demostrando que la expansión de rangos no funciona con variables.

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
