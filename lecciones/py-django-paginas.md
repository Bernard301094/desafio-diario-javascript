## De una dirección a una función
Una página son tres cosas: una dirección en `urls.py`, una *vista* que recibe el pedido y una *plantilla* con el HTML. `name` le da un nombre a la dirección.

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
`render()` une una plantilla con datos. Entre `{{ }}` va un valor, y entre `{% %}`, una orden como `for` o `if`. `{% empty %}` es para cuando no hay nada.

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
Lo que se repite en todas las páginas va en una plantilla base con huecos: `{% block %}`. Las demás la extienden y solo llenan el hueco. `{% url %}` escribe la dirección a partir del nombre.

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
`<int:tema_id>` captura un número de la dirección y se lo pasa a la vista. `get_object_or_404` lo busca y, si no está, responde 404 en lugar de fallar.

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
Cuando el sitio crece, cada app tiene su propio `urls.py` y el proyecto lo suma con `include()`. `app_name` evita que dos apps choquen si usan el mismo nombre.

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
Django trae un panel para cargar y corregir datos. Registras tus modelos en `admin.py` y creas una cuenta con `manage.py createsuperuser`.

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
