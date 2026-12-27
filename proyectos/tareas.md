# Lista de tareas
dom | Fácil | DOM, eventos y localStorage

La app que todo el mundo construye primero, y con razón: tiene datos, formulario, cambios y guardado. Al terminar, tus tareas siguen ahí aunque cierres la página.

```html
<h1>Mis tareas</h1>
<form id="nueva">
  <input id="texto" aria-label="Nueva tarea">
  <button>Agregar</button>
</form>
<ul id="lista"></ul>
<p id="resumen"></p>
```
```css
form{display:flex;gap:8px} form input{flex:1;min-width:0}
ul{list-style:none;padding:0;margin:12px 0}
li{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #d5dbef}
li span{flex:1} li input{width:20px;height:20px;margin:0}
.hecha span{text-decoration:line-through;color:#6b7280}
#resumen{color:#4b5563}
```
```js inicio
const lista = document.querySelector("#lista");

let tareas = [
  { id: 1, texto: "Comprar pan", hecha: false },
  { id: 2, texto: "Estudiar arrays", hecha: true }
];

function dibujar() {
  // Muestra las tareas en la lista
}

dibujar();
```

## Dibujar las tareas
Los datos viven en el array `tareas` y la página es un dibujo de ellos. Vas a usar esa idea en todo el proyecto: cambias los datos y vuelves a llamar a `dibujar()`.

- Cada tarea es un `li` dentro de `#lista`.
- Su texto va en un `span`, dentro del `li`.
- Si está hecha, el `li` tiene la clase `hecha`.
* Recorre `tareas` con `for...of` y crea un elemento por cada una con `document.createElement`.
* Dentro del `li` va un `span`: le pones el texto con `textContent` y lo agregas con `li.append(span)`.
* `li.classList.toggle("hecha", tarea.hecha)` pone o quita la clase según el segundo valor.
? Muestra las dos tareas
```js
return texts("#lista li span");
```
> ["Comprar pan", "Estudiar arrays"]
? Solo la segunda está marcada como hecha
```js
return texts("#lista li.hecha span");
```
> ["Estudiar arrays"]
```js solución
const lista = document.querySelector("#lista");

let tareas = [
  { id: 1, texto: "Comprar pan", hecha: false },
  { id: 2, texto: "Estudiar arrays", hecha: true }
];

function dibujar() {
  lista.replaceChildren();
  for (const tarea of tareas) {
    const li = document.createElement("li");
    li.classList.toggle("hecha", tarea.hecha);

    const span = document.createElement("span");
    span.textContent = tarea.texto;

    li.append(span);
    lista.append(li);
  }
}

dibujar();
```
= `replaceChildren()` vacía la lista antes de dibujar. Sin eso, cada llamada a `dibujar` agregaría las tareas otra vez, y a partir de la próxima etapa la vas a llamar muchas veces.

## Agregar tareas
Al enviar el formulario se agrega una tarea al final del array. No crees el `li` a mano: cambia los datos y deja que `dibujar()` haga su trabajo.

- La tarea nueva empieza sin hacer.
- Se quitan los espacios de los extremos. Si no queda texto, no se agrega nada.
- Después de agregar, el campo queda vacío.
- Cada tarea tiene un `id` distinto. Lo vas a necesitar pronto.
* Escucha `"submit"` en el formulario, no el clic del botón, y empieza con `e.preventDefault()`.
* `campo.value.trim()` te da el texto limpio. Si es `""`, sal de la función con `return`.
* Para el `id` puedes usar `Date.now()`. Con `tareas.length + 1` se repetiría al borrar.
? Agrega la tarea al final
```js
await type("Nueva tarea", "Leer un libro");
await submit("#nueva");
return texts("#lista li span");
```
> ["Comprar pan", "Estudiar arrays", "Leer un libro"]
? El campo queda vacío
```js
await type("Nueva tarea", "Leer");
await submit("#nueva");
return value("Nueva tarea");
```
> ""
? No agrega una tarea con solo espacios
```js
await type("Nueva tarea", "   ");
await submit("#nueva");
return texts("#lista li span").length;
```
> 2
? Quita los espacios de los extremos
```js
await type("Nueva tarea", "  Correr ");
await submit("#nueva");
return document.querySelector("#lista li:last-child span").textContent;
```
> "Correr"
```js solución
const lista = document.querySelector("#lista");
const formulario = document.querySelector("#nueva");
const campo = document.querySelector("#texto");

let tareas = [
  { id: 1, texto: "Comprar pan", hecha: false },
  { id: 2, texto: "Estudiar arrays", hecha: true }
];

function dibujar() {
  lista.replaceChildren();
  for (const tarea of tareas) {
    const li = document.createElement("li");
    li.classList.toggle("hecha", tarea.hecha);

    const span = document.createElement("span");
    span.textContent = tarea.texto;

    li.append(span);
    lista.append(li);
  }
}

formulario.addEventListener("submit", e => {
  e.preventDefault();
  const texto = campo.value.trim();
  if (!texto) return;

  tareas.push({ id: Date.now(), texto, hecha: false });
  campo.value = "";
  dibujar();
});

dibujar();
```
= El evento hace tres cosas en orden: lee, cambia los datos y dibuja. Esa forma se repite en todas las acciones que faltan.

