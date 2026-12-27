## Las partes de una página
Casi todas las páginas tienen las mismas partes, y cada una tiene su etiqueta: `header` para la cabecera, `nav` para el menú, `main` para lo principal y `footer` para el pie.

Se ven igual que un `div`. La diferencia: el navegador y los lectores de pantalla saben qué son.

```html
<header>
  <p>Panadería Sol</p>
  <nav>
    <a href="/">Inicio</a>
    <a href="/panes">Panes</a>
  </nav>
</header>
<main>
  <h1>Pan recién hecho</h1>
  <p>Abrimos a las 7.</p>
</main>
<footer>Calle Luna 5</footer>
```
@ = has("header nav a") && has("main h1") && has("footer") | true

? ¿Cuántos `main` visibles puede tener una página?
+ Uno
- Uno por cada sección | Las secciones van dentro de `main`.
- Los que quieras | Si todo es lo principal, nada lo es.
= Hay lectores de pantalla con un atajo para saltar a `main`. Tiene que haber un solo destino.

## Agrupar el contenido
`article` es algo que se entiende por sí solo: una noticia, un producto, un comentario. `section` es una parte de algo mayor, y casi siempre empieza con un título.

Cuando solo necesitas agrupar para dar estilo, y no hay ningún significado, usa `div`.

```html
<main>
  <h1>Blog</h1>
  <article>
    <h2>Aprendí flexbox</h2>
    <p>Por fin puedo centrar.</p>
  </article>
  <article>
    <h2>Mi primera página</h2>
    <p>Tres párrafos y un enlace.</p>
  </article>
</main>
```
@ = texts("article h2").length | 2

? Una tarjeta de producto en una tienda, ¿qué etiqueta le va mejor?
+ `article`
- `div` | Funciona, pero pierde el significado.
- `aside` | `aside` es para algo secundario, al margen de lo principal.
= La prueba: si la sacas de la página y la pones en otra, ¿se sigue entendiendo?

## Un botón es un botón
Si al tocarlo pasa algo en la página, usa `button`. Si lleva a otra dirección, usa `a`. Un `div` con un clic se ve igual, pero no recibe el foco del teclado ni se activa con Intro.

La etiqueta correcta trae todo eso gratis.

```html
<button type="button">Agregar al carrito</button>
<p><a href="/carrito">Ver el carrito</a></p>

<!-- Evítalo: -->
<div class="boton">Agregar al carrito</div>
```
@ = has("button[type=button]") | true

? ¿Qué usarías para abrir un menú?
+ `button`
- `a href="#"` | No lleva a ningún sitio: es un botón disfrazado de enlace.
- `span` | No se puede usar con el teclado.
= Hacer algo, `button`. Ir a algún lugar, `a`.

## Error típico: todo con div
Una página hecha solo con `div` se ve bien y no dice nada. A eso le llaman «divitis».

Antes de escribir `div`, pregúntate si hay una etiqueta que diga lo que es. Las que más se olvidan: `time` para fechas, `figure` con `figcaption` para una imagen con su pie y `blockquote` para citas.

```html
<article>
  <h2>Concierto</h2>
  <p>Es el <time datetime="2027-01-15">15 de enero</time>.</p>
  <figure>
    <img src="foto.svg" alt="El escenario al aire libre"
      width="240">
    <figcaption>El lugar del concierto</figcaption>
  </figure>
</article>
```
@ = attr("time", "datetime") | 2027-01-15

? ¿Qué gana una página con etiquetas con significado?
+ La entienden mejor las personas que no la ven, los buscadores y quien lee el código
- Carga más rápido | El peso es casi el mismo.
- Se ve mejor sin CSS | El aspecto casi no cambia.
= Una estructura clara sirve a todos, también a ti dentro de seis meses.
