## Salió bien o salió mal
El código de salida es como la señal que deja una orden al terminar: 0 significa que todo salió bien, cualquier otro número indica algún problema. Bash guarda ese número en la variable `$?`, y `if` lo revisa para decidir si entra al bloque `then`.

En el ejemplo se busca la palabra `ERROR` en `logs/app.log`; si la encuentra, `grep -q` devuelve 0 y se muestra *Revisa el registro*. Después se ejecuta otro `grep -q` que no encuentra `FATAL`, por eso `$?` vale 1 y se imprime *código 1*.

```bash proyecto
if grep -q ERROR logs/app.log; then
  echo "Revisa el registro"
fi
grep -q FATAL logs/app.log
echo "código $?"
```
> Revisa el registro
> código 1

? ¿Qué código devuelve una orden que salió bien?
+ 0
- 1 | El 1 es un error, o «no encontré nada».
- El número de líneas que escribió | El código no tiene que ver con lo que escribe.
= Al revés que en JavaScript: aquí 0 es «sí».

## Preguntar por archivos
`[[ ]]` es la herramienta de Bash para hacer pruebas dentro de un script. Los operadores `-f`, `-d` y `-s` verifican, respectivamente, si un nombre corresponde a un archivo regular, a un directorio o a un archivo con contenido. El signo `!` niega la prueba.

En el código se comprueba si `notas.txt` existe como archivo; al encontrarse, se muestra *hay notas*. Luego, con `[[ ! -d respaldo ]] && mkdir respaldo` se crea el directorio solo si no existía, y `ls -d r*` lista los nombres que empiezan con `r`, mostrando *respaldo*.

```bash proyecto
if [[ -f notas.txt ]]; then
  echo "hay notas"
else
  echo "no hay notas"
fi
[[ ! -d respaldo ]] && mkdir respaldo
ls -d r*
```
> hay notas
> respaldo

? ¿Qué está mal en `if [[-f notas.txt]]; then`?
+ Faltan los espacios junto a los corchetes
- Falta el signo `$` | `notas.txt` es un nombre, no una variable.
- `then` tiene que ir en otra línea | Después de un `;` puede ir en la misma.
= `[[` es el nombre de una orden. Pegado a `-f`, Bash busca otra que no existe.

## Comparar textos
En `[[ ]]` la comparación de cadenas usa `==` para igualdad y `!=` para desigualdad. Los operadores `-z` y `-n` sirven para comprobar si una variable está vacía o tiene contenido, respectivamente. A la derecha de `==` se pueden usar comodines sin comillas.

Se define `archivo` como `foto.jpg` y `usuario` como cadena vacía. La prueba `[[ "$archivo" == *.jpg ]]` es verdadera, por lo que se imprime *imagen*. Como `usuario` está vacío, la condición `[[ -z "$usuario" ]]` se cumple y se muestra *falta el usuario*.

```bash proyecto
archivo="foto.jpg"
usuario=""
[[ "$archivo" == *.jpg ]] && echo "imagen"
if [[ -z "$usuario" ]]; then
  echo "falta el usuario"
fi
```
> imagen
> falta el usuario

? ¿Cuándo se cumple `[[ -z "$1" ]]`?
+ Cuando no llegó el primer argumento, o está vacío
- Cuando `$1` vale cero | «0» es un texto de una letra: no está vacío.
- Cuando `$1` termina en z | La `z` es de *zero length*, largo cero.
= Es la comprobación típica al empezar un guion.

## Comparar números
Para comparar números se usan operadores específicos: `-eq` para igual, `-ne` para distinto, `-gt` para mayor, `-ge` para mayor o igual, `-lt` para menor y `-le` para menor o igual. También se pueden usar los dobles paréntesis `(( ))` con los signos matemáticos habituales.

Se asigna el valor 7 a la variable `nota`. La primera condición `[[ $nota -ge 9 ]]` es falsa. La segunda, `((nota >= 6))`, es verdadera, por lo que se ejecuta el bloque `elif` y se imprime *aprobado*. El bloque `else` no se ejecuta.

```bash proyecto
nota=7
if [[ $nota -ge 9 ]]; then
  echo "excelente"
elif ((nota >= 6)); then
  echo "aprobado"
else
  echo "a repasar"
fi
```
> aprobado

? ¿Por qué `[[ 10 > 9 ]]` no se cumple?
+ Porque ahí `>` compara textos, y «1» va antes que «9»
- Porque falta un `=` | `>=` ni siquiera existe dentro de `[[ ]]`.
- Porque `>` guarda en un archivo | Dentro de `[[ ]]` no: eso pasaría con un solo corchete.
= Para números, `-gt` o `(( 10 > 9 ))`.

## Revisar antes de empezar
Un buen guion comprueba los argumentos que recibe antes de ejecutar acciones. Si falta algún dato, se muestra un mensaje de error por la salida de errores con `>&2` y se detiene el script con `exit 1`. Esto permite que quien llame al script sepa que falló.

El script `copia.sh` verifica si se pasó al menos un argumento con `[[ $# -lt 1 ]]`. Al ejecutarlo con `notas.txt`, copia el archivo y muestra *Copiado*. Al ejecutarlo sin argumentos, el mensaje de uso se envía a la salida de errores y se ignora con `2> /dev/null`, mostrando finalmente *código 1*.

```bash proyecto
cat > copia.sh <<'FIN'
if [[ $# -lt 1 ]]; then
  echo "Uso: copia.sh archivo" >&2
  exit 1
fi
cp "$1" "$1.bak" && echo "Copiado"
FIN
bash copia.sh notas.txt
bash copia.sh 2> /dev/null
echo "código $?"
```
> Copiado
> código 1

?? ¿Para qué sirve `exit 1` ahí?
+ Para detener el guion y avisar que no salió bien
- Para volver una línea atrás | `exit` termina el guion entero.
- Para mostrar el mensaje | Eso lo hace `echo`.
= `exit 0`, o llegar al final, es que todo fue bien.
