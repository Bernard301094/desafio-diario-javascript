## Quitar el final
`${archivo%.txt}` da el valor sin ese final. Con comodines, `%.*` quita la última extensión. La variable no cambia: solo cambia lo que se escribe.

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
`#` quita del principio, igual que `%` del final. `${f##*.}` deja solo la extensión y `${ruta##*/}`, solo el nombre. Uno quita lo menos posible; dos, lo más posible.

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
`${#x}` es el largo; `${x:0:3}`, tres letras desde la posición 0. `${x/a/b}` cambia la primera `a` por `b` y `${x//a/b}`, todas. `${x^^}` pasa a mayúsculas y `${x,,}`, a minúsculas.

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
Juntando lo anterior, un título se convierte en un nombre de archivo fácil de usar: minúsculas y guiones en lugar de espacios.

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
