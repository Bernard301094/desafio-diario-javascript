## Rectángulos para todo
Cada objeto del juego se describe con un `Rect`, que almacena coordenadas y dimensiones. Piensa en él como una hoja de papel que sabes dónde está y cuánto mide, sin tener que calcular nada a mano. Sus atributos como `center` o `right` permiten colocar la hoja fácilmente.

En el ejemplo se crea `pantalla` y `nave` como `Rect`. Primero se alinea la base central de la nave con la de la pantalla usando `nave.midbottom = pantalla.midbottom`. Luego se coloca el borde derecho de la nave en el borde derecho de la pantalla con `nave.right = pantalla.right` y se imprimen sus coordenadas.

Consejo: usa siempre los atributos de `Rect` para posicionar; intentar calcular `x` o `y` manualmente suele producir errores de alineación. Un error frecuente es confundir `rect.x` (coordenada izquierda) con `rect.right` (borde derecho).

```python
import pygame

pantalla = pygame.Rect(0, 0, 360, 400)
nave = pygame.Rect(0, 0, 40, 30)
nave.midbottom = pantalla.midbottom
print(nave)
nave.right = pantalla.right
print(nave.x)
print(nave.centerx)
```
> Rect(160, 370, 40, 30)
> 320
> 340

? ¿Cómo pones algo en el centro de la pantalla?
+ `r.center = pantalla.center`
- `r.x = pantalla.width / 2` | Pondría en el medio su borde izquierdo.
- `r = pantalla` | Sería el mismo rectángulo.
= Al cambiar uno de sus puntos, se mueve entero.

## Una clase para la nave
Una clase agrupa la lógica de la nave: su imagen, su `Rect` y el método para dibujarla. El método `blit` copia la superficie de la imagen sobre la pantalla en la posición indicada por el `Rect`. Así la nave sabe cómo mostrarse.

En el código la clase `Nave` crea una superficie de 40×30 píxeles, la rellena de color y obtiene su `Rect`. Ese `Rect` se coloca con `midbottom` alineado al `midbottom` de la pantalla. El método `dibujar` llama a `self.pantalla.blit(self.image, self.rect)`. Al final se imprime la esquina superior izquierda del rectángulo.

Tip: nunca olvides llamar a `pygame.display.flip()` después de dibujar, o la pantalla no se actualizará. Un error típico es crear la imagen pero no asignarle un `Rect`, lo que impide posicionarla correctamente.

```python
import pygame

class Nave:
    def __init__(self, pantalla):
        self.pantalla = pantalla
        self.image = pygame.Surface((40, 30))
        self.image.fill((90, 200, 250))
        self.rect = self.image.get_rect()
        self.rect.midbottom = pantalla.get_rect().midbottom

    def dibujar(self):
        self.pantalla.blit(self.image, self.rect)

pygame.init()
pantalla = pygame.display.set_mode((240, 160))
nave = Nave(pantalla)
nave.dibujar()
pygame.display.flip()
print(nave.rect.topleft)
```
> (100, 130)

? ¿Qué recibe `blit`?
+ Qué imagen y en qué lugar
- Solo la imagen | Falta decirle dónde.
- El color | La imagen ya tiene los suyos.
= El orden en que llamas a `blit` decide qué queda encima.

## Responder al teclado
Los eventos de teclado llegan como objetos `KEYDOWN` y `KEYUP`. Cada evento tiene un atributo `key` que indica la tecla pulsada, como `pygame.K_RIGHT` para la flecha derecha. Así puedes reaccionar a cada pulsación.

El ejemplo simula una pulsación de la tecla derecha creando un evento `pygame.event.Event(pygame.KEYDOWN, key=pygame.K_RIGHT)` y publicándolo con `pygame.event.post`. Luego, al iterar sobre `pygame.event.get()`, se detecta el `KEYDOWN` y se incrementa `x` en 5, resultando en 55.

