# Robot repartidor
dom | Media | Grafos, estado que no se modifica y simulación

Un pueblo con ocho lugares, nueve caminos y paquetes para repartir. Primero mueves tú al robot; después aprende a decidir solo, y al final compruebas con números si decide bien.

```html
<h1>Robot repartidor</h1>
<p>Está en <b id="lugar"></b>. Lleva <b id="pasos">0</b> pasos.</p>
<div id="vecinos"></div>
<ul id="paquetes"></ul>
<p id="aviso" role="status"></p>
<button id="paso">Que decida el robot</button>
<button id="todo">Repartir todo</button>
<hr>
<button id="comparar">Comparar</button>
<p id="resultado"></p>
```
```css
#vecinos{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0} #vecinos button{margin:0;background:#bfe3f5;border-color:#7db9d6}
#aviso{font-weight:700;color:#1d6b43}
button:disabled{opacity:.45} hr{border:0;border-top:1px solid #d5dbef;margin:16px 0}
```
```js inicio
const CAMINOS = [
  "Casa-Plaza", "Casa-Escuela", "Plaza-Mercado",
  "Plaza-Correo", "Escuela-Parque", "Parque-Puerto",
  "Mercado-Puerto", "Correo-Granja", "Granja-Puerto"
];
const PAQUETES = [
  { en: "Mercado", para: "Escuela" },
  { en: "Granja", para: "Casa" },
  { en: "Parque", para: "Correo" }
];
const $ = id => document.querySelector("#" + id);

// { Casa: ["Plaza", "Escuela"], Plaza: [...], ... }
const mapa = {};

let lugar = "Casa";
let pasos = 0;

function dibujar() {
  // El lugar, los pasos y un botón por vecino
}

dibujar();
```

## El mapa del pueblo
Cada camino une dos lugares y se puede recorrer en los dos sentidos. Con esa lista se arma un grafo: un objeto que dice, para cada lugar, cuáles son sus vecinos.

- Arma `mapa` a partir de `CAMINOS`.
- `#lugar` y `#pasos` muestran dónde está el robot y cuántos pasos dio. Empieza en Casa.
- `#vecinos` tiene un botón por cada lugar al que se puede ir desde ahí. Al tocarlo, el robot va y suma un paso.
* Cada camino agrega dos vecinos: `b` a la lista de `a`, y `a` a la de `b`. `mapa[a] ??= []` crea la lista si todavía no existe.
* `camino.split("-")` da los dos lugares.
* Después de moverse, vuelve a dibujar todo: los botones son otros. `replaceChildren` cambia los viejos por los nuevos.
? Desde Casa se va a dos lugares
```js
return [text("#lugar"), text("#pasos"), texts("#vecinos button").sort()];
```
> ["Casa", "0", ["Escuela", "Plaza"]]
? Al ir, cambian el lugar y los vecinos
```js
await click("Plaza");
return [text("#lugar"), text("#pasos"), texts("#vecinos button").sort()];
```
> ["Plaza", "1", ["Casa", "Correo", "Mercado"]]
? Los caminos van en los dos sentidos
```js
for (const l of ["Escuela", "Parque", "Puerto", "Granja", "Correo", "Plaza", "Casa"]) await click(l);
return [text("#lugar"), text("#pasos")];
```
> ["Casa", "7"]
```js solución
const CAMINOS = [
  "Casa-Plaza", "Casa-Escuela", "Plaza-Mercado",
  "Plaza-Correo", "Escuela-Parque", "Parque-Puerto",
  "Mercado-Puerto", "Correo-Granja", "Granja-Puerto"
];
const PAQUETES = [
  { en: "Mercado", para: "Escuela" },
  { en: "Granja", para: "Casa" },
  { en: "Parque", para: "Correo" }
];
const $ = id => document.querySelector("#" + id);

// { Casa: ["Plaza", "Escuela"], Plaza: [...], ... }
const mapa = {};
for (const camino of CAMINOS) {
  const [a, b] = camino.split("-");
  (mapa[a] ??= []).push(b);
  (mapa[b] ??= []).push(a);
}

let lugar = "Casa";
let pasos = 0;

function ir(destino) {
  lugar = destino;
  pasos++;
  dibujar();
}

function dibujar() {
  $("lugar").textContent = lugar;
  $("pasos").textContent = pasos;
  $("vecinos").replaceChildren(...mapa[lugar].map(vecino => {
    const boton = document.createElement("button");
    boton.textContent = vecino;
    boton.addEventListener("click", () => ir(vecino));
    return boton;
  }));
}

dibujar();
```
= Con una lista de vecinos por lugar, preguntar «¿adónde puedo ir?» es leer una propiedad. El dibujo sale del mapa: si agregas un camino, aparece su botón.

