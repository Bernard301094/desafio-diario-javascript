## Responder a la persona
Las pseudoclases son como filtros que el navegador aplica según la interacción del usuario. `:hover` se activa cuando el cursor está sobre un elemento, `:active` mientras se pulsa o toca, y `:disabled` indica que el elemento no es usable. Así el estilo cambia sin necesidad de JavaScript.

En el código de ejemplo hay dos botones: `<button>Tócame</button>` que reaccionará con `:active` al tocarlo, y `<button disabled>No disponible</button>` que permanece inactivo porque lleva el atributo `disabled`.

Un error frecuente es confiar solo en `:hover` para mostrar información importante; en pantallas táctiles no hay cursor y el contenido quedará oculto. Usa `:active` o combina con otras pseudoclases para garantizar la accesibilidad.

```html
<button>Tócame</button>
<button disabled>No disponible</button>
```
```css
button {
  padding: 14px 20px;
  border: 0;
  background: #f7df1e;
}
button:active {
  background: #10272b;
  color: white;
}
button:disabled {
  opacity: 0.5;
}
```
@ = declared("button:active", "color") | white
@ = style("button:disabled", "opacity") | 0.5

? Un menú que solo aparece con `:hover`, ¿qué problema tiene?
+ En una pantalla táctil no hay forma cómoda de abrirlo
- Consume más batería | No es un problema de rendimiento.
- `:hover` no funciona en enlaces | Funciona en cualquier elemento.
= Lo que solo existe con el ratón, para mucha gente no existe.

## El foco se tiene que ver
El foco visual muestra dónde está el cursor del teclado, esencial para usuarios que navegan con Tab. El navegador dibuja un contorno por defecto; si lo eliminas con `outline: none` dejas a esas personas sin referencia.

En el ejemplo se muestra un `<label>` y un `<input>` y un `<button>`. Cuando el usuario llega al `<input>` con Tab, el navegador dibuja el contorno. Con `:focus-visible` puedes cambiar ese estilo solo cuando el foco proviene del teclado, sin afectar al toque.

No quites el contorno a menos que lo reemplaces por otro indicativo visible. Un error típico es usar `outline: none` sin ofrecer una alternativa, lo que rompe la accesibilidad para usuarios de teclado.

```html
<label for="n">Nombre</label>
<input id="n">
<button>Enviar</button>
```
```css
input, button {
  padding: 12px;
  border: 1px solid #4d666a;
}
:focus-visible {
  outline: 3px solid #0b63c4;
  outline-offset: 2px;
}
```
@ = declared(":focus-visible", "outline-width") | 3px

? ¿Qué haces si el contorno del foco no combina con el diseño?
+ Le pongo otro color o grosor, siempre visible
- Lo quito con `outline: none` | Quien navega con el teclado no sabría dónde está.
- Lo dejo solo en los enlaces | Hace falta en todo lo que se puede usar.
= Se puede cambiar, no desaparecer.

## Cambios suaves
`transition` permite que los cambios de estilo ocurran de forma gradual, creando animaciones suaves. Se declara en el estado base del elemento, indicando la propiedad a animar y la duración, y funciona tanto al entrar como al salir del estado.

En el ejemplo `<button>Mantén presionado</button>` podrías añadir `transition: background-color 200ms, transform 200ms;` y luego definir en `:active` un `background-color` distinto y un `transform: scale(0.95)`. El navegador interpolará esos valores durante 200 ms.

Un consejo práctico es limitar las transiciones a propiedades que no requieran repintado costoso, como `transform` y `opacity`. Evita animar colores o tamaños en dispositivos modestos, ya que pueden afectar el rendimiento.

```html
<button>Mantén presionado</button>
```
```css
button {
  padding: 16px 24px;
  border: 0;
  background: #0a706b;
  color: white;
  transition: transform 200ms, background-color 200ms;
}
button:active {
  transform: scale(0.94);
  background: #10272b;
}
```
@ = style("button", "transition-duration") | 0.2s, 0.2s

? ¿Dónde va `transition`?
+ En la regla normal del elemento
- En la regla `:active` | Animaría al presionar, pero al soltar volvería de golpe.
- En `:root` | Solo afectaría a ese elemento.
= Así vale para los dos sentidos.

## Error típico: movimiento para todos
Algunas personas experimentan mareos con animaciones, y pueden activar la preferencia `prefers-reduced-motion` en su sistema. Con CSS puedes detectar esa preferencia y desactivar o simplificar las transiciones.

En el ejemplo `<p>Cambia tu teléfono a modo oscuro y mira.</p>` podrías envolver tus reglas dentro de `@media (prefers-reduced-motion: reduce) { * { transition: none; } }` y también usar `@media (prefers-color-scheme: dark)` para adaptar colores. Solo necesitas unas pocas líneas de código.

Un error común es aplicar animaciones sin comprobar esta preferencia, lo que puede generar incomodidad. Siempre incluye una rama que elimine o reduzca los efectos cuando el usuario haya indicado que prefiere menos movimiento.

```html
<p>Cambia tu teléfono a modo oscuro y mira.</p>
```
```css
:root { --fondo: white; --texto: #10272b; }

@media (prefers-color-scheme: dark) {
  :root { --fondo: #0f2226; --texto: #e6f0ef; }
}
@media (prefers-reduced-motion: reduce) {
  * { transition: none; animation: none; }
}

body {
  background: var(--fondo);
  color: var(--texto);
}
```
@ = declared("*", "animation-name") | none

? ¿Qué conviene hacer con `prefers-reduced-motion`?
+ Quitar o reducir las animaciones que no son imprescindibles
- Mostrar un aviso y no cambiar nada | La persona ya dijo lo que prefiere.
- Hacerlas más rápidas | Un movimiento brusco es peor.
= La página tiene que entenderse igual sin ninguna animación.
