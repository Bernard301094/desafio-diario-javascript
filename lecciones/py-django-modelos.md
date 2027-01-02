## Un proyecto y sus apps
Un proyecto funciona como el plano general de una casa y cada app es una habitación con su propia función; Django crea la carpeta `config/` con la configuración global mediante `django-admin startproject` y la app `diario/` con `python manage.py startapp`. El código muestra cómo leer `settings.ROOT_URLCONF`, verificar que `diario` está en `settings.INSTALLED_APPS` y obtener el motor de base de datos (`sqlite3`).

Al ejecutar ese fragmento la salida confirma que el proyecto usa `config.urls`, que la app está registrada (`True`) y que el motor es `sqlite3`. Imprimir estos valores mientras configuras el proyecto ayuda a detectar errores de configuración antes de avanzar.

Un error típico es olvidar añadir la app al listado `INSTALLED_APPS`; en ese caso `print("diario" in settings.INSTALLED_APPS)` devolvería `False` y las migraciones no se generarían. Revisa siempre que la app aparezca en la configuración.

```python django
from django.conf import settings

print(settings.ROOT_URLCONF)
print("diario" in settings.INSTALLED_APPS)
print(settings.DATABASES["default"]["ENGINE"].split(".")[-1])
```
> config.urls
> True
> sqlite3

? Creas una app y Django no la ve. ¿Qué falta?
+ Agregarla a `INSTALLED_APPS`
- Reinstalar Django | Ya está instalado.
- Crear otra base de datos | Todas las apps usan la misma.
= Está en `settings.py`, el archivo de ajustes del proyecto.

## Un modelo es una tabla
Cada clase que hereda de `models.Model` se convierte en una tabla de la base de datos y cada atributo en una columna; Django genera el SQL necesario sin que lo escribas. El método `__str__` define cómo se muestra la instancia en texto, facilitando la depuración.

El ejemplo crea la tabla `Tema` con campos `texto` y `creado`, inserta un registro con `Tema.objects.create(texto="Ajedrez")` y luego lo recupera con `get(id=1)`. Al imprimir la instancia se muestra `Ajedrez` y la comprobación `tema.creado is not None` devuelve `True`.

Un error frecuente es olvidar ejecutar `python manage.py makemigrations` y `migrate` antes de usar el modelo; sin la tabla, al intentar crear un objeto se producirá `OperationalError`. Asegúrate de aplicar las migraciones primero.

```python django
# archivo: diario/models.py
from django.db import models

class Tema(models.Model):
    texto = models.CharField(max_length=200)
    creado = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.texto

# archivo: main.py
from diario.models import Tema

Tema.objects.create(texto="Ajedrez")
tema = Tema.objects.get(id=1)
print(tema)
print(tema.creado is not None)
```
> Ajedrez
> True

? ¿Qué hace `auto_now_add=True`?
+ Pone la fecha y la hora al crear el registro
- Las actualiza en cada cambio | Eso hace `auto_now`.
- Las pide a la persona | Nadie tiene que escribirlas.
= También existen `TextField`, sin límite de largo, `IntegerField` y `BooleanField`.

## Cuando cambia un modelo
Cuando modificas la definición de un modelo, Django necesita dos pasos: `makemigrations` genera un archivo que describe el cambio y `migrate` lo aplica a la base de datos, actualizando la estructura de la tabla.

El código llama a `call_command("makemigrations", "diario", verbosity=0)` y luego verifica que el archivo `diario/migrations/0001_initial.py` exista y contenga la cadena `CreateModel`, lo que indica que la migración se creó correctamente.

Un error común es ejecutar solo `makemigrations` sin `migrate`; la migración quedará registrada pero la base de datos no cambiará, provocando errores al acceder a los campos nuevos. Siempre ejecuta ambos comandos en orden.

```python django
# archivo: diario/models.py
from django.db import models

class Tema(models.Model):
    texto = models.CharField(max_length=200)

# archivo: main.py
from django.core.management import call_command
from pathlib import Path

call_command("makemigrations", "diario", verbosity=0)
archivo = Path("diario/migrations/0001_initial.py")
print(archivo.exists())
print("CreateModel" in archivo.read_text())
```
> True
> True

