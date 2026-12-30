## Encontrar un elemento
El DOM es la página vista desde JavaScript: cada etiqueta es un objeto que puedes leer y cambiar. `document.querySelector` busca con los mismos selectores que CSS: `#id`, `.clase` o el nombre de la etiqueta.

Devuelve el primero que encuentra. Con `querySelectorAll` obtienes todos.

```html
<h1 id="titulo">Hola</h1>
<p class="nota">Primera nota</p>
<p class="nota">Segunda nota</p>
```
```js
const titulo = document.querySelector("#titulo");
titulo.textContent = "Bienvenida, Ana";

const notas = document.querySelectorAll(".nota");
console.log(notas.length);
notas[1].classList.add("destacado");
```
> 2

? ¿Qué devuelve `querySelector` si no encuentra nada?
+ `null`
- Una lista vacía | Eso devuelve `querySelectorAll`.
- Lanza un error | El error llega un paso después, al usar `null` como si fuera un elemento.
= Si ves «Cannot read properties of null», casi siempre el selector está mal escrito.

## Reaccionar a la persona
`addEventListener` guarda una función que se ejecutará cada vez que ocurra algo: `"click"`, `"input"` al escribir o `"submit"` al enviar un formulario.

Ejecuta el ejemplo y toca el botón varias veces.

```html
<p>Total: <span id="total">0</span></p>
<button id="sumar">Sumar</button>
```
```js
const total = document.querySelector("#total");
const boton = document.querySelector("#sumar");
let cuenta = 0;

boton.addEventListener("click", () => {
  cuenta++;
  total.textContent = cuenta;
});
```

? Alguien escribe `boton.addEventListener("click", sumar())`. ¿Qué pasa?
+ `sumar` se ejecuta una vez, al cargar, y los clics no hacen nada
- Funciona igual que sin paréntesis | Los paréntesis la llaman en ese momento.
- Se ejecuta dos veces en cada clic | En el clic no se ejecuta nada: no se guardó ninguna función.
= Pasa la función sin paréntesis: `sumar`. O envuélvela: `() => sumar()`.

## Leer lo que se escribe
El valor de un campo está en `.value` y siempre es texto. En un formulario, escucha `"submit"` y llama a `preventDefault()`: si no, la página se recarga.

Escuchar `submit` en lugar del clic también atiende la tecla Intro.

```html
<form id="datos">
  <label>Nombre <input id="nombre"></label>
  <button>Saludar</button>
</form>
<p id="saludo"></p>
```
```js
const datos = document.querySelector("#datos");
const nombre = document.querySelector("#nombre");
const saludo = document.querySelector("#saludo");

datos.addEventListener("submit", e => {
  e.preventDefault();
  const texto = nombre.value.trim();
  saludo.textContent = texto
    ? "Hola, " + texto
    : "Escribe tu nombre";
});
```

? ¿Qué devuelve `campo.value` si alguien escribe 25?
+ El texto `"25"`
- El número `25` | Aunque el campo sea de tipo number, `.value` es texto. Conviértelo con `Number()`.
- `undefined` | `value` siempre existe en un campo; vacío es `""`.
= Recuerda convertir antes de sumar, o tendrás "251" en lugar de 26.

## Crear elementos
`document.createElement` crea un elemento que todavía no está en la página. Le pones su texto y lo agregas con `append`.

Para una lista, recorre los datos y crea uno por cada dato. `replaceChildren()` vacía primero lo que hubiera.

```html
<ul id="lista"></ul>
```
```js
const lista = document.querySelector("#lista");
const ciudades = ["Lima", "Quito", "Bogotá"];

lista.replaceChildren();
for (const ciudad of ciudades) {
  const li = document.createElement("li");
  li.textContent = ciudad;
  lista.append(li);
}
console.log(lista.children.length);
```
> 3

?? ¿Para qué sirve `replaceChildren()` al principio?
+ Para no repetir la lista si se dibuja otra vez
- Es obligatorio antes de `append` | `append` funciona igual, solo que agrega a lo que ya había.
- Para borrar los datos de `ciudades` | Vacía la página, no el array.
= Tus datos son la verdad y la página es un dibujo de ellos. Al redibujar, empieza limpio.

## Cambiar clases y atributos
`classList` pone y quita clases: `add`, `remove` y `toggle`, que la pone si falta y la quita si está. Con un segundo dato, `toggle` obedece: `true` la pone.

`setAttribute` y `removeAttribute` cambian atributos. `getElementById` busca por `id`, sin el `#`. Y `elemento.remove()` lo saca de la página.

```html
<p id="aviso">Hola</p>
<button>Menú</button>
```
```js
const aviso = document.getElementById("aviso");
const boton = document.querySelector("button");

aviso.classList.toggle("oscuro");
console.log(aviso.className);

boton.setAttribute("aria-expanded", "true");
console.log(boton.getAttribute("aria-expanded"));

aviso.remove();
console.log(document.querySelector("#aviso"));
```
> oscuro
> true
> null

? ¿Qué hace `p.classList.toggle("activa", hay > 0)`?
+ Pone la clase si `hay` es mayor que 0, y si no, la quita
- La cambia cada vez, sin mirar `hay` | Eso hace con un solo dato.
- Agrega dos clases | El segundo dato no es una clase: es un sí o un no.
= Evita un `if` con `add` y `remove`.

## Error típico: innerHTML con datos ajenos
`innerHTML` interpreta el texto como HTML. Si ese texto lo escribió otra persona, puede meter etiquetas o código en tu página.

Usa `textContent` para mostrar datos. El navegador no interpreta nada: lo muestra tal cual.

```html
<p id="a"></p>
<p id="b"></p>
```
```js
const comentario = "<b>¡Mírame!</b>";

const a = document.querySelector("#a");
const b = document.querySelector("#b");
a.innerHTML = comentario;
b.textContent = comentario;

console.log(a.textContent);
console.log(b.textContent);
```
> ¡Mírame!
> <b>¡Mírame!</b>

? Tienes una lista de 200 filas y cada una responde al clic. ¿Qué es mejor?
+ Un solo evento en la lista, y mirar qué fila se tocó
- Un evento en cada fila | Funciona, pero son 200, y las filas nuevas se quedan sin el suyo.
- Revisar cada segundo si se tocó algo | Los eventos existen justo para no tener que hacerlo.
= Se llama delegación: el clic sube hasta la lista, y `e.target.closest("li")` te dice la fila.
