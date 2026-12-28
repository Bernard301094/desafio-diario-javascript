# Editor de pixel art
dom | Media | Canvas, gestos con el dedo y deshacer

Un cuaderno de 12 por 12 cuadros para dibujar con el dedo. Aprendes a usar `canvas`, y a que una app de dibujo no pierda nada: ni un trazo rápido, ni un error, ni la página cerrada.

```html
<h1>Pixel art</h1>
<canvas id="lienzo" width="240" height="240"></canvas>
<div id="paleta">
  <button data-color="#16171d" aria-label="Negro" aria-pressed="true"></button>
  <button data-color="#e4572e" aria-label="Rojo" aria-pressed="false"></button>
  <button data-color="#f7c948" aria-label="Amarillo" aria-pressed="false"></button>
  <button data-color="#2f9e63" aria-label="Verde" aria-pressed="false"></button>
  <button data-color="#2e6fdb" aria-label="Azul" aria-pressed="false"></button>
</div>
<div id="herramientas">
  <button data-herramienta="lapiz" aria-pressed="true">Lápiz</button>
  <button data-herramienta="borrador" aria-pressed="false">Borrador</button>
  <button data-herramienta="relleno" aria-pressed="false">Relleno</button>
</div>
<button id="deshacer" disabled>Deshacer</button>
<button id="limpiar">Limpiar</button>
```
```css
#lienzo{display:block;width:100%;max-width:312px;margin:12px 0;border-radius:4px;background:#d5dbef;touch-action:none}
#paleta,#herramientas{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
#paleta button{width:44px;padding:0;margin:0;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #b9c2e0}
#paleta [aria-pressed=true]{box-shadow:0 0 0 3px #1b2340}
#paleta [data-color="#16171d"]{background:#16171d} #paleta [data-color="#e4572e"]{background:#e4572e}
#paleta [data-color="#f7c948"]{background:#f7c948} #paleta [data-color="#2f9e63"]{background:#2f9e63}
#paleta [data-color="#2e6fdb"]{background:#2e6fdb}
#herramientas button{margin:0} #herramientas [aria-pressed=true]{background:#1b2340;color:#fff;border-color:#1b2340}
button:disabled{opacity:.45}
```
```js inicio
const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

const LADO = 12;   // cuadros por fila
const TAMANO = 20; // píxeles de cada cuadro
const BLANCO = "#ffffff";

// Un color por cuadro, fila por fila
let dibujo = Array(LADO * LADO).fill(BLANCO);
dibujo[0] = "#e4572e";
dibujo[14] = "#2e6fdb";

function dibujar() {
  // Pasa los colores al lienzo
}

dibujar();
```

## El lienzo
Un `canvas` es una hoja: no recuerda qué dibujaste, solo guarda los puntos. Por eso el dibujo de verdad vive en el array `dibujo`, y el lienzo lo muestra.

El array va fila por fila: los cuadros 0 a 11 son la primera, del 12 al 23 la segunda. El cuadro 14 es el tercero de la segunda fila.

- `dibujar()` pinta en el lienzo los 144 cuadros, cada uno con su color.
- Cada cuadro mide 20 por 20. Si dejas un punto sin pintar a la derecha y abajo, se ve la cuadrícula.
* Recorre el array con `forEach((color, i) => ...)`: necesitas el color y la posición.
* La columna es `i % LADO` y la fila, `Math.floor(i / LADO)`. Multiplica por `TAMANO` para tener los píxeles.
* `pincel.fillStyle = color` elige el color y `pincel.fillRect(x, y, ancho, alto)` pinta. Usa `TAMANO - 1` para dejar la línea.
? El primer cuadro es rojo
```js
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
return celda(0, 0);
```
> "#e4572e"
? El cuadro 14 es el tercero de la segunda fila
```js
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
return [celda(2, 1), celda(1, 2)];
```
> ["#2e6fdb", "#ffffff"]
? Los demás son blancos, hasta la última esquina
```js
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
return [celda(1, 0), celda(11, 0), celda(0, 11), celda(11, 11)];
```
> ["#ffffff", "#ffffff", "#ffffff", "#ffffff"]
```js solución
const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

const LADO = 12;   // cuadros por fila
const TAMANO = 20; // píxeles de cada cuadro
const BLANCO = "#ffffff";

// Un color por cuadro, fila por fila
let dibujo = Array(LADO * LADO).fill(BLANCO);
dibujo[0] = "#e4572e";
dibujo[14] = "#2e6fdb";

function dibujar() {
  dibujo.forEach((color, i) => {
    const x = (i % LADO) * TAMANO;
    const y = Math.floor(i / LADO) * TAMANO;
    pincel.fillStyle = color;
    pincel.fillRect(x, y, TAMANO - 1, TAMANO - 1);
  });
}

dibujar();
```
= El resto de la división da la columna y la parte entera, la fila. Con esa cuenta, una lista simple alcanza para guardar una cuadrícula.

