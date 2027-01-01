## Un proyecto y sus apps
Django arma sitios web completos. Un *proyecto* es el sitio (`django-admin startproject config .`) y cada *app* es una parte (`python manage.py startapp diario`). En la app el proyecto ya está creado: tiene `config/` y `diario/`.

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
Cada clase que hereda de `models.Model` se convierte en una tabla, y cada atributo, en una columna. Django escribe el SQL. `__str__` dice cómo se muestra.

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
Cada vez que cambias un modelo hacen falta dos órdenes: `makemigrations` escribe el cambio en un archivo y `migrate` lo aplica a la base de datos.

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
Un tema tiene muchas entradas. `ForeignKey` guarda a cuál pertenece cada una, y `on_delete` dice qué pasa si ese tema se borra. Desde el tema llegas a las suyas con `entrada_set`.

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
`Modelo.objects` busca: `all()` da todos, `filter()` los que cumplen, `get()` uno solo y `order_by()` los ordena. Un guion delante invierte el orden. El *shell* de Django, `manage.py shell`, sirve para probarlo.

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
