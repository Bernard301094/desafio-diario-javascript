# Juego de plataformas
dom | Difícil | Canvas, animación, choques y estado

Correr, saltar, juntar monedas y no caer en la lava. Lo juegas con el dedo, y cada nivel es un dibujo hecho con letras: al final puedes inventar los tuyos.

```html
<h1>Plataformas</h1>
<p id="datos">Nivel <b id="nivel">1</b> · Monedas <b id="monedas"></b> · Vidas <b id="vidas"></b></p>
<canvas id="lienzo" width="320" height="200"></canvas>
<p id="mensaje" role="status"></p>
<button id="otra" hidden>Jugar otra vez</button>
<div id="controles">
  <button data-tecla="izquierda" aria-label="Izquierda">◀</button>
  <button data-tecla="derecha" aria-label="Derecha">▶</button>
  <button data-tecla="saltar" aria-label="Saltar">▲</button>
</div>
```
```css
#lienzo{display:block;width:100%;max-width:480px;border-radius:10px;image-rendering:pixelated}
#mensaje{font-weight:700;margin:10px 0}
#controles{display:flex;gap:10px;margin-top:12px;max-width:480px}
#controles button{flex:1;min-height:56px;margin:0;font-size:20px;touch-action:none;user-select:none;-webkit-user-select:none}
#controles button:active{background:#1b2340;color:#fff}
#controles [data-tecla=saltar]{margin-left:auto;background:#f7df1e}
```
```js inicio
const TAMANO = 20; // píxeles de cada casilla
const NIVELES = [[
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#.##.....o.....#",
  "#.......###....#",
  "#@..o......m..o#",
  "#####xx#########"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..m...........#",
  "#.#####........#",
  "#..o..@...o..o.#",
  "################"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#.............o#",
  "#...........####",
  "#.........##...#",
  "#.......##.....#",
  "#.....##.......#",
  "#x.@##.........#",
  "#x##############"
]];
const COLORES = {
  cielo: "#bfe3f5", muro: "#5b4636", jugador: "#e4572e",
  moneda: "#f7c948", lava: "#b3261e", enemigo: "#6b3fa0"
};

const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

// Un nivel, listo para jugar
function leerNivel(plano) {
  // ¿Qué casillas son muro? ¿Dónde empieza el jugador?
}

const nivel = leerNivel(NIVELES[0]);

function dibujar() {
  // Cielo, muros y jugador
}

dibujar();
```

## Leer el nivel
Un nivel es un dibujo hecho con letras: cada una es una casilla de 20 por 20. Así puedes inventar niveles sin tocar el código.

- `leerNivel(plano)` recorre las filas y las letras y devuelve los datos del nivel. `#` es un muro y `@`, el lugar donde empieza el jugador. Las demás letras, por ahora, son cielo.
- `dibujar()` pinta todo el lienzo del color del cielo y encima los muros y el jugador, con los colores de `COLORES`.
- El jugador mide 14 de ancho y 18 de alto. Va 3 píxeles más a la derecha y 2 más abajo que la esquina de su casilla: queda centrado y apoyado en el piso.
* La casilla de la fila `y` y la columna `x` empieza en el píxel `x * TAMANO`, `y * TAMANO`. `[...fila]` separa una fila en letras.
* Devuelve un objeto con un array `muros` y un `jugador` con `x`, `y`, `ancho` y `alto`.
* Lo que se dibuja después tapa lo anterior: primero el cielo, después los muros y al final el jugador.
? Los muros, en su lugar
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const c = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
return [c(0, 9), c(15, 8), c(2, 6), c(10, 7)];
```
> ["#5b4636", "#5b4636", "#5b4636", "#5b4636"]
? El resto es cielo
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const c = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
return [c(1, 0), c(4, 6), c(14, 7), c(2, 8)];
```
> ["#bfe3f5", "#bfe3f5", "#bfe3f5", "#bfe3f5"]
? El jugador empieza donde está la @
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const p = donde(YO);
return Math.abs(p.x - 30) <= 1 && Math.abs(p.y - 171) <= 1;
```
> true
```js solución
const TAMANO = 20; // píxeles de cada casilla
const NIVELES = [[
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#.##.....o.....#",
  "#.......###....#",
  "#@..o......m..o#",
  "#####xx#########"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..m...........#",
  "#.#####........#",
  "#..o..@...o..o.#",
  "################"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#.............o#",
  "#...........####",
  "#.........##...#",
  "#.......##.....#",
  "#.....##.......#",
  "#x.@##.........#",
  "#x##############"
]];
const COLORES = {
  cielo: "#bfe3f5", muro: "#5b4636", jugador: "#e4572e",
  moneda: "#f7c948", lava: "#b3261e", enemigo: "#6b3fa0"
};

const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

// Un nivel, listo para jugar
function leerNivel(plano) {
  const nivel = { muros: [], jugador: null };
  plano.forEach((fila, y) => {
    [...fila].forEach((signo, x) => {
      const lugar = { x: x * TAMANO, y: y * TAMANO };
      if (signo === "#") nivel.muros.push(lugar);
      if (signo === "@") nivel.jugador = { x: lugar.x + 3, y: lugar.y + 2, ancho: 14, alto: 18 };
    });
  });
  return nivel;
}

const nivel = leerNivel(NIVELES[0]);

function rectangulo(color, x, y, ancho, alto) {
  pincel.fillStyle = color;
  pincel.fillRect(x, y, ancho, alto);
}

function dibujar() {
  rectangulo(COLORES.cielo, 0, 0, lienzo.width, lienzo.height);
  for (const { x, y } of nivel.muros) rectangulo(COLORES.muro, x, y, TAMANO, TAMANO);
  const { x, y, ancho, alto } = nivel.jugador;
  rectangulo(COLORES.jugador, x, y, ancho, alto);
}

