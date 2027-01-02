## Un nombre para un valor
En programación, asignar un nombre a un valor es como etiquetar una caja; así sabes qué hay dentro sin abrirla cada vez. Escribe el nombre en minúsculas y usa guiones bajos para separar palabras, por ejemplo `precio_total`.

El ejemplo declara `ciudad = "Lima"` y la muestra con `print`. Luego cambia el contenido a `"Quito"` y vuelve a imprimir. Cada `print` muestra el valor actual de la variable, primero Lima y después Quito.

Recuerda no usar espacios ni caracteres especiales en el nombre; si lo haces, Python lanzará un error de sintaxis.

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
Los textos son secuencias de caracteres entre comillas simples o dobles. Sus métodos devuelven una nueva cadena sin modificar la original, como `title()` que capitaliza cada palabra.

En el código `nombre = "ana maría"` se imprimen tres versiones: `nombre.title()` → Ana María, `nombre.upper()` → ANA MARÍA y `nombre` sin cambios → ana maría. Cada llamada genera una cadena distinta.

Un error típico es pensar que `title()` cambia la variable; en realidad debes asignar el resultado a una nueva variable o a la misma si quieres conservarlo.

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
Una f‑string permite incrustar expresiones dentro de un texto usando `{}` y precediendo la cadena con `f`. Es más legible que concatenar con `+` y convertir números con `str()`.

El ejemplo define `nombre = "eva"` y `edad = 23`. La primera línea `print(f"{nombre.title()} tiene {edad} años")` muestra Eva tiene 23 años. La segunda usa concatenación: `"Cumple " + str(edad + 1)` produce Cumple 24.

Al mezclar textos y números, nunca olvides convertir el número a cadena si usas `+`; de lo contrario obtendrás un error de tipo.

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
`\n` representa un salto de línea y `\t`, una tabulación, útiles para dar formato a la salida. Los métodos `strip()`, `rstrip()` y `lstrip()` eliminan espacios en los extremos del texto.

En el código `print("Lista:\n\tpan\n\tleche")` se muestra una lista con sangrías. Luego `dato` guarda «ana» con dos espacios delante y uno detrás: `dato.strip()` quita los espacios sobrantes, mientras que `dato.rstrip()` solo elimina los del final. `len(dato)` cuenta también los espacios y da 6.

Un error frecuente es usar `strip` pensando que modifica la variable; en realidad devuelve una nueva cadena, por lo que debes asignarla si quieres conservar el resultado.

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
Cuando el texto contiene comillas, elige el tipo de comilla que no aparezca dentro o escápalas con `\`. Así evitas que Python confunda el inicio y el fin de la cadena.

El ejemplo muestra tres formas: usar comillas dobles para envolver un apóstrofe (`"O'Brien llegó"`), comillas simples para envolver comillas dobles (`'Dijo "ya voy" y salió'`) y escapar las dobles con `\"` (`"Dijo \"ya voy\"")`.

Olvidar escapar o mezclar tipos de comillas genera errores de sintaxis; revisa siempre que la cadena comience y termine con el mismo tipo de comilla.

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
Los índices permiten acceder a partes de una cadena. `texto[0]` devuelve el primer carácter; `texto[:3]` los tres primeros; `texto[-4:]` los últimos cuatro; y `texto[::-1]` invierte toda la cadena.

En el ejemplo `codigo = "PED-2026"` se imprimen: `codigo[0]` → P, `codigo[:3]` → PED, `codigo[-4:]` → 2026 y `codigo[::-1]` → 6202-DEP. Cada operación crea una nueva cadena sin alterar la original.

Un tropiezo común es olvidar que el índice final no se incluye; `[:3]` da los caracteres 0,1,2 pero no el 3, lo que a veces genera resultados inesperados.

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
`replace()` sustituye todas las apariciones de un subtexto, `split()` corta la cadena en una lista usando espacios u otro separador, y `join()` vuelve a unir una lista con el separador que elijas. `count()` indica cuántas veces aparece un subtexto.

El código `frase = "pan con miel"` muestra: `frase.replace("miel","queso")` → pan con queso; `frase.split()` → ['pan','con','miel']; `"-".join(["a","b","c"])` → a-b-c; y `frase.count("n")` → 2. Cada método devuelve un nuevo valor.

Un error típico es usar `replace` sin asignar el resultado, pensando que modifica la cadena original; recuerda guardar o imprimir el valor devuelto.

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
