# Charlas del barrio
dom | Difícil | Una API completa, avisos en vivo y conexión que falla

Un sitio donde los vecinos proponen charlas y las comentan. Lo nuevo aparece solo en la pantalla de todos, y si se corta la conexión nadie pierde lo que escribió. El servidor es de práctica, pero responde como uno de verdad.

```html
<h1>Charlas del barrio</h1>
<label>Tu nombre <input id="autor"></label>
<p id="estado" role="status"></p>
<div id="charlas"></div>
<form id="nueva">
  <label>Proponer una charla <input id="titulo"></label>
  <button>Proponer</button>
</form>
<p id="error" role="alert"></p>
```
```css
h2{font-size:18px} section form{display:flex;gap:8px;margin-top:8px} section form *{margin:0} section form input{flex:1;min-width:0}
#estado{color:#5a6485;min-height:24px;margin:8px 0} ul:empty{display:none}
```
```js red
const datos = {
  version: 1,
  charlas: [
    { id: 1, titulo: "Cuidar un huerto en el balcón", autor: "Eva", comentarios: [] },
    { id: 2, titulo: "Fotos de noche con el teléfono", autor: "Luis", comentarios: [{ autor: "Ana", texto: "¡Me anoto!" }] }
  ]
};
let esperando = [];
const cambio = () => {
  datos.version++;
  const todos = esperando;
  esperando = [];
  for (const avisar of todos) avisar();
};
const servidor = window.servidor = {
  caido: false, pedidos: [],
  proponer: (titulo, autor) => { datos.charlas.push({ id: datos.charlas.length + 1, titulo, autor, comentarios: [] }); cambio(); },
  comentar: (id, autor, texto) => { datos.charlas.find(c => c.id === id).comentarios.push({ autor, texto }); cambio(); }
};
const copia = () => structuredClone(datos);
mockFetch(async (url, { method = "GET", body } = {}) => {
  servidor.pedidos.push(method + " " + url);
  if (servidor.caido) return { status: 0 };
  const dato = body ? JSON.parse(body) : {};
  if (method === "GET" && url === "/api/charlas") return { delay: espera, body: copia() };
  const desde = /^\/api\/cambios\?desde=(\d+)$/.exec(url);
  if (method === "GET" && desde) {
    if (Number(desde[1]) >= datos.version) {
      await new Promise(listo => { esperando.push(listo); setTimeout(listo, espera * 60); });
    }
    return servidor.caido ? { status: 0 } : { body: copia() };
  }
  if (method === "POST" && url === "/api/charlas") {
    if (!dato.titulo || !dato.autor) return { status: 400, body: { error: "Falta el título o tu nombre" } };
    servidor.proponer(dato.titulo, dato.autor);
    return { status: 201, delay: espera, body: copia() };
  }
  const charla = /^\/api\/charlas\/(\d+)\/comentarios$/.exec(url);
  if (method === "POST" && charla && datos.charlas[charla[1] - 1]) {
    servidor.comentar(Number(charla[1]), dato.autor, dato.texto);
    return { status: 201, delay: espera, body: copia() };
  }
  return { status: 404, body: { error: "No existe" } };
});
if (espera > 100) {
  setTimeout(() => servidor.comentar(1, "Marta", "¿Llevo macetas?"), 9000);
  setTimeout(() => servidor.proponer("Hacer pan sin horno", "Raúl"), 18000);
}
```
```js inicio
const $ = id => document.querySelector("#" + id);

function elemento(etiqueta, texto, ...hijos) {
  const e = document.createElement(etiqueta);
  e.append(texto, ...hijos);
  return e;
}

let charlas = [];

function dibujar() {
  // Una sección por charla
}

async function cargar() {
  // Pide las charlas y las dibuja
}

cargar();
```

## Mostrar las charlas
`GET /api/charlas` responde `{ version, charlas }`. Cada charla tiene `id`, `titulo`, `autor` y `comentarios`, una lista de `{ autor, texto }`.

