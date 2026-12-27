# Buscador de países
dom | Media | Fetch, estados de carga y búsqueda

Pides datos a una API, los muestras y los filtras mientras la persona escribe. Es la base de casi cualquier app: lo difícil no es que funcione, sino qué pasa cuando la red falla o tarda.

```html
<h1>Países</h1>
<label>Buscar <input id="busqueda" type="search"></label>
<p id="estado" role="status"></p>
<button id="reintentar" hidden>Reintentar</button>
<ul id="resultados"></ul>
<p id="detalle"></p>
```
```css
input{width:100%;box-sizing:border-box;margin:4px 0 0} label{display:block;margin:0}
ul{list-style:none;padding:0;margin:12px 0}
li{padding:10px 0;border-top:1px solid #d5dbef}
li button{width:100%;text-align:left}
#estado{color:#4b5563;margin:10px 0} #detalle{font-weight:700}
```
```js red
const PAISES = [
  { codigo: "PE", nombre: "Perú", capital: "Lima", millones: 34 },
  { codigo: "MX", nombre: "México", capital: "Ciudad de México", millones: 130 },
  { codigo: "CO", nombre: "Colombia", capital: "Bogotá", millones: 52 },
  { codigo: "PA", nombre: "Panamá", capital: "Ciudad de Panamá", millones: 4 }
];
mockFetch(url => {
  const uno = PAISES.find(p => url === "/api/paises/" + p.codigo);
  if (uno) return { body: uno, delay: espera };
  if (url === "/api/paises") return { body: PAISES.map(({ millones, ...p }) => p), delay: espera };
  return { status: 404, body: null, delay: espera };
});
```
```js inicio
const resultados = document.querySelector("#resultados");

// fetch("/api/paises") responde con un array como este:
// [{ codigo: "PE", nombre: "Perú", capital: "Lima" }, ...]

async function cargar() {
  // Pide los países y muéstralos
}

cargar();
```

## Pedir los datos
La dirección `/api/paises` devuelve la lista de países. Es una API de práctica: responde dentro de la app, también sin conexión.

- Pide los datos con `fetch` y conviértelos con `.json()`.
- Muestra cada país en un `li` de `#resultados`, así: `Perú: Lima`.
* `fetch` devuelve una promesa: `const respuesta = await fetch("/api/paises")`.
* `.json()` también es una promesa, así que lleva su propio `await`.
* Separa la función que pide de la que dibuja. `dibujar(paises)` te va a servir en cada etapa.
? Muestra los cuatro países
```js
await wait(60);
return texts("#resultados li");
```
> ["Perú: Lima", "México: Ciudad de México", "Colombia: Bogotá", "Panamá: Ciudad de Panamá"]
```js solución
const resultados = document.querySelector("#resultados");

function crearFila(pais) {
  const li = document.createElement("li");
  li.textContent = `${pais.nombre}: ${pais.capital}`;
  return li;
}

function dibujar(paises) {
  resultados.replaceChildren(...paises.map(crearFila));
}

async function cargar() {
  const respuesta = await fetch("/api/paises");
  dibujar(await respuesta.json());
}

cargar();
```
= Hay dos esperas porque son dos cosas: primero llega la respuesta, con su código de estado, y después su contenido.

## Los tres estados
Una petición tiene tres finales posibles: todavía no llega, llegó o falló. La persona tiene que saber en cuál está.

