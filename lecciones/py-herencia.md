## Partir de otra clase
Piensa en la herencia como una receta base que amplías. La clase madre define lo esencial y la hija hereda todo eso, pero puede añadir ingredientes propios sin borrar la receta original.

En el código, `Electrico` hereda de `Auto`. Al llamar a `super().__init__(marca)`, la madre prepara `marca` y `km`. Luego, la hija añade `bateria`. Al imprimir, ves `Tesla`, `0` y `70`.

Recuerda llamar siempre a `super().__init__()` si la madre tiene inicialización. Si lo olvidas, la hija no tendrá los atributos básicos y el programa fallará al intentar usarlos.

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
A veces, el comportamiento de la madre no sirve para la hija. En ese caso, sobrescribes el método con el mismo nombre. Python usará automáticamente la versión de la hija cuando se llame desde ella.

Aquí, `Auto.cargar` imprime `Lleno el tanque`, pero `Electrico.cargar` imprime `Enchufo el cable`. Al iterar sobre ambos objetos, cada uno ejecuta su propio método, mostrando la diferencia en la salida.

No confundas sobrescribir con reemplazar. La hija no elimina el método de la madre, solo lo oculta para sus instancias. Si necesitas la versión original, puedes llamarla con `super().cargar()`.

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
Cuando una clase se vuelve muy grande, es mejor separar partes en otras clases. Esto se llama composición: un objeto contiene a otro. El auto tiene una batería, pero no es una batería.

`Electrico` crea una instancia de `Bateria` en su `__init__`. Al llamar `mio.bateria.alcance()`, obtienes `420`. Al cambiar `kwh` a `100`, el nuevo alcance es `600`, mostrando que la batería es un objeto independiente.

Evita poner demasiada lógica en una sola clase. Si notas que un grupo de atributos y métodos siempre van juntos, considera separarlos en una clase propia para mantener el código limpio.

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
Las clases, como las funciones, pueden vivir en archivos separados. Esto organiza tu proyecto y permite reutilizar código entre diferentes partes de tu aplicación sin duplicar nada.

En `electricos.py`, importamos `Auto` desde `autos.py` para crear `Electrico`. En `main.py`, importamos ambas. Al imprimir, vemos `vw` para el auto y `tipo 2` para el atributo de clase del eléctrico.

Cuidado con los nombres de archivos. Si llamas a tu archivo `autos.py` y también tienes una variable llamada `autos`, Python puede confundirse. Usa nombres claros y evita colisiones con módulos estándar.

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
Si tu clase solo guarda datos, escribir `__init__` y `__repr__` a mano es tedioso. El decorador `@dataclass` genera esos métodos por ti, ahorrando tiempo y errores.

Con `@dataclass`, `Punto` genera su inicialización automáticamente. `Punto(3)` usa el valor por defecto `y=0`, mostrando `Punto(x=3, y=0)`. La comparación entre dos puntos idénticos devuelve `True`.

No uses `@dataclass` si la clase tiene lógica compleja o métodos que modifican el estado. Está pensado para estructuras de datos simples donde la identidad depende de los valores de los campos.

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
