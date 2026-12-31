## Poner tu rama al día
Imagina que dibujas una línea recta en un papel. Si alguien más dibuja debajo de tu trazo, rebase toma tu dibujo y lo pega encima de lo nuevo. Así, la historia parece que siempre fue lineal y ordenada, sin bifurcaciones innecesarias.

En el ejemplo, creas la rama `menu` y haces un commit. Luego vuelves a `main`, agregas el horario y haces otro commit. Al volver a `menu` y ejecutar `git rebase main`, tus cambios se reaplican sobre el último estado de `main`. El historial queda limpio.

No uses rebase en ramas que otros ya hayan clonado. Si lo haces, sus historiales locales divergirán del tuyo y causarán conflictos difíciles de resolver. Solo rebasea ramas que sean exclusivamente tuyas.

```git tienda
git switch -c menu
echo "// menú" > menu.js
git add .
git commit -m "Agrega el menú"
git switch main
echo "Abierta todos los días." >> README.md
git commit -am "Agrega el horario"
git switch menu
git rebase main
git log --oneline
```
> Switched to a new branch 'menu'
> [menu 65c48a8] Agrega el menú
>  1 file changed, 1 insertion(+)
>  create mode 100644 menu.js
> Switched to branch 'main'
> [main 730df46] Agrega el horario
>  1 file changed, 1 insertion(+)
> Switched to branch 'menu'
> Successfully rebased and updated refs/heads/menu.
> 426ebb1 (HEAD -> menu) Agrega el menú
> 730df46 (main) Agrega el horario
> 2e225c9 Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

? Después de un `rebase`, ¿por qué cambió el código de tus commits?
+ Son commits nuevos: tienen otro padre
- Porque cambió tu nombre de autor | El autor es el mismo.
- No cambian, solo se mueven | El código sale del contenido y también del padre. Al cambiar uno, cambia.
= Por eso la regla: no se hace `rebase` de commits que otros ya tienen.

## Un conflicto durante el rebase
Un conflicto en rebase ocurre cuando dos commits modifican la misma línea de código. El proceso es igual que en un merge, pero al terminar no creas un commit de unión. En su lugar, continúas la secuencia de reaplicación para mantener la línea recta del historial.

Aquí, la rama `miel` y `main` cambian la misma línea en `productos.js`. Al ejecutar `git rebase main`, Git se detiene. Puedes revisar el archivo, resolver el texto y usar `git rebase --continue`. Si te confundes, `git rebase --abort` restaura todo a como estaba antes.

Recuerda que durante un rebase, `HEAD` apunta a la rama base (como `main`), no a tu rama de trabajo. Esto significa que estás construyendo tu trabajo encima de la base, no al revés. Mantén esta mentalidad para no mezclar referencias.

```git tienda
git switch -c miel
sed -i 's/Miel/Miel de caña/' productos.js
git commit -am "Aclara la miel"
git switch main
sed -i 's/Miel/Miel de abeja/' productos.js
git commit -am "Detalla la miel"
git switch miel
git rebase main
cat productos.js
git rebase --abort
git log --oneline
```
> Switched to a new branch 'miel'
> [miel 6c3ff2f] Aclara la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Switched to branch 'main'
> [main b2d95b9] Detalla la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Switched to branch 'miel'
> Auto-merging productos.js
> CONFLICT (content): Merge conflict in productos.js
> error: could not apply 6c3ff2f... Aclara la miel
> hint: Resolve all conflicts manually, mark them as resolved with
> hint: "git add/rm <conflicted_files>", then run "git rebase --continue".
> hint: You can instead skip this commit: run "git rebase --skip".
> hint: To abort and get back to the state before "git rebase", run "git rebase --abort".
> Could not apply 6c3ff2f... Aclara la miel
> const productos = [
>   "Pan",
> <<<<<<< HEAD
>   "Miel de abeja"
> =======
>   "Miel de caña"
> >>>>>>> 6c3ff2f (Aclara la miel)
> ];
> 6c3ff2f (HEAD -> miel) Aclara la miel
> 2e225c9 Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

?? En ese archivo, ¿qué versión está arriba, en `HEAD`?
+ La de `main`
- La de tu rama `miel` | En un `merge` sería así. En un `rebase` te paras en `main` y traes tus commits.
- La más nueva de las dos | No depende de la fecha.
= Lee siempre lo que dice la marca de abajo: es el commit tuyo que se está aplicando.

## Llevar un solo commit
A veces necesitas un solo cambio específico de otra rama sin unir toda la rama completa. `cherry-pick` actúa como una pinza que copia exactamente ese commit y lo pega en tu rama actual. Es útil para llevar un arreglo urgente a producción.

En el código, creas la rama `rediseño` con dos commits. Luego vuelves a `main` y ejecutas `git cherry-pick rediseño`. Esto copia el último commit de `rediseño` (la corrección del total) a `main`. El historial de `main` ahora incluye ese cambio aislado.

No uses cherry-pick para sincronizar ramas enteras. Si tomas un commit que depende de otros anteriores, tu código podría romperse porque faltan las dependencias. Úsalo solo para cambios independientes y autocontenidos.