## Los paquetes
Cada paquete está en un lugar y tiene un destino. El robot recoge todo lo que hay donde está y lo lleva consigo.

- `mover(estado, destino)` devuelve el estado nuevo: el lugar, los paquetes y los pasos. No modifica el que recibe.
- Al ir, viajan los paquetes que estaban en el mismo lugar que el robot. Los que llegan a su destino salen de la lista.
- `#paquetes` muestra uno por línea, como `Mercado → Escuela`, o `Con el robot → Escuela` si está donde está el robot.
- Sin paquetes, `#aviso` dice `Todo entregado`.
* Guarda todo en un solo objeto: `{ lugar, paquetes, pasos }`. Así, moverse es cambiar un estado por otro.
* Un paquete viaja si `p.en === estado.lugar`. Con `map`, esos pasan a estar en el destino; los demás quedan igual.
* Después, `filter` deja los que todavía no llegaron: `p.en !== p.para`.
? Se ven los tres
```js
return texts("#paquetes li");
```
> ["Mercado → Escuela", "Granja → Casa", "Parque → Correo"]
? Al llegar, lo recoge
```js
await click("Plaza");
await click("Mercado");
return texts("#paquetes li");
```
> ["Con el robot → Escuela", "Granja → Casa", "Parque → Correo"]
? Viaja con el robot y se entrega
```js
for (const l of ["Plaza", "Mercado", "Plaza", "Casa", "Escuela"]) await click(l);
return [texts("#paquetes li"), text("#aviso")];
```
> [["Granja → Casa", "Parque → Correo"], ""]
? Lleva varios a la vez
```js
for (const l of ["Plaza", "Mercado", "Puerto", "Granja"]) await click(l);
return texts("#paquetes li");
```
> ["Con el robot → Escuela", "Con el robot → Casa", "Parque → Correo"]
? Avisa al terminar
```js
for (const l of ["Escuela", "Parque", "Puerto", "Granja", "Correo", "Plaza", "Mercado", "Plaza", "Casa", "Escuela"]) await click(l);
return [texts("#paquetes li"), text("#aviso")];
```
> [[], "Todo entregado"]
```js solución
const CAMINOS = [
  "Casa-Plaza", "Casa-Escuela", "Plaza-Mercado",
  "Plaza-Correo", "Escuela-Parque", "Parque-Puerto",
  "Mercado-Puerto", "Correo-Granja", "Granja-Puerto"
];
const PAQUETES = [
  { en: "Mercado", para: "Escuela" },
  { en: "Granja", para: "Casa" },
  { en: "Parque", para: "Correo" }
];
const $ = id => document.querySelector("#" + id);

// { Casa: ["Plaza", "Escuela"], Plaza: [...], ... }
const mapa = {};
for (const camino of CAMINOS) {
  const [a, b] = camino.split("-");
  (mapa[a] ??= []).push(b);
  (mapa[b] ??= []).push(a);
}

// Cómo queda todo después de ir a un lugar. No cambia el estado que recibe.
function mover(estado, destino) {
  const paquetes = estado.paquetes
    .map(p => p.en === estado.lugar ? { ...p, en: destino } : p)
    .filter(p => p.en !== p.para);
  return { lugar: destino, paquetes, pasos: estado.pasos + 1 };
}

let estado = { lugar: "Casa", paquetes: PAQUETES, pasos: 0 };

function ir(destino) {
  estado = mover(estado, destino);
  dibujar();
}

function dibujar() {
  const { lugar, paquetes, pasos } = estado;
  $("lugar").textContent = lugar;
  $("pasos").textContent = pasos;
  $("vecinos").replaceChildren(...mapa[lugar].map(vecino => {
    const boton = document.createElement("button");
    boton.textContent = vecino;
    boton.addEventListener("click", () => ir(vecino));
    return boton;
  }));
  $("paquetes").replaceChildren(...paquetes.map(({ en, para }) => {
    const li = document.createElement("li");
    li.textContent = (en === lugar ? "Con el robot" : en) + " → " + para;
    return li;
  }));
  $("aviso").textContent = paquetes.length ? "" : "Todo entregado";
}

dibujar();
```
= Como `mover` no cambia nada de lo que recibe, se puede usar para imaginar: «¿cómo quedaría si fuera a la Plaza?». Eso es lo que va a necesitar el robot para decidir, y lo que usarás para simular cien repartos.

