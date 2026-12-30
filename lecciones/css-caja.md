## Todo es una caja
Cada elemento es un rectángulo con capas: el contenido, el relleno (`padding`), el borde (`border`) y el margen (`margin`).

El relleno está por dentro y lleva el color de fondo. El margen está por fuera y separa de los demás.

```html
<p class="nota">Con relleno y margen</p>
<p class="nota">Otra igual</p>
```
```css
.nota {
  background: #fbf3bd;
  padding: 16px;
  border: 2px solid #10272b;
  margin: 24px 0;
}
```
@ = style(".nota", "padding-left") + " " + style(".nota", "margin-top") | 16px 24px

? El texto está pegado al borde de su caja. ¿Qué propiedad lo separa?
+ `padding`
- `margin` | Separa la caja de las demás, no el texto de su borde.
- `border` | Haría el borde más grueso.
= Aire por dentro, `padding`. Aire por fuera, `margin`.

## Cuánto mide de verdad
Por defecto, `width` es solo el contenido: el relleno y el borde se suman por fuera. Una caja de 200 puede medir 244.

Con `box-sizing: border-box`, el ancho que escribes es el total. Casi todos los proyectos empiezan aplicándolo a todo.

```html
<div class="a">200 + relleno + borde</div>
<div class="b">200 en total</div>
```
```css
div {
  width: 200px;
  padding: 20px;
  border: 2px solid teal;
  margin-bottom: 12px;
}
.b { box-sizing: border-box; }
```
@ = box(".a").width + " " + box(".b").width | 244 200

? ¿Cuánto mide de ancho?
```html
<div>Caja</div>
```
```css
div {
  box-sizing: border-box;
  width: 100px;
  padding: 10px;
}
```
@ = box("div").width | 100
+ 100 píxeles
- 120 píxeles | Eso sería sin `border-box`: 100 + 10 + 10.
- 80 píxeles | Eso es lo que queda para el contenido.
= Con `border-box`, el relleno se descuenta del interior.

## Anchos que se adaptan
Un ancho fijo no cabe en todas las pantallas. `max-width` pone un límite, pero deja que se achique. Con `margin: 0 auto`, el espacio que sobra se reparte a los lados y la caja queda centrada.

Es la forma de que un texto no se estire de lado a lado en una pantalla grande.

```html ancho
<article>
  <h1>Una columna cómoda</h1>
  <p>Las líneas muy largas cansan: al terminar una,
  cuesta encontrar dónde empieza la siguiente.</p>
</article>
```
```css
article {
  max-width: 400px;
  margin: 0 auto;
  padding: 16px;
  background: #eaf0ef;
}
```
@ await viewport(300); return String(box("article").width <= 300); | true
@ await viewport(900); return box("article").width + " " + Math.round(box("article").left + box("article").width / 2); | 432 450

? ¿Qué diferencia hay entre `width: 600px` y `max-width: 600px`?
+ La primera se sale en un celular; la segunda se achica
- Ninguna en pantallas grandes ni pequeñas | En una de 360 la primera se desborda.
- La segunda obliga a medir por lo menos 600 | Eso es `min-width`.
= Piensa en límites, no en medidas exactas.

## Esquinas redondeadas
`border-radius` redondea las esquinas de la caja, también si no tiene borde: recorta el fondo. Con `50%` en una caja cuadrada sale un círculo.

```html
<p class="tarjeta">Oferta</p>
<div class="punto"></div>
```
```css
.tarjeta {
  padding: 12px;
  background: #fff3b0;
  border-radius: 14px;
}
.punto {
  width: 40px;
  height: 40px;
  background: #0a706b;
  border-radius: 50%;
}
```
@ = style(".tarjeta", "border-top-left-radius") | 14px

? Una caja mide 80 × 40 y le pones `border-radius: 50%`. ¿Qué se ve?
+ Un óvalo
- Un círculo | Saldría un círculo si midiera lo mismo de ancho que de alto.
- Un rectángulo con las puntas apenas curvas | Eso da un valor pequeño, como `6px`.
= El porcentaje se calcula sobre cada lado, así que la curva sigue la forma de la caja.

## Error típico: márgenes que se juntan
Dos márgenes verticales que se tocan no se suman: queda el mayor. Aquí hay 30 debajo de uno y 20 encima del otro, y la separación es 30.

No es un fallo: evita huecos dobles entre párrafos. Pero sorprende la primera vez.

```html
<p class="uno">Margen de 30 abajo</p>
<p class="dos">Margen de 20 arriba</p>
```
```css
p { background: #dcefe2; margin: 0; }
.uno { margin-bottom: 30px; }
.dos { margin-top: 20px; }
```
@ = box(".dos").top - box(".uno").bottom | 30

?? ¿Cómo separas varios elementos sin pensar en esto?
+ Con `gap`, en un contenedor flex o grid
- Sumando los dos márgenes a mano | Tendrías que recalcularlo cada vez que cambie uno.
- Con varios `<br>` | Es un salto de línea para el texto, no una separación.
= `gap` pone el espacio solo entre los elementos. Lo verás en flexbox.
