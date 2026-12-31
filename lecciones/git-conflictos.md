## Un conflicto no es un error
Imagina que dos personas editan el mismo párrafo de un documento al mismo tiempo; Git se detiene porque no puede adivinar cuál prefieres. Aquí `git status` te muestra los archivos en conflicto, indicando que debes intervenir. Es normal, no es un fallo del sistema.

El ejemplo crea una rama `precios`, cambia la palabra “Miel” por “Miel de caña”, y la confirma. Después vuelve a `main`, cambia “Miel” por “Miel de abeja” y también confirma. Al intentar `git merge precios`, Git detecta la colisión y muestra el archivo como pendiente.

Consejo: antes de lanzar el merge, revisa `git status` y verifica qué archivos aparecen bajo “both modified”. No asumas que el merge se hará automáticamente; siempre revisa el estado para evitar sorpresas.

```git tienda
git switch -c precios
sed -i 's/Miel/Miel de caña/' productos.js
git commit -am "Aclara la miel"
git switch main
sed -i 's/Miel/Miel de abeja/' productos.js
git commit -am "Detalla la miel"
git merge precios
git status
```
> Switched to a new branch 'precios'
> [precios 6c3ff2f] Aclara la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Switched to branch 'main'
> [main b2d95b9] Detalla la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Auto-merging productos.js
> CONFLICT (content): Merge conflict in productos.js
> Automatic merge failed; fix conflicts and then commit the result.
> On branch main
> You have unmerged paths.
>   (fix conflicts and run "git commit")
>   (use "git merge --abort" to abort the merge)
> 
> Unmerged paths:
>   (use "git add <file>..." to mark resolution)
> 	both modified:   productos.js
> 
> no changes added to commit (use "git add" and/or "git commit -a")

?? ¿En qué estado quedó el repositorio?
+ A mitad de la unión, esperando que resuelvas
- Con la versión de `main`, la otra se descartó | Las dos están en el archivo, una debajo de la otra.
- Roto: hay que clonarlo de nuevo | Es una pausa. También puedes cancelarla.
= Hasta que termines, no hagas otra cosa: resuelve, o cancela con `git merge --abort`.

## Leer las marcas
Cuando Git marca el conflicto, inserta tres bloques delimitados por `<<<<<<<`, `=======` y `>>>>>>>`. El bloque entre `<<<<<<<` y `=======` corresponde a tu rama actual, mientras que lo que sigue hasta `>>>>>>>` es la versión que llega desde la otra rama. Es como ver dos versiones una encima de la otra para decidir cuál conservar.

El script repite los pasos anteriores y, tras el `git merge precios`, ejecuta `cat productos.js`. Verás el archivo con esas marcas, mostrando ambas versiones de la línea modificada. Cada sección está claramente separada, facilitando la comparación visual.

Tip: usa un editor que resalte esas marcas; así evitarás pasar por alto alguna línea. No elimines nada sin leer primero, porque podrías perder cambios importantes.

```git tienda
git switch -c precios
sed -i 's/Miel/Miel de caña/' productos.js
git commit -am "Aclara la miel"
git switch main
sed -i 's/Miel/Miel de abeja/' productos.js
git commit -am "Detalla la miel"
git merge precios
cat productos.js
```
> Switched to a new branch 'precios'
> [precios 6c3ff2f] Aclara la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Switched to branch 'main'
> [main b2d95b9] Detalla la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Auto-merging productos.js
> CONFLICT (content): Merge conflict in productos.js
> Automatic merge failed; fix conflicts and then commit the result.
> const productos = [
>   "Pan",
> <<<<<<< HEAD
>   "Miel de abeja"
> =======
>   "Miel de caña"
> >>>>>>> precios
> ];

?? Estás en `main`. ¿Cuál es tu versión?
+ «Miel de abeja», la de arriba
- «Miel de caña», la de abajo | Esa llega de `precios`: lo dice la última marca.
- Ninguna: hay que escribirla | Las dos existen. Tú decides cómo queda.
= `HEAD` es donde estás. Después de `>>>>>>>` está el nombre de lo que estás trayendo.

## Resolver
Resolver significa editar el archivo hasta que quede una única versión coherente: puedes elegir una de las dos o combinar ambas. Después de borrar las marcas `<<<<<<<`, `=======` y `>>>>>>>`, ejecutas `git add` para marcar el archivo como resuelto y `git commit` para cerrar el merge.

En el ejemplo, después del conflicto se sobrescribe `productos.js` con un contenido que incluye ambas mieles, se guarda con `git add productos.js` y se confirma con `git commit -m "Une las dos mieles"`. Finalmente, `git log --oneline` muestra el commit de unión.

Error frecuente: pensar que `git add .` basta. Si el archivo aún contiene marcas, el commit quedará corrupto. Siempre revisa el archivo después de editar y antes de añadirlo.