## El robot decide
Para decidir hay que saber cuál es el camino más corto entre dos lugares. Se explora el mapa en ondas: primero los vecinos, después los vecinos de esos.

- El botón `#paso` hace que el robot dé un paso hacia lo que esté más cerca: el lugar de un paquete sin recoger o el destino de uno que ya lleva.
- Si dos están a la misma distancia, va por el que aparece primero en la lista.
- Cuando no quedan paquetes, el botón se desactiva.
* Usa una cola con objetos `{ lugar, camino }` y un `Set` con los lugares vistos. El primero que llega es el más corto.
* Un `for...of` sobre un array sigue recorriendo lo que se agrega con `push` durante el bucle: alcanza como cola.
* Calcula una ruta por paquete y quédate con la más corta, cambiando solo si otra es estrictamente menor. El primer lugar de esa ruta es el paso.
? El primer paso va hacia el Mercado
```js
await click("Que decida el robot");
return [text("#lugar"), text("#pasos")];
```
> ["Plaza", "1"]
? Lo recoge en dos pasos
```js
await click("Que decida el robot");
await click("Que decida el robot");
return [text("#lugar"), texts("#paquetes li")[0]];
```
> ["Mercado", "Con el robot → Escuela"]
? Entrega todo en pocos pasos
```js
let n = 0;
while (!text("#aviso") && n < 40) { await click("Que decida el robot"); n++; }
return [text("#aviso"), n <= 14, has("#paso:disabled")];
```
> ["Todo entregado", true, true]
? También decide después de moverlo tú
```js
await click("Escuela");
await click("Que decida el robot");
return text("#lugar");
```
> "Parque"
```js solución
const CAMINOS = [
  "Casa-Plaza", "Casa-Escuela", "Plaza-Mercado",
  "Plaza-Correo", "Escuela-Parque", "Parque-Puerto",
  "Mercado-Puerto", "Correo-Granja", "Granja-Puerto"
];
const PAQUETES = [
  { en: "Mercado", para: "Escuela" },
  { en: "Granja", para: "Casa" },
  { en: "Parque", para: "Correo" }
];
const $ = id => document.querySelector("#" + id);

// { Casa: ["Plaza", "Escuela"], Plaza: [...], ... }
const mapa = {};
for (const camino of CAMINOS) {
  const [a, b] = camino.split("-");
  (mapa[a] ??= []).push(b);
  (mapa[b] ??= []).push(a);
}

// Cómo queda todo después de ir a un lugar. No cambia el estado que recibe.
function mover(estado, destino) {
  const paquetes = estado.paquetes
    .map(p => p.en === estado.lugar ? { ...p, en: destino } : p)
    .filter(p => p.en !== p.para);
  return { lugar: destino, paquetes, pasos: estado.pasos + 1 };
}

// El camino más corto entre dos lugares, sin contar el de salida
function ruta(desde, hasta) {
  const cola = [{ lugar: desde, camino: [] }];
  const vistos = new Set([desde]);
  for (const { lugar, camino } of cola) {
    if (lugar === hasta) return camino;
    for (const vecino of mapa[lugar]) {
      if (vistos.has(vecino)) continue;
      vistos.add(vecino);
      cola.push({ lugar: vecino, camino: [...camino, vecino] });
    }
  }
}

// El próximo lugar, hacia lo que esté más cerca
function decidir({ lugar, paquetes }) {
  const rutas = paquetes.map(p => ruta(lugar, p.en === lugar ? p.para : p.en));
  return rutas.reduce((mejor, r) => r.length < mejor.length ? r : mejor)[0];
}

let estado = { lugar: "Casa", paquetes: PAQUETES, pasos: 0 };

function ir(destino) {
  estado = mover(estado, destino);
  dibujar();
}

function dibujar() {
  const { lugar, paquetes, pasos } = estado;
  $("lugar").textContent = lugar;
  $("pasos").textContent = pasos;
  $("vecinos").replaceChildren(...mapa[lugar].map(vecino => {
    const boton = document.createElement("button");
    boton.textContent = vecino;
    boton.addEventListener("click", () => ir(vecino));
    return boton;
  }));
  $("paquetes").replaceChildren(...paquetes.map(({ en, para }) => {
    const li = document.createElement("li");
    li.textContent = (en === lugar ? "Con el robot" : en) + " → " + para;
    return li;
  }));
  $("paso").disabled = !paquetes.length;
  $("aviso").textContent = paquetes.length ? "" : "Todo entregado";
}

$("paso").addEventListener("click", () => ir(decidir(estado)));
dibujar();
```
= Explorar en ondas garantiza que el primer camino encontrado es el más corto. El robot vuelve a pensar en cada paso, así que se adapta si tú lo mueves en el medio.

