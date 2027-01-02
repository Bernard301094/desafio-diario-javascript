## Programas nuevos
En Linux cada programa es un archivo ejecutable que el sistema busca en una lista de carpetas llamada `PATH`. Cuando necesitas saber si una herramienta está disponible, `command -v` la localiza y devuelve su ruta; si no existe, el comando falla silenciosamente, lo que resulta útil dentro de scripts para decidir qué hacer.

El ejemplo primero verifica si `jq` está instalado: `if command -v jq > /dev/null; then echo "jq está"; fi`. El redireccionamiento a `/dev/null` suprime la salida de la ruta. Luego, `command -v noexiste || echo "falta"` intenta localizar un comando inexistente; al fallar, el operador `||` ejecuta `echo "falta"`, produciendo la salida mostrada.

```bash proyecto
if command -v jq > /dev/null; then
  echo "jq está"
fi
command -v noexiste || echo "falta"
```
> jq está
> falta

? ¿Cómo instalas `jq` en Termux?
+ `pkg install jq`
- `npm install jq` | `npm` instala paquetes de JavaScript.
- `bash jq` | Eso busca un guion llamado `jq`.
= `pkg update` y después `pkg install`: los mismos pasos para casi todo.

## Atajos propios
Un `alias` es como un apodo que le das a una orden larga para escribirla más rápido. Como los alias desaparecen al cerrar la sesión, se guardan en `~/.bashrc`, que se ejecuta cada vez que abres la terminal. Con `source ~/.bashrc` vuelves a cargar los cambios sin reiniciar.

El script añade dos líneas al final de `~/.bashrc`: `alias gs='git status'` y `export EDITOR=nano`. Después ejecuta `source ~/.bashrc` para que Bash lea esas líneas de inmediato. Al imprimir `$EDITOR` se muestra `nano`, y `tail -n 2 ~/.bashrc` muestra las dos nuevas entradas, confirmando que se guardaron.

```bash proyecto
echo "alias gs='git status'" >> ~/.bashrc
echo "export EDITOR=nano" >> ~/.bashrc
source ~/.bashrc
echo "$EDITOR"
tail -n 2 ~/.bashrc
```
> nano
> alias gs='git status'
> export EDITOR=nano

? Agregaste un alias a `.bashrc` y no funciona todavía. ¿Qué falta?
+ `source ~/.bashrc`, o abrir otra terminal
- Reiniciar el teléfono | Alcanza con abrir otra terminal.
- `chmod +x ~/.bashrc` | No hace falta permiso: Bash lo lee.
= El archivo se lee al empezar, no cuando lo cambias.

## Dónde busca los programas
`PATH` funciona como una lista de direcciones donde Bash busca los ejecutables. Cada carpeta está separada por dos puntos (`:`) y se revisa en el orden que aparecen. Añadiendo una carpeta propia al inicio del `PATH`, tus scripts estarán disponibles desde cualquier ubicación sin escribir rutas completas.

El ejemplo crea `~/bin`, escribe un script llamado `hola` que imprime `Hola`, le da permiso de ejecución y luego modifica `PATH` con `PATH="$HOME/bin:$PATH"`. Al ejecutar `hola`, Bash lo encuentra en `~/bin` y muestra `Hola`, demostrando que la nueva ruta funciona.

```bash proyecto
mkdir -p ~/bin
printf '#!/usr/bin/env bash\necho "Hola"\n' \
  > ~/bin/hola
chmod +x ~/bin/hola
PATH="$HOME/bin:$PATH"
hola
```
> Hola

?? ¿Por qué se escribe `:$PATH` al final?
+ Para conservar las carpetas que ya estaban
- Para que sea más corto | Sin eso se perderían `ls`, `cat` y los demás.
- Para que busque primero ahí | Primero busca en la que va adelante: `$HOME/bin`.
= Se agrega una carpeta, no se reemplaza la lista.

## Internet y otras computadoras
`curl` es una herramienta para obtener contenido de URLs; con `-s` silencia la barra de progreso, `-L` sigue redirecciones y `-o` guarda el resultado en un archivo. `ssh` abre una sesión remota y `scp` transfiere archivos entre máquinas. En Termux debes probarlas en la terminal porque la app no tiene acceso directo a internet por sí sola.

El fragmento muestra tres usos: primero, `curl -sL https://ejemplo.com/datos.json | jq '.version'` descarga JSON y lo filtra con `jq`. Luego, `curl -L -o app.apk https://ejemplo.com/app.apk` guarda un APK. Finalmente, `ssh ana@192.168.0.20` y `scp notas.txt ana@192.168.0.20:~/` establecen una conexión y copian un archivo al remoto.

```bash fijo
curl -sL https://ejemplo.com/datos.json |
  jq '.version'
curl -L -o app.apk https://ejemplo.com/app.apk
ssh ana@192.168.0.20
scp notas.txt ana@192.168.0.20:~/
```

? ¿Qué conviene hacer antes de `curl ... | bash` con un guion de internet?
+ Descargarlo con `-o` y leerlo
- Agregar `sudo` | Le darías todavía más poder a algo que no leíste.
- Nada: si está en internet, es seguro | Cualquiera puede publicar un guion.
= Un guion puede hacer todo lo que puedes hacer tú: léelo antes.

## Tu teléfono desde Termux
`termux-setup-storage` solicita permiso al usuario y crea la carpeta `~/storage`, que enlaza a los directorios reales del teléfono como Descargas y Fotos. Desde ahí puedes aplicar todos los comandos aprendidos para organizar tus archivos personales.

El script ejecuta `termux-setup-storage`, cambia al directorio de descargas con `cd ~/storage/downloads`, crea una subcarpeta `PDF` y usa un bucle `for` para mover cada archivo `*.pdf` a esa carpeta. Así, con simples comandos de Bash, organizas automáticamente los PDFs que tienes en el móvil.

```bash fijo
termux-setup-storage
cd ~/storage/downloads
mkdir -p PDF
for f in *.pdf; do
  mv "$f" PDF/
done
```

? ¿Qué carpeta del teléfono es `~/storage/downloads`?
+ Descargas
- Una copia de Descargas | Es la misma: si borras algo ahí, se borra del teléfono.
- La carpeta privada de Termux | Esa es `~`, la personal.
= No hay papelera: prueba con `echo mv` antes de mover de verdad.
