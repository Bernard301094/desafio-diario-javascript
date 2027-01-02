## Programas nuevos
En Termux los programas se instalan con `pkg`; en Ubuntu, con `apt`. Actualiza la lista de vez en cuando. `command -v` dice si algo está instalado: muy útil dentro de un guion.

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
`alias` le da un nombre corto a una orden. Solo dura hasta que cierras la terminal, así que se guarda en `~/.bashrc`, un guion que se ejecuta al abrirla. `source` lo ejecuta otra vez, sin cerrar.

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
`PATH` es una lista de carpetas separadas por `:`. Cuando escribes un comando, Bash lo busca ahí, en orden. Si agregas una carpeta con tus guiones, los usas desde cualquier lugar por su nombre.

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
`curl` descarga o consulta una dirección: `-o` elige el nombre del archivo, `-L` sigue las redirecciones y `-s` no muestra el progreso. `ssh` abre una terminal en otra computadora y `scp` copia archivos hacia ella. La app no sale a internet, así que pruébalos en tu terminal.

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
`termux-setup-storage` pide permiso y crea `~/storage`, con accesos a Descargas y a tus fotos. Desde ahí, todo lo que aprendiste funciona con tus archivos de verdad. Un guion como este ordena las descargas.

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
