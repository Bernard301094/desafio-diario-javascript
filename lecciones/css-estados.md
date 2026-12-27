## Responder a la persona
Una pseudoclase elige un elemento según lo que pasa: `:hover` con el ratón encima, `:active` mientras lo tocas, `:disabled` cuando no se puede usar.

En el celular no hay ratón: no escondas nada importante detrás de `:hover`. Usa `:active` para que se note el toque.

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
Quien usa el teclado avanza con Tab, y necesita saber dónde está. El navegador dibuja un contorno: si lo quitas con `outline: none`, dejas a esa persona a ciegas.

Si no te gusta, cámbialo. `:focus-visible` lo muestra al usar el teclado y no al tocar.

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
`transition` hace que un cambio ocurra poco a poco: qué propiedad y cuánto dura. Va en el estado normal, para que funcione al ir y al volver.

Entre 150 y 300 milisegundos se siente ágil. Anima `transform` y `opacity`: son las que mejor funcionan en un teléfono modesto.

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
A algunas personas el movimiento les produce mareo, y lo tienen desactivado en su teléfono. `prefers-reduced-motion` te lo dice: respétalo.

De la misma forma, `prefers-color-scheme` te dice si prefieren el modo oscuro. Con variables, son pocas líneas.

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