- Al cargar, pide las charlas. Mientras espera, `#estado` dice `Cargando…`; después queda vacío.
- Cada charla es una `section` con el título en un `h2`, un `p` como `Propone Eva` y un `ul` con un `li` por comentario, como `Ana: ¡Me anoto!`.
- Si falla, `#estado` dice `No se pudieron cargar las charlas`.
* Separa dos trabajos: `cargar` trae los datos y los guarda en `charlas`; `dibujar` arma la página a partir de esa variable.
* La función `elemento(etiqueta, texto, ...hijos)` ya está escrita: `elemento("section", "", elemento("h2", titulo), …)`.
* `fetch` no lanza un error con un 500: comprueba `respuesta.ok`. Todo dentro de un `try`.
? Mientras espera, avisa
```js
return text("#estado");
```
> "Cargando…"
? Muestra las charlas
```js
await wait(30);
return [texts("h2"), texts("section > p"), text("#estado")];
```
> [["Cuidar un huerto en el balcón", "Fotos de noche con el teléfono"], ["Propone Eva", "Propone Luis"], ""]
? Y sus comentarios
```js
await wait(30);
return texts("section li");
```
> ["Ana: ¡Me anoto!"]
? Si falla, lo dice
```js
await wait(30);
servidor.caido = true;
await reload();
await wait(30);
return [text("#estado").length > 0, texts("section").length];
```
> [true, 0]
```js solución
const $ = id => document.querySelector("#" + id);

function elemento(etiqueta, texto, ...hijos) {
  const e = document.createElement(etiqueta);
  e.append(texto, ...hijos);
  return e;
}

let charlas = [];

function dibujar() {
  $("charlas").replaceChildren(...charlas.map(({ titulo, autor, comentarios }) =>
    elemento("section", "",
      elemento("h2", titulo),
      elemento("p", "Propone " + autor),
      elemento("ul", "", ...comentarios.map(c => elemento("li", c.autor + ": " + c.texto)))
    )
  ));
}

async function cargar() {
  $("estado").textContent = "Cargando…";
  try {
    const respuesta = await fetch("/api/charlas");
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    ({ charlas } = await respuesta.json());
    dibujar();
    $("estado").textContent = "";
  } catch {
    $("estado").textContent = "No se pudieron cargar las charlas";
  }
}

cargar();
```
= Los datos llegan una vez y se guardan; dibujar es otra cosa. Esa separación parece exagerada ahora y es la que permite que, dentro de tres etapas, los cambios lleguen por cualquier lado.

## Proponer una charla
`POST /api/charlas` recibe un JSON con `titulo` y `autor`. Responde 201 con todo actualizado, igual que el pedido anterior, o 400 con `{ error }`.

