## Una ventana y un bucle
El bucle de un juego funciona como una rutina diaria: primero escuchas lo que ocurre (eventos), luego actualizas la lógica y finalmente vuelves a dibujar todo. `pygame` te entrega la ventana y una cola de eventos donde cada uno tiene un tipo, por ejemplo `QUIT` cuando el usuario cierra la ventana. Esta estructura permite que el programa responda a la interacción sin bloquearse.

El código inicia `pygame`, crea la ventana de 300 × 160 píxeles y un reloj. Dentro del `while jugando` se recorre `pygame.event.get()`. Si algún evento tiene `type == pygame.QUIT` se cambia `jugando` a `False`, rompiendo el bucle. Después se pinta la pantalla con `fill`, se actualiza con `flip` y se regula a 60 fps con `reloj.tick(60)`. Al salir se llama `pygame.quit()` y se muestra el mensaje.

Consejo: nunca olvides llamar a `pygame.event.get()` dentro del bucle; si lo omites la ventana se congelará porque los eventos se acumularán. Un error típico es usar `while True` sin una condición de salida, lo que impide cerrar la ventana correctamente.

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
Los colores en `pygame` son tres números (rojo, verde y azul), cada uno entre 0 y 255, lo que equivale a mezclar luz roja, verde y azul. Las coordenadas del plano de pantalla usan (0,0) en la esquina superior izquierda y la `y` aumenta hacia abajo, como si leyeras una hoja de papel de arriba a abajo.

El ejemplo crea una ventana 200 × 100, la rellena de blanco y dibuja un rectángulo rojo en (10,10) con ancho 50 y alto 30, y un círculo azul en (150,50) con radio 20. Después de `flip` se imprimen los colores reales de dos píxeles usando `pantalla.get_at`, obteniendo `(220, 60, 60)` y `(40, 90, 200)`.

Tip: al probar colores, usa siempre `get_at` para confirmar que el dibujo se realizó donde esperas. Un error frecuente es confundir el orden de los parámetros en `draw.rect` o `draw.circle`, lo que coloca la figura en una posición inesperada.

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
Agrupar valores como tamaño, velocidad o colores en una clase centralizada facilita el mantenimiento: cualquier cambio se hace en un solo lugar y el resto del código lo refleja automáticamente. Es como guardar todas las llaves de la casa en un cajón para encontrarlas rápido.

Se define la clase `Ajustes` con atributos `ancho`, `alto` y `fondo`. Después se crea una instancia `ajustes` y se usa para crear la ventana con `set_mode((ajustes.ancho, ajustes.alto))` y rellenarla con `fill(ajustes.fondo)`. Finalmente `get_rect` muestra `Rect(0, 0, 320, 200)`, confirmando el tamaño.

Evita crear variables sueltas por todo el programa; eso genera inconsistencias. Un error típico es olvidar actualizar todas las referencias cuando cambias un valor, lo que deja partes del juego con dimensiones desfasadas.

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
Dividir el bucle principal en funciones mejora la legibilidad: cada función representa una tarea clara, como revisar eventos o dibujar la escena. Así el `while` parece una lista de pasos en orden lógico, lo que facilita depurar y ampliar el código.

`revisar_eventos` devuelve `True` mientras no haya un evento `QUIT`. `dibujar` pinta el fondo y dibuja un círculo en la posición `x`. En el bucle principal se actualiza `x`, se llama a `dibujar` y se regula la velocidad con `reloj.tick(60)`. Al terminar se imprime `fin`.

Cuidado con la lógica de retorno: si `revisar_eventos` devolviera `False` al primer evento distinto de `QUIT`, el juego terminaría inesperadamente. Asegúrate siempre de que la condición refleje exactamente lo que deseas detectar.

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
