## Un molde para objetos
Una clase es como un plano que indica cómo construir un objeto y qué puede hacer. `__init__` se ejecuta cada vez que creas un nuevo objeto y `self` es la referencia a ese objeto, donde se guardan sus datos.

En el ejemplo se define la clase `Perro` con un constructor que recibe `nombre` y `edad`. Al crear `willie = Perro("Willie", 6)` se asignan esos valores a `self.nombre` y `self.edad`. Luego `willie.sentarse()` imprime "Willie se sienta".

Evita confundir `self` con una variable global; siempre debe ser el primer parámetro de los métodos de instancia para acceder a los atributos del objeto.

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
Con una misma clase puedes crear tantos objetos como quieras, y cada uno mantiene sus propios datos. Cambiar el atributo de uno no afecta a los demás.

En el segundo ejemplo se crean `a` y `b` con nombres distintos. Al cambiar `a.nombre` a "Rex" y luego imprimir ambos, se muestra "Rex Lucy", demostrando que los objetos son independientes.

Un error común es usar un atributo compartido por referencia, como una lista definida fuera del constructor; eso provocará que todos los objetos compartan la misma lista.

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
Los constructores pueden asignar valores por defecto a atributos que siempre deben comenzar igual, sin necesidad de que el usuario los proporcione.

En el tercer ejemplo la clase `Auto` inicializa `km` a 0 dentro de `__init__`. Al crear `mio = Auto("audi", 2024)` y llamar a `describir()`, se obtiene "Audi 2024" y el kilometraje inicial es 0.

Recuerda que los valores por defecto se definen dentro del método `__init__`; si los colocas fuera, serán compartidos por todas las instancias.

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
Puedes modificar atributos directamente, pero a veces es mejor usar métodos que validen el cambio antes de aplicarlo.

En el cuarto ejemplo el método `poner_km` impide bajar el kilometraje y `sumar_km` incrementa el valor. Al intentar poner 50 después de 600, se muestra el mensaje de error y el kilometraje permanece 600.

Un error frecuente es olvidar que `self.km` se actualiza dentro del método; si lo cambias fuera sin usar el método, la validación no se aplica.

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
Al imprimir un objeto sin definir `__str__`, Python muestra una dirección de memoria. Definir `__str__` permite personalizar la representación textual.

El ejemplo crea la clase `Libro` con `__str__` que devuelve "{titulo} ({paginas} págs.)". Al imprimir `Libro("Rayuela", 600)` se muestra "Rayuela (600 págs.)".

No confundir `__repr__` con `__str__`; `__repr__` es para depuración y debe ser un texto que recree el objeto, mientras que `__str__` es para usuarios finales.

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
