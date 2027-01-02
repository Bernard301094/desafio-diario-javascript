## Cambiar un texto por otro
Piensa en `sed` como un buscador y reemplazador automático que procesa el texto línea por línea. La sintaxis `s/antiguo/nuevo/` indica qué buscar y qué poner en su lugar. Por defecto, solo cambia la primera aparición en cada línea, lo que es útil para evitar alteraciones no deseadas en cadenas largas.

En el ejemplo, `sed 's/pruebas/tests/' notas.txt` reemplaza la primera palabra 'pruebas' por 'tests' en cada línea del archivo. Luego, al usar `echo "a-b-c" | sed 's/-/ /'`, se cambia solo el primer guion por un espacio, resultando en 'a b-c'. Si agregas la bandera `g` al final, como en `s/-/ /g`, todos los guiones se convierten en espacios, dando 'a b c'.

Recuerda que `sed` no modifica el archivo original por defecto; solo muestra el resultado en la pantalla. Si necesitas guardar los cambios, debes usar la opción `-i`. Un error común es olvidar la `g` cuando se espera cambiar todas las instancias de un carácter en una misma línea.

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
La opción `-i` (in-place) le indica a `sed` que escriba los cambios directamente sobre el archivo original, sobrescribiendo el contenido anterior. Es una herramienta poderosa pero destructiva, por lo que se recomienda siempre probar el comando sin esta bandera primero para verificar que el resultado sea el esperado antes de aplicar el cambio permanente.

El comando `sed -i 's/3000/8080/' src/app.js` busca el número 3000 y lo reemplaza por 8080, guardando el archivo modificado. Al ejecutar `head -n 1 src/app.js` inmediatamente después, se confirma que la primera línea ahora contiene `const puerto = 8080;`, demostrando que el archivo fue actualizado en el sistema de archivos.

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
Puedes indicar a `sed` qué líneas procesar usando especificadores antes de la orden. Por ejemplo, `1` apunta a la primera línea, `2,4` a un rango, y `$` a la última. La orden `d` elimina esas líneas del resultado, mientras que `p` las imprime. La bandera `-n` silencia la salida por defecto, mostrando solo lo que explícitamente pidas imprimir.

En `sed '1d' notas.txt`, la primera línea se elimina, mostrando solo 'actualizar estilos' y 'subir cambios'. Con `sed -n '2,3p' notas.txt`, se muestran únicamente las líneas 2 y 3. Finalmente, `sed '/INFO/d' logs/app.log` elimina cualquier línea que contenga la palabra 'INFO', dejando visibles solo las líneas de advertencia y error como 'WARN memoria al 70%' y 'ERROR fallo al conectar'.

Un error frecuente es confundir los rangos numéricos con los patrones de texto. Si usas un número, `sed` actúa sobre la posición física de la línea; si usas un patrón entre barras, actúa sobre el contenido. Asegúrate de usar `-n` con `p` si solo quieres ver ciertas líneas sin el resto del archivo.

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
La barra `/` es el separador estándar en `sed`, pero puede ser problemática si el texto a buscar contiene barras, como en rutas de archivos o URLs. Para evitar tener que escapar cada barra con una barra invertida, puedes usar otro carácter como separador, como el `#` o la `|`, manteniendo la misma lógica de búsqueda y reemplazo.

El comando `grep api logs/app.log | sed 's#/api#/v2#'` filtra primero las líneas que contienen 'api' y luego reemplaza la ruta `/api` por `/v2`. Al usar `#` como separador, no necesitas escapar las barras internas de la ruta. La salida muestra `INFO peticion GET /v2`, confirmando que la ruta fue actualizada correctamente en el texto filtrado.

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
Los grupos de captura permiten guardar partes del texto coincidente para reutilizarlas en el reemplazo. Con la bandera `-E` para expresiones regulares extendidas, lo que está entre paréntesis se guarda y puede referenciarse con `1` para el primer grupo, `2` para el segundo, y así sucesivamente. Esto facilita reordenar información o envolverla en nuevo texto.

En `sed -E 's/(.+)-(.+)-(.+)/\3\/\2\/\1/'`, la fecha '2026-12-31' se divide en tres grupos: año, mes y día. El reemplazo invierte su orden usando `3/2/1`, resultando en '31/12/2026'. En el segundo ejemplo, `sed -E 's/^([a-z]+),.*/- \1/'` toma la primera palabra de cada línea del CSV y la precede con un guion, generando una lista como '- cafe', '- pan', etc.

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