## Marcar como hecha
Cada tarea lleva una casilla. Al tocarla, la tarea cambia entre hecha y pendiente.

- La casilla es un `input` de tipo `checkbox`, antes del `span`.
- Aparece marcada si la tarea está hecha.
- Su `aria-label` es el texto de la tarea, para quien usa un lector de pantalla.
* Crea el `input` dentro del bucle de `dibujar`, y ponle `type`, `checked` y `ariaLabel`.
* Escucha `"change"` en la casilla. Como la creas dentro del bucle, la función recuerda su `tarea`.
* En el evento: `tarea.hecha = casilla.checked;` y luego `dibujar();`.
? Cada tarea tiene su casilla
```js
return document.querySelectorAll("#lista li input[type=checkbox]").length;
```
> 2
? La de la tarea hecha empieza marcada
```js
return [...document.querySelectorAll("#lista li input")].map(i => i.checked);
```
> [false, true]
? Al tocarla, la tarea pasa a hecha
```js
await click("#lista li:nth-child(1) input");
return texts("#lista li.hecha span");
```
> ["Comprar pan", "Estudiar arrays"]
? Al tocarla otra vez, vuelve a pendiente
```js
await click("#lista li:nth-child(2) input");
return texts("#lista li.hecha span");
```
> []
? La casilla tiene un nombre accesible
```js
return has('input[aria-label="Comprar pan"]');
```
> true
```js solución
const lista = document.querySelector("#lista");
const formulario = document.querySelector("#nueva");
const campo = document.querySelector("#texto");

let tareas = [
  { id: 1, texto: "Comprar pan", hecha: false },
  { id: 2, texto: "Estudiar arrays", hecha: true }
];

function dibujar() {
  lista.replaceChildren();
  for (const tarea of tareas) {
    const li = document.createElement("li");
    li.classList.toggle("hecha", tarea.hecha);

    const casilla = document.createElement("input");
    casilla.type = "checkbox";
    casilla.checked = tarea.hecha;
    casilla.ariaLabel = tarea.texto;
    casilla.addEventListener("change", () => {
      tarea.hecha = casilla.checked;
      dibujar();
    });

    const span = document.createElement("span");
    span.textContent = tarea.texto;

    li.append(casilla, span);
    lista.append(li);
  }
}

formulario.addEventListener("submit", e => {
  e.preventDefault();
  const texto = campo.value.trim();
  if (!texto) return;

  tareas.push({ id: Date.now(), texto, hecha: false });
  campo.value = "";
  dibujar();
});

dibujar();
```
= La función del evento es un closure: recuerda la `tarea` de su vuelta del bucle. Por eso no hace falta buscar cuál se tocó.

## Borrar y contar
Falta poder quitar una tarea y saber cuántas quedan.

- Cada `li` termina con un botón cuyo texto es `Borrar` y cuyo `aria-label` es, por ejemplo, `Borrar Comprar pan`.
- `#resumen` dice cuántas quedan: `Pendientes: 1 de 2`.
- Sin ninguna tarea, dice `No hay tareas`.
* `filter` crea un array sin la tarea: `tareas = tareas.filter(t => t.id !== tarea.id)`. Por eso `tareas` se declaró con `let`.
* Las pendientes se cuentan con otro `filter` y su `length`.
* Escribe el resumen al final de `dibujar()`, no en cada evento. Así nunca se queda viejo.
? Borra la tarea que tocas
```js
await click("Borrar Comprar pan");
return texts("#lista li span");
```
> ["Estudiar arrays"]
? Muestra las pendientes
```js
return text("#resumen");
```
> "Pendientes: 1 de 2"
? El resumen cambia al completar
```js
await click("#lista li:nth-child(1) input");
return text("#resumen");
```
> "Pendientes: 0 de 2"
? El resumen cambia al agregar
```js
await type("Nueva tarea", "Leer");
await submit("#nueva");
return text("#resumen");
```
> "Pendientes: 2 de 3"
? Sin tareas, lo dice
```js
await click("Borrar Comprar pan");
await click("Borrar Estudiar arrays");
return text("#resumen");
```
> "No hay tareas"
```js solución
const lista = document.querySelector("#lista");
const formulario = document.querySelector("#nueva");
const campo = document.querySelector("#texto");
const resumen = document.querySelector("#resumen");

let tareas = [
  { id: 1, texto: "Comprar pan", hecha: false },
  { id: 2, texto: "Estudiar arrays", hecha: true }
];

function crearFila(tarea) {
  const li = document.createElement("li");
  li.classList.toggle("hecha", tarea.hecha);

  const casilla = document.createElement("input");
  casilla.type = "checkbox";
  casilla.checked = tarea.hecha;
  casilla.ariaLabel = tarea.texto;
  casilla.addEventListener("change", () => {
    tarea.hecha = casilla.checked;
    dibujar();
  });

  const span = document.createElement("span");
  span.textContent = tarea.texto;

  const borrar = document.createElement("button");
  borrar.textContent = "Borrar";
  borrar.ariaLabel = "Borrar " + tarea.texto;
  borrar.addEventListener("click", () => {
    tareas = tareas.filter(t => t.id !== tarea.id);
    dibujar();
  });

  li.append(casilla, span, borrar);
  return li;
}

function dibujar() {
  lista.replaceChildren(...tareas.map(crearFila));

  const pendientes = tareas.filter(t => !t.hecha).length;
  resumen.textContent = tareas.length
    ? `Pendientes: ${pendientes} de ${tareas.length}`
    : "No hay tareas";
}

formulario.addEventListener("submit", e => {
  e.preventDefault();
  const texto = campo.value.trim();
  if (!texto) return;

  tareas.push({ id: Date.now(), texto, hecha: false });
  campo.value = "";
  dibujar();
});

dibujar();
```
= Como `dibujar` creció, la solución separa `crearFila`: una función por idea. Tu código puede seguir como estaba; si ya te cuesta leerlo, es buen momento para dividirlo.