dibujar();
```
= Separar el plano, los datos y el dibujo es la decisión que sostiene todo el juego: lo que viene cambia los datos, y `dibujar` siempre los muestra igual.

## Moverse hacia los lados
El juego pasa a ser un bucle: en cada cuadro se mueve un poco y se dibuja otra vez.

- Con las flechas del teclado, o con los botones ◀ y ▶, el jugador va a 100 píxeles por segundo mientras se mantengan apretados. Al soltar, se detiene.
- No atraviesa los muros.
- La velocidad depende del tiempo que pasó, no de cuántos cuadros se dibujaron. Si pasó más de 50 milisegundos, cuenta 50.
* Guarda en un objeto qué está apretado. `keydown` y `pointerdown` lo ponen en `true`; `keyup`, `pointerup` y `pointerleave`, en `false`. El evento solo anota: mover es trabajo del bucle.
* Dos rectángulos se tocan si cada uno empieza antes de que termine el otro, a lo ancho y a lo alto.
* Calcula la `x` nueva y prueba si ahí hay un muro. Si lo hay, el jugador se queda donde estaba. Con `requestAnimationFrame`, resta el momento anterior al actual.
? La flecha derecha lo mueve
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
tecla("keydown", "ArrowRight");
await frames(26);
tecla("keyup", "ArrowRight");
return Math.abs(donde(YO).x - 70) <= 3;
```
> true
? Al soltar, se detiene
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
tecla("keydown", "ArrowRight");
await frames(20);
tecla("keyup", "ArrowRight");
await frames(1);
const x = donde(YO).x;
await frames(20);
return [x > 45, donde(YO).x - x];
```
> [true, 0]
? No atraviesa el muro
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
tecla("keydown", "ArrowLeft");
await frames(60);
tecla("keyup", "ArrowLeft");
const { x } = donde(YO);
return x >= 26 && x <= 30;
```
> true
? En una pantalla más rápida va igual
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
tecla("keydown", "ArrowRight");
await frames(1, 8);
const antes = donde(YO).x;
await frames(50, 8);
tecla("keyup", "ArrowRight");
return Math.abs(donde(YO).x - antes - 40) <= 2;
```
> true
? Los botones también sirven
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const boton = document.querySelector("[data-tecla=derecha]");
boton.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
await frames(20);
boton.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
await frames(1);
const { x } = donde(YO);
await frames(10);
return [x > 50, donde(YO).x === x];
```
> [true, true]
```js solución
const TAMANO = 20; // píxeles de cada casilla
const NIVELES = [[
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#.##.....o.....#",
  "#.......###....#",
  "#@..o......m..o#",
  "#####xx#########"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..m...........#",
  "#.#####........#",
  "#..o..@...o..o.#",
  "################"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#.............o#",
  "#...........####",
  "#.........##...#",
  "#.......##.....#",
  "#.....##.......#",
  "#x.@##.........#",
  "#x##############"
]];
const COLORES = {
  cielo: "#bfe3f5", muro: "#5b4636", jugador: "#e4572e",
  moneda: "#f7c948", lava: "#b3261e", enemigo: "#6b3fa0"
};

const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

// Un nivel, listo para jugar
function leerNivel(plano) {
  const nivel = { muros: [], jugador: null };
  plano.forEach((fila, y) => {
    [...fila].forEach((signo, x) => {
      const lugar = { x: x * TAMANO, y: y * TAMANO };
      if (signo === "#") nivel.muros.push(lugar);
      if (signo === "@") nivel.jugador = { x: lugar.x + 3, y: lugar.y + 2, ancho: 14, alto: 18 };
    });
  });
  return nivel;
}

const nivel = leerNivel(NIVELES[0]);

// ===== Controles =====
const apretadas = { izquierda: false, derecha: false, saltar: false };
const TECLAS = { ArrowLeft: "izquierda", ArrowRight: "derecha", ArrowUp: "saltar" };

for (const [evento, valor] of [["keydown", true], ["keyup", false]]) {
  document.addEventListener(evento, e => {
    if (!TECLAS[e.key]) return;
    e.preventDefault();
    apretadas[TECLAS[e.key]] = valor;
  });
}
for (const boton of document.querySelectorAll("[data-tecla]")) {
  for (const [evento, valor] of [["pointerdown", true], ["pointerup", false], ["pointercancel", false], ["pointerleave", false]]) {
    boton.addEventListener(evento, () => { apretadas[boton.dataset.tecla] = valor; });
  }
}

// ===== Movimiento =====
const VELOCIDAD = 100; // píxeles por segundo

const seTocan = (a, b) =>
  a.x < b.x + b.ancho && a.x + a.ancho > b.x &&
  a.y < b.y + b.alto && a.y + a.alto > b.y;

const hayMuro = cosa => nivel.muros.some(m => seTocan(cosa, { ...m, ancho: TAMANO, alto: TAMANO }));

function mover(segundos) {
  const { jugador } = nivel;
  const lado = apretadas.derecha - apretadas.izquierda;
  const x = jugador.x + lado * VELOCIDAD * segundos;
  if (!hayMuro({ ...jugador, x })) jugador.x = x;
}

// ===== Dibujo =====
function rectangulo(color, x, y, ancho, alto) {
  pincel.fillStyle = color;
  pincel.fillRect(x, y, ancho, alto);
}

function dibujar() {
  rectangulo(COLORES.cielo, 0, 0, lienzo.width, lienzo.height);
  for (const { x, y } of nivel.muros) rectangulo(COLORES.muro, x, y, TAMANO, TAMANO);
  const { x, y, ancho, alto } = nivel.jugador;
  rectangulo(COLORES.jugador, x, y, ancho, alto);
}

let antes = null;
function cuadro(ahora) {
  if (antes !== null) mover(Math.min(ahora - antes, 50) / 1000);
  antes = ahora;
  dibujar();
  requestAnimationFrame(cuadro);
}

dibujar();
requestAnimationFrame(cuadro);
```
= El teclado no mueve al jugador: solo dice qué está apretado. Si se moviera en `keydown`, avanzaría a los tirones, al ritmo con que el sistema repite la tecla.