## Pintar un cuadro
Ahora el lienzo responde al dedo, y la paleta elige el color.

- Al tocar un cuadro, se pinta con el color elegido. Al empezar es el negro.
- Tocar un color de la paleta lo elige: ese botón queda con `aria-pressed="true"` y los demás con `"false"`.
- Tiene que acertar aunque el lienzo se vea más grande o más chico que sus 240 píxeles.
* Escucha `"pointerdown"` en el lienzo. `lienzo.getBoundingClientRect()` dice dónde está y cuánto mide en la pantalla.
* La columna es `Math.floor((e.clientX - caja.left) / caja.width * LADO)`: qué parte del ancho recorriste, llevada a 12.
* Para la paleta, un solo evento en `#paleta` y `e.target.closest("[data-color]")`. El color está en `boton.dataset.color`.
? Tocar pinta de negro
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(3, 5)]);
return [celda(3, 5), celda(5, 3), celda(4, 5)];
```
> ["#16171d", "#ffffff", "#ffffff"]
? También en los bordes
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(11, 0)]);
await drag("#lienzo", [en(0, 11)]);
return [celda(11, 0), celda(0, 11)];
```
> ["#16171d", "#16171d"]
? Pinta con el color elegido
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await click("Azul");
await drag("#lienzo", [en(6, 6)]);
await click("Verde");
await drag("#lienzo", [en(7, 6)]);
return [celda(6, 6), celda(7, 6)];
```
> ["#2e6fdb", "#2f9e63"]
? Solo un color queda marcado
```js
await click("Rojo");
return [attr("Rojo", "aria-pressed"), attr("Negro", "aria-pressed"), texts("#paleta [aria-pressed=true]").length];
```
> ["true", "false", 1]
```js solución
const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

const LADO = 12;   // cuadros por fila
const TAMANO = 20; // píxeles de cada cuadro
const BLANCO = "#ffffff";

// Un color por cuadro, fila por fila
let dibujo = Array(LADO * LADO).fill(BLANCO);
let color = "#16171d";
dibujo[0] = "#e4572e";
dibujo[14] = "#2e6fdb";

function dibujar() {
  dibujo.forEach((tono, i) => {
    const x = (i % LADO) * TAMANO;
    const y = Math.floor(i / LADO) * TAMANO;
    pincel.fillStyle = tono;
    pincel.fillRect(x, y, TAMANO - 1, TAMANO - 1);
  });
}

// Qué cuadro hay debajo del dedo
function cuadroEn(e) {
  const caja = lienzo.getBoundingClientRect();
  return {
    x: Math.floor((e.clientX - caja.left) / caja.width * LADO),
    y: Math.floor((e.clientY - caja.top) / caja.height * LADO)
  };
}

function pintar({ x, y }) {
  dibujo[y * LADO + x] = color;
  dibujar();
}

lienzo.addEventListener("pointerdown", e => {
  pintar(cuadroEn(e));
});

const paleta = document.querySelector("#paleta");
paleta.addEventListener("click", e => {
  const boton = e.target.closest("[data-color]");
  if (!boton) return;
  color = boton.dataset.color;
  for (const b of paleta.children) b.ariaPressed = b === boton;
});

