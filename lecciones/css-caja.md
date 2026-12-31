## Todo es una caja
Imagina una hoja de papel con un marco: el texto es el contenido, el espacio interno es el relleno, el marco es el borde y la distancia al resto de papeles es el margen. Cada capa tiene su función y juntas forman la caja que ves en pantalla. Cuando veas `padding` o `margin`, piensa en el interior y exterior del marco respectivamente. No confundas el margen con el relleno: el primero está fuera del borde y el segundo dentro.

En el ejemplo `<p class="nota">Con relleno y margen</p>` y `<p class="nota">Otra igual</p>` los dos párrafos comparten la misma clase, por lo que ambos tienen el mismo `padding` y `margin`. El relleno colorea el fondo del párrafo, mientras que el margen separa cada párrafo del siguiente. Observa cómo el espacio entre ellos proviene del margen, no del contenido.

Tip: al definir márgenes, usa unidades consistentes (px, em, %) y verifica en el inspector que el `padding` no sea cero si esperas un fondo interior. Un error típico es pensar que el margen controla el espacio interno; eso corresponde al `padding`.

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
El ancho que defines puede no ser el que ves porque, por defecto, el navegador suma `padding` y `border` al `width`. Así, una caja con `width:200px`, `padding:20px` y `border:2px` termina midiendo 244px, como si le añadiera capas externas. Esta regla permite que el contenido tenga siempre el mismo espacio interno, pero complica el cálculo total.

Al aplicar `box-sizing: border-box` en el `<div class="a">200 + relleno + borde</div>` y `<div class="b">200 en total</div>`, el ancho que escribes (200px) incluye ya el relleno y el borde. Por eso la caja `b` muestra exactamente 200px sin importar cuánto `padding` o `border` tenga. Es una práctica común aplicar `* { box-sizing: border-box; }` al inicio del CSS para que todas las cajas se comporten así.

Tip: si cambias `box-sizing` solo en algunos elementos, revisa que no haya inconsistencias de ancho entre contenedores e hijos. Un error frecuente es olvidar aplicar `border-box` a los elementos que usan `width` fijo, lo que genera desbordes inesperados.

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
Un ancho fijo como `width:800px` no se adapta a pantallas pequeñas; la caja se sale y crea scroll horizontal. `max-width` permite establecer un límite máximo, pero deja que el ancho sea menor si el contenedor es más estrecho, logrando una caja flexible. Con `margin:0 auto` el espacio sobrante se reparte igual a ambos lados, centrando la caja horizontalmente.

En el `<article>` del ejemplo, el `max-width` limita la anchura de la columna de texto y `margin:0 auto` la centra. Así, en pantallas anchas el texto no se extiende de extremo a extremo, y en móviles la columna se reduce manteniendo legibilidad. El `<h1>` y `<p>` heredan ese ancho limitado, mejorando la experiencia de lectura.

Tip: combina `max-width` con unidades relativas como `%` o `rem` para mayor flexibilidad. Evita usar `width` fijo junto a `margin:auto`, pues el centrado solo funciona cuando el ancho es menor que el contenedor.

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
`border-radius` corta las esquinas de la caja, creando curvas. Funciona incluso si la caja no tiene borde visible, pues recorta también el fondo. Cuando el radio es `50%` y la caja es cuadrada, los cuatro lados se curvan hasta formar un círculo perfecto, útil para avatares o botones redondos.

En el ejemplo `<p class="tarjeta">Oferta</p>` y `<div class="punto"></div>` la clase `tarjeta` probablemente tiene `border-radius:8px` para esquinas suaves, mientras que `punto` usa `border-radius:50%` para obtener un círculo. Observa cómo el fondo se adapta a la forma redondeada.

Tip: al usar `border-radius` con valores altos, verifica que el contenido interno no se corte. Un error común es aplicar un radio grande a un elemento con texto largo, lo que puede hacer que el texto se salga del contenedor visible.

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
Cuando dos márgenes verticales se encuentran, el navegador no los suma; el mayor de los dos prevalece. Este comportamiento, llamado colapso de márgenes, evita espacios dobles innecesarios entre bloques y mantiene una separación limpia.

En el código `<p class="uno">Margen de 30 abajo</p>` y `<p class="dos">Margen de 20 arriba</p>` el primer párrafo tiene `margin-bottom:30px` y el segundo `margin-top:20px`. El espacio resultante entre ellos será 30px, no 50px, porque el margen mayor domina. Es una característica del modelo de caja que a veces sorprende a los principiantes.

Tip: si necesitas un espacio exacto entre dos elementos, usa `padding` interno o un contenedor extra en lugar de depender solo de márgenes. Un error típico es esperar que los márgenes se sumen y acabar con una separación menor de la esperada.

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
