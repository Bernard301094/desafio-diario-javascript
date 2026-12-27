## Poner cosas en fila
Los bloques se apilan uno debajo del otro. Con `display: flex` en el contenedor, sus hijos directos se ponen en fila.

`gap` los separa sin dejar espacio de más al principio ni al final.

```html
<nav>
  <a href="#">Inicio</a>
  <a href="#">Panes</a>
  <a href="#">Contacto</a>
</nav>
```
```css
nav {
  display: flex;
  gap: 16px;
}
```
@ = box("Inicio").top === box("Contacto").top | true
@ = box("Panes").left - box("Inicio").right | 16

? ¿Dónde se escribe `display: flex`?
+ En el elemento que contiene a los que quieres alinear
- En cada elemento que quieres mover | Cada uno sería un contenedor y seguirían apilados.
- En `body`, y vale para toda la página | Solo afecta a los hijos directos.
= Flex organiza a los hijos. La orden se le da al padre.

## Alinear y repartir
`justify-content` reparte a lo largo de la fila: `center`, `space-between`… `align-items` alinea en el otro sentido, de arriba abajo.

Con los dos en `center` tienes, por fin, algo centrado de verdad.

```html
<header>
  <strong>Mi app</strong>
  <button>Entrar</button>
</header>
<div class="centro">En el medio</div>
```
```css
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.centro {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 120px;
  background: #fbf3bd;
}
```
@ = box("Entrar").right === box("header").right | true

? ¿Qué va en el hueco para mandar el botón al otro extremo?
```html
<header><b>Título</b> <button>Salir</button></header>
```
```css
header {
  display: flex;
  justify-content: ____;
}
```
@ = box("Salir").right === box("header").right && box("b").left === box("header").left | true
+ `space-between`
- `center` | Junta los dos en el medio.
- `right` | Los manda a los dos a la derecha.
= El espacio que sobra queda entre ellos.

## Crecer y ocupar lo que sobra
`flex: 1` en un hijo le dice que ocupe el espacio libre. Es la forma de tener un campo que se estira junto a un botón de tamaño fijo.

Si dos hijos tienen `flex: 1`, se lo reparten por igual.

```html
<form>
  <input aria-label="Buscar">
  <button>Buscar</button>
</form>
```
```css
form {
  display: flex;
  gap: 8px;
}
input {
  flex: 1;
  min-width: 0;
}
button {
  padding: 10px 16px;
}
```
@ await viewport(400); return String(box("input").width > 250); | true

? Tres hijos: el primero con `flex: 2` y los otros con `flex: 1`. ¿Cómo queda?
+ El primero ocupa el doble que cada uno de los otros
- El primero mide 2 píxeles | El número es una proporción, no una medida.
- Los tres iguales | Eso sería si los tres tuvieran el mismo número.
= Son cuatro partes en total: dos para el primero y una para cada otro.

## Error típico: no dejar que salten de línea
Por defecto, flex mantiene todo en una sola fila y aplasta lo que haga falta. En un celular, tres tarjetas quedan ilegibles.

`flex-wrap: wrap` deja que bajen a otra línea. Y con `flex-direction: column` la fila se convierte en columna: entonces `justify-content` trabaja de arriba abajo.

```html
<ul>
  <li>HTML</li><li>CSS</li><li>JavaScript</li>
  <li>TypeScript</li><li>React</li>
</ul>
```
```css
ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  list-style: none;
}
li {
  padding: 8px 14px;
  background: #dcefe2;
}
```
@ await viewport(300); return String(box("li:last-child").top > box("li").top); | true

? Con `flex-direction: column`, ¿qué propiedad centra de izquierda a derecha?
```html
<div><p>Hola</p></div>
```
```css
div {
  display: flex;
  flex-direction: column;
  align-items: center;
}
```
@ = Math.abs(box("p").left + box("p").width / 2 - box("div").left - box("div").width / 2) <= 1 | true
+ `align-items`
- `justify-content` | Sigue la dirección principal, que ahora es vertical.
- `text-align` | Centra el texto dentro de su caja, no la caja.
= `justify-content` sigue la dirección en que se colocan. `align-items`, la otra.
