## Ponerle nombre a una tarea
Definir una función con `def` solo la declara; el cuerpo se ejecuta cuando la llamas. El texto entre triple comilla es el *docstring*, una breve descripción que ayuda a otros a entender su propósito.

En el ejemplo se declara `def saludar(usuario):` y dentro se escribe el docstring `"""Muestra un saludo simple."""`. Luego `print(f"Hola, {usuario.title()}")` muestra el saludo. Las llamadas `saludar("ana")` y `saludar("leo")` imprimen los mensajes.

Recuerda que el `def` no ejecuta nada; si omites los paréntesis al llamar la función, no verás salida.

```python
def saludar(usuario):
    """Muestra un saludo simple."""
    print(f"Hola, {usuario.title()}")

saludar("ana")
saludar("leo")
```
> Hola, Ana
> Hola, Leo

? En `def saludar(usuario)`, ¿qué es `usuario`?
+ El parámetro: el nombre de lo que va a recibir
- El argumento | Ese es el valor que pasas al llamar, como `"ana"`.
- Una variable de todo el programa | Solo existe dentro de la función.
= En la práctica mucha gente usa las dos palabras para lo mismo.

## El orden de los argumentos
Los argumentos posicionales se asignan según el orden en que aparecen. Cuando usas argumentos con nombre (`tipo="gato"`), el orden deja de importar y el código se vuelve más legible.

En el código `def mascota(tipo, nombre):` se imprimen los valores. Llamamos `mascota("gato", "Michi")` (posicional), `mascota(nombre="Rex", tipo="perro")` (nombrado) y `mascota("Michi", "gato")` (posicional invertido), obteniendo los tres resultados mostrados.

Un error frecuente es mezclar posición y nombre en un mismo llamado sin respetar el orden; coloca siempre primero los posicionales y después los nombrados.

```python
def mascota(tipo, nombre):
    print(f"Tengo un {tipo} llamado {nombre}")

mascota("gato", "Michi")
mascota(nombre="Rex", tipo="perro")
mascota("Michi", "gato")
```
> Tengo un gato llamado Michi
> Tengo un perro llamado Rex
> Tengo un Michi llamado gato

? La última línea da una frase rara. ¿Por qué no es un error?
+ Los dos son textos: Python no sabe qué quisiste decir
- Python los ordena solo | Los toma tal como van.
- Porque faltan los tipos | Los tipos no ayudarían: son iguales.
= Si dos parámetros se pueden confundir, pásalos con nombre.

## Valores por defecto
Un parámetro puede tener un valor por defecto, útil cuando no siempre se proporciona ese dato. Los parámetros con defecto deben ir después de los obligatorios.

La función `def mascota(nombre, tipo="perro"):` asigna `tipo` a "perro" si no se indica. Llamamos `mascota("Rex")` (usa el valor por defecto) y `mascota("Michi", "gato")` (sobrescribe). También se muestra `mascota(tipo="pez", nombre="Nemo")` usando nombres.

Al definir valores por defecto, evita colocar un parámetro con defecto antes de uno sin él; Python lanzaría un error de sintaxis.

```python
def mascota(nombre, tipo="perro"):
    print(f"{nombre} es un {tipo}")

mascota("Rex")
mascota("Michi", "gato")
mascota(tipo="pez", nombre="Nemo")
```
> Rex es un perro
> Michi es un gato
> Nemo es un pez

? ¿Cuál es correcta?
+ `def f(a, b=1):`
- `def f(a=1, b):` | El obligatorio tiene que ir antes.
- `def f(a, b==1):` | El valor por defecto lleva un solo `=`.
= En el parámetro no van espacios alrededor del `=`.

## Cuando faltan o sobran datos
Si llamas a una función sin los argumentos requeridos, Python lanza `TypeError` indicando cuál falta, lo que ayuda a depurar rápidamente.

En el ejemplo `def area(ancho, alto):` necesita dos valores. El bloque `try` llama `area(5)` y captura el error, imprimiendo `area() missing 1 required positional argument: 'alto'`. Después `area(5, 2)` devuelve 10.

No ignores los mensajes de error; leer el nombre del parámetro ausente te indica exactamente qué argumento debes proporcionar.

```python
def area(ancho, alto):
    return ancho * alto

try:
    area(5)
except TypeError as error:
    print(error)
print(area(5, 2))
```
> area() missing 1 required positional argument: 'alto'
> 10

? ¿Qué parte del mensaje te dice qué arreglar?
+ El nombre del parámetro que falta
- El número de línea | Te dice dónde, no qué.
- La palabra `TypeError` | Solo es la clase de error.
= Por eso conviene poner buenos nombres a los parámetros.

## El valor por defecto que se acumula
Los valores por defecto se evalúan una sola vez al crear la función. Si usas una lista mutable, todas las llamadas compartirán la misma lista, lo que suele ser inesperado.

Se muestra `def mal(x, lista=[]):` que acumula los valores y devuelve `[1, 2]` en ambas llamadas. En `def bien(x, lista=None):` se crea una nueva lista cuando `lista` es `None`, devolviendo `[1]` y `[2]` por separado.

Para evitar este comportamiento, siempre usa `None` como valor por defecto de objetos mutables y crea la lista dentro de la función.

```python
def mal(x, lista=[]):
    lista.append(x)
    return lista

def bien(x, lista=None):
    if lista is None:
        lista = []
    lista.append(x)
    return lista

print(mal(1), mal(2))
print(bien(1), bien(2))
```
> [1, 2] [1, 2]
> [1] [2]

? ¿Por qué `mal(1)` también muestra el 2?
+ Las dos llamadas devolvieron la misma lista
- `print` espera a que terminen | El orden no es el problema.
- `append` duplica | Agrega una sola vez.
= Con números y textos no pasa, porque no se modifican.
