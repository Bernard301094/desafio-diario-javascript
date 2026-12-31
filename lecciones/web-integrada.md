## Cada archivo con su trabajo
Cuando construyes una interfaz web real, separas tres responsabilidades: `index.html` define la estructura y el significado, `styles.css` controla la apariencia y `app.js` coordina la interacción. Mantenerlos separados evita mezclar estilos en línea o lógica dentro de las etiquetas.

En el ejemplo, el HTML solo declara una tarjeta con un botón y un estado. JavaScript busca esos elementos con `querySelector` y lee sus datos sin inventar la apariencia visual.

Tip: pon `id` o clases descriptivas en el HTML pensando en qué es cada pieza (`#tarjeta`, `#tema`), no en cómo se ve (`#caja-azul`), así puedes rediseñar el CSS sin romper el JavaScript.

```html
<section id="tarjeta">
  <h2 id="titulo">Panel</h2>
  <button id="tema" type="button">Modo oscuro</button>
</section>
```
```js
const titulo = document.querySelector("#titulo");
const boton = document.querySelector("#tema");
console.log(titulo.textContent + " / " + boton.textContent);
```
> Panel / Modo oscuro

? ¿Por qué conviene separar HTML, CSS y JavaScript en archivos distintos?
+ Cada archivo tiene una responsabilidad clara y es más fácil mantener y probar la página
- Porque el navegador prohíbe mezclar estilos con HTML | El navegador los acepta, pero el código se vuelve difícil de mantener.
- Porque JavaScript no funciona si hay un archivo CSS | JavaScript y CSS conviven sin problema en cualquier estructura.
= Separar estructura, diseño y comportamiento te deja cambiar colores o textos sin tocar la lógica.

## Cambiar apariencia con clases CSS
En lugar de escribir `elemento.style.backgroundColor = "..."` desde JavaScript, el patrón profesional es declarar los estados visuales en CSS (como `.oscuro` o `.activo`) y usar `classList.toggle()` desde JavaScript.

En el ejemplo, al alternar `.oscuro` sobre `#tarjeta`, JavaScript devuelve un booleano que indica si la clase quedó activada. Con ese booleano actualizamos el texto del botón al instante.

Tip: `classList.toggle("oscuro")` devuelve `true` cuando añade la clase y `false` cuando la quita; aprovechar ese retorno evita consultar `classList.contains` dos veces.

```html
<section id="tarjeta">
  <button id="tema" type="button">Modo oscuro</button>
</section>
```
```js
const tarjeta = document.querySelector("#tarjeta");
const boton = document.querySelector("#tema");
const activo = tarjeta.classList.toggle("oscuro");
boton.textContent = activo ? "Modo claro" : "Modo oscuro";
console.log(activo, boton.textContent);
```
> true Modo claro

?? ¿Qué devuelve `tarjeta.classList.toggle("oscuro")` si la clase ya estaba puesta?
+ `false`, y quita la clase del elemento
- `true`, y la deja puesta | Solo devuelve `true` cuando la añade.
- El nombre de la clase `"oscuro"` | `toggle` siempre devuelve un booleano.
= Ese booleano te sirve directo para sincronizar textos, íconos o atributos `aria-pressed`.

## Reaccionar al escribir y filtrar listas
Muchas pantallas modernas (buscadores, validadores o carritos) reaccionan mientras la persona escribe usando el evento `input`. Al normalizar el texto con `.trim().toLowerCase()`, el filtro funciona sin importar mayúsculas o espacios extra.

En el ejemplo recorremos los `<li>` de una lista y alternamos el atributo booleano `.hidden` según si el texto del elemento incluye el término buscado.

Tip: usar la propiedad `.hidden = true` respeta la accesibilidad y oculta el nodo sin borrarlo del DOM, así vuelve a aparecer en cuanto el usuario borra el filtro.

```html
<ul id="frutas">
  <li>Manzana</li>
  <li>Pera</li>
  <li>Mandarina</li>
</ul>
```
```js
const filtro = "man";
let visibles = 0;
for (const item of document.querySelectorAll("#frutas li")) {
  const coincide = item.textContent.toLowerCase().includes(filtro);
  item.hidden = !coincide;
  if (coincide) visibles++;
}
console.log(visibles);
```
> 2

? ¿Por qué conviene usar `.hidden = !coincide` en lugar de borrar el `<li>` con `.remove()`?
+ Porque el elemento sigue en el DOM y reaparece si cambia la búsqueda
- Porque `.remove()` no funciona en listas `<ul>` | `.remove()` sí los borra, pero luego tendrías que reconstruirlos.
- Porque `.hidden` también cambia el color del texto | `.hidden` solo controla si el elemento se muestra o se oculta.
= Mantener los nodos en su sitio simplifica el filtrado y conserva su orden original.

## Validar formularios antes de enviar
Cuando conectas un `<form>` con CSS y JavaScript, el evento `submit` junto con `event.preventDefault()` te permite comprobar cada campo, marcar errores visuales con una clase (como `.error`) y mostrar un mensaje claro al usuario.

En el ejemplo comprobamos si el correo contiene `@` y tiene longitud suficiente antes de aceptar el formulario, informando el resultado en un `<p id="aviso">`.

Tip: valida siempre al enviar el formulario (`submit`), no solo en el clic del botón, para que también funcione cuando la persona pulsa la tecla Enter.

```html
<form id="registro">
  <input id="correo" value="ana@demo.com">
  <p id="aviso"></p>
</form>
```
```js
const correo = document.querySelector("#correo").value.trim();
const aviso = document.querySelector("#aviso");
const valido = correo.includes("@") && correo.length >= 5;
aviso.classList.toggle("error", !valido);
aviso.textContent = valido ? "Correo válido" : "Revisa tu correo";
console.log(aviso.textContent, aviso.classList.contains("error"));
```
> Correo válido false

? ¿Para qué sirve el segundo argumento de `classList.toggle("error", !valido)`?
+ Fuerza a añadir la clase si es `true` o quitarla si es `false`
- Repite el cambio dos veces seguidas | El segundo parámetro es una condición booleana, no una cantidad.
- Cambia el nombre de la clase por `"!valido"` | El nombre de la clase siempre es el primer argumento.
= Pasar la condición en el segundo argumento evita escribir bloques `if/else` con `add` y `remove`.
