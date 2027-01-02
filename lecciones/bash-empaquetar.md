## Una carpeta en un archivo
En la vida cotidiana, empaquetar cosas en una caja facilita su transporte y evita que se desordenen. `tar` funciona de la misma manera: reúne todos los archivos de una carpeta en un solo archivo, manteniendo la jerarquía. Al añadir la opción `z`, `gzip` comprime ese archivo, ahorrando espacio y tiempo al compartirlo.

El comando `tar -czf copia.tar.gz carpeta` crea un archivo llamado `copia.tar.gz` que contiene la carpeta completa. La opción `c` indica crear, `z` comprimir con `gzip` y `f` especifica el nombre del archivo. Si usas `t` en lugar de `c`, `tar` muestra el contenido sin extraerlo.

El comando `tar -tzf copia.tar.gz | sort` lista los archivos dentro del tar comprimido y los ordena alfabéticamente. La salida muestra la estructura de carpetas y archivos, confirmando que todo está incluido correctamente.

```bash proyecto
tar -czf codigo.tar.gz src
tar -tzf codigo.tar.gz | sort
```
> src/
> src/app.js
> src/utils.js

? ¿Qué hace `tar -tzf copia.tar.gz`?
+ Muestra la lista de lo que contiene
- Lo saca en la carpeta actual | Eso es con `x`: `tar -xzf`.
- Lo prueba y lo borra | `t` solo lee.
= Mira la lista antes de sacar algo que no hiciste tú.

## Sacar lo que tiene
Al igual que una caja puede abrirse en cualquier lugar, `tar` permite extraer su contenido en cualquier directorio. El flag `-x` extrae, `-z` indica que está comprimido y `-f` señala el archivo fuente. Con `-C` puedes elegir el destino, y un nombre final extrae solo ese elemento.

El ejemplo crea primero `codigo.tar.gz` con la carpeta `src`. Luego crea el directorio `vuelta` y extrae el tar dentro de él usando `tar -xzf codigo.tar.gz -C vuelta`. El comando `ls vuelta/src` muestra los archivos extraídos, confirmando que la extracción funcionó.

Si omites `-C` o el directorio de destino no existe, `tar` fallará con un mensaje de error indicando que no puede cambiar al directorio.

```bash proyecto
tar -czf codigo.tar.gz src
mkdir -p vuelta
tar -xzf codigo.tar.gz -C vuelta
ls vuelta/src
```
> app.js
> utils.js

? ¿Cómo sacas `codigo.tar.gz` en la carpeta `/tmp`?
+ `tar -xzf codigo.tar.gz -C /tmp`
- `tar -xzf codigo.tar.gz /tmp` | Eso busca `/tmp` dentro del archivo.
- `tar -czf codigo.tar.gz /tmp` | `c` crea: reemplazaría tu archivo.
= Una letra cambia todo: `c` crea y `x` saca.

## Comprimir un solo archivo
Comprimir un solo archivo es como poner un documento en una carpeta de archivo: el original desaparece o se conserva según prefieras. `gzip` reemplaza el archivo por su versión `.gz`; con `-k` se mantiene el original. `zcat` lee el contenido comprimido sin descomprimirlo, y `gunzip` revierte la compresión.

El comando `gzip -k logs/app.log` crea `app.log.gz` y deja `app.log` intacto. `ls logs` muestra ambos archivos. Luego `zcat logs/app.log.gz | grep -c ERROR` cuenta cuántas líneas contienen la palabra ERROR, demostrando que el contenido se puede leer sin descomprimirlo.

Si no se usa `-k`, `gzip` elimina el archivo original, lo que puede ser un problema si necesitas conservarlo.

```bash proyecto
gzip -k logs/app.log
ls logs
zcat logs/app.log.gz | grep -c ERROR
```
> app.log
> app.log.gz
> 2

? Ejecutaste `gzip datos.csv`. ¿Dónde está `datos.csv`?
+ Ya no está: quedó `datos.csv.gz`
- Está al lado del comprimido | Para eso hace falta `-k`.
- Se perdió | `gunzip datos.csv.gz` lo recupera entero.
= Los registros viejos de un servidor se guardan así, y se leen con `zcat` o `zgrep`.

## Un respaldo con fecha
Añadir la fecha al nombre de la copia actúa como una etiqueta de tiempo, evitando sobrescribir versiones anteriores y facilitando la búsqueda. `date +%F` devuelve la fecha en formato `YYYY-MM-DD`. En el ejemplo se fija la fecha para reproducibilidad.

El script asigna `fecha` con `date -d 2026-12-31 +%F`, crea el directorio `respaldos` y luego empaqueta `datos` en `respaldos/datos-2026-12-31.tar.gz`. `ls respaldos` muestra el archivo creado, confirmando que la fecha se incorporó correctamente.

Si la fecha se generara dinámicamente con `date +%F`, cada ejecución produciría un nombre distinto, lo que es útil para respaldos automáticos pero dificulta la comparación manual.

```bash proyecto
fecha=$(date -d 2026-12-31 +%F)
mkdir -p respaldos
tar -czf "respaldos/datos-$fecha.tar.gz" datos
ls respaldos
```
> datos-2026-12-31.tar.gz

? ¿Por qué conviene `2026-12-31` y no `31-12-2026` en un nombre de archivo?
+ Porque así el orden alfabético es también el de las fechas
- Porque los guiones no se permiten | Las dos formas los llevan.
- Porque ocupa menos | Ocupan lo mismo.
= `ls` ordena por nombre: con el año primero, la última copia queda al final.
