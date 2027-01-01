## Partir de otra clase
Una clase hija recibe todo lo que tiene la madre. `super().__init__()` hace que la madre prepare su parte; después la hija agrega lo suyo.

```python
class Auto:
    def __init__(self, marca):
        self.marca = marca
        self.km = 0

    def describir(self):
        return self.marca.title()

class Electrico(Auto):
    def __init__(self, marca, bateria=70):
        super().__init__(marca)
        self.bateria = bateria

mio = Electrico("tesla")
print(mio.describir())
print(mio.km, mio.bateria)
```
> Tesla
> 0 70

? Olvidas `super().__init__(marca)`. ¿Qué pasa al pedir `mio.km`?
+ `AttributeError`: nadie creó ese dato
- Da 0 | Ese 0 lo pone el `__init__` de la madre, que no se llamó.
- Da `None` | Python no inventa atributos.
= Llámalo primero, antes de agregar lo de la hija.

## Cambiar lo que no encaja
Si un método de la madre no sirve para la hija, escríbelo otra vez con el mismo nombre. Python usa el de la hija.

```python
class Auto:
    def cargar(self):
        print("Lleno el tanque")

class Electrico(Auto):
    def cargar(self):
        print("Enchufo el cable")

for auto in [Auto(), Electrico()]:
    auto.cargar()
```
> Lleno el tanque
> Enchufo el cable

? ¿Cómo usas también el de la madre desde la hija?
+ `super().cargar()`
- `self.cargar()` | Se llamaría a sí mismo sin parar.
- `Auto.cargar` | Falta llamarlo, y pasarle el objeto.
= Sirve cuando quieres agregar algo y no reemplazarlo todo.

## Un objeto dentro de otro
Si una clase crece demasiado, separa una parte en otra y guárdala como atributo. El auto *es* un vehículo, pero *tiene* una batería.

```python
class Bateria:
    def __init__(self, kwh=70):
        self.kwh = kwh

    def alcance(self):
        return self.kwh * 6

class Electrico:
    def __init__(self, marca):
        self.marca = marca
        self.bateria = Bateria()

mio = Electrico("tesla")
print(mio.bateria.alcance())
mio.bateria.kwh = 100
print(mio.bateria.alcance())
```
> 420
> 600

? Vas a modelar un `Pedido` y sus `Productos`. ¿Qué usas?
+ El pedido tiene una lista de productos
- `class Pedido(Producto)` | Un pedido no es un producto.
- Una sola clase con todo | Mezcla dos cosas distintas.
= Pregúntate si dices «es un» o «tiene un».

## Clases en varios archivos
Las clases también van en módulos y se importan igual que las funciones. Un módulo puede importar a otro.

```python
# archivo: autos.py
class Auto:
    def __init__(self, marca):
        self.marca = marca

# archivo: electricos.py
from autos import Auto

class Electrico(Auto):
    enchufe = "tipo 2"

# archivo: main.py
from autos import Auto
from electricos import Electrico

print(Auto("vw").marca)
print(Electrico("leaf").enchufe)
```
> vw
> tipo 2

? ¿Cómo se escriben los nombres de las clases?
+ `AutoElectrico`
- `auto_electrico` | Así van las funciones y las variables.
- `AUTO_ELECTRICO` | Así van las constantes.
= Con una mayúscula por palabra y sin guiones.

## Cuando solo guardas datos
Si una clase solo junta datos, `@dataclass` escribe por ti el `__init__`, la forma de mostrarse y la comparación.

```python
from dataclasses import dataclass

@dataclass
class Punto:
    x: int
    y: int = 0

print(Punto(3))
print(Punto(1, 2) == Punto(1, 2))
```
> Punto(x=3, y=0)
> True

? ¿Qué daría esa comparación con una clase normal?
+ `False`: son dos objetos distintos
- `True` | Una clase normal compara si son el mismo objeto.
- Un error | Siempre se puede comparar.
= `@dataclass` compara los datos, uno por uno.
