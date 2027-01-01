## Un test para una función
Un test actúa como un inspector que revisa el trabajo de tu código. En `unittest` se escribe dentro de una clase que hereda de `TestCase`; cada método que empieza con `test_` es una prueba independiente. Así el framework sabe qué ejecutar y cómo reportar resultados.

El ejemplo importa `unittest` y define `nombre_completo`. La clase `Pruebas` contiene `test_nombre_y_apellido`, que llama a la función con "janis" y "joplin" y verifica con `self.assertEqual` que el resultado sea "Janis Joplin". Finalmente `unittest.main()` lanza la prueba.

Consejo: no olvides que el nombre del método debe comenzar con `test_`; de lo contrario no será detectado y la prueba quedará sin ejecutar.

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
Cuando una prueba falla, `F` indica el fallo y `E` un error inesperado. El punto `.` muestra una prueba exitosa. Así puedes identificar rápidamente qué caso no se comportó como esperabas.

En el código se define `doble` que suma 2. La clase `Pruebas` tiene dos métodos: `test_dos` espera que `doble(2)` sea 4 y `test_cinco` espera que `doble(5)` sea 10. Al ejecutar, `unittest.main(exit=False).result` captura el resultado y se imprime cuántas pruebas fallaron, mostrando "1 falló".

Error típico: escribir una expectativa equivocada en `assertEqual`. Verifica siempre el valor esperado antes de ejecutar la prueba para evitar falsos negativos.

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
Cada situación que quieras validar merece su propio test, con un nombre descriptivo que indique el caso (normal, límite, error). Añadir un test cuando arreglas un bug garantiza que no vuelva a aparecer.

El ejemplo muestra `nombre` que concatena partes del nombre. Se crean dos pruebas: `test_dos_partes` verifica "Ana Ruiz" y `test_con_segundo` verifica "Ana Sol Ruiz" cuando se pasa un segundo nombre. Ambas usan `self.assertEqual` para comparar resultados.

Tip: mantén los nombres de los tests claros, por ejemplo `test_con_segundo`; así quien lea el reporte entiende rápidamente qué caso está cubierto.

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
`assertEqual` compara igualdad, pero `unittest` ofrece muchos otros asertos: `assertTrue` comprueba que una expresión sea verdadera, `assertIn` verifica pertenencia a una colección, `assertIsNone` checa valores nulos y `assertRaises` espera una excepción concreta.

En el fragmento se define `dividir`. En `test_varios` se usan `assertIn` para buscar 3 en una lista, `assertTrue` para confirmar que "ana" está en minúsculas y `assertAlmostEqual` para comparar números flotantes con precisión de 3 decimales. En `test_cero` se usa `with self.assertRaises(ValueError)` para validar que dividir por cero lanza el error esperado.

Cuidado común: usar `assertEqual` para comparar flotantes puede fallar por redondeos; prefiere `assertAlmostEqual` o especifica `places` para evitar falsos fallos.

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
Cuando varias pruebas necesitan la misma configuración, `setUp()` se ejecuta antes de cada una, creando un entorno limpio y evitando código repetido. Cada test recibe objetos recién creados, garantizando independencia.

El código define la clase `Encuesta` y, en `setUp`, crea una instancia con la pregunta "¿Tu idioma?". `test_una` guarda "español" y verifica con `assertIn` que esté en la lista de respuestas. `test_empieza_vacia` comprueba que la lista de respuestas esté vacía al inicio.

Error frecuente: modificar el estado de un objeto en un test y esperar que persista en otro. Usa siempre `setUp` para reinstanciar objetos y mantener cada prueba aislada.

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