- Al enviar el formulario, manda la charla, dibuja la respuesta y vacía el título.
- Mientras espera, el botón Proponer está desactivado.
- Si el servidor la rechaza, `#error` muestra el mensaje que mandó, y lo escrito queda en el campo.
- El nombre se recuerda en `localStorage`, con la clave `autor`.
* Escribe una función `enviar(url, dato)` que haga el `fetch` con `method`, la cabecera `content-type` y el `body` en JSON. La vas a usar otra vez.
* Si `respuesta.ok` es falso, lanza un `Error` con el mensaje de la respuesta. El formulario lo atrapa y lo muestra.
* El botón se reactiva en `finally`. El error anterior se borra al empezar a enviar.
? Se agrega la charla
```js
await wait(30);
await type("Tu nombre", "Ana");
await type("Proponer una charla", "Arreglar bicis");
await submit("#nueva");
await wait(30);
return [texts("h2")[2], texts("section > p")[2], value("Proponer una charla")];
```
> ["Arreglar bicis", "Propone Ana", ""]
? Mientras se envía, el botón está desactivado
```js
await wait(30);
await type("Tu nombre", "Ana");
await type("Proponer una charla", "Arreglar bicis");
await submit("#nueva");
const antes = has("#nueva button:disabled");
await wait(30);
return [antes, has("#nueva button:disabled")];
```
> [true, false]
? Si falta algo, muestra lo que dice el servidor
```js
await wait(30);
await type("Proponer una charla", "Arreglar bicis");
await submit("#nueva");
await wait(30);
return [text("#error"), value("Proponer una charla"), texts("h2").length];
```
> ["Falta el título o tu nombre", "Arreglar bicis", 2]
? El error se va al enviar bien
```js
await wait(30);
await submit("#nueva");
await wait(30);
await type("Tu nombre", "Ana");
await type("Proponer una charla", "Yoga");
await submit("#nueva");
await wait(30);
return [text("#error"), texts("h2").length];
```
> ["", 3]
? Recuerda tu nombre
```js
await type("Tu nombre", "Ana");
await reload();
return value("Tu nombre");
```
> "Ana"
```js solución
const $ = id => document.querySelector("#" + id);

function elemento(etiqueta, texto, ...hijos) {
  const e = document.createElement(etiqueta);
  e.append(texto, ...hijos);
  return e;
}

let charlas = [];

function dibujar() {
  $("charlas").replaceChildren(...charlas.map(({ titulo, autor, comentarios }) =>
    elemento("section", "",
      elemento("h2", titulo),
      elemento("p", "Propone " + autor),
      elemento("ul", "", ...comentarios.map(c => elemento("li", c.autor + ": " + c.texto)))
    )
  ));
}

async function cargar() {
  $("estado").textContent = "Cargando…";
  try {
    const respuesta = await fetch("/api/charlas");
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    ({ charlas } = await respuesta.json());
    dibujar();
    $("estado").textContent = "";
  } catch {
    $("estado").textContent = "No se pudieron cargar las charlas";
  }
}

// Manda un dato y devuelve la respuesta; si algo falla, lanza un error con su mensaje
async function enviar(url, dato) {
  const respuesta = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(dato)
  });
  const cuerpo = await respuesta.json();
  if (!respuesta.ok) throw new Error(cuerpo.error);
  return cuerpo;
}

$("nueva").addEventListener("submit", async e => {
  e.preventDefault();
  const boton = $("nueva").querySelector("button");
  boton.disabled = true;
  $("error").textContent = "";
  try {
    ({ charlas } = await enviar("/api/charlas", { titulo: $("titulo").value.trim(), autor: $("autor").value.trim() }));
    dibujar();
    $("titulo").value = "";
  } catch (error) {
    $("error").textContent = error.message;
  } finally {
    boton.disabled = false;
  }
});
$("autor").value = localStorage.getItem("autor") ?? "";
$("autor").addEventListener("input", () => localStorage.setItem("autor", $("autor").value));

cargar();
```
= El servidor es quien decide si un dato sirve, porque a él le puede escribir cualquiera, no solo tu página. Tu trabajo es mostrar su respuesta de forma que se entienda y no tirar lo que la persona escribió.

## Comentar
`POST /api/charlas/1/comentarios` recibe `{ autor, texto }` y responde todo actualizado.

