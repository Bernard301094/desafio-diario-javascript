## Una lista de diccionarios
Cuando tienes muchos objetos similares, cada uno se guarda como un diccionario y todos se agrupan en una lista. Así, cada elemento mantiene sus propios atributos y la lista facilita recorrerlos.

El código crea una lista vacía `aliens` y, con un bucle `for`, añade 30 diccionarios con los mismos atributos. Luego, modifica los dos primeros y los imprime, mostrando su contenido y la longitud total.

Cuidado con modificar la lista mientras la recorres; usar `aliens[:2]` evita cambiar el tamaño durante la iteración y evita errores inesperados.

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
Si una clave necesita varios valores, se almacena una lista como valor. Para recorrer todos los valores se necesita un bucle interno.

El ejemplo define `gustos` con nombres como claves y listas de lenguajes como valores. El bucle externo recorre cada par clave‑valor, imprime el nombre y la cantidad, y el interno muestra cada idioma.

Evita confundir `items()` con `values()`; `items()` devuelve la clave y la lista, lo que permite acceder a ambos en la misma iteración.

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
Un diccionario puede contener otro diccionario para representar un objeto complejo, como un usuario con múltiples atributos.

El código muestra `usuarios` con nombres de usuario como claves y otro diccionario con `nombre` y `ciudad`. El bucle recorre cada usuario y muestra los datos formateados.

Asegúrate de que todas las claves internas sean consistentes; de lo contrario, acceder a una clave inexistente lanzará un error.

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
Agrupar consiste en crear un diccionario donde cada clave apunta a una lista de valores relacionados. `setdefault` facilita esta operación.

El ejemplo toma una lista de tuplas `ventas` y, usando `setdefault`, agrega cada monto a la lista correspondiente a la zona. Luego, se imprime el diccionario y la suma de cada zona.

Un error común es usar `append` sin `setdefault`, lo que causaría un `KeyError` cuando la clave no exista.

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
