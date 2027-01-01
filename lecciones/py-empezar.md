## Tu primer programa
Un programa de Python se comporta como una receta: cada instrucción se sigue en orden, una tras otra. La función `print()` actúa como el chef que muestra el resultado de cada paso en la pantalla.

El ejemplo contiene tres llamadas a `print`. La primera muestra la cadena literal "Hola, mundo", la segunda imprime otro texto y la tercera evalúa la expresión `2 + 3`, cuyo resultado 5 se muestra en la salida.

Recuerda cerrar siempre las comillas y usar paréntesis; un error típico es olvidar el paréntesis de `print` en versiones modernas, lo que genera un `SyntaxError`.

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
Cuando el código falla, Python detiene la ejecución y genera un *traceback* que indica el tipo de error y la línea donde ocurrió. Es como leer el informe de un accidente para entender la causa.

En el ejemplo se intenta imprimir la variable `mensage`, que no está definida. El `try...except` captura el `NameError` y muestra su mensaje, permitiendo que el programa continúe y ejecute la última línea `print("después")`.

Un error frecuente es escribir mal el nombre de una variable; usar `try...except` solo para depurar y no como solución permanente, ya que ocultar errores puede esconder problemas reales.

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
Los comentarios son notas para quien lee el código; todo lo que sigue a `#` es ignorado por Python. Sirven para explicar la intención detrás de una decisión, no para repetir lo que ya se ve.

En el fragmento, el comentario explica la regla de envío gratuito. Luego se asigna `total = 64` y se usa una expresión condicional `0 if total >= 50 else 6` para calcular `envio`. El `print(envio)` muestra `0`.

Evita comentarios redundantes como `# suma dos números` justo antes de `a = 2 + 3`; en su lugar, describe por qué se elige esa lógica o qué representa cada variable.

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
La terminal es la ventana donde le das órdenes al sistema. Escribir `python archivo.py` ejecuta el archivo completo, mientras que solo `python` abre un intérprete interactivo para probar líneas sueltas, que se cierra con `exit()`.

El código importa el módulo `sys` y muestra dos valores: `sys.version_info.major` indica la versión mayor de Python (3) y la comparación `sys.version_info >= (3, 10)` devuelve `True` si la versión es al menos 3.10.

Al ejecutar desde la terminal, verifica que estés en la carpeta correcta; un error típico es lanzar `python` sin especificar el archivo y pensar que el script se ejecutó.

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
`import this` revela el Zen de Python, una lista de principios que guían su diseño: claridad, simplicidad y una única forma obvia de hacer las cosas. Estos valores ayudan a escribir código legible y mantenible.

En el ejemplo se crea la lista `numeros = [4, 8, 15]` y, usando la función incorporada `sum`, se calcula su total, que `print(total)` muestra como `27`. La intención es demostrar una solución directa y fácil de entender.

No compliques operaciones simples con bucles innecesarios; confiar en funciones built‑in como `sum` suele ser más claro y rápido.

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
Cuando el código no funciona, describir el problema en una frase y aislar la parte fallida en un pequeño script ayuda a encontrar la solución. Herramientas como `help()` y `dir()` proporcionan información interna de Python.

El ejemplo usa una comprensión de lista para filtrar los nombres de métodos del tipo cadena que contienen la subcadena "case". El resultado `['casefold', 'swapcase']` se imprime, mostrando cómo explorar atributos dinámicamente.

Un error común es usar `dir("")` sin comprender que devuelve todos los atributos del objeto; filtrar correctamente evita listas largas y confusión.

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
