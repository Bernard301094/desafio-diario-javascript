## Una foto de tu proyecto
Imagina que Git es una cámara que toma fotos de tu carpeta. Cada foto, o commit, guarda el estado exacto del proyecto. Esto te permite volver a un momento anterior si algo sale mal.

En el ejemplo, `git init` crea el repositorio. Luego se crea `README.md` con un título. La orden `git status` no cambia nada, pero te muestra que el archivo es nuevo y te sugiere cómo guardarlo.

No olvides ejecutar `git init` antes de empezar. Si lo olvidas, Git no reconocerá la carpeta como un proyecto y las demás órdenes fallarán.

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
Guardar versiones tiene dos pasos. Primero eliges qué archivos entran en la foto con `git add`. Después, sacas la foto con `git commit`. Así controlas exactamente qué se guarda.

Aquí se crean `README.md` y `notas.txt`. Solo se añade `README.md` al área de preparación. El commit guarda únicamente ese archivo con el mensaje "Agrega la presentación". `notas.txt` queda fuera.

Evita usar `git add .` si no estás seguro de todo lo que quieres guardar. Es mejor añadir archivos específicos para no incluir archivos temporales o personales por error.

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
A veces quieres ver qué cambió antes de guardar. `git diff` muestra las diferencias línea por línea. Las líneas con `-` son lo antiguo y las de `+` son lo nuevo.

Se añade una línea a `README.md`. Al ejecutar `git diff`, ves el texto nuevo marcado. Si ya lo hubieras añadido con `git add`, usarías `git diff --staged` para ver lo que está listo para el commit.

Revisa siempre las diferencias antes de hacer el commit. Esto evita guardar errores tipográficos o cambios que no querías incluir en esa versión específica.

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
No todo debe guardarse. Claves secretas o archivos generados por el programa no van en el repositorio. El archivo `.gitignore` le dice a Git qué debe ignorar.

Se crea un archivo `.env` con una clave y `app.js`. Al escribir `.env` en `.gitignore`, Git deja de verlo. Al hacer `git add .`, solo se prepara `app.js` y `.gitignore`, excluyendo la información sensible.

Crea `.gitignore` antes de tu primer commit. Si olvidas un archivo y ya lo guardaste, será más difícil eliminarlo del historial de Git.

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
Un commit debe hacer una sola cosa. Si mezclas correcciones y nuevas funciones, no podrás deshacer una sin afectar a la otra. Los mensajes claros ayudan a entender el historial.

Se modifica `README.md` y `total.js`. Se guarda `total.js` con el mensaje "Marca el total para revisar". Luego se guarda `README.md` con "Actualiza la versión". `git log --oneline` muestra cada cambio por separado.

No uses mensajes vagos como "cambios". Escribe qué hiciste realmente, por ejemplo "Corrige el cálculo del total". Esto te ahorrará tiempo cuando busques un error en el pasado.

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
