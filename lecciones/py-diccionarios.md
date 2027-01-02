## Claves y valores
Un diccionario funciona como una tabla de correspondencias: la clave es la etiqueta y el valor es la información asociada. Imagina una caja con etiquetas donde buscas lo que necesitas sin abrir todo. Así se accede directamente por la clave, sin recorrer la lista.

En el ejemplo se crea `alien` con dos pares: `"color": "verde"` y `"puntos": 5`. `print(alien["color"])` muestra el valor de la clave `color`. Luego se añade una nueva clave `x` con `alien["x"] = 0` y se cambia el color a `rojo` con `alien["color"] = "rojo"`. Finalmente `print(alien)` muestra el diccionario actualizado.

Consejo: nunca olvides usar comillas alrededor de las claves de tipo texto y evita sobrescribir accidentalmente una clave importante; si no estás seguro, revisa el contenido con `print` antes de modificar.

```python
alien = {"color": "verde", "puntos": 5}
print(alien["color"])
alien["x"] = 0
alien["color"] = "rojo"
print(alien)
```
> verde
> {'color': 'rojo', 'puntos': 5, 'x': 0}

? ¿Cuándo conviene un diccionario y no una lista?
+ Cuando cada dato tiene un nombre
- Cuando hay muchos datos | Una lista también puede tener miles.
- Cuando los datos son números | El tipo no importa.
= `persona["edad"]` se entiende; `persona[2]`, no.

## Empezar vacío y borrar
Piensa en un cuaderno en blanco donde vas anotando datos a medida que los vas obteniendo. Empezar con `{}` crea un diccionario vacío que puedes ir llenando paso a paso. Para eliminar una entrada usas `del`, que la quita definitivamente, y `len()` te dice cuántas parejas hay.

Se declara `libro = {}` y luego se añaden `"titulo"` y `"paginas"`. `print(len(libro))` muestra 2, pues hay dos pares. Con `del libro["paginas"]` se elimina la clave `paginas` y `print(libro)` muestra solo `{'titulo': 'Rayuela'}`.

Error frecuente: intentar borrar una clave que no existe lanza `KeyError`. Comprueba primero con `if clave in dic:` o usa `dict.pop(clave, None)` para evitar la excepción.

```python
libro = {}
libro["titulo"] = "Rayuela"
libro["paginas"] = 600
print(len(libro))
del libro["paginas"]
print(libro)
```
> 2
> {'titulo': 'Rayuela'}

? ¿Qué pasa si asignas una clave que ya existe?
+ Se cambia su valor
- Se agrega una segunda igual | Las claves no se repiten.
- Da un error | Es la forma normal de modificar.
= Por eso un diccionario sirve para contar: una entrada por palabra.

## Claves que quizá no están
Cuando consultas una clave que no está, Python lanza `KeyError`, lo que interrumpe el programa. `get()` es una forma segura: devuelve `None` o un valor por defecto que indiques, evitando el error.

El diccionario `stock` contiene solo `"té"`. `stock.get("café")` devuelve `None` y `stock.get("café", 0)` devuelve `0`. Al intentar `stock["café"]` dentro de `try/except` se captura el `KeyError` y se imprime `no está 'café'`.

Truco: usa siempre `dict.get(clave, valor_por_defecto)` cuando no estés seguro de la existencia de la clave; así evitas bloques `try/except` innecesarios.

```python
stock = {"té": 4}
print(stock.get("café"))
print(stock.get("café", 0))
try:
    print(stock["café"])
except KeyError as error:
    print("no está", error)
```
> None
> 0
> no está 'café'

? ¿Qué imprime?
```python
cuenta = {}
for letra in "ana":
    cuenta[letra] = cuenta.get(letra, 0) + 1
print(cuenta["a"])
```
+ `2`
- `1` | La «a» aparece dos veces.
- `0` | El 0 es solo el punto de partida.
= Es la forma clásica de contar sin que falle la primera vez.

## Muchas cosas del mismo tipo
Un diccionario permite almacenar datos de varias personas bajo la misma estructura, facilitando búsquedas rápidas. Cuando el contenido es extenso, es más legible escribir cada par en una línea y terminar con coma, incluso en la última.

Se define `idiomas` con tres pares, cada uno en su propia línea y con coma al final. Luego `print(f"Ana prefiere {idiomas['ana'].title()}")` accede al valor de la clave `ana` y lo muestra con la primera letra en mayúscula, resultando `Ana prefiere Python`.

Cuidado: no olvides la coma después del último elemento si vas a seguir añadiendo pares; de lo contrario, al agregar más líneas podrías generar un error de sintaxis.

```python
idiomas = {
    "ana": "python",
    "leo": "java",
    "eva": "python",
}
print(f"Ana prefiere {idiomas['ana'].title()}")
```
> Ana prefiere Python

? ¿Para qué sirve la coma después del último par?
+ Para agregar otro sin tocar esa línea
- Es obligatoria | Python acepta las dos formas.
- Crea una entrada vacía | No agrega nada.
= En Git, además, el cambio muestra una sola línea.
