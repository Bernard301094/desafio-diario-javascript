## Pedir datos a un servidor
Una API responde con datos en formato JSON, similar a recibir una lista de ingredientes en vez de una receta completa. `requests.get()` abre la conexión y `status_code` indica si todo salió bien; 200 significa éxito. En el ejemplo se consulta una API de práctica que no necesita internet real, se imprime el código de estado, se convierten los datos a JSON y se muestra la lista de claves y el número total de resultados.

El código importa `requests`, construye la URL con parámetros de búsqueda y ejecuta `requests.get(url)`. Luego `r.status_code` muestra 200, `r.json()` convierte la respuesta en un diccionario y `list(datos)` muestra sus claves. Finalmente `datos["total_count"]` imprime cuántos repositorios encontró la búsqueda.

Consejo: siempre revisa `status_code` antes de usar `r.json()`. Un error común es intentar leer JSON de una respuesta fallida, lo que genera excepciones inesperadas.

```python
import requests

url = "https://api.practica.dev/repos"
url += "?language=python&sort=stars"
r = requests.get(url)
print(r.status_code)
datos = r.json()
print(list(datos))
print(datos["total_count"])
```
> 200
> ['total_count', 'incomplete_results', 'items']
> 4

? ¿Qué hace `r.json()`?
+ Convierte la respuesta en diccionarios y listas
- Guarda un archivo | No escribe nada en el disco.
- Pide los datos otra vez | Usa los que ya llegaron.
= Es `json.loads` aplicado al texto de la respuesta.

## Recorrer la respuesta
Una respuesta típica contiene un resumen y una lista de ítems. Primero inspeccionas las claves para entender la estructura y luego recorres cada elemento. Aquí se solicita solo dos repositorios para simplificar la salida.

El ejemplo llama a `requests.get` con `params` que añaden `language=python` y `per_page=2`. Después `r.json()["items"]` extrae la lista de repositorios, `len(repos)` muestra que son 2 y el bucle `for` imprime el nombre, el autor y las estrellas de cada repo usando `repo["name"]`, `repo["owner"]["login"]` y `repo["stargazers_count"]`.

Tip: usa `params` en lugar de concatenar la URL manualmente; evita errores de codificación y facilita la lectura. No asumas que siempre habrá la misma cantidad de ítems, verifica con `len()` antes de iterar.

```python
import requests

r = requests.get("https://api.practica.dev/repos",
                 params={"language": "python", "per_page": 2})
repos = r.json()["items"]
print(len(repos))
for repo in repos:
    print(repo["name"], repo["owner"]["login"],
          repo["stargazers_count"])
```
> 2
> recetario ana 4210
> clima-cli leo 3875

? ¿Para qué sirve `params`?
+ Arma la parte de la dirección que va después del `?`
- Manda los datos en secreto | Se ven en la dirección.
- Limita el tiempo | Eso es `timeout`.
= Además escribe bien los espacios y las tildes.

## Cuando algo sale mal
Los códigos de estado 4xx indican errores del cliente (por ejemplo, 404 significa que el recurso no existe) y 5xx errores del servidor. `raise_for_status()` lanza una excepción cuando el código es 4xx o 5xx, lo que permite manejar el fallo de forma controlada.

En el fragmento se itera sobre dos identificadores, se hace `requests.get` y se llama a `r.raise_for_status()`. Si ocurre `requests.HTTPError`, el bloque `except` imprime "error" y el código; si no, se muestra el nombre del repositorio obtenido con `r.json()["name"]`. La salida muestra un nombre válido y luego un error 404.

Error frecuente: olvidar envolver `raise_for_status()` en `try/except`; sin ello el programa se detendrá al primer error y no podrás procesar los resultados restantes.

```python
import requests

for n in (1, 99):
    r = requests.get(f"https://api.practica.dev/repos/{n}",
                     timeout=10)
    try:
        r.raise_for_status()
    except requests.HTTPError:
        print("error", r.status_code)
    else:
        print(r.json()["name"])
```
> recetario
> error 404

? ¿Por qué poner `timeout`?
+ Sin él, el programa podría esperar para siempre
- Para que responda antes | No apura al servidor.
- Es obligatorio | No lo es, pero conviene siempre.
= Si se pasa del tiempo, da `requests.Timeout`.

## Límites y claves que faltan
Muchas APIs limitan la cantidad de peticiones por minuto y pueden devolver campos ausentes. La información del límite suele estar en un endpoint dedicado, y para acceder a claves opcionales se usa `dict.get()` con un valor por defecto.

El código consulta `https://api.practica.dev/limite`, extrae `resources["search"]["remaining"]` y `limit` y los muestra. Después recorre las noticias, solicita cada una y usa `nota.get("descendants", 0)` para obtener el número de respuestas, devolviendo 0 cuando la clave no existe.

Recuerda respetar los límites de la API para evitar bloqueos; incluye pausas (`time.sleep`) si haces muchas peticiones. También verifica siempre la existencia de una clave con `get` antes de usarla directamente.

```python
import requests

base = "https://api.practica.dev"
limite = requests.get(f"{base}/limite").json()
busqueda = limite["resources"]["search"]
print(busqueda["remaining"], "de", busqueda["limit"])

for n in requests.get(f"{base}/noticias").json():
    nota = requests.get(f"{base}/noticias/{n}").json()
    print(nota["title"], nota.get("descendants", 0))
```
> 8 de 10
> Python cumple años 40
> Una base de datos en un archivo 98
> Cómo leer un error 0

? ¿Por qué `nota.get("descendants", 0)`?
+ Las noticias sin comentarios no traen esa clave
- Para convertirla en número | Ya es un número.
- Es más rápido que los corchetes | La diferencia es qué pasa si falta.
= Con corchetes, la primera sin comentarios cortaría el programa.

## Del pedido al gráfico
Una vez que tienes los datos, puedes ordenarlos y dibujarlos. Algunas descripciones pueden ser `None`, por lo que se reemplazan con un texto predeterminado antes de crear el gráfico.

El ejemplo importa `itemgetter` y `pygal`, solicita los repositorios de Python, los ordena por `stargazers_count` de mayor a menor y crea un gráfico de barras sin leyenda. Las etiquetas del eje X son los nombres de los repos, y cada barra lleva el número de estrellas y una etiqueta con la descripción o "Sin descripción". Finalmente se guarda en `repos.svg` y se imprime el nombre del repo más popular.

Al usar `or "Sin descripción"` evitas que `None` cause errores en el gráfico. Un error típico es olvidar convertir los datos a tipos compatibles con la librería de visualización, lo que produce excepciones en tiempo de ejecución.

```python
from operator import itemgetter
import pygal
import requests

r = requests.get("https://api.practica.dev/repos",
                 params={"language": "python"})
repos = sorted(r.json()["items"],
               key=itemgetter("stargazers_count"),
               reverse=True)
g = pygal.Bar(show_legend=False, x_label_rotation=45)
g.title = "Proyectos de Python con más estrellas"
g.x_labels = [p["name"] for p in repos]
g.add("", [{"value": p["stargazers_count"],
            "label": p["description"] or "Sin descripción"}
           for p in repos])
g.render_to_file("repos.svg")
print(repos[0]["name"])
```
> recetario
> [gráfico: repos.svg]

? ¿Qué hace `itemgetter("stargazers_count")`?
+ Crea una función que pide esa clave
- Ordena la lista | Ordena `sorted`.
- Cuenta estrellas | Solo busca un dato en cada diccionario.
= Es otra forma de escribir `lambda p: p["stargazers_count"]`.
