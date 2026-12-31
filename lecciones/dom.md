## Encontrar un elemento
Imagina la página como un árbol de objetos donde cada etiqueta es una hoja que puedes tocar. `document.querySelector` recorre ese árbol usando la misma sintaxis que CSS, como `#id` o `.clase`, y devuelve el primer nodo que coincide. Es útil cuando sólo necesitas un elemento específico, mientras que `querySelectorAll` te entrega una lista con todos los que cumplen el selector. Cuando lo uses, verifica que el selector sea preciso para no obtener `null` inesperado.

En el ejemplo tienes `<h1 id="titulo">Hola</h1>` y dos `<p class="nota">`. Si ejecutas `document.querySelector('#titulo')` obtendrás el `<h1>`. Con `document.querySelectorAll('.nota')` recibirás una NodeList con los dos párrafos, lista para iterar o modificar.

Tip: no confundas `querySelector` con `getElementById`; el primero necesita el símbolo `#` en el selector, el segundo no. Un error frecuente es escribir `document.querySelector('titulo')` sin `#`, lo que buscaría una etiqueta `<titulo>` inexistente y devolvería `null`.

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
Los eventos son como señales que la página envía cuando algo ocurre, por ejemplo un clic o la pulsación de una tecla. `addEventListener` actúa como un guardia que guarda una función y la llama cada vez que la señal especificada se dispara, sin que tengas que estar revisando constantemente.

En el código tienes `<p>Total: <span id="total">0</span></p>` y `<button id="sumar">Sumar</button>`. Al hacer `document.getElementById('sumar').addEventListener('click',()=>{ /* actualizar total */ })` la función se ejecutará cada vez que el usuario pulse el botón, incrementando el número mostrado.

Tip: evita registrar el mismo listener varias veces; si llamas a `addEventListener` dentro de otro listener sin control, podrías crear múltiples copias y ver el contador subir más de lo esperado.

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
Los campos de formulario guardan su contenido en la propiedad `.value`, que siempre es una cadena de texto. Escuchar el evento `submit` del `<form>` y llamar a `event.preventDefault()` impide que el navegador recargue la página, permitiendo procesar los datos con JavaScript.

En el ejemplo `<form id="datos">` contiene un `<input id="nombre">` y un botón. Al hacer `document.getElementById('datos').addEventListener('submit',e=>{e.preventDefault(); const nombre=document.getElementById('nombre').value; /* usar nombre */ })` obtienes el texto escrito y puedes mostrarlo en `<p id="saludo">`.

Tip: no uses `click` en el botón para leer el valor; si el usuario pulsa Enter dentro del input, el evento `submit` se dispara y tu código seguirá funcionando.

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
Crear un nodo es como fabricar una pieza nueva antes de colocarla en el árbol del DOM. `document.createElement('li')` genera un `<li>` vacío que puedes rellenar con texto y luego insertar con `append` en el contenedor deseado.

Con `<ul id="lista"></ul>` puedes hacer `const li=document.createElement('li'); li.textContent='Elemento'; document.getElementById('lista').append(li);`. Si necesitas reemplazar todo el contenido, `replaceChildren()` vacía la lista antes de añadir los nuevos elementos.

Tip: no olvides añadir el nodo al DOM; crear el elemento sin `append` o `appendChild` no lo hará visible. También, usa `textContent` para asignar texto y evitar que se interprete como HTML.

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
`classList` es una herramienta para manejar las clases CSS de un elemento sin escribir texto manualmente. Con `add` añades una clase, `remove` la quitas y `toggle` la alterna; si pasas `true` como segundo argumento, siempre la agrega.

En el ejemplo `<p id="aviso">Hola</p>` y un botón, podrías hacer `document.getElementById('aviso').classList.toggle('oculto', true)` para asegurarte de que la clase `oculto` esté presente. `setAttribute` y `removeAttribute` cambian atributos genéricos, y `elemento.remove()` elimina el nodo del árbol.

Tip: evita usar `element.className = '...'` cuando solo quieres añadir o quitar una clase; podrías sobrescribir otras clases existentes. Un error típico es olvidar el `#` al usar `getElementById`, lo que devuelve `null` y causa fallos al intentar acceder a `classList`.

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
`innerHTML` interpreta el texto que le das como código HTML, lo que permite inyectar etiquetas o scripts si el contenido proviene de usuarios externos. Eso abre la puerta a ataques de cross‑site scripting (XSS).

En los párrafos `<p id="a"></p>` y `<p id="b"></p>` es más seguro usar `textContent`: `document.getElementById('a').textContent = datosUsuario;`. Así el navegador mostrará el texto tal cual, sin ejecutarlo como HTML.

Tip: nunca confíes en datos que provienen del exterior y los insertes con `innerHTML`. Si necesitas mostrar HTML controlado, sanitiza el contenido primero o usa una biblioteca que lo haga por ti.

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
