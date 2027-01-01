## Barras que se agrandan sin perder calidad
`pygal` crea gráficos en SVG, que se ven nítidos en cualquier tamaño. Creas el gráfico, le agregas series y lo guardas.

```python
import pygal

barras = pygal.Bar()
barras.title = "Tiros de un dado"
barras.x_labels = [1, 2, 3]
barras.add("D6", [155, 167, 168])
barras.render_to_file("dado.svg")
print("listo")
```
> listo
> [gráfico: dado.svg]

? ¿Qué ventaja tiene un SVG sobre un PNG?
+ Se agranda sin verse borroso
- Siempre pesa menos | Con miles de puntos pesa más.
- Guarda fotos mejor | Para fotos no sirve.
= Guarda formas, no puntos de color.

## Dos dados
Al sumar dos dados, el 7 sale más que los demás, porque hay más maneras de formarlo. La cuenta exacta se puede hacer sin lanzar nada.

```python
import pygal

sumas = [a + b for a in range(1, 7) for b in range(1, 7)]
veces = [sumas.count(n) for n in range(2, 13)]
print(veces)

barras = pygal.Bar(show_legend=False)
barras.x_labels = range(2, 13)
barras.add("D6 + D6", veces)
barras.render_to_file("dos.svg")
```
> [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]
> [gráfico: dos.svg]

? ¿Por qué el rango es `range(2, 13)`?
+ La suma más baja es 2 y la más alta, 12
- Porque hay 13 resultados | Hay 11.
- Para saltear el 1 y el 13 | No son posibles, pero la razón es el mínimo y el máximo.
= 1 + 1 y 6 + 6.

## Dar estilo
Un objeto `Config` junta las opciones para reutilizarlas: girar etiquetas, recortarlas o quitar la leyenda. `style` cambia los colores.

```python
import pygal
from pygal.style import LightenStyle

ajustes = pygal.Config()
ajustes.x_label_rotation = 45
ajustes.show_legend = False
ajustes.truncate_label = 8

g = pygal.Bar(ajustes, style=LightenStyle("#336699"))
g.title = "Estrellas"
g.x_labels = ["recetario", "clima-cli", "pixelario"]
g.add("", [4210, 3875, 1804])
g.render_to_file("estrellas.svg")
print(g.config.x_label_rotation)
```
> 45
> [gráfico: estrellas.svg]

? ¿Cuándo conviene usar `Config`?
+ Cuando varios gráficos comparten las mismas opciones
- Siempre | Para un solo gráfico se pasan directo.
- Solo con mapas | Sirve para todos.
= Es la misma idea que la clase de ajustes del juego.

## Más información en cada barra
En vez de un número puedes dar un diccionario: `value` es la altura, `label` es el texto que aparece al tocarla y `xlink`, una página a la que lleva.

```python
import pygal

repos = [
    {"value": 4210, "label": "Recetas con ingredientes",
     "xlink": "https://api.practica.dev/repos/1"},
    {"value": 3875, "label": "El tiempo en la terminal"},
]
g = pygal.Bar(show_legend=False)
g.x_labels = ["recetario", "clima-cli"]
g.add("", repos)
svg = g.render().decode()
print("Recetas con ingredientes" in svg)
```
> True

? ¿Qué clave es obligatoria?
+ `value`
- `label` | Sin ella, no aparece descripción.
- `xlink` | Sin ella, la barra no lleva a ningún lado.
= Lo demás es información extra.
