## Cuantos quieras
En Python, un asterisco delante de un parámetro indica que todos los argumentos posicionales que queden se agruparán en una tupla. Así, `*args` recoge cualquier número de valores que se pasen después de los parámetros obligatorios, permitiendo que la función sea más flexible.

En el ejemplo, la función `pizza` recibe cualquier cantidad de extras. Al llamarla con `pizza("queso")` se imprime la tupla `('queso',)` y luego cada extra. Con `pizza("ajo", "atún")` la tupla contiene dos elementos y se imprimen ambos.

Evita confundir `*args` con una lista; no se modifica la lista original, sino que se crea una tupla que contiene los valores pasados.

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
Los parámetros normales siempre van antes que el que lleva asterisco. El `*extras` solo captura los argumentos posicionales que no correspondan a los parámetros anteriores, manteniendo el orden de llegada.

En `pizza(tamano, *extras)` se pasa primero el tamaño y luego cualquier número de extras. Al llamar con `pizza(30, "ajo", "queso")` la función muestra el tamaño y cada extra en una línea separada.

Un error común es pasar un argumento posicional después de un `*args`; Python lo considerará parte de `*args` y no de un parámetro fijo, lo que puede generar resultados inesperados.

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
Dos asteriscos antes de un parámetro indican que todos los argumentos nombrados que queden se agruparán en un diccionario. Esto es útil cuando no sabes de antemano qué datos recibirás.

La función `perfil` recibe un nombre obligatorio y cualquier número de datos adicionales. Dentro, se añade el nombre al diccionario y se devuelve. Al llamarla con `perfil("Marie", campo="física", pais="Polonia")` se obtiene un diccionario con esos pares clave‑valor y el nombre.

Recuerda que los argumentos con nombre deben seguir al último parámetro posicional; si los colocas antes, Python los tratará como posicionales y generará un error.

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
Al llamar a una función, el asterisco y los dos asteriscos hacen lo contrario: descomponen una lista o un diccionario en argumentos posicionales o nombrados, respectivamente.

En el ejemplo, `punto(*lugar)` expande la lista `[3, 4]` en dos argumentos, `x=3` y `y=4`. Con `punto(*lugar, **estilo)` además se pasa el diccionario `{'color': 'rojo'}` como argumento nombrado, cambiando el color por defecto.

Un error frecuente es usar `*` con un diccionario o `**` con una lista; Python lanzará un TypeError porque los tipos no coinciden con lo que espera la función.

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
