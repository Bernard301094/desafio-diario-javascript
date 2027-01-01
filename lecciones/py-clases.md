## Un molde para objetos
Una clase describe cómo son y qué hacen los objetos de un tipo. `__init__` se ejecuta al crear cada uno, y `self` es el objeto mismo: ahí guarda sus datos.

```python
class Perro:
    """Un perro que sabe sentarse."""

    def __init__(self, nombre, edad):
        self.nombre = nombre
        self.edad = edad

    def sentarse(self):
        print(f"{self.nombre} se sienta")

willie = Perro("Willie", 6)
print(willie.edad)
willie.sentarse()
```
> 6
> Willie se sienta

? ¿Por qué al llamar `willie.sentarse()` no pasas `self`?
+ Python pasa el objeto solo
- Porque `self` es opcional | En la definición es obligatorio.
- Porque no usa datos | Sí usa `self.nombre`.
= `willie.sentarse()` equivale a `Perro.sentarse(willie)`.

## Cada objeto, sus datos
Con una misma clase creas los objetos que quieras. Cambiar uno no afecta a los demás.

```python
class Perro:
    def __init__(self, nombre):
        self.nombre = nombre

a = Perro("Willie")
b = Perro("Lucy")
a.nombre = "Rex"
print(a.nombre, b.nombre)
```
> Rex Lucy

? Dentro de un método escribes `nombre = "Rex"`. ¿Cambia el objeto?
+ No: es una variable del método, que desaparece al terminar
- Sí, es lo mismo que `self.nombre` | Sin `self` no toca el objeto.
- Da un error | Es válido, y por eso cuesta verlo.
= Los datos del objeto siempre llevan `self.` delante.

## Valores de partida
No todos los datos tienen que llegar de fuera: `__init__` puede dar un valor inicial a los que siempre empiezan igual.

```python
class Auto:
    def __init__(self, marca, anio):
        self.marca = marca
        self.anio = anio
        self.km = 0

    def describir(self):
        return f"{self.marca.title()} {self.anio}"

mio = Auto("audi", 2024)
print(mio.describir())
print(mio.km)
```
> Audi 2024
> 0

? ¿Cuántos datos hay que pasar para crear un `Auto`?
+ 2
- 3 | `km` empieza en 0 sin que lo pases.
- 4 | `self` lo pone Python.
= `Auto("audi", 2024)` alcanza.

## Cambiar datos con cuidado
Puedes cambiar un atributo directamente, pero un método puede comprobar antes que el cambio tenga sentido.

```python
class Auto:
    def __init__(self):
        self.km = 0

    def poner_km(self, km):
        if km < self.km:
            print("No se puede bajar el cuentakilómetros")
        else:
            self.km = km

    def sumar_km(self, km):
        self.km += km

mio = Auto()
mio.poner_km(500)
mio.sumar_km(100)
mio.poner_km(50)
print(mio.km)
```
> No se puede bajar el cuentakilómetros
> 600

? ¿Impide esto que alguien escriba `mio.km = 0`?
+ No: en Python es un acuerdo, no un candado
- Sí, el método lo protege | El atributo sigue siendo accesible.
- Solo desde otro archivo | Da igual desde dónde.
= Un guion bajo delante, `_km`, avisa que no se toque desde fuera.

## Que se muestre bien
Si imprimes un objeto, sale algo como `<Auto object at 0x…>`. Con `__str__` decides qué texto mostrar.

```python
class Libro:
    def __init__(self, titulo, paginas):
        self.titulo = titulo
        self.paginas = paginas

    def __str__(self):
        return f"{self.titulo} ({self.paginas} págs.)"

print(Libro("Rayuela", 600))
```
> Rayuela (600 págs.)

? ¿Qué tiene que hacer `__str__`?
+ Devolver un texto
- Imprimirlo | De eso se ocupa `print`.
- Devolver el objeto | Daría `TypeError`.
= Los nombres con dos guiones a cada lado los llama Python, no tú.
