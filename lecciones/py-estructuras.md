## Diccionarios y `.get()` seguro
Un diccionario (`dict`) guarda pares `clave: valor` con búsquedas instantáneas. Si intentas leer `cuenta["sol"]` y la clave aún no existe, Python lanza `KeyError`. Usar `cuenta.get(clave, 0)` devuelve `0` como valor por defecto y evita el error.

En el ejemplo contamos cuántas veces aparece cada palabra de una frase en solo tres líneas.

Tip: `.split()` sin argumentos divide por cualquier cantidad de espacios consecutivos e ignora espacios al inicio y al final automáticamente.

```python
frase = "sol luna sol estrella sol"
cuenta = {}
for palabra in frase.split():
  cuenta[palabra] = cuenta.get(palabra, 0) + 1
print(cuenta["sol"], cuenta.get("cometa", 0))
```
> 3 0

? ¿Qué pasa si ejecutas `d = {"a": 1}; d["b"]` en Python?
+ Lanza `KeyError`
- Devuelve `None` | Solo `d.get("b")` devuelve `None` cuando falta la clave.
- Crea la clave `"b"` con valor `0` | Leer un diccionario con corchetes nunca crea claves automáticamente.
= Usa `.get(clave, defecto)` siempre que la clave pueda no existir todavía.

## Conjuntos (`set`) para evitar duplicados
Un `set` almacena elementos únicos y permite preguntar `x in vistos` en tiempo constante. Como un `set` no garantiza el orden original, el patrón profesional para deduplicar preservando el orden es combinar un `set` auxiliar (`vistos`) con una lista de salida (`resultado`).

En el ejemplo eliminamos repetidos de una lista manteniendo la primera aparición de cada elemento.

Tip: para crear un conjunto vacío escribe `set()`, nunca `{}`, porque `{}` crea un diccionario vacío.

```python
datos = ["js", "py", "js", "sql", "py"]
vistos = set()
unicos = []
for x in datos:
  if x not in vistos:
    vistos.add(x)
    unicos.append(x)
print(unicos)
```
> ['js', 'py', 'sql']

? ¿Qué tipo de objeto crea `{}` en Python?
+ Un diccionario vacío (`dict`)
- Un conjunto vacío (`set`) | Un conjunto vacío siempre se crea con `set()`.
- Una lista vacía (`list`) | Las listas vacías usan corchetes `[]`.
= Es uno de los despistes más frecuentes al empezar con conjuntos en Python.

## Ordenar con `sorted()` y `key=lambda`
`sorted(lista)` devuelve una lista nueva ordenada sin modificar la original. Cuando ordenas diccionarios o tuplas, el parámetro `key` recibe una función pequeña (`lambda`) que indica qué campo usar para comparar; `reverse=True` invierte el orden.

En el ejemplo ordenamos alumnos por nota de mayor a menor y desempate alfabético usando una tupla `(-a["nota"], a["nombre"])`.

Tip: devolver una tupla en `key=lambda` permite aplicar varios criterios de orden a la vez; negar un número (`-nota`) lo ordena de mayor a menor mientras el nombre queda ascendente.

```python
alumnos = [
  {"nombre": "Luis", "nota": 8},
  {"nombre": "Ana", "nota": 10},
  {"nombre": "Bea", "nota": 10}
]
ordenados = sorted(alumnos, key=lambda a: (-a["nota"], a["nombre"]))
print([a["nombre"] for a in ordenados])
```
> ['Ana', 'Bea', 'Luis']

?? En el ejemplo anterior, ¿por qué quedó `"Ana"` antes que `"Bea"`?
+ Porque empataron en `-10` y la tupla desempató alfabéticamente por `"nombre"`
- Porque `"Ana"` aparecía antes en la lista original | Aunque aquí también estaba antes, la clave incluye `a["nombre"]` para garantizar el desempate siempre.
- Porque `sorted()` ordena por longitud del nombre | `sorted` compara exactamente lo que devuelve la función `key`.
= Usar tuplas en `key=lambda` te resuelve ordenamientos compuestos sin escribir comparadores complejos.

## Atrapar errores con `try` y `except`
Algunas operaciones pueden fallar con datos reales, como dividir entre cero (`ZeroDivisionError`) o convertir texto inválido a número (`ValueError`). Envolver la operación en `try / except` te permite responder con un valor seguro en lugar de detener el programa.

En el ejemplo devolvemos `None` si el divisor es cero, y redondeamos el resultado cuando la división es válida.

Tip: atrapa siempre el tipo de excepción concreto (`except ZeroDivisionError:`) en vez de un `except:` vacío para no ocultar errores inesperados.

```python
def dividir(a, b):
  try:
    return round(a / b, 2)
  except ZeroDivisionError:
    return None

print(dividir(10, 4), dividir(10, 0))
```
> 2.5 None

? ¿Qué ventaja tiene escribir `except ZeroDivisionError:` en lugar de `except:` sin tipo?
+ Solo atrapa la división por cero y deja visibles otros errores reales de tu código
- Hace que el programa corra diez veces más rápido | La ventaja principal es la seguridad al depurar, no la velocidad.
- Permite que la división por cero devuelva infinito | Python sigue lanzando `ZeroDivisionError` y entra al bloque `except`.
= Capturar excepciones específicas hace tus programas mucho más fáciles de depurar.
