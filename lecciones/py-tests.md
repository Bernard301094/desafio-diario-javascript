## Un test para una función
Un test es código que comprueba otro código. Con `unittest` se escriben en una clase que hereda de `TestCase`, y cada método que empieza con `test_` es una prueba.

```python
import unittest

def nombre_completo(nombre, apellido):
    return f"{nombre} {apellido}".title()

class Pruebas(unittest.TestCase):
    def test_nombre_y_apellido(self):
        r = nombre_completo("janis", "joplin")
        self.assertEqual(r, "Janis Joplin")

unittest.main()
```
> .
> ----------------------------------------------------------------------
> Ran 1 test in 0.000s
> 
> OK

? Escribes un método `comprobar_nombre`. ¿Se ejecuta?
+ No: su nombre no empieza con `test_`
- Sí, todos los de la clase | Solo los que empiezan con `test_`.
- Solo si lo llamas `test` | Alcanza con que empiece así.
= Así puedes tener métodos de ayuda que no son pruebas.

## Un test que falla
Un punto es un test que pasó, `F` es uno que falló y `E`, uno que dio un error. Debajo se ve qué se esperaba y qué salió.

```python
import unittest

def doble(n):
    return n + 2

class Pruebas(unittest.TestCase):
    def test_dos(self):
        self.assertEqual(doble(2), 4)

    def test_cinco(self):
        self.assertEqual(doble(5), 10)

resultado = unittest.main(exit=False).result
print(len(resultado.failures), "falló")
```
> F.
> ======================================================================
> FAIL: test_cinco (__main__.Pruebas.test_cinco)
> ----------------------------------------------------------------------
> Traceback (most recent call last):
>   File "/home/curso/main.py", line 11, in test_cinco
>     self.assertEqual(doble(5), 10)
>     ~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^
> AssertionError: 7 != 10
> 
> ----------------------------------------------------------------------
> Ran 2 tests in 0.000s
> 
> FAILED (failures=1)
> 1 falló

? Un test que antes pasaba ahora falla. ¿Qué cambias?
+ La función que acabas de tocar
- El test, para que pase | Dejaría de avisarte del problema.
- Los dos | No sabrías cuál estaba bien.
= Solo se cambia el test si cambió lo que la función tiene que hacer.

## Agregar casos
Un test por cada situación, con un nombre que la describa: el caso normal, los límites y lo raro. Cuando arregles un error, agrega un test que lo habría detectado.

```python
import unittest

def nombre(primero, apellido, segundo=""):
    partes = [primero, segundo, apellido]
    return " ".join(p for p in partes if p).title()

class Pruebas(unittest.TestCase):
    def test_dos_partes(self):
        self.assertEqual(nombre("ana", "ruiz"), "Ana Ruiz")

    def test_con_segundo(self):
        r = nombre("ana", "ruiz", "sol")
        self.assertEqual(r, "Ana Sol Ruiz")

unittest.main()
```
> ..
> ----------------------------------------------------------------------
> Ran 2 tests in 0.000s
> 
> OK

? ¿Cuál es el mejor nombre?
+ `test_lista_vacia_da_cero`
- `test_2` | Cuando falle, no dirá qué se rompió.
- `test_todo` | Un test que prueba todo no dice dónde está el problema.
= El nombre es lo primero que lees cuando algo se rompe.

## Formas de comprobar
`assertEqual` compara. También hay `assertTrue`, `assertIn`, `assertIsNone` y `assertRaises`, que pasa si se lanza el error que esperas.

```python
import unittest

def dividir(a, b):
    if b == 0:
        raise ValueError("b no puede ser 0")
    return a / b

class Pruebas(unittest.TestCase):
    def test_varios(self):
        self.assertIn(3, [1, 2, 3])
        self.assertTrue("ana".islower())
        self.assertAlmostEqual(dividir(1, 3), 0.333, places=3)

    def test_cero(self):
        with self.assertRaises(ValueError):
            dividir(1, 0)

unittest.main()
```
> ..
> ----------------------------------------------------------------------
> Ran 2 tests in 0.000s
> 
> OK

? ¿Por qué `assertAlmostEqual` y no `assertEqual` con decimales?
+ `0.1 + 0.2` no es exactamente `0.3`
- Es más rápido | La diferencia es de precisión.
- `assertEqual` no acepta decimales | Los acepta, pero exige que sean idénticos.
= `places` dice cuántos decimales tienen que coincidir.

## Probar una clase
Para no repetir la preparación, `setUp()` se ejecuta antes de cada test y crea lo que todos necesitan. Cada test empieza con objetos nuevos.

```python
import unittest

class Encuesta:
    def __init__(self, pregunta):
        self.pregunta = pregunta
        self.respuestas = []

    def guardar(self, respuesta):
        self.respuestas.append(respuesta)

class Pruebas(unittest.TestCase):
    def setUp(self):
        self.encuesta = Encuesta("¿Tu idioma?")

    def test_una(self):
        self.encuesta.guardar("español")
        self.assertIn("español", self.encuesta.respuestas)

    def test_empieza_vacia(self):
        self.assertEqual(self.encuesta.respuestas, [])

unittest.main()
```
> ..
> ----------------------------------------------------------------------
> Ran 2 tests in 0.000s
> 
> OK

? `test_una` guarda una respuesta. ¿Afecta a `test_empieza_vacia`?
+ No: cada test recibe una encuesta nueva
- Sí, si se ejecuta antes | `setUp` se repite antes de cada uno.
- Sí, comparten `self` | Cada test tiene su propio objeto.
= Un test nunca debe depender de otro.
