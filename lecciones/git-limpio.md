## Poner tu rama al día
Mientras trabajabas en tu rama, `main` avanzó. `git rebase main` toma tus commits y los vuelve a hacer encima de lo último: queda una línea recta, como si hubieras empezado hoy.

Con `git merge main` también te pones al día, pero cada vez queda un commit de unión.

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
Puede haber conflictos igual que en `merge`, y se resuelven igual. Solo cambia el final: `git add` y `git rebase --continue`. Si te pierdes, `git rebase --abort`.

Aquí `HEAD` es `main`, no tu rama: estás rehaciendo tu trabajo encima.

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
Un arreglo está en una rama que todavía no se puede unir, y lo necesitas ya. `git cherry-pick` copia ese commit a tu rama.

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
«arreglo», «ahora sí», «falta una coma»: a nadie le sirven por separado. Con `git reset --soft` vuelves al punto de partida con todos los cambios preparados, y haces un solo commit bueno.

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
Guardaste `.env` y ya hay más commits encima. Sacarlo ahora no alcanza: sigue en el historial y cualquiera puede leerlo.

Primero anula la clave en el servicio que la dio. Después, saca el archivo y agrégalo a `.gitignore`.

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