dibujar();
```
= El toque llega en píxeles de la pantalla y el dibujo vive en cuadros. Convertir en una sola función, `cuadroEn`, deja el resto del código pensando en cuadros.

## Trazar sin saltos
Al arrastrar, el navegador no avisa de cada cuadro por el que pasas. Si el dedo va rápido, avisa en uno y después cinco más allá. Tienes que rellenar el camino.

- Al arrastrar, se pintan todos los cuadros entre un aviso y el siguiente, sin huecos.
- También en diagonal.
- Pasar por encima sin apretar no pinta nada, y al soltar se deja de pintar.
- Salirse del lienzo no pinta en el otro lado ni da un error.
* Guarda el último cuadro en una variable, `anterior`. En `"pointerdown"` empieza, en `"pointerup"` y `"pointercancel"` vuelve a ser `null`. En `"pointermove"`, si es `null`, no hay trazo.
* Entre dos cuadros hay `pasos = Math.max(Math.abs(dx), Math.abs(dy))`. En el paso `n`, la columna es `Math.round(a.x + dx * n / pasos)`.
* Antes de pintar comprueba que `x` e `y` estén entre 0 y 11. Con `lienzo.setPointerCapture(e.pointerId)` recibes el final del trazo aunque el dedo salga.
? Un trazo rápido no deja huecos
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(0, 5), en(11, 5)]);
return Array.from({ length: 12 }, (_, x) => celda(x, 5)).every(c => c === "#16171d");
```
> true
? En diagonal tampoco
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(2, 2), en(6, 6)]);
return [3, 4, 5].map(n => celda(n, n));
```
> ["#16171d", "#16171d", "#16171d"]
? Sigue todos los puntos del trazo
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(1, 8), en(4, 8), en(4, 11)]);
return [celda(3, 8), celda(4, 10), celda(1, 11)];
```
> ["#16171d", "#16171d", "#ffffff"]
? Sin apretar no pinta
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(8, 2)]);
await drag("#lienzo", [en(8, 4), en(8, 9)], false);
return [celda(8, 2), celda(8, 4), celda(8, 7)];
```
> ["#16171d", "#ffffff", "#ffffff"]
? Salirse no pinta en otra fila
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(10, 3), en(15, 3)]);
return [celda(11, 3), celda(0, 4), celda(3, 4)];
```
> ["#16171d", "#ffffff", "#ffffff"]
```js solución
const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

const LADO = 12;   // cuadros por fila
const TAMANO = 20; // píxeles de cada cuadro
const BLANCO = "#ffffff";

// Un color por cuadro, fila por fila
let dibujo = Array(LADO * LADO).fill(BLANCO);
let color = "#16171d";
let anterior = null; // último cuadro del trazo, si hay uno
dibujo[0] = "#e4572e";
dibujo[14] = "#2e6fdb";

function dibujar() {
  dibujo.forEach((tono, i) => {
    const x = (i % LADO) * TAMANO;
    const y = Math.floor(i / LADO) * TAMANO;
    pincel.fillStyle = tono;
    pincel.fillRect(x, y, TAMANO - 1, TAMANO - 1);
  });
}

// Qué cuadro hay debajo del dedo
function cuadroEn(e) {
  const caja = lienzo.getBoundingClientRect();
  return {
    x: Math.floor((e.clientX - caja.left) / caja.width * LADO),
    y: Math.floor((e.clientY - caja.top) / caja.height * LADO)
  };
}

// Todos los cuadros entre dos, con los dos incluidos
function linea(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const pasos = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
  return Array.from({ length: pasos + 1 }, (_, n) => ({
    x: Math.round(a.x + dx * n / pasos),
    y: Math.round(a.y + dy * n / pasos)
  }));
}

const dentro = ({ x, y }) =>
  x >= 0 && y >= 0 && x < LADO && y < LADO;

function pintar(cuadros) {
  for (const { x, y } of cuadros.filter(dentro)) {
    dibujo[y * LADO + x] = color;
  }
  dibujar();
}

lienzo.addEventListener("pointerdown", e => {
  lienzo.setPointerCapture(e.pointerId);
  anterior = cuadroEn(e);
  pintar([anterior]);
});
lienzo.addEventListener("pointermove", e => {
  if (!anterior) return;
  const actual = cuadroEn(e);
  pintar(linea(anterior, actual));
  anterior = actual;
});
function soltar() {
  anterior = null;
}
lienzo.addEventListener("pointerup", soltar);
lienzo.addEventListener("pointercancel", soltar);

const paleta = document.querySelector("#paleta");
paleta.addEventListener("click", e => {
  const boton = e.target.closest("[data-color]");
  if (!boton) return;
  color = boton.dataset.color;
  for (const b of paleta.children) b.ariaPressed = b === boton;
});

dibujar();
```
= El navegador manda muestras del movimiento, no el movimiento. Unir las muestras con una línea es lo que hacen todas las apps de dibujo.

