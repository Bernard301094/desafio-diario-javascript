## Leer un CSV
Un CSV es una tabla en un texto: una fila por línea, con los datos separados por comas. `csv.reader` da cada fila como una lista, y `next()` saca la primera, que son los nombres.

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
`csv.DictReader` usa la primera fila como claves. Así no dependes de la posición de cada columna. `csv.DictWriter` hace lo contrario.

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
`datetime.strptime(texto, formato)` convierte un texto en una fecha: `%Y` es el año, `%m` el mes y `%d` el día. Con `strftime` haces lo contrario.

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
Los datos reales tienen huecos. Comprueba cada fila con `try` y, si falta algo, avisa y sigue.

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
Si las `x` son fechas, matplotlib las ordena y las separa bien. `autofmt_xdate()` las inclina para que no se pisen.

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
