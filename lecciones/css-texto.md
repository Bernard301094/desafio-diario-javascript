## Letra cómoda de leer
Tres propiedades hacen casi todo el trabajo: `font-size`, `line-height` y el largo de la línea.

Para el texto normal, 16 píxeles o más, un interlineado cercano a 1.5 y no más de unos 65 caracteres por línea. `ch` mide eso: más o menos el ancho de un carácter.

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
`rem` se mide respecto al tamaño de letra que la persona eligió en su navegador, que suele ser 16. Quien necesita letra grande la verá grande también en tu página. Con `px`, no.

Usa `rem` para letras y espacios, y `px` para detalles como un borde.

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
Un color se escribe con nombre, `teal`, en hexadecimal, `#10272b`, o con `rgb()`. Si lo repites en diez lugares, cambiarlo es un problema.

Una variable de CSS lo resuelve: se crea con dos guiones y se usa con `var()`. En `:root` vale para toda la página.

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
El texto gris claro queda elegante en tu pantalla y no se lee en la calle, con sol. La recomendación es un contraste de al menos 4.5 a 1 entre el texto y su fondo.

Y no uses solo el color para decir algo: quien no distingue rojo de verde necesita también un texto o un icono.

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
