## Una foto de tu proyecto
Git guarda versiones de una carpeta. Cada versión es un commit: una foto completa, con fecha, autor y un mensaje.

`git init` convierte la carpeta en un repositorio, y `git status` dice cómo está todo. Es la orden que más vas a usar: no cambia nada y siempre sugiere qué hacer después.

```git vacio
git init
echo "# Mi tienda" > README.md
git status
```
> Initialized empty Git repository in /proyecto/.git/
> On branch main
> 
> No commits yet
> 
> Untracked files:
>   (use "git add <file>..." to include in what will be committed)
> 	README.md
> 
> nothing added to commit but untracked files present (use "git add" to track)

? ¿Qué significa que `README.md` esté en «Untracked files»?
+ Git ve el archivo, pero todavía no lo guarda en ninguna versión
- Que el archivo tiene un error | Git no mira si el contenido está bien.
- Que está guardado en internet | Todo esto pasa en tu computadora. Subirlo es otro paso.
= Un archivo nuevo no entra solo: tienes que agregarlo.

## Elegir y guardar
Son dos pasos. `git add` prepara lo que irá en la foto, y `git commit` la saca. Así puedes cambiar cinco archivos y guardar juntos solo los dos que tienen que ver.

```git vacio
git init
echo "# Mi tienda" > README.md
echo "ideas" > notas.txt
git add README.md
git commit -m "Agrega la presentación"
git status
```
> Initialized empty Git repository in /proyecto/.git/
> [main (root-commit) 3288b97] Agrega la presentación
>  1 file changed, 1 insertion(+)
>  create mode 100644 README.md
> On branch main
> Untracked files:
>   (use "git add <file>..." to include in what will be committed)
> 	notas.txt
> 
> nothing added to commit but untracked files present (use "git add" to track)

?? ¿Qué quedó dentro del commit?
+ Solo `README.md`
- Los dos archivos | `notas.txt` nunca se preparó con `git add`.
- Los cambios de toda la carpeta | Va solo lo preparado; por eso son dos pasos.
= `git add .` prepara todo lo que hay en la carpeta. Mira el `status` antes de usarlo.

## Ver qué cambió
`git diff` muestra línea por línea lo que cambiaste y todavía no preparaste: con `-` lo que había y con `+` lo que hay ahora.

Lo que ya preparaste se ve con `git diff --staged`. Es lo que va a entrar en el commit: míralo siempre antes.

```git tienda
echo "Hecha con JavaScript." >> README.md
git diff
```
> diff --git a/README.md b/README.md
> index 7dc84bf..33ca91e 100644
> --- a/README.md
> +++ b/README.md
> @@ -1,2 +1,3 @@
>  # Tienda
>  Abre index.html en el navegador.
> +Hecha con JavaScript.

? Cambiaste un archivo, hiciste `git add` y `git diff` no muestra nada. ¿Por qué?
+ Ya está preparado: se ve con `git diff --staged`
- Se perdió el cambio | Sigue ahí, en la zona de preparación.
- Porque hay que hacer el commit antes | Después del commit no habría nada que mostrar.
= `git diff` compara tu carpeta con lo preparado; `--staged`, lo preparado con el último commit.

## Lo que no se guarda
Las claves, `node_modules` y lo que genera el programa no van en el repositorio. Se anotan en `.gitignore`, y Git deja de verlos.

Ese archivo sí se guarda: le sirve a todo el equipo.

```git vacio
git init
echo "CLAVE=123" > .env
echo "hola" > app.js
echo ".env" > .gitignore
git add .
git status
```
> Initialized empty Git repository in /proyecto/.git/
> On branch main
> 
> No commits yet
> 
> Changes to be committed:
>   (use "git rm --cached <file>..." to unstage)
> 	new file:   .gitignore
> 	new file:   app.js
> 

? Agregas `.env` a `.gitignore`, pero ya lo habías guardado en un commit. ¿Qué pasa?
+ Git lo sigue vigilando: hay que sacarlo con `git rm --cached .env`
- Desaparece del repositorio | `.gitignore` solo actúa sobre lo que Git todavía no sigue.
- Se borra de tu carpeta | Git no borra nada por estar en esa lista.
= Y la clave queda en los commits anteriores: hay que anularla y crear otra.

## Error típico: el commit que mezcla todo
Un commit llamado «cambios», con tres cosas distintas, no se puede entender ni deshacer por partes. Haz uno por cada cosa, aunque sea pequeño.

El mensaje dice qué hace el commit: «Agrega el total», «Corrige el precio».

```git tienda
echo "Versión 2" >> README.md
echo "// revisar" >> total.js
git add total.js
git commit -m "Marca el total para revisar"
git commit -am "Actualiza la versión"
git log --oneline
```
> [main 80d47e1] Marca el total para revisar
>  1 file changed, 1 insertion(+)
> [main 566960a] Actualiza la versión
>  1 file changed, 1 insertion(+)
> 566960a (HEAD -> main) Actualiza la versión
> 80d47e1 Marca el total para revisar
> 2e225c9 Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

? ¿Cuál es el mejor mensaje?
+ «Corrige el total cuando no hay productos»
- «arreglos varios» | Dentro de un mes no dirá nada.
- «Cambia la línea 4 de total.js» | Eso ya se ve en el commit. Lo que falta saber es para qué.
= Quien busque ese cambio va a leer cien mensajes seguidos. Escríbelo para esa persona, que serás tú.
