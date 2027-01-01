## Guardar datos de verdad
`json.dump` escribe datos en un archivo y `json.load` los lee de nuevo. Así puedes conservar tus listas y diccionarios entre ejecuciones. En el ejemplo se crea `numeros.json`, se escribe la lista y luego se lee para comprobar que es idéntica.

El código abre el archivo en modo escritura, llama a `json.dump(numeros, f)` y luego lo vuelve a abrir en modo lectura con `json.load(f)`. La salida muestra la lista y `True` porque la comparación es exacta.

Recuerda siempre usar la construcción `with` para que el archivo se cierre automáticamente; de lo contrario podrías perder datos o bloquear el archivo.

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
El programa intenta leer `usuario.json`. Si no existe, devuelve `None`. Luego escribe “ana” y vuelve a leer. Así se evita un error de archivo no encontrado y se muestra cómo manejar la ausencia de datos.

El bloque `try/except` captura `FileNotFoundError` y devuelve `None`. Cuando el archivo sí existe, `json.load` devuelve su contenido. La salida muestra primero `None` y luego `ana`.

Usa siempre `with open(...)` para abrir archivos; abrir sin contexto puede dejar el archivo abierto y producir errores en ejecuciones posteriores.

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
Refactorizar consiste en dividir una función larga en partes pequeñas con una única responsabilidad. En el ejemplo, `guardar` escribe el nombre, `leer` lo recupera y `saludar` decide qué mensaje mostrar según si ya hay datos guardados.

Al llamar `saludar("Ana")` la primera vez, `leer` devuelve `None`, se ejecuta `guardar` y se muestra "Te recordaré, Ana". La segunda llamada encuentra el nombre guardado y muestra "Hola otra vez, Ana".

Mantén cada función corta y con un nombre descriptivo; así evitas confusiones y facilitas pruebas unitarias.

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
JSON no representa todos los tipos de Python: una tupla se convierte en lista y las claves numéricas en texto. El parámetro `ensure_ascii=False` permite conservar caracteres como tildes, y `indent` produce una salida legible.

En el código, `json.dumps(datos, ensure_ascii=False)` transforma el diccionario con una tupla y una clave numérica; al cargarlo vuelve una lista y la clave como cadena. Luego `json.dumps({"a":1}, indent=2)` muestra el JSON con sangrado.

No esperes que JSON mantenga tipos exactos; si necesitas tuplas, conviértelas después de cargar o usa otro formato.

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
