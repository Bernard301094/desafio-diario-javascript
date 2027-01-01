## Barras que se agrandan sin perder calidad
En Pygal, los gráficos se dibujan en SVG, un formato vectorial que no pierde detalle al ampliarse. Al crear un objeto `Bar`, defines su título, etiquetas en el eje X y añades datos con `add`. Finalmente, `render_to_file` guarda el archivo SVG.

El código crea una barra titulada "Tiros de un dado" con valores 155, 167 y 168, y la guarda como "dado.svg". La consola muestra "listo" y el mensaje de que el gráfico se guardó.

Evita olvidar asignar `x_labels` antes de `add`; de lo contrario las barras aparecerán sin etiquetas y el gráfico será confuso.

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
La suma de dos dados produce la distribución de probabilidades que se visualiza mejor con barras. Se calcula la lista de sumas y su frecuencia, luego se dibuja sin leyenda para mayor claridad.

El script imprime la lista de frecuencias y genera "dos.svg" con barras que muestran que el 7 es el más frecuente.

Un error común es usar `range(1,7)` en lugar de `range(1,7)` para los dados; recuerda que `range` excluye el último valor.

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
Un objeto `Config` agrupa ajustes reutilizables: rotación de etiquetas, recorte y visibilidad de la leyenda. El parámetro `style` cambia la paleta de colores.

El ejemplo configura la rotación a 45°, oculta la leyenda, recorta etiquetas y aplica un estilo azul claro a las barras. Se imprime la rotación y se guarda "estrellas.svg".

Asegúrate de pasar el objeto `Config` y el `style` al constructor; si los omites, se usarán valores por defecto y el gráfico no tendrá el estilo deseado.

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
Para añadir información adicional a cada barra, se puede usar un diccionario con `value`, `label` y `xlink`. El `label` aparece al pasar el ratón y `xlink` crea un enlace.

El código crea dos barras con valores 4210 y 3875, etiquetas descriptivas y un enlace en la primera. Se verifica que el texto aparece en el SVG generado.

No confundir `label` con `value`: el primero es texto, el segundo la altura de la barra. Si omites `label`, el tooltip mostrará solo el valor numérico.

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
