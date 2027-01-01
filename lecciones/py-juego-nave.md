## Rectángulos para todo
Cada cosa del juego tiene un `Rect`: su posición y su tamaño. Tiene atributos para colocarla sin hacer cuentas: `center`, `midbottom`, `left`, `right`, `top`.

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
La nave guarda su imagen y su rectángulo, y sabe dibujarse. `blit` copia una imagen en la pantalla. Las imágenes se cargan con `pygame.image.load("nave.png")`; aquí la dibujamos.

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
Al apretar una tecla llega un evento `KEYDOWN`, y al soltarla, `KEYUP`. `evento.key` dice cuál fue.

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
Al apretar, enciendes una bandera; al soltar, la apagas. En cada cuadro, si está encendida, la nave avanza. Y antes de moverla compruebas que no se salga.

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
Un `Rect` solo guarda enteros: si sumas 0.5, se pierde. Guarda la posición exacta en otra variable y cópiala al rectángulo.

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
