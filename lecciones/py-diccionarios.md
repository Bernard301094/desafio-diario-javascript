## Claves y valores
Un diccionario une una clave con un valor, entre llaves. Se pide por la clave. Con la misma forma se agrega o se cambia.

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
Puedes empezar con `{}` y llenarlo después. `del` borra una clave con su valor para siempre. `len()` cuenta los pares.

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
Pedir con corchetes una clave que no existe da `KeyError`. `get()` devuelve `None` o el valor que le digas.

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
Un diccionario también sirve para guardar el mismo dato de muchas personas. Si es largo, va un par por línea, con coma también en el último.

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
