## Un conflicto no es un error
Dos ramas cambiaron la misma línea, y Git no puede saber cuál quieres. Se detiene y te pide que decidas. No rompiste nada.

`git status` dice en qué archivos.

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
Dentro del archivo, Git deja las dos versiones. Entre `<<<<<<<` y `=======` está la de tu rama; de ahí hasta `>>>>>>>`, la que llega.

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
Edita el archivo hasta que quede como tiene que ser: una versión, la otra o una mezcla. Borra las tres marcas. Después, `git add` avisa que ese archivo está resuelto, y `git commit` termina la unión.

Antes del commit, ejecuta el programa: que no haya marcas no significa que funcione.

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
Si ya sabes que un archivo entero va como en una de las versiones, no hace falta editar: `git checkout --ours archivo` deja la tuya y `--theirs`, la que llega.

Y si prefieres no hacerlo ahora, `git merge --abort` deja todo como antes de empezar.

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
`git add .` da por resuelto todo, tenga marcas o no. Git no lee tu código: si quedó un `<<<<<<<`, entra en el commit y el programa deja de funcionar.

Antes de cerrar, busca marcas con `git diff --check`.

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