Cuidado: no confundas `KEYDOWN` con `KEYUP`. Si solo manejas `KEYDOWN`, la nave se moverá una sola vez por pulsación; para movimiento continuo necesitas usar banderas, como se verá después.

```python
import pygame

pygame.init()
pygame.display.set_mode((200, 100))
tecla = pygame.event.Event(
    pygame.KEYDOWN, key=pygame.K_RIGHT)
pygame.event.post(tecla)

x = 50
for evento in pygame.event.get():
    if evento.type == pygame.KEYDOWN:
        if evento.key == pygame.K_RIGHT:
            x += 5
        elif evento.key == pygame.K_LEFT:
            x -= 5
print(x)
```
> 55

? Con este código, mantienes apretada la flecha. ¿Cuánto se mueve?
+ Un solo paso: llega un evento, no uno por cuadro
- Sin parar | Para eso hace falta recordar que sigue apretada.
- Nada | El primer evento sí la mueve.
= El siguiente paso lo resuelve con una bandera.

## Movimiento continuo
Para mover la nave de forma continua, se usa una bandera (por ejemplo `derecha`). Cuando la tecla se presiona, la bandera se activa; al soltarla, se desactiva. En cada cuadro del juego se verifica la bandera y se actualiza la posición.

En la clase `Nave` se define `self.derecha = False`. El método `update` avanza 4 píxeles solo si `self.derecha` es True y el borde derecho del rectángulo sigue dentro del límite (`self.rect.right < limite`). Tras tres actualizaciones la posición x es 192, y después de 100 más llega a 302, superando el límite.

Error común: olvidar comprobar el límite antes de mover, lo que hace que el objeto desaparezca fuera de la pantalla. Siempre verifica la condición de borde antes de modificar `rect.x` o `rect.y`.

```python
import pygame

class Nave:
    def __init__(self):
        self.rect = pygame.Rect(180, 90, 30, 20)
        self.derecha = False

    def update(self, limite):
        if self.derecha and self.rect.right < limite:
            self.rect.x += 4

nave = Nave()
nave.derecha = True
for cuadro in range(3):
    nave.update(300)
print(nave.rect.x)
for cuadro in range(100):
    nave.update(300)
print(nave.rect.right)
```
> 192
> 302

? ¿Por qué se pasa de 300?
+ En 298 todavía cumple la condición, y avanza 4 más
- El límite está mal escrito | Es el ancho de la pantalla.
- `right` no se actualiza | Cambia junto con `x`.
= Para un tope exacto: `self.rect.right = min(self.rect.right, limite)`.

## Velocidades con decimales
Los `Rect` sólo almacenan valores enteros, por lo que los incrementos fraccionarios se pierden. La solución es mantener la posición exacta en una variable flotante y copiarla al `Rect` cuando sea necesario.

En el ejemplo se crea `r` y una variable `x` con valor `0.0`. Cada cuadro se suma `0.5` a `r.x` (se trunca a 0) y a `x`. Después de cinco cuadros, `r.x` sigue siendo 0, pero `x` vale 2.5. Al asignar `r.x = x`, el rectángulo recibe el valor entero 2, coincidiendo con la posición real.

Recuerda siempre sincronizar el `Rect` con la variable de posición flotante después de actualizarla. Un error frecuente es confiar solo en `rect.x` para cálculos de velocidad, lo que genera movimientos entrecortados.

```python
import pygame

r = pygame.Rect(0, 0, 10, 10)
x = 0.0
for cuadro in range(5):
    r.x += 0.5
    x += 0.5
print(r.x)
r.x = x
print(x, r.x)
```
> 0
> 2.5 2

? Quieres que algo avance 1.5 por cuadro. ¿Qué haces?
+ Sumar a una variable y después `rect.x = variable`
- `rect.x += 1.5` | Cada vez se pierde el medio punto.
- Usar 2 | Cambia la velocidad del juego.
= Es la razón por la que la clase nave suele tener `self.x` y `self.rect`.