- Mientras carga, `#estado` dice `Cargando…`.
- Al llegar, dice cuántos hay: `4 países`.
- Si falla, dice `No se pudieron cargar los países` y aparece el botón `#reintentar`. Todavía no hace nada.
- Un 404 o un 500 también es un fallo.
* Escribe `Cargando…` antes del primer `await`: hasta ahí, el código corre de inmediato.
* Envuelve la petición en `try/catch`. El `catch` cubre la falta de conexión, pero no un 500.
* `if (!respuesta.ok) throw new Error(...)` lleva los dos fallos al mismo `catch`. El botón se muestra con `boton.hidden = false`.
? Avisa que está cargando
```js
mockFetch(() => ({ body: [], delay: 200 }));
await reload();
return text("#estado");
```
> "Cargando…"
? Al llegar, dice cuántos hay
```js
await wait(60);
return text("#estado");
```
> "4 países"
? Si no hay conexión, lo dice y ofrece reintentar
```js
mockFetch(() => ({ status: 0 }));
await reload();
await wait(60);
return [text("#estado"), has("#reintentar:not([hidden])")];
```
> ["No se pudieron cargar los países", true]
? Un error del servidor también es un fallo
```js
mockFetch(() => ({ status: 500, body: { error: "uy" } }));
await reload();
await wait(60);
return text("#estado");
```
> "No se pudieron cargar los países"
? Si todo va bien, no aparece el botón
```js
await wait(60);
return has("#reintentar[hidden]");
```
> true
```js solución
const resultados = document.querySelector("#resultados");
const estado = document.querySelector("#estado");
const reintentar = document.querySelector("#reintentar");

function crearFila(pais) {
  const li = document.createElement("li");
  li.textContent = `${pais.nombre}: ${pais.capital}`;
  return li;
}

function dibujar(paises) {
  resultados.replaceChildren(...paises.map(crearFila));
  estado.textContent = `${paises.length} países`;
}

async function cargar() {
  estado.textContent = "Cargando…";
  try {
    const respuesta = await fetch("/api/paises");
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    dibujar(await respuesta.json());
  } catch (error) {
    estado.textContent = "No se pudieron cargar los países";
    reintentar.hidden = false;
  }
}

cargar();
```
= `fetch` solo falla por sí mismo cuando no hay conexión. Para el servidor, un 500 es una respuesta entregada: eres tú quien decide que es un error.

## Reintentar
Un error sin salida deja a la persona atrapada. El botón vuelve a pedir los datos.

- Al tocar `Reintentar`, se piden otra vez y vuelve a decir `Cargando…`.
- Mientras carga, y si sale bien, el botón está escondido.
- Si vuelve a fallar, aparece de nuevo.
* `cargar` ya sabe hacer todo el trabajo: solo falta llamarla desde el clic.
* Esconde el botón al principio de `cargar`, junto con el mensaje de carga.
* `reintentar.addEventListener("click", cargar)`: sin paréntesis, porque pasas la función.
? Al reintentar, carga los países
```js
let veces = 0;
mockFetch(() => (++veces === 1 ? { status: 500 } : { body: [{ codigo: "PE", nombre: "Perú", capital: "Lima" }] }));
await reload();
await wait(60);
await click("Reintentar");
await wait(60);
return texts("#resultados li");
```
> ["Perú: Lima"]
? El botón se esconde al salir bien
```js
let veces = 0;
mockFetch(() => (++veces === 1 ? { status: 500 } : { body: [] }));
await reload();
await wait(60);
await click("Reintentar");
await wait(60);
return has("#reintentar[hidden]");
```
> true
? Se esconde mientras carga
```js
let veces = 0;
mockFetch(() => (++veces === 1 ? { status: 500 } : { body: [], delay: 300 }));
await reload();
await wait(60);
await click("Reintentar");
return [text("#estado"), has("#reintentar[hidden]")];
```
> ["Cargando…", true]
? Si falla otra vez, vuelve a aparecer
```js
mockFetch(() => ({ status: 0 }));
await reload();
await wait(60);
await click("Reintentar");
await wait(60);
return has("#reintentar:not([hidden])");
```
> true
```js solución
const resultados = document.querySelector("#resultados");
const estado = document.querySelector("#estado");
const reintentar = document.querySelector("#reintentar");

function crearFila(pais) {
  const li = document.createElement("li");
  li.textContent = `${pais.nombre}: ${pais.capital}`;
  return li;
}

function dibujar(paises) {
  resultados.replaceChildren(...paises.map(crearFila));
  estado.textContent = `${paises.length} países`;
}

async function cargar() {
  estado.textContent = "Cargando…";
  reintentar.hidden = true;
  try {
    const respuesta = await fetch("/api/paises");
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    dibujar(await respuesta.json());
  } catch (error) {
    estado.textContent = "No se pudieron cargar los países";
    reintentar.hidden = false;
  }
}

reintentar.addEventListener("click", cargar);

cargar();
```
= Cada vez que empieza, `cargar` deja la página en un estado conocido. Así funciona igual la primera vez, la segunda o la décima.

