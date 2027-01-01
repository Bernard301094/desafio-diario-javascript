## Una ventana y un bucle
Un juego repite siempre lo mismo: mira qué hizo la persona, mueve las cosas y dibuja todo otra vez. `pygame` da la ventana, los eventos y el dibujo. Cada evento tiene un tipo: `QUIT` al cerrar, `KEYDOWN` al apretar una tecla y `MOUSEBUTTONDOWN` al tocar.

```python
import pygame

pygame.init()
pantalla = pygame.display.set_mode((300, 160))
pygame.display.set_caption("Mi juego")
reloj = pygame.time.Clock()
jugando = True
while jugando:
    for evento in pygame.event.get():
        if evento.type == pygame.QUIT:
            jugando = False
    pantalla.fill((20, 90, 80))
    pygame.display.flip()
    reloj.tick(60)
pygame.quit()
print("ventana cerrada")
```
> ventana cerrada

? ¿Qué hace `pygame.display.flip()`?
+ Muestra lo que dibujaste en este cuadro
- Da vuelta la imagen | Cambia el cuadro viejo por el nuevo.
- Borra la pantalla | Para eso está `fill`.
= Dibujas sin que se vea y lo muestras entero de una vez.

## Colores y coordenadas
Un color son tres números de 0 a 255: rojo, verde y azul. El punto (0, 0) es la esquina de arriba a la izquierda, y la `y` crece **hacia abajo**.

```python
import pygame

pygame.init()
pantalla = pygame.display.set_mode((200, 100))
pantalla.fill((255, 255, 255))
pygame.draw.rect(pantalla, (220, 60, 60), (10, 10, 50, 30))
pygame.draw.circle(pantalla, (40, 90, 200), (150, 50), 20)
pygame.display.flip()
print(pantalla.get_at((20, 20))[:3])
print(pantalla.get_at((150, 50))[:3])
```
> (220, 60, 60)
> (40, 90, 200)

? Una nave sube. ¿Qué pasa con su `y`?
+ Disminuye
- Aumenta | Crece hacia abajo, al revés que en los gráficos de la escuela.
- No cambia | Cambiaría solo la `x` si fuera hacia un lado.
= Para subir, resta.

## Los ajustes en un solo lugar
Junta los números del juego (tamaño, velocidad, colores) en una clase. Para cambiar el juego tocas un solo lugar.

```python
import pygame

class Ajustes:
    def __init__(self):
        self.ancho = 320
        self.alto = 200
        self.fondo = (230, 230, 230)

ajustes = Ajustes()
pygame.init()
pantalla = pygame.display.set_mode(
    (ajustes.ancho, ajustes.alto))
pantalla.fill(ajustes.fondo)
pygame.display.flip()
print(pantalla.get_rect())
```
> Rect(0, 0, 320, 200)

? ¿Qué problema evita?
+ Buscar el mismo número en diez archivos
- Que el juego vaya lento | No cambia la velocidad.
- Errores de sintaxis | No tiene relación.
= Y el código se lee mejor: `ajustes.ancho` dice más que `320`.

## Dividir el bucle en funciones
El bucle principal debería leerse como una lista de pasos. Saca cada parte a su función.

```python
import pygame

def revisar_eventos():
    return all(e.type != pygame.QUIT
               for e in pygame.event.get())

def dibujar(pantalla, x):
    pantalla.fill((15, 15, 30))
    pygame.draw.circle(pantalla, (250, 210, 80), (x, 60), 12)
    pygame.display.flip()

pygame.init()
pantalla = pygame.display.set_mode((240, 120))
reloj, x = pygame.time.Clock(), 0
while revisar_eventos():
    x = (x + 2) % 240
    dibujar(pantalla, x)
    reloj.tick(60)
print("fin")
```
> fin

? ¿Por qué se pinta el fondo en cada cuadro?
+ Si no, queda el rastro de los anteriores
- Porque `flip` lo borra | No lo borra.
- Para que se vea el color | Con una vez se vería, pero con rastro.
= Cada cuadro se dibuja desde cero.
