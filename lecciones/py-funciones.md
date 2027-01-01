## Ponerle nombre a una tarea
`def` define una función; no la ejecuta hasta que la llamas. El texto entre tres comillas, el *docstring*, dice qué hace.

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
Los argumentos posicionales se reparten en orden. Con nombre, `tipo="gato"`, el orden ya no importa y se lee mejor.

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
Un parámetro puede traer un valor por si no lo pasas. Los que lo tienen van después de los que no.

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
Si no pasas lo que la función necesita, Python da `TypeError` y dice qué parámetro falta.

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
Cuidado: el valor por defecto se crea una sola vez. Si es una lista, todas las llamadas comparten la misma. Usa `None` y crea la lista en la función.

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
