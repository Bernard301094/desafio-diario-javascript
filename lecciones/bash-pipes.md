## Filtrar texto con `grep`
`grep` busca un patrón línea por línea dentro de uno o varios archivos y muestra únicamente las coincidencias. Es la herramienta número uno para revisar logs en servidores.

En el ejemplo extraemos solo las líneas que contienen `ERROR` de `logs/app.log`.

Tip: usa `grep -i` para ignorar mayúsculas/minúsculas y `grep -v` para invertir la búsqueda y mostrar las líneas que **no** coinciden.

```bash proyecto
grep ERROR logs/app.log
```
> ERROR fallo al conectar
> ERROR tiempo agotado

? ¿Qué hace `grep -v INFO logs/app.log`?
+ Muestra todas las líneas que NO contienen `INFO`
- Borra la palabra `INFO` dentro del archivo | `grep` nunca modifica el archivo original.
- Muestra solo las líneas que empiezan por `INFO` | `-v` invierte la coincidencia para excluir el patrón.
= Combinar `grep` y `grep -v` te deja aislar exactamente el ruido que quieres quitar de un log.

## Conectar comandos con tuberías (`|`)
La tubería `|` envía la salida estándar de un comando directamente como entrada del siguiente, sin crear archivos temporales. Con `wc -l` puedes contar cuántas líneas salieron del filtro anterior.

En el ejemplo contamos cuántas entradas de tipo `INFO` hay en `logs/app.log` encadenando `grep` y `wc -l`.

Tip: piensa cada tubería como una línea de montaje: primero filtras, luego transformas y al final cuentas o guardas.

```bash proyecto
grep INFO logs/app.log | wc -l
```
> 3

?? En `grep ERROR logs/app.log | wc -l`, ¿qué recibe `wc -l`?
+ Solo las líneas que filtró `grep ERROR`
- Todo el archivo `logs/app.log` completo | El operador `|` pasa únicamente la salida del comando a su izquierda.
- El nombre del archivo `"logs/app.log"` | `wc -l` recibe el contenido filtrado por su entrada estándar.
= Gracias a `|`, unas pocas herramientas pequeñas resuelven tareas que llevarían decenas de líneas de código.

## Ordenar y quitar duplicados (`sort | uniq`)
`sort` ordena líneas alfabéticamente (o numéricamente con `-n`) y `uniq` elimina líneas repetidas **consecutivas**. Por eso casi siempre se usan juntos: primero `sort` agrupa las iguales y luego `uniq` deja una sola copia.

En el ejemplo limpiamos tareas duplicadas de `notas.txt` y vemos el resultado ordenado.

Tip: también puedes usar `sort -u archivo` como atajo directo de `sort archivo | uniq`, o `uniq -c` para contar cuántas veces se repetía cada línea.

```bash proyecto
sort notas.txt | uniq
```
> actualizar estilos
> revisar pruebas
> subir cambios

? ¿Por qué suele fallar `uniq notas.txt` sin pasar antes por `sort`?
+ Porque `uniq` solo elimina duplicados que están en líneas contiguas
- Porque `uniq` no lee archivos directamente | `uniq` sí acepta un nombre de archivo como argumento.
- Porque `uniq` borra también la primera aparición | Siempre conserva una copia de cada grupo repetido.
= Recuerda siempre la pareja clásica de Unix: `sort | uniq`.

## Extraer columnas de un CSV con `cut`
Cuando trabajas con datos separados por comas o dos puntos, `cut -d , -f 1` corta cada línea usando `,` como delimitador (`-d`) y extrae el campo 1 (`-f`). Al encadenarlo con `grep` y `sort`, procesas CSV enteros desde la terminal.

En el ejemplo filtramos las filas de `bebidas` en `datos/ventas.csv`, tomamos solo el nombre del producto y lo ordenamos.

Tip: si quieres guardar el resultado final en un archivo en lugar de verlo en pantalla, añade `> bebidas.txt` al final de toda la tubería.

```bash proyecto
grep bebidas datos/ventas.csv | cut -d , -f 1 | sort
```
> cafe
> jugo
> te

? En `cut -d , -f 2 datos/ventas.csv`, ¿qué indica `-f 2`?
+ Extraer la segunda columna separada por comas
- Extraer las primeras 2 líneas del archivo | Para primeras líneas se usa `head -n 2`.
- Separar cada 2 caracteres | `-f` significa *field* (campo/columna).
= Dominar `grep`, `cut`, `sort`, `uniq` y `wc` te permite analizar logs y CSV en segundos desde cualquier terminal.
