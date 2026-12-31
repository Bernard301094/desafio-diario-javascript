## Tu copia y la del servidor
Piensa en `origin` como la copia oficial del proyecto en la nube. Tú tienes tu versión local y el servidor tiene la suya. Cuando haces cambios, solo existen en tu computadora hasta que los compartes.

En el ejemplo, agregas texto al `README.md` y lo guardas con `git commit`. Luego, `git push` envía ese commit al servidor. Al final, `git status` confirma que tu rama local está sincronizada con `origin/main`.

No olvides hacer `git commit` antes de `push`. Si intentas subir sin commits pendientes, Git te dirá que no hay nada nuevo para enviar, lo cual es normal si ya subiste todo.

```git equipo
echo "Envíos gratis." >> README.md
git commit -am "Anuncia los envíos"
git status
git push
git status
```
> [main 2dff32e] Anuncia los envíos
>  1 file changed, 1 insertion(+)
> On branch main
> Your branch is ahead of 'origin/main' by 1 commit.
>   (use "git push" to publish your local commits)
> 
> nothing to commit, working tree clean
> To https://github.com/equipo/tienda.git
>    2e225c9..2dff32e  main -> main
> On branch main
> Your branch is up to date with 'origin/main'.
> 
> nothing to commit, working tree clean

? Hiciste un commit en el teléfono y apagaste. ¿Lo ve tu equipo en GitHub?
+ No: falta `git push`
- Sí, el commit se sube solo | `commit` guarda solo en tu copia, también sin internet.
- Sí, cuando ellos hagan `pull` | `pull` trae lo que está en el servidor, y el tuyo no llegó.
= Guardar y compartir son dos pasos. Puedes hacer diez commits y un solo `push`.

## Traer lo de los demás
`fetch` es como mirar la cartelera del servidor: actualiza la información de `origin/main` pero no toca tus archivos. `pull` combina `fetch` con un merge, integrando los cambios nuevos directamente en tu rama actual.

Aquí, `luis` hace un commit y lo sube. Tú ejecutas `git fetch` para saber que hay novedades. `git log` muestra los commits que están en `origin/main` pero no en tu `main`. Finalmente, `git pull` une esos cambios a tu trabajo.

Usa `fetch` si quieres revisar qué hay de nuevo antes de decidir cómo integrarlo. Si usas `pull` directamente, Git intentará mezclar los cambios automáticamente, lo cual puede generar conflictos si editaste las mismas líneas.

```git equipo
@luis echo "// revisado" >> total.js
@luis git commit -am "Revisa el total"
@luis git push
git fetch
git status
git log --oneline main..origin/main
git pull
```
> [main ba4202b] Revisa el total
>  1 file changed, 1 insertion(+)
> To https://github.com/equipo/tienda.git
>    2e225c9..ba4202b  main -> main
> From https://github.com/equipo/tienda
>    2e225c9..ba4202b  main       -> origin/main
> On branch main
> Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
>   (use "git pull" to update your local branch)
> 
> nothing to commit, working tree clean
> ba4202b (origin/main) Revisa el total
> Updating 2e225c9..ba4202b
> Fast-forward
>  total.js | 1 +
>  1 file changed, 1 insertion(+)

? Quieres ver qué subieron los demás antes de mezclarlo con lo tuyo. ¿Qué usas?
+ `git fetch`, y después `git log main..origin/main`
- `git pull` | Lo trae y lo une en el mismo paso.
- `git push` | Va en el otro sentido.
= `a..b` son los commits que están en `b` y no en `a`.

## Una rama para que la revisen
Nunca subes directamente a `main` cuando trabajas en equipo. Creas una rama nueva para tu función, la subes al servidor y abres un pull request. Esto permite que otros revisen tu código antes de que se integre al proyecto principal.

Primero creas la rama `ofertas` con `git switch -c`. Escribes el código, lo guardas y lo subes con `git push -u origin ofertas`. La bandera `-u` vincula tu rama local con la remota. Luego, al hacer otro commit, solo necesitas `git push`.

La primera vez que subes una rama nueva, debes usar `-u` o especificar el destino completo. Si olvidas el `-u`, el siguiente `git push` te pedirá que indiques a qué rama remota quieres enviar los cambios.

```git equipo
git switch -c ofertas
echo "// ofertas" > ofertas.js
git add .
git commit -m "Agrega las ofertas"
git push -u origin ofertas
echo "// 2x1" >> ofertas.js
git commit -am "Agrega el 2x1"
git push
```
> Switched to a new branch 'ofertas'
> [ofertas 468b8d1] Agrega las ofertas
>  1 file changed, 1 insertion(+)
>  create mode 100644 ofertas.js
> To https://github.com/equipo/tienda.git
>  * [new branch]      ofertas -> ofertas
> branch 'ofertas' set up to track 'origin/ofertas'.
> [ofertas 2926e15] Agrega el 2x1
>  1 file changed, 1 insertion(+)
> To https://github.com/equipo/tienda.git
>    468b8d1..2926e15  ofertas -> ofertas

