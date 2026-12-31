## Primero, el celular
En el móvil todo se muestra en una sola columna porque el navegador aplica automáticamente un flujo vertical. Añadir la meta‑etiqueta `viewport` hace que el navegador reconozca el ancho real del dispositivo y no lo escale como una pantalla de escritorio.

El código muestra el `meta name="viewport"` con `content="width=device-width, initial-scale=1"`. Esta línea le dice al navegador que use el ancho del dispositivo y que la escala inicial sea 1, evitando que el contenido se vea demasiado pequeño.

Un error común es olvidar el `viewport`, lo que hace que la página se vea como si fuera una ventana de escritorio y se reduzca demasiado en el móvil. Siempre inclúyelo al principio del `head`.

```html fijo
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport"
    content="width=device-width, initial-scale=1">
  <title>Panadería Sol</title>
  <link rel="stylesheet" href="estilos.css">
</head>
<body>
  <h1>Pan recién hecho</h1>
</body>
</html>
```

? En tu celular la página se ve diminuta, como una de computadora alejada. ¿Qué falta?
+ La etiqueta `meta` de `viewport`
- Letras más grandes | Se seguiría viendo alejada.
- Un `max-width` | El problema es anterior: el celular simula una pantalla ancha.
= Es la primera línea que se olvida y la que más se nota.

## Cambiar según el ancho
Las media queries se activan cuando la condición se cumple. Con `@media (min-width: 768px)` se añaden reglas solo cuando la ventana es al menos de 768 px de ancho, lo que suele ser el punto de ruptura entre móvil y tablet.

El ejemplo muestra un `div` con la clase `planes` que contiene tres párrafos. Cuando la ventana alcanza el ancho mínimo, se pueden aplicar estilos diferentes, como cambiar la disposición de los planes.

Los principiantes a veces usan `max-width` en lugar de `min-width`, lo que hace que los estilos se apliquen en dispositivos más pequeños. Usa `min-width` para diseñar primero en móvil y luego ampliar.

```html ancho
<div class="planes">
  <p>Gratis</p><p>Mensual</p><p>Anual</p>
</div>
```
```css
.planes {
  display: grid;
  gap: 12px;
}
p { margin: 0; padding: 20px; background: #dcefe2; }

@media (min-width: 600px) {
  .planes {
    grid-template-columns: repeat(3, 1fr);
  }
}
```
@ await viewport(360); return String(box("p:last-child").top > box("p").top); | true
@ await viewport(900); return String(box("p:last-child").top === box("p").top); | true

? ¿Qué va en el hueco para que se aplique desde 700 píxeles?
```html
<p>Hola</p>
```
```css
p { color: black; }
@media (____) {
  p { color: green; }
}
```
@ await viewport(500); return style("p", "color"); | rgb(0, 0, 0)
@ await viewport(800); return style("p", "color"); | rgb(0, 128, 0)
+ `min-width: 700px`
- `max-width: 700px` | Es al revés: hasta 700.
- `width: 700px` | Solo con ese ancho exacto.
= `min-width` se lee «como mínimo».

## Medidas que crecen solas
`clamp(mínimo, ideal, máximo)` permite que un valor crezca con el ancho de la pantalla pero sin exceder los límites definidos. `vw` representa el 1 % del ancho de la ventana, por lo que se adapta automáticamente.

El código muestra un `h1` cuyo tamaño crece con `clamp(2rem, 5vw, 4rem)`. La imagen tiene `max-width: 100%` y `height: auto` para que no se salga del contenedor y mantenga su proporción.

Un error frecuente es usar `width` fijo en píxeles en la imagen, lo que provoca desbordes en pantallas pequeñas. Usa siempre porcentajes o `max-width` para imágenes.

```html ancho
<h1>Título que crece</h1>
<img src="foto.svg" alt="Montañas" width="1200" height="750">
```
```css
h1 {
  font-size: clamp(1.75rem, 6vw, 3.5rem);
}
img {
  max-width: 100%;
  height: auto;
}
```
@ await viewport(300); return style("h1", "font-size") + " " + (box("img").width <= 300); | 28px true
@ await viewport(900); return style("h1", "font-size"); | 54px

?? ¿Por qué `height: auto` en la imagen?
+ Para que la altura acompañe al ancho y no se deforme
- Para que cargue más rápido | No cambia el peso del archivo.
- Porque sin eso no se ve | Se ve, pero aplastada.
= Si limitas el ancho y la altura queda fija, la imagen se estira.

## Error típico: el desborde
El desbordamiento ocurre cuando algún elemento es más ancho que la ventana. Palabras largas, tablas o anchos fijos son culpables comunes. No uses `overflow: hidden` en `body`, ya que oculta contenido útil.

El ejemplo muestra una `div` con la clase `caja` y un párrafo con una palabra muy larga. Al no limitar su ancho, la página se desplaza horizontalmente en dispositivos móviles.

Los principiantes suelen ignorar el `word-wrap: break-word` o `overflow-wrap: break-word`. Añádelo a los textos largos para que se ajusten sin romper la estructura.

```html
<div class="caja">Mido demasiado</div>
<p>supercalifragilisticoespialidoso@correo.ejemplo.com</p>
```
```css
.caja {
  width: 500px;
  background: #f8e1dd;
}
p { overflow-wrap: anywhere; }
```
@ await viewport(320); return String(box(".caja").right > 320); | true

?? ¿Cómo se arregla `.caja` sin perder el tamaño en pantallas grandes?
+ `max-width: 500px`
- `width: 320px` | Se vería pequeña en las grandes, y en un celular de 300 también se saldría.
- `font-size: 10px` | El ancho no depende de la letra.
= Un límite en lugar de una medida fija. Casi siempre es esa la solución.