- Cada charla tiene su formulario, con un campo cuyo `aria-label` es `Comentar la charla 1` (su número de `id`) y un botón `Comentar`.
- Al enviarlo, aparece el comentario y el campo queda vacío. Los comentarios vacíos no se mandan. Sin nombre, el autor es `Alguien`.
- Lo que se está escribiendo en otra charla no se pierde cuando la página se vuelve a dibujar.
* Al dibujar se crean campos nuevos, vacíos. Lo que se escribe tiene que vivir fuera de la página: un objeto `borradores` con el texto de cada charla.
* En `input`, guarda el borrador; al crear el campo, ponle `borradores[id] ?? ""`.
* Vacía el borrador solo cuando el servidor respondió bien. Si falla, muestra el mensaje en `#error`.
? Agrega el comentario
```js
await wait(30);
await type("Tu nombre", "Ana");
await type("Comentar la charla 1", "Yo llevo semillas");
await submit("section:nth-child(1) form");
await wait(30);
return [texts("section:nth-child(1) li"), value("Comentar la charla 1")];
```
> [["Ana: Yo llevo semillas"], ""]
? Sin nombre, es Alguien
```js
await wait(30);
await type("Comentar la charla 2", "¿Hace falta trípode?");
await submit("section:nth-child(2) form");
await wait(30);
return texts("section:nth-child(2) li");
```
> ["Ana: ¡Me anoto!", "Alguien: ¿Hace falta trípode?"]
? No manda comentarios vacíos
```js
await wait(30);
await type("Comentar la charla 1", "   ");
await submit("section:nth-child(1) form");
await wait(30);
return servidor.pedidos.filter(p => p.startsWith("POST")).length;
```
> 0
? No se pierde lo que se escribe en otra
```js
await wait(30);
await type("Comentar la charla 2", "a medio escri");
await type("Comentar la charla 1", "Voy");
await submit("section:nth-child(1) form");
await wait(30);
return value("Comentar la charla 2");
```
> "a medio escri"
```js solución
const $ = id => document.querySelector("#" + id);

function elemento(etiqueta, texto, ...hijos) {
  const e = document.createElement(etiqueta);
  e.append(texto, ...hijos);
  return e;
}

let charlas = [];
const borradores = {}; // lo que se está escribiendo en cada charla

function dibujar() {
  const activo = document.activeElement?.dataset?.charla;
  $("charlas").replaceChildren(...charlas.map(charla =>
    elemento("section", "",
      elemento("h2", charla.titulo),
      elemento("p", "Propone " + charla.autor),
      elemento("ul", "", ...charla.comentarios.map(c => elemento("li", c.autor + ": " + c.texto))),
      formulario(charla.id)
    )
  ));
  if (activo) document.querySelector(`[data-charla="${activo}"]`)?.focus();
}

function formulario(id) {
  const campo = document.createElement("input");
  campo.dataset.charla = id;
  campo.setAttribute("aria-label", "Comentar la charla " + id);
  campo.value = borradores[id] ?? "";
  campo.addEventListener("input", () => { borradores[id] = campo.value; });
  const form = elemento("form", "", campo, elemento("button", "Comentar"));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const texto = campo.value.trim();
    if (!texto) return;
    $("error").textContent = "";
    try {
      const nuevo = await enviar("/api/charlas/" + id + "/comentarios", { autor: $("autor").value.trim() || "Alguien", texto });
      borradores[id] = "";
      ({ charlas } = nuevo);
      dibujar();
    } catch (error) {
      $("error").textContent = error.message;
    }
  });
  return form;
}

async function cargar() {
  $("estado").textContent = "Cargando…";
  try {
    const respuesta = await fetch("/api/charlas");
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    ({ charlas } = await respuesta.json());
    dibujar();
    $("estado").textContent = "";
  } catch {
    $("estado").textContent = "No se pudieron cargar las charlas";
  }
}

// Manda un dato y devuelve la respuesta; si algo falla, lanza un error con su mensaje
async function enviar(url, dato) {
  const respuesta = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(dato)
  });
  const cuerpo = await respuesta.json();
  if (!respuesta.ok) throw new Error(cuerpo.error);
  return cuerpo;
}

$("nueva").addEventListener("submit", async e => {
  e.preventDefault();
  const boton = $("nueva").querySelector("button");
  boton.disabled = true;
  $("error").textContent = "";
  try {
    ({ charlas } = await enviar("/api/charlas", { titulo: $("titulo").value.trim(), autor: $("autor").value.trim() }));
    dibujar();
    $("titulo").value = "";
  } catch (error) {
    $("error").textContent = error.message;
  } finally {
    boton.disabled = false;
  }
});
$("autor").value = localStorage.getItem("autor") ?? "";
$("autor").addEventListener("input", () => localStorage.setItem("autor", $("autor").value));

cargar();
```
= Volver a dibujar todo es simple, pero borra lo que solo vivía en la página. La solución no es dibujar menos: es guardar ese texto junto a los demás datos. Es lo que hace un campo controlado en React.