## Saltar y caer
La gravedad tira siempre hacia abajo. Un salto es un empujón hacia arriba.

- La gravedad suma 900 a la velocidad vertical cada segundo. Un salto la deja en 330 hacia arriba.
- Solo se puede saltar desde el piso: con la flecha arriba o el botón ▲.
- Al chocar con algo, arriba o abajo, la velocidad vertical vuelve a 0.
- Los movimientos a lo ancho y a lo alto se prueban por separado: así se puede caer rozando una pared.
* Agrega al jugador `vy` y `enPiso`. En la pantalla, hacia arriba es negativo: saltar es `vy = -330`.
* En cada cuadro: primero `vy += GRAVEDAD * segundos`, después la `y` nueva, `y + vy * segundos`, y se prueba si hay un muro, igual que con la `x`.
* Si choca con `vy` positiva, está en el piso. Si choca con `vy` negativa, se golpeó la cabeza: no está en el piso.
? Salta y vuelve a caer
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const piso = donde(YO).y;
await frames(3);
tecla("keydown", "ArrowUp");
await frames(5);
tecla("keyup", "ArrowUp");
let alto = 0;
for (let i = 0; i < 60; i++) { await frames(1); alto = Math.max(alto, piso - donde(YO).y); }
return [alto >= 54 && alto <= 63, Math.abs(donde(YO).y - piso) <= 2];
```
> [true, true]
? En el aire no se puede saltar otra vez
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const piso = donde(YO).y;
await frames(3);
let alto = 0;
for (let i = 0; i < 40; i++) {
  tecla(i % 2 ? "keyup" : "keydown", "ArrowUp");
  await frames(1);
  alto = Math.max(alto, piso - donde(YO).y);
}
tecla("keyup", "ArrowUp");
return alto <= 63;
```
> true
? Se golpea la cabeza y cae
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const piso = donde(YO).y;
tecla("keydown", "ArrowRight");
await frames(20);
tecla("keyup", "ArrowRight");
tecla("keydown", "ArrowUp");
await frames(3);
tecla("keyup", "ArrowUp");
let alto = 0;
for (let i = 0; i < 30; i++) { await frames(1); alto = Math.max(alto, piso - donde(YO).y); }
return [alto > 5 && alto <= 24, Math.abs(donde(YO).y - piso) <= 2];
```
> [true, true]
? Quieto en el piso, no se hunde
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const piso = donde(YO).y;
await frames(120);
return Math.abs(donde(YO).y - piso) <= 2;
```
> true
```js solución
const TAMANO = 20; // píxeles de cada casilla
const NIVELES = [[
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#.##.....o.....#",
  "#.......###....#",
  "#@..o......m..o#",
  "#####xx#########"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..m...........#",
  "#.#####........#",
  "#..o..@...o..o.#",
  "################"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#.............o#",
  "#...........####",
  "#.........##...#",
  "#.......##.....#",
  "#.....##.......#",
  "#x.@##.........#",
  "#x##############"
]];
const COLORES = {
  cielo: "#bfe3f5", muro: "#5b4636", jugador: "#e4572e",
  moneda: "#f7c948", lava: "#b3261e", enemigo: "#6b3fa0"
};

const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

// Un nivel, listo para jugar
function leerNivel(plano) {
  const nivel = { muros: [], jugador: null };
  plano.forEach((fila, y) => {
    [...fila].forEach((signo, x) => {
      const lugar = { x: x * TAMANO, y: y * TAMANO };
      if (signo === "#") nivel.muros.push(lugar);
      if (signo === "@") nivel.jugador = { x: lugar.x + 3, y: lugar.y + 2, ancho: 14, alto: 18, vy: 0, enPiso: false };
    });
  });
  return nivel;
}

const nivel = leerNivel(NIVELES[0]);

// ===== Controles =====
const apretadas = { izquierda: false, derecha: false, saltar: false };
const TECLAS = { ArrowLeft: "izquierda", ArrowRight: "derecha", ArrowUp: "saltar" };

for (const [evento, valor] of [["keydown", true], ["keyup", false]]) {
  document.addEventListener(evento, e => {
    if (!TECLAS[e.key]) return;
    e.preventDefault();
    apretadas[TECLAS[e.key]] = valor;
  });
}
for (const boton of document.querySelectorAll("[data-tecla]")) {
  for (const [evento, valor] of [["pointerdown", true], ["pointerup", false], ["pointercancel", false], ["pointerleave", false]]) {
    boton.addEventListener(evento, () => { apretadas[boton.dataset.tecla] = valor; });
  }
}

// ===== Movimiento =====
const VELOCIDAD = 100; // píxeles por segundo
const GRAVEDAD = 900;
const SALTO = 330;

const seTocan = (a, b) =>
  a.x < b.x + b.ancho && a.x + a.ancho > b.x &&
  a.y < b.y + b.alto && a.y + a.alto > b.y;

const hayMuro = cosa => nivel.muros.some(m => seTocan(cosa, { ...m, ancho: TAMANO, alto: TAMANO }));

function mover(segundos) {
  const { jugador } = nivel;
  const lado = apretadas.derecha - apretadas.izquierda;
  const x = jugador.x + lado * VELOCIDAD * segundos;
  if (!hayMuro({ ...jugador, x })) jugador.x = x;

  if (apretadas.saltar && jugador.enPiso) jugador.vy = -SALTO;
  jugador.vy += GRAVEDAD * segundos;
  const y = jugador.y + jugador.vy * segundos;
  if (hayMuro({ ...jugador, y })) {
    jugador.enPiso = jugador.vy > 0;
    jugador.vy = 0;
  } else {
    jugador.enPiso = false;
    jugador.y = y;
  }
}

// ===== Dibujo =====
function rectangulo(color, x, y, ancho, alto) {
  pincel.fillStyle = color;
  pincel.fillRect(x, y, ancho, alto);
}

function dibujar() {
  rectangulo(COLORES.cielo, 0, 0, lienzo.width, lienzo.height);
  for (const { x, y } of nivel.muros) rectangulo(COLORES.muro, x, y, TAMANO, TAMANO);
  const { x, y, ancho, alto } = nivel.jugador;
  rectangulo(COLORES.jugador, x, y, ancho, alto);
}

let antes = null;
function cuadro(ahora) {
  if (antes !== null) mover(Math.min(ahora - antes, 50) / 1000);
  antes = ahora;
  dibujar();
  requestAnimationFrame(cuadro);
}

dibujar();
requestAnimationFrame(cuadro);
```
= Con dos números, una velocidad inicial y una gravedad, el salto sale solo: sube frenándose y cae acelerando. Probar cada eje por separado evita que el jugador se quede pegado a las paredes.

