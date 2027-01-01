## El primer gráfico
`matplotlib` dibuja gráficos. `plot()` une puntos con una línea: primero las `x`, después las `y`. `show()` lo muestra.

```python
import matplotlib.pyplot as plt

x = [1, 2, 3, 4, 5]
y = [n ** 2 for n in x]
plt.plot(x, y, linewidth=3)
plt.show()
```
> [gráfico]

? Llamas a `plt.plot([1, 4, 9])`, con una sola lista. ¿Qué pone en `x`?
+ 0, 1 y 2
- 1, 2 y 3 | Cuenta desde 0, como las posiciones de una lista.
- Lo mismo que en `y` | Esa lista es la `y`.
= Si el primer dato es 1, pásale también las `x`.

## Que se entienda solo
Un gráfico sin títulos no dice nada. `title`, `xlabel` e `ylabel` lo explican, y `tick_params` cambia el tamaño de los números.

```python
import matplotlib.pyplot as plt

meses = ["ene", "feb", "mar"]
plt.plot(meses, [120, 90, 160], marker="o")
plt.title("Ventas del trimestre", fontsize=18)
plt.xlabel("Mes", fontsize=12)
plt.ylabel("Pedidos", fontsize=12)
plt.tick_params(labelsize=11)
plt.show()
```
> [gráfico]

? ¿Qué título es mejor?
+ «Las ventas subieron un 33 % en marzo»
- «Gráfico 1» | No dice qué se ve.
- «Datos» | Tampoco.
= El título puede ser la conclusión.

## Puntos sueltos
`scatter()` dibuja puntos sin unirlos. `s` es el tamaño y `c`, el color. Con `c=valores` y un `cmap`, el color sigue al dato.

```python
import matplotlib.pyplot as plt

x = list(range(1, 101))
y = [n ** 2 for n in x]
plt.scatter(x, y, c=y, cmap=plt.cm.Blues, s=12)
plt.axis([0, 110, 0, 11000])
plt.show()
```
> [gráfico]

? ¿Para qué sirve `plt.axis([0, 110, 0, 11000])`?
+ Para fijar desde dónde hasta dónde va cada eje
- Para la cantidad de puntos | Esa la dan las listas.
- Para el tamaño de la imagen | Eso es `figsize`.
= El orden es: x mínimo, x máximo, y mínimo, y máximo.

## Guardar y elegir el tamaño
`savefig()` guarda el gráfico en un archivo; va antes de `show()`. `figure(figsize=(ancho, alto))` da el tamaño en pulgadas.

```python
import matplotlib.pyplot as plt

plt.figure(figsize=(6, 3))
plt.bar(["a", "b", "c"], [3, 7, 5])
plt.savefig("barras.png", bbox_inches="tight")
print("guardado")
```
> guardado
> [gráfico: barras.png]

? ¿Qué hace `bbox_inches="tight"`?
+ Recorta el espacio blanco de los bordes
- Aprieta las barras | No toca el dibujo.
- Baja la calidad | Eso depende de `dpi`.
= La extensión del nombre decide el formato: `.png`, `.svg` o `.pdf`.

## Varias series y comparar
Cada `plot()` agrega una línea al mismo gráfico. `label` le da nombre y `legend()` muestra cuál es cuál. `fill_between` pinta la zona entre dos. Con `subplots()` trabajas sobre unos ejes, y ahí los títulos se ponen con `set_title` y `set_xlabel`.

```python
import matplotlib.pyplot as plt

dias = [1, 2, 3, 4]
maximas = [28, 31, 30, 27]
minimas = [18, 20, 21, 17]
figura, ejes = plt.subplots()
ejes.plot(dias, maximas, c="red", label="máxima")
ejes.plot(dias, minimas, c="blue", label="mínima")
ejes.fill_between(dias, maximas, minimas, alpha=0.1)
ejes.set_title("Temperaturas")
ejes.set_xlabel("Día")
ejes.legend()
print(len(ejes.lines))
plt.show()
```
> 2
> [gráfico]

? ¿Qué es `alpha=0.1`?
+ La transparencia: casi no se ve
- El grosor | Eso es `linewidth`.
- El margen | No mueve nada.
= 0 es invisible y 1, opaco.