## Guardar las tareas
Si recargas la página, todo vuelve al principio. `localStorage` guarda texto en el navegador y sobrevive al cierre.

- Guarda el array con la clave `tareas` cada vez que cambie.
- Al empezar, usa lo guardado. Si no hay nada, las dos tareas de ejemplo.
- Si borraste todas y recargas, la lista sigue vacía: no vuelven los ejemplos.
* `localStorage` solo guarda texto: usa `JSON.stringify` al guardar y `JSON.parse` al leer.
* Todos los cambios pasan por `dibujar()`. Guardar ahí te ahorra repetirlo en cada evento.
* `getItem` devuelve `null` si la clave no existe. `JSON.parse(null)` también da `null`, así que puedes escribir `JSON.parse(...) ?? ejemplos`.
? Al recargar, sigue la tarea nueva
```js
await type("Nueva tarea", "Leer");
await submit("#nueva");
await reload();
return texts("#lista li span");
```
> ["Comprar pan", "Estudiar arrays", "Leer"]
? Al recargar, sigue hecha
```js
await click("#lista li:nth-child(1) input");
await reload();
return texts("#lista li.hecha span");
```
> ["Comprar pan", "Estudiar arrays"]
? Si borraste todo, no vuelven los ejemplos
```js
await click("Borrar Comprar pan");
await click("Borrar Estudiar arrays");
await reload();
return texts("#lista li span");
```
> []
? Usa la clave tareas
```js
await click("Borrar Comprar pan");
return JSON.parse(localStorage.getItem("tareas")).length;
```
> 1
```js solución
const lista = document.querySelector("#lista");
const formulario = document.querySelector("#nueva");
const campo = document.querySelector("#texto");
const resumen = document.querySelector("#resumen");

const ejemplos = [
  { id: 1, texto: "Comprar pan", hecha: false },
  { id: 2, texto: "Estudiar arrays", hecha: true }
];

let tareas = JSON.parse(localStorage.getItem("tareas")) ?? ejemplos;

function crearFila(tarea) {
  const li = document.createElement("li");
  li.classList.toggle("hecha", tarea.hecha);

  const casilla = document.createElement("input");
  casilla.type = "checkbox";
  casilla.checked = tarea.hecha;
  casilla.ariaLabel = tarea.texto;
  casilla.addEventListener("change", () => {
    tarea.hecha = casilla.checked;
    actualizar();
  });

  const span = document.createElement("span");
  span.textContent = tarea.texto;

  const borrar = document.createElement("button");
  borrar.textContent = "Borrar";
  borrar.ariaLabel = "Borrar " + tarea.texto;
  borrar.addEventListener("click", () => {
    tareas = tareas.filter(t => t.id !== tarea.id);
    actualizar();
  });

  li.append(casilla, span, borrar);
  return li;
}

function dibujar() {
  lista.replaceChildren(...tareas.map(crearFila));

  const pendientes = tareas.filter(t => !t.hecha).length;
  resumen.textContent = tareas.length
    ? `Pendientes: ${pendientes} de ${tareas.length}`
    : "No hay tareas";
}

function actualizar() {
  localStorage.setItem("tareas", JSON.stringify(tareas));
  dibujar();
}

formulario.addEventListener("submit", e => {
  e.preventDefault();
  const texto = campo.value.trim();
  if (!texto) return;

  tareas.push({ id: Date.now(), texto, hecha: false });
  campo.value = "";
  actualizar();
});

dibujar();
```
= `??` solo usa los ejemplos si no hay nada guardado. Con `||` pasaría lo mismo aquí, porque un array vacío cuenta como verdadero; la trampa sería preguntar por `tareas.length`.