## Las novedades llegan solas
`GET /api/cambios?desde=5` responde enseguida si hay algo más nuevo que la versión 5. Si no, deja el pedido abierto hasta que lo haya, o hasta que pase un rato; en ese caso responde lo mismo que ya tenías.

- Después de cargar, pide los cambios una y otra vez, siempre desde la última versión que tienes, y dibuja lo que llegue.
- No dibujes si la versión que llega no es más nueva que la que ya se ve: así, quien está escribiendo no nota nada.
- Las respuestas de tus propios envíos también traen una versión.
* Una sola función `recibir(datos)` por la que pasa todo lo que llega: compara la versión, guarda y dibuja.
* El bucle es `while (true)` con un `await` dentro: cada vuelta espera la respuesta, así que no gasta nada.
* Empieza a seguir los cambios cuando termine la primera carga. Si no, no sabrías desde qué versión preguntar.
? Aparece lo que escribe otra persona
```js
await wait(40);
servidor.comentar(1, "Marta", "¿Llevo macetas?");
await wait(40);
return texts("section:nth-child(1) li");
```
> ["Marta: ¿Llevo macetas?"]
? Y sigue atento a lo próximo
```js
await wait(40);
servidor.comentar(1, "Marta", "Uno");
await wait(40);
servidor.proponer("Pan sin horno", "Raúl");
await wait(40);
return [texts("section:nth-child(1) li").length, texts("h2").length];
```
> [1, 3]
? Espera con el pedido abierto, sin insistir
```js
await wait(200);
return servidor.pedidos.length <= 3;
```
> true
? Pregunta desde la última versión
```js
await wait(40);
servidor.comentar(1, "Marta", "Uno");
await wait(40);
return servidor.pedidos.at(-1);
```
> "GET /api/cambios?desde=2"
? Lo que estás escribiendo no se pierde
```js
await wait(40);
await type("Comentar la charla 2", "yo también");
servidor.comentar(2, "Marta", "¡Qué bueno!");
await wait(40);
return [value("Comentar la charla 2"), texts("section:nth-child(2) li").length];
```
> ["yo también", 2]
```js solución
const $ = id => document.querySelector("#" + id);

function elemento(etiqueta, texto, ...hijos) {
  const e = document.createElement(etiqueta);
  e.append(texto, ...hijos);
  return e;
}

let charlas = [];
let version = 0;
const borradores = {}; // lo que se está escribiendo en cada charla

function dibujar() {
  const activo = document.activeElement?.dataset?.charla;
  $("charlas").replaceChildren(...charlas.map(charla =>
    elemento("section", "",
      elemento("h2", charla.titulo),
      elemento("p", "Propone " + charla.autor),
      elemento("ul", "", ...charla.comentarios.map(c => elemento("li", c.autor + ": " + c.texto))),
      formulario(charla.id)
    )
  ));
  if (activo) document.querySelector(`[data-charla="${activo}"]`)?.focus();
}

function formulario(id) {
  const campo = document.createElement("input");
  campo.dataset.charla = id;
  campo.setAttribute("aria-label", "Comentar la charla " + id);
  campo.value = borradores[id] ?? "";
  campo.addEventListener("input", () => { borradores[id] = campo.value; });
  const form = elemento("form", "", campo, elemento("button", "Comentar"));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const texto = campo.value.trim();
    if (!texto) return;
    $("error").textContent = "";
    try {
      const nuevo = await enviar("/api/charlas/" + id + "/comentarios", { autor: $("autor").value.trim() || "Alguien", texto });
      borradores[id] = "";
      campo.value = "";
      recibir(nuevo);
    } catch (error) {
      $("error").textContent = error.message;
    }
  });
  return form;
}

async function cargar() {
  $("estado").textContent = "Cargando…";
  try {
    const respuesta = await fetch("/api/charlas");
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    recibir(await respuesta.json());
    $("estado").textContent = "";
  } catch {
    $("estado").textContent = "No se pudieron cargar las charlas";
    return;
  }
  seguir();
}

// Lo que llega puede ser más viejo que lo que ya se ve
function recibir(datos) {
  if (datos.version <= version) return;
  ({ version, charlas } = datos);
  dibujar();
}

async function seguir() {
  while (true) {
    const respuesta = await fetch("/api/cambios?desde=" + version);
    recibir(await respuesta.json());
  }
}

// Manda un dato y devuelve la respuesta; si algo falla, lanza un error con su mensaje
async function enviar(url, dato) {
  const respuesta = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(dato)
  });
  const cuerpo = await respuesta.json();
  if (!respuesta.ok) throw new Error(cuerpo.error);
  return cuerpo;
}

$("nueva").addEventListener("submit", async e => {
  e.preventDefault();
  const boton = $("nueva").querySelector("button");
  boton.disabled = true;
  $("error").textContent = "";
  try {
    recibir(await enviar("/api/charlas", { titulo: $("titulo").value.trim(), autor: $("autor").value.trim() }));
    $("titulo").value = "";
  } catch (error) {
    $("error").textContent = error.message;
  } finally {
    boton.disabled = false;
  }
});
$("autor").value = localStorage.getItem("autor") ?? "";
$("autor").addEventListener("input", () => localStorage.setItem("autor", $("autor").value));

cargar();
```
= Dejar la pregunta abierta da avisos al instante con un pedido por minuto en lugar de uno por segundo. El número de versión resuelve lo demás: si dos respuestas llegan desordenadas, la vieja se ignora.

