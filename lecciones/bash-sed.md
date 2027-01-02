## Cambiar un texto por otro
`sed 's/antes/después/'` cambia la primera coincidencia de cada línea. Con una `g` al final, todas. El archivo no cambia: `sed` muestra el resultado.

```bash proyecto
sed 's/pruebas/tests/' notas.txt
echo "a-b-c" | sed 's/-/ /'
echo "a-b-c" | sed 's/-/ /g'
```
> revisar tests
> actualizar estilos
> subir cambios
> revisar tests
> a b-c
> a b c

? ¿Qué imprime?
```bash proyecto
echo "uno uno" | sed 's/uno/dos/'
```
+ `dos uno`
- `dos dos` | Para eso falta la `g`: `s/uno/dos/g`.
- `uno uno` | Sí cambia, pero solo la primera.
= Sin `g`, una por línea.

## Guardar el cambio
`-i` escribe el resultado en el mismo archivo. Pruébalo primero sin `-i`, mira que esté bien y solo entonces agrégalo.

```bash proyecto
sed -i 's/3000/8080/' src/app.js
head -n 1 src/app.js
```
> const puerto = 8080;

? Ejecutaste `sed 's/a/b/' datos.txt` y el archivo sigue igual. ¿Por qué?
+ Porque sin `-i` solo muestra el resultado
- Porque falta `>` y el mismo nombre | `sed ... datos.txt > datos.txt` lo dejaría vacío.
- Porque `sed` no puede escribir archivos | Con `-i` sí.
= Que no cambie nada hasta pedirlo es una ventaja: puedes ensayar.

## Elegir líneas
Delante de una orden puede ir a qué líneas afecta: `2`, `2,4`, `$` (la última) o un patrón entre barras. `d` las borra. Con `-n` no muestra nada, salvo lo que pidas con `p`.

```bash proyecto
sed '1d' notas.txt
echo "---"
sed -n '2,3p' notas.txt
echo "---"
sed '/INFO/d' logs/app.log
```
> actualizar estilos
> subir cambios
> revisar pruebas
> ---
> actualizar estilos
> subir cambios
> ---
> WARN memoria al 70%
> ERROR fallo al conectar
> ERROR tiempo agotado

? ¿Qué hace `sed '/^$/d' texto.txt`?
+ Muestra el archivo sin las líneas vacías
- Borra las líneas que tienen `$` | `^$` es un principio pegado a un final: no hay nada en el medio.
- Borra la última línea | La última es `$d`, sin barras.
= `d` borra las líneas que coinciden con el patrón.

## Otra barra
Después de la `s` puedes usar otro signo para separar. Con rutas, que ya llevan `/`, usa `#` o `|` y no hace falta escapar nada.

```bash proyecto
grep api logs/app.log | sed 's#/api#/v2#'
```
> INFO peticion GET /v2

? ¿Cuál cambia `/home/ana` por `/home/leo`?
+ `s#/home/ana#/home/leo#`
- `s/home/ana/home/leo/` | Las barras de la ruta se confunden con las que separan.
- `s /home/ana /home/leo` | Falta un separador al final, y el espacio no ayuda.
= El signo que sigue a la `s` es el que separa las tres partes.

## Reordenar con grupos
Con `-E`, lo que va entre paréntesis queda guardado: `\1` es el primero y `\2`, el segundo. Así se cambia el orden o se agrega algo alrededor.

```bash proyecto
echo "2026-12-31" |
  sed -E 's/(.+)-(.+)-(.+)/\3\/\2\/\1/'
tail -n +2 datos/ventas.csv |
  sed -E 's/^([a-z]+),.*/- \1/'
```
> 31/12/2026
> - cafe
> - pan
> - te
> - torta
> - jugo

? ¿Qué imprime?
```bash proyecto
echo "Ruiz, Ana" | sed -E 's/(.+), (.+)/\2 \1/'
```
+ `Ana Ruiz`
- `Ruiz Ana` | `\2` es el segundo grupo, `Ana`, y va primero.
- `\2 \1` | Dentro de `s`, `\1` y `\2` se reemplazan por lo guardado.
= Cada par de paréntesis guarda una parte, en orden.
