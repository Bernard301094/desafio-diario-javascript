## Una rama para cada cosa
Imagina que tu proyecto es un libro y cada rama es una copia independiente que puedes editar sin tocar la original. Esto te permite experimentar con nuevas ideas sin riesgo de romper lo que ya funciona correctamente.

En el ejemplo, `git switch -c menu` crea la rama y te lleva a ella. Escribes en `menu.js`, haces un commit y luego `git switch main` te devuelve a la rama principal, donde verás que `menu.js` ya no existe en tu carpeta.

Recuerda que al cambiar de rama, los archivos en tu directorio de trabajo cambian automáticamente. No borres archivos manualmente pensando que están en otra rama; deja que Git gestione la transición.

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
Cuando terminas tu trabajo en una rama, necesitas integrarlo en la línea principal. Si nadie más ha hecho cambios en `main` mientras tanto, Git simplemente mueve el puntero de `main` hacia adelante, lo que se conoce como fast-forward.

El código muestra cómo vuelves a `main` con `git switch main` y luego ejecutas `git merge menu`. Como no hubo conflictos, Git actualiza `main` para incluir el commit del menú. Finalmente, `git branch -d menu` elimina la rama ya que su trabajo está integrado.

No borres la rama antes de fusionarla. Si eliminas la rama sin hacer merge, perderás el acceso fácil a esos commits, aunque técnicamente sigan existiendo en el historial del repositorio.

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
Si ambos desarrolladores han hecho cambios nuevos, Git no puede simplemente mover el puntero. En su lugar, crea un nuevo commit de fusión que tiene dos padres, uniendo las dos líneas de trabajo de forma segura y trazable.

En este escenario, después de crear la rama `menu`, vuelves a `main` y agregas un horario al `README.md`. Al ejecutar `git merge menu`, Git detecta que ambas ramas avanzaron y crea un commit de unión. `git log --oneline` te mostrará esta nueva estructura ramificada.

No asumas que el merge siempre será automático. Si modificaste las mismas líneas en ambos archivos, Git te pedirá resolver conflictos manualmente antes de permitirte completar la fusión.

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
A veces necesitas dejar tu trabajo a medias para atender una urgencia. `git stash` guarda tus cambios actuales en una pila temporal y limpia tu carpeta de trabajo, permitiéndote cambiar de rama sin perder nada.

El ejemplo agrega texto a `total.js` y luego ejecuta `git stash`. Tu estado queda limpio, así que puedes crear la rama `urgente`, hacer un commit y volver a `main`. Al final, `git stash pop` recupera tus cambios anteriores y los aplica de nuevo.

Si tienes archivos nuevos que no has agregado aún, usa `git stash -u` para incluirlos en el guardado. Olvidar esto puede hacer que esos archivos se queden atrás o causen problemas al cambiar de rama.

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
Si por error hiciste un commit en `main` cuando debías estar en una rama nueva, no te preocupes. Como las ramas son solo nombres que apuntan a commits, puedes mover el puntero de `main` hacia atrás para deshacer el cambio.

El código muestra cómo, tras el commit erróneo, creas la rama `ofertas` donde estás. Luego, `git reset --hard HEAD~1` mueve `main` un commit atrás, eliminando el cambio de esa línea. Finalmente, `git switch ofertas` te lleva a la rama correcta donde el commit sigue intacto.

Usa `git reset --hard` con precaución, ya que borra los cambios no guardados. Asegúrate de que el commit que quieres mover ya esté registrado antes de ejecutar este comando para no perder trabajo.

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