? Te piden un cambio en el pull request. ¿Qué haces?
+ Otro commit en la misma rama y `git push`
- Cierro ese y abro otro | Se perdería la conversación. El mismo se actualiza solo.
- Hago el cambio en `main` | No aparecería en la revisión, y te saltarías la aprobación.
= Desde Termux puedes abrirlo con `gh pr create`.

## Te rechazan el push
Si otro compañero subió cambios mientras tú trabajabas, el servidor rechazará tu `push` para no borrar su trabajo. Debes traer esos cambios nuevos primero y luego subir los tuyos por encima.

Luis sube un cambio a `total.js`. Tú intentas subir tu cambio a `README.md` y recibes un error. Al ejecutar `git pull --rebase`, Git toma tus commits y los coloca después de los de Luis. Después, `git push` funciona sin problemas.

Evita `git pull` simple si quieres mantener el historial limpio. `--rebase` reescribe tus commits locales sobre los remotos, creando una línea de tiempo más lineal y fácil de leer que un commit de merge automático.

```git equipo
@luis echo "// revisado" >> total.js
@luis git commit -am "Revisa el total"
@luis git push
echo "Envíos gratis." >> README.md
git commit -am "Anuncia los envíos"
git push
git pull --rebase
git push
git log --oneline
```
> [main ba4202b] Revisa el total
>  1 file changed, 1 insertion(+)
> To https://github.com/equipo/tienda.git
>    2e225c9..ba4202b  main -> main
> [main 9033e48] Anuncia los envíos
>  1 file changed, 1 insertion(+)
> To https://github.com/equipo/tienda.git
>  ! [rejected]        main -> main (fetch first)
> error: failed to push some refs to 'https://github.com/equipo/tienda.git'
> hint: Updates were rejected because the remote contains work that you do not
> hint: have locally. This is usually caused by another repository pushing to
> hint: the same ref. If you want to integrate the remote changes, use
> hint: 'git pull' before pushing again.
> hint: See the 'Note about fast-forwards' in 'git push --help' for details.
> From https://github.com/equipo/tienda
>    2e225c9..ba4202b  main       -> origin/main
> Successfully rebased and updated refs/heads/main.
> To https://github.com/equipo/tienda.git
>    ba4202b..554722e  main -> main
> 554722e (HEAD -> main, origin/main) Anuncia los envíos
> ba4202b Revisa el total
> 2e225c9 Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

?? ¿Qué pasa si escribes solo `git pull` en este caso?
+ Git se detiene y te pide que elijas: unir o `--rebase`
- Descarta tu commit | Nunca descarta commits por su cuenta.
- Sube los dos | `pull` solo trae.
= Puedes elegir una vez y para siempre: `git config --global pull.rebase true`.

## Error típico: push --force en main
`--force` obliga al servidor a ser idéntico a tu copia local, borrando cualquier commit que no tengas. En `main`, esto destruiría el trabajo de tus compañeros. Es una herramienta de emergencia, no de uso diario.

Luis sube un commit. Tú modificas tu último commit con `git commit --amend`. Si intentas un `push` normal, fallará. Usas `git push --force-with-lease`, que solo fuerza la subida si no hay cambios nuevos en el servidor desde tu última consulta.

Nunca uses `--force` en ramas compartidas como `main` o `develop`. Si necesitas reescribir el historial, hazlo en tu rama personal y usa `--force-with-lease` para protegerte de sobrescribir trabajo ajeno sin querer.

```git equipo
@luis echo "// revisado" >> total.js
@luis git commit -am "Revisa el total"
@luis git push
git commit --amend -m "Explica cómo abrir la tienda"
git push --force-with-lease
```
> [main ba4202b] Revisa el total
>  1 file changed, 1 insertion(+)
> To https://github.com/equipo/tienda.git
>    2e225c9..ba4202b  main -> main
> [main 2e80055] Explica cómo abrir la tienda
>  Date: Mon Jan 4 09:10:00 2027 -0500
>  1 file changed, 1 insertion(+)
> To https://github.com/equipo/tienda.git
>  ! [rejected]        main -> main (stale info)
> error: failed to push some refs to 'https://github.com/equipo/tienda.git'

? Tu `push` fue rechazado y en internet recomiendan `--force`. ¿Qué haces?
+ `git pull --rebase` y vuelvo a intentar
- Lo uso: si no, no puedo subir | Borrarías el trabajo de otra persona para evitar un paso.
- Espero a que se arregle solo | El servidor tiene algo que te falta: hasta que lo traigas, seguirá igual.
= Si ya pasó, los commits siguen en la copia de Luis: que él los vuelva a subir.
