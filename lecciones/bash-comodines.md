## El asterisco
El asterisco funciona como un comodín que representa cualquier cadena de caracteres dentro de un nombre de archivo. Cuando escribes `*.txt`, Bash sustituye ese patrón por todos los archivos que terminan en `.txt` antes de ejecutar la orden, de modo que el comando recibe los nombres reales, no el símbolo `*`. En el ejemplo `echo *.txt` Bash expande `*.txt` a `notas.txt` y lo envía a `echo`.

El segundo comando `echo src/*.js` se convierte en `src/app.js src/utils.js` porque el patrón `src/*.js` busca cualquier archivo con extensión `.js` dentro del directorio `src`. Finalmente `ls -d */` muestra solo los nombres de los directorios porque el patrón `*/` coincide con cualquier nombre que termine en barra, indicando una carpeta.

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
El signo de interrogación `?` es un comodín de un solo carácter: ahí tiene que haber una letra, y puede ser cualquiera. Si quieres coincidir con cualquier archivo cuyo nombre tenga una letra en una posición concreta, usas `?`. En el ejemplo `touch foto1.jpg foto2.jpg foto10.jpg` se crean tres archivos.

Al ejecutar `echo foto?.jpg` Bash sustituye `?` por cualquier carácter único, por lo que solo `foto1.jpg` y `foto2.jpg` coinciden y aparecen en la salida. Con `echo foto[2-9].jpg` el rango `[2-9]` indica que solo se aceptan los números del 2 al 9, mostrando únicamente `foto2.jpg`. El último `echo foto*.jpg` usa `*` para cualquier cadena después de `foto`, listando los tres archivos creados.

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
Las llaves `{}` generan combinaciones de texto en lugar de buscar archivos existentes. El patrón `{1..5}` produce la secuencia numérica del 1 al 5, y Bash la expande antes de ejecutar el comando, por eso `echo {1..5}` muestra `1 2 3 4 5`.

Con `mkdir -p web/{css,js,img}` Bash crea simultáneamente los subdirectorios `css`, `js` e `img` dentro de `web`. Luego `ls web` muestra esos tres directorios. Finalmente `echo foto.{jpg,png}` combina el prefijo `foto` con cada extensión, generando `foto.jpg foto.png` en la salida.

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
Los nombres que contienen espacios deben protegerse para que Bash no los divida en varios argumentos. Puedes envolver el nombre completo entre comillas dobles o preceder cada espacio con una barra invertida (`\`). En el ejemplo `echo "hola" > "mi carta.txt"` escribe la cadena `hola` dentro del archivo cuyo nombre incluye un espacio.

Después, `cat "mi carta.txt"` muestra el contenido del archivo, confirmando que el nombre con espacio fue interpretado correctamente. La orden `mv mi\ carta.txt carta.txt` usa la barra invertida para escapar el espacio y renombrar el archivo a `carta.txt`. Finalmente `ls c*` lista los archivos que empiezan con `c`, mostrando `carta.txt`.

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
Los archivos cuyo nombre comienza con un punto (`.`) son ocultos por defecto; ni `ls` ni el comodín `*` los incluyen. Esto permite guardar configuraciones sin que aparezcan en listados habituales, como `.bashrc` o `.gitignore`. En el ejemplo `touch .secreto` crea un archivo oculto.

Al ejecutar `ls` solo aparecen los archivos y directorios visibles: `README.md`, `datos`, `logs`, `notas.txt` y `src`. Después, `ls -A` muestra también los archivos ocultos, añadiendo `.secreto` a la lista. Así puedes verificar y manipular archivos ocultos cuando sea necesario.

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
