## Etiquetas que rodean el contenido
Las etiquetas son como contenedores que describen el tipo de información que guardan; piénsalo como una caja rotulada que indica si dentro hay un título o un párrafo. Cada caja se abre con `<p>` y se cierra con `</p>`, manteniendo el orden. En el ejemplo `<h1>Mi viaje</h1>` marca el encabezado principal y los `<p>` envuelven los textos de la historia.

Al leer el código, el navegador interpreta `<h1>` como el título principal y cada `<p>` como un párrafo independiente. El `<strong>` dentro del segundo párrafo resalta la palabra “todos”. Así cada pieza tiene su significado y estilo se aplicará después con CSS.

Consejo: nunca mezcles etiquetas de apertura y cierre; siempre cierra en el mismo nivel. Un error típico es olvidar `</p>` y dejar texto fuera del contenedor, lo que rompe la estructura y dificulta la lectura por lectores de pantalla.

```html
<h1>Mi viaje</h1>
<p>Fuimos a la playa.</p>
<p>Llovió <strong>todos</strong> los días.</p>
```
@ = texts("h1, p").join("/") | Mi viaje/Fuimos a la playa./Llovió todos los días.
@ = text("p strong") | todos

? ¿Qué está mal en `<p>Hola<p>`?
+ La segunda etiqueta no cierra: falta la barra
- `p` tiene que ir en mayúscula | HTML acepta las dos formas, y lo habitual es en minúscula.
- Un párrafo necesita más texto | Puede tener una sola palabra.
= Para cerrar se escribe `</p>`. Sin la barra, el navegador entiende que empieza otro párrafo.

## Títulos en orden
Los encabezados forman una jerarquía, como los capítulos de un libro; `h1` es el título principal y `h2‑h6` son subsecciones. No controlan el tamaño visual, sino la organización del contenido para buscadores y lectores de pantalla.

En el código, `<h1>Receta de pan</h1>` introduce el tema, luego `<h2>Ingredientes</h2>` y `<h2>Preparación</h2>` dividen la receta, y los `<h3>` detallan pasos dentro de cada sección. Esta estructura permite saltar de título en título fácilmente.

Evita usar varios `h1` en una misma página; reserva solo uno para el tema principal y usa `h2`‑`h6` para los niveles inferiores. Así mantienes una jerarquía lógica y mejoras la accesibilidad.

```html
<h1>Receta de pan</h1>
<h2>Ingredientes</h2>
<p>Harina, agua y sal.</p>
<h2>Preparación</h2>
<h3>Amasar</h3>
<p>Diez minutos.</p>
<h3>Hornear</h3>
<p>Media hora.</p>
```
@ = texts("h2").length + texts("h3").length | 4

? Quieres un título más pequeño. ¿Qué haces?
+ Mantener el nivel que corresponde y cambiar el tamaño con CSS
- Usar `h4` en lugar de `h2` | Se ve más pequeño, pero el índice queda roto.
- Poner el texto en un `p` | Deja de ser un título para quien no ve la pantalla.
= El nivel dice dónde está en la estructura. El tamaño es solo aspecto.

## Listas
Las listas ordenadas (`ol`) y desordenadas (`ul`) son como listas de compras o pasos de una receta: cada ítem se coloca dentro de un `li`. La diferencia es que `ol` muestra números, útil cuando el orden importa.

En el ejemplo, `<ul>` agrupa los ítems “Pan” y “Leche” sin numeración, mientras que `<ol>` enumera los pasos “Hervir el agua” y “Echar el té”. Cada `li` está contenido directamente dentro de su lista padre.

Tip: no insertes otros tipos de etiquetas dentro de `ul` o `ol` que no sean `li`. Si necesitas subtítulos, colócalos dentro de un `li` o usa una lista anidada para mantener la validez del HTML.

```html
<h2>Comprar</h2>
<ul>
  <li>Pan</li>
  <li>Leche</li>
</ul>
<h2>Pasos</h2>
<ol>
  <li>Hervir el agua</li>
  <li>Echar el té</li>
</ol>
```
@ = texts("ul li").join() | Pan,Leche
@ = texts("ol > li").length | 2

? ¿Qué va en el hueco para que sea una lista numerada?
```html
<____>
  <li>Abrir la app</li>
  <li>Resolver el desafío</li>
</ol>
```
@ = texts("ol li").length | 2
+ `ol`
- `ul` | Esa es la de puntos, y además se cierra con `</ol>`.
- `li` | Es cada elemento, no la lista.
= La etiqueta que abre y la que cierra tienen que ser la misma.

## Una lista dentro de otra
Cuando un elemento necesita su propia lista, esa lista se coloca dentro del mismo `li`. Imagina una categoría que contiene sub‑elementos; la lista interna está “anidada” y pertenece al ítem externo.

En el código, el `li` “Bebidas” contiene otra `<ul>` con `li` “Té” y “Café”. El `li` externo se cierra solo después de cerrar la lista interna, garantizando que la estructura quede clara y bien anidada.

Error frecuente: cerrar el `li` antes de la lista interna o olvidar cerrar la lista interna. Siempre verifica que cada `<ul>` o `<ol>` tenga su `</ul>` o `</ol>` y que el `li` externo se cierre al final.

```html
<ul>
  <li>Bebidas
    <ul>
      <li>Té</li>
      <li>Café</li>
    </ul>
  </li>
  <li>Panes</li>
</ul>
```
@ = texts("li li").join() | Té,Café

? ¿Dónde se cierra el `li` de Bebidas?
+ Después del `</ul>` de la lista que tiene dentro
- Justo después de la palabra «Bebidas» | La segunda lista quedaría suelta, sin ningún `li` que la contenga.
- No hace falta cerrarlo | El navegador lo adivina, pero cuesta más leerlo y encontrar errores.
= Cada nivel suma una sangría: si miras la columna, ves qué está dentro de qué.

## Error típico: cerrar en desorden
HTML sigue la regla de cierre en orden inverso, como cajas dentro de cajas: la última que se abre es la primera que se cierra. Esto evita que el navegador tenga que adivinar la estructura.

En el ejemplo, `<p>` abre un párrafo, dentro se abre `<em>` y luego `<strong>`. El cierre correcto es `</strong>` antes de `</em>`, y finalmente `</p>`. Si se altera el orden, el navegador intentará corregir, pero el resultado puede ser inesperado.

Para evitar problemas, siempre revisa que cada etiqueta tenga su cierre correspondiente y que el orden sea el inverso al de apertura. Usa un editor con resaltado de pares para detectar rápidamente etiquetas desordenadas.

```html
<p>
  Lee <em>todo el <strong>enunciado</strong></em>
  antes de empezar.
</p>
```
@ = text("em strong") | enunciado

? ¿Cuál está bien escrito?
+ `<p><b>Hola</b></p>`
- `<p><b>Hola</p></b>` | Se cierra `p` cuando `b` todavía está abierta.
- `<p><b>Hola</p>` | Falta cerrar `b`.
= Si dejas sangría en cada nivel, el desorden se ve de un vistazo.
