## Descartar lo que no guardaste
Probaste algo y no sirvió. `git restore archivo` lo deja como en la última versión guardada.

Cuidado: esos cambios nunca estuvieron en Git, así que no se pueden recuperar.

```git tienda
echo "esto no va" >> total.js
git status -s
git restore total.js
git status -s
```
>  M total.js

? ¿Qué hace `git restore .`?
+ Descarta todos los cambios sin preparar de la carpeta
- Recupera los archivos borrados del último año | Solo vuelve a lo que está preparado o en el último commit.
- Deshace el último commit | Los commits no los toca.
= Los archivos nuevos quedan: Git no los conoce y no los borra.

## Sacar algo de la preparación
Hiciste `git add .` y entró un archivo de más. `git restore --staged` lo saca de la preparación, sin tocar lo que escribiste.

```git tienda
echo "// nota" >> total.js
echo "prueba" > borrador.txt
git add .
git restore --staged borrador.txt
git status
```
> On branch main
> Changes to be committed:
>   (use "git restore --staged <file>..." to unstage)
> 	modified:   total.js
> 
> Untracked files:
>   (use "git add <file>..." to include in what will be committed)
> 	borrador.txt
> 

? ¿Se pierde lo que habías escrito en `borrador.txt`?
+ No: solo deja de estar preparado
- Sí, vuelve a la versión anterior | Eso lo hace `git restore` sin `--staged`.
- Sí, se borra el archivo | Sigue en tu carpeta, como «Untracked».
= No hace falta memorizarlo: `git status` te escribe la orden exacta.

## Corregir el último commit
Olvidaste un archivo o escribiste mal el mensaje. `git commit --amend` reemplaza el último commit por otro, con lo que tengas preparado.

```git tienda
echo "función total" > ayuda.txt
git add ayuda.txt
git commit --amend -m "Explica cómo abrirla y agrega la ayuda"
git log --oneline
```
> [main 1bb2e08] Explica cómo abrirla y agrega la ayuda
>  Date: Mon Jan 4 09:10:00 2027 -0500
>  2 files changed, 2 insertions(+)
>  create mode 100644 ayuda.txt
> 1bb2e08 (HEAD -> main) Explica cómo abrirla y agrega la ayuda
> 45eb634 Agrega el total
> 5557560 Primera versión

? ¿Cuándo no conviene usar `--amend`?
+ Cuando ese commit ya lo subiste y otros lo tienen
- Cuando pasó más de un día | El tiempo no importa.
- Cuando cambia más de un archivo | Puede tener los que quieras.
= El commit corregido tiene otro código: para Git es otro. Quien tenga el viejo va a terminar con los dos.

## Deshacer un commit
Hay dos formas. `git revert` crea un commit nuevo que hace lo contrario: la historia no cambia, y por eso sirve para lo que ya compartiste.

`git reset` mueve tu rama a un commit anterior, como si los siguientes no hubieran existido. Con `--soft` los cambios quedan preparados; con `--hard` se borran.

```git tienda
git revert HEAD
git log --oneline
git reset --hard HEAD~1
git log --oneline
```
> [main 9c1dd41] Revert "Explica cómo abrirla"
>  Date: Mon Jan 4 09:11:00 2027 -0500
>  1 file changed, 1 deletion(-)
> 9c1dd41 (HEAD -> main) Revert "Explica cómo abrirla"
> 2e225c9 Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión
> HEAD is now at 2e225c9 Explica cómo abrirla
> 2e225c9 (HEAD -> main) Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

? Un commit que ya está en `main`, y que todo el equipo tiene, rompió la página. ¿Qué usas?
+ `git revert`
- `git reset --hard` | Tu historia ya no coincidiría con la de los demás.
- `git commit --amend` | Solo sirve para el último, y si no lo compartiste.
= `revert` avanza deshaciendo. Los demás lo reciben como cualquier otro commit.

## Error típico: creer que lo perdiste
Hiciste `git reset --hard` y desaparecieron dos commits. Siguen ahí: Git los guarda varias semanas, y `git reflog` tiene la lista de todos los lugares por los que pasaste.

Busca el que quieres y vuelve.

```git tienda
git reset --hard HEAD~2
git log --oneline
git reflog -3
git reset --hard HEAD@{1}
git log --oneline
```
> HEAD is now at 5557560 Primera versión
> 5557560 (HEAD -> main) Primera versión
> 5557560 (HEAD -> main) HEAD@{0}: reset: moving to HEAD~2
> 2e225c9 HEAD@{1}: commit: Explica cómo abrirla
> 45eb634 HEAD@{2}: commit: Agrega el total
> HEAD is now at 2e225c9 Explica cómo abrirla
> 2e225c9 (HEAD -> main) Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

? ¿Qué no se puede recuperar así?
+ Lo que nunca guardaste en un commit
- Los commits de una rama borrada | También están en el reflog.
- Un commit corregido con `--amend` | El anterior sigue en el reflog.
= Por eso conviene hacer commits con frecuencia, aunque sean provisionales: lo que entró a Git casi nunca se pierde.
