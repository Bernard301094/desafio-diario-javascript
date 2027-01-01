## Una lista en una línea
Una *list comprehension* junta el bucle y el `append`: primero lo que quieres, después de dónde sale. Con un `if` al final eliges cuáles entran.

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
`[desde:hasta]` da una parte sin incluir el final. Si omites el primero, empieza en el principio; si omites el segundo, llega hasta el final.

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
`b = a` no copia: los dos nombres apuntan a la misma lista. Para copiarla se pide un trozo que va de punta a punta, `a[:]`, o `a.copy()`.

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
Una tupla va entre paréntesis y no se puede modificar. Sirve para datos que van juntos y quedan fijos, como un ancho y un alto. Se recorre igual que una lista.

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
PEP 8 es la guía de estilo de Python: cuatro espacios de sangría, líneas de hasta 79 caracteres, un espacio a cada lado de `=` y de los operadores, y una línea en blanco para separar ideas.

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
