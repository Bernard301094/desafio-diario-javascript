## Las letras de ls -l
En la salida de `ls -l` cada archivo muestra diez caracteres: el primero indica el tipo (`d` para directorio, `-` para archivo), y los siguientes tres grupos de tres letras representan los permisos del propietario, del grupo y de los demás. Cada grupo muestra `r` si puede leer, `w` si puede escribir y `x` si puede ejecutar. Por ejemplo, `drwxr-xr-x` significa que el dueño tiene todos los permisos, el grupo puede leer y ejecutar, y los demás también pueden leer y ejecutar.

El comando `ls -ld src | cut -c1-10` devuelve los diez primeros caracteres de la línea que describe el directorio `src`. Al ejecutar `ls -l notas.txt | cut -c1-10` obtienes los permisos del archivo `notas.txt`. La salida muestra `drwxr-xr-x` para `src` y `-rw-r--r--` para `notas.txt`.

Esta salida confirma que el directorio `src` permite lectura, escritura y ejecución al dueño, y solo lectura y ejecución a los demás; el archivo `notas.txt` solo permite lectura y escritura al dueño y solo lectura a los demás.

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
`chmod` permite modificar los permisos usando letras. `u` representa al dueño, `g` al grupo, `o` a los demás y `a` a todos. Con `+` añades un permiso y con `-` lo quitas. El comando `stat -c %A` muestra la cadena de letras que representa los permisos actuales.

Al ejecutar `chmod go-r notas.txt` se elimina el permiso de lectura del grupo y de los demás sobre `notas.txt`. Luego `stat -c %A notas.txt` devuelve `-rw-------`, indicando que solo el dueño puede leer y escribir. Con `chmod u+x notas.txt` se añade el permiso de ejecución al dueño, y `stat -c %A notas.txt` muestra `-rwx------`.

El uso de `stat -c %A` es útil para verificar rápidamente que los cambios se aplicaron correctamente, evitando confusiones con la notación numérica.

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
Cada permiso tiene un valor numérico: leer 4, escribir 2 y ejecutar 1. Se suman para cada grupo y se escribe un dígito por grupo. Por ejemplo, `644` significa que el dueño tiene 6 (4+2) y el grupo y los demás 4 (solo lectura).

Al ejecutar `chmod 600 notas.txt` se establece que solo el dueño puede leer y escribir, resultando en `-rw-------`. Luego `stat -c '%a %A' notas.txt` muestra `600 -rw-------`. Cambiando a `chmod 755 notas.txt` se otorgan permisos de lectura, escritura y ejecución al dueño, y lectura y ejecución a los demás, con salida `755 -rwxr-xr-x`.

Esta numeración octal es más compacta y se usa frecuentemente en scripts y configuraciones automáticas.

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
Un archivo de texto no es ejecutable por defecto. Cuando intentas ejecutar `./saluda.sh` obtienes `Permission denied`. Al agregar permiso de ejecución con `chmod +x saluda.sh`, el script se puede ejecutar y muestra `Funciono`.

El prefijo `./` indica que el archivo está en el directorio actual. Sin este prefijo, el shell busca el ejecutable en las rutas del sistema. Por eso, aunque el script tenga permisos, `saluda.sh` sin `./` no se ejecutará a menos que esté en una carpeta incluida en `$PATH`.

El mensaje `no pudo` aparece porque el comando `|| echo "no pudo"` se ejecuta solo cuando el script falla, lo que confirma que el permiso estaba ausente antes de `chmod +x`.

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
Algunos archivos solo pueden modificarse con privilegios de administrador. En un sistema Linux, `sudo` ejecuta un comando como `root` tras pedir la contraseña. En Termux, no necesitas `sudo` porque todo lo que instalas pertenece a tu usuario.

El comando `sudo apt update` actualiza la lista de paquetes con privilegios de administrador, mientras que `sudo apt install tree` instala el programa `tree`. Si intentas ejecutar estos comandos sin `sudo`, obtendrás un error de permiso denegado.

En Termux, la ausencia de `sudo` simplifica la gestión de paquetes, ya que el entorno está aislado y todas las operaciones se realizan con los permisos del usuario actual.

```bash fijo
sudo apt update
sudo apt install tree
```

? ¿Cuándo conviene usar `sudo`?
+ Cuando una orden que entiendes necesita permiso de administrador
- Siempre, para que nada falle | Un error con `sudo` puede dañar el sistema entero.
- Cada vez que aparezca un error | Primero lee el error: casi nunca es un problema de permisos.
= Con `sudo` no hay red de seguridad. Lee la orden dos veces antes de Enter.
