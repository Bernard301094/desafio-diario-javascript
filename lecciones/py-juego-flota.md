## Cuántos entran en una fila
Antes de crear la flota, haz la cuenta: el espacio libre dividido entre lo que ocupa cada uno con su hueco. `//` da cuántos entran completos.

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
Dos bucles, uno dentro de otro, recorren la cuadrícula. El de fuera son las filas y el de dentro, las columnas.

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
Toda la flota avanza en la misma dirección. Guardarla como 1 o -1 permite usar la misma suma para los dos lados.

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
Basta con que **uno** toque el borde para que todos bajen y se den vuelta. `any()` responde eso.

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
