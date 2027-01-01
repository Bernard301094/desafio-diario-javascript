## Leer un CSV
Un CSV funciona como una hoja de cálculo simple: cada línea representa una fila y las comas separan las columnas. `csv.reader` lee esas líneas y devuelve listas, mientras que `next()` avanza una fila, normalmente la de encabezados. Así sabes qué nombre corresponde a cada columna.

El ejemplo crea `clima.csv` con tres columnas y dos filas de datos. Al abrirlo, `lector = csv.reader(f)` produce un iterador; `nombres = next(lector)` captura la primera fila `['fecha','max','min']`. Luego, con una comprensión, extrae la segunda columna (`fila[1]`) convirtiéndola a entero, obteniendo `[28, 31]`.

Consejo: nunca asumes que la primera fila está siempre presente; si el archivo puede estar vacío, envuelve `next(lector)` en un `try` para evitar `StopIteration`.

```python
import csv

with open("clima.csv", "w") as f:
    f.write("fecha,max,min\n2026-07-01,28,17\n2026-07-02,31,19\n")

with open("clima.csv") as f:
    lector = csv.reader(f)
    nombres = next(lector)
    for i, nombre in enumerate(nombres):
        print(i, nombre)
    maximas = [int(fila[1]) for fila in lector]
print(maximas)
```
> 0 fecha
> 1 max
> 2 min
> [28, 31]

? ¿Por qué `int(fila[1])`?
+ Un CSV solo guarda textos
- Porque la columna tiene decimales | Para eso sería `float`.
- Porque `fila` es un diccionario | Es una lista.
= Sin convertirlos, el gráfico los ordenaría como palabras.

## Una fila como diccionario
`csv.DictReader` transforma cada fila en un diccionario usando la primera línea como claves, lo que elimina la dependencia de índices. De forma inversa, `csv.DictWriter` escribe diccionarios en un CSV, creando automáticamente la fila de encabezados.

En el código se abre `v.csv` para escritura y se crea `w = csv.DictWriter(f, ['producto', 'monto'])`. Se escribe la cabecera y dos filas, una con una coma dentro del valor. Al leerlo, `csv.DictReader(f)` devuelve diccionarios y se imprimen los valores de las claves.

Tip: al escribir valores que contengan comas, asegúrate de usar `newline=''` para que el módulo maneje correctamente los saltos de línea.

```python
import csv

with open("v.csv", "w", newline="") as f:
    w = csv.DictWriter(f, ["producto", "monto"])
    w.writeheader()
    w.writerow({"producto": "té", "monto": 30})
    w.writerow({"producto": "pan, dulce", "monto": 12})

with open("v.csv", newline="") as f:
    for fila in csv.DictReader(f):
        print(fila["producto"], fila["monto"])
```
> té 30
> pan, dulce 12

? ¿Por qué no usar `linea.split(",")`?
+ Un dato puede tener una coma entre comillas
- `split` no acepta comas | Las acepta.
- Es más lento | El problema es que corta mal.
= «pan, dulce» se partiría en dos columnas.

## Fechas
`datetime.strptime` convierte una cadena en un objeto `datetime` según un formato. `%Y` es el año, `%m` el mes y `%d` el día; con `strftime` haces lo contrario.

El ejemplo crea `dia` a partir de "2026-07-01" y muestra su año y mes. Luego imprime la fecha en formato `dd/mm/YYYY` y la fecha 31 días después. Finalmente, calcula la diferencia en días entre el 25/12/2026 y `dia`, obteniendo 177.

Precaución: los formatos deben coincidir exactamente; un error en la máscara provocará `ValueError`.

```python
from datetime import datetime, timedelta

dia = datetime.strptime("2026-07-01", "%Y-%m-%d")
print(dia.year, dia.month)
print(dia.strftime("%d/%m/%Y"))
print((dia + timedelta(days=31)).date())
fin = datetime.strptime("25/12/2026", "%d/%m/%Y")
print((fin - dia).days)
```
> 2026 7
> 01/07/2026
> 2026-08-01
> 177

? ¿Qué formato lee `"07/01/26"` como el 7 de enero?
+ `"%d/%m/%y"`
- `"%m/%d/%y"` | Sería el 1 de julio.
- `"%d/%m/%Y"` | `%Y` espera cuatro cifras.
= La misma fecha cambia según el país: averigua qué formato usan tus datos.

## Datos que faltan
Los datos reales a menudo tienen huecos. Se recorre cada fila con `try` y, si falta algo, se avisa y se continúa sin interrumpir el programa.

El ejemplo escribe `c.csv` con una fila incompleta. Al leerlo, se ignora la cabecera y se intenta convertir `maxima` a entero. Cuando falla, se imprime un mensaje y se sigue con la siguiente fila, resultando en listas `[1,3]` y `[28,30]`.

Evita usar `except Exception` sin especificar; captura solo `ValueError` para no ocultar errores inesperados.

```python
import csv

with open("c.csv", "w") as f:
    f.write("dia,max\n1,28\n2,\n3,30\n")

dias, maximas = [], []
with open("c.csv") as f:
    lector = csv.reader(f)
    next(lector)
    for dia, maxima in lector:
        try:
            valor = int(maxima)
        except ValueError:
            print("faltan datos del día", dia)
        else:
            dias.append(int(dia))
            maximas.append(valor)
print(dias, maximas)
```
> faltan datos del día 2
> [1, 3] [28, 30]

? ¿Por qué los dos `append` van en el `else`?
+ Para que las dos listas tengan siempre el mismo largo
- Porque en `try` no se permite | Se permite, pero podrías agregar solo uno.
- Para que sea más rápido | No cambia.
= Si `dias` tuviera uno de más, el gráfico fallaría.

## Un gráfico con fechas
Cuando las coordenadas `x` son fechas, matplotlib las ordena automáticamente y las separa bien. `autofmt_xdate()` inclina las etiquetas para que no se superpongan.

El código convierte tres textos a objetos `datetime`, dibuja líneas rojas y azules para máximos y mínimos, rellena el área entre ellas y etiqueta el eje Y. Finalmente, `figura.autofmt_xdate()` gira las fechas para legibilidad.

Tip: si las fechas están muy juntas, aumenta el tamaño de la figura o cambia el formato de la etiqueta con `date_format`.

```python
from datetime import datetime
import matplotlib.pyplot as plt

textos = ["2026-07-01", "2026-07-05", "2026-07-12"]
fechas = [datetime.strptime(t, "%Y-%m-%d") for t in textos]
maximas, minimas = [28, 31, 26], [17, 20, 16]

figura, ejes = plt.subplots(figsize=(6, 4))
ejes.plot(fechas, maximas, c="red")
ejes.plot(fechas, minimas, c="blue")
ejes.fill_between(fechas, maximas, minimas, alpha=0.1)
ejes.set_ylabel("Temperatura (°C)")
figura.autofmt_xdate()
plt.show()
```
> [gráfico]

? ¿Qué pasa si dejas las fechas como textos?
+ Quedan a la misma distancia, aunque pasen más días entre ellas
- No se dibujan | Se dibujan, pero engañan.
- Se ordenan al revés | Van en el orden de la lista.
= Entre el 5 y el 12 hay más espacio que entre el 1 y el 5.
