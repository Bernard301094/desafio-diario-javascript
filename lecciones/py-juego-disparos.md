## Grupos de objetos
Un `Sprite` es un objeto del juego con `image` y `rect`. Un `Group` los junta: con una línea los actualizas o los dibujas a todos.

```python
import pygame

class Bala(pygame.sprite.Sprite):
    def __init__(self, x, y):
        super().__init__()
        self.image = pygame.Surface((3, 10))
        self.rect = self.image.get_rect(center=(x, y))

    def update(self):
        self.rect.y -= 5

balas = pygame.sprite.Group()
balas.add(Bala(50, 100), Bala(80, 60))
balas.update()
print(sorted(b.rect.centery for b in balas))
```
> [55, 95]

? ¿Qué hace `balas.update()`?
+ Llama al `update()` de cada bala
- Dibuja las balas | Para eso está `balas.draw(pantalla)`.
- Agrega balas | Para eso está `add`.
= Por eso cada clase escribe su propio `update`.

## Quitar lo que ya no se ve
Las balas que salen de la pantalla siguen existiendo y gastan memoria. `kill()` saca un sprite de todos sus grupos. Recorre una copia si vas a quitar elementos.

```python
import pygame

class Bala(pygame.sprite.Sprite):
    def __init__(self, y):
        super().__init__()
        self.rect = pygame.Rect(0, y, 3, 10)

balas = pygame.sprite.Group(Bala(-20), Bala(40))
for bala in balas.copy():
    if bala.rect.bottom <= 0:
        balas.remove(bala)
print(len(balas))
```
> 1

? No quitas las balas perdidas. ¿Qué pasa?
+ El juego se va poniendo lento
- Las balas vuelven a aparecer abajo | Siguen subiendo para siempre.
- Nada | Cada una se sigue moviendo y comparando.
= Después de mil disparos, se nota.

## Un límite de disparos
Con un tope de balas a la vez, hay que apuntar. Antes de crear una, cuenta las que hay.

```python
import pygame

MAXIMO = 3

def disparar(balas):
    if len(balas) < MAXIMO:
        balas.add(pygame.sprite.Sprite())
        return True
    return False

balas = pygame.sprite.Group()
print([disparar(balas) for _ in range(5)])
print(len(balas))
```
> [True, True, True, False, False]
> 3

? ¿Dónde guardarías ese 3?
+ En la clase de ajustes
- Escrito en `disparar` | Para cambiarlo habría que buscarlo.
- En cada bala | Es una regla del juego, no de una bala.
= Cambiar la dificultad debería ser cambiar un número.

## Disparar desde la nave
La bala nace en la punta de la nave. Al copiar un punto de su rectángulo, sale del lugar correcto sin hacer cuentas.

```python
import pygame

pygame.init()
pantalla = pygame.display.set_mode((200, 160))
nave = pygame.Rect(85, 130, 30, 20)
bala = pygame.Rect(0, 0, 4, 10)
bala.midbottom = nave.midtop
pantalla.fill((20, 20, 40))
pygame.draw.rect(pantalla, (90, 200, 250), nave)
pygame.draw.rect(pantalla, (255, 220, 90), bala)
pygame.display.flip()
print(bala.centerx == nave.centerx, bala.bottom)
```
> True 130

? ¿Qué evento dispara con la barra espaciadora?
+ `KEYDOWN` con `pygame.K_SPACE`
- `KEYUP` con `pygame.K_SPACE` | Dispararía al soltarla.
- `KEYDOWN` con `" "` | `key` es un número: se compara con las constantes `K_`.
= Así sale una bala por toque, aunque la mantengas apretada.
