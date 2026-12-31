## Una regla
CSS dice cómo se ve. Una regla tiene un selector, que elige a quién se aplica, y entre llaves, las propiedades con su valor. Cada línea termina en punto y coma. Si escribes algo que no existe, el navegador lo ignora sin decir nada; aquí te avisamos.

En el ejemplo `<h1>Buenos días</h1>` y `<p>Un párrafo cualquiera.</p>` no hay estilos aún, pero la regla que escribirías después decidirá cómo se verán esos encabezados y párrafos. Piensa en la regla como una orden que le das a un trabajador: primero le dices a quién va dirigida y luego qué debe hacer.

```html
<h1>Buenos días</h1>
<p>Un párrafo cualquiera.</p>
```
```css
h1 {
  color: teal;
  font-size: 28px;
}
p {
  background-color: lightyellow;
}
```
@ = style("h1", "color") | rgb(0, 128, 128)
@ = style("h1", "font-size") | 28px

? ¿Qué va en el hueco para que el texto sea rojo?
```html
<p>Cuidado</p>
```
```css
p {
  ____
}
```
@ = style("p", "color") | rgb(255, 0, 0)
+ `color: red;`
- `color = red;` | En CSS se separa con dos puntos, no con igual.
- `text-color: red;` | Esa propiedad no existe: el color del texto es `color`.
= Propiedad, dos puntos, valor y punto y coma.

## Elegir con precisión
Por etiqueta, `p`, afecta a todos. Con una clase, `.aviso`, eliges los que quieras: en el HTML se escribe `class="aviso"`, sin el punto.

Con un espacio eliges por lugar: `nav a` son los enlaces que están dentro de `nav`. Y con coma, varios a la vez. En el código `<nav><a href="#">Inicio</a></nav>` y `<p class="aviso">Hoy cerramos antes.</p>` vemos cómo se combinan estos selectores.

```html
<nav><a href="#">Inicio</a></nav>
<p class="aviso">Hoy cerramos antes.</p>
<p>Más info <a href="#">aquí</a>.</p>
```
```css
.aviso {
  border-left: 4px solid orange;
  padding-left: 10px;
}
nav a {
  font-weight: bold;
}
```
@ = style(".aviso", "border-left-width") + style("nav a", "font-weight") + style("p a", "font-weight") | 4px700400

? ¿A quién afecta `.menu a`?
+ A los enlaces que están dentro de un elemento con la clase `menu`
- A los enlaces que tienen la clase `menu` | Eso se escribe `a.menu`, sin espacio.
- A los elementos con clase `menu` y a todos los enlaces | Para eso va una coma: `.menu, a`.
= El espacio significa «dentro de».

## Quién gana
Si dos reglas chocan, gana la más específica: un `id` pesa más que una clase, y una clase más que una etiqueta. Si empatan, gana la última escrita.

Además, algunas propiedades se heredan: el color y la letra pasan de un elemento a los que lleva dentro. Los bordes y márgenes, no. En el ejemplo `<section class="panel"><p class="suave">¿De qué color soy?</p><p>¿Y yo?</p></section>` se muestra cómo la herencia afecta al texto.

```html
<section class="panel">
  <p class="suave">¿De qué color soy?</p>
  <p>¿Y yo?</p>
</section>
```
```css
.suave { color: gray; }
p { color: black; }
.panel { color: blue; border: 1px solid; }
```
@ = style(".suave", "color") + style("p:last-child", "color") | rgb(128, 128, 128)rgb(0, 0, 0)

?? ¿Por qué el segundo párrafo no es azul?
+ `p` lo elige directamente, y eso pesa más que heredar de `.panel`
- Porque `.panel` está escrita al final | Ser la última la ayudaría, si las dos eligieran al párrafo.
- Porque el color no se hereda | Se hereda, pero solo si nadie le pone uno propio.
= Lo heredado es lo más débil de todo.

## Subrayados y transparencia
`text-decoration` pone o quita la línea de un texto. Los enlaces la traen: con `none` se va, y con `line-through` el texto queda tachado.

`opacity` va de 0 a 1 y afecta al elemento entero, con todo lo que contiene. Con 0.5 se ve a medias. En el código `<p class="hecha">Comprar pan</p><a href="#">Ver más</a>` se ilustran ambos efectos.

```html
<p class="hecha">Comprar pan</p>
<a href="#">Ver más</a>
```
```css
.hecha {
  text-decoration: line-through;
  opacity: 0.5;
}
a { text-decoration: none; }
```
@ = style(".hecha", "opacity") | 0.5

? Le pones `opacity: 0.5` a una tarjeta con una foto. ¿Qué pasa con la foto?
+ También se ve a medias
- Queda igual | `opacity` incluye todo lo que hay en la caja.
- Desaparece | Desaparecería con 0.
= Para que solo el fondo sea transparente, usa un color con transparencia en `background`.

## Error típico: pelear con !important
Cuando una regla no se aplica, la tentación es agregar `!important`. Funciona una vez; después necesitas otro para ganarle a ese.

Mejor evita la pelea: usa clases y casi nunca `id` para dar estilo, con nombres que digan qué es la cosa y no cómo se ve. En el ejemplo `<button class="boton">Cancelar</button><button class="boton boton-principal">Guardar</button>` se muestra la diferencia de prioridad.

```html
<button class="boton">Cancelar</button>
<button class="boton boton-principal">Guardar</button>
```
```css
.boton {
  padding: 10px 16px;
  border: 1px solid #10272b;
  background: white;
}
.boton-principal {
  background: #f7df1e;
}
```
@ = style(".boton-principal", "background-color") | rgb(247, 223, 30)

? ¿Qué nombre de clase envejece mejor?
+ `.precio-oferta`
- `.texto-rojo` | El día que las ofertas sean verdes, el nombre miente.
- `.p3` | Dentro de un mes nadie sabe qué era.
= El nombre dice qué es. El color puede cambiar.
