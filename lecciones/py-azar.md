## Un paseo al azar
Un paseo aleatorio representa un recorrido donde cada movimiento se elige sin ningún criterio, como una partícula que se desplaza en un fluido. La clase `Paseo` guarda cada coordenada para poder inspeccionar el trayecto completo.

En el método `caminar` se elige un desplazamiento `dx` y `dy` multiplicando un signo (+/-) por un valor de 0 a 2; si ambos son cero se descarta el paso y se vuelve a intentar. Cada nuevo punto se añade a las listas `self.x` y `self.y` hasta alcanzar el número total de `puntos`. Al final, imprimir `len(p.x), len(p.y)` muestra que se generaron exactamente 50 coordenadas en cada eje.

Un error frecuente es olvidar la condición que evita `dx == 0 and dy == 0`, lo que produciría pasos nulos y podría quedar atrapado en un bucle infinito.

```python
from random import choice

class Paseo:
    def __init__(self, puntos=50):
        self.puntos = puntos
        self.x, self.y = [0], [0]

    def caminar(self):
        while len(self.x) < self.puntos:
            dx = choice([1, -1]) * choice([0, 1, 2])
            dy = choice([1, -1]) * choice([0, 1, 2])
            if dx == 0 and dy == 0:
                continue
            self.x.append(self.x[-1] + dx)
            self.y.append(self.y[-1] + dy)

p = Paseo()
p.caminar()
print(len(p.x), len(p.y))
```
> 50 50

? ¿Para qué sirve el `continue`?
+ Para no contar un paso que no va a ningún lado
- Para terminar el paseo | Eso sería `break`.
- Para evitar un error | No lo habría: el punto se repetiría.
= Vuelve al principio del `while` y elige otra vez.

## Dibujar el camino
`scatter` dibuja cada punto como un pequeño círculo y permite colorearlos según su posición en la secuencia. En el código se crea una lista inicial `x, y = [0], [0]` y, durante 2000 iteraciones, se añaden desplazamientos aleatorios de -2, -1, 1 o 2. Luego `plt.scatter(x, y, c=range(len(x)), cmap=plt.cm.Blues, s=5)` asigna un color distinto a cada punto, creando un degradado que indica el orden.

Se añaden dos puntos especiales: el origen con color verde y el último punto con color rojo, usando `plt.scatter(0, 0, c="green", s=80)` y `plt.scatter(x[-1], y[-1], c="red", s=80)`. Finalmente, `plt.axis("off")` oculta los ejes y `plt.show()` muestra el gráfico.

Un consejo práctico es usar `cmap` para diferenciar visualmente la trayectoria; sin él, todos los puntos tendrían el mismo color y sería difícil seguir el camino.

```python
from random import choice
import matplotlib.pyplot as plt

x, y = [0], [0]
for _ in range(2000):
    x.append(x[-1] + choice([-2, -1, 1, 2]))
    y.append(y[-1] + choice([-2, -1, 1, 2]))
plt.scatter(x, y, c=range(len(x)), cmap=plt.cm.Blues, s=5)
plt.scatter(0, 0, c="green", s=80)
plt.scatter(x[-1], y[-1], c="red", s=80)
plt.axis("off")
plt.show()
```
> [gráfico]

? ¿Por qué los puntos grandes se dibujan al final?
+ Lo último queda encima
- Porque son más lentos | No cambia la velocidad.
- Porque `scatter` solo admite un color | Cada llamada tiene el suyo.
= Igual que en pygame: lo que dibujas después tapa lo anterior.

## Un dado en una clase
Para estudiar un dado, se lanza muchas veces y se cuentan las ocurrencias. La clase `Dado` tiene un método `lanzar` que devuelve un número aleatorio entre 1 y `caras`. En el ejemplo se lanzan 1000 veces y se cuentan las veces que aparece cada cara con `tiros.count(n)`. La salida muestra 6 y 1000, indicando que se registraron 6 contadores y 1000 lanzamientos totales.

El rango de valores posibles se verifica con `min(tiros)` y `max(tiros)`, que deben ser 1 y 6 respectivamente. Si el rango fuera incorrecto, significaría que la función `randint` no está generando números dentro del intervalo esperado.

Un error común es usar `range(1, 7)` en lugar de `range(1, 7)` para contar, lo que omitiría la cara 6; siempre incluye el extremo superior al usar `randint`.

```python
from random import randint

class Dado:
    def __init__(self, caras=6):
        self.caras = caras

    def lanzar(self):
        return randint(1, self.caras)

dado = Dado()
tiros = [dado.lanzar() for _ in range(1000)]
veces = [tiros.count(n) for n in range(1, 7)]
print(len(veces), sum(veces))
print(min(tiros), max(tiros))
```
> 6 1000
> 1 6

? ¿Cuántas veces sale más o menos cada cara en 1000 tiros?
+ Unas 167
- Exactamente 167 | El azar siempre se aparta un poco.
- 100 | Son 1000 entre 6, no entre 10.
= Cuantos más tiros, más cerca de ese número.

## El mismo azar dos veces
Para reproducir resultados aleatorios, se fija una semilla con `random.seed(n)`. En el ejemplo, se fija la semilla 7 antes de generar dos listas de 5 números aleatorios. Al volver a fijar la misma semilla, los números generados son idénticos, por lo que `a == b` devuelve `True`.

Esta técnica es esencial para depurar programas que dependen del azar, ya que garantiza que cada ejecución produzca la misma secuencia de números.

Un error frecuente es olvidar volver a fijar la semilla antes de la segunda generación; sin ello, la segunda lista sería diferente y la comparación fallaría.

```python
import random

random.seed(7)
a = [random.randint(1, 6) for _ in range(5)]
random.seed(7)
b = [random.randint(1, 6) for _ in range(5)]
print(a == b)
```
> True

? ¿Dónde conviene fijar la semilla?
+ En un test
- En un sorteo real | Cualquiera podría saber el resultado.
- En todos los programas | El azar dejaría de serlo.
= Así un test que falla se puede repetir igual.
