## De una dirección a una función
Una URL es como la dirección de tu casa: indica dónde llegar. En Django, el archivo `urls.py` guarda esas direcciones y les asigna un nombre con `name` para poder referirse a ellas sin escribir la ruta completa.

En el ejemplo se define la vista `inicio` que devuelve un `HttpResponse` con un `<h1>`. En `config/urls.py` se enlaza la ruta vacía `""` con esa vista y se le da el nombre `inicio`. El script `main.py` llama a `ver('/')` y muestra el código 200, mientras que `ver('/otra/')` devuelve 404 porque no hay ruta definida.

Tip: nunca olvides importar la vista y pasarla como referencia, no como cadena. Un error típico es escribir `path('', 'inicio')` en lugar de `path('', views.inicio)`, lo que produce un error de importación.

```python django
# archivo: diario/views.py
from django.http import HttpResponse

def inicio(request):
    return HttpResponse("<h1>Mi diario</h1>")

# archivo: config/urls.py
from django.urls import path
from diario import views

urlpatterns = [path("", views.inicio, name="inicio")]

# archivo: main.py
from compila import ver

r = ver("/")
print(r.status_code)
print(ver("/otra/").status_code)
```
> [página /: 200]
> 200
> [página /otra/: 404]
> 404

? ¿Qué recibe siempre una vista?
+ El pedido, `request`
- La plantilla | La elige la propia vista.
- La base de datos | Se usa a través de los modelos.
= En `request` viene quién pide, con qué método y qué datos mandó.

## La plantilla
Los marcadores `{{ }}` y `{% %}` son como los huecos de una plantilla: lo primero inserta valores, lo segundo ejecuta lógica como bucles o condiciones. `{% empty %}` sirve para mostrar un mensaje cuando la lista está vacía.

En `temas.html` se recorre la lista `temas` con `{% for tema in temas %}` y se muestra cada elemento con `{{ tema|title }}`. Si la lista estuviera vacía, se ejecutaría el bloque `{% empty %}` y se mostraría `Todavía no hay temas`.

Tip: recuerda cerrar siempre los bloques `{% endfor %}` y `{% endif %}`; un bloque sin cerrar provoca un error de sintaxis en la plantilla.

```python django
# archivo: diario/templates/temas.html
<ul>
  {% for tema in temas %}
    <li>{{ tema|title }}</li>
  {% empty %}
    <li>Todavía no hay temas</li>
  {% endfor %}
</ul>

# archivo: diario/views.py
from django.shortcuts import render

def temas(request):
    return render(request, "temas.html",
                  {"temas": ["ajedrez", "escalada"]})

# archivo: config/urls.py
from django.urls import path
from diario import views

urlpatterns = [path("temas/", views.temas, name="temas")]

# archivo: main.py
from compila import ver

print("<li>Ajedrez</li>" in ver("/temas/").content.decode())
```
> [página /temas/: 200]
> True

? Un tema se llama `<b>hola</b>`. ¿Qué muestra `{{ tema }}`?
+ El texto tal cual, con sus signos
- «hola» en negrita | Django lo escapa: no interpreta ese HTML.
- Nada | Se muestra como texto.
= Así nadie puede meter código en tu página escribiendo un tema.

## Heredar la página base
Una plantilla base actúa como un esqueleto con bloques que las páginas hijas llenan. `{% block %}` marca un espacio que se sustituye en cada vista.

En `base.html` se define un enlace a la vista `inicio` con `{% url 'inicio' %}` y un bloque `contenido`. La vista `inicio.html` extiende `base.html` y coloca un `<h1>` dentro del bloque.

Tip: al usar `{% extends %}` la plantilla hija debe estar en la misma carpeta o en una ruta que Django reconozca; de lo contrario, la herencia fallará.

```python django
# archivo: diario/templates/base.html
<p><a href="{% url 'inicio' %}">Mi diario</a></p>
{% block contenido %}{% endblock %}

# archivo: diario/templates/inicio.html
{% extends "base.html" %}
{% block contenido %}
  <h1>Hola</h1>
{% endblock %}

# archivo: diario/views.py
from django.shortcuts import render

def inicio(request):
    return render(request, "inicio.html")

# archivo: config/urls.py
from django.urls import path
from diario import views

urlpatterns = [path("", views.inicio, name="inicio")]

# archivo: main.py
from compila import ver

html = ver("/").content.decode()
print('<a href="/">' in html, "<h1>Hola</h1>" in html)
```
> [página /: 200]
> True True

? ¿Por qué `{% url 'inicio' %}` y no escribir `/`?
+ Si cambias la dirección, los enlaces siguen funcionando
- Porque `/` no funciona | Funciona hasta que la cambies.
- Porque es más rápido | No cambia la velocidad.
= El nombre es fijo; la dirección puede moverse.

