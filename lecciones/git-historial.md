## Leer el historial
`git log` muestra los commits, del más nuevo al más viejo. Con `--oneline`, uno por línea: el código corto y el mensaje.

`HEAD` es dónde estás parado. Casi siempre, en el último commit de tu rama.

```git tienda
git log --oneline
git log -1
```
> 2e225c9 (HEAD -> main) Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión
> commit 2e225c98071e4dd28def98e5f07ebccccbedd0ed (HEAD -> main)
> Author: Bernard <bernard@ejemplo.com>
> Date:   Mon Jan 4 09:10:00 2027 -0500
> 
>     Explica cómo abrirla

? ¿Qué es `HEAD~2`?
+ El commit que está dos antes de donde estás
- Los últimos dos commits | Es uno solo. Para ver los dos últimos, `git log -2`.
- La segunda rama | `~` cuenta commits hacia atrás, no ramas.
= Sirve en cualquier orden que pida un commit: `git show HEAD~2`, `git diff HEAD~2`.

## Qué trajo un commit
`git show` y un código muestran el mensaje y los cambios de ese commit. Alcanza con las primeras letras del código.

Con `--stat` ves solo qué archivos tocó. Sin código, muestra el último.

```git tienda
git show --stat HEAD~1
git show
```
> commit 45eb6345a5b19946d0bbec36e06a16f6eee22a74
> Author: Bernard <bernard@ejemplo.com>
> Date:   Mon Jan 4 09:08:00 2027 -0500
> 
>     Agrega el total
> 
>  total.js | 5 +++++
>  1 file changed, 5 insertions(+)
> commit 2e225c98071e4dd28def98e5f07ebccccbedd0ed (HEAD -> main)
> Author: Bernard <bernard@ejemplo.com>
> Date:   Mon Jan 4 09:10:00 2027 -0500
> 
>     Explica cómo abrirla
> 
> diff --git a/README.md b/README.md
> index defa1c0..7dc84bf 100644
> --- a/README.md
> +++ b/README.md
> @@ -1 +1,2 @@
>  # Tienda
> +Abre index.html en el navegador.

? Alguien dice: «se rompió en el commit a3f9c21». ¿Qué haces primero?
+ `git show a3f9c21`, para ver qué cambió
- `git log a3f9c21` | Muestra ese commit y los anteriores, pero no sus cambios.
- Vuelvo todo a la versión anterior | Primero mira: quizá sea una sola línea.
= Un commit pequeño y con buen mensaje se entiende en segundos. Es para esto.

## La historia de un archivo
Con el nombre de un archivo, `git log` muestra solo los commits que lo tocaron. Y `git show commit:archivo` da el archivo entero, como estaba en ese momento.

```git tienda
git log --oneline README.md
git show HEAD~1:README.md
cat README.md
```
> 2e225c9 (HEAD -> main) Explica cómo abrirla
> 5557560 Primera versión
> # Tienda
> # Tienda
> Abre index.html en el navegador.

?? ¿Cuántos commits cambiaron `README.md`?
+ Dos: el que lo creó y el que agregó cómo abrirla
- Tres, uno por cada commit | El del medio solo agregó `total.js`.
- Uno | También cuenta el que lo creó.
= Si te preguntas «¿por qué está esta línea?», el commit que la agregó suele tener la respuesta.

## Comparar dos momentos
`git diff` y un commit compara tu carpeta con ese momento. Con dos, compara uno con otro: primero el viejo, después el nuevo.

```git tienda
git diff HEAD~2 HEAD --stat
git diff HEAD~1 HEAD
```
>  README.md | 1 +
>  total.js  | 5 +++++
>  2 files changed, 6 insertions(+)
> diff --git a/README.md b/README.md
> index defa1c0..7dc84bf 100644
> --- a/README.md
> +++ b/README.md
> @@ -1 +1,2 @@
>  # Tienda
> +Abre index.html en el navegador.

? ¿Qué pasa si los escribes al revés?
+ Lo agregado aparece como borrado
- Da un error | Es válido: muestra cómo volver atrás.
- Lo mismo, el orden no importa | Los `+` y los `-` se dan vuelta.
= Léelo como «qué cambia para ir de uno a otro».

## Error típico: buscar a mano
Hay ochenta commits y el error apareció en alguno. Leerlos todos es lento. Prueba uno del medio: si falla, el error es anterior; si funciona, es posterior. Con siete pruebas lo encuentras.

Git lo hace por ti con `git bisect`: le dices un commit malo y uno bueno, y te va llevando.

```bash fijo
git bisect start
git bisect bad            # aquí falla
git bisect good v1.0      # aquí funcionaba

# Git elige uno del medio. Pruebas y respondes:
git bisect good           # o bad

# al final dice cuál lo rompió
git bisect reset
```

? ¿Qué hace falta para que esto funcione bien?
+ Que cada commit deje el proyecto funcionando
- Que haya menos de cien commits | Con mil hacen falta diez pruebas: cada una descarta la mitad.
- Que todos los haya hecho la misma persona | Da igual quién los hizo.
= Es otra razón para hacer commits pequeños y completos.