```git tienda
git switch -c rediseño
echo "// a medias" > nuevo.js
git add .
git commit -m "Empieza el rediseño"
sed -i 's/suma = 0/suma = 0.0/' total.js
git commit -am "Corrige el total"
git switch main
git cherry-pick rediseño
git log --oneline
ls
```
> Switched to a new branch 'rediseño'
> [rediseño c698ac4] Empieza el rediseño
>  1 file changed, 1 insertion(+)
>  create mode 100644 nuevo.js
> [rediseño 7d324ae] Corrige el total
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Switched to branch 'main'
> [main 16539b9] Corrige el total
>  Date: Mon Jan 4 09:16:00 2027 -0500
>  1 file changed, 1 insertion(+), 1 deletion(-)
> 16539b9 (HEAD -> main) Corrige el total
> 2e225c9 Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión
> README.md
> productos.js
> total.js

?? ¿Vino también el commit «Empieza el rediseño»?
+ No: solo el último, que es el que nombra la rama
- Sí, los dos | Eso haría `merge`. `cherry-pick` copia los que le nombras, uno por uno.
- Sí, pero sin sus archivos | No hay rastro: `nuevo.js` no está.
= Funciona porque el arreglo estaba en su propio commit. Mezclado con el rediseño, no se podría.

## Juntar commits antes de compartir
A menudo hacemos varios commits pequeños mientras probamos cosas: «arreglo», «ahora sí», «falta una coma». Para compartir código, es mejor tener un solo commit descriptivo. `reset --soft` deshace los commits pero deja tus cambios listos en el área de preparación.

El ejemplo muestra tres commits en `menu.js`. Al ejecutar `git reset --soft HEAD~3`, esos tres commits desaparecen del historial, pero los cambios quedan guardados en el índice. Luego haces un solo commit final: «Agrega el menú con íconos y foco». El historial queda limpio y profesional.

No confundas `reset --soft` con `reset --hard`. El modo hard borra los cambios del archivo, mientras que soft los conserva listos para ser re-commitados. Si te equivocas de modo, podrías perder horas de trabajo sin poder recuperarlo fácilmente.

```git tienda
echo "// menú" > menu.js
git add .
git commit -m "menu"
echo "// con íconos" >> menu.js
git commit -am "ahora sí"
echo "// y foco" >> menu.js
git commit -am "falta el foco"
git reset --soft HEAD~3
git commit -m "Agrega el menú con íconos y foco"
git log --oneline
```
> [main 400f220] menu
>  1 file changed, 1 insertion(+)
>  create mode 100644 menu.js
> [main b3a72db] ahora sí
>  1 file changed, 1 insertion(+)
> [main 30d8376] falta el foco
>  1 file changed, 1 insertion(+)
> [main ebe7937] Agrega el menú con íconos y foco
>  1 file changed, 3 insertions(+)
>  create mode 100644 menu.js
> ebe7937 (HEAD -> main) Agrega el menú con íconos y foco
> 2e225c9 Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

? ¿Qué hubiera pasado con `--hard` en lugar de `--soft`?
+ Los cambios de los tres commits desaparecían de la carpeta
- Lo mismo: son iguales | `--soft` conserva y deja todo preparado; `--hard` limpia.
- Un error, porque hay commits | Lo hace sin preguntar.
= En GitHub, el botón «Squash and merge» hace esto por ti al aceptar un pull request.

## Error típico: subir una clave
Si subes un archivo con contraseñas o claves API, borrarlo del último commit no es suficiente. El archivo sigue existiendo en los commits anteriores del historial. Cualquier persona con acceso al repositorio puede leerlo usando comandos de Git, por lo que el secreto queda comprometido.

En el ejemplo, se crea `.env` y se commita. Luego se elimina del seguimiento con `git rm --cached` y se añade a `.gitignore`. Sin embargo, `git show HEAD~1:.env` demuestra que el archivo sigue visible en el commit anterior. La clave debe ser anulada en el servicio externo de inmediato.

Nunca confíes en borrar archivos sensibles del historial sin anular la clave primero. Si el repositorio es público, asume que la clave ya fue robada. Usa herramientas específicas para reescribir el historial solo si es un repositorio privado y controlado.

```git tienda
echo "CLAVE=123" > .env
git add .
git commit -m "Agrega la configuración"
git rm --cached .env
echo ".env" >> .gitignore
git add .gitignore
git commit -m "Deja de guardar la configuración"
git show HEAD~1:.env
ls -a
```
> [main 96a9401] Agrega la configuración
>  1 file changed, 1 insertion(+)
>  create mode 100644 .env
> rm '.env'
> [main 9b2c567] Deja de guardar la configuración
>  2 files changed, 1 insertion(+), 1 deletion(-)
>  delete mode 100644 .env
>  create mode 100644 .gitignore
> CLAVE=123
> .
> ..
> .env
> .git
> .gitignore
> README.md
> productos.js
> total.js

?? ¿Dónde quedó la clave?
+ En tu carpeta y también en el commit anterior
- Solo en tu carpeta | `git show` la acaba de mostrar desde el historial.
- En ningún lado | `--cached` no borra el archivo, y el historial no cambió.
= Hay programas que leen GitHub todo el tiempo buscando claves. Tardan minutos en encontrarlas.
