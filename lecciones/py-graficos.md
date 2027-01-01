## El primer gráfico
Imagina que tienes datos sueltos que no dicen mucho por sí solos. `matplotlib` es como un lienjo digital donde `plot()` conecta esos puntos con una línea para revelar tendencias. Primero le pasas los valores de `x` y luego los de `y` para que sepa cómo ubicarlos.

En el código, la lista `x` contiene del 1 al 5 y `y` calcula sus cuadrados. `plt.plot(x, y, linewidth=3)` dibuja esa curva con un grosor de 3 puntos. Finalmente, `plt.show()` abre la ventana para que veas el resultado en tu pantalla.

Un error común es olvidar llamar a `show()`. Si no lo haces, el programa termina sin que veas nada. Recuerda que el orden de las listas es crucial: si mezclas las `x` con las `y`, la línea se verá distorsionada.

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
Un gráfico sin contexto es como una foto sin descripción. Los títulos y etiquetas actúan como guías que explican qué estás viendo. `title` pone el nombre principal, mientras que `xlabel` e `ylabel` identifican qué mide cada eje para que el lector no tenga dudas.

Aquí usamos `meses` para el eje horizontal y valores de pedidos para el vertical. `plt.title` agrega "Ventas del trimestre" con tamaño 18. `plt.tick_params(labelsize=11)` ajusta el tamaño de los números en los ejes para que no se vean ni muy pequeños ni muy grandes.

No olvides las unidades. Si los datos son en euros o grados, indícalo en las etiquetas. Un gráfico bonito pero ambiguo no sirve para tomar decisiones. Asegúrate de que el texto no se solape con las líneas del gráfico.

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
A veces los puntos no forman una línea continua, sino que representan eventos individuales. `scatter()` dibuja cada punto por separado, ideal para ver distribuciones. El parámetro `s` controla el tamaño y `c` el color, permitiendo resaltar datos específicos.

En este ejemplo, `x` va del 1 al 100 y `y` son sus cuadrados. Al usar `c=y` y `cmap=plt.cm.Blues`, el color de cada punto cambia según su valor: los más altos salen en azul intenso. `plt.axis` fija los límites de la vista para encuadrar bien los datos.

Cuidado con el tamaño de los puntos. Si `s` es muy grande, los puntos se taparán entre sí y perderás información. Ajusta el tamaño para que se vean nítidos, especialmente si tienes miles de datos.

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
A veces necesitas compartir el gráfico o usarlo en un informe. `savefig()` guarda la imagen en tu disco duro. Es importante llamarlo antes de `show()` para asegurar que se capture la versión correcta sin ventanas superpuestas o elementos de interfaz.

El código crea una figura de 6 por 3 pulgadas con `figure(figsize=(6, 3))`. `plt.bar` dibuja barras para las categorías a, b y c. `savefig` guarda todo en "barras.png" y `bbox_inches="tight"` recorta los márgenes innecesarios para un archivo más limpio.

Verifica la ruta del archivo. Si no especificas una carpeta, se guardará en la carpeta de trabajo actual. Usa nombres de archivo descriptivos para no confundirte después con múltiples gráficos guardados.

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
Comparar dos o más series de datos en una sola vista facilita ver relaciones y diferencias. Cada llamada a `plot()` añade una nueva línea al mismo lienzo. `label` asigna un nombre a cada línea y `legend()` crea la leyenda que explica qué color corresponde a qué dato.

Aquí comparamos temperaturas máximas y mínimas. `ejes.plot` dibuja la línea roja para máximas y la azul para mínimas. `fill_between` pinta un área translúcida entre ambas para resaltar la diferencia. `ejes.legend()` muestra las etiquetas que definimos con `label`.

No abuses del número de líneas. Si pones demasiadas, el gráfico se vuelve un nudo imposible de leer. Elige solo las series más relevantes y usa colores contrastantes para que se distingan fácilmente.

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
