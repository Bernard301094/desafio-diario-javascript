## Salió bien o salió mal
Cada orden termina con un número, su código de salida: 0 es que salió bien y cualquier otro, que no. Está en `$?`. `if` mira eso: ejecuta una orden y, si dio 0, entra.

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
`[[ ]]` es una orden que comprueba algo. `-f` pregunta si es un archivo, `-d` si es una carpeta, `-s` si tiene algo y `!` lo niega. Los espacios junto a los corchetes son obligatorios.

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
`==` compara textos y `!=` pregunta si son distintos. `-z` es «está vacío» y `-n`, «tiene algo». A la derecha de `==`, sin comillas, valen los comodines.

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
Con números se usan letras: `-eq` igual, `-ne` distinto, `-gt` mayor, `-ge` mayor o igual, `-lt` menor y `-le` menor o igual. O los dobles paréntesis, con los signos de siempre. `elif` agrega casos.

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
Un buen guion comprueba lo que recibe y se detiene con `exit 1` si algo falta. El mensaje va por la salida de errores, con `>&2`. Así quien lo llama se entera de que falló.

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
