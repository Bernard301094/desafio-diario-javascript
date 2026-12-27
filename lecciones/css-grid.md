## Filas y columnas
Flex piensa en una línea. Grid piensa en una cuadrícula: defines las columnas y los elementos se van colocando solos.

`fr` es una parte del espacio disponible: `1fr 1fr` son dos columnas iguales.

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
`repeat(3, 1fr)` es más corto que escribirlo tres veces. Y puedes mezclar medidas fijas con partes: `200px 1fr` es una barra lateral fija y el resto para el contenido.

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
Esta línea resuelve la mayoría de las galerías: tantas columnas como quepan, de 140 píxeles por lo menos, y que se repartan lo que sobre.

Sin media queries: en el celular salen dos y en una pantalla grande, muchas más. Toca **Ver en pantalla ancha** para comprobarlo.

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
No compiten. Usa flex cuando el contenido manda y va en una línea: un menú, unos botones, una etiqueta. Usa grid cuando manda la estructura: tarjetas alineadas en filas y columnas, o la página entera.

Se combinan: la página en grid y, dentro, una cabecera en flex. También puedes hacer que un elemento ocupe varias columnas.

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
