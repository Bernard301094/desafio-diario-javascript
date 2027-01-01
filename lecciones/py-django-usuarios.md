## Entrar y salir
Django incluye un sistema listo para usar que maneja usuarios y contraseñas cifradas; piensa en él como una cerradura que ya viene instalada en la puerta de tu sitio. Solo necesitas colocar la llave, que son las URLs y la plantilla del formulario, para que la gente pueda entrar y salir.

El ejemplo muestra una plantilla `login.html` con un `<form>` que envía `username` y `password`. En `config/urls.py` se enlazan `LoginView` y `LogoutView` a `/entrar/` y `/salir/`. La vista raíz muestra `Hola, {r.user}`; al iniciar sesión con credenciales correctas, `r.user` pasa de `AnonymousUser` a `ana`.

Asegúrate de incluir `{% csrf_token %}` dentro del formulario; sin él Django rechazará el envío por seguridad. También verifica que la ruta de la plantilla coincida con la que espera `LoginView`.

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
`UserCreationForm` es un formulario listo que pide nombre de usuario y la contraseña dos veces, como cuando confirmas una nueva clave en una cuenta bancaria. Rechaza contraseñas débiles si la configuración lo indica, garantizando seguridad desde el inicio.

En el código se crea `UserCreationForm` con los datos de `eva`. `form.is_valid()` devuelve `True`, luego `form.save()` escribe al usuario en la base. Después, `authenticate` verifica la contraseña; con la incorrecta devuelve `None`, con la correcta devuelve el objeto `User` llamado `eva`.

No olvides llamar a `form.save()` solo después de confirmar que `form.is_valid()` es verdadero; de lo contrario crearás usuarios con datos incompletos. Si quieres iniciar sesión automáticamente, llama a `login(request, user)` después de guardar.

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
`@login_required` actúa como un guardia de seguridad que solo deja pasar a los visitantes con sesión activa; si no están autenticados, los redirige a la página de ingreso, guardando la URL original para volver después del login.

La vista `temas` está decorada con `@login_required`. Cuando un cliente anónimo solicita `/temas/`, Django responde con código 302 y redirige a `/entrar/?next=/temas/`. Después de `force_login` con el usuario `ana`, la misma petición devuelve el contenido `Tus temas`.

Recuerda que la redirección incluye el parámetro `next`; si lo omites en la configuración de `LOGIN_URL`, el usuario podría perder la ruta original. También verifica que la vista esté importada correctamente antes de aplicarle el decorador.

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
Para que cada registro pertenezca a su creador, se guarda una referencia al usuario mediante una `ForeignKey`. Es como añadir una etiqueta con el nombre del dueño a cada entrada del diario, de modo que solo él pueda verla.

En `models.py` se define `Tema` con el campo `dueno` que apunta a `User`. La vista `tema` usa `get_object_or_404` filtrando por `id` y por `dueno=request.user`; así, si el usuario no es el propietario, Django devuelve 404. En la prueba, `ana` obtiene 200 y `leo` 404.

No confíes solo en la plantilla para ocultar datos; siempre filtra en la vista con la `ForeignKey`. Un error típico es olvidar pasar `request.user` al filtro, lo que permitiría a cualquier usuario acceder a cualquier registro.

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
Cuando el formulario de creación no incluye el campo `dueno`, debes asignarlo manualmente antes de guardar. `save(commit=False)` crea la instancia sin escribirla en la base, dándote tiempo para completarla.

El ejemplo crea un `ModelForm` para `Tema` con solo el campo `texto`. Después de validar, se llama a `form.save(commit=False)`, se asigna `nuevo.dueno = ana` y finalmente `nuevo.save()`. Al consultar, el dueño del registro es `ana`.

Un error frecuente es olvidar el paso `commit=False`; si llamas a `form.save()` directamente, Django intentará guardar sin el campo `dueno` y lanzará una excepción de integridad. Siempre asigna el propietario antes de la llamada final a `save()`.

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
