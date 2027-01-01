## Seguir después de un error
Un error es un objeto, una *excepción*. Con `try` intentas algo y con `except` dices qué hacer si falla, en lugar de que el programa se corte.

En el ejemplo se intenta dividir 5 entre 0 dentro de `try`. Cuando ocurre `ZeroDivisionError`, el bloque `except` imprime un mensaje y el programa continúa con `print("sigo")`.

Evita colocar código que dependa de la operación dentro del bloque `try`; colócalo en `else` o después del `except` para que se ejecute solo si no hubo error.

```python
try:
    print(5 / 0)
except ZeroDivisionError:
    print("No se puede dividir entre cero")
print("sigo")
```
> No se puede dividir entre cero
> sigo

? ¿Por qué escribir `except ZeroDivisionError` y no solo `except`?
+ Para no esconder otros errores que no esperabas
- Porque `except` solo no funciona | Funciona, y ese es el problema.
- Porque es más rápido | No cambia la velocidad.
= Un `except` sin nombre oculta hasta un error de escritura.

## Lo que va en else
En `try` pon solo la línea que puede fallar. Lo que depende de que haya salido bien va en `else`.

La función `dividir` intenta `a / b` dentro de `try`. Si no hay error, el bloque `else` devuelve el resultado; si hay `ZeroDivisionError`, devuelve "sin resultado".

Recuerda que el bloque `else` solo se ejecuta cuando no se lanza ninguna excepción; no lo uses para manejar errores.

```python
def dividir(a, b):
    try:
        resultado = a / b
    except ZeroDivisionError:
        return "sin resultado"
    else:
        return resultado

print(dividir(10, 4))
print(dividir(1, 0))
```
> 2.5
> sin resultado

? ¿Cuándo se ejecuta `else`?
+ Si el `try` no falló
- Si falló | Para eso está `except`.
- Siempre | Para eso está `finally`.
= `finally` se usa para limpiar, pase lo que pase.

## Archivos que no están
Si el archivo no existe, `open` da `FileNotFoundError`. Es normal: no depende de tu código, así que conviene tenerlo previsto.

La función `contar_palabras` abre el archivo en `try`. Si el archivo no se encuentra, el `except` imprime un mensaje; si se abre, el `else` muestra el número de palabras.

No olvides cerrar el archivo con `with`; así no tendrás que preocuparte por cerrarlo manualmente.

```python
def contar_palabras(nombre):
    try:
        with open(nombre, encoding="utf-8") as f:
            texto = f.read()
    except FileNotFoundError:
        print(f"No encuentro {nombre}.")
    else:
        print(nombre, len(texto.split()))

with open("cuento.txt", "w") as f:
    f.write("había una vez un pato")
for nombre in ["cuento.txt", "otro.txt"]:
    contar_palabras(nombre)
```
> cuento.txt 5
> No encuentro otro.txt.

? ¿Qué hace `"a  b c".split()`?
+ Da una lista con las palabras, sin contar los espacios de más
- Separa letra por letra | Para eso está `list()`.
- Da 4 partes | Sin argumentos, varios espacios cuentan como uno.
= Con `split(" ")` sí aparecería un texto vacío.

## Callar o avisar
`pass` no hace nada: sirve para dejar pasar un error a propósito. Úsalo solo si a quien usa el programa no le hace falta saberlo.

En el bucle se intenta convertir cada elemento de `datos` a entero. Cuando `int(d)` falla con `ValueError`, el bloque `except` simplemente `pass` y el bucle continúa.

Usar `pass` puede ocultar errores importantes; solo emplearlo cuando realmente quieres ignorar la excepción.

```python
datos = ["4", "x", "7"]
suma = 0
for d in datos:
    try:
        suma += int(d)
    except ValueError:
        pass
print(suma)
```
> 11

? Un pago no se pudo guardar. ¿Qué haces con el error?
+ Avisar: la persona cree que pagó
- `pass` | Nadie se enteraría.
- Reintentar para siempre | El programa quedaría colgado.
= Callar un error es una decisión, no un atajo.

## Lanzar tus propios errores
Con `raise` avisas que algo no está bien. Quien llamó decide qué hacer. `as` guarda el error para leer su mensaje, e `isinstance()` dice si un valor es de un tipo.

La función `retirar` valida `monto` y lanza `TypeError` o `ValueError` según sea necesario. En el bloque `try` se llama a `retirar`; si lanza `ValueError`, el `except` imprime el mensaje y luego se llama de nuevo con un valor válido.

No olvides que lanzar excepciones personalizadas ayuda a que el código que llama sepa exactamente qué salió mal y pueda reaccionar adecuadamente.

```python
def retirar(saldo, monto):
    if not isinstance(monto, int):
        raise TypeError("El monto debe ser un entero")
    if monto <= 0:
        raise ValueError("El monto debe ser positivo")
    if monto > saldo:
        raise ValueError("No alcanza")
    return saldo - monto

try:
    retirar(100, 500)
except ValueError as error:
    print("Error:", error)
print(retirar(100, 30))
```
> Error: No alcanza
> 70

? ¿Por qué no devolver `-1` cuando no alcanza?
+ Quien llama puede olvidarse de comprobarlo
- Porque `-1` no es un número | Lo es, y ahí está el riesgo: parece un saldo.
- Porque `return` no puede ir en un `if` | Sí puede.
= Una excepción no se puede ignorar sin querer.
