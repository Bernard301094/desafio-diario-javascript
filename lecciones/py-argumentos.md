## Cuantos quieras
Un asterisco junta todos los argumentos que sobren en una tupla. Por costumbre se llama `*args`, pero un nombre concreto se entiende mejor.

```python
def pizza(*extras):
    print(extras)
    for extra in extras:
        print(f"- {extra}")

pizza("queso")
pizza("ajo", "atún")
```
> ('queso',)
> - queso
> ('ajo', 'atún')
> - ajo
> - atún

? ¿Qué imprime?
```python
def contar(*cosas):
    return len(cosas)

print(contar())
```
+ `0`
- `1` | No pasaste nada.
- Lanza un error | Con asterisco, cero argumentos también vale.
= Recibe una tupla vacía.

## Fijos y libres juntos
Primero van los parámetros normales y al final el del asterisco, que se queda con el resto.

```python
def pizza(tamano, *extras):
    print(f"Pizza de {tamano} cm:")
    for extra in extras:
        print(f"- {extra}")

pizza(30, "ajo", "queso")
```
> Pizza de 30 cm:
> - ajo
> - queso

? En `f(1, 2, 3)` con `def f(a, *b)`, ¿qué vale `b`?
+ `(2, 3)`
- `[2, 3]` | Llegan en una tupla, no en una lista.
- `(1, 2, 3)` | El 1 ya lo tomó `a`.
= Lo que no tiene lugar propio va a parar al del asterisco.

## Con nombre y sin límite
Dos asteriscos juntan los argumentos con nombre en un diccionario. Sirve cuando no sabes de antemano qué datos te van a dar.

```python
def perfil(nombre, **datos):
    datos["nombre"] = nombre
    return datos

print(perfil("Marie", campo="física", pais="Polonia"))
```
> {'campo': 'física', 'pais': 'Polonia', 'nombre': 'Marie'}

? ¿Qué recibe `**datos` si llamas a `perfil("Ana")`?
+ Un diccionario vacío
- `None` | Siempre recibe un diccionario.
- Un error | Cero datos con nombre también vale.
= Por eso puedes usarlo sin preguntar antes.

## Repartir una lista o un diccionario
Al llamar, el asterisco hace lo contrario: reparte una lista en argumentos sueltos, y `**` reparte un diccionario.

```python
def punto(x, y, color="azul"):
    return f"({x}, {y}) {color}"

lugar = [3, 4]
estilo = {"color": "rojo"}
print(punto(*lugar))
print(punto(*lugar, **estilo))
```
> (3, 4) azul
> (3, 4) rojo

? ¿Qué imprime?
```python
print(*[1, 2, 3])
```
+ `1 2 3`
- `[1, 2, 3]` | El asterisco la repartió en tres argumentos.
- `123` | `print` separa con un espacio.
= Es lo mismo que `print(1, 2, 3)`.
