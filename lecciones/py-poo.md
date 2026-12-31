## Definir una clase y su constructor `__init__`
Una clase agrupa datos y las operaciones que trabajan sobre esos datos. En Python el constructor se llama `__init__` y su primer parámetro siempre es `self`, que representa la instancia concreta que se está creando.

En el ejemplo `Cuenta` guarda `titular` y `saldo` inicial en cada instancia independiente.

Tip: aunque escribas `self` en la definición (`def __init__(self, titular, saldo=0):`), al crear la instancia no lo pasas: Python lo inyecta automáticamente cuando llamas a `Cuenta("Ana", 100)`.

```python
class Cuenta:
  def __init__(self, titular, saldo=0):
    self.titular = titular
    self.saldo = saldo

c = Cuenta("Ana", 100)
print(c.titular, c.saldo)
```
> Ana 100

? ¿Qué representa el parámetro `self` dentro de los métodos de una clase en Python?
+ La instancia concreta del objeto sobre la que se llamó el método
- El nombre de la clase como texto | Para acceder a los atributos de cada objeto se usa la instancia `self`.
- Una variable global compartida por todo el programa | Cada objeto creado con `Cuenta(...)` tiene su propio `self`.
= Sin `self.`, una variable asignada dentro de `__init__` se perdería al terminar el constructor.

## Métodos que protegen las reglas del objeto
Una clase es realmente útil cuando sus métodos cuidan las reglas de negocio (invariantes), por ejemplo impedir retiros mayores al saldo o depósitos negativos. Así ningún código externo deja el objeto en un estado inválido.

En el ejemplo `depositar` suma solo montos positivos y `retirar` devuelve `True` o `False` según si había saldo suficiente.

Tip: devolver un booleano o lanzar `ValueError` cuando una operación no es válida hace explícito el contrato del método.

```python
class Cuenta:
  def __init__(self, saldo=0):
    self.saldo = saldo

  def depositar(self, monto):
    if monto > 0:
      self.saldo += monto

  def retirar(self, monto):
    if 0 < monto <= self.saldo:
      self.saldo -= monto
      return True
    return False

c = Cuenta(50)
c.depositar(25)
print(c.retirar(40), c.retirar(100), c.saldo)
```
> True False 35

?? En el ejemplo, ¿cuál es el saldo final después de intentar retirar `100`?
+ `35`, porque `retirar(100)` devuelve `False` y no descuenta nada
- `-65`, porque igual resta el monto | La condición `monto <= self.saldo` protege el saldo de quedar negativo.
- `75`, porque el primer retiro también falló | El saldo era `75` tras depositar `25`, así que retirar `40` sí funcionó.
= Validar condiciones dentro de los métodos mantiene los datos consistentes en toda la aplicación.

## Agrupar datos con diccionarios y listas
Antes de crear clases complejas, muchas tareas de datos se resuelven agrupando elementos en un diccionario donde cada clave apunta a una lista. El método `setdefault(clave, [])` crea la lista vacía la primera vez que aparece una categoría y devuelve la existente después.

En el ejemplo agrupamos productos por categoría en una sola pasada lineal.

Tip: `grupos.setdefault(clave, []).append(valor)` evita escribir un `if clave not in grupos:` en cada iteración.

```python
productos = [("pan", "comida"), ("té", "bebida"), ("café", "bebida")]
grupos = {}
for nombre, cat in productos:
  grupos.setdefault(cat, []).append(nombre)
print(grupos["bebida"])
```
> ['té', 'café']

? ¿Qué devuelve `grupos.setdefault("bebida", [])` si la clave `"bebida"` ya existía?
+ Devuelve la lista que ya estaba guardada sin reemplazarla
- La borra y crea una lista vacía nueva | Solo inserta el valor por defecto si la clave no existe.
- Lanza `KeyError` | Precisamente `setdefault` existe para evitar `KeyError`.
= Es uno de los modismos más limpios de Python para agrupar colecciones.

## Algoritmos rápidos con tabla hash (`dict`)
Muchos problemas clásicos de entrevistas, como **Dos sumas** (encontrar dos índices cuyos valores sumen un objetivo), pasan de ser lentos con doble bucle a resolverse en una sola pasada guardando cada número visto y su índice en un diccionario.

En el ejemplo `enumerate(nums)` entrega índice y valor a la vez, y preguntamos si el `complemento = objetivo - n` ya fue visto antes.

Tip: `enumerate(lista)` es siempre más claro y seguro que usar `range(len(lista))`.

```python
def dos_sumas(nums, objetivo):
  vistos = {}
  for i, n in enumerate(nums):
    falta = objetivo - n
    if falta in vistos:
      return [vistos[falta], i]
    vistos[n] = i
  return []

print(dos_sumas([2, 7, 11, 15], 9))
```
> [0, 1]

? ¿Por qué buscar `falta in vistos` en un diccionario es mucho más rápido que buscar en una lista?
+ Porque el diccionario accede directamente por hash en tiempo constante
- Porque un diccionario ordena los números automáticamente | No ordena por valor; usa una tabla hash.
- Porque solo guarda los primeros diez elementos | Un diccionario puede guardar millones de claves con la misma rapidez.
= Recordar lo ya visto en un `dict` o `set` es la clave para optimizar decenas de algoritmos.
