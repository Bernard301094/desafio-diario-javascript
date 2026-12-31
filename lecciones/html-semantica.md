## Las partes de una página
Imagina una casa: la entrada es el `header`, el pasillo de acceso es `nav`, la sala principal es `main` y el sótano es `footer`. Estas etiquetas le dicen al navegador la función de cada zona.

En el ejemplo, `header` contiene el nombre de la panadería y un menú `nav` con enlaces. La sección `main` muestra el título y la hora de apertura, mientras `footer` indica la dirección física.

No uses `div` para estas zonas. Si un lector de pantalla escucha una página, necesita saber dónde está el menú o el contenido principal para navegar con facilidad.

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
Piensa en `article` como un artículo de periódico completo que puedes recortar y leer solo. `section` es un capítulo dentro de un libro. `div` es una simple caja sin significado.

Aquí, `main` agrupa el blog. Cada entrada es un `article` con su propio título `h2` y texto. Esto indica que cada bloque es independiente y tiene sentido por sí mismo.

Si solo necesitas agrupar elementos para aplicar estilos CSS sin que tengan un rol específico, usa `div`. Pero si el contenido tiene un tema propio, `article` es la mejor opción.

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
Un `button` se usa para ejecutar acciones dentro de la página, como guardar o calcular. Un `a` se usa para navegar a otra dirección. Un `div` con clic no es accesible.

El código muestra un `button` para agregar al carrito y un enlace `a` para ver el carrito. El `div` con clase `boton` es un error porque no responde al teclado ni al foco.

Evita crear botones con `div`. Los usuarios con teclado o lectores de pantalla no podrán interactuar con ellos, lo que hace tu sitio inaccesible y difícil de usar.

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
Usar solo `div` para todo se llama divitis. Es como escribir una carta sin párrafos: se ve igual, pero es más difícil de leer y entender para las tecnologías de asistencia.

El ejemplo usa `time` para la fecha, `figure` para la imagen y `figcaption` para su descripción. Estas etiquetas dan contexto específico que un `div` no puede ofrecer.

Antes de escribir `div`, pregúntate si hay una etiqueta semántica que describa el contenido. Usar `time`, `figure` o `blockquote` mejora la accesibilidad y el SEO de tu página.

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