## Borrador y relleno
Dos herramientas más. El relleno es la búsqueda en un grafo: cada cuadro está conectado con los cuatro que lo tocan.

- Tocar una herramienta la elige, con `aria-pressed`, igual que en la paleta.
- El borrador traza como el lápiz, pero en blanco.
- El relleno cambia el cuadro tocado y todos los del mismo color unidos a él por un lado, no en diagonal.
- Rellenar un cuadro que ya tiene ese color no hace nada, y tampoco se cuelga.
* Elegir herramienta y elegir color son lo mismo: una función `elegir(grupo, boton)` sirve para marcar en los dos.
* Para el relleno: una lista de pendientes que empieza con el cuadro tocado. Saca uno; si tiene el color de origen, píntalo y agrega sus cuatro vecinos.
* El color de origen se lee antes de empezar. Si es igual al nuevo, termina ahí: si no, cada cuadro pintado volvería a contar y no acabaría nunca.
? El borrador deja blanco
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(0, 5), en(5, 5)]);
await click("Borrador");
await drag("#lienzo", [en(2, 5), en(3, 5)]);
return [1, 2, 3, 4].map(x => celda(x, 5));
```
> ["#16171d", "#ffffff", "#ffffff", "#16171d"]
? El relleno se detiene en los bordes
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(0, 6), en(11, 6)]);
await click("Relleno");
await click("Verde");
await drag("#lienzo", [en(5, 9)]);
return [celda(0, 7), celda(11, 11), celda(5, 6), celda(5, 5)];
```
> ["#2f9e63", "#2f9e63", "#16171d", "#ffffff"]
? No pasa en diagonal
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(0, 9), en(2, 11)]);
await click("Relleno");
await click("Rojo");
await drag("#lienzo", [en(0, 11)]);
return [celda(0, 10), celda(1, 11), celda(1, 9), celda(1, 10)];
```
> ["#e4572e", "#e4572e", "#ffffff", "#16171d"]
? Rellenar con el mismo color no cambia nada
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await click("Relleno");
await click("Rojo");
await drag("#lienzo", [en(0, 0)]);
return [celda(0, 0), celda(1, 0)];
```
> ["#e4572e", "#ffffff"]
? Marca la herramienta elegida
```js
await click("Relleno");
return texts("#herramientas [aria-pressed=true]");
```
> ["Relleno"]
? Arrastrar con el relleno no traza
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(4, 4)]);
await click("Relleno");
await click("Azul");
await drag("#lienzo", [en(4, 4), en(8, 4)]);
return [celda(4, 4), celda(6, 4)];
```
> ["#2e6fdb", "#ffffff"]
```js solución
const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

const LADO = 12;   // cuadros por fila
const TAMANO = 20; // píxeles de cada cuadro
const BLANCO = "#ffffff";

// Un color por cuadro, fila por fila
let dibujo = Array(LADO * LADO).fill(BLANCO);
let color = "#16171d";
let herramienta = "lapiz";
let anterior = null; // último cuadro del trazo, si hay uno
dibujo[0] = "#e4572e";
dibujo[14] = "#2e6fdb";

function dibujar() {
  dibujo.forEach((tono, i) => {
    const x = (i % LADO) * TAMANO;
    const y = Math.floor(i / LADO) * TAMANO;
    pincel.fillStyle = tono;
    pincel.fillRect(x, y, TAMANO - 1, TAMANO - 1);
  });
}

