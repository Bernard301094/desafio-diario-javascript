## Una lista en una línea
Piensa en una comprensión de lista como una receta rápida: defines qué elemento quieres guardar y de dónde lo tomas en una sola línea. Es más directo que usar un bucle tradicional con instrucciones de añadir elementos uno a uno.

En el ejemplo, `cubos` se crea elevando al cubo cada número del rango de 1 a 4, resultando en `[1, 8, 27, 64]`. Luego, `pares` filtra solo los números divisibles entre 2, mostrando `[8, 64]` como resultado final.

Evita escribir condiciones complicadas dentro de la comprensión; si la lógica es muy larga, es más claro usar un bucle `for` convencional para mantener la legibilidad del código.

```python
cubos = [n ** 3 for n in range(1, 5)]
print(cubos)
pares = [n for n in cubos if n % 2 == 0]
print(pares)
```
> [1, 8, 27, 64]
> [8, 64]

? ¿Qué imprime?
```python
print([p.upper() for p in ["a", "b"]])
```
+ `['A', 'B']`
- `['a', 'b']` | El resultado es lo que está antes del `for`.
- `AB` | Devuelve una lista, no un texto.
= Léela así: «`p.upper()` para cada `p` de la lista».

## Trozos de una lista
Los trozos o slices permiten seleccionar una porción de una lista sin copiar todo el contenido. La sintaxis `[desde:hasta]` toma elementos desde el índice inicial hasta uno antes del índice final, excluyendo este último.

Con la lista `jugadores`, `jugadores[0:2]` devuelve `['ana', 'leo']`. Al usar `jugadores[2:]`, obtienes desde el tercer elemento hasta el final: `['eva', 'sol']`. El índice negativo `-2` también apunta a los dos últimos elementos.

Recuerda que el índice final en un trozo nunca se incluye. Si necesitas incluir el último elemento, omite el segundo número o usa el índice exacto del elemento siguiente al deseado.

```python
jugadores = ["ana", "leo", "eva", "sol"]
print(jugadores[0:2])
print(jugadores[2:])
print(jugadores[-2:])
for j in jugadores[:2]:
    print(j.title())
```
> ['ana', 'leo']
> ['eva', 'sol']
> ['eva', 'sol']
> Ana
> Leo

? ¿Cómo pides los tres primeros?
+ `lista[:3]`
- `lista[3]` | Eso es un solo elemento, el cuarto.
- `lista[1:3]` | Empieza en el segundo y da solo dos.
= El número de la derecha es cuántos llevas contados desde el principio.

## Copiar de verdad
Asignar una lista a otra variable con `=` no crea una copia nueva; ambos nombres apuntan a la misma memoria. Si modificas una, la otra cambia automáticamente, lo cual suele ser un error no intencional.

En el código, `tuyas = mias` hace que ambas apunten a la misma lista. Al añadir "arroz" a `mias`, `tuyas` muestra `['pizza', 'sopa', 'arroz']`. En cambio, `copia = mias[:]` crea una lista independiente que permanece `['pizza', 'sopa']`.

Siempre que necesites una lista separada que no se vea afectada por cambios en la original, usa la sintaxis de trozo `[:]` o el método `.copy()` en lugar de una simple asignación.

```python
mias = ["pizza", "sopa"]
tuyas = mias
copia = mias[:]
mias.append("arroz")
print(tuyas)
print(copia)
```
> ['pizza', 'sopa', 'arroz']
> ['pizza', 'sopa']

? ¿Qué imprime?
```python
a = [1]
b = a
b.append(2)
print(a)
```
+ `[1, 2]`
- `[1]` | `b` es otro nombre de la misma lista.
- `[2]` | El 1 sigue ahí.
= Es la sorpresa más común al empezar. Si vas a modificar, copia.

## Tuplas: listas que no cambian
Una tupla es una colección ordenada que no se puede modificar después de crearse. Es ideal para datos que deben permanecer constantes, como coordenadas o dimensiones, garantizando la integridad de la información.

La tupla `medidas` contiene `(200, 50)`. Al intentar cambiar `medidas[0]` a 250, Python lanza un `TypeError` porque las tuplas son inmutables. Sin embargo, puedes reasignar la variable completa a una nueva tupla `(400, 100)`.

No intentes usar métodos de modificación como `append` o `remove` en una tupla. Si necesitas cambios, convierte la tupla en una lista, realiza las modificaciones y vuelve a convertirla en tupla si es necesario.

```python
medidas = (200, 50)
ancho, alto = medidas
print(ancho * alto)
try:
    medidas[0] = 250
except TypeError:
    print("no se puede cambiar")
medidas = (400, 100)
print(medidas)
```
> 10000
> no se puede cambiar
> (400, 100)

? ¿Qué es `(5)`?
+ El número 5
- Una tupla de un elemento | Falta la coma: sería `(5,)`.
- Un error | Los paréntesis solo agrupan.
= La coma hace la tupla, no los paréntesis.

## Código con buena letra
Seguir las pautas de estilo PEP 8 hace que tu código sea más fácil de leer y mantener. Esto incluye usar cuatro espacios para la sangría, mantener líneas cortas y dejar espacios en blanco para separar bloques de lógica distintos.

En el ejemplo, se definen `precios` y `descuento` con espacios alrededor del signo igual. Una línea en blanco separa la definición de variables del cálculo de `finales`, que aplica el descuento a cada precio, mostrando `[10.8, 27.0, 6.3]`.

Evita líneas demasiado largas; si una instrucción no cabe en 79 caracteres, divídela en varias líneas usando paréntesis o barras invertidas para mejorar la claridad visual del código.

```python
precios = [12, 30, 7]
descuento = 0.1

finales = [p * (1 - descuento) for p in precios]
print(finales)
```
> [10.8, 27.0, 6.3]

? ¿Cuál sigue la guía?
+ `if edad < 18:`
- `if edad<18 :` | Van espacios a los lados de `<` y ninguno antes de los dos puntos.
- `if(edad<18):` | Los paréntesis sobran.
= No cambia lo que hace el programa: cambia cuánto cuesta leerlo.
