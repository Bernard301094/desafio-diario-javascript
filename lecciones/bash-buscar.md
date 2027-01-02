## Buscar por nombre
`find` recorre una carpeta y todas las de dentro. `-name` busca por nombre, con comodines entre comillas; `-type f` da solo archivos y `-type d`, solo carpetas.

```bash proyecto
find . -name '*.js' | sort
find . -type d | sort
```
> ./src/app.js
> ./src/utils.js
> .
> ./datos
> ./logs
> ./src

? ¿Por qué el patrón va entre comillas: `-name '*.js'`?
+ Para que el asterisco le llegue a `find` y no lo resuelva Bash antes
- Porque `find` solo acepta textos entre comillas | Un nombre sin comodines puede ir sin ellas.
- Para buscar también los ocultos | Las comillas no cambian qué se busca.
= Sin comillas, Bash lo cambiaría por los `.js` de esta carpeta, si hay alguno.

## Por tamaño o por fecha
`-size +1M` son los de más de 1 MB; con `k`, kilobytes, y con `c`, bytes. `-mtime -7` son los que cambiaron en los últimos 7 días. `-empty` da los vacíos.

```bash proyecto
touch vacio.txt
find . -empty
find . -type f -size +60c | sort
```
> ./vacio.txt
> ./datos/ventas.csv
> ./logs/app.log
> ./notas.txt
> ./src/utils.js

? ¿Cómo encuentras en `Descargas` los archivos de más de 100 MB?
+ `find Descargas -type f -size +100M`
- `find Descargas -size 100M` | Sin el `+`, son los de 100 MB justos.
- `ls Descargas | grep 100M` | Eso busca «100M» en el nombre.
= `+` es «más de» y `-`, «menos de».

## Hacer algo con cada uno
`-exec` ejecuta una orden con cada archivo: `{}` es su nombre y `\;` dice dónde termina. `-delete` los borra: ejecútalo primero sin él y mira la lista.

```bash proyecto
find src -name '*.js' -exec basename {} \; |
  sort
touch a.tmp b.tmp
find . -name '*.tmp' -delete
ls
```
> app.js
> utils.js
> README.md
> datos
> logs
> notas.txt
> src

?? ¿Qué conviene hacer antes de agregar `-delete`?
+ Ejecutar lo mismo sin él, para ver qué va a borrar
- Poner `-delete` al principio | Borraría antes de mirar el nombre: todo.
- Usar `sudo` | No hace falta, y el error sería peor.
= `find` evalúa en orden: `-delete` va siempre al final.

## De líneas a datos
Hay comandos que no leen lo que llega por una tubería: quieren nombres. `xargs` convierte cada palabra en un dato. Con `-I {}` eliges en qué lugar va.

```bash proyecto
ls src | xargs echo "archivos:"
ls src | xargs -I {} echo "- {}"
find src -name '*.js' | xargs grep -l puerto
```
> archivos: app.js utils.js
> - app.js
> - utils.js
> src/app.js

? ¿Por qué `find . -name '*.tmp' | rm` no borra nada?
+ Porque `rm` no lee lo que le llega: necesita los nombres como datos
- Porque falta `-r` | Son archivos, no carpetas.
- Porque `find` no da rutas completas | Las rutas que da sirven tal cual.
= Falta `xargs` en el medio: `find . -name '*.tmp' | xargs rm`.