// Qué cuadro hay debajo del dedo
function cuadroEn(e) {
  const caja = lienzo.getBoundingClientRect();
  return {
    x: Math.floor((e.clientX - caja.left) / caja.width * LADO),
    y: Math.floor((e.clientY - caja.top) / caja.height * LADO)
  };
}

// Todos los cuadros entre dos, con los dos incluidos
function linea(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const pasos = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
  return Array.from({ length: pasos + 1 }, (_, n) => ({
    x: Math.round(a.x + dx * n / pasos),
    y: Math.round(a.y + dy * n / pasos)
  }));
}

const dentro = ({ x, y }) =>
  x >= 0 && y >= 0 && x < LADO && y < LADO;

function pintar(cuadros) {
  const tono = herramienta === "borrador" ? BLANCO : color;
  for (const { x, y } of cuadros.filter(dentro)) {
    dibujo[y * LADO + x] = tono;
  }
  dibujar();
}

function rellenar(inicio) {
  const origen = dibujo[inicio.y * LADO + inicio.x];
  if (origen === color) return;
  const pendientes = [inicio];
  while (pendientes.length) {
    const { x, y } = pendientes.pop();
    const i = y * LADO + x;
    if (!dentro({ x, y }) || dibujo[i] !== origen) continue;
    dibujo[i] = color;
    pendientes.push(
      { x: x + 1, y }, { x: x - 1, y },
      { x, y: y + 1 }, { x, y: y - 1 }
    );
  }
  dibujar();
}

lienzo.addEventListener("pointerdown", e => {
  const cuadro = cuadroEn(e);
  if (herramienta === "relleno") {
    rellenar(cuadro);
    return;
  }
  lienzo.setPointerCapture(e.pointerId);
  anterior = cuadro;
  pintar([cuadro]);
});
lienzo.addEventListener("pointermove", e => {
  if (!anterior) return;
  const actual = cuadroEn(e);
  pintar(linea(anterior, actual));
  anterior = actual;
});
function soltar() {
  anterior = null;
}
lienzo.addEventListener("pointerup", soltar);
lienzo.addEventListener("pointercancel", soltar);

// Marca un botón de un grupo y avisa cuál es
function alElegir(selector, usar) {
  const grupo = document.querySelector(selector);
  grupo.addEventListener("click", e => {
    const boton = e.target.closest("button");
    if (!boton) return;
    for (const b of grupo.children) b.ariaPressed = b === boton;
    usar(boton.dataset);
  });
}
alElegir("#paleta", datos => { color = datos.color; });
alElegir("#herramientas", datos => { herramienta = datos.herramienta; });

