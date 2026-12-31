## Variables y textos con f-strings
En Python no declaras variables con `let` ni `const`: simplemente asignas un nombre con `=`. Para combinar texto y valores sin concatenar con `+`, las **f-strings** (con una `f` antes de las comillas) evalúan cualquier expresión dentro de llaves `{ }`.

En el ejemplo interpolamos `nombre`, `dias` y una expresión condicional en una sola línea legible.

Tip: olvida el punto y coma al final de cada línea y usa nombres en `snake_case` (`total_ventas`), que es la convención estándar de Python.

```python
nombre = "Ana"
dias = 3
etiqueta = "día" if dias == 1 else "días"
print(f"Hola {nombre}, llevas {dias} {etiqueta}")
```
> Hola Ana, llevas 3 días

? ¿Qué imprime `print(f"{2 + 3} puntos")` en Python?
+ `5 puntos`
- `{2 + 3} puntos` | Al llevar la `f` delante, Python evalúa lo que está entre llaves.
- Lanza un error de sintaxis | Las f-strings aceptan cualquier expresión válida dentro de `{ }`.
= Si alguna vez olvidas la `f` delante de las comillas, verás las llaves literales en pantalla.

## Funciones y sangría obligatoria
En Python los bloques de código no usan llaves `{ }`: terminan su cabecera con dos puntos `:` y las líneas interiores van indentadas (normalmente con 2 o 4 espacios). Una función se define con `def` y devuelve su resultado con `return`.

En el ejemplo `precio_final` calcula el monto con descuento usando un parámetro por defecto (`descuento=0`).

Tip: si mezclas espacios y tabulaciones en el mismo bloque, Python lanzará `IndentationError`; usa siempre espacios consistentes.

```python
def precio_final(precio, descuento=0):
  return precio - precio * descuento / 100

print(precio_final(100, 15))
print(precio_final(50))
```
> 85.0
> 50.0

? ¿Qué devuelve una función en Python si no tiene ninguna sentencia `return`?
+ `None`
- `0` | Python no convierte una ausencia de retorno en cero.
- `undefined` | `undefined` es de JavaScript; en Python el valor vacío es `None`.
= Cuando olvides escribir `return`, verás `None` donde esperabas un resultado.

## Listas y list comprehensions
Las listas de Python (`[1, 2, 3]`) se transforman y filtran de forma muy expresiva mediante **list comprehensions**: `[expresion for elemento in lista if condicion]`. Reemplazan en una sola línea lo que en JavaScript harías con `.filter()` seguido de `.map()`.

En el ejemplo seleccionamos solo los números pares y calculamos su cuadrado sin mutar la lista original.

Tip: lee la comprensión de izquierda a derecha: qué quieres producir (`n * n`), de dónde sale (`for n in numeros`) y qué filtro aplicas (`if n % 2 == 0`).

```python
numeros = [1, 2, 3, 4, 5, 6]
cuadrados_pares = [n * n for n in numeros if n % 2 == 0]
print(cuadrados_pares)
```
> [4, 16, 36]

?? ¿Qué genera `[x * 2 for x in [1, 2, 3] if x > 1]`?
+ `[4, 6]`
- `[2, 4, 6]` | El `1` no cumple `x > 1`, así que queda fuera.
- `[2, 3]` | Falta multiplicar cada elemento filtrado por `2`.
= Las comprehensions son una de las herramientas más usadas en Python para transformar datos limpios.

## Invertir y limpiar cadenas
Los textos en Python son inmutables y traen métodos muy directos como `.strip()`, `.lower()`, `.replace()` y `.split()`. Para invertir una cadena o lista de forma compatible con cualquier entorno Python (incluido MicroPython), `reversed()` recorre los elementos desde el final y `"".join(...)` los une.

En el ejemplo limpiamos espacios y mayúsculas antes de comprobar si la frase es un palíndromo.

Tip: `"".join(reversed(texto))` funciona igual en Python completo y en entornos ligeros sin depender de pasos negativos en slices.

```python
texto = "Anita lava la tina"
limpio = texto.lower().replace(" ", "")
invertido = "".join(reversed(limpio))
print(limpio == invertido)
```
> True

? ¿Qué devuelve `"  hola  ".strip().upper()`?
+ `"HOLA"`
- `"  HOLA  "` | `.strip()` quita los espacios del principio y del final antes de pasar a mayúsculas.
- `"hola"` | `.upper()` convierte todas las letras a mayúsculas.
= Encadenar `.strip()` y `.lower()` o `.upper()` es ideal antes de comparar textos escritos por usuarios.