## Repartir sin parar
Un toque, y el robot termina solo.

- `#todo` hace que dé un paso cada 200 milisegundos, y mientras tanto el botón dice `Detener`.
- Al detenerlo, queda donde está y el botón vuelve a `Repartir todo`.
- Al entregar el último paquete se detiene solo y el botón se desactiva. No tiene que quedar ningún temporizador en marcha.
* `setInterval` devuelve un número: guárdalo en una variable. Si es `null`, no hay nada en marcha.
* Escribe una función `detener()`. Hace falta en dos lugares: al tocar el botón y al terminar.
* Dentro del intervalo: un paso y, si ya no quedan paquetes, `detener()`.
? Avanza solo
```js
await click("Repartir todo");
await wait(500);
const n = Number(text("#pasos"));
return [n >= 1 && n <= 3, text("#todo")];
```
> [true, "Detener"]
? Se puede detener
```js
await click("Repartir todo");
await wait(300);
await click("Detener");
const n = text("#pasos");
await wait(500);
return [text("#pasos") === n, text("#todo"), activeTimers()];
```
> [true, "Repartir todo", 0]
? Al terminar, para solo
```js
await click("Repartir todo");
for (let i = 0; i < 14 && !text("#aviso"); i++) await wait(210);
await wait(250);
return [text("#aviso"), text("#todo"), has("#todo:disabled"), activeTimers()];
```
> ["Todo entregado", "Repartir todo", true, 0]
```js solución
const CAMINOS = [
  "Casa-Plaza", "Casa-Escuela", "Plaza-Mercado",
  "Plaza-Correo", "Escuela-Parque", "Parque-Puerto",
  "Mercado-Puerto", "Correo-Granja", "Granja-Puerto"
];
const PAQUETES = [
  { en: "Mercado", para: "Escuela" },
  { en: "Granja", para: "Casa" },
  { en: "Parque", para: "Correo" }
];
const $ = id => document.querySelector("#" + id);

// { Casa: ["Plaza", "Escuela"], Plaza: [...], ... }
const mapa = {};
for (const camino of CAMINOS) {
  const [a, b] = camino.split("-");
  (mapa[a] ??= []).push(b);
  (mapa[b] ??= []).push(a);
}

// Cómo queda todo después de ir a un lugar. No cambia el estado que recibe.
function mover(estado, destino) {
  const paquetes = estado.paquetes
    .map(p => p.en === estado.lugar ? { ...p, en: destino } : p)
    .filter(p => p.en !== p.para);
  return { lugar: destino, paquetes, pasos: estado.pasos + 1 };
}

// El camino más corto entre dos lugares, sin contar el de salida
function ruta(desde, hasta) {
  const cola = [{ lugar: desde, camino: [] }];
  const vistos = new Set([desde]);
  for (const { lugar, camino } of cola) {
    if (lugar === hasta) return camino;
    for (const vecino of mapa[lugar]) {
      if (vistos.has(vecino)) continue;
      vistos.add(vecino);
      cola.push({ lugar: vecino, camino: [...camino, vecino] });
    }
  }
}

// El próximo lugar, hacia lo que esté más cerca
function decidir({ lugar, paquetes }) {
  const rutas = paquetes.map(p => ruta(lugar, p.en === lugar ? p.para : p.en));
  return rutas.reduce((mejor, r) => r.length < mejor.length ? r : mejor)[0];
}

let estado = { lugar: "Casa", paquetes: PAQUETES, pasos: 0 };

function ir(destino) {
  estado = mover(estado, destino);
  dibujar();
}

function dibujar() {
  const { lugar, paquetes, pasos } = estado;
  $("lugar").textContent = lugar;
  $("pasos").textContent = pasos;
  $("vecinos").replaceChildren(...mapa[lugar].map(vecino => {
    const boton = document.createElement("button");
    boton.textContent = vecino;
    boton.addEventListener("click", () => ir(vecino));
    return boton;
  }));
  $("paquetes").replaceChildren(...paquetes.map(({ en, para }) => {
    const li = document.createElement("li");
    li.textContent = (en === lugar ? "Con el robot" : en) + " → " + para;
    return li;
  }));
  $("paso").disabled = !paquetes.length;
  $("todo").disabled = !paquetes.length;
  $("aviso").textContent = paquetes.length ? "" : "Todo entregado";
}

let reloj = null;
function detener() {
  clearInterval(reloj);
  reloj = null;
  $("todo").textContent = "Repartir todo";
}
$("todo").addEventListener("click", () => {
  if (reloj !== null) return detener();
  $("todo").textContent = "Detener";
  reloj = setInterval(() => {
    ir(decidir(estado));
    if (!estado.paquetes.length) detener();
  }, 200);
});

$("paso").addEventListener("click", () => ir(decidir(estado)));
dibujar();
```
= El intervalo no sabe nada del reparto: solo llama a la misma función que el botón. Por eso funciona igual y no hay dos formas distintas de dar un paso.

