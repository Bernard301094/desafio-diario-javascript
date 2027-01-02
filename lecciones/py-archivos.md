## Leer un archivo
El contexto `with open(...)` funciona como una llave que abre el archivo y lo cierra automáticamente al salir del bloque, evitando olvidos que provocan errores. `read()` extrae todo el texto de una sola vez, devolviéndolo como una cadena.

En el ejemplo se crea `pi.txt` con `open("pi.txt", "w")` y se escribe `3.14159` y `26535` separados por saltos de línea. Luego, con `open("pi.txt")` se lee todo el contenido en `contenido` y se muestra sin el salto final usando `rstrip()`. Finalmente se imprime la longitud del texto, que es 14 caracteres.

Tip: nunca olvides el `with`; así el archivo se cierra aunque ocurra una excepción. Un error típico es usar `read()` y luego intentar leer de nuevo sin volver a abrir, lo que devuelve una cadena vacía.

```python
with open("pi.txt", "w") as archivo:
    archivo.write("3.14159\n26535\n")

with open("pi.txt") as archivo:
    contenido = archivo.read()
print(contenido.rstrip())
print(len(contenido))
```
> 3.14159
> 26535
> 14

? ¿Qué hace `with`?
+ Cierra el archivo aunque haya un error
- Lo abre más rápido | No cambia la velocidad.
- Crea el archivo si no existe | Eso depende del modo.
= Sin `with` tendrías que acordarte de `archivo.close()`.

## Línea por línea
Recorrer un archivo con `for` es como leer una hoja de papel línea por línea; cada iteración entrega la línea completa incluyendo el salto `\n`. `rstrip()` elimina ese salto para que la salida quede limpia.

Primero se escribe `notas.txt` con tres líneas. Después, `with open("notas.txt") as f:` y el bucle `for linea in f:` imprimen cada línea sin el salto usando `linea.rstrip()`. Luego, `readlines()` devuelve todas las líneas en una lista, que se muestra tal cual: `['uno\n', 'dos\n', 'tres\n']`.

Tip: no mezcles `for` y `readlines()` en el mismo bloque; después de recorrer el archivo ya estás en el final, así que `readlines()` daría una lista vacía. Por eso el ejemplo lo abre otra vez.

```python
with open("notas.txt", "w") as f:
    f.write("uno\ndos\ntres\n")

with open("notas.txt") as f:
    for linea in f:
        print(linea.rstrip())

with open("notas.txt") as f:
    lineas = f.readlines()
print(lineas)
```
> uno
> dos
> tres
> ['uno\n', 'dos\n', 'tres\n']

? Imprimes cada línea sin `rstrip()`. ¿Qué se ve?
+ Una línea en blanco entre cada una
- Lo mismo | `print` agrega su propio salto al que ya trae.
- Un error | Solo se ve más separado.
= También sirve `print(linea, end="")`.

## Escribir y agregar
El segundo argumento de `open` indica el modo de acceso: `"w"` crea o sobrescribe el archivo, borrando su contenido previo; `"a"` abre para añadir al final sin borrar; `"r"` solo lectura. `write()` escribe exactamente lo que le pasas, sin añadir saltos de línea automáticamente.

Se abre `log.txt` en modo escritura y se escribe `inicio\n`. Después, se abre en modo añadir y se escribe `fin\n`. Finalmente, se lee todo el archivo y se separa con `split()`, obteniendo la lista `['inicio', 'fin']`.

Tip: si olvidas el salto `\n` al usar `write()`, el siguiente texto quedará pegado a la línea anterior. Añade siempre `\n` cuando quieras una nueva línea.

```python
with open("log.txt", "w") as f:
    f.write("inicio\n")
with open("log.txt", "a") as f:
    f.write("fin\n")
with open("log.txt") as f:
    print(f.read().split())
```
> ['inicio', 'fin']

? Abres con `"w"` un archivo que ya tenía datos. ¿Qué pasa?
+ Se vacía en ese momento
- Agrega al final | Eso hace `"a"`.
- Pide permiso | Python no pregunta.
= Se borra aunque después no escribas nada.

## Trabajar con el contenido
Lo que obtienes al leer es texto puro; puedes concatenar líneas, buscar subcadenas o reemplazar caracteres. Cuando necesites trabajar con números, conviértelos primero con `int()` o `float()`.

Se escribe `pi.txt` con tres líneas que incluyen puntos y espacios. Luego, se recorre el archivo y se van juntando las líneas sin espacios usando `linea.strip()`, formando `digitos = "3.141592653589"`. Se verifica que la subcadena `"9265"` está presente y se reemplaza `.` por `,`, mostrando `3,141592653589`.

Tip: usar `strip()` elimina tanto espacios como saltos al inicio y al final; si solo quieres quitar el salto, usa `rstrip()`. Un error frecuente es olvidar convertir a número antes de operar aritméticamente.

```python
with open("pi.txt", "w") as f:
    f.write("3.1415\n  9265\n  3589\n")

digitos = ""
with open("pi.txt") as f:
    for linea in f:
        digitos += linea.strip()
print(digitos)
print("9265" in digitos)
print(digitos.replace(".", ","))
```
> 3.141592653589
> True
> 3,141592653589

? Lees `"5"` de un archivo y quieres sumarle 1. ¿Qué haces?
+ `int(texto) + 1`
- `texto + 1` | Mezcla un texto con un número.
- `texto + "1"` | Da `"51"`.
= Todo lo que sale de un archivo de texto es texto.

## Dónde está el archivo
Cuando solo das un nombre, Python busca el archivo en el directorio donde se ejecuta el script. Con una ruta relativa o absoluta puedes apuntar a otras carpetas; la barra `/` funciona en todos los sistemas operativos. `pathlib.Path` simplifica la construcción y manipulación de rutas.

Se crea la carpeta `datos` con `Path("datos").mkdir()`. Luego, `ruta = carpeta / "a.txt"` combina la carpeta y el nombre del archivo. Con `ruta.write_text("hola")` se escribe el contenido, y se imprimen `ruta.exists()` (True), `ruta.read_text()` (hola) y los atributos `ruta.name` y `ruta.suffix` (a.txt, .txt).

Tip: siempre verifica que la carpeta exista antes de escribir; de lo contrario `write_text` lanzará una excepción. Usa `mkdir(parents=True, exist_ok=True)` para crear toda la estructura sin errores.

```python
from pathlib import Path

carpeta = Path("datos")
carpeta.mkdir()
ruta = carpeta / "a.txt"
ruta.write_text("hola")
print(ruta.exists())
print(ruta.read_text())
print(ruta.name, ruta.suffix)
```
> True
> hola
> a.txt .txt

? `open("a.txt")` falla, pero el archivo existe. ¿Qué es lo más probable?
+ Está en otra carpeta
- Le falta el modo | Sin modo, lo abre para leer.
- Está vacío | Un archivo vacío se abre sin problemas.
= `Path.cwd()` dice en qué carpeta estás.
