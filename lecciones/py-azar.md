## Un paseo al azar
Un paseo aleatorio es un camino en el que cada paso se decide al azar. Sirve de modelo para cosas como una gota en el agua. La clase guarda por dónde pasó.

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
Con `scatter` y el número de cada punto como color, se ve por dónde empezó y por dónde terminó.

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
Para estudiar un dado, lo lanzas muchas veces y cuentas. Con pocos tiros todo parece raro; con mil se ve el patrón.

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
Para probar un programa que usa azar, fija la semilla: `random.seed(n)`. Con la misma semilla salen siempre los mismos números.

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