dibujar();
```
= El relleno usa una pila de pendientes, y pintar un cuadro es lo que lo marca como visto. Es la misma búsqueda del tema «Pilas, colas y grafos».

## Deshacer
Equivocarse tiene que ser gratis. Un toque en `Deshacer` quita el último trazo entero, no el último cuadro.

- `Deshacer` vuelve al dibujo de antes del último trazo o relleno. Se puede repetir hasta el principio.
- El botón está desactivado cuando no hay nada que deshacer.
- Un trazo que no cambió ningún cuadro no cuenta.
* Guarda los dibujos anteriores en una pila, `historial`. Si guardas el mismo array que después cambias, todos los guardados serán iguales: hace falta una copia.
* Copia el dibujo al empezar el trazo y decide al soltar: si algún cuadro cambió, la copia entra en el historial.
* `antes.some((tono, i) => tono !== dibujo[i])` dice si algo cambió. Al deshacer: `dibujo = historial.pop()`.
? Quita el trazo entero
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(0, 5), en(5, 5), en(5, 9)]);
await click("Deshacer");
return [celda(0, 5), celda(3, 5), celda(5, 8), celda(0, 0)];
```
> ["#ffffff", "#ffffff", "#ffffff", "#e4572e"]
? Se puede repetir, en orden
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(4, 4)]);
await click("Rojo");
await drag("#lienzo", [en(4, 4)]);
await click("Deshacer");
const uno = celda(4, 4);
await click("Deshacer");
return [uno, celda(4, 4)];
```
> ["#16171d", "#ffffff"]
? Deshace un relleno
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await click("Relleno");
await drag("#lienzo", [en(6, 6)]);
await click("Deshacer");
return [celda(6, 6), celda(2, 1)];
```
> ["#ffffff", "#2e6fdb"]
? El botón se activa y se desactiva
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const estados = [has("#deshacer:disabled")];
await drag("#lienzo", [en(4, 4)]);
estados.push(has("#deshacer:disabled"));
await click("Deshacer");
estados.push(has("#deshacer:disabled"));
return estados;
```
> [true, false, true]
? Un trazo que no cambia nada no cuenta
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
await click("Rojo");
await drag("#lienzo", [en(0, 0)]);
await click("Borrador");
await drag("#lienzo", [en(5, 5), en(8, 5)]);
return has("#deshacer:disabled");
```
> true
```js solución
const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");
const deshacer = document.querySelector("#deshacer");

const LADO = 12;   // cuadros por fila
const TAMANO = 20; // píxeles de cada cuadro
const BLANCO = "#ffffff";

// Un color por cuadro, fila por fila
let dibujo = Array(LADO * LADO).fill(BLANCO);
let color = "#16171d";
let herramienta = "lapiz";
let anterior = null; // último cuadro del trazo, si hay uno
let antes = null;    // copia del dibujo al empezar el trazo
const historial = [];
dibujo[0] = "#e4572e";
dibujo[14] = "#2e6fdb";

function dibujar() {
  dibujo.forEach((tono, i) => {
    const x = (i % LADO) * TAMANO;
    const y = Math.floor(i / LADO) * TAMANO;
    pincel.fillStyle = tono;
    pincel.fillRect(x, y, TAMANO - 1, TAMANO - 1);
  });
  deshacer.disabled = historial.length === 0;
}

// Qué cuadro hay debajo del dedo
function cuadroEn(e) {
  const caja = lienzo.getBoundingClientRect();
  return {
    x: Math.floor((e.clientX - caja.left) / caja.width * LADO),
    y: Math.floor((e.clientY - caja.top) / caja.height * LADO)
  };
}

// Todos los cuadros entre dos, con los dos incluidos
function linea(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const pasos = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
  return Array.from({ length: pasos + 1 }, (_, n) => ({
    x: Math.round(a.x + dx * n / pasos),
    y: Math.round(a.y + dy * n / pasos)
  }));
}

const dentro = ({ x, y }) =>
  x >= 0 && y >= 0 && x < LADO && y < LADO;

function pintar(cuadros) {
  const tono = herramienta === "borrador" ? BLANCO : color;
  for (const { x, y } of cuadros.filter(dentro)) {
    dibujo[y * LADO + x] = tono;
  }
  dibujar();
}

function rellenar(inicio) {
  const origen = dibujo[inicio.y * LADO + inicio.x];
  if (origen === color) return;
  const pendientes = [inicio];
  while (pendientes.length) {
    const { x, y } = pendientes.pop();
    const i = y * LADO + x;
    if (!dentro({ x, y }) || dibujo[i] !== origen) continue;
    dibujo[i] = color;
    pendientes.push(
      { x: x + 1, y }, { x: x - 1, y },
      { x, y: y + 1 }, { x, y: y - 1 }
    );
  }
  dibujar();
}

lienzo.addEventListener("pointerdown", e => {
  const cuadro = cuadroEn(e);
  antes = [...dibujo];
  if (herramienta === "relleno") {
    rellenar(cuadro);
    registrar();
    return;
  }
  lienzo.setPointerCapture(e.pointerId);
  anterior = cuadro;
  pintar([cuadro]);
});
lienzo.addEventListener("pointermove", e => {
  if (!anterior) return;
  const actual = cuadroEn(e);
  pintar(linea(anterior, actual));
  anterior = actual;
});
function soltar() {
  if (!anterior) return;
  anterior = null;
  registrar();
}
lienzo.addEventListener("pointerup", soltar);
lienzo.addEventListener("pointercancel", soltar);

// Si algo cambió, lo de antes pasa al historial
function registrar() {
  if (antes.some((tono, i) => tono !== dibujo[i])) {
    historial.push(antes);
  }
  dibujar();
}
deshacer.addEventListener("click", () => {
  dibujo = historial.pop();
  dibujar();
});

// Marca un botón de un grupo y avisa cuál es
function alElegir(selector, usar) {
  const grupo = document.querySelector(selector);
  grupo.addEventListener("click", e => {
    const boton = e.target.closest("button");
    if (!boton) return;
    for (const b of grupo.children) b.ariaPressed = b === boton;
    usar(boton.dataset);
  });
}
alElegir("#paleta", datos => { color = datos.color; });
alElegir("#herramientas", datos => { herramienta = datos.herramienta; });

dibujar();
```
= La unidad de deshacer es lo que la persona siente como una acción: el trazo. Por eso la copia se hace al apoyar el dedo y no en cada cuadro.

