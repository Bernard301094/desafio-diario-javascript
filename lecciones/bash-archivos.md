## Ubicarse y explorar carpetas
En la terminal de Linux siempre estás parado dentro de una carpeta actual. `pwd` te dice en qué ruta estás, `ls` lista lo que hay allí y `cd` te mueve a otra carpeta (usa `cd ..` para subir un nivel).

En el ejemplo comprobamos la ruta inicial `/proyecto`, entramos a `logs` y listamos su contenido.

Tip: antes de copiar o borrar archivos, ejecuta `pwd` y `ls` para confirmar exactamente en qué carpeta te encuentras.

```bash proyecto
pwd
cd logs
pwd
ls
```
> /proyecto
> /proyecto/logs
> app.log

? ¿Qué hace el comando `cd ..` en la terminal?
+ Sube a la carpeta padre (un nivel arriba)
- Borra la carpeta actual | `cd` solo cambia tu ubicación, nunca borra archivos.
- Muestra los archivos ocultos | Para ver ocultos se usa `ls -a`.
= Combinar `pwd`, `ls` y `cd` te permite moverte por cualquier servidor sin entorno gráfico.

## Crear carpetas anidadas y archivos
`mkdir` crea una carpeta nueva, pero si necesitas crear varias carpetas anidadas a la vez (como `docs/guias`), añade `-p`: crea las carpetas intermedias que falten y no falla si ya existen. `touch` crea un archivo vacío.

En el ejemplo creamos la estructura `docs/guias` en un solo comando y comprobamos el archivo dentro.

Tip: usar `mkdir -p` en scripts automáticos evita errores cuando el script se ejecuta una segunda vez.

```bash proyecto
mkdir -p docs/guias
touch docs/guias/manual.txt
ls docs/guias
```
> manual.txt

? ¿Qué ocurre si ejecutas `mkdir -p docs/guias` cuando `docs` todavía no existe?
+ Crea primero `docs` y luego `guias` dentro de ella sin dar error
- Falla diciendo que falta `docs` | Eso pasaría sin la bandera `-p`.
- Crea dos carpetas separadas en la raíz | La barra `/` indica que `guias` va dentro de `docs`.
= La opción `-p` (parents) es indispensable al preparar carpetas en scripts de despliegue.

## Escribir archivos con redirección (`>` y `>>`)
El operador `>` toma la salida de cualquier comando (como `echo`) y la guarda en un archivo, **sobrescribiendo** lo que hubiera antes. En cambio, `>>` **añade** al final sin borrar el contenido existente.

En el ejemplo creamos `estado.txt` con `>`, agregamos una segunda línea con `>>` y leemos el archivo entero con `cat`.

Tip: ten cuidado con `>` sobre archivos importantes, porque borra su contenido anterior al instante.

```bash proyecto
echo "paso 1" > estado.txt
echo "paso 2" >> estado.txt
cat estado.txt
```
> paso 1
> paso 2

?? Si ejecutas `echo "nuevo" > estado.txt` sobre un archivo que ya tenía 10 líneas, ¿cuántas líneas quedan?
+ 1 línea (`nuevo`), porque `>` sobrescribe el archivo completo
- 11 líneas | Para añadir al final conservando las 10 anteriores debes usar `>>`.
- Da error porque el archivo ya existe | `>` reemplaza el contenido sin pedir confirmación.
= Recuerda la regla visual: una flecha `>` reemplaza; dos flechas `>>` agregan al final.

## Copiar, mover y borrar con seguridad
`cp origen destino` copia archivos, `mv origen destino` los mueve o renombra, y `rm archivo` los elimina definitivamente (sin papelera). Respaldar un archivo antes de borrarlo es una buena costumbre diaria en Linux.

En el ejemplo creamos una carpeta `respaldo`, copiamos `notas.txt` dentro y luego comprobamos que la copia existe.

Tip: en `cp archivo carpeta/`, poner la barra final `/` deja claro que el destino es una carpeta y el archivo conserva su nombre original.

```bash proyecto
mkdir respaldo
cp notas.txt respaldo/
rm notas.txt
ls respaldo
```
> notas.txt

? ¿Por qué hay que tener especial cuidado con el comando `rm` en Linux?
+ Porque elimina los archivos directamente sin enviarlos a una papelera de reciclaje
- Porque también reinicia la computadora | `rm` solo borra archivos o carpetas.
- Porque siempre borra toda la carpeta padre | Solo borra las rutas que le pasas como argumento.
= Antes de borrar con `rm`, verifica la ruta o haz una copia rápida con `cp`.
