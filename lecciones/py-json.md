## Guardar datos de verdad
`json.dump(datos, archivo)` guarda listas y diccionarios en un archivo, y `json.load(archivo)` los recupera. El formato lo leen casi todos los lenguajes.

```python
import json

numeros = [2, 3, 5, 7]
with open("numeros.json", "w") as f:
    json.dump(numeros, f)
with open("numeros.json") as f:
    leidos = json.load(f)
print(leidos)
print(leidos == numeros)
```
> [2, 3, 5, 7]
> True

? ¿Qué diferencia hay entre `dump` y `dumps`?
+ `dumps` da un texto; `dump` escribe en un archivo
- `dumps` guarda varios | La «s» es de *string*, texto.
- Ninguna | Reciben cosas distintas.
= Lo mismo pasa con `load` y `loads`.

## Recordar entre una vez y otra
Un programa puede buscar lo guardado y, si no está, preguntarlo. Aquí se combinan JSON y las excepciones.

```python
import json

def leer_usuario():
    try:
        with open("usuario.json") as f:
            return json.load(f)
    except FileNotFoundError:
        return None

print(leer_usuario())
with open("usuario.json", "w") as f:
    json.dump("ana", f)
print(leer_usuario())
```
> None
> ana

? ¿Por qué la primera vez da `None`?
+ El archivo todavía no existe
- El JSON está vacío | Un archivo vacío daría otro error.
- `json.load` falla siempre la primera vez | Solo falla si no hay archivo.
= Devolver `None` le deja decidir a quien llamó.

## Mejorar sin cambiar lo que hace
*Refactorizar* es ordenar el código sin cambiar su resultado. Lo normal es dividir una función larga en varias, cada una con un trabajo.

```python
import json

def guardar(nombre):
    with open("u.json", "w") as f:
        json.dump(nombre, f)
    return nombre

def leer():
    try:
        with open("u.json") as f:
            return json.load(f)
    except FileNotFoundError:
        return None

def saludar(nombre):
    guardado = leer()
    if guardado:
        return f"Hola otra vez, {guardado}"
    return f"Te recordaré, {guardar(nombre)}"

print(saludar("Ana"))
print(saludar("Ana"))
```
> Te recordaré, Ana
> Hola otra vez, Ana

? ¿Cuándo conviene refactorizar?
+ Cuando el código ya funciona y tienes cómo comprobarlo
- Mientras buscas un error | Cambiarías dos cosas a la vez.
- Nunca, si funciona | Lo que no se entiende es difícil de cambiar después.
= Los tests del próximo tema son ese «cómo comprobarlo».

## Lo que cambia en el viaje
JSON no conoce todo lo de Python: una tupla vuelve como lista y las claves numéricas vuelven como texto. Con `indent` queda legible, y con `ensure_ascii=False` conserva las tildes.

```python
import json

datos = {"punto": (1, 2), 5: "año"}
texto = json.dumps(datos, ensure_ascii=False)
print(texto)
print(json.loads(texto))
print(json.dumps({"a": 1}, indent=2))
```
> {"punto": [1, 2], "5": "año"}
> {'punto': [1, 2], '5': 'año'}
> {
>   "a": 1
> }

? Guardas `{1: "uno"}` y lo vuelves a leer. ¿Cómo pides el valor?
+ `datos["1"]`
- `datos[1]` | La clave volvió convertida en texto.
- `datos[0]` | Es un diccionario, no una lista.
= En JSON, las claves siempre son textos.