## Buscar al escribir
Los datos ya están en memoria: filtrar no necesita otra petición.

- Mientras se escribe en `Buscar`, quedan solo los países cuyo nombre contiene ese texto.
- No importan las mayúsculas ni los acentos: `mexi` y `peru` encuentran México y Perú.
- El estado cuenta los que se ven: `1 país`, `2 países`.
- Si no hay ninguno: `Sin resultados para «xyz»`.
* Guarda la lista completa en una variable y filtra una copia. Si filtras sobre lo ya filtrado, al borrar letras no vuelven los países.
* Para quitar los acentos: `texto.normalize("NFD").replace(/\p{M}/gu, "")`. Hazlo con el nombre y con la búsqueda.
* Escucha `"input"` en el campo, y no olvides el singular: `n === 1 ? "país" : "países"`.
? Filtra por nombre
```js
await wait(60);
await type("Buscar", "Colo");
return texts("#resultados li");
```
> ["Colombia: Bogotá"]
? No distingue mayúsculas ni acentos
```js
await wait(60);
await type("Buscar", "MEXI");
const uno = texts("#resultados li").length;
await type("Buscar", "peru");
return [uno, texts("#resultados li")];
```
> [1, ["Perú: Lima"]]
? Al borrar la búsqueda, vuelven todos
```js
await wait(60);
await type("Buscar", "Colo");
await type("Buscar", "");
return texts("#resultados li").length;
```
> 4
? Cuenta en singular y en plural
```js
await wait(60);
await type("Buscar", "colo");
const uno = text("#estado");
await type("Buscar", "p");
return [uno, text("#estado")];
```
> ["1 país", "2 países"]
? Sin resultados, lo dice
```js
await wait(60);
await type("Buscar", "xyz");
return text("#estado");
```
> "Sin resultados para «xyz»"
```js solución
const resultados = document.querySelector("#resultados");
const estado = document.querySelector("#estado");
const reintentar = document.querySelector("#reintentar");
const busqueda = document.querySelector("#busqueda");

let paises = [];

const simplificar = texto =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

function crearFila(pais) {
  const li = document.createElement("li");
  li.textContent = `${pais.nombre}: ${pais.capital}`;
  return li;
}

function dibujar() {
  const buscado = simplificar(busqueda.value);
  const visibles = paises.filter(p => simplificar(p.nombre).includes(buscado));

  resultados.replaceChildren(...visibles.map(crearFila));
  estado.textContent = visibles.length
    ? `${visibles.length} ${visibles.length === 1 ? "país" : "países"}`
    : `Sin resultados para «${busqueda.value}»`;
}

async function cargar() {
  estado.textContent = "Cargando…";
  reintentar.hidden = true;
  try {
    const respuesta = await fetch("/api/paises");
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    paises = await respuesta.json();
    dibujar();
  } catch (error) {
    estado.textContent = "No se pudieron cargar los países";
    reintentar.hidden = false;
  }
}

reintentar.addEventListener("click", cargar);
busqueda.addEventListener("input", dibujar);

cargar();
```
= `dibujar` ya no recibe la lista: la calcula a partir de los datos y de lo que hay escrito. Con una sola función que sabe qué se ve, no hay forma de que la lista y el contador digan cosas distintas.

## Ver el detalle
Al tocar un país se pide su población. Aquí aparece un problema que muchas apps reales tienen: respuestas que llegan desordenadas.

