## Una rama para cada cosa
Una rama es una línea de trabajo aparte. Creas una, pruebas, y `main` sigue como estaba. `git switch -c nombre` la crea y te pasa a ella.

Los archivos de tu carpeta cambian al cambiar de rama.

```git tienda
git switch -c menu
echo "// menú" > menu.js
git add .
git commit -m "Agrega el menú"
git switch main
ls
```
> Switched to a new branch 'menu'
> [menu 65c48a8] Agrega el menú
>  1 file changed, 1 insertion(+)
>  create mode 100644 menu.js
> Switched to branch 'main'
> README.md
> productos.js
> total.js

?? ¿Dónde está `menu.js`?
+ En la rama `menu`, dentro de su commit
- Se borró | Vuelve en cuanto escribes `git switch menu`.
- En las dos ramas | `main` no tiene ese commit.
= Una rama es solo un nombre que apunta a un commit. Crearla no copia nada: es instantáneo.

## Traer los cambios
Cuando el trabajo está listo, vuelves a `main` y lo unes con `git merge`. Si `main` no cambió mientras tanto, solo avanza hasta ahí: se llama «fast-forward».

La rama ya no hace falta y se borra. Los commits quedan.

```git tienda
git switch -c menu
echo "// menú" > menu.js
git add .
git commit -m "Agrega el menú"
git switch main
git merge menu
git branch -d menu
```
> Switched to a new branch 'menu'
> [menu 65c48a8] Agrega el menú
>  1 file changed, 1 insertion(+)
>  create mode 100644 menu.js
> Switched to branch 'main'
> Updating 2e225c9..65c48a8
> Fast-forward
>  menu.js | 1 +
>  1 file changed, 1 insertion(+)
>  create mode 100644 menu.js
> Deleted branch menu (was 65c48a8).

? Estás en `menu` y quieres llevar su trabajo a `main`. ¿Qué escribes?
+ `git switch main` y después `git merge menu`
- `git merge main` | Hace lo contrario: trae `main` a tu rama.
- `git branch main menu` | Eso intenta crear una rama llamada `main`, que ya existe.
= `merge` siempre trae cambios hacia donde estás.

## Cuando las dos avanzaron
Si `main` también tiene commits nuevos, Git crea un commit de unión, con dos padres. Si tocaron partes distintas, lo hace solo.

Mira el dibujo del historial: las dos líneas se separan y vuelven a juntarse.

```git tienda
git switch -c menu
echo "// menú" > menu.js
git add .
git commit -m "Agrega el menú"
git switch main
echo "Abierta todos los días." >> README.md
git commit -am "Agrega el horario"
git merge menu
git log --oneline
```
> Switched to a new branch 'menu'
> [menu 65c48a8] Agrega el menú
>  1 file changed, 1 insertion(+)
>  create mode 100644 menu.js
> Switched to branch 'main'
> [main 730df46] Agrega el horario
>  1 file changed, 1 insertion(+)
> Merge made by the 'ort' strategy.
>  menu.js | 1 +
>  1 file changed, 1 insertion(+)
>  create mode 100644 menu.js
> 592403a (HEAD -> main) Merge branch 'menu'
> 730df46 Agrega el horario
> 65c48a8 (menu) Agrega el menú
> 2e225c9 Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

? ¿Cuándo aparece un conflicto?
+ Cuando las dos ramas cambiaron la misma parte de un archivo
- Siempre que las dos tienen commits nuevos | Si cambiaron partes distintas, Git las une solo.
- Cuando las hicieron personas distintas | No importa quién, sino qué líneas.
= Hasta en el mismo archivo se une solo, si los cambios están separados.

## Guardar algo a medias
Estás a mitad de un cambio y hay que arreglar algo urgente en otra rama. `git stash` guarda lo que tienes y deja la carpeta limpia; `git stash pop` lo trae de vuelta.

Con `-u` guarda también los archivos nuevos.

```git tienda
echo "// a medias" >> total.js
git stash
git status -s
git switch -c urgente
echo "Teléfono: 555-0100" >> README.md
git commit -am "Agrega el teléfono"
git switch main
git stash pop
```
> Saved working directory and index state WIP on main: 2e225c9 Explica cómo abrirla
> Switched to a new branch 'urgente'
> [urgente 260c695] Agrega el teléfono
>  1 file changed, 1 insertion(+)
> Switched to branch 'main'
> On branch main
> Changes not staged for commit:
>   (use "git add <file>..." to update what will be committed)
>   (use "git restore <file>..." to discard changes in working directory)
> 	modified:   total.js
> 
> no changes added to commit (use "git add" and/or "git commit -a")
> Dropped refs/stash@{0} (2092521945f7c788dcb2cd9e1e755a1e52a166c6)

? ¿Cuánto conviene dejar algo en el stash?
+ Un rato. Para más tiempo, un commit en una rama
- Todo lo que quieras, para eso está | Se juntan, no tienen un buen nombre y nadie más los ve.
- Hasta apagar la computadora | No se borra al apagar; el problema es que se olvida.
= Un commit provisional en su rama tiene mensaje, fecha y se puede subir.

## Error típico: hiciste el commit en main
Querías una rama y te diste cuenta tarde. Como una rama es solo un nombre, se arregla en tres pasos: creas la rama donde estás, vuelves `main` un commit atrás y te pasas a la rama.

```git tienda
echo "// oferta" > oferta.js
git add .
git commit -m "Agrega las ofertas"
git branch ofertas
git reset --hard HEAD~1
git switch ofertas
git log --oneline --all
```
> [main 40fa417] Agrega las ofertas
>  1 file changed, 1 insertion(+)
>  create mode 100644 oferta.js
> HEAD is now at 2e225c9 Explica cómo abrirla
> Switched to branch 'ofertas'
> 40fa417 (HEAD -> ofertas) Agrega las ofertas
> 2e225c9 (main) Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

?? ¿Por qué no se perdió el commit con `reset --hard`?
+ Antes le diste otro nombre: la rama `ofertas` apunta a él
- `reset` nunca borra nada | Borra los cambios sin guardar y saca los commits de la rama.
- Porque seguía en tu carpeta | La carpeta quedó como un commit atrás.
= Esto vale si todavía no lo subiste. Si ya está en el servidor, usa `git revert`.
