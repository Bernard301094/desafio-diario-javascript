## Una página con buen aspecto
Bootstrap es una hoja de estilos que ya viene lista: simplemente añades clases a tu HTML y el diseño queda ordenado. Se enlaza en la plantilla base y paquetes como `django-bootstrap5` también aplican estilos a formularios.

En el ejemplo se crea una `div` con clase `tarjeta`, un encabezado y un botón con clase `boton`. Al renderizar, Bootstrap aplica márgenes, colores y tipografía predefinidos, haciendo que el contenido luzca profesional sin escribir CSS propio.

Evita usar clases de Bootstrap sin cargarlas en tu plantilla; de lo contrario el diseño se verá sin estilo y sin estructura.

```html
<div class="tarjeta">
  <h1>Mi diario</h1>
  <a class="boton" href="#">Crear cuenta</a>
</div>
```
```css
.tarjeta {
  padding: 2rem;
  border-radius: 1rem;
  background: #e9ecef;
}
.boton {
  display: inline-block;
  padding: .5rem 1rem;
  border-radius: .5rem;
  color: white;
  background: #0b5ed7;
}
```
@ = style(".boton", "display") | inline-block

? ¿Dónde enlazas la hoja de estilos en Django?
+ En `base.html`, para que llegue a todas las páginas
- En cada plantilla | Habría que repetirlo y mantenerlo.
- En `settings.py` | Ahí se dice dónde están los archivos, no cómo enlazarlos.
= Las demás plantillas la reciben al extender la base.

## Ajustes para publicar
En tu computadora `DEBUG = True` muestra el detalle de cada error. En un sitio publicado, ese detalle le sirve a quien quiera atacarlo. Las claves no se escriben en el código: se leen del entorno.

El código muestra cómo leer `SECRET_KEY`, `DEBUG` y `ALLOWED_HOSTS` desde variables de entorno, imprimirlos y comprobar la longitud de la clave.

Un error común es dejar `DEBUG = True` en producción; recuerda cambiarlo a `False` y usar variables de entorno para la clave.

```python
import os

os.environ["SECRET_KEY"] = "larga-y-secreta"

DEBUG = os.environ.get("DEBUG", "no") == "sí"
SECRET_KEY = os.environ["SECRET_KEY"]
ALLOWED_HOSTS = os.environ.get("HOSTS", "localhost").split(",")
print(DEBUG, ALLOWED_HOSTS)
print(len(SECRET_KEY) > 10)
```
> False ['localhost']
> True

? ¿Por qué `os.environ["SECRET_KEY"]` con corchetes y no con `get`?
+ Si falta, conviene que falle al arrancar y no después
- `get` no funciona con el entorno | Funciona igual que en un diccionario.
- Para que sea secreta | Las dos la leen igual.
= Un ajuste imprescindible no debería tener un valor por defecto.

## Lo que necesita el servidor
`requirements.txt` dice qué instalar. El servidor no usa `runserver`, que es solo para probar, sino uno como `gunicorn`. Los archivos estáticos se juntan con `collectstatic`.

El ejemplo lista las dependencias y muestra los comandos que se ejecutan en producción: instalar paquetes, migrar la base de datos, recopilar archivos estáticos y lanzar gunicorn.

Asegúrate de que `collectstatic` se ejecute sin interacción; de lo contrario los archivos estáticos no se copiarán al directorio correcto.

```python fijo
# requirements.txt
#   Django==6.1.4
#   gunicorn==23.0.0
#   psycopg==3.2.3

# Lo que ejecuta el servidor al publicar:
#   pip install -r requirements.txt
#   python manage.py migrate
#   python manage.py collectstatic --noinput
#   gunicorn config.wsgi
```

? ¿Por qué se anota la versión exacta de cada paquete?
+ Para que en el servidor haya lo mismo que probaste
- Para que pese menos | El tamaño es el mismo.
- Porque `pip` lo exige | Acepta nombres sin versión.
= Se genera con `python -m pip freeze > requirements.txt`.

## Publicar con Git
Casi todos los servicios publican lo que subes con Git. El libro usa Heroku, que desde 2022 ya no tiene plan gratuito; Render, Railway y PythonAnywhere funcionan de forma parecida. Antes, un `.gitignore` deja fuera lo que no debe subirse.

El comando `git log --oneline` muestra los últimos commits con sus identificadores y mensajes.

Un error frecuente es subir archivos sensibles; revisa siempre tu `.gitignore` antes de hacer push.

```git tienda
git log --oneline
```
> 2e225c9 (HEAD -> main) Explica cómo abrirla
> 45eb634 Agrega el total
> 5557560 Primera versión

? ¿Qué **no** debe ir al repositorio?
+ El archivo con las claves, la base de datos y el entorno virtual
- `requirements.txt` | Hace falta para instalar.
- Las migraciones | El servidor las necesita para crear las tablas.
= En la etapa Git practicas el resto: commits, ramas y deshacer.

## Errores con tu propio aspecto
Con `DEBUG = False`, Django busca `404.html` y `500.html` en tus plantillas. `manage.py check --deploy` revisa qué ajustes de seguridad te faltan.

El ejemplo crea una plantilla `404.html`, define una URL vacía y usa `Client` con `override_settings` para simular una petición a una ruta inexistente, mostrando el código 404 y el contenido de la plantilla.

Evita dejar rutas vacías en `urlpatterns`; si no necesitas ninguna, elimina la lista para evitar confusiones.

```python django
# archivo: diario/templates/404.html
<h1>Esta página no existe</h1>

# archivo: config/urls.py
urlpatterns = []

# archivo: main.py
from django.test import Client, override_settings

with override_settings(DEBUG=False):
    r = Client().get("/nada/")
print(r.status_code)
print(r.content.decode().strip())
```
> 404
> <h1>Esta página no existe</h1>

? ¿Qué debería tener una buena página de error 404?
+ Un enlace para volver y un mensaje claro
- El detalle técnico | A quien visita no le sirve, y a otros sí.
- Nada | Dejaría a la persona sin salida.
= El detalle del error queda en los registros del servidor, para ti.
