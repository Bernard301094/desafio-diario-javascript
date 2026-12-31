## Poner cosas en fila
Imagina una fila de cajones donde cada cajón representa un hijo del contenedor; al aplicar `display: flex` el navegador los coloca uno al lado del otro, como si los empujaras contra una pared. Así se evita el apilamiento vertical tradicional.

En el ejemplo `<nav>` con tres enlaces, al añadir `display: flex` al `<nav>` los `<a>` aparecen en una sola línea. El `gap` inserta un espacio constante entre ellos, sin crear márgenes extra al inicio o al final del contenedor.

Consejo: no confundas `gap` con `margin`; `gap` solo actúa entre los hijos flex y no afecta al contenedor externo, lo que evita desbordes inesperados.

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
Para distribuir los elementos a lo largo de la fila usamos `justify-content`; piensa en un repartidor que coloca los paquetes con diferentes patrones (center, space-between, etc.). `align-items` actúa en el eje perpendicular, alineando verticalmente como si ajustaras la altura de los cajones.

En el `<header>` con un `<strong>` y un `<button>`, `justify-content: center` centra ambos horizontalmente, mientras que `align-items: center` los alinea verticalmente al mismo nivel, logrando un bloque verdaderamente centrado. El `<div class="centro">` también se beneficia de estas reglas si se coloca dentro de un contenedor flex.

Error frecuente: aplicar solo `justify-content` sin `align-items` deja los elementos desalineados verticalmente; siempre revisa ambos ejes para obtener el centrado completo.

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
`flex: 1` indica que un elemento debe crecer para ocupar todo el espacio disponible, como si le dieras una cuerda elástica que se estira hasta llenar el hueco. Es útil para que un campo de texto se expanda mientras que un botón mantiene su tamaño fijo.

En el `<form>` el `<input>` lleva `flex: 1`, por lo que se ensancha hasta ocupar el espacio que queda después del `<button>`. Si añadieras otro `<input>` con `flex: 1`, ambos compartirían el ancho disponible de forma equitativa.

Truco: no olvides que `flex: 1` es un atajo de `flex-grow: 1; flex-shrink: 1; flex-basis: 0%`. Si necesitas que el elemento no se encoja, usa `flex-shrink: 0` o ajusta `flex-basis` según el caso.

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
Por defecto, Flexbox mantiene todo en una sola fila, lo que puede romper el diseño en pantallas pequeñas; imagina una fila de tarjetas que se aplastan como papel al intentar caber en un bolsillo. `flex-wrap: wrap` permite que los elementos bajen a una nueva línea cuando no hay espacio suficiente.

En la lista `<ul>` con varios `<li>`, al añadir `display: flex` y `flex-wrap: wrap`, los ítems se distribuyen en varias filas según el ancho del contenedor, evitando que se vuelvan ilegibles. Cambiar a `flex-direction: column` invierte la dirección, haciendo que `justify-content` actúe verticalmente.

Error típico: olvidar `flex-wrap` y terminar con contenido recortado. Verifica siempre el comportamiento en dispositivos móviles y usa `wrap` para garantizar que los ítems puedan saltar de línea.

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
