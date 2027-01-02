## Opciones que vas a usar siempre
`-i` no distingue mayúsculas, `-v` da las líneas que **no** coinciden, `-n` agrega el número de línea y `-c` solo cuenta. Se pueden juntar: `-in`.

```bash proyecto
grep -in error logs/app.log
grep -vc INFO logs/app.log
```
> 3:ERROR fallo al conectar
> 5:ERROR tiempo agotado
> 3

? ¿Qué muestra `grep -v ERROR app.log`?
+ Todas las líneas que no tienen `ERROR`
- Solo las líneas con `ERROR`, en detalle | Aquí `-v` no es «detallado»: invierte la búsqueda.
- Cuántas veces aparece `ERROR` | Eso es `-c`.
= `-v` sirve para quitar ruido: `grep -v DEBUG` limpia un registro.

## Buscar en todo un proyecto
`-r` busca en todos los archivos de una carpeta y las de dentro. `-l` da solo los nombres de los que coinciden, sin las líneas.

```bash proyecto
grep -rn puerto src
grep -rl const src
```
> src/app.js:1:const puerto = 3000;
> src/app.js:2:console.log('Listo en', puerto);
> src/app.js
> src/utils.js

? ¿Cómo encuentras qué archivos de `src` usan `fetch`, sin ver las líneas?
+ `grep -rl fetch src`
- `grep -c fetch src` | `src` es una carpeta: hace falta `-r`. Y `-c` da números.
- `ls src | grep fetch` | Eso busca en los nombres, no en el contenido.
= `-r` entra en la carpeta y `-l` se queda con los nombres.

## Principio, final y cualquier letra
Lo que buscas puede ser un patrón. `^` es el principio de la línea, `$` el final y `.` cualquier letra. Ponlo entre comillas simples, para que Bash no toque los signos.

```bash proyecto
grep '^INFO' logs/app.log | wc -l
grep 'ar$' notas.txt || echo "ninguna"
grep 's$' notas.txt
```
> 3
> ninguna
> revisar pruebas
> actualizar estilos
> subir cambios
> revisar pruebas

? ¿Qué líneas da `grep '^#' config.txt`?
+ Las que empiezan con `#`
- Las que tienen `#` en cualquier parte | Sin el `^` sería así.
- Ninguna: `#` empieza un comentario | Entre comillas es un texto como otro.
= `^` ancla el patrón al principio de la línea.

## Patrones extendidos
Con `-E` hay más: `|` es «o», `+` es una o más veces, `[0-9]` un número y `{2,}` dos o más veces. `-o` muestra solo la parte que coincide, una por línea.

```bash proyecto
grep -E '^(WARN|ERROR)' logs/app.log
grep -oE '[0-9]+' datos/ventas.csv
```
> WARN memoria al 70%
> ERROR fallo al conectar
> ERROR tiempo agotado
> 12
> 5
> 8
> 20
> 10

? ¿Qué imprime?
```bash proyecto
echo "a1 b22 c333" | grep -oE '[0-9]{2,}'
```
+ `22, 333`
- `1, 22, 333` | `{2,}` pide al menos dos números seguidos.
- `b22, c333` | `-o` da solo lo que coincide, y las letras no están en el patrón.
= Cada coincidencia va en su propia línea.

## grep como pregunta
Con `-q` no escribe nada, pero dice si encontró algo. Combinado con `&&` y `||`, decide qué hacer después.

```bash proyecto
cd logs
grep -q ERROR app.log && echo "hay errores"
grep -q FATAL app.log || echo "nada grave"
```
> hay errores
> nada grave

? ¿Cuándo se ejecuta lo que va después de `||`?
+ Cuando la orden de antes falla o no encuentra nada
- Siempre | Para eso se separan con `;` o con otra línea.
- Cuando la orden de antes sale bien | Ese es `&&`.
= `&&` es «y si salió bien»; `||` es «y si no».
