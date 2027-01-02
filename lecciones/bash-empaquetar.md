## Una carpeta en un archivo
`tar -czf copia.tar.gz carpeta` guarda una carpeta entera en un solo archivo comprimido. `c` es crear, `z` comprimir y `f`, el nombre que viene después. Con `t` en lugar de `c` ves qué tiene, sin sacarlo.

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
`tar -xzf` lo saca en la carpeta actual. Con `-C` eliges otra, que tiene que existir. Si pones un nombre al final, saca solo ese.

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
`gzip` comprime un archivo y deja solo el `.gz`; con `-k` conserva también el original. `zcat` lo lee sin descomprimirlo y `gunzip` lo devuelve como estaba.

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
Con la fecha en el nombre, cada copia es un archivo distinto y se ordenan solas. `date +%F` da año, mes y día. Aquí la fecha está fija para que el resultado sea siempre el mismo.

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
