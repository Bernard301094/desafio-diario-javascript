## Tu código en varios archivos
Un módulo es simplemente un archivo con extensión `.py`. Cuando escribes `import cocina`, Python busca `cocina.py` y ejecuta todo su contenido, pero para usar sus funciones debes anteponer el nombre del módulo, como `cocina.pizza`. Así puedes separar la lógica de la pizza en un archivo y llamarla desde otro.

En el ejemplo, `cocina.py` define `pizza(tamano, *extras)` que imprime el tamaño y los extras. En `main.py` importamos `cocina` y luego llamamos `cocina.pizza(30, "ajo", "queso")`, lo que produce la salida `30 cm con ajo, queso`.

Recuerda que el nombre del módulo debe coincidir con el nombre del archivo sin la extensión. Si cambias el nombre del archivo, también cambia el prefijo que usas al llamar a sus funciones.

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
Al usar `from cocina import pizza`, puedes llamar a la función directamente sin el prefijo del módulo. Si quieres un nombre más corto o evitar conflictos, puedes renombrarla con `as`, por ejemplo `from cocina import pizza as p`. También puedes importar el módulo completo con un alias, como `import cocina as c`.

El código muestra tres formas de importar: `pizza` directamente, `p` como alias de `pizza`, y `c` como alias del módulo completo. Luego se imprimen las llamadas: `pizza(20)`, `p(25)`, y `c.pizza(30)`, produciendo las líneas `pizza de 20`, `pizza de 25`, y `pizza de 30`.

Evita usar el mismo nombre para una función y un módulo; eso puede causar confusión al referenciar `pizza` en lugar de `c.pizza`.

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
Python incluye muchos módulos listos para usar. `random` genera números aleatorios, `math` ofrece funciones matemáticas y `collections` contiene contadores y otras estructuras útiles. Importar solo lo que necesitas hace el código más claro y rápido.

El ejemplo importa `Counter` de `collections`, `sqrt` de `math` y `choice`, `randint` de `random`. Luego se calcula la raíz cuadrada de 81, se cuenta la letra más frecuente en "banana", se genera un dado y se verifica que esté entre 1 y 6, y se comprueba que la elección esté en "ab". La salida muestra `9.0`, `['a', 3]`, `True` y `True`.

Un error común es usar `import *`, que trae todo el módulo y puede sobreescribir nombres. Es mejor importar solo lo que necesitas.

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
Cuando importas un archivo, Python ejecuta todo su código. Para que algo solo se ejecute cuando el archivo se corre directamente, colócalo dentro de `if __name__ == "__main__":`. Así evita que se ejecute código de prueba al importar el módulo.

En `saludos.py` la función `hola` se define y luego, dentro del bloque `if __name__ == "__main__":`, se imprime una prueba. Al importar `saludos` en `main.py`, solo se ejecuta la definición, y luego se llama a `saludos.hola("Ana")`, mostrando `Hola, Ana`.

No olvides que el bloque `if __name__ == "__main__":` debe estar al final del archivo para que el código de prueba no se ejecute al importar.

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
Para usar librerías externas, primero instálalas con `python -m pip install nombre`. Es recomendable crear un entorno virtual con `python -m venv entorno` y activarlo antes de instalar. En la app, las dependencias ya están preinstaladas.

El bloque de código muestra los comandos de terminal: crear el entorno, activarlo, instalar `requests` y generar un `requirements.txt`. Luego, en el programa, simplemente `import requests` funciona porque la librería está instalada en el entorno.

Un error frecuente es olvidar activar el entorno virtual antes de instalar o ejecutar el script, lo que hace que Python no encuentre la librería instalada.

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
