## Cuando dos cosas se tocan
Imagina que dos cajas se superponen en una mesa. En programación, `colliderect` verifica si dos rectángulos comparten espacio, mientras que `collidepoint` comprueba si un punto específico, como el toque en pantalla, está dentro de un área.

El código crea una `nave` y un `bicho`. Al comparar `nave.colliderect(bicho)`, el resultado es `True` porque se superponen. Con un rectángulo lejano, el resultado es `False`. Finalmente, `nave.collidepoint(60, 60)` devuelve `True` porque ese punto está dentro de la nave.

No confundas `colliderect` con `collidepoint`. El primero necesita otro rectángulo como argumento, mientras que el segundo requiere coordenadas x e y. Verifica siempre que las dimensiones de tus rectángulos sean correctas antes de probar las colisiones.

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
Pensar en dos grupos de objetos es como comparar dos equipos. `groupcollide` revisa todos los sprites de ambos grupos a la vez. Los parámetros `True` indican que los elementos que chocan deben eliminarse de sus respectivos grupos.

Se crean grupos de `balas` y `bichos`. Al ejecutar `groupcollide`, se detecta una colisión entre el primer par de sprites. La salida muestra `1` choque, y quedan `1` bala y `1` bicho en sus grupos, ya que los que chocaron fueron eliminados.

Recuerda que `groupcollide` devuelve un diccionario con los sprites que colisionaron. Si pones `False` en algún parámetro, ese grupo no se vaciará automáticamente, lo que puede causar errores si no gestionas la eliminación manualmente.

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
Cuando un grupo de enemigos se vacía, es como terminar una ronda y empezar otra. En Python, un grupo vacío se evalúa como falso en una condición, igual que una lista vacía, lo que permite detectar fácilmente cuándo falta una nueva oleada.

El código crea una flota de 4 sprites. En un bucle de 6 turnos, se elimina el primer sprite de `bichos`. Cuando el grupo queda vacío, la condición `if bichos` falla, se incrementa `oleada` y se crea una nueva flota. Al final, la oleada es 2 y quedan 3 bichos.

No olvides que `sprites()` devuelve una lista. Si intentas acceder a un índice que no existe porque el grupo está vacío, obtendrás un error. Usa siempre la verificación de verdad del grupo antes de manipular sus elementos.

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
Las vidas funcionan como un contador de oportunidades. Cuando un enemigo toca la nave, se pierde una vida y el juego se reinicia parcialmente. `spritecollideany` identifica al enemigo que causó el daño, o devuelve `None` si no hubo colisión.

La clase `Partida` inicia con 3 vidas. En cada iteración del bucle, `perder_vida` resta una vida. La salida muestra las vidas restantes y si el juego sigue `activa`. Tras el tercer golpe, las vidas son 0 y `activa` es `False`, deteniendo la lógica del juego.

Usa `sleep()` para pausar brevemente el juego tras un golpe, permitiendo al jugador ver qué pasó. Asegúrate de que el bucle principal siga ejecutándose aunque el juego no esté activo, para poder detectar la salida del usuario.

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