```git tienda
git switch -c precios
sed -i 's/Miel/Miel de caña/' productos.js
git commit -am "Aclara la miel"
git switch main
sed -i 's/Miel/Miel de abeja/' productos.js
git commit -am "Detalla la miel"
git merge precios
printf 'const productos = [\n  "Pan",\n  "Miel de abeja",\n  "Miel de caña"\n];\n' > productos.js
git add productos.js
git commit -m "Une las dos mieles"
git log --oneline
```
> Switched to a new branch 'precios'
> [precios 6c3ff2f] Aclara la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Switched to branch 'main'
> [main b2d95b9] Detalla la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Auto-merging productos.js
> CONFLICT (content): Merge conflict in productos.js
> Automatic merge failed; fix conflicts and then commit the result.
> [main 8841dc6] Une las dos mieles
> 8841dc6 (HEAD -> main) Une las dos mieles
> b2d95b9 Detalla la miel
> 6c3ff2f (precios) Aclara la miel
> 2e225c9 Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

? ¿Cómo sabes qué versión es la correcta?
+ Miro qué buscaba cada cambio, y si no se entiende, pregunto
- Siempre gana la mía | El otro cambio también tenía una razón.
- Siempre gana la más nueva | La fecha no dice cuál está bien. Muchas veces hacen falta las dos.
= `git log` y `git show` de cada rama cuentan para qué se hizo.

## Quedarse con una de las dos
A veces sabes que quieres quedarte con una versión completa y no necesitas mezclar manualmente. Con `git checkout --ours archivo` conservas la versión de tu rama, y con `--theirs` tomas la que viene de la rama fusionada. Es como decir “elige la copia A o la B”.

El código crea el conflicto y luego ejecuta `git checkout --theirs productos.js`, dejando la versión que llegó. Al hacer `cat productos.js` ves el contenido elegido. Si decides abortar el merge, `git merge --abort` revierte todo al estado previo.

Precaución: `--abort` solo funciona si el merge está en progreso y no has resuelto ya los conflictos. Úsalo antes de añadir o commitear cualquier archivo para volver al punto de partida limpio.

```git tienda
git switch -c precios
sed -i 's/Miel/Miel de caña/' productos.js
git commit -am "Aclara la miel"
git switch main
sed -i 's/Miel/Miel de abeja/' productos.js
git commit -am "Detalla la miel"
git merge precios
git checkout --theirs productos.js
cat productos.js
git merge --abort
git status
```
> Switched to a new branch 'precios'
> [precios 6c3ff2f] Aclara la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Switched to branch 'main'
> [main b2d95b9] Detalla la miel
>  1 file changed, 1 insertion(+), 1 deletion(-)
> Auto-merging productos.js
> CONFLICT (content): Merge conflict in productos.js
> Automatic merge failed; fix conflicts and then commit the result.
> Updated 1 path from the index
> const productos = [
>   "Pan",
>   "Miel de caña"
> ];
> On branch main
> nothing to commit, working tree clean

? Empezaste a unir, hay doce conflictos y es tarde. ¿Qué haces?
+ `git merge --abort`, y mañana lo intento con tiempo
- Hago el commit así, para no perder lo hecho | Guardarías las marcas dentro del código.
- Borro la carpeta y clono otra vez | No hace falta: con `--abort` vuelves al punto de partida.
= Si son muchos, suele ser señal de que las ramas estuvieron separadas demasiado tiempo.

## Error típico: guardar las marcas
Un error típico es añadir los archivos sin haber eliminado las marcas de conflicto. `git add .` marca el archivo como resuelto aunque siga conteniendo `<<<<<<<`, `=======` o `>>>>>>>`, lo que lleva a código sintácticamente inválido en el commit.

El fragmento muestra un string con marcas de conflicto y una rutina que cuenta esas líneas. Si ejecutas `git add .` sin limpiar, el commit incluirá esas marcas y el programa fallará al intentar compilar. Por eso, antes de cerrar, busca marcas con `git diff --check`.

Consejo práctico: siempre ejecuta `git diff --check` o busca `<<<<<<<` en tu editor antes de hacer `git add`. Así te aseguras de que el código está limpio y evitarás errores de ejecución posteriores.

```js
const codigo = `const envio = 5;
<<<<<<< HEAD
const iva = 0.21;
=======
const iva = 0.18;
>>>>>>> impuestos`;

const marcas = codigo
  .split("\n")
  .filter(l => /^(<{7}|={7}|>{7})/.test(l));
console.log(marcas.length);

try { new Function(codigo); }
catch (error) { console.log(error.name); }
```
> 3
> SyntaxError

? ¿Cómo se tienen menos conflictos?
+ Ramas cortas, que se unen con frecuencia
- Evitando las ramas | Con dos personas en `main` los conflictos aparecen igual.
- Una sola persona por archivo | No se puede sostener, y frena a todos.
= Un conflicto de tres líneas se resuelve en un minuto. Uno de tres semanas, no.
