## Tu primer programa
Un programa de Python es un archivo `.py` que se ejecuta de arriba abajo, una línea cada vez. `print()` muestra lo que le des.

```python
print("Hola, mundo")
print("Python ejecuta línea por línea")
print(2 + 3)
```
> Hola, mundo
> Python ejecuta línea por línea
> 5

? ¿En qué orden se ejecutan las líneas?
+ De arriba abajo
- Todas a la vez | Una termina antes de que empiece la siguiente.
- Primero las más cortas | El largo no importa.
= Por eso un nombre tiene que existir antes de la línea que lo usa.

## Leer un error
Cuando algo falla, Python se detiene y escribe un *traceback*. Empieza por el final: ahí está el tipo de error y su motivo. Después busca el número de línea.

```python
print("antes")
try:
    print(mensage)
except NameError as error:
    print(error)
print("después")
```
> antes
> name 'mensage' is not defined
> después

? El error dice `NameError: name 'totl' is not defined`. ¿Qué revisas primero?
+ Si escribiste bien el nombre
- Si falta instalar Python | Si no estuviera instalado, no habría ningún mensaje.
- Si sobra un `print` | Un `print` de más no da este error.
= Casi siempre es una letra cambiada, o la línea que crea el nombre está más abajo.

## Comentarios que ayudan
Lo que va después de `#` es para las personas: Python lo ignora. Explica por qué haces algo, no lo que ya se lee en el código.

```python
# El envío es gratis desde 50: lo pidió ventas.
total = 64
envio = 0 if total >= 50 else 6
print(envio)
```
> 0

? ¿Cuál es el comentario más útil?
+ `# El banco rechaza montos con más de dos decimales`
- `# Suma uno a n` | Eso ya se lee en `n = n + 1`.
- `# Código importante` | No dice qué ni por qué.
= Dentro de seis meses vas a recordar el código, pero no el motivo.

## El programa y la terminal
En una computadora se escribe `python archivo.py` en la terminal. Si escribes solo `python`, se abre una sesión para probar líneas sueltas, y se sale con `exit()`. Aquí el botón Ejecutar hace lo primero.

```python
import sys

print(sys.version_info.major)
print(sys.version_info >= (3, 10))
```
> 3
> True

? Un tutorial usa `print "hola"`, sin paréntesis. ¿Qué pasa?
+ Es de Python 2, que ya no se usa
- Es un atajo de Python 3 | En Python 3 los paréntesis son obligatorios.
- Funciona si hay un solo texto | Da un error de sintaxis siempre.
= Si ves `raw_input` o `print` sin paréntesis, busca un tutorial más nuevo.

## La filosofía de Python
`import this` muestra veinte ideas que guían el lenguaje. Las más prácticas: lo simple es mejor que lo complejo, la legibilidad cuenta, y debería haber una forma obvia de hacer cada cosa.

```python
numeros = [4, 8, 15]

# Se entiende a la primera:
total = sum(numeros)
print(total)
```
> 27

? Tienes dos soluciones que funcionan. ¿Cuál eliges?
+ La que otra persona entienda antes
- La más corta siempre | Una línea que cuesta leer sale cara.
- La que usa más funciones avanzadas | Lo avanzado no es una meta.
= El código se escribe una vez y se lee muchas.

## Cuando te trabas
Un método que funciona: di en una frase qué querías y qué pasó, aísla la parte que falla en un programa de cinco líneas, y busca el texto exacto del error. `help()` y `dir()` también responden desde el propio Python.

```python
metodos = [m for m in dir("") if "case" in m]
print(metodos)
```
> ['casefold', 'swapcase']

? Vas a pedir ayuda en un foro. ¿Qué incluyes?
+ Un ejemplo corto que falla, lo que esperabas y el error completo
- Todo el proyecto | Nadie lee mil líneas para encontrar una.
- Solo «no funciona» | Nadie puede adivinar qué pasó.
= Muchas veces, al preparar el ejemplo corto, encuentras el error tú.
