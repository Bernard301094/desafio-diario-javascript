## Las letras de ls -l
Cada archivo dice quién puede leerlo (`r`), escribirlo (`w`) y ejecutarlo (`x`). Son tres grupos de tres letras: el dueño, su grupo y los demás. La primera letra de la línea es `d` en una carpeta y `-` en un archivo.

```bash proyecto
ls -ld src | cut -c1-10
ls -l notas.txt | cut -c1-10
```
> drwxr-xr-x
> -rw-r--r--

? En `-rw-r--r--`, ¿quién puede cambiar el archivo?
+ Solo el dueño
- Todos | Los otros dos grupos tienen solo `r`: pueden leer.
- Nadie | El primer grupo es `rw-`: el dueño puede leer y escribir.
= Lee de a tres, después de la primera letra: `rw-`, `r--`, `r--`.

## Cambiar permisos con letras
`chmod` los cambia: `u` es el dueño, `g` el grupo, `o` los demás y `a` todos. Con `+` agregas y con `-` quitas. `stat -c %A` muestra solo las letras.

```bash proyecto
chmod go-r notas.txt
stat -c %A notas.txt
chmod u+x notas.txt
stat -c %A notas.txt
```
> -rw-------
> -rwx------

? ¿Qué hace `chmod o-r diario.txt`?
+ Impide que los demás lo lean
- Impide que el dueño lo lea | El dueño es `u`. La `o` es de *others*, los demás.
- Borra el archivo para los otros | Los permisos no borran nada.
= Una letra de quién, un signo y una letra de qué: así se lee.

## Con números
Cada permiso vale un número: leer 4, escribir 2, ejecutar 1. Se suman, y va un número por grupo. `644` es lo normal en un archivo; `755`, en un guion o una carpeta; `600`, en algo privado, como una clave.

```bash proyecto
chmod 600 notas.txt
stat -c '%a %A' notas.txt
chmod 755 notas.txt
stat -c '%a %A' notas.txt
```
> 600 -rw-------
> 755 -rwxr-xr-x

? ¿Qué número permite leer y ejecutar, pero no escribir?
+ 5
- 6 | 4 + 2 es leer y escribir.
- 7 | 4 + 2 + 1 son los tres.
= 4 de leer más 1 de ejecutar.

## Permiso para ejecutar
Un guion nuevo es texto, y Linux no deja ejecutarlo por su nombre: «Permission denied». Con `chmod +x` ya se puede. El `./` de delante dice que está en esta carpeta.

```bash proyecto
echo 'echo "Funciono"' > saluda.sh
./saluda.sh || echo "no pudo"
chmod +x saluda.sh
./saluda.sh
```
> bash: ./saluda.sh: Permission denied
> → No tienes permiso. Si es un guion, dale permiso de ejecución con chmod +x.
> no pudo
> Funciono

? ¿Qué falta si `./respaldo.sh` responde «Permission denied»?
+ `chmod +x respaldo.sh`
- `chmod 600 respaldo.sh` | 600 es leer y escribir: sigue sin poder ejecutarse.
- Volver a crearlo | El archivo está bien; solo le falta un permiso.
= Otra salida es `bash respaldo.sh`: se ejecuta `bash`, que solo necesita leerlo.

## El administrador
Hay archivos que solo cambia el administrador, `root`. En una computadora con Linux, `sudo` ejecuta una orden como `root`, después de pedir tu contraseña. En Termux no hace falta: todo lo que instalas es tuyo.

```bash fijo
sudo apt update
sudo apt install tree
```

? ¿Cuándo conviene usar `sudo`?
+ Cuando una orden que entiendes necesita permiso de administrador
- Siempre, para que nada falle | Un error con `sudo` puede dañar el sistema entero.
- Cada vez que aparezca un error | Primero lee el error: casi nunca es un problema de permisos.
= Con `sudo` no hay red de seguridad. Lee la orden dos veces antes de Enter.
