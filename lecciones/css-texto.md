## Letra cómoda de leer
El objetivo de la tipografía es que el lector no se fatigue. `font-size` define el tamaño, `line-height` el espacio entre líneas y el largo de línea controla cuántos caracteres caben antes de saltar. Mantener 16 px o más, un interlineado cercano a 1.5 y no más de 65 ch mejora la lectura.

En el ejemplo, el párrafo muestra cómo el texto se ve con un espacio razonable entre líneas, evitando que el contenido se vea apretado. El uso de `ch` permite medir el ancho de la línea en unidades de carácter, lo que ayuda a limitar su longitud.

Evita usar `line-height` en valores absolutos como 20 px; prefícalo con `em` o `rem` para que se escale con el tamaño de fuente y mantenga la proporción.

```html
<p>Leer en pantalla cansa más que en papel. Un poco
de aire entre las líneas ayuda a no perderse.</p>
```
```css
p {
  font-size: 18px;
  line-height: 1.6;
  max-width: 60ch;
}
```
@ = style("p", "line-height") | 28.8px

?? ¿Por qué `line-height: 1.6` va sin unidad?
+ Se multiplica por el tamaño de letra de cada elemento
- Porque son píxeles | Serían 1.6 píxeles y las líneas se pisarían.
- Es un error que el navegador perdona | Es la forma recomendada.
= Si la letra crece, el interlineado crece con ella.

## Unidades que respetan a la persona
`rem` es una unidad que se basa en el tamaño de fuente raíz del navegador. Si el usuario cambia su configuración a 18 px, todo lo que use `rem` crecerá proporcionalmente, garantizando accesibilidad. `px` no se adapta.

El código muestra un `h1`, un párrafo y un `small`. Al usar `rem` para la altura de línea y el tamaño de fuente, el texto se ajusta a la preferencia del usuario, mientras que los bordes en `px` se mantienen fijos.

No mezcles `rem` y `px` sin razón: usar `px` para la altura de línea puede romper la escala de accesibilidad.

```html
<h1>Título</h1>
<p>Texto normal</p>
<small>Letra chica</small>
```
```css
h1 { font-size: 2rem; }
p { font-size: 1rem; margin: 1.5rem 0; }
small { font-size: 0.875rem; }
```
@ = style("h1", "font-size") + " " + style("small", "font-size") | 32px 14px

? Con la configuración normal, ¿cuánto mide `1.5rem`?
```html
<p>Hola</p>
```
```css
p { font-size: 1.5rem; }
```
@ = style("p", "font-size") | 24px
+ 24 píxeles
- 15 píxeles | La base es 16, no 10.
- 1.5 píxeles | `rem` multiplica la letra base.
= 1.5 × 16 = 24.

## Colores y variables
Los colores se repiten a menudo, lo que dificulta cambios. Con variables CSS, declaras un valor en `:root` y lo reutilizas con `var()`. Así, cambiar un color en un solo lugar actualiza toda la página.

El ejemplo crea un título y un botón; ambos pueden usar la variable `--color-primary`. Al modificarla en `:root`, ambos elementos cambian automáticamente.

Evita definir variables con nombres genéricos como `--color`; usa nombres descriptivos para saber qué representa cada una.

```html
<h1>Panadería</h1>
<button>Pedir</button>
```
```css
:root {
  --marca: #0a706b;
  --papel: #eaf0ef;
}
body { background: var(--papel); }
h1 { color: var(--marca); }
button {
  background: var(--marca);
  color: white;
  border: 0;
  padding: 12px 20px;
}
```
@ = style("h1", "color") === style("button", "background-color") | true

? ¿Qué va en el hueco para usar la variable?
```html
<p>Hola</p>
```
```css
:root { --acento: rgb(200, 0, 0); }
p { color: ____; }
```
@ = style("p", "color") | rgb(200, 0, 0)
+ `var(--acento)`
- `--acento` | Así se crea. Para leerla hace falta `var()`.
- `$acento` | Eso es de Sass, otra herramienta.
= Cambias el valor en un lugar y se actualiza en todos.

## Error típico: gris sobre gris
El contraste afecta la legibilidad. Un texto gris claro sobre fondo gris puede ser invisible bajo luz solar. La regla de 4.5:1 garantiza que el texto sea distinguible. Además, no confíes solo en el color para comunicar.

El código muestra tres párrafos: uno con contraste insuficiente (`mal`), otro con contraste adecuado (`bien`) y un mensaje de error con icono. El icono ayuda a quienes no distinguen colores.

No uses solo el color para indicar errores o estados; combina texto, iconos o formas para asegurar comprensión universal.

```html
<p class="mal">¿Puedes leer esto con sol?</p>
<p class="bien">¿Y esto?</p>
<p class="error">✗ Falta el correo</p>
```
```css
.mal { color: #bbbbbb; }
.bien { color: #4d666a; }
.error { color: #b0281a; font-weight: 600; }
```
@ = style(".error", "font-weight") | 600

? ¿Cuál comunica mejor que un campo tiene un problema?
+ Borde rojo y el mensaje «Falta el correo»
- Solo el borde rojo | Quien no distingue ese color no ve ningún cambio.
- Un sonido | No todos pueden oírlo, y sobresalta.
= El color refuerza; el texto explica.
