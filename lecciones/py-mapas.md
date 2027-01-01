## Datos en JSON
Los datos públicos suelen entregarse como una lista de diccionarios JSON, una estructura similar a una tabla donde cada fila es un diccionario con claves y valores. Primero inspeccionas esas claves para decidir qué información es relevante para tu análisis.

El código importa `json`, define la cadena `texto` con tres objetos JSON y la carga con `json.loads`. Luego recorre cada `dato` y, si el campo `"anio"` vale `"2010"`, imprime el nombre del país y el valor convertido a entero mediante `int(float(...))`. La salida muestra "Brasil 195713635" y "Chile 17062536".

Consejo: al comparar valores numéricos que vienen como texto, conviértelos siempre a número antes de comparar; de lo contrario una cadena "10" y el número 10 no coinciden y podrías perder filas importantes.

```python
import json

texto = """[
 {"pais": "Brasil", "anio": "2010", "valor": "195713635"},
 {"pais": "Brasil", "anio": "2000", "valor": "175786441"},
 {"pais": "Chile", "anio": "2010", "valor": "17062536.0"}
]"""
for dato in json.loads(texto):
    if dato["anio"] == "2010":
        print(dato["pais"], int(float(dato["valor"])))
```
> Brasil 195713635
> Chile 17062536

? ¿Por qué `int(float(...))` y no solo `int(...)`?
+ `int("17062536.0")` da un error por el punto
- Para redondear hacia arriba | `int` corta los decimales.
- Porque `float` es más exacto | Es para poder leer el texto.
= Los datos reales mezclan formatos.

## El código de cada país
Los mapas de pygal identifican cada país mediante su código ISO de dos letras, como `br` para Brasil o `cl` para Chile. Necesitamos una función que busque ese código a partir del nombre completo del país.

Se importa `COUNTRIES` de `pygal.maps.world`. La función `codigo` recorre `COUNTRIES.items()`, comparando cada `valor` (nombre del país) con el argumento `nombre`. Si coincide, devuelve la clave; si no, devuelve `None`. La salida muestra "cl" y "None".

Tip: recuerda que `COUNTRIES` es un diccionario con claves en minúsculas; si pasas un nombre con mayúsculas, la búsqueda fallará. Normaliza el texto antes de comparar.

```python
from pygal.maps.world import COUNTRIES

def codigo(nombre):
    for clave, valor in COUNTRIES.items():
        if valor == nombre:
            return clave
    return None

print(codigo("Chile"))
print(codigo("Narnia"))
```
> cl
> None

? ¿Para qué devolver `None` si no lo encuentra?
+ Para que quien llama sepa que faltó y decida
- Para borrarlo | No borra nada.
- Porque una función tiene que devolver algo | Sin `return` también daría `None`; escribirlo lo deja claro.
= Muchos países aparecen con otro nombre en los datos: conviene imprimir los que faltan.

## Un mapa del mundo
`World()` recibe un diccionario de código y valor, y pinta más oscuro lo que vale más. Con `mapa.title` puedes añadir un título descriptivo.

El código crea un objeto `World`, asigna el título y añade una serie llamada "Sudamérica" con valores de población en millones. Luego guarda el SVG con `render_to_file`. La salida muestra "listo" y un mensaje de gráfico.

Evita usar nombres de países en mayúsculas dentro del diccionario; pygal espera códigos en minúsculas. Si usas mayúsculas, el mapa no mostrará esos países.

```python
from pygal.maps.world import World

mapa = World()
mapa.title = "Población en millones, 2010"
mapa.add("Sudamérica", {
    "br": 196, "ar": 40, "co": 46, "pe": 29,
    "ve": 29, "cl": 17, "ec": 15, "bo": 10,
})
mapa.render_to_file("mapa.svg")
print("listo")
```
> listo
> [gráfico: mapa.svg]

? Un país vale mil veces más que los otros. ¿Qué se ve?
+ Ese muy oscuro y los demás casi iguales
- Todos iguales | El grande sí se distingue.
- Un error | El mapa se dibuja, pero no dice mucho.
= La solución es agruparlos, como en el próximo paso.

## Agrupar para que se entienda
Separa los países en grupos según su valor. Cada grupo es una serie, con su propio color.

El código define un diccionario `poblacion` y tres diccionarios vacíos. Luego clasifica cada país en `chicos`, `medianos` o `grandes` según su población. Imprime las longitudes de cada grupo y crea un mapa con `RotateStyle`. Cada grupo se añade como una serie.

Cuidado con la lógica de los rangos: el segundo `elif` usa `< 1000`, por lo que los valores exactamente 1000 van al grupo `grandes`. Ajusta los límites si quieres incluir 1000 en `medianos`.

```python
from pygal.maps.world import World
from pygal.style import RotateStyle

poblacion = {"cn": 1338, "in": 1206, "br": 196,
             "mx": 114, "uy": 3, "py": 6}
chicos, medianos, grandes = {}, {}, {}
for pais, millones in poblacion.items():
    if millones < 10:
        chicos[pais] = millones
    elif millones < 1000:
        medianos[pais] = millones
    else:
        grandes[pais] = millones
print(len(chicos), len(medianos), len(grandes))

mapa = World(style=RotateStyle("#336699"))
mapa.add("0-10 M", chicos)
mapa.add("10-1000 M", medianos)
mapa.add(">1000 M", grandes)
mapa.render_to_file("grupos.svg")
```
> 2 2 2
> [gráfico: grupos.svg]

? ¿Cómo eliges los límites de los grupos?
+ Mirando cuántos países quedan en cada uno
- Siempre de 100 en 100 | Podrían quedar casi todos en uno.
- Al azar | Cambiarían lo que el mapa parece decir.
= Por eso se imprime `len()` de cada grupo antes de dibujar.
