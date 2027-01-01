## Escribir en la pantalla
En `pygame` todo lo que ves es una imagen; para dibujar texto primero lo conviertes en una superficie con `font.render()`. Esa superficie se coloca en la pantalla con `blit`. Cada vez que el texto cambia debes volver a crear la superficie, porque la anterior sigue mostrando el valor antiguo.

El ejemplo crea una ventana de 240 × 100 píxeles, define una fuente y genera la imagen del texto `"Puntos: 120"` en blanco. Con `get_rect(topright=(230, 10))` posiciona el rectángulo del texto en la esquina superior derecha y lo dibuja con `blit`. Finalmente `flip()` actualiza la pantalla y el programa imprime `lugar.right`, que vale 230.

Consejo: no reutilices la superficie del texto después de cambiar el número; vuelve a llamar a `font.render()` antes de volver a dibujar, o verás el número anterior en pantalla.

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
Un botón es simplemente un `Rect` que contiene texto. Cuando el juego recibe el evento `MOUSEBUTTONDOWN` se consulta la posición del ratón con `pygame.mouse.get_pos()` y se verifica si está dentro del rectángulo mediante `collidepoint`. Mientras una partida está en marcha el botón debe ignorarse.

En el código se define `boton = pygame.Rect(70, 40, 100, 40)`. La función `tocar(pos, jugando)` devuelve `True` solo si la posición está dentro del rectángulo y `jugando` es `False`. Las tres llamadas de prueba muestran los resultados esperados: fuera del botón → `False`, dentro y sin partida → `True`, dentro pero partida en curso → `True` (mantiene el estado).

Error típico: olvidar pasar el estado `jugando` y permitir que el botón reinicie la partida mientras ya está en progreso, lo que puede generar comportamientos inesperados.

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
Separar los valores que cambian de los que permanecen fijos facilita subir de nivel. Guardas una constante de crecimiento (`aumento`) y, al avanzar, multiplicas los parámetros variables como velocidad y puntos. Cuando el jugador reinicia, vuelves a los valores base.

La clase `Ajustes` define `self.aumento = 1.5`. El método `subir_nivel` multiplica `velocidad` y `puntos` por ese factor; tras dos subidas la velocidad pasa de 2.0 a 4.5 y los puntos de 50 a 112. Llamar a `reiniciar` restaura los valores originales (2.0 y 50).

Cuidado: usar `int()` al actualizar puntos evita decimales inesperados, pero también puede perder precisión si el factor no es entero. Asegúrate de redondear solo cuando sea necesario.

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
Cuando una bala impacta varios enemigos, `pygame.sprite.groupcollide` devuelve un diccionario donde la clave es la bala y el valor es una lista de los enemigos tocados. Debes sumar puntos por cada enemigo de la lista.

En el ejemplo `choques` contiene dos balas; la primera toca a dos enemigos (`["a", "b"]`). El bucle recorre `choques.values()` y añade `50` por cada enemigo tocado, pasando de `1_200` a `1_350`. Luego se muestra con separador de miles (`1,350`) y se redondea a la centena más cercana (`1400`).

Error frecuente: contar solo una colisión por bala. Recuerda iterar sobre la lista completa de enemigos tocados para premiar cada impacto individual.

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
El récord debe persistir entre ejecuciones, por eso se guarda en un archivo. Cada vez que termina la partida se compara el puntaje actual con el guardado; el mayor se escribe de nuevo en `record.json`.

El código define `leer_record()` que devuelve 0 si el archivo no existe y `terminar(puntos)` que actualiza el archivo con `max(leer_record(), puntos)`. Las pruebas imprimen `300` dos veces porque el segundo puntaje (`120`) es menor que el récord actual (`300`).

No olvides manejar posibles errores de lectura/escritura, por ejemplo usando `try/except` alrededor de `json.loads` y `write_text`, para que el juego no se caiga si el archivo está corrupto.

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