## Juntar monedas
Hace falta un motivo para saltar.

- Cada `o` es una moneda: un cuadrado de 10 por 10 en el centro de su casilla, con `COLORES.moneda`.
- Al tocarla, desaparece.
- `#monedas` dice cuántas llevas, como `1 de 3`. Al empezar, `0 de 3`.
* En `leerNivel`, un array más: `monedas`, con `x`, `y`, `ancho` y `alto`. El centro queda a 5 píxeles de la esquina de la casilla.
* Ya tienes una función que dice si dos rectángulos se tocan: `nivel.monedas.filter(m => !seTocan(jugador, m))`.
* El total se cuenta una vez, al empezar. Las que llevas son el total menos las que quedan.
? Se ven y se cuentan
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const c = (x, y) => pixel("#lienzo", x * 20 + 10, y * 20 + 10);
return [c(4, 8), c(9, 6), c(14, 8), text("#monedas")];
```
> ["#f7c948", "#f7c948", "#f7c948", "0 de 3"]
? Al tocar una, se junta
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
tecla("keydown", "ArrowRight");
await frames(34);
tecla("keyup", "ArrowRight");
await frames(2);
const d = donde("#f7c948");
return [text("#monedas"), d.x > 100];
```
> ["1 de 3", true]
? Sin tocarla, sigue ahí
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
tecla("keydown", "ArrowRight");
await frames(15);
tecla("keyup", "ArrowRight");
await frames(2);
return [text("#monedas"), pixel("#lienzo", 90, 170)];
```
> ["0 de 3", "#f7c948"]
```js solución
const TAMANO = 20; // píxeles de cada casilla
const NIVELES = [[
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#.##.....o.....#",
  "#.......###....#",
  "#@..o......m..o#",
  "#####xx#########"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..m...........#",
  "#.#####........#",
  "#..o..@...o..o.#",
  "################"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#.............o#",
  "#...........####",
  "#.........##...#",
  "#.......##.....#",
  "#.....##.......#",
  "#x.@##.........#",
  "#x##############"
]];
const COLORES = {
  cielo: "#bfe3f5", muro: "#5b4636", jugador: "#e4572e",
  moneda: "#f7c948", lava: "#b3261e", enemigo: "#6b3fa0"
};

const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

// Un nivel, listo para jugar
function leerNivel(plano) {
  const nivel = { muros: [], monedas: [], jugador: null };
  plano.forEach((fila, y) => {
    [...fila].forEach((signo, x) => {
      const lugar = { x: x * TAMANO, y: y * TAMANO };
      if (signo === "#") nivel.muros.push(lugar);
      if (signo === "o") nivel.monedas.push({ x: lugar.x + 5, y: lugar.y + 5, ancho: 10, alto: 10 });
      if (signo === "@") nivel.jugador = { x: lugar.x + 3, y: lugar.y + 2, ancho: 14, alto: 18, vy: 0, enPiso: false };
    });
  });
  return nivel;
}

const nivel = leerNivel(NIVELES[0]);
const total = nivel.monedas.length;
const contador = document.querySelector("#monedas");

function mostrarMonedas() {
  contador.textContent = total - nivel.monedas.length + " de " + total;
}

// ===== Controles =====
const apretadas = { izquierda: false, derecha: false, saltar: false };
const TECLAS = { ArrowLeft: "izquierda", ArrowRight: "derecha", ArrowUp: "saltar" };

for (const [evento, valor] of [["keydown", true], ["keyup", false]]) {
  document.addEventListener(evento, e => {
    if (!TECLAS[e.key]) return;
    e.preventDefault();
    apretadas[TECLAS[e.key]] = valor;
  });
}
for (const boton of document.querySelectorAll("[data-tecla]")) {
  for (const [evento, valor] of [["pointerdown", true], ["pointerup", false], ["pointercancel", false], ["pointerleave", false]]) {
    boton.addEventListener(evento, () => { apretadas[boton.dataset.tecla] = valor; });
  }
}

// ===== Movimiento =====
const VELOCIDAD = 100; // píxeles por segundo
const GRAVEDAD = 900;
const SALTO = 330;

const seTocan = (a, b) =>
  a.x < b.x + b.ancho && a.x + a.ancho > b.x &&
  a.y < b.y + b.alto && a.y + a.alto > b.y;

