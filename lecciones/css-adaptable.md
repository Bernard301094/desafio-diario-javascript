## Primero, el celular
Escribe los estilos para la pantalla más angosta y agrega lo demás cuando haya espacio. Es más simple: en el celular casi todo va en una columna, que es lo que ya hace el navegador.

Hace falta esta línea en el `head`. Sin ella, el celular finge tener una pantalla de computadora y achica todo.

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
Una media query aplica reglas solo si se cumple una condición. Con `min-width`, a partir de cierto ancho.

No pienses en modelos de teléfono: ensancha la página y pon el corte donde el diseño empiece a verse mal.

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
`clamp(mínimo, ideal, máximo)` hace que un tamaño crezca con la pantalla sin pasarse. `vw` es un 1 % del ancho de la pantalla.

Las imágenes necesitan su propia regla, o se salen: `max-width: 100%` y `height: auto`, para no deformarse.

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
La página se mueve de lado a lado en el celular: algo es más ancho que la pantalla. Los culpables de siempre son un ancho fijo, una imagen sin límite, una tabla o una palabra larguísima.

No lo tapes con `overflow: hidden` en `body`: puede cortar contenido. Encuentra el elemento y ponle un límite. Este ejemplo está roto: arréglalo.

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