## Una página por cada registro
Para mostrar un registro individual, la URL captura un entero con `<int:tema_id>` y lo pasa a la vista. `get_object_or_404` busca el objeto y devuelve 404 si no existe.

En la vista `tema` se llama a `get_object_or_404(Tema, id=tema_id)` y se pasa el objeto a la plantilla `tema.html`, donde se muestra `{{ tema.texto }}`.

Tip: usar `get_object_or_404` evita que la aplicación se caiga con un error 500 cuando el ID no existe; siempre es preferible a `Tema.objects.get` sin manejo de excepción.

```python django
# archivo: diario/models.py
from django.db import models

class Tema(models.Model):
    texto = models.CharField(max_length=200)

# archivo: diario/templates/tema.html
<h1>{{ tema.texto }}</h1>

# archivo: diario/views.py
from django.shortcuts import get_object_or_404, render
from .models import Tema

def tema(request, tema_id):
    tema = get_object_or_404(Tema, id=tema_id)
    return render(request, "tema.html", {"tema": tema})

# archivo: config/urls.py
from django.urls import path
from diario import views

urlpatterns = [
    path("temas/<int:tema_id>/", views.tema, name="tema")]

# archivo: main.py
from compila import ver
from diario.models import Tema

Tema.objects.create(texto="Ajedrez")
print("Ajedrez" in ver("/temas/1/").content.decode())
print(ver("/temas/9/").status_code)
```
> [página /temas/1/: 200]
> True
> [página /temas/9/: 404]
> 404

? ¿Qué pasaría con `Tema.objects.get(id=9)`?
+ Una excepción, y la persona vería un error 500
- Devolvería `None` | `get` lanza `DoesNotExist`.
- Un 404 | Solo si tú lo conviertes.
= 404 dice «no existe»; 500 dice «nos equivocamos nosotros».

## Direcciones de cada app
Cuando el proyecto crece, cada aplicación tiene su propio `urls.py`. El proyecto principal incluye esas rutas con `include()` y define un `app_name` para evitar colisiones de nombres.

En `diario/urls.py` se declara `app_name = "diario"` y la ruta vacía apunta a la vista `inicio`. En `config/urls.py` se incluye con `path('diario/', include('diario.urls'))` y se puede usar `reverse('diario:inicio')` para obtener la URL.

Tip: siempre declara `app_name` antes de `urlpatterns`; sin él, `reverse` no podrá distinguir entre rutas con el mismo nombre en distintas apps.

```python django
# archivo: diario/views.py
from django.http import HttpResponse

def inicio(request):
    return HttpResponse("inicio del diario")

# archivo: diario/urls.py
from django.urls import path
from . import views

app_name = "diario"
urlpatterns = [path("", views.inicio, name="inicio")]

# archivo: config/urls.py
from django.urls import include, path

urlpatterns = [path("diario/", include("diario.urls"))]

# archivo: main.py
from compila import ver
from django.urls import reverse

print(reverse("diario:inicio"))
print(ver("/diario/").status_code)
```
> /diario/
> [página /diario/: 200]
> 200

? ¿Cómo enlazas a esa página en una plantilla?
+ `{% url 'diario:inicio' %}`
- `{% url 'inicio' %}` | Con `app_name`, el nombre lleva el de la app delante.
- `{% url 'diario/' %}` | Se usa el nombre, no la dirección.
= Así puedes tener otra app con su propio `inicio`.

## El sitio de administración
Django incluye un panel de administración listo para usar. Registras tus modelos en `admin.py` y creas un superusuario con `createsuperuser` para acceder.

En el ejemplo, el modelo `Tema` se registra con `admin.site.register(Tema)` y se crea un superusuario `ana`. Accediendo a `/admin/diario/tema/` se muestra la lista de temas.

Tip: recuerda que el panel solo está disponible en entornos de desarrollo a menos que configures `ALLOWED_HOSTS` y habilites HTTPS en producción.

```python django
# archivo: diario/models.py
from django.db import models

class Tema(models.Model):
    texto = models.CharField(max_length=200)

    def __str__(self):
        return self.texto

# archivo: diario/admin.py
from django.contrib import admin
from .models import Tema

admin.site.register(Tema)

# archivo: main.py
from compila import ver
from django.contrib.auth.models import User
from diario.models import Tema

Tema.objects.create(texto="Ajedrez")
jefa = User.objects.create_superuser("ana", password="x")
r = ver("/admin/diario/tema/", usuario=jefa)
print("Ajedrez" in r.content.decode())
```
> [página /admin/diario/tema/: 200]
> True

? ¿Para quién es ese panel?
+ Para quien administra el sitio
- Para todos los usuarios | Ellos usan las páginas que tú haces.
- Solo para programar | También se usa con el sitio publicado.
= Te ahorra hacer pantallas para cargar datos.
