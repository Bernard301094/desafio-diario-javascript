## Un nombre para un valor
`nombre = valor` guarda el valor con ese nombre. Puedes cambiarlo cuando quieras: vale lo último que le diste. Se escriben en minúsculas y con guion bajo: `precio_total`.

```python
ciudad = "Lima"
print(ciudad)
ciudad = "Quito"
print(ciudad)
```
> Lima
> Quito

? ¿Cuál es un nombre válido?
+ `total_2026`
- `2026_total` | Un nombre no puede empezar con un número.
- `total ventas` | No puede tener espacios.
= Letras, números y guion bajo, sin empezar por número.

## Textos y sus métodos
Un texto va entre comillas simples o dobles. Sus métodos devuelven otro texto: `title()` pone mayúscula en cada palabra, `upper()` en todo y `lower()` en nada. El original no cambia.

```python
nombre = "ana maría"
print(nombre.title())
print(nombre.upper())
print(nombre)
```
> Ana María
> ANA MARÍA
> ana maría

? ¿Qué imprime?
```python
saludo = "Hola"
saludo.upper()
print(saludo)
```
+ `Hola`
- `HOLA` | `upper()` devuelve un texto nuevo, y aquí nadie lo guarda.
- `hola` | Nada lo pasó a minúsculas.
= Para quedarte con el cambio: `saludo = saludo.upper()`.

## Mezclar textos y valores
Una f-string lleva una `f` antes de las comillas, y lo que va entre llaves se calcula. En código antiguo verás el `+`, que solo une textos: un número hay que convertirlo con `str()`.

```python
nombre = "eva"
edad = 23
print(f"{nombre.title()} tiene {edad} años")
print("Cumple " + str(edad + 1))
```
> Eva tiene 23 años
> Cumple 24

? ¿Qué falla en `"Edad: " + 23`?
+ No se puede sumar un texto con un número
- Falta un espacio | El espacio ya está dentro de las comillas.
- El 23 debería ir primero | El orden no lo arregla.
= Usa `f"Edad: {23}"` o `"Edad: " + str(23)`.

## Saltos de línea y espacios
`\n` es un salto de línea y `\t`, una tabulación. `strip()` quita los espacios de las puntas; `rstrip()`, los del final, y `lstrip()`, los del principio.

```python
print("Lista:\n\tpan\n\tleche")
dato = "  ana "
print(f"[{dato.strip()}]")
print(f"[{dato.rstrip()}]")
print(len(dato))
```
> Lista:
> 	pan
> 	leche
> [ana]
> [  ana]
> 6

? Alguien escribe `"ana "` y tu comparación con `"ana"` da falso. ¿Qué haces?
+ Comparar con `dato.strip()`
- Comparar con `dato.title()` | Solo cambia las mayúsculas: el espacio sigue.
- Pedir que no ponga espacios | No se ven, así que nadie los nota.
= Limpia lo que escribe una persona antes de usarlo.

## Comillas dentro de comillas
Si el texto lleva un apóstrofo, enciérralo en comillas dobles. Si lleva comillas dobles, usa simples. También puedes poner una barra invertida delante.

```python
print("O'Brien llegó")
print('Dijo "ya voy" y salió')
print("Dijo \"ya voy\"")
```
> O'Brien llegó
> Dijo "ya voy" y salió
> Dijo "ya voy"

? ¿Cuál da un error de sintaxis?
+ `'Rock 'n' roll'`
- `"Rock 'n' roll"` | Las simples van dentro de dobles: está bien.
- `'Rock \'n\' roll'` | La barra avisa que esa comilla es parte del texto.
= Python cree que el texto termina en la segunda comilla y no entiende lo que sigue.

## Un texto se puede partir
`[i]` da una letra, desde la posición 0. `[desde:hasta]` da un trozo sin incluir el final, y `[::-1]` lo da al revés. Con números negativos se cuenta desde el final.

```python
codigo = "PED-2026"
print(codigo[0])
print(codigo[:3])
print(codigo[-4:])
print(codigo[::-1])
```
> P
> PED
> 2026
> 6202-DEP

? ¿Qué imprime?
```python
print("python"[1:4])
```
+ `yth`
- `pyth` | El 1 es la segunda letra: se cuenta desde 0.
- `ytho` | La posición 4 no se incluye.
= Van las posiciones 1, 2 y 3.

## Reemplazar, separar y unir
`replace()` cambia todas las veces que aparece algo. `split()` parte un texto en una lista de palabras, y `"…".join()` hace lo contrario: une una lista con lo que pongas entre comillas. `count()` cuenta cuántas veces aparece algo.

```python
frase = "pan con miel"
print(frase.replace("miel", "queso"))
print(frase.split())
print("-".join(["a", "b", "c"]))
print(frase.count("n"))
```
> pan con queso
> ['pan', 'con', 'miel']
> a-b-c
> 2

? ¿Qué imprime?
```python
print("2026-07-01".split("-")[1])
```
+ `07`
- `2026` | Ese es el trozo de la posición 0.
- `7` | Sigue siendo un texto: conserva el cero.
= Entre los paréntesis va lo que separa. Sin nada, separa por espacios.
