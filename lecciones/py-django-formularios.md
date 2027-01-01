## Un formulario a partir de un modelo
ModelForm crea los campos a partir de un modelo y comprueba lo que llega. Dices qué modelo y qué campos.

El código define un modelo `Tema` con un campo `texto`. En `TemaForm` se indica que el modelo es `Tema` y que solo se usará el campo `texto`. Al instanciar `TemaForm({'texto':'Ajedrez'})` se valida y devuelve `True`.

Evita omitir el atributo `fields` en `Meta`; sin él el formulario no sabrá qué campos incluir y fallará.

```python django
# archivo: diario/models.py
from django.db import models

class Tema(models.Model):
    texto = models.CharField(max_length=20)

# archivo: diario/forms.py
from django import forms
from .models import Tema

class TemaForm(forms.ModelForm):
    class Meta:
        model = Tema
        fields = ["texto"]
        labels = {"texto": "¿Qué aprendes?"}

# archivo: main.py
from diario.forms import TemaForm

print(TemaForm({"texto": "Ajedrez"}).is_valid())
malo = TemaForm({"texto": ""})
print(malo.is_valid())
print(list(malo.errors))
```
> True
> False
> ['texto']

? ¿De dónde sale que el texto no puede pasar de 20 letras?
+ Del modelo
- Del navegador | También avisa, pero no hay que confiar en él.
- De `labels` | Solo es el texto que se muestra.
= La regla se escribe una vez y vale para los dos.

## Mostrar y guardar en la misma vista
Con `GET` se pide la página vacía; con `POST` se mandan los datos. Si son válidos, se guardan y se **redirige**. Si no, se muestra otra vez el formulario con sus errores.

La vista `nuevo` crea un `TemaForm` vacío cuando el método es `GET`. Cuando llega un `POST`, construye el formulario con `request.POST`, valida y si es correcto lo guarda y redirige a la misma URL. Si no es válido, vuelve a renderizar el formulario con los errores.

Un error común es olvidar `redirect("nuevo")`; sin redirección el usuario vería el mismo formulario con errores pero la URL seguiría siendo la de POST, lo que puede causar envíos duplicados.

```python django
# archivo: diario/models.py
from django.db import models

class Tema(models.Model):
    texto = models.CharField(max_length=20)

# archivo: diario/templates/nuevo.html
<form method="post">
  {% csrf_token %}
  {{ form.as_p }}
  <button>Guardar</button>
</form>

# archivo: diario/views.py
from django.forms import modelform_factory
from django.shortcuts import redirect, render
from .models import Tema

TemaForm = modelform_factory(Tema, fields=["texto"])

def nuevo(request):
    if request.method == "POST":
        form = TemaForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect("nuevo")
    else:
        form = TemaForm()
    return render(request, "nuevo.html", {"form": form})

# archivo: config/urls.py
from django.urls import path
from diario import views

urlpatterns = [path("nuevo/", views.nuevo, name="nuevo")]

# archivo: main.py
from compila import ver
from django.test import Client
from diario.models import Tema

ver("/nuevo/")
r = Client().post("/nuevo/", {"texto": "Ajedrez"})
print(r.status_code, Tema.objects.count())
r = Client().post("/nuevo/", {"texto": ""})
print(r.status_code, Tema.objects.count())
```
> [página /nuevo/: 200]
> 302 1
> 200 1

? ¿Por qué redirigir después de guardar?
+ Para que al recargar no se guarde dos veces
- Porque un `POST` no puede dar una página | Puede, y ese es el riesgo.
- Para que sea más rápido | Agrega un pedido más.
= 302 es la respuesta que dice «ve a esta otra dirección».

## El token que protege
`{% csrf_token %}` agrega un código secreto al formulario. Sin él, Django rechaza el envío: así otra página no puede mandar datos en nombre de tus usuarios.

El ejemplo muestra una vista `guardar` que devuelve “guardado”. Cuando se envía un POST sin CSRF, el cliente con `enforce_csrf_checks=True` recibe un 403. Si el cliente no fuerza la comprobación, el POST pasa y devuelve 200.

No olvides incluir `{% csrf_token %}` en cada formulario que envíe datos; de lo contrario, los usuarios legítimos no podrán enviar el formulario y recibirán un error 403.

```python django
# archivo: diario/views.py
from django.http import HttpResponse

def guardar(request):
    return HttpResponse("guardado")

# archivo: config/urls.py
from django.urls import path
from diario import views

urlpatterns = [path("g/", views.guardar)]

# archivo: main.py
from django.test import Client

estricto = Client(enforce_csrf_checks=True)
print(estricto.post("/g/").status_code)
print(Client().post("/g/").status_code)
```
> 403
> 200

? Tu formulario da «403 CSRF verification failed». ¿Qué revisas?
+ Que tenga `{% csrf_token %}` entre las etiquetas `form`
- Que el botón tenga nombre | No hace falta.
- Que la dirección termine en `/` | Daría otro error.
= El cliente de prueba no lo exige, salvo que se lo pidas.

## Editar lo que ya existe
Con `instance` el formulario empieza con los datos de un registro y, al guardar, lo actualiza en vez de crear otro.

Se crea una instancia `Entrada` con texto “borrador”. Luego se construye un `EntradaForm` con datos nuevos y se pasa `instance=e`. Al validar y guardar, el registro existente se actualiza a “versión final”.

Asegúrate de pasar `instance` cuando quieras editar; si lo omites, Django creará un nuevo registro en lugar de actualizar el existente.

```python django
# archivo: diario/models.py
from django.db import models

class Entrada(models.Model):
    texto = models.TextField()

# archivo: main.py
from django.forms import modelform_factory
from diario.models import Entrada

EntradaForm = modelform_factory(Entrada, fields=["texto"])
e = Entrada.objects.create(texto="borrador")
form = EntradaForm({"texto": "versión final"}, instance=e)
if form.is_valid():
    form.save()
print(Entrada.objects.count())
print(Entrada.objects.get().texto)
```
> 1
> versión final

? Olvidas `instance=e`. ¿Qué pasa al guardar?
+ Se crea una entrada nueva
- Se actualiza la última | El formulario no sabe de ninguna.
- Da un error | Es válido, y por eso cuesta notarlo.
= Si al editar aparecen duplicados, es esto.
