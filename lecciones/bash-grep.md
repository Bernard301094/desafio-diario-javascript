## Opciones que vas a usar siempre
Las opciones de `grep` son atajos que modifican su comportamiento. `-i` ignora mayúsculas y minúsculas, `-v` invierte la coincidencia mostrando lo que no coincide, `-n` antepone el número de línea y `-c` solo devuelve el total encontrado. Juntarlas, por ejemplo `-in`, permite buscar sin distinción de caso y ver dónde aparecen los resultados.

En el ejemplo `grep -in error logs/app.log` se busca la palabra *error* sin importar mayúsculas y se muestra el número de línea, produciendo líneas como `3:ERROR fallo al conectar`. Luego `grep -vc INFO logs/app.log` cuenta cuántas líneas **no** contienen *INFO*, devolviendo `3`.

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
Buscar en todo un proyecto requiere que `grep` recorra directorios. La opción `-r` (recursiva) explora cada subcarpeta y archivo, mientras que `-l` solo lista los nombres de los archivos que contienen la coincidencia, sin imprimir las líneas.

El comando `grep -rn puerto src` muestra cada línea que contiene la palabra *puerto* dentro de la carpeta `src`, indicando archivo y número de línea, como `src/app.js:1:const puerto = 3000;`. Con `grep -rl const src` se obtienen solo los nombres de los archivos que incluyen la cadena *const*, resultando en `src/app.js` y `src/utils.js`.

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
Los símbolos `^`, `$` y `.` forman parte de las expresiones regulares, que son patrones de búsqueda. `^` ancla el inicio de la línea, `$` el final, y `.` representa cualquier carácter único. Es importante encerrarlos entre comillas simples para que Bash no los interprete.

En `grep '^INFO' logs/app.log | wc -l` se cuenta cuántas líneas empiezan con *INFO*, obteniendo `3`. Con `grep 'ar$' notas.txt || echo "ninguna"` se busca líneas que terminan en *ar*; al no haber coincidencias, se ejecuta el `echo` y muestra `ninguna`. Finalmente `grep 's$' notas.txt` lista todas las líneas que terminan con *s`, como `revisar pruebas` y `subir cambios`.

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
`grep -E` habilita expresiones regulares extendidas, añadiendo operadores más potentes. El símbolo `|` actúa como OR, `+` indica una o más repeticiones, `[0-9]` define un rango de dígitos y `{2,}` exige al menos dos repeticiones. Con `-o` se muestra solo la porción que coincide.

El comando `grep -E '^(WARN|ERROR)' logs/app.log` filtra las líneas que comienzan con *WARN* o *ERROR*, produciendo tres coincidencias. Después, `grep -oE '[0-9]+' datos/ventas.csv` extrae cada número entero encontrado en el archivo, listando `12`, `5`, `8`, `20` y `10` en líneas separadas.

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
La opción `-q` (quiet) hace que `grep` no escriba nada en la salida estándar; solo devuelve un código de salida que indica si encontró coincidencias. Ese código puede combinarse con operadores lógicos `&&` y `||` para ejecutar acciones condicionales.

En el ejemplo, después de cambiar al directorio `logs`, `grep -q ERROR app.log && echo "hay errores"` imprime `hay errores` porque la búsqueda encontró la palabra *ERROR*. Luego `grep -q FATAL app.log || echo "nada grave"` no encontró *FATAL*, por lo que el `echo` se ejecuta y muestra `nada grave`.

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
