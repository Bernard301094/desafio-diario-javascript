## Elegir entre varios
`case` compara un valor con varios patrones y ejecuta el primero que coincide. Cada caso termina en `;;` y todo, en `esac`. El `*` del final es «cualquier otra cosa».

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
Es la forma clásica de un guion con varias tareas: `servidor.sh iniciar`, `servidor.sh parar`. El `|` une varias formas de pedir lo mismo.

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
`read` espera una línea y la guarda en una variable. `-p` muestra antes una pregunta y `-r` respeta las barras invertidas: ponla siempre.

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
Con `while true` el menú vuelve hasta que se elige salir. `break` corta ese bucle. Dentro de `case`, cada opción hace lo suyo.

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
