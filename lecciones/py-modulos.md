## Tu código en varios archivos
Un módulo es un archivo `.py`. Con `import` usas lo que tiene, y lo llamas con el nombre del archivo delante. Aquí, cada `# archivo:` empieza uno nuevo.

```python
# archivo: cocina.py
def pizza(tamano, *extras):
    print(f"{tamano} cm con {', '.join(extras)}")

# archivo: main.py
import cocina

cocina.pizza(30, "ajo", "queso")
```
> 30 cm con ajo, queso

? ¿Por qué se escribe `cocina.pizza` y no solo `pizza`?
+ Porque `import cocina` trae el módulo entero, con su nombre
- Porque `pizza` es un método | Es una función común.
- Por estilo: las dos funcionan | `pizza` sola daría `NameError`.
= Así, dos módulos pueden tener funciones con el mismo nombre.

## Traer solo lo que usas
`from módulo import nombre` trae una función y la usas sin prefijo. Con `as` le pones otro nombre, para abreviar o para evitar un choque.

```python
# archivo: cocina.py
def pizza(tamano):
    return f"pizza de {tamano}"

# archivo: main.py
from cocina import pizza
from cocina import pizza as p
import cocina as c

print(pizza(20), p(25), c.pizza(30), sep="\n")
```
> pizza de 20
> pizza de 25
> pizza de 30

? ¿Qué problema tiene `from cocina import *`?
+ Trae todos los nombres, y pueden pisar los tuyos sin avisar
- Es más lento | La velocidad es la misma.
- No funciona con archivos propios | Funciona, pero no conviene.
= Además, quien lee no sabe de dónde salió cada nombre.

## La biblioteca estándar
Python viene con cientos de módulos listos. `random` da números al azar, `math` hace cuentas, `collections` tiene contadores.

```python
from collections import Counter
from math import sqrt
from random import choice, randint

print(sqrt(81))
print(Counter("banana").most_common(1))
dado = randint(1, 6)
print(1 <= dado <= 6)
print(choice(["a", "b"]) in "ab")
```
> 9.0
> [('a', 3)]
> True
> True

? ¿Qué números puede dar `randint(1, 6)`?
+ Del 1 al 6, con los dos incluidos
- Del 1 al 5 | A diferencia de `range`, `randint` incluye el final.
- Cualquiera entre 0 y 6 | Empieza en el primero que le das.
= Antes de escribir algo común, busca si ya existe.

## Ejecutar o importar
Al importar un archivo se ejecuta entero. Lo que solo debe pasar al ejecutarlo directamente va dentro de `if __name__ == "__main__":`.

```python
# archivo: saludos.py
def hola(nombre):
    return f"Hola, {nombre}"

if __name__ == "__main__":
    print("probando…", hola("yo"))

# archivo: main.py
import saludos

print(saludos.hola("Ana"))
```
> Hola, Ana

? ¿Por qué no aparece «probando…»?
+ Al importarlo, `__name__` vale `"saludos"`
- Porque está después de la función | El orden no importa aquí.
- Porque `import` no ejecuta nada | Sí ejecuta el archivo.
= Solo el archivo que ejecutas se llama `"__main__"`.

## Instalar lo que hicieron otros
Las librerías de terceros se instalan con `python -m pip install nombre`. Cada proyecto tiene las suyas en un entorno virtual: `python -m venv entorno`. En la app ya vienen las del curso.

```python fijo
# En la terminal de una computadora:
#   python -m venv entorno
#   source entorno/bin/activate
#   python -m pip install requests
#   python -m pip freeze > requirements.txt

# Y después, en tu programa:
import requests
```

? ¿Para qué sirve un entorno virtual?
+ Para que cada proyecto tenga sus propias versiones
- Para ejecutar Python más rápido | No cambia la velocidad.
- Para probar sin instalar Python | Necesita que esté instalado.
= La lista de lo instalado se guarda en `requirements.txt`.
