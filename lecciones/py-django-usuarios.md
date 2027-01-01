## Entrar y salir
Django ya trae usuarios, contraseñas cifradas y las vistas para entrar y salir. Solo agregas las direcciones y la plantilla del formulario.

```python django
# archivo: diario/templates/registration/login.html
<form method="post">{% csrf_token %}{{ form.as_p }}
  <button>Entrar</button></form>

# archivo: config/urls.py
from django.contrib.auth import views as cuentas
from django.http import HttpResponse
from django.urls import path

urlpatterns = [
    path("", lambda r: HttpResponse(f"Hola, {r.user}")),
    path("entrar/", cuentas.LoginView.as_view()),
    path("salir/", cuentas.LogoutView.as_view()),
]

# archivo: main.py
from compila import ver
from django.contrib.auth.models import User
from django.test import Client

User.objects.create_user("ana", password="secreta")
ver("/entrar/")
c = Client()
c.post("/entrar/", {"username": "ana", "password": "mal"})
print(c.get("/").content.decode())
c.post("/entrar/", {"username": "ana", "password": "secreta"})
print(c.get("/").content.decode())
```
> [página /entrar/: 200]
> Hola, AnonymousUser
> Hola, ana

? ¿Cómo guarda Django las contraseñas?
+ Cifradas de una forma que no se puede revertir
- Como texto | Si alguien roba la base, las tendría todas.
- No las guarda | Guarda su cifrado para comparar.
= Por eso un sitio serio no puede decirte tu contraseña: solo cambiarla.

## Crear una cuenta
`UserCreationForm` pide el nombre y la contraseña dos veces, y rechaza las débiles si lo configuras. Después de guardar, `login()` deja a la persona dentro.

```python django
from django.contrib.auth import authenticate
from django.contrib.auth.forms import UserCreationForm

form = UserCreationForm({
    "username": "eva",
    "password1": "montaña-azul-9",
    "password2": "montaña-azul-9",
})
print(form.is_valid())
form.save()
print(authenticate(username="eva", password="otra"))
print(authenticate(username="eva", password="montaña-azul-9"))
```
> True
> None
> eva

? ¿Por qué pedir la contraseña dos veces?
+ No se ve lo que se escribe, y un error dejaría fuera a la persona
- Para que sea más segura | Es la misma.
- Porque se guarda dos veces | Se guarda una.
= `authenticate` da el usuario, o `None` si algo no coincide.

## Páginas solo para quien entró
`@login_required` delante de una vista manda a la página de entrada a quien no tiene sesión. Después de entrar vuelve adonde iba.

```python django
# archivo: diario/views.py
from django.contrib.auth.decorators import login_required
from django.http import HttpResponse

@login_required
def temas(request):
    return HttpResponse("Tus temas")

# archivo: config/urls.py
from django.urls import path
from diario import views

urlpatterns = [path("temas/", views.temas)]

# archivo: main.py
from django.contrib.auth.models import User
from django.test import Client

c = Client()
r = c.get("/temas/")
print(r.status_code, r.url)
c.force_login(User.objects.create_user("ana"))
print(c.get("/temas/").content.decode())
```
> 302 /entrar/?next=/temas/
> Tus temas

? Ocultas el enlace a quien no entró. ¿Alcanza?
+ No: puede escribir la dirección a mano
- Sí, si no lo ve no entra | La dirección sigue respondiendo.
- Sí, si el enlace es secreto | Un secreto en una dirección se filtra pronto.
= La comprobación va siempre en la vista.

## Cada quien ve lo suyo
Guarda el dueño de cada registro con una `ForeignKey` a `User`. En las listas, filtra por dueño; en una página suelta, comprueba que le pertenezca y, si no, responde 404.

```python django
# archivo: diario/models.py
from django.contrib.auth.models import User
from django.db import models

class Tema(models.Model):
    texto = models.CharField(max_length=50)
    dueno = models.ForeignKey(User, on_delete=models.CASCADE)

# archivo: diario/views.py
from django.contrib.auth.decorators import login_required
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from .models import Tema

@login_required
def tema(request, tema_id):
    t = get_object_or_404(Tema, id=tema_id, dueno=request.user)
    return HttpResponse(t.texto)

# archivo: config/urls.py
from django.urls import path
from diario import views

urlpatterns = [path("temas/<int:tema_id>/", views.tema)]

# archivo: main.py
from django.contrib.auth.models import User
from django.test import Client
from diario.models import Tema

ana = User.objects.create_user("ana")
leo = User.objects.create_user("leo")
Tema.objects.create(texto="Diario de Ana", dueno=ana)
for usuario in (ana, leo):
    c = Client()
    c.force_login(usuario)
    print(usuario, c.get("/temas/1/").status_code)
```
> ana 200
> leo 404

? ¿Por qué 404 y no «no tienes permiso»?
+ Así no confirmas que ese tema existe
- Porque 403 no funciona | Funciona, pero da información.
- Es lo mismo | Dicen cosas distintas.
= Cambiar el número de la dirección es lo primero que prueba un curioso.

## Guardar quién lo creó
Al crear desde un formulario, el dueño no viene en los datos: lo pones tú. `save(commit=False)` arma el objeto sin guardarlo, le agregas lo que falta y lo guardas.

```python django
# archivo: diario/models.py
from django.contrib.auth.models import User
from django.db import models

class Tema(models.Model):
    texto = models.CharField(max_length=50)
    dueno = models.ForeignKey(User, on_delete=models.CASCADE)

# archivo: main.py
from django.contrib.auth.models import User
from django.forms import modelform_factory
from diario.models import Tema

ana = User.objects.create_user("ana")
form = modelform_factory(Tema, fields=["texto"])(
    {"texto": "Ajedrez"})
if form.is_valid():
    nuevo = form.save(commit=False)
    nuevo.dueno = ana
    nuevo.save()
print(Tema.objects.get().dueno)
```
> ana

? ¿Por qué no poner el dueño como un campo oculto del formulario?
+ Cualquiera podría cambiarlo antes de enviarlo
- Porque no se puede | Se puede, y es un agujero de seguridad.
- Porque se vería feo | Oculto no se ve.
= Lo que viene del navegador puede estar modificado.