? Agregas un campo y ejecutas solo `makemigrations`. ¿Qué pasa al usarlo?
+ Error: la tabla todavía no tiene esa columna
- Funciona | Falta aplicar el cambio.
- Se borran los datos | No se tocó la base.
= `makemigrations` es el plan; `migrate`, la obra.

## Relacionar dos modelos
`ForeignKey` establece una relación de uno a muchos entre dos modelos; el campo guarda la referencia al registro padre y `on_delete=models.CASCADE` indica que al borrar el padre se eliminen sus hijos. Django crea automáticamente el atributo inverso `entrada_set` para acceder a las entradas de un tema.

En el ejemplo se crea un `Tema` llamado "Ajedrez" y dos `Entrada` vinculadas, una mediante `Entrada.objects.create` y otra usando el acceso inverso `ajedrez.entrada_set.create`. Al contar `ajedrez.entrada_set.count()` se obtienen 2 entradas; después de `ajedrez.delete()` todas desaparecen, dejando 0 en la tabla `Entrada`.

Un error típico es usar `on_delete=models.PROTECT` sin comprender que impide borrar el registro padre, lo que puede bloquear operaciones de eliminación. Elige la estrategia de borrado que mejor se ajuste a tu lógica de negocio.

```python django
# archivo: diario/models.py
from django.db import models

class Tema(models.Model):
    texto = models.CharField(max_length=200)

class Entrada(models.Model):
    tema = models.ForeignKey(Tema, on_delete=models.CASCADE)
    texto = models.TextField()

    class Meta:
        verbose_name_plural = "entradas"

# archivo: main.py
from diario.models import Entrada, Tema

ajedrez = Tema.objects.create(texto="Ajedrez")
Entrada.objects.create(tema=ajedrez, texto="Aperturas")
ajedrez.entrada_set.create(texto="Finales")
print(ajedrez.entrada_set.count())
ajedrez.delete()
print(Entrada.objects.count())
```
> 2
> 0

? ¿Qué hace `CASCADE`?
+ Al borrar el tema, borra también sus entradas
- Impide borrar el tema | Eso hace `PROTECT`.
- Las deja sin tema | Eso hace `SET_NULL`.
= Elige pensando en qué esperaría quien lo borra.

## Consultar
`Modelo.objects` ofrece métodos de consulta: `all()` devuelve todos los registros, `filter()` selecciona los que cumplen condiciones, `get()` busca uno único y `order_by()` define el orden; anteponer `-` invierte la dirección. El shell de Django (`manage.py shell`) permite probar estas consultas interactivamente.

El fragmento crea tres libros, filtra los que tienen más de 100 páginas y los ordena descendente por `paginas`, mostrando `['Rayuela', 'Ficciones']`. Luego cuenta cuántos títulos empiezan con "A" (resultado 1) y maneja la excepción `DoesNotExist` al buscar "Ulises", imprimiendo "no está".

Un error frecuente es usar `filter()` cuando esperas un único registro y luego acceder a atributos directamente, porque devuelve un conjunto de resultados y no un objeto, y eso da `AttributeError`. Usa `get()` cuando sabes que solo habrá un resultado y captura `DoesNotExist` para evitar fallos.

```python django
# archivo: diario/models.py
from django.db import models

class Libro(models.Model):
    titulo = models.CharField(max_length=100)
    paginas = models.IntegerField()

# archivo: main.py
from diario.models import Libro

for t, p in [("Rayuela", 600), ("Aura", 60), ("Ficciones", 200)]:
    Libro.objects.create(titulo=t, paginas=p)

largos = Libro.objects.filter(paginas__gt=100)
print([l.titulo for l in largos.order_by("-paginas")])
print(Libro.objects.filter(titulo__startswith="A").count())
try:
    Libro.objects.get(titulo="Ulises")
except Libro.DoesNotExist:
    print("no está")
```
> ['Rayuela', 'Ficciones']
> 1
> no está

? ¿Qué significa `paginas__gt=100`?
+ Más de 100 páginas
- Exactamente 100 | Eso es `paginas=100`.
- 100 o más | Eso es `paginas__gte`.
= Con dos guiones bajos se agrega la comparación.