## Cuando se corta
La conexión va a fallar. Que se note poco.

- Si un pedido de cambios falla, `#estado` dice `Sin conexión. Reintentando…` y se vuelve a intentar: primero a los 100 milisegundos y después cada vez el doble, hasta 10 segundos.
- Al volver, `#estado` queda vacío, la espera empieza otra vez en 100 y aparece todo lo que pasó mientras tanto.
- Si la primera carga falla, también se sigue intentando.
- Si falla un envío por falta de conexión, `#error` dice `No hay conexión. Lo que escribiste sigue aquí.`, y así tiene que ser.
* El `try` va dentro del `while`: un fallo no tiene que terminar el bucle.
* Cuenta los fallos seguidos. La espera es `Math.min(100 * 2 ** fallos, 10_000)`, y la cuenta vuelve a 0 cuando un pedido sale bien.
* `fetch` sin conexión lanza un `TypeError` con un mensaje en inglés. Atrápalo dentro de `enviar` y lanza otro con tus palabras.
? Avisa y vuelve solo
```js
await wait(40);
servidor.caido = true;
servidor.comentar(1, "Marta", "Uno");
await wait(60);
const antes = text("#estado");
servidor.caido = false;
await wait(400);
return [antes, text("#estado"), texts("section:nth-child(1) li")];
```
> ["Sin conexión. Reintentando…", "", ["Marta: Uno"]]
? Cada vez espera más
```js
await wait(40);
servidor.caido = true;
servidor.comentar(1, "Marta", "Uno");
await wait(20);
servidor.pedidos.length = 0;
await wait(900);
const n = servidor.pedidos.length;
return n >= 2 && n <= 4;
```
> true
? Después de volver, sigue funcionando
```js
await wait(40);
servidor.caido = true;
servidor.comentar(1, "Marta", "Uno");
await wait(60);
servidor.caido = false;
await wait(400);
servidor.comentar(1, "Marta", "Dos");
await wait(40);
return texts("section:nth-child(1) li").length;
```
> 2
? Un envío sin conexión no pierde el texto
```js
await wait(40);
await type("Tu nombre", "Ana");
await type("Proponer una charla", "Yoga");
servidor.caido = true;
await submit("#nueva");
await wait(30);
return [text("#error"), value("Proponer una charla"), has("#nueva button:disabled")];
```
> ["No hay conexión. Lo que escribiste sigue aquí.", "Yoga", false]
```js solución
const $ = id => document.querySelector("#" + id);

function elemento(etiqueta, texto, ...hijos) {
  const e = document.createElement(etiqueta);
  e.append(texto, ...hijos);
  return e;
}

let charlas = [];
let version = 0;
const borradores = {}; // lo que se está escribiendo en cada charla

function dibujar() {
  const activo = document.activeElement?.dataset?.charla;
  $("charlas").replaceChildren(...charlas.map(charla =>
    elemento("section", "",
      elemento("h2", charla.titulo),
      elemento("p", "Propone " + charla.autor),
      elemento("ul", "", ...charla.comentarios.map(c => elemento("li", c.autor + ": " + c.texto))),
      formulario(charla.id)
    )
  ));
  if (activo) document.querySelector(`[data-charla="${activo}"]`)?.focus();
}

function formulario(id) {
  const campo = document.createElement("input");
  campo.dataset.charla = id;
  campo.setAttribute("aria-label", "Comentar la charla " + id);
  campo.value = borradores[id] ?? "";
  campo.addEventListener("input", () => { borradores[id] = campo.value; });
  const form = elemento("form", "", campo, elemento("button", "Comentar"));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const texto = campo.value.trim();
    if (!texto) return;
    $("error").textContent = "";
    try {
      const nuevo = await enviar("/api/charlas/" + id + "/comentarios", { autor: $("autor").value.trim() || "Alguien", texto });
      borradores[id] = "";
      campo.value = "";
      recibir(nuevo);
    } catch (error) {
      $("error").textContent = error.message;
    }
  });
  return form;
}

async function cargar() {
  $("estado").textContent = "Cargando…";
  try {
    const respuesta = await fetch("/api/charlas");
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    recibir(await respuesta.json());
    $("estado").textContent = "";
  } catch {
    $("estado").textContent = "No se pudieron cargar las charlas";
  }
  seguir();
}

// Lo que llega puede ser más viejo que lo que ya se ve
function recibir(datos) {
  if (datos.version <= version) return;
  ({ version, charlas } = datos);
  dibujar();
}

const esperar = ms => new Promise(listo => setTimeout(listo, ms));

async function seguir() {
  let fallos = 0;
  while (true) {
    try {
      const respuesta = await fetch("/api/cambios?desde=" + version);
      if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
      recibir(await respuesta.json());
      fallos = 0;
      $("estado").textContent = "";
    } catch {
      $("estado").textContent = "Sin conexión. Reintentando…";
      await esperar(Math.min(100 * 2 ** fallos++, 10_000));
    }
  }
}

// Manda un dato y devuelve la respuesta; si algo falla, lanza un error con su mensaje
async function enviar(url, dato) {
  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(dato)
    });
  } catch {
    throw new Error("No hay conexión. Lo que escribiste sigue aquí.");
  }
  const cuerpo = await respuesta.json();
  if (!respuesta.ok) throw new Error(cuerpo.error);
  return cuerpo;
}

$("nueva").addEventListener("submit", async e => {
  e.preventDefault();
  const boton = $("nueva").querySelector("button");
  boton.disabled = true;
  $("error").textContent = "";
  try {
    recibir(await enviar("/api/charlas", { titulo: $("titulo").value.trim(), autor: $("autor").value.trim() }));
    $("titulo").value = "";
  } catch (error) {
    $("error").textContent = error.message;
  } finally {
    boton.disabled = false;
  }
});
$("autor").value = localStorage.getItem("autor") ?? "";
$("autor").addEventListener("input", () => localStorage.setItem("autor", $("autor").value));

cargar();
```
= Un sitio que resiste se nota en los bordes: lo que dice al fallar, si insiste sin saturar y si cuida lo que escribiste. Como todo entra por `recibir`, al volver la conexión no hubo que escribir nada para ponerse al día.
