## Preguntar a la persona
La función `input()` es como una conversación: el programa dice algo y espera a que la otra persona responda. Siempre devuelve una cadena de caracteres, aunque la respuesta sea un número, por eso se menciona que siempre es texto. Es importante terminar el mensaje con un espacio para que la respuesta no quede pegada al texto.

En el ejemplo se guarda la respuesta en la variable `nombre` usando `input("¿Cómo te llamas? ")`. Luego se muestra `Hola, Bernard` con `print(f"Hola, {nombre.title()}")`, que capitaliza la primera letra. El flujo es preguntar, leer y saludar.

Un error frecuente es olvidar el espacio al final del mensaje; la respuesta quedará unida al texto y será difícil de leer. También recuerda que `input()` nunca devuelve un número directamente, siempre es texto.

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
Cuando el mensaje que se muestra es largo, es más claro guardarlo primero en una variable y luego ampliarlo. Con `+=` se concatena otra cadena, añadiendo incluso saltos de línea `\n` para que aparezca en la siguiente línea.

El código crea `mensaje` con la primera frase y le agrega `"\n¿Nombre? "`. Luego `input(mensaje)` muestra ambas líneas y guarda la respuesta en `nombre`. Finalmente `print(f"Hola, {nombre}")` muestra el saludo.

Cuidado al olvidar el `\n` al concatenar; sin él todo quedará en una sola línea. También verifica que la variable `mensaje` se use siempre en `input`, no en `print`, para que la pregunta aparezca correctamente.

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
Para usar los datos numéricos ingresados, hay que convertir la cadena a un tipo numérico con `int()` o `float()`. Después de la conversión ya puedes comparar o hacer operaciones, como verificar si un número es par con el operador módulo `%`.

En el ejemplo se pide la altura y se convierte con `int(input(...))`. Si la altura es mayor o igual a 120, se imprime "Puedes subir.". Luego se lee otro número y se muestra "par" o "impar" según `n % 2 == 0`. Todo funciona porque la entrada se transformó a entero.

Un error típico es intentar usar `int()` con texto que no sea número; provocará una excepción. Además, recuerda que `%` devuelve el resto de la división, útil para saber si un número es par o impar.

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
Si el usuario escribe algo que no se puede convertir a número, `int()` lanzará una excepción `ValueError`. Con un bucle `while True` y un bloque `try/except` puedes volver a preguntar hasta que la entrada sea válida.

El código pide "¿Cuántos? " y guarda la respuesta en `texto`. Dentro del `try` intenta `int(texto)`. Si funciona, rompe el bucle con `break`; si falla, el `except` muestra "Escribe solo un número." y el bucle continúa. Finalmente se imprime la cantidad reservada.

No olvides colocar `break` dentro del `try` después de la conversión exitosa; de lo contrario el bucle nunca terminaría. También es importante capturar `ValueError`, no cualquier excepción, para no ocultar otros errores.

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
