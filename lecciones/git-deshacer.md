## Descartar lo que no guardaste
Imagina que estás escribiendo un correo y borras un párrafo por error. `git restore` actúa como el botón de deshacer, devolviendo el archivo a su último estado guardado en el repositorio.

En el ejemplo, agregas texto a `total.js`. Al ejecutar `git restore total.js`, el archivo vuelve a su versión anterior. Los cambios que no guardaste se pierden para siempre.

Recuerda que `restore` solo afecta lo que no has guardado. Si ya hiciste `commit`, no sirve para deshacerlo. No uses este comando si quieres conservar tus cambios actuales.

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
A veces agregas archivos por accidente con `git add`. `git restore --staged` es como quitar un ítem de la lista de la compra sin tirar la comida. El archivo sigue en tu carpeta, pero Git ya no lo prepara para guardar.

Aquí, `borrador.txt` se agrega junto a `total.js`. Al usar `git restore --staged borrador.txt`, el archivo sale de la zona de preparación. Puedes verlo en `git status` como sin cambios.

No confundas `--staged` con borrar el archivo. El contenido sigue intacto en tu disco duro. Solo dejas de decirle a Git que lo incluya en el próximo commit.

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
¿Olvidaste un archivo o el mensaje del commit está mal? `git commit --amend` es como corregir la última página de un libro antes de imprimirlo. Reemplaza el último commit por uno nuevo con tus correcciones.

Agregas `ayuda.txt` y luego ejecutas `git commit --amend`. El commit anterior desaparece y se crea uno nuevo que incluye el archivo y el mensaje actualizado. La historia se limpia.

Solo usa `--amend` si no compartiste el commit. Si ya hiciste `push`, no lo uses porque cambiará la historia y causará problemas a otros. Usa `revert` en ese caso.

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
Para deshacer un commit ya hecho, tienes dos caminos. `git revert` crea un commit nuevo que cancela los cambios anteriores, manteniendo la historia intacta. `git reset` mueve la rama hacia atrás, borrando los commits de la línea de tiempo.

Primero, `git revert HEAD` crea un commit que invierte los cambios. Luego, `git reset --hard HEAD~1` borra el último commit y sus cambios. Con `--soft`, los cambios quedan listos para guardar de nuevo.

Usa `revert` para commits compartidos y `reset` para los tuyos. Con `--hard` pierdes los cambios, así que ten cuidado. Si no estás seguro, usa `--soft` para conservar el trabajo.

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
¿Creíste que perdiste todo tras un `reset --hard`? No te preocupes. Git guarda un registro de todos los movimientos en `reflog`. Es como una bitácora que te permite volver a cualquier punto anterior.

Tras borrar dos commits, `git reflog -3` muestra los últimos estados. Puedes ver el hash del commit que quieres recuperar. Al ejecutar `git reset --hard HEAD@{1}`, vuelves a ese punto exacto.

No dependas de `reflog` como método principal, pero úsalo como red de seguridad. Los registros se borran después de unas semanas, así que recupera lo que necesites pronto.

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
