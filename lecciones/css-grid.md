## Filas y columnas
Imagina una cuadrícula invisible sobre tu página. A diferencia de Flexbox, que alinea en una sola línea, Grid controla filas y columnas a la vez, ubicando cada pieza exactamente donde le corresponde.

En el código, el contenedor `.fotos` define una estructura de cuadrícula. Los cuatro párrafos numerados del uno al cuatro se distribuyen automáticamente en las celdas disponibles, sin necesidad de moverlos manualmente.

Evita usar Grid para listas simples de un solo elemento. Si solo necesitas alinear botones en una fila, Flexbox es más ligero y directo para esa tarea específica.

```html
<div class="fotos">
  <p>1</p><p>2</p><p>3</p><p>4</p>
</div>
```
```css
.fotos {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
p {
  margin: 0;
  padding: 20px;
  background: #dcefe2;
}
```
@ = box("p:nth-child(1)").top === box("p:nth-child(2)").top && box("p:nth-child(3)").top > box("p").top | true

? ¿Qué hace `grid-template-columns: 1fr 3fr`?
+ Dos columnas: la segunda, el triple de ancha
- Cuatro columnas | Hay una por cada valor escrito: son dos.
- Una columna y tres filas | Solo habla de columnas. Las filas se crean solas.
= Son cuatro partes: una para la primera y tres para la segunda.

## Repetir y combinar medidas
La unidad `fr` representa una fracción del espacio libre. Es como decir que una columna ocupa una parte del pastel, sin importar el tamaño exacto de la mesa donde se sirve.

En `.pagina`, usamos `repeat` para simplificar la sintaxis y combinar medidas. El `aside` tiene un ancho fijo, mientras que el `main` ocupa el resto del espacio disponible gracias a la unidad fraccional.

No escribas `1fr 1fr 1fr` manualmente. Usa siempre `repeat(3, 1fr)` para mantener tu código limpio, fácil de leer y mucho más sencillo de modificar en el futuro.

```html ancho
<div class="pagina">
  <aside>Menú</aside>
  <main>Contenido</main>
</div>
<div class="semana">
  <b>L</b><b>M</b><b>X</b><b>J</b><b>V</b><b>S</b><b>D</b>
</div>
```
```css
.pagina {
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 16px;
}
.semana {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}
aside { background: #fbf3bd; }
main { background: #eaf0ef; }
```
@ = box("aside").width | 100
@ = box("b:first-child").top === box("b:last-child").top | true

? ¿Qué va en el hueco para tener cuatro columnas iguales?
```html
<div><p>1</p><p>2</p><p>3</p><p>4</p></div>
```
```css
div {
  display: grid;
  grid-template-columns: ____;
}
```
@ = box("p").top === box("p:last-child").top && box("p").width === box("p:last-child").width | true
+ `repeat(4, 1fr)`
- `4fr` | Es una sola columna que ocupa todo.
- `repeat(1fr, 4)` | El número de repeticiones va primero.
= Primero cuántas y después de qué ancho.

## Tarjetas que se acomodan solas
Esta técnica crea columnas dinámicas que se ajustan al ancho de la pantalla. Es como un estante de libros que añade más filas automáticamente cuando tienes espacio de sobra en la pared.

La clase `.galeria` utiliza `auto-fill` y `minmax`. Esto permite que los párrafos de comida se acomoden solos: en móviles verás pocas columnas, pero en pantallas anchas aparecerán muchas más sin cambiar el código.

No agregues media queries para cada tamaño de pantalla si puedes usar `minmax`. Esta función hace el trabajo pesado por ti, ahorrándote horas de ajustes manuales y errores de cálculo.

```html ancho
<div class="galeria">
  <p>Pan</p><p>Café</p><p>Té</p>
  <p>Torta</p><p>Jugo</p><p>Fruta</p>
</div>
```
```css
.galeria {
  display: grid;
  grid-template-columns:
    repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}
p {
  margin: 0;
  padding: 24px 12px;
  background: #fbf3bd;
}
```
@ await viewport(360); return String([...document.querySelectorAll("p")].filter(p => p.getBoundingClientRect().top === document.querySelector("p").getBoundingClientRect().top).length); | 2
@ await viewport(900); return String([...document.querySelectorAll("p")].filter(p => p.getBoundingClientRect().top === document.querySelector("p").getBoundingClientRect().top).length); | 5

? ¿Qué significa `minmax(140px, 1fr)`?
+ Cada columna mide 140 o más, hasta repartirse todo el espacio
- Cada columna mide exactamente 140 | Ese es el mínimo; pueden crecer.
- Hay como máximo 140 columnas | Habla del ancho, no de la cantidad.
= El primer valor es el mínimo y el segundo, el máximo.

## Error típico: grid para todo, o flex para todo
Grid y Flexbox son complementarios, no rivales. Piensa en Grid como el plano de la casa y en Flexbox como la disposición de los muebles dentro de cada habitación específica.

En el `.panel`, la estructura general usa Grid para alinear los bloques de información. Dentro de cada bloque, podrías usar Flexbox para centrar el texto o los íconos con precisión milimétrica.

No intentes forzar un layout complejo solo con Flexbox. Si necesitas controlar filas y columnas a la vez, cambia a Grid. Combinar ambos te dará la máxima flexibilidad y control visual.

```html
<div class="panel">
  <p class="titulo">Resumen</p>
  <p>Ventas</p>
  <p>Visitas</p>
</div>
```
```css
.panel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.titulo { grid-column: 1 / -1; }
p {
  margin: 0;
  padding: 16px;
  background: #eaf0ef;
}
```
@ = box(".titulo").width === box(".panel").width | true

? Una fila de etiquetas de distinto largo que baja de línea si no cabe. ¿Qué usas?
+ Flex con `flex-wrap`
- Grid con columnas iguales | Las cortas dejarían huecos enormes.
- `float` | Era el truco antiguo: hoy no hace falta.
= Cada etiqueta mide lo que necesita: manda el contenido.
