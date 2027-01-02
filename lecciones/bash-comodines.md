## El asterisco
`*` reemplaza cualquier texto en un nombre: `*.txt` son todos los que terminan en `.txt`. Quien busca los archivos es Bash, antes de ejecutar: a `echo` le llegan los nombres, no el asterisco.

```bash proyecto
echo *.txt
echo src/*.js
ls -d */
```
> notas.txt
> src/app.js src/utils.js
> datos/
> logs/
> src/

? ¿Quién convierte `*.txt` en la lista de archivos?
+ Bash, antes de ejecutar el comando
- El comando, cuando recibe el asterisco | Por eso funciona igual con `ls`, `cp` o `echo`: ya llega resuelto.
- El disco, al leer la carpeta | El disco no sabe de comodines.
= Por eso puedes probar un comodín con `echo` antes de usarlo con `rm`.

## Una letra o un grupo de letras
`?` es exactamente una letra. Los corchetes son una letra de las que pongas: `[ab]` es a o b, y `[0-9]`, un número.

```bash proyecto
touch foto1.jpg foto2.jpg foto10.jpg
echo foto?.jpg
echo foto[2-9].jpg
echo foto*.jpg
```
> foto1.jpg foto2.jpg
> foto2.jpg
> foto1.jpg foto10.jpg foto2.jpg

? ¿Cuál de estos nombres coincide con `nota?.txt`?
+ `nota5.txt`
- `nota.txt` | El `?` necesita una letra, y aquí no hay ninguna.
- `nota15.txt` | Son dos letras, y `?` es una sola.
= `?` no es «puede que haya»: es una letra, siempre.

## Las llaves escriben por ti
`{a,b}` y `{1..3}` no buscan archivos: escriben todas las combinaciones. Sirven para crear muchas cosas de una vez.

```bash proyecto
echo {1..5}
mkdir -p web/{css,js,img}
ls web
echo foto.{jpg,png}
```
> 1 2 3 4 5
> css
> img
> js
> foto.jpg foto.png

? ¿Cuántas carpetas crea `mkdir {2026,2027}-{ene,feb}`?
+ 4
- 2 | Combina cada año con cada mes.
- 1 | Las llaves se abren antes: llegan varios nombres.
= Son 2 años por 2 meses: `2026-ene`, `2026-feb`, `2027-ene` y `2027-feb`.

## Nombres con espacios
El espacio separa datos. Un nombre que lo lleva va entre comillas, o con una barra invertida antes de cada espacio. Sin eso, Bash cree que son dos archivos.

```bash proyecto
echo "hola" > "mi carta.txt"
cat "mi carta.txt"
mv mi\ carta.txt carta.txt
ls c*
```
> hola
> carta.txt

? ¿Qué intenta borrar `rm mi carta.txt`?
+ Dos archivos: `mi` y `carta.txt`
- El archivo `mi carta.txt` | Para eso van las comillas: `rm "mi carta.txt"`.
- Nada: da un error de sintaxis | La orden es válida; solo entiende otra cosa.
= Aquí el descuido es peligroso: si `carta.txt` existe, lo borra.

## Los que no se ven
Un nombre que empieza con punto está oculto: `ls` no lo muestra y `*` tampoco lo incluye. Así se guardan las configuraciones, como `.bashrc` o `.gitignore`. `ls -A` los muestra.

```bash proyecto
touch .secreto
ls
echo "---"
ls -A
```
> README.md
> datos
> logs
> notas.txt
> src
> ---
> .secreto
> README.md
> datos
> logs
> notas.txt
> src

? ¿Por qué `cp * ../copia/` no copia `.gitignore`?
+ Porque `*` no incluye los nombres que empiezan con punto
- Porque está protegido | No tiene nada especial, solo el nombre.
- Porque es una carpeta | Es un archivo de texto común.
= Para copiar la carpeta entera, con los ocultos, usa `cp -r carpeta/ copia/`.