- Cada `li` contiene un botón con el mismo texto: `Perú: Lima`.
- Al tocarlo, pide `/api/paises/PE`, con su código. La respuesta trae `millones`.
- `#detalle` dice `Cargando Perú…` y después `Perú: 34 millones de habitantes`.
- Si tocas otro antes de que llegue la respuesta, solo cuenta el último.
- Si falla: `No se pudo cargar Perú`.
* Mueve el texto del `li` a un `button` y ponle el evento ahí, en `crearFila`.
* Guarda cuál fue el último pedido: `ultimo = pais.codigo` antes de la petición.
* Después de cada `await`, pregunta si todavía importa: `if (ultimo !== pais.codigo) return;`. En el `catch` también.
? Muestra la población
```js
await wait(60);
await click("Perú: Lima");
await wait(60);
return text("#detalle");
```
> "Perú: 34 millones de habitantes"
? Mientras tanto, dice cuál carga
```js
await wait(60);
mockFetch(() => ({ body: {}, delay: 300 }));
await click("Colombia: Bogotá");
return text("#detalle");
```
> "Cargando Colombia…"
? Gana el último que tocaste, aunque responda antes
```js
await wait(60);
mockFetch(url => (url.endsWith("PE")
  ? { body: { nombre: "Perú", millones: 34 }, delay: 250 }
  : { body: { nombre: "Panamá", millones: 4 }, delay: 20 }));
await click("Perú: Lima");
await click("Panamá: Ciudad de Panamá");
await wait(400);
return text("#detalle");
```
> "Panamá: 4 millones de habitantes"
? Si falla, lo dice
```js
await wait(60);
mockFetch(() => ({ status: 500 }));
await click("Perú: Lima");
await wait(60);
return text("#detalle");
```
> "No se pudo cargar Perú"
? Un fallo viejo tampoco pisa al último
```js
await wait(60);
mockFetch(url => (url.endsWith("PE")
  ? { status: 500, delay: 250 }
  : { body: { nombre: "Panamá", millones: 4 }, delay: 20 }));
await click("Perú: Lima");
await click("Panamá: Ciudad de Panamá");
await wait(400);
return text("#detalle");
```
> "Panamá: 4 millones de habitantes"
```js solución
const resultados = document.querySelector("#resultados");
const estado = document.querySelector("#estado");
const reintentar = document.querySelector("#reintentar");
const busqueda = document.querySelector("#busqueda");
const detalle = document.querySelector("#detalle");

let paises = [];
let ultimo = null;

const simplificar = texto =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

async function pedir(url) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
  return respuesta.json();
}

function crearFila(pais) {
  const boton = document.createElement("button");
  boton.textContent = `${pais.nombre}: ${pais.capital}`;
  boton.addEventListener("click", () => verDetalle(pais));

  const li = document.createElement("li");
  li.append(boton);
  return li;
}

function dibujar() {
  const buscado = simplificar(busqueda.value);
  const visibles = paises.filter(p => simplificar(p.nombre).includes(buscado));

  resultados.replaceChildren(...visibles.map(crearFila));
  estado.textContent = visibles.length
    ? `${visibles.length} ${visibles.length === 1 ? "país" : "países"}`
    : `Sin resultados para «${busqueda.value}»`;
}

async function cargar() {
  estado.textContent = "Cargando…";
  reintentar.hidden = true;
  try {
    paises = await pedir("/api/paises");
    dibujar();
  } catch (error) {
    estado.textContent = "No se pudieron cargar los países";
    reintentar.hidden = false;
  }
}

async function verDetalle(pais) {
  ultimo = pais.codigo;
  detalle.textContent = `Cargando ${pais.nombre}…`;

  let texto;
  try {
    const { millones } = await pedir("/api/paises/" + pais.codigo);
    texto = `${pais.nombre}: ${millones} millones de habitantes`;
  } catch (error) {
    texto = `No se pudo cargar ${pais.nombre}`;
  }
  if (ultimo === pais.codigo) detalle.textContent = texto;
}

reintentar.addEventListener("click", cargar);
busqueda.addEventListener("input", dibujar);

cargar();
```
= Las respuestas llegan cuando quieren, no en el orden en que las pediste. Comprobar si todavía interesan evita mostrar los datos de un país con el nombre de otro.
