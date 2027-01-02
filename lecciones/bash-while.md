## Mientras se cumpla
`while` repite mientras la condición dé bien. Algo tiene que cambiar en cada vuelta, o no termina nunca. En tu terminal, Ctrl+C corta un bucle que se quedó dando vueltas.

```bash proyecto
n=3
while ((n > 0)); do
  echo "$n"
  ((n--))
done
echo "¡Ya!"
```
> 3
> 2
> 1
> ¡Ya!

? ¿Qué pasa si olvidas `((n--))`?
+ El bucle no termina nunca
- Se repite una sola vez | La condición sigue siendo cierta: vuelve a entrar.
- Da un error de sintaxis | Está bien escrito; solo que no avanza.
= Pregúntate siempre qué hace que la condición deje de cumplirse.

## Leer un archivo línea por línea
`while read` da una línea por vuelta. El archivo entra por el final, después de `done`. `IFS=` y `-r` hacen que la línea llegue tal cual, con sus espacios.

```bash proyecto
n=0
while IFS= read -r linea; do
  ((n++))
  echo "$n. $linea"
done < notas.txt
```
> 1. revisar pruebas
> 2. actualizar estilos
> 3. subir cambios
> 4. revisar pruebas

?? ¿Por qué se detiene al terminar el archivo?
+ Porque `read` falla cuando no quedan líneas
- Porque `n` llega a 4 | `n` solo cuenta: no decide nada.
- Porque `done` cierra el archivo | `done` solo marca dónde termina el bucle.
= `while` repite mientras la orden salga bien, y leer sin nada que leer sale mal.

## Separar en columnas
Con varias variables, `read` reparte la línea. `IFS=,` dice que se separa por comas. Así se recorre un CSV.

```bash proyecto
tail -n +2 datos/ventas.csv > v.csv
while IFS=, read -r prod cat monto; do
  if ((monto >= 12)); then
    echo "$prod ($cat): $monto"
  fi
done < v.csv
```
> cafe (bebidas): 12
> torta (panaderia): 20

? Con `IFS=, read -r a b` y la línea `1,2,3`, ¿qué queda en `b`?
+ `2,3`
- `2` | La última variable se lleva todo lo que sobra.
- `3` | Se reparten en orden, no desde el final.
= Si hay más partes que variables, la última se queda con el resto.

## Saltar y cortar
`continue` pasa a la vuelta siguiente y `break` termina el bucle. Sirven en `while` y en `for`.

```bash proyecto
while read -r nivel texto; do
  [[ "$nivel" == INFO ]] && continue
  echo "$texto"
  [[ "$nivel" == ERROR ]] && break
done < logs/app.log
```
> memoria al 70%
> fallo al conectar

?? ¿Por qué solo muestra un error, si hay dos?
+ Porque `break` termina el bucle después del primero
- Porque `continue` salta el segundo | `continue` solo salta las líneas INFO.
- Porque los errores van por otra salida | Aquí son texto de un archivo, como los demás.
= Con `break`, el resto del archivo no se lee.

## El bucle y la tubería
Con `orden | while read`, el bucle corre aparte y sus variables se pierden al terminar. Para conservarlas, usa `done < archivo` o `done < <(orden)`.

```bash proyecto
n=0
grep ERROR logs/app.log | while read -r l; do
  ((n++))
done
echo "con tubería: $n"
while read -r l; do
  ((n++))
done < <(grep ERROR logs/app.log)
echo "sin tubería: $n"
```
> con tubería: 0
> sin tubería: 2

? ¿Por qué con la tubería `n` queda en 0?
+ Porque el bucle trabaja con una copia de las variables
- Porque `grep` no encontró nada | Encontró dos líneas, como se ve después.
- Porque `((n++))` no funciona en un bucle | Funciona: lo que se pierde es el resultado.
= Cada parte de una tubería es un proceso aparte, con sus propias variables.