const hayMuro = cosa => nivel.muros.some(m => seTocan(cosa, { ...m, ancho: TAMANO, alto: TAMANO }));

function mover(segundos) {
  const { jugador } = nivel;
  const lado = apretadas.derecha - apretadas.izquierda;
  const x = jugador.x + lado * VELOCIDAD * segundos;
  if (!hayMuro({ ...jugador, x })) jugador.x = x;

  if (apretadas.saltar && jugador.enPiso) jugador.vy = -SALTO;
  jugador.vy += GRAVEDAD * segundos;
  const y = jugador.y + jugador.vy * segundos;
  if (hayMuro({ ...jugador, y })) {
    jugador.enPiso = jugador.vy > 0;
    jugador.vy = 0;
  } else {
    jugador.enPiso = false;
    jugador.y = y;
  }

  nivel.monedas = nivel.monedas.filter(m => !seTocan(jugador, m));
}

// ===== Dibujo =====
function rectangulo(color, x, y, ancho, alto) {
  pincel.fillStyle = color;
  pincel.fillRect(x, y, ancho, alto);
}

function dibujar() {
  rectangulo(COLORES.cielo, 0, 0, lienzo.width, lienzo.height);
  for (const { x, y } of nivel.muros) rectangulo(COLORES.muro, x, y, TAMANO, TAMANO);
  for (const m of nivel.monedas) rectangulo(COLORES.moneda, m.x, m.y, m.ancho, m.alto);
  const { x, y, ancho, alto } = nivel.jugador;
  rectangulo(COLORES.jugador, x, y, ancho, alto);
}

let antes = null;
function cuadro(ahora) {
  if (antes !== null) mover(Math.min(ahora - antes, 50) / 1000);
  antes = ahora;
  mostrarMonedas();
  dibujar();
  requestAnimationFrame(cuadro);
}

mostrarMonedas();
dibujar();
requestAnimationFrame(cuadro);
```
= La función de los choques, escrita para los muros, sirve sin cambios para las monedas. Cuando una pieza se reutiliza así, estaba bien cortada.

## Lava, enemigos y vidas
Ahora se puede perder.

- Cada `x` es lava: ocupa toda su casilla y no sostiene a nadie.
- Cada `m` es un enemigo de 16 por 16, apoyado en el piso y centrado en su casilla. Va a 40 píxeles por segundo, primero hacia la derecha, y da la vuelta al llegar a un muro o al borde del piso.
- Tocar la lava o un enemigo cuesta una vida y el nivel empieza de nuevo, con todas sus monedas. Se empieza con 3 vidas, y `#vidas` dice cuántas quedan.
- Sin vidas, `#mensaje` dice `Fin del juego`, nada se mueve y aparece el botón `Jugar otra vez`, que empieza todo de nuevo.
* El nivel ya no es fijo: pon en una función lo que se hace al empezarlo, y llámala también al perder una vida.
* El enemigo prueba dos cosas en su lugar nuevo: si choca con un muro y si hay un muro justo debajo de su punta. Si pasa lo primero o falta lo segundo, `vx *= -1`.
* Con el botón a la vista, el bucle sigue dibujando pero no mueve nada: `if (otraVez.hidden) mover(…)`.
? La lava y el enemigo se ven
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const p = donde("#6b3fa0");
return [pixel("#lienzo", 110, 190), pixel("#lienzo", 130, 190), Math.abs(p.y - 172) <= 2, text("#vidas")];
```
> ["#b3261e", "#b3261e", true, "3"]
? El enemigo va y vuelve sin caerse
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const xs = [], ys = new Set();
for (let i = 0; i < 90; i++) { await frames(5, 40); const p = donde("#6b3fa0"); xs.push(p.x); ys.add(p.y); }
return [Math.max(...xs) >= 285, Math.max(...xs) <= 294, Math.min(...xs) >= 145, Math.min(...xs) <= 156, ys.size];
```
> [true, true, true, true, 1]
? Caer en la lava quita una vida y reinicia
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
tecla("keydown", "ArrowRight");
for (let i = 0; i < 90 && text("#vidas") === "3"; i++) await frames(1);
tecla("keyup", "ArrowRight");
await frames(2);
return [text("#vidas"), text("#monedas"), Math.abs(donde(YO).x - 30) <= 4];
```
> ["2", "0 de 3", true]
? Sin vidas, termina y nada se mueve
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
tecla("keydown", "ArrowRight");
for (let i = 0; i < 300 && !text("#mensaje"); i++) await frames(1);
tecla("keyup", "ArrowRight");
await frames(1);
const x = donde("#6b3fa0").x;
await frames(30);
return [text("#mensaje"), text("#vidas"), has("#otra[hidden]"), donde("#6b3fa0").x === x];
```
> ["Fin del juego", "0", false, true]
? Jugar otra vez empieza de nuevo
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
tecla("keydown", "ArrowRight");
for (let i = 0; i < 300 && !text("#mensaje"); i++) await frames(1);
tecla("keyup", "ArrowRight");
await click("Jugar otra vez");
await frames(3);
return [text("#mensaje"), text("#vidas"), text("#monedas"), has("#otra[hidden]"), Math.abs(donde(YO).x - 30) <= 1];
```
> ["", "3", "0 de 3", true, true]
```js solución
const TAMANO = 20; // píxeles de cada casilla
const NIVELES = [[
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#.##.....o.....#",
  "#.......###....#",
  "#@..o......m..o#",
  "#####xx#########"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..m...........#",
  "#.#####........#",
  "#..o..@...o..o.#",
  "################"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#.............o#",
  "#...........####",
  "#.........##...#",
  "#.......##.....#",
  "#.....##.......#",
  "#x.@##.........#",
  "#x##############"
]];
const COLORES = {
  cielo: "#bfe3f5", muro: "#5b4636", jugador: "#e4572e",
  moneda: "#f7c948", lava: "#b3261e", enemigo: "#6b3fa0"
};