## Guardar y limpiar
Última etapa: el dibujo sigue ahí mañana.

- El dibujo se guarda en `localStorage`, con la clave `pixel`, después de cada cambio: trazo, relleno, deshacer o limpiar.
- Al cargar, aparece el guardado. Si no hay, o está dañado, se ve el de siempre.
- `Limpiar` deja todo en blanco, y se puede deshacer.
* Si todo cambio termina en el mismo lugar, guardas en una sola línea. ¿Qué función se llama siempre después de cambiar algo?
* `leer()` con `try` y `catch`: `JSON.parse(localStorage.getItem("pixel"))`. Comprueba que sea un array con los 144 cuadros antes de usarlo.
* Limpiar es una acción más: copia en `antes`, cambia `dibujo` por uno en blanco y llama a `registrar()`.
? Sigue ahí al recargar
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await click("Verde");
await drag("#lienzo", [en(3, 3), en(6, 3)]);
await reload();
return [celda(3, 3), celda(5, 3), celda(0, 0)];
```
> ["#2f9e63", "#2f9e63", "#e4572e"]
? Lo deshecho no vuelve
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(3, 3)]);
await drag("#lienzo", [en(7, 7)]);
await click("Deshacer");
await reload();
return [celda(3, 3), celda(7, 7)];
```
> ["#16171d", "#ffffff"]
? Limpiar deja todo en blanco
```js
const en = (x, y) => [x * 20 + 10, y * 20 + 10];
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await drag("#lienzo", [en(3, 3)]);
await click("Limpiar");
await reload();
return [celda(3, 3), celda(0, 0), celda(2, 1)];
```
> ["#ffffff", "#ffffff", "#ffffff"]
? Limpiar se puede deshacer
```js
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
await click("Limpiar");
await click("Deshacer");
return [celda(0, 0), celda(2, 1)];
```
> ["#e4572e", "#2e6fdb"]
? Con un dato dañado, usa el de siempre
```js
const celda = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
const vistos = [];
for (const malo of ["[roto", "null", "[1,2]"]) {
  localStorage.setItem("pixel", malo);
  await reload();
  vistos.push(celda(0, 0) + celda(11, 11));
}
return vistos;
```
> ["#e4572e#ffffff", "#e4572e#ffffff", "#e4572e#ffffff"]
```js solución
const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");
const deshacer = document.querySelector("#deshacer");

const LADO = 12;   // cuadros por fila
const TAMANO = 20; // píxeles de cada cuadro
const BLANCO = "#ffffff";

// Un color por cuadro, fila por fila
const vacio = () => Array(LADO * LADO).fill(BLANCO);
let dibujo = leer();
let color = "#16171d";
let herramienta = "lapiz";
let anterior = null; // último cuadro del trazo, si hay uno
let antes = null;    // copia del dibujo al empezar el trazo
const historial = [];

function leer() {
  try {
    const texto = localStorage.getItem("pixel");
    const guardado = JSON.parse(texto);
    if (guardado.length === LADO * LADO) return guardado;
  } catch {
    // no hay nada guardado, o está dañado
  }
  const ejemplo = vacio();
  ejemplo[0] = "#e4572e";
  ejemplo[14] = "#2e6fdb";
  return ejemplo;
}
const guardar = () =>
  localStorage.setItem("pixel", JSON.stringify(dibujo));

function dibujar() {
  dibujo.forEach((tono, i) => {
    const x = (i % LADO) * TAMANO;
    const y = Math.floor(i / LADO) * TAMANO;
    pincel.fillStyle = tono;
    pincel.fillRect(x, y, TAMANO - 1, TAMANO - 1);
  });
  deshacer.disabled = historial.length === 0;
}

// Qué cuadro hay debajo del dedo
function cuadroEn(e) {
  const caja = lienzo.getBoundingClientRect();
  return {
    x: Math.floor((e.clientX - caja.left) / caja.width * LADO),
    y: Math.floor((e.clientY - caja.top) / caja.height * LADO)
  };
}

// Todos los cuadros entre dos, con los dos incluidos
function linea(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const pasos = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
  return Array.from({ length: pasos + 1 }, (_, n) => ({
    x: Math.round(a.x + dx * n / pasos),
    y: Math.round(a.y + dy * n / pasos)
  }));
}

const dentro = ({ x, y }) =>
  x >= 0 && y >= 0 && x < LADO && y < LADO;

function pintar(cuadros) {
  const tono = herramienta === "borrador" ? BLANCO : color;
  for (const { x, y } of cuadros.filter(dentro)) {
    dibujo[y * LADO + x] = tono;
  }
  dibujar();
}

function rellenar(inicio) {
  const origen = dibujo[inicio.y * LADO + inicio.x];
  if (origen === color) return;
  const pendientes = [inicio];
  while (pendientes.length) {
    const { x, y } = pendientes.pop();
    const i = y * LADO + x;
    if (!dentro({ x, y }) || dibujo[i] !== origen) continue;
    dibujo[i] = color;
    pendientes.push(
      { x: x + 1, y }, { x: x - 1, y },
      { x, y: y + 1 }, { x, y: y - 1 }
    );
  }
  dibujar();
}

lienzo.addEventListener("pointerdown", e => {
  const cuadro = cuadroEn(e);
  antes = [...dibujo];
  if (herramienta === "relleno") {
    rellenar(cuadro);
    registrar();
    return;
  }
  lienzo.setPointerCapture(e.pointerId);
  anterior = cuadro;
  pintar([cuadro]);
});
lienzo.addEventListener("pointermove", e => {
  if (!anterior) return;
  const actual = cuadroEn(e);
  pintar(linea(anterior, actual));
  anterior = actual;
});
function soltar() {
  if (!anterior) return;
  anterior = null;
  registrar();
}
lienzo.addEventListener("pointerup", soltar);
lienzo.addEventListener("pointercancel", soltar);

// Si algo cambió, lo de antes pasa al historial
function registrar() {
  if (antes.some((tono, i) => tono !== dibujo[i])) {
    historial.push(antes);
    guardar();
  }
  dibujar();
}
deshacer.addEventListener("click", () => {
  dibujo = historial.pop();
  guardar();
  dibujar();
});
document.querySelector("#limpiar").addEventListener("click", () => {
  antes = dibujo;
  dibujo = vacio();
  registrar();
});

// Marca un botón de un grupo y avisa cuál es
function alElegir(selector, usar) {
  const grupo = document.querySelector(selector);
  grupo.addEventListener("click", e => {
    const boton = e.target.closest("button");
    if (!boton) return;
    for (const b of grupo.children) b.ariaPressed = b === boton;
    usar(boton.dataset);
  });
}
alElegir("#paleta", datos => { color = datos.color; });
alElegir("#herramientas", datos => { herramienta = datos.herramienta; });

dibujar();
```
= Guardar cuando algo cambió, y no en cada movimiento del dedo, evita escribir cien veces por trazo. Cuando te lo lleves, prueba a cambiar `LADO` por 16 y `TAMANO` por 15.
