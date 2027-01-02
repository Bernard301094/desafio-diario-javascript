## Mientras se cumpla
Imagina un semáforo que solo cambia a verde cuando el contador llega a cero. `while` verifica esa condición antes de cada vuelta. Si nada cambia dentro del bucle, la condición sigue siendo verdadera y el programa se queda atrapado en un ciclo infinito.

En el ejemplo, la variable `n` inicia en 3. El bucle imprime su valor y luego la reduce con `((n--))`. Cuando `n` llega a 0, la condición `n > 0` deja de cumplirse, el bucle termina y se imprime el mensaje final.

Si olvidas incluir la instrucción que modifica la variable de control, el bucle nunca termina. En la terminal, puedes interrumpir un proceso que se quedó congelado presionando la combinación de teclas Ctrl+C.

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
Pensemos en un archivo de texto como una lista de compras. `while read` toma una línea a la vez y la guarda en una variable. La sintaxis `IFS=` y la bandera `-r` aseguran que los espacios al inicio o final de la línea se conserven tal cual aparecen en el archivo.

El código lee `notas.txt` línea por línea. La variable `n` cuenta las iteraciones y se imprime junto con el contenido de `linea`. El redireccionamiento `< notas.txt` al final del bucle indica que la entrada proviene de ese archivo específico.

Un error común es olvidar el redireccionamiento de entrada. Si no especificas de dónde leer, `read` esperará que el usuario escriba en la terminal en lugar de procesar el archivo automáticamente, bloqueando la ejecución.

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
Cuando los datos están separados por comas, como en un CSV, `read` puede repartirlos en varias variables. Al definir `IFS=,`, le indicas al shell que la coma es el delimitador. Cada parte de la línea se asigna a la variable correspondiente en el orden que aparezcan.

Primero se crea `v.csv` sin la cabecera usando `tail`. Luego, el bucle lee `prod`, `cat` y `monto`. Si `monto` es mayor o igual a 12, se imprime el producto, su categoría y el valor. Esto permite filtrar solo las ventas relevantes del archivo original.

Si el archivo tiene espacios después de las comas, esos espacios se incluirán en las variables. Para evitarlo, podrías limpiar los datos antes de procesarlos o usar herramientas específicas para manejar formatos CSV con más precisión.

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
A veces necesitas ignorar ciertas líneas o detener el proceso por completo. `continue` salta al final del bucle y pasa a la siguiente iteración, mientras que `break` rompe el ciclo y sale de él inmediatamente. Ambos son útiles para filtrar o detener procesos basados en el contenido.

El bucle lee `nivel` y `texto` de `logs/app.log`. Si el nivel es INFO, `continue` ignora esa línea. Si es ERROR, se imprime el texto y `break` termina el bucle. Así, solo se procesan los mensajes importantes hasta encontrar el primer error crítico.

Confundir `continue` con `break` es un error frecuente. Si usas `break` cuando solo querías saltar una línea, el programa dejará de procesar el resto del archivo prematuramente, perdiendo información que podría ser necesaria después.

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
Cuando usas una tubería `|`, el bucle `while` se ejecuta en un subproceso separado. Esto significa que cualquier variable que modifiques dentro del bucle se pierde al terminar, porque el subproceso termina y no comparte memoria con el proceso principal.

En el primer caso, `n` se incrementa dentro del bucle conectado por tubería, pero al imprimirse fuera, sigue siendo 0. En el segundo caso, usando `< <(orden)`, el bucle corre en el proceso principal, por lo que `n` conserva el valor 2 y se imprime correctamente.

Si necesitas usar las variables modificadas en el bucle después de que termine, evita la tubería directa. Usa la redirección de entrada desde un subshell o un archivo temporal para que las variables permanezcan accesibles en el contexto principal del script.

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
