## Cuando dos cosas se tocan
Dos rectángulos chocan si se superponen: `a.colliderect(b)`. `collidepoint` pregunta si un punto está dentro, como el lugar donde tocaste.

```python
import pygame

nave = pygame.Rect(50, 50, 40, 30)
bicho = pygame.Rect(80, 70, 30, 30)
print(nave.colliderect(bicho))
print(nave.colliderect(pygame.Rect(200, 0, 9, 9)))
print(nave.collidepoint(60, 60))
```
> True
> False
> True

? Dos rectángulos se tocan justo en el borde. ¿Chocan?
+ No: tienen que superponerse
- Sí | Compartir solo el borde no cuenta.
- Depende del tamaño | Solo importa si hay superposición.
= `Rect(0,0,10,10)` y `Rect(10,0,10,10)` están pegados, pero no chocan.

## Balas contra bichos
`groupcollide` compara dos grupos enteros. Los dos `True` dicen si se borran los del primero y los del segundo. Devuelve qué chocó con qué.

```python
import pygame

def cosa(x, y):
    s = pygame.sprite.Sprite()
    s.rect = pygame.Rect(x, y, 20, 20)
    return s

balas = pygame.sprite.Group(cosa(10, 10), cosa(200, 0))
bichos = pygame.sprite.Group(cosa(15, 15), cosa(90, 90))
choques = pygame.sprite.groupcollide(
    balas, bichos, True, True)
print(len(choques), len(balas), len(bichos))
```
> 1 1 1

? Quieres una bala que atraviese todo. ¿Qué cambias?
+ El primer `True` por `False`
- El segundo `True` por `False` | Los bichos no se borrarían.
- Nada | Ahora la bala desaparece al tocar.
= El orden de los `True` sigue al de los grupos.

## Otra oleada
Cuando el grupo queda vacío, se crea otra flota. Un grupo vacío vale como falso, igual que una lista.

```python
import pygame

def nueva_flota():
    return pygame.sprite.Group(
        *[pygame.sprite.Sprite() for _ in range(4)])

bichos, oleada = nueva_flota(), 1
for turno in range(6):
    if bichos:
        bichos.sprites()[0].kill()
    else:
        oleada += 1
        bichos = nueva_flota()
print(oleada, len(bichos))
```
> 2 3

? ¿Cómo vacías un grupo de una vez?
+ `grupo.empty()`
- `grupo = []` | Dejaría de ser un grupo.
- `grupo.clear()` | En pygame, `clear` borra el dibujo, no los sprites.
= Sirve al perder una vida: se limpian las balas.

## Vidas y fin del juego
Si un bicho toca la nave o llega abajo, se pierde una vida y todo vuelve a su lugar. `spritecollideany` da el que chocó, o `None`. Una pausa corta, con `sleep()`, deja ver qué pasó. Sin vidas, el juego deja de moverse, pero sigue escuchando.

```python
from time import sleep

class Partida:
    def __init__(self, vidas=3):
        self.vidas = vidas
        self.activa = True

    def perder_vida(self):
        self.vidas -= 1
        if self.vidas <= 0:
            self.activa = False
        sleep(0.1)

p = Partida()
for golpe in range(3):
    p.perder_vida()
    print(p.vidas, p.activa)
```
> 2 True
> 1 True
> 0 False

? Con el juego terminado, ¿qué parte del bucle sigue funcionando?
+ Leer los eventos y dibujar
- Ninguna | No se podría ni cerrar la ventana.
- Mover los bichos | Eso es lo que se detiene.
= Solo lo que mueve cosas va dentro de `if partida.activa:`.
