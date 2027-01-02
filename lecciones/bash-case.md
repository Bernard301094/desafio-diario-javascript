## Elegir entre varios
`case` compara el valor con los patrones listados y ejecuta el bloque que coincida. Cada bloque termina con `;;` y el conjunto se cierra con `esac`. El patrón `*` sirve como “cualquier otra cosa” y garantiza que siempre haya una respuesta.

En el ejemplo, la variable `archivo` contiene `musica.mp3`. El primer patrón `*.jpg|*.png` no coincide, el segundo `*.mp3` sí, por lo que se ejecuta `echo "audio"`. El resultado es la palabra `audio` que aparece en la salida.

Si el archivo fuera `foto.jpg`, el primer bloque se activaría y se imprimiría `imagen`. Si no se incluyera el patrón `*`, un archivo con extensión desconocida no produciría salida.

```bash proyecto
archivo="musica.mp3"
case "$archivo" in
  *.jpg|*.png) echo "imagen" ;;
  *.mp3) echo "audio" ;;
  *) echo "otro" ;;
esac
```
> audio

? ¿Qué pasaría si `*)` fuera el primer caso?
+ Siempre se ejecutaría ese y nunca los demás
- Nada: el orden no importa | Se prueban de arriba abajo y gana el primero.
- Daría un error | Es válido, pero inútil.
= `*` coincide con todo: va al final.

## Las órdenes de un guion
El guion clásico permite ejecutar distintas tareas con un solo archivo. El primer argumento (`${1:-ayuda}`) determina la acción; si no se pasa, se muestra ayuda. El operador `|` permite abreviaturas como `ver|v` para la misma acción.

El script `tareas.sh` se invoca con `contar`, lo que hace que el bloque `contar)` se ejecute y cuente líneas de `notas.txt`. Al ejecutarlo sin argumentos, se muestra el mensaje de ayuda. La salida muestra `4` y luego la instrucción de uso.

Un error común es pasar un argumento que no coincide con ninguno de los patrones; el bloque `*)` captura ese caso y muestra la ayuda. Si se omite el `esac`, el script fallará con un error de sintaxis.

```bash proyecto
cat > tareas.sh <<'FIN'
case "${1:-ayuda}" in
  ver|v) cat notas.txt ;;
  contar) wc -l < notas.txt ;;
  *) echo "Uso: tareas.sh ver|contar" ;;
esac
FIN
bash tareas.sh contar
bash tareas.sh
```
> 4
> Uso: tareas.sh ver|contar

?? ¿Qué hace `${1:-ayuda}` si no se pasa nada?
+ Usa `ayuda`, que cae en el último caso
- Da un error porque falta `$1` | Para eso está el valor después de `:-`.
- Repite la última orden | El guion no recuerda nada entre una vez y otra.
= Sin argumentos, lo más amable es mostrar cómo se usa.

## Preguntar
`read` captura una línea de entrada y la asigna a la variable indicada. La opción `-p` muestra un mensaje antes de leer, y `-r` evita que las barras invertidas se interpreten como secuencias de escape.

En el ejemplo, se pregunta por el nombre y luego por una confirmación. Si el usuario escribe `s` o `S`, se ejecuta el bloque `Borrado`. De lo contrario, se ejecuta el bloque `No toqué nada`.

Un error frecuente es olvidar `-r`; sin él, una barra invertida al principio de la respuesta se eliminaría. Además, si la variable no se inicializa, `case` puede fallar al comparar con una cadena vacía.

```bash proyecto
read -r -p "¿Tu nombre? " nombre
read -r -p "¿Borro todo? (s/n) " resp
case "$resp" in
  [sS]*) echo "Borrado, $nombre" ;;
  *) echo "No toqué nada, $nombre" ;;
esac
```
< Ana
< no
> ¿Tu nombre? Ana
> ¿Borro todo? (s/n) no
> No toqué nada, Ana

?? ¿Qué respuestas acepta `[sS]*`?
+ Cualquiera que empiece con s, mayúscula o minúscula
- Solo `s` o `S` | El `*` permite que siga algo más: «sí», «Seguro».
- Solo «sS» | Los corchetes son una letra de las que hay dentro.
= Así sirven «s», «S», «si» y «Sí».

## Un menú que se repite
El bucle `while true` mantiene el menú activo hasta que el usuario elige salir con `break`. Cada opción dentro de `case` realiza una tarea específica.

El script muestra un menú con dos opciones. Al elegir `1`, se muestra la primera línea de `notas.txt`. Al elegir `2`, se ejecuta `break` y el bucle termina, mostrando `Adiós`.

Un error típico es usar `exit` en lugar de `break`; esto terminaría el script completo, lo que puede ser inesperado si el menú está dentro de un subshell.

```bash proyecto
while true; do
  read -r -p "1) notas 2) salir: " op
  case "$op" in
    1) head -n 1 notas.txt ;;
    2) break ;;
    *) echo "No existe esa opción" ;;
  esac
done
echo "Adiós"
```
< 1
< 9
< 2
> 1) notas 2) salir: 1
> revisar pruebas
> 1) notas 2) salir: 9
> No existe esa opción
> 1) notas 2) salir: 2
> Adiós

? ¿Qué hace `break` dentro de ese `case`?
+ Termina el `while`
- Termina solo el `case` | El caso ya termina con `;;`.
- Termina el guion | Eso es `exit`.
= Después de `break` sigue lo que hay debajo de `done`.
