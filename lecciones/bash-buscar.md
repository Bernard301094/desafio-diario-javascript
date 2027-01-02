## Buscar por nombre
`find` recorre recursivamente la carpeta actual y todas sus subcarpetas. El modificador `-name` busca coincidencias con comodines dentro de comillas, mientras que `-type f` limita la búsqueda a archivos y `-type d` a directorios.

El primer comando `find . -name '*.js' | sort` devuelve todos los archivos con extensión `.js` ordenados alfabéticamente. El segundo `find . -type d | sort` lista únicamente los directorios, también ordenados.

El uso de `sort` garantiza que la salida sea legible y ordenada, lo que ayuda a identificar rápidamente los archivos o carpetas relevantes.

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
`-size +1M` selecciona archivos mayores a 1 megabyte; con `k` se usan kilobytes y con `c` bytes. `-mtime -7` devuelve los archivos modificados en los últimos siete días, y `-empty` identifica archivos o directorios vacíos.

El ejemplo crea un archivo vacío `vacio.txt` y luego `find . -empty` lo muestra. El segundo comando `find . -type f -size +60c | sort` lista los archivos de más de 60 bytes, ordenados.

Al combinar `-size` con `-type f` se evita incluir directorios que también cumplan la condición de tamaño, lo que garantiza resultados precisos.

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
`-exec` ejecuta un comando por cada archivo encontrado; `{}` se sustituye por el nombre del archivo y `\;` indica el final del comando. `-delete` borra los encontrados y va siempre al final, después de las condiciones.

El primer bloque muestra cómo extraer solo el nombre base de cada archivo `.js` en `src` usando `basename`. El segundo bloque crea dos archivos temporales, los elimina con `find . -name '*.tmp' -delete` y muestra el contenido del directorio con `ls`.

Al ejecutar `-delete` sin precaución, se eliminarán permanentemente los archivos coincidentes, por lo que siempre se recomienda probar primero sin esa opción.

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
`xargs` toma la salida de un comando y la convierte en argumentos para otro. Si el comando de destino necesita nombres de archivos, `xargs` los formatea adecuadamente. Con `-I {}` puedes especificar la posición del argumento.

El primer ejemplo muestra cómo `ls src | xargs echo "archivos:"` imprime la lista de archivos con el prefijo. El segundo usa `-I {}` para imprimir cada nombre precedido por un guion. El tercer comando busca archivos `.js` que contengan la palabra `puerto` usando `grep -l`.

`xargs` es útil cuando el comando de destino no lee de la entrada estándar, evitando así errores de interpretación de la tubería.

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
