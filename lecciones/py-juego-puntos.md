## Escribir en la pantalla
pygame dibuja imágenes, no textos. `font.render()` convierte el texto en imagen y después se coloca con `blit`. Si el texto cambia, hay que crearla de nuevo.

```python
import pygame

pygame.init()
pantalla = pygame.display.set_mode((240, 100))
letra = pygame.font.Font(None, 32)
imagen = letra.render("Puntos: 120", True, (255, 255, 255))
lugar = imagen.get_rect(topright=(230, 10))
pantalla.fill((30, 30, 60))
pantalla.blit(imagen, lugar)
pygame.display.flip()
print(lugar.right)
```
> 230

? ¿Para qué sirve el `True` de `render`?
+ Para suavizar los bordes de las letras
- Para ponerlo en negrita | Eso es `font.set_bold`.
- Para que se vea | Con `False` también se ve, con bordes dentados.
= El primer dato es el texto; el segundo, el suavizado, y el tercero, el color.

## Un botón para empezar
Un botón es un rectángulo con texto. Cuando llega `MOUSEBUTTONDOWN`, preguntas si el punto está dentro. `pygame.mouse.get_pos()` también dice dónde está el puntero, y `pygame.mouse.set_visible(False)` lo esconde mientras se juega. El botón solo debe funcionar si no hay una partida en marcha.

```python
import pygame

boton = pygame.Rect(70, 40, 100, 40)

def tocar(pos, jugando):
    if boton.collidepoint(pos) and not jugando:
        return True
    return jugando

print(tocar((10, 10), False))
print(tocar((100, 60), False))
print(tocar((100, 60), True))
```
> False
> True
> True

? ¿Por qué se comprueba `not jugando`?
+ Para que tocar ahí en plena partida no la reinicie
- Para que el botón se vea | Mostrarlo es otra cosa.
- Porque `collidepoint` falla | Funciona siempre.
= El botón no se ve, pero su lugar sigue en la pantalla.

## Cada nivel, más difícil
Separa los ajustes que no cambian de los que sí. Al subir de nivel se multiplican; al empezar de nuevo, vuelven a su valor.

```python
class Ajustes:
    def __init__(self):
        self.aumento = 1.5
        self.reiniciar()

    def reiniciar(self):
        self.velocidad = 2.0
        self.puntos = 50

    def subir_nivel(self):
        self.velocidad *= self.aumento
        self.puntos = int(self.puntos * self.aumento)

a = Ajustes()
a.subir_nivel()
a.subir_nivel()
print(a.velocidad, a.puntos)
a.reiniciar()
print(a.velocidad, a.puntos)
```
> 4.5 112
> 2.0 50

? Olvidas `reiniciar()` al empezar otra partida. ¿Qué pasa?
+ Empieza tan rápida como terminó la anterior
- Empieza sin puntos | Los puntos valen lo del último nivel.
- Da un error | El juego funciona, pero es imposible.
= Todo lo que cambia durante una partida tiene que volver a su lugar.

## Contar bien los puntos
Una bala puede tocar a dos bichos a la vez. `groupcollide` da un diccionario: la bala y la lista de los que tocó. Suma por cada uno. Con `:,` el número lleva separador de miles.

```python
choques = {"bala1": ["a", "b"], "bala2": ["c"]}
puntos = 1_200
for tocados in choques.values():
    puntos += 50 * len(tocados)
print(puntos)
print(f"{puntos:,}")
print(round(puntos, -2))
```
> 1350
> 1,350
> 1400

? ¿Qué hace `round(1350, -2)`?
+ Redondea a la centena
- Quita dos cifras | Las convierte en ceros.
- Da un error | El segundo dato puede ser negativo.
= Con -1 redondea a la decena.

## El récord
El récord no se reinicia nunca. Se compara después de cada punto y se guarda en un archivo para la próxima vez.

```python
import json
from pathlib import Path

RUTA = Path("record.json")

def leer_record():
    return json.loads(RUTA.read_text()) if RUTA.exists() else 0

def terminar(puntos):
    record = max(leer_record(), puntos)
    RUTA.write_text(json.dumps(record))
    return record

print(terminar(300))
print(terminar(120))
```
> 300
> 300

? ¿Por qué `max` y no un `if`?
+ Dice lo mismo en una sola expresión
- `if` no compara números | Sí los compara.
- `max` guarda el archivo | Solo elige el mayor.
= En el Cuaderno tienes el juego entero: «Python, juego».
