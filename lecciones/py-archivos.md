## Leer un archivo
`with open(...)` abre un archivo y lo cierra solo al terminar el bloque. `read()` da todo el contenido como un texto.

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
Un archivo se puede recorrer con `for`. Cada línea trae su salto al final: quítalo con `rstrip()`. `readlines()` las da todas en una lista, que sirve después de cerrar.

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
El segundo dato de `open` es el modo: `"w"` escribe desde cero y **borra lo que había**; `"a"` agrega al final; `"r"`, el normal, solo lee. `write()` no pone saltos de línea.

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
Lo que lees es texto. Puedes unir líneas, buscar y reemplazar. Para números, conviértelo.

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
Un nombre suelto se busca en la carpeta donde se ejecuta el programa. Con una ruta vas a otra carpeta; usa `/` también en Windows. `pathlib.Path` ayuda a armarlas.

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
