## Pedir datos a un servidor
Una API web responde con datos en lugar de una página. `requests.get()` hace el pedido y `status_code` dice cómo salió: 200 es que bien. Aquí usamos una API de práctica que funciona sin internet.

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
Una respuesta suele traer un resumen y una lista. Mira primero las claves de un solo elemento, y después recorre todos.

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
Los números que empiezan con 4 dicen que el pedido estaba mal (404: no existe); los de 5, que falló el servidor. `raise_for_status()` los convierte en una excepción.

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
Una API pone un límite de pedidos por minuto, y suele tener una dirección para consultarlo. Además, no todos los elementos tienen todos los datos: pídelos con `get()`.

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
Junta todo: pides, ordenas y dibujas. Una descripción puede venir vacía (`None`), y hay que prever un texto para ese caso.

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