## ¿Decide bien?
Que parezca listo no alcanza. Vas a compararlo con un robot que no piensa: da siempre la misma vuelta al pueblo.

- `#comparar` inventa 100 repartos al azar, de 5 paquetes cada uno, y hace que los dos robots resuelvan los mismos.
- La vuelta fija es `Escuela, Parque, Puerto, Granja, Correo, Plaza, Mercado, Plaza, Casa`, y se repite.
- Un paquete nunca tiene como destino el lugar en el que está.
- `#resultado` muestra el promedio de cada uno con un decimal: `Vuelta fija: 14.2 pasos. Robot: 9.8 pasos`. Los números cambian cada vez.
- La comparación no mueve al robot de la pantalla.
* Como `mover` devuelve un estado nuevo, puedes repartir en una variable propia sin tocar la de la pantalla.
* Una función `contarPasos(paquetes, elegir)` sirve para los dos: lo único que cambia es cómo eligen el próximo lugar.
* El robot de la vuelta fija elige `VUELTA[e.pasos % VUELTA.length]`.
? Muestra los dos promedios
```js
await click("Comparar");
return /^Vuelta fija: \d+\.\d pasos\. Robot: \d+\.\d pasos$/.test(text("#resultado"));
```
> true
? El robot que decide gana
```js
await click("Comparar");
const [fija, robot] = text("#resultado").match(/\d+\.\d/g).map(Number);
return [robot < fija, fija > 11 && fija < 18, robot > 7 && robot < 13];
```
> [true, true, true]
? No cambia lo que está en pantalla
```js
await click("Plaza");
await click("Comparar");
return [text("#lugar"), text("#pasos"), texts("#paquetes li").length];
```
> ["Plaza", "1", 3]
? Cada vez son repartos distintos
```js
const vistos = new Set();
for (let i = 0; i < 4; i++) { await click("Comparar"); vistos.add(text("#resultado")); }
return vistos.size > 1;
```
> true
```js solución
const CAMINOS = [
  "Casa-Plaza", "Casa-Escuela", "Plaza-Mercado",
  "Plaza-Correo", "Escuela-Parque", "Parque-Puerto",
  "Mercado-Puerto", "Correo-Granja", "Granja-Puerto"
];
const PAQUETES = [
  { en: "Mercado", para: "Escuela" },
  { en: "Granja", para: "Casa" },
  { en: "Parque", para: "Correo" }
];
const $ = id => document.querySelector("#" + id);

// { Casa: ["Plaza", "Escuela"], Plaza: [...], ... }
const mapa = {};
for (const camino of CAMINOS) {
  const [a, b] = camino.split("-");
  (mapa[a] ??= []).push(b);
  (mapa[b] ??= []).push(a);
}

// Cómo queda todo después de ir a un lugar. No cambia el estado que recibe.
function mover(estado, destino) {
  const paquetes = estado.paquetes
    .map(p => p.en === estado.lugar ? { ...p, en: destino } : p)
    .filter(p => p.en !== p.para);
  return { lugar: destino, paquetes, pasos: estado.pasos + 1 };
}

// El camino más corto entre dos lugares, sin contar el de salida
function ruta(desde, hasta) {
  const cola = [{ lugar: desde, camino: [] }];
  const vistos = new Set([desde]);
  for (const { lugar, camino } of cola) {
    if (lugar === hasta) return camino;
    for (const vecino of mapa[lugar]) {
      if (vistos.has(vecino)) continue;
      vistos.add(vecino);
      cola.push({ lugar: vecino, camino: [...camino, vecino] });
    }
  }
}

// El próximo lugar, hacia lo que esté más cerca
function decidir({ lugar, paquetes }) {
  const rutas = paquetes.map(p => ruta(lugar, p.en === lugar ? p.para : p.en));
  return rutas.reduce((mejor, r) => r.length < mejor.length ? r : mejor)[0];
}

// ===== Comparar =====
const VUELTA = ["Escuela", "Parque", "Puerto", "Granja", "Correo", "Plaza", "Mercado", "Plaza", "Casa"];
const LUGARES = Object.keys(mapa);
const azar = lista => lista[Math.floor(Math.random() * lista.length)];

function pedidoAlAzar(cuantos) {
  return Array.from({ length: cuantos }, () => {
    const en = azar(LUGARES);
    return { en, para: azar(LUGARES.filter(l => l !== en)) };
  });
}
function contarPasos(paquetes, elegir) {
  let e = { lugar: "Casa", paquetes, pasos: 0 };
  while (e.paquetes.length) e = mover(e, elegir(e));
  return e.pasos;
}
$("comparar").addEventListener("click", () => {
  let fija = 0, lista = 0;
  for (let i = 0; i < 100; i++) {
    const paquetes = pedidoAlAzar(5);
    fija += contarPasos(paquetes, e => VUELTA[e.pasos % VUELTA.length]);
    lista += contarPasos(paquetes, decidir);
  }
  $("resultado").textContent = "Vuelta fija: " + (fija / 100).toFixed(1) + " pasos. Robot: " + (lista / 100).toFixed(1) + " pasos";
});

let estado = { lugar: "Casa", paquetes: PAQUETES, pasos: 0 };

function ir(destino) {
  estado = mover(estado, destino);
  dibujar();
}

function dibujar() {
  const { lugar, paquetes, pasos } = estado;
  $("lugar").textContent = lugar;
  $("pasos").textContent = pasos;
  $("vecinos").replaceChildren(...mapa[lugar].map(vecino => {
    const boton = document.createElement("button");
    boton.textContent = vecino;
    boton.addEventListener("click", () => ir(vecino));
    return boton;
  }));
  $("paquetes").replaceChildren(...paquetes.map(({ en, para }) => {
    const li = document.createElement("li");
    li.textContent = (en === lugar ? "Con el robot" : en) + " → " + para;
    return li;
  }));
  $("paso").disabled = !paquetes.length;
  $("todo").disabled = !paquetes.length;
  $("aviso").textContent = paquetes.length ? "" : "Todo entregado";
}

let reloj = null;
function detener() {
  clearInterval(reloj);
  reloj = null;
  $("todo").textContent = "Repartir todo";
}
$("todo").addEventListener("click", () => {
  if (reloj !== null) return detener();
  $("todo").textContent = "Detener";
  reloj = setInterval(() => {
    ir(decidir(estado));
    if (!estado.paquetes.length) detener();
  }, 200);
});

$("paso").addEventListener("click", () => ir(decidir(estado)));
dibujar();
```
= Los dos resuelven los mismos repartos: si cada uno tuviera los suyos, la diferencia podría ser suerte. Ir siempre a lo más cercano no es perfecto. ¿Se te ocurre una regla mejor? Ahora tienes cómo comprobarlo.
