## Etiquetas que rodean el contenido
HTML dice qué es cada cosa: esto es un título, esto un párrafo. Cada elemento tiene una etiqueta que abre, `<p>`, el contenido y una que cierra, `</p>`.

Del aspecto se ocupa CSS, más adelante. Aquí importa el significado.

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
Hay seis niveles, de `h1` a `h6`. No son tamaños de letra: son el índice de la página. Un `h1` para el tema, `h2` para cada parte y `h3` dentro de ellas.

Quien usa un lector de pantalla salta de título en título, igual que tú miras el índice de un libro.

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
`ul` es una lista sin orden y `ol`, una numerada. Cada elemento va en un `li`, y dentro de `ul` y `ol` solo puede haber `li`.

Si cambiar el orden cambia el significado, como en una receta, usa `ol`.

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
Si un elemento tiene su propia lista, esa lista va dentro de su `li`: después del texto y antes de `</li>`. Así se sabe a quién pertenece.

El `li` de fuera se cierra al final, cuando ya terminó la lista que tiene dentro.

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
Las etiquetas se cierran al revés de como se abrieron: la última en abrir es la primera en cerrar. Como cajas dentro de cajas.

El navegador no avisa: adivina, y a veces mal. Aquí la app sí te dice qué línea revisar. Prueba a borrar un `</em>` y ejecuta.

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