const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

// Un nivel, listo para jugar
function leerNivel(plano) {
  const nivel = { muros: [], monedas: [], lava: [], enemigos: [], jugador: null };
  plano.forEach((fila, y) => {
    [...fila].forEach((signo, x) => {
      const lugar = { x: x * TAMANO, y: y * TAMANO };
      if (signo === "#") nivel.muros.push(lugar);
      if (signo === "o") nivel.monedas.push({ x: lugar.x + 5, y: lugar.y + 5, ancho: 10, alto: 10 });
      if (signo === "x") nivel.lava.push({ ...lugar, ancho: TAMANO, alto: TAMANO });
      if (signo === "m") nivel.enemigos.push({ x: lugar.x + 2, y: lugar.y + 4, ancho: 16, alto: 16, vx: 40 });
      if (signo === "@") nivel.jugador = { x: lugar.x + 3, y: lugar.y + 2, ancho: 14, alto: 18, vy: 0, enPiso: false };
    });
  });
  return nivel;
}

let nivel, total, vidas;
const contador = document.querySelector("#monedas");
const mensaje = document.querySelector("#mensaje");
const otraVez = document.querySelector("#otra");

function empezarNivel() {
  nivel = leerNivel(NIVELES[0]);
  total = nivel.monedas.length;
}
function empezarJuego() {
  vidas = 3;
  mensaje.textContent = "";
  otraVez.hidden = true;
  empezarNivel();
}
function terminar(texto) {
  mensaje.textContent = texto;
  otraVez.hidden = false;
}
function perder() {
  vidas--;
  if (vidas === 0) terminar("Fin del juego");
  else empezarNivel();
}
otraVez.addEventListener("click", empezarJuego);

function mostrarEstado() {
  contador.textContent = total - nivel.monedas.length + " de " + total;
  document.querySelector("#vidas").textContent = vidas;
}

// ===== Controles =====
const apretadas = { izquierda: false, derecha: false, saltar: false };
const TECLAS = { ArrowLeft: "izquierda", ArrowRight: "derecha", ArrowUp: "saltar" };

for (const [evento, valor] of [["keydown", true], ["keyup", false]]) {
  document.addEventListener(evento, e => {
    if (!TECLAS[e.key]) return;
    e.preventDefault();
    apretadas[TECLAS[e.key]] = valor;
  });
}
for (const boton of document.querySelectorAll("[data-tecla]")) {
  for (const [evento, valor] of [["pointerdown", true], ["pointerup", false], ["pointercancel", false], ["pointerleave", false]]) {
    boton.addEventListener(evento, () => { apretadas[boton.dataset.tecla] = valor; });
  }
}

// ===== Movimiento =====
const VELOCIDAD = 100; // píxeles por segundo
const GRAVEDAD = 900;
const SALTO = 330;

const seTocan = (a, b) =>
  a.x < b.x + b.ancho && a.x + a.ancho > b.x &&
  a.y < b.y + b.alto && a.y + a.alto > b.y;

const hayMuro = cosa => nivel.muros.some(m => seTocan(cosa, { ...m, ancho: TAMANO, alto: TAMANO }));

function mover(segundos) {
  const { jugador } = nivel;
  const lado = apretadas.derecha - apretadas.izquierda;
  const x = jugador.x + lado * VELOCIDAD * segundos;
  if (!hayMuro({ ...jugador, x })) jugador.x = x;

  if (apretadas.saltar && jugador.enPiso) jugador.vy = -SALTO;
  jugador.vy += GRAVEDAD * segundos;
  const y = jugador.y + jugador.vy * segundos;
  if (hayMuro({ ...jugador, y })) {
    jugador.enPiso = jugador.vy > 0;
    jugador.vy = 0;
  } else {
    jugador.enPiso = false;
    jugador.y = y;
  }

  nivel.monedas = nivel.monedas.filter(m => !seTocan(jugador, m));
  nivel.enemigos.forEach(e => moverEnemigo(e, segundos));
  if ([...nivel.lava, ...nivel.enemigos].some(p => seTocan(jugador, p))) perder();
}

function moverEnemigo(enemigo, segundos) {
  const x = enemigo.x + enemigo.vx * segundos;
  const punta = enemigo.vx > 0 ? x + enemigo.ancho : x;
  const debajo = { x: punta, y: enemigo.y + enemigo.alto + 1, ancho: 1, alto: 1 };
  if (hayMuro({ ...enemigo, x }) || !hayMuro(debajo)) enemigo.vx *= -1;
  else enemigo.x = x;
}

// ===== Dibujo =====
function rectangulo(color, x, y, ancho, alto) {
  pincel.fillStyle = color;
  pincel.fillRect(x, y, ancho, alto);
}

function dibujar() {
  rectangulo(COLORES.cielo, 0, 0, lienzo.width, lienzo.height);
  for (const { x, y } of nivel.muros) rectangulo(COLORES.muro, x, y, TAMANO, TAMANO);
  for (const { x, y } of nivel.lava) rectangulo(COLORES.lava, x, y, TAMANO, TAMANO);
  for (const m of nivel.monedas) rectangulo(COLORES.moneda, m.x, m.y, m.ancho, m.alto);
  for (const e of nivel.enemigos) rectangulo(COLORES.enemigo, e.x, e.y, e.ancho, e.alto);
  const { x, y, ancho, alto } = nivel.jugador;
  rectangulo(COLORES.jugador, x, y, ancho, alto);
}

