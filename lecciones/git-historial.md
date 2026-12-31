## Leer el historial
Imagina tu proyecto como un libro de bitácora donde cada entrada es una foto del estado actual. `git log` te permite leer ese registro. El comando `--oneline` resume cada entrada en una sola línea para que no pierdas el tiempo leyendo detalles innecesarios.

En el ejemplo, `git log --oneline` lista todos los cambios de forma compacta. La referencia `HEAD` actúa como un marcador que siempre apunta a donde te encuentras ahora mismo, que suele ser el último commit de tu rama activa.

Recuerda que `HEAD` no es un archivo, sino un puntero. Si cambias de rama, `HEAD` se mueve automáticamente. No confundas el código corto que ves en la terminal con el nombre del archivo; es la identidad única del commit.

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
Cuando necesitas ver qué pasó en una entrada específica, `git show` es tu herramienta. Es como abrir una página concreta de la bitácora para leer el texto completo y ver las modificaciones exactas que se hicieron en ese momento.

El comando `git show --stat HEAD~1` te muestra un resumen de los archivos modificados en el commit anterior al actual. Si escribes solo `git show` sin argumentos, Git asume que quieres ver el último cambio realizado, ahorrándote la tarea de buscar el código.

Un error común es intentar escribir el código completo del commit. Git es inteligente y acepta las primeras cuatro letras, siempre que sean únicas. Si hay ambigüedad, el sistema te pedirá más caracteres para identificar el commit correcto.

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
A veces solo te interesa la historia de un archivo específico, como si fuera la biografía de un personaje dentro de la novela del proyecto. Filtrar el historial por nombre de archivo te permite ver solo las veces que ese elemento fue modificado, ignorando el resto del código.

Con `git log --oneline README.md` ves los commits que tocaron ese archivo. Luego, `git show HEAD~1:README.md` te permite ver el contenido completo de ese archivo tal como estaba en el pasado. Finalmente, `cat README.md` te muestra la versión actual en tu disco.

No olvides que la sintaxis `commit:archivo` es clave. Si pones el nombre del archivo después de `git log` sin el prefijo de commit, estás pidiendo el historial, no el contenido. Confundir ambos usos es la causa principal de errores al intentar recuperar versiones antiguas.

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
Comparar dos momentos es como poner dos fotos lado a lado para ver qué cambió. `git diff` te muestra las diferencias línea por línea. Es fundamental para entender el impacto de un cambio o para revisar si una corrección se aplicó correctamente en todo el proyecto.

En el ejemplo, `git diff HEAD~2 HEAD --stat` compara el estado de hace dos commits con el actual, mostrando solo estadísticas. La segunda línea, `git diff HEAD~1 HEAD`, te da la vista detallada de los cambios entre el commit anterior y el presente, ideal para revisiones rápidas.

El orden de los argumentos importa mucho. Siempre debes indicar primero el estado antiguo y después el nuevo. Si los inviertes, las adiciones y supresiones se verán al revés, lo que puede confundirte al interpretar si una línea fue agregada o eliminada.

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
Buscar un error manualmente entre decenas de commits es como buscar una aguja en un pajar. La estrategia de búsqueda binaria te permite dividir el problema por la mitad repetidamente. Si el error existe en el punto medio, el culpable está antes; si no, está después.

Git automatiza esto con `git bisect`. Primero inicias con `git bisect start`. Luego marcas el commit actual como malo con `git bisect bad` y un punto conocido como bueno con `git bisect good v1.0`. Git elegirá un punto intermedio para que lo pruebes.

No olvides ejecutar `git bisect reset` al terminar. Si no lo haces, tu rama quedará en un estado intermedio y podrías perder tu trabajo actual. Esta herramienta ahorra horas de trabajo manual al identificar exactamente qué commit introdujo el fallo.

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
