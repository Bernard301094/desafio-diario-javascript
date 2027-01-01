## Preguntar a la persona
`input()` muestra un mensaje, espera a que alguien escriba y devuelve lo escrito. Siempre es un texto. Termina la pregunta con un espacio, para que la respuesta no quede pegada.

```python
nombre = input("¿Cómo te llamas? ")
print(f"Hola, {nombre.title()}")
```
< bernard
> ¿Cómo te llamas? bernard
> Hola, Bernard

? ¿De qué tipo es lo que devuelve `input()`?
+ Un texto, aunque escriban un número
- Un número, si escriben un número | Python no adivina: hay que convertirlo.
- Depende de la pregunta | El mensaje es solo para la persona.
= Aunque escriban 25, recibes `"25"`.

## Preguntas de varias líneas
Si el mensaje es largo, guárdalo primero en una variable. Con `+=` le agregas otra línea.

```python
mensaje = "Dinos quién eres y te saludamos."
mensaje += "\n¿Nombre? "
nombre = input(mensaje)
print(f"Hola, {nombre}")
```
< Eva
> Dinos quién eres y te saludamos.
> ¿Nombre? Eva
> Hola, Eva

? ¿Qué hace `mensaje += "x"`?
+ Agrega `"x"` al final del texto
- Reemplaza el texto por `"x"` | Eso hace `=` solo.
- Compara los dos textos | Comparar es `==`.
= Es lo mismo que `mensaje = mensaje + "x"`.

## Números escritos por alguien
Para hacer cuentas con lo que escribieron, conviértelo con `int()` o `float()`. El resto de dividir, `%`, dice si es par.

```python
altura = int(input("¿Cuánto mides, en cm? "))
if altura >= 120:
    print("Puedes subir.")
n = int(input("Un número: "))
print("par" if n % 2 == 0 else "impar")
```
< 150
< 7
> ¿Cuánto mides, en cm? 150
> Puedes subir.
> Un número: 7
> impar

? ¿Qué pasa con `edad = input("Edad: ")` y después `edad >= 18`?
+ `TypeError`: no se compara un texto con un número
- Siempre da verdadero | Ni siquiera llega a comparar.
- Python lo convierte solo | Hay que escribir `int(...)`.
= Convierte en cuanto lo recibes y te olvidas del problema.

## Insistir hasta que sirva
Si la persona escribe algo que no es un número, `int()` falla. Con un bucle y `try` se lo vuelves a preguntar.

```python
while True:
    texto = input("¿Cuántos? ")
    try:
        cuantos = int(texto)
        break
    except ValueError:
        print("Escribe solo un número.")
print("Reservo", cuantos)
```
< dos
< 2
> ¿Cuántos? dos
> Escribe solo un número.
> ¿Cuántos? 2
> Reservo 2

? ¿Cuándo termina ese bucle?
+ Cuando `int()` funciona y se llega al `break`
- Después del primer error | El `except` avisa y el bucle sigue.
- Nunca, por el `while True` | El `break` lo corta.
= Si `int()` falla, salta al `except` y el `break` no se ejecuta.
