## Cuántos entran en una fila
Antes de crear la flota, se determina cuántos enemigos caben en una fila dividiendo el ancho disponible entre el ancho de un enemigo más su espacio. El operador `//` devuelve la cantidad de enemigos completos que pueden colocarse sin sobrepasar el límite.

En el ejemplo, `ancho_pantalla` es 360 y cada enemigo ocupa 30. Se resta el margen de 2*ancho, luego se divide el resto entre 2*ancho. El resultado es 5, y la lista muestra las posiciones x de cada enemigo: [30, 90, 150, 210, 270].

Evita usar `/` en lugar de `//`; el primero devuelve un número decimal y puede provocar que la flota se desplace de forma inesperada.

```python
ancho_pantalla = 360
ancho = 30

libre = ancho_pantalla - 2 * ancho
por_fila = libre // (2 * ancho)
print(por_fila)
print([ancho + 2 * ancho * n for n in range(por_fila)])
```
> 5
> [30, 90, 150, 210, 270]

? ¿Por qué se divide entre `2 * ancho`?
+ Cada uno lleva al lado un hueco de su tamaño
- Porque hay dos filas | Las filas son otra cuenta.
- Para que entren más | Con `ancho` entrarían más, pero pegados.
= El mismo cálculo sirve para las filas, con la altura.

## Filas y columnas
Se usan dos bucles `for`, uno anidado dentro del otro, para recorrer filas y columnas. El bucle externo controla la fila y el interno la columna, creando un sprite por cada posición y añadiéndolo al grupo `flota`.

En el código se crea un grupo `pygame.sprite.Group()`. Se itera 3 filas y 5 columnas, posicionando cada sprite con `bicho.rect = pygame.Rect(20 + columna * 50, 20 + fila * 40, 30, 24)`. Al final, `len(flota)` es 15 y el sprite más a la derecha tiene `right` 250.

Asegúrate de que el grupo se inicialice antes de usarlo; si lo creas dentro del bucle, solo tendrás un sprite.

```python
import pygame

flota = pygame.sprite.Group()
for fila in range(3):
    for columna in range(5):
        bicho = pygame.sprite.Sprite()
        bicho.rect = pygame.Rect(
            20 + columna * 50, 20 + fila * 40, 30, 24)
        flota.add(bicho)
print(len(flota))
print(max(b.rect.right for b in flota))
```
> 15
> 250

? ¿Cuántas veces se ejecuta lo que está en el bucle de dentro?
+ 15
- 8 | Se multiplican, no se suman.
- 5 | Eso es por cada fila.
= 3 filas de 5 columnas.

## Moverse en bloque
Para mover la flota, se actualiza la posición de cada enemigo sumando `velocidad * direccion`. El valor de `direccion` puede ser 1 o -1, lo que permite cambiar la dirección sin modificar la lógica de movimiento.

El ejemplo muestra una lista `posiciones` con dos valores. Se suman 10 unidades por paso durante 3 iteraciones, resultando en [130, 180]. Luego se invierte `direccion` y se vuelve a mover, dando [120, 170].

No olvides cambiar la variable `direccion` antes de aplicar el movimiento; si la mantienes igual, la flota nunca cambiará de sentido.

```python
posiciones = [100, 150]
direccion = 1
velocidad = 10
for paso in range(3):
    posiciones = [x + velocidad * direccion
                  for x in posiciones]
print(posiciones)
direccion *= -1
posiciones = [x + velocidad * direccion for x in posiciones]
print(posiciones)
```
> [130, 180]
> [120, 170]

? ¿Qué hace `direccion *= -1`?
+ Cambia 1 por -1, y -1 por 1
- Resta uno | Multiplica.
- La deja siempre en -1 | Si ya era -1, vuelve a 1.
= Evita un `if` para cada lado.

## Llegar al borde
Para detectar el borde, se usa `any()` sobre las rectas de la flota. Si algún sprite toca el borde izquierdo o derecho, se invierte la dirección y se desplaza la flota hacia abajo.

El código crea dos rectángulos en x=200 y x=268. En cada cuadro, si `toca_borde` devuelve True, se invierte `direccion` y se suma 10 a `y`. Al final, el segundo rectángulo está en x=264, y=30 y la dirección es -1.

Evita usar `if` sin `any()`; sin él, solo se comprobaría la última posición y la flota no reaccionaría correctamente al borde.

```python
import pygame

def toca_borde(flota, ancho):
    return any(r.right >= ancho or r.left <= 0
               for r in flota)

flota = [pygame.Rect(x, 20, 30, 20) for x in (200, 268)]
direccion = 1
for cuadro in range(4):
    if toca_borde(flota, 300):
        direccion *= -1
        for r in flota:
            r.y += 10
    for r in flota:
        r.x += direccion * 2
print(flota[1].x, flota[1].y, direccion)
```
> 264 30 -1

? ¿Por qué bajar y girar va una sola vez por cuadro?
+ Si lo hiciera cada bicho que toca, girarían varias veces
- Porque `any` da una lista | Da `True` o `False`.
- Para que sea más lento | No es por la velocidad.
= Dos giros en el mismo cuadro se anulan.
