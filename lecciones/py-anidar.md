## Una lista de diccionarios
Cuando hay muchas cosas iguales, cada una es un diccionario y todas van en una lista. Es la forma que tienen casi todos los datos que llegan de internet.

```python
aliens = []
for n in range(30):
    aliens.append({"color": "verde", "puntos": 5})
for alien in aliens[:2]:
    alien["color"] = "rojo"
    alien["puntos"] = 10
for alien in aliens[:3]:
    print(alien)
print(len(aliens))
```
> {'color': 'rojo', 'puntos': 10}
> {'color': 'rojo', 'puntos': 10}
> {'color': 'verde', 'puntos': 5}
> 30

? ¿Cómo lees el color del primero?
+ `aliens[0]["color"]`
- `aliens["color"][0]` | La lista se pide por posición, no por clave.
- `aliens[0].color` | Un diccionario usa corchetes.
= Se lee de izquierda a derecha: primero cuál, después qué dato.

## Una lista dentro de un diccionario
Si a una clave le corresponden varios valores, su valor es una lista. Para recorrerlo todo hace falta un bucle dentro de otro.

```python
gustos = {
    "ana": ["python", "sql"],
    "leo": ["java"],
}
for nombre, lista in gustos.items():
    print(f"{nombre.title()} ({len(lista)}):")
    for idioma in lista:
        print(f"  {idioma}")
```
> Ana (2):
>   python
>   sql
> Leo (1):
>   java

? ¿Qué imprime?
```python
pizza = {"masa": "fina", "extras": ["ajo", "queso"]}
print(pizza["extras"][1])
```
+ `queso`
- `ajo` | Ese está en la posición 0.
- `fina` | Ese es el valor de otra clave.
= `pizza["extras"]` es una lista, y a ella le pides la posición 1.

## Un diccionario dentro de otro
Un usuario y todos sus datos: la clave es el nombre y el valor, otro diccionario. Conviene que todos tengan las mismas claves.

```python
usuarios = {
    "aeinstein": {"nombre": "albert", "ciudad": "princeton"},
    "mcurie": {"nombre": "marie", "ciudad": "parís"},
}
for usuario, datos in usuarios.items():
    print(usuario)
    print(f"  {datos['nombre'].title()}")
    print(f"  {datos['ciudad'].title()}")
```
> aeinstein
>   Albert
>   Princeton
> mcurie
>   Marie
>   París

? Te encuentras con cinco niveles anidados. ¿Qué sugiere eso?
+ Que hay una forma más simple de guardar esos datos
- Que Python no lo permite | Lo permite, pero cuesta leerlo.
- Que hay que usar tuplas | El problema es la profundidad.
= Muchas veces, la respuesta es una clase.

## Agrupar
Agrupar es crear un diccionario de listas a partir de una lista. `setdefault` da la lista de esa clave y, si no existe, la crea vacía.

```python
ventas = [("sur", 5), ("norte", 2), ("sur", 7)]
por_zona = {}
for zona, monto in ventas:
    por_zona.setdefault(zona, []).append(monto)
print(por_zona)
print({z: sum(m) for z, m in por_zona.items()})
```
> {'sur': [5, 7], 'norte': [2]}
> {'sur': 12, 'norte': 2}

? ¿Qué pasaría con `por_zona[zona].append(monto)` en la primera venta?
+ `KeyError`: todavía no hay una lista para esa zona
- Crea la lista sola | Un diccionario normal no inventa valores.
- Agrega el monto como clave | `append` trabaja sobre una lista.
= `collections.defaultdict(list)` sí la crea sola.