let antes = null;
function cuadro(ahora) {
  if (antes !== null && otraVez.hidden) mover(Math.min(ahora - antes, 50) / 1000);
  antes = ahora;
  mostrarEstado();
  dibujar();
  requestAnimationFrame(cuadro);
}

empezarJuego();
mostrarEstado();
dibujar();
requestAnimationFrame(cuadro);
```
= Reiniciar es leer el plano otra vez: como `leerNivel` crea objetos nuevos, no queda nada de la partida anterior. Si cambiaras los de antes a mano, tarde o temprano olvidarías uno.

## Pasar de nivel
Tres niveles, y el juego recuerda hasta dónde llegaste.

- Al juntar todas las monedas empieza el nivel siguiente. Las vidas se conservan. `#nivel` dice el número, desde 1.
- Al completar el último, `#mensaje` dice `¡Ganaste!` y aparece `Jugar otra vez`, que vuelve al primero.
- El nivel se guarda en `localStorage`, con la clave `nivel`, contando desde 0. Al recargar sigue ahí. Si lo guardado no es un nivel que exista, se empieza por el primero.
- Al quedarse sin vidas, `Jugar otra vez` repite el nivel en el que estabas.
* Una variable con el número de nivel, y `leerNivel(NIVELES[numero])`. Todo lo demás ya funciona para cualquier plano.
* Comprueba si quedan monedas después de moverse, y solo si no se perdió una vida en el mismo cuadro.
* `Number(localStorage.getItem("nivel")) || 0` da 0 si no hay nada o si hay basura. Falta revisar que `NIVELES[numero]` exista.
? Empieza en el primero
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
return [text("#nivel"), text("#monedas")];
```
> ["1", "0 de 3"]
? Sigue en el nivel guardado
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
localStorage.setItem("nivel", "1");
await reload();
await frames(2);
return [text("#nivel"), Math.abs(donde(YO).x - 130) <= 1, pixel("#lienzo", 50, 150)];
```
> ["2", true, "#5b4636"]
? Lo guardado que no sirve se ignora
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
const dio = [];
for (const v of ["9", "hola", "-1"]) {
  localStorage.setItem("nivel", v);
  await reload();
  await frames(2);
  dio.push(text("#nivel"));
}
return dio;
```
> ["1", "1", "1"]
? Con todas las monedas, pasa al siguiente
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
localStorage.setItem("nivel", "1");
await reload();
tecla("keydown", "ArrowLeft");
await frames(55);
tecla("keyup", "ArrowLeft");
tecla("keydown", "ArrowRight");
for (let i = 0; i < 200 && text("#nivel") === "2"; i++) await frames(1);
tecla("keyup", "ArrowRight");
await frames(2);
return [text("#nivel"), text("#monedas"), text("#vidas"), localStorage.getItem("nivel")];
```
> ["3", "0 de 1", "3", "2"]
? El último se gana, y se vuelve a empezar
```js
const donde = color => { // el centro de lo que tiene ese color
  const d = document.querySelector("#lienzo").getContext("2d").getImageData(0, 0, 320, 200).data;
  const n = parseInt(color.slice(1), 16), xs = [], ys = [];
  for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === n) { xs.push(i / 4 % 320); ys.push(Math.floor(i / 1280)); }
  return xs.length ? { x: Math.round((Math.min(...xs) + Math.max(...xs)) / 2), y: Math.round((Math.min(...ys) + Math.max(...ys)) / 2) } : null;
};
const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
const YO = "#e4572e";
localStorage.setItem("nivel", "2");
await reload();
for (const k of ["ArrowRight", "ArrowUp"]) tecla("keydown", k);
for (let i = 0; i < 700 && !text("#mensaje"); i++) await frames(1);
for (const k of ["ArrowRight", "ArrowUp"]) tecla("keyup", k);
const fin = [text("#mensaje"), text("#monedas")];
await click("Jugar otra vez");
await frames(2);
return [...fin, text("#mensaje"), text("#nivel"), text("#monedas")];
```
> ["¡Ganaste!", "1 de 1", "", "1", "0 de 3"]
```js solución
const TAMANO = 20; // píxeles de cada casilla
const NIVELES = [[
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#.##.....o.....#",
  "#.......###....#",
  "#@..o......m..o#",
  "#####xx#########"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "#..m...........#",
  "#.#####........#",
  "#..o..@...o..o.#",
  "################"
], [
  "#..............#",
  "#..............#",
  "#..............#",
  "#.............o#",
  "#...........####",
  "#.........##...#",
  "#.......##.....#",
  "#.....##.......#",
  "#x.@##.........#",
  "#x##############"
]];
const COLORES = {
  cielo: "#bfe3f5", muro: "#5b4636", jugador: "#e4572e",
  moneda: "#f7c948", lava: "#b3261e", enemigo: "#6b3fa0"
};

const lienzo = document.querySelector("#lienzo");
const pincel = lienzo.getContext("2d");

// Un nivel, listo para jugar
function leerNivel(plano) {
  const nivel = { muros: [], monedas: [], lava: [], enemigos: [], jugador: null };
  plano.forEach((fila, y) => {
    [...fila].forEach((signo, x) => {
      const lugar = { x: x * TAMANO, y: y * TAMANO };
      if (signo === "#") nivel.muros.push(lugar);
      if (signo === "o") nivel.monedas.push({ x: lugar.x + 5, y: lugar.y + 5, ancho: 10, alto: 10 });
      if (signo === "x") nivel.lava.push({ ...lugar, ancho: TAMANO, alto: TAMANO });
      if (signo === "m") nivel.enemigos.push({ x: lugar.x + 2, y: lugar.y + 4, ancho: 16, alto: 16, vx: 40 });
      if (signo === "@") nivel.jugador = { x: lugar.x + 3, y: lugar.y + 2, ancho: 14, alto: 18, vy: 0, enPiso: false };
    });
  });
  return nivel;
}

let nivel, total, vidas;
let numero = Number(localStorage.getItem("nivel")) || 0;
if (!NIVELES[numero]) numero = 0;
const contador = document.querySelector("#monedas");
const mensaje = document.querySelector("#mensaje");
const otraVez = document.querySelector("#otra");

function empezarNivel() {
  nivel = leerNivel(NIVELES[numero]);
  total = nivel.monedas.length;
}
function empezarJuego() {
  vidas = 3;
  mensaje.textContent = "";
  otraVez.hidden = true;
  empezarNivel();
}
function terminar(texto) {
  mensaje.textContent = texto;
  otraVez.hidden = false;
}
function perder() {
  vidas--;
  if (vidas === 0) terminar("Fin del juego");
  else empezarNivel();
}
function ganarNivel() {
  if (numero === NIVELES.length - 1) {
    numero = 0;
    terminar("¡Ganaste!");
  } else {
    numero++;
    empezarNivel();
  }
  localStorage.setItem("nivel", numero);
}
otraVez.addEventListener("click", empezarJuego);

function mostrarEstado() {
  contador.textContent = total - nivel.monedas.length + " de " + total;
  document.querySelector("#vidas").textContent = vidas;
  if (otraVez.hidden) document.querySelector("#nivel").textContent = numero + 1;
}

// ===== Controles =====
const apretadas = { izquierda: false, derecha: false, saltar: false };
const TECLAS = { ArrowLeft: "izquierda", ArrowRight: "derecha", ArrowUp: "saltar" };

for (const [evento, valor] of [["keydown", true], ["keyup", false]]) {
  document.addEventListener(evento, e => {
    if (!TECLAS[e.key]) return;
    e.preventDefault();
    apretadas[TECLAS[e.key]] = valor;
  });
}
for (const boton of document.querySelectorAll("[data-tecla]")) {
  for (const [evento, valor] of [["pointerdown", true], ["pointerup", false], ["pointercancel", false], ["pointerleave", false]]) {
    boton.addEventListener(evento, () => { apretadas[boton.dataset.tecla] = valor; });
  }
}

// ===== Movimiento =====
const VELOCIDAD = 100; // píxeles por segundo
const GRAVEDAD = 900;
const SALTO = 330;

const seTocan = (a, b) =>
  a.x < b.x + b.ancho && a.x + a.ancho > b.x &&
  a.y < b.y + b.alto && a.y + a.alto > b.y;

const hayMuro = cosa => nivel.muros.some(m => seTocan(cosa, { ...m, ancho: TAMANO, alto: TAMANO }));

function mover(segundos) {
  const { jugador } = nivel;
  const lado = apretadas.derecha - apretadas.izquierda;
  const x = jugador.x + lado * VELOCIDAD * segundos;
  if (!hayMuro({ ...jugador, x })) jugador.x = x;

  if (apretadas.saltar && jugador.enPiso) jugador.vy = -SALTO;
  jugador.vy += GRAVEDAD * segundos;
  const y = jugador.y + jugador.vy * segundos;
  if (hayMuro({ ...jugador, y })) {
    jugador.enPiso = jugador.vy > 0;
    jugador.vy = 0;
  } else {
    jugador.enPiso = false;
    jugador.y = y;
  }

  nivel.monedas = nivel.monedas.filter(m => !seTocan(jugador, m));
  nivel.enemigos.forEach(e => moverEnemigo(e, segundos));
  if ([...nivel.lava, ...nivel.enemigos].some(p => seTocan(jugador, p))) perder();
  else if (!nivel.monedas.length) ganarNivel();
}

function moverEnemigo(enemigo, segundos) {
  const x = enemigo.x + enemigo.vx * segundos;
  const punta = enemigo.vx > 0 ? x + enemigo.ancho : x;
  const debajo = { x: punta, y: enemigo.y + enemigo.alto + 1, ancho: 1, alto: 1 };
  if (hayMuro({ ...enemigo, x }) || !hayMuro(debajo)) enemigo.vx *= -1;
  else enemigo.x = x;
}

// ===== Dibujo =====
function rectangulo(color, x, y, ancho, alto) {
  pincel.fillStyle = color;
  pincel.fillRect(x, y, ancho, alto);
}

function dibujar() {
  rectangulo(COLORES.cielo, 0, 0, lienzo.width, lienzo.height);
  for (const { x, y } of nivel.muros) rectangulo(COLORES.muro, x, y, TAMANO, TAMANO);
  for (const { x, y } of nivel.lava) rectangulo(COLORES.lava, x, y, TAMANO, TAMANO);
  for (const m of nivel.monedas) rectangulo(COLORES.moneda, m.x, m.y, m.ancho, m.alto);
  for (const e of nivel.enemigos) rectangulo(COLORES.enemigo, e.x, e.y, e.ancho, e.alto);
  const { x, y, ancho, alto } = nivel.jugador;
  rectangulo(COLORES.jugador, x, y, ancho, alto);
}

let antes = null;
function cuadro(ahora) {
  if (antes !== null && otraVez.hidden) mover(Math.min(ahora - antes, 50) / 1000);
  antes = ahora;
  mostrarEstado();
  dibujar();
  requestAnimationFrame(cuadro);
}

empezarJuego();
mostrarEstado();
dibujar();
requestAnimationFrame(cuadro);
```
= Los niveles son datos: agregar el cuarto es escribir otro plano, sin tocar una línea del juego. Prueba a inventar uno. Para que sea justo, un salto llega a tres casillas de alto.
