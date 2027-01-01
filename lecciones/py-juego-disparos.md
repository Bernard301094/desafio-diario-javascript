## Grupos de objetos
Un `Sprite` es como una ficha de juego que lleva su imagen y su posición; el `Group` actúa como una caja donde puedes meter varias fichas y moverlas o dibujarlas todas a la vez. Con una sola línea (`balas.update()`) actualizas la posición de todas las balas creadas.

En el ejemplo se define la clase `Bala` heredando de `pygame.sprite.Sprite`. Cada bala tiene una superficie de 3×10 píxeles y su rectángulo se centra en `(x, y)`. Después se crea un `Group` llamado `balas` y se añaden dos instancias con coordenadas distintas. Al llamar a `balas.update()`, cada bala desplaza su `rect.y` 5 píxeles hacia arriba, y el `print` muestra los centros verticales resultantes: `[55, 95]`.

Consejo: nunca olvides llamar a `super().__init__()` dentro del constructor del sprite, de lo contrario el sprite no quedará registrado en los grupos y `update` no funcionará.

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
Los sprites que salen de la pantalla siguen ocupando memoria, por eso hay que eliminarlos. El método `kill()` los saca de todos los grupos a los que pertenecen, liberando recursos. Cuando vas a recorrer un grupo y eliminar elementos, es más seguro iterar sobre una copia para no romper el bucle.

En el código se crea la clase `Bala` con un rectángulo que parte de `y`. Se inicializa un `Group` con dos balas, una con `y = -20` (fuera de la pantalla) y otra con `y = 40`. El bucle recorre `balas.copy()`, y si la parte inferior del rectángulo está por encima de 0 (`rect.bottom <= 0`) se elimina con `balas.remove(bala)`. Al final solo queda una bala, por lo que `print(len(balas))` muestra `1`.

Error típico: usar `for bala in balas:` y llamar a `balas.remove(bala)` dentro del mismo bucle produce un comportamiento inesperado porque se está modificando la colección mientras se itera. Usa siempre `balas.copy()` o una lista temporal.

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
Limitar la cantidad de balas evita que el juego se vuelva lento y que el jugador dispare sin control. Antes de crear una nueva bala, basta con contar cuántas hay en el grupo y compararlas con un máximo permitido.

La función `disparar` recibe el `Group` de balas y verifica `len(balas) < MAXIMO`. Si hay espacio, añade un sprite genérico al grupo y devuelve `True`; si no, devuelve `False`. En el ejemplo se llama cinco veces y el `print` muestra `[True, True, True, False, False]`, indicando que solo se crearon tres balas, y `len(balas)` confirma que el grupo contiene 3 objetos.

Truco: define el límite como una constante (`MAXIMO`) al inicio del archivo; así puedes ajustar la dificultad sin buscar valores dentro del código. Además, siempre verifica la condición antes de crear el sprite para no crear objetos que luego tendrás que eliminar.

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
Para que la bala parezca que sale de la nave, basta con colocar su punto de referencia en la misma posición que el punto correspondiente de la nave. Copiar el atributo `midtop` de la nave al `midbottom` de la bala alinea sus centros sin cálculos extra.

Se inicializa `pygame`, se crea la ventana y dos rectángulos: `nave` y `bala`. La línea `bala.midbottom = nave.midtop` coloca la base central de la bala justo donde está la parte superior central de la nave. Después se dibujan ambos rectángulos y se muestra la pantalla. El `print` confirma que los centros horizontales coinciden (`True`) y que la parte inferior de la bala está en `130`, la misma posición que la parte superior de la nave.

Cuidado frecuente: asignar directamente `bala.center = nave.center` desplazaría la bala al centro de la nave, no a su punta. Usa siempre los atributos de alineación (`midtop`, `midbottom`, `midleft`, etc.) que correspondan al punto de origen deseado.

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
