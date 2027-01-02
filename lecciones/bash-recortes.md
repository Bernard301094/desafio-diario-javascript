## Quitar el final
En Bash, `${var%pat}` elimina la menor coincidencia del patrón desde el final, mientras que `${var%%pat}` elimina la mayor coincidencia. Así, `${archivo%.txt}` devuelve el nombre sin la extensión .txt, pero la variable `archivo` sigue intacta. En el ejemplo, `foto="playa.jpg"` y `echo "${foto%.jpg}"` muestra `playa`, porque se elimina solo la parte que coincide con `.jpg`.

El segundo comando `echo "${foto%.*}.png"` reemplaza la última extensión por `.png`, resultando en `playa.png`. El último `echo "$foto"` confirma que la variable original sigue siendo `playa.jpg`. El uso de `%` es útil para manipular nombres de archivos sin alterarlos físicamente, permitiendo generar versiones sin extensión o con una extensión distinta.

```bash proyecto
foto="playa.jpg"
echo "${foto%.jpg}"
echo "${foto%.*}.png"
echo "$foto"
```
> playa
> playa.png
> playa.jpg

? ¿Qué imprime?
```bash proyecto
f="informe.final.pdf"
echo "${f%.*}"
```
+ `informe.final`
- `informe` | Con un solo `%` quita lo menos posible: desde el último punto.
- `pdf` | Eso es lo que quita, no lo que queda.
= Con dos, `%%.*`, quita lo más posible y queda `informe`.

## Quitar el principio
El operador `#` quita del principio, igual que `%` del final. `${ruta##*/}` deja solo el nombre del archivo y `${ruta##*.}` deja solo la extensión. Uno quita lo menos posible; dos, lo más posible. En el ejemplo, `ruta="/home/ana/fotos/playa.jpg"` y `echo "${ruta##*/}"` muestra `playa.jpg`, porque se elimina todo lo anterior a la última barra.

El comando `echo "${ruta##*.}"` muestra `jpg`, extrayendo la extensión. El último `echo "${ruta%/*}"` muestra `/home/ana/fotos`, quitando el nombre del archivo. Esta técnica es clave para separar la ruta del nombre o la extensión de un archivo en scripts de automatización.

```bash proyecto
ruta="/home/ana/fotos/playa.jpg"
echo "${ruta##*/}"
echo "${ruta##*.}"
echo "${ruta%/*}"
```
> playa.jpg
> jpg
> /home/ana/fotos

? ¿Cómo obtienes `gz` de `f="copia.tar.gz"`?
+ `${f##*.}`
- `${f#*.}` | Con uno solo quita hasta el primer punto: queda `tar.gz`.
- `${f%.*}` | `%` quita del final: queda `copia.tar`.
= En el teclado, `#` está a la izquierda de `$` y `%` a la derecha: principio y final.

## Largo, trozos y cambios
`${#x}` es el largo; `${x:0:3}`, tres letras desde la posición 0. `${x/a/b}` cambia la primera `a` por `b` y `${x//a/b}`, todas. `${x^^}` pasa a mayúsculas y `${x,,}`, a minúsculas. En el ejemplo, `codigo="ped-2026-014"` y `echo "${#codigo}"` muestra `12`, la longitud total de la cadena.

El comando `echo "${codigo:4:4}"` muestra `2026`, extrayendo cuatro caracteres desde la posición 4. `echo "${codigo//-/_}"` muestra `ped_2026_014`, reemplazando todos los guiones por guiones bajos. Finalmente, `echo "${codigo^^}"` muestra `PED-2026-014`, convirtiendo todo a mayúsculas. Estas operaciones permiten limpiar y estandarizar datos rápidamente.

```bash proyecto
codigo="ped-2026-014"
echo "${#codigo}"
echo "${codigo:4:4}"
echo "${codigo//-/_}"
echo "${codigo^^}"
```
> 12
> 2026
> ped_2026_014
> PED-2026-014

? ¿Qué imprime?
```bash proyecto
dia="lunes"
echo "${dia:0:1}${#dia}"
```
+ `l5`
- `lu5` | `:0:1` es una sola letra desde la posición 0.
- `l4` | «lunes» tiene 5 letras.
= El segundo número es cuántas letras tomar, no dónde terminar.

## Un nombre limpio
Juntando lo anterior, un título se convierte en un nombre de archivo fácil de usar: minúsculas y guiones en lugar de espacios. En el ejemplo, `titulo="Informe Final Enero"` y `nombre="${titulo,,}"` convierte el texto a minúsculas, resultando en `informe final enero`.

Luego, `nombre="${nombre// /-}"` reemplaza todos los espacios por guiones, generando `informe-final-enero`. El `echo "$nombre.md"` muestra `informe-final-enero.md`. Este flujo es común para crear nombres de archivo seguros y legibles a partir de títulos o descripciones.

```bash proyecto
titulo="Informe Final Enero"
nombre="${titulo,,}"
nombre="${nombre// /-}"
echo "$nombre.md"
```
> informe-final-enero.md

? ¿Por qué se guarda el resultado en `nombre` en lugar de escribir `${titulo,,}` y ya?
+ Porque cada recorte da un valor nuevo y no cambia la variable
- Porque Bash no permite dos cambios | Se pueden hacer, uno por paso.
- Porque `titulo` queda vacío | `titulo` sigue igual que al principio.
= Un recorte se usa en el momento o se guarda; si no, se pierde.
