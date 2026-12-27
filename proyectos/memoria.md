# Juego de memoria
dom | Media | Estado, temporizadores y casos raros

Encuentra las parejas dando vuelta las cartas de a dos. Parece simple, hasta que alguien toca rápido: aquí aprendes a pensar en todo lo que puede pasar.

```html
<h1>Memoria</h1>
<p>Movimientos: <span id="movimientos">0</span></p>
<div id="tablero"></div>
<p id="mensaje" role="status"></p>
<button id="reiniciar">Jugar de nuevo</button>
```
```css
#tablero{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}
.carta{min-height:76px;font-size:32px;border-radius:12px;background:#1b2340;color:#fff;border:2px solid #1b2340}
.carta.visible{background:#fff}
.carta.encontrada{background:#dcefe2;border-color:#16703f}
#mensaje{font-weight:700;min-height:24px}
```
```js inicio
const tablero = document.querySelector("#tablero");

const frutas = ["🍎", "🍋", "🍇", "🍎", "🍇", "🍋"];

let cartas = frutas.map(fruta => ({
  fruta,
  visible: false,
  encontrada: false
}));

function dibujar() {
  // Muestra las cartas en el tablero
}

dibujar();
```

## El tablero
El estado del juego está en `cartas`. Cada carta sabe si está `visible` y si ya fue `encontrada`. Empieza por dibujarlas todas boca abajo.

- Cada carta es un `button` con la clase `carta` dentro de `#tablero`.
- Boca abajo muestra `?`. Si está visible, muestra su fruta y tiene la clase `visible`.
- Su `aria-label` es `Carta 1`, `Carta 2`, y así hasta la 6.
* `cartas.map((carta, i) => ...)` te da la carta y su posición. Suma 1 para el nombre.
* El texto depende del estado: `carta.visible ? carta.fruta : "?"`.
* `tablero.replaceChildren(...botones)` cambia todo de una vez. Los tres puntos separan el array.
? Hay seis cartas boca abajo
```js
return texts("#tablero .carta");
```
> ["?", "?", "?", "?", "?", "?"]
? Son botones con nombre
```js
return [has('button[aria-label="Carta 1"]'), has('button[aria-label="Carta 6"]')];
```
> [true, true]
```js solución
const tablero = document.querySelector("#tablero");

const frutas = ["🍎", "🍋", "🍇", "🍎", "🍇", "🍋"];

let cartas = frutas.map(fruta => ({
  fruta,
  visible: false,
  encontrada: false
}));

function dibujar() {
  const botones = cartas.map((carta, i) => {
    const boton = document.createElement("button");
    boton.className = "carta";
    boton.classList.toggle("visible", carta.visible);
    boton.textContent = carta.visible ? carta.fruta : "?";
    boton.ariaLabel = "Carta " + (i + 1);
    return boton;
  });
  tablero.replaceChildren(...botones);
}

dibujar();
```
= La página nunca decide nada: solo refleja `cartas`. Si algo se ve mal, sabes que el problema está en los datos o en `dibujar`, no en veinte sitios.

## Dar la vuelta
Al tocar una carta, se ve su fruta.

- La carta tocada queda visible.
- Las demás no cambian.
- Tocar una que ya está visible no hace nada.
* Dentro del `map`, agrega a cada botón un evento `"click"` que llame a `tocar(carta)`.
* `tocar` cambia el dato y dibuja: `carta.visible = true; dibujar();`.
* Empieza `tocar` con las razones para no hacer nada: `if (carta.visible) return;`. Vas a agregar más.
? Muestra la fruta de la carta que tocas
```js
await click("Carta 1");
return text('[aria-label="Carta 1"]');
```
> "🍎"
? Las demás siguen boca abajo
```js
await click("Carta 2");
return texts("#tablero .carta").filter(t => t === "?").length;
```
> 5
? Tocarla otra vez no la esconde
```js
await click("Carta 3");
await click("Carta 3");
return text('[aria-label="Carta 3"]');
```
> "🍇"
```js solución
const tablero = document.querySelector("#tablero");

const frutas = ["🍎", "🍋", "🍇", "🍎", "🍇", "🍋"];

let cartas = frutas.map(fruta => ({
  fruta,
  visible: false,
  encontrada: false
}));

function dibujar() {
  const botones = cartas.map((carta, i) => {
    const boton = document.createElement("button");
    boton.className = "carta";
    boton.classList.toggle("visible", carta.visible);
    boton.textContent = carta.visible ? carta.fruta : "?";
    boton.ariaLabel = "Carta " + (i + 1);
    boton.addEventListener("click", () => tocar(carta));
    return boton;
  });
  tablero.replaceChildren(...botones);
}

function tocar(carta) {
  if (carta.visible) return;
  carta.visible = true;
  dibujar();
}

dibujar();
```
= Las salidas al principio de la función se llaman cláusulas de guarda. Dejan el camino normal sin anidar y te dan un lugar claro donde agregar reglas.

## Buscar la pareja
Con dos cartas a la vista, el juego decide. Este es el corazón del proyecto.

- Si son iguales, quedan visibles y ganan la clase `encontrada`.
- Si son distintas, se ven un momento y vuelven a esconderse a los 800 milisegundos.
- Mientras esperan para esconderse, tocar otra carta no hace nada.
* Busca las que están en juego: `cartas.filter(c => c.visible && !c.encontrada)`. Si hay menos de dos, todavía no hay nada que decidir.
* Si las frutas coinciden, marca las dos como `encontrada`. Si no, usa `setTimeout` para ponerlas en `visible = false` y dibujar.
* Para ignorar los toques durante la espera no hace falta otra variable: si ya hay dos en juego, `return`.
? Una pareja queda encontrada
```js
await click("Carta 1");
await click("Carta 4");
return texts(".carta.encontrada");
```
> ["🍎", "🍎"]
? Dos distintas se ven un momento
```js
await click("Carta 1");
await click("Carta 2");
return [text('[aria-label="Carta 1"]'), text('[aria-label="Carta 2"]')];
```
> ["🍎", "🍋"]
? Y después se esconden
```js
await click("Carta 1");
await click("Carta 2");
await wait(1000);
return texts("#tablero .carta").filter(t => t === "?").length;
```
> 6
? Una tercera carta no se da vuelta mientras tanto
```js
await click("Carta 1");
await click("Carta 2");
await click("Carta 3");
return text('[aria-label="Carta 3"]');
```
> "?"
? Tocar dos veces la misma no es una pareja
```js
await click("Carta 1");
await click("Carta 1");
return texts(".carta.encontrada").length;
```
> 0
? La pareja sigue a la vista cuando fallas después
```js
await click("Carta 1");
await click("Carta 4");
await click("Carta 2");
await click("Carta 3");
await wait(1000);
return texts("#tablero .carta");
```
> ["🍎", "?", "?", "🍎", "?", "?"]
```js solución
const tablero = document.querySelector("#tablero");

const frutas = ["🍎", "🍋", "🍇", "🍎", "🍇", "🍋"];

let cartas = frutas.map(fruta => ({
  fruta,
  visible: false,
  encontrada: false
}));

const enJuego = () => cartas.filter(c => c.visible && !c.encontrada);

function dibujar() {
  const botones = cartas.map((carta, i) => {
    const boton = document.createElement("button");
    boton.className = "carta";
    boton.classList.toggle("visible", carta.visible);
    boton.classList.toggle("encontrada", carta.encontrada);
    boton.textContent = carta.visible ? carta.fruta : "?";
    boton.ariaLabel = "Carta " + (i + 1);
    boton.addEventListener("click", () => tocar(carta));
    return boton;
  });
  tablero.replaceChildren(...botones);
}

function tocar(carta) {
  if (carta.visible || enJuego().length === 2) return;
  carta.visible = true;
  comparar();
  dibujar();
}

function comparar() {
  const [a, b] = enJuego();
  if (!b) return;
  if (a.fruta === b.fruta) {
    a.encontrada = b.encontrada = true;
    return;
  }
  setTimeout(() => {
    a.visible = b.visible = false;
    dibujar();
  }, 800);
}

dibujar();
```
= «Cuántas hay en juego» se calcula a partir de `cartas`, así que nunca se contradice con ellas. Una variable `bloqueado` aparte también sirve, pero hay que acordarse de ponerla y quitarla.

## Contar y ganar
Un juego necesita un final.

- `#movimientos` sube 1 cada vez que se destapa la segunda carta, acierte o no.
- Cuando todas están encontradas, `#mensaje` dice `¡Ganaste en 3 movimientos!`, con tu número.
- Antes de ganar, `#mensaje` está vacío.
* Usa una variable `movimientos` y súmale uno en `comparar`, cuando ya sabes que hay dos cartas.
* `cartas.every(c => c.encontrada)` responde si se terminó.
* Escribe el número y el mensaje en `dibujar()`, igual que las cartas.
? Una sola carta no es un movimiento
```js
await click("Carta 1");
return text("#movimientos");
```
> "0"
? Dos cartas son un movimiento
```js
await click("Carta 1");
await click("Carta 2");
return text("#movimientos");
```
> "1"
? Sin terminar, no hay mensaje
```js
await click("Carta 1");
await click("Carta 4");
return text("#mensaje");
```
> ""
? Al encontrar todas, felicita con el número
```js
for (const n of [1, 4, 2, 6, 3, 5]) await click("Carta " + n);
return text("#mensaje");
```
> "¡Ganaste en 3 movimientos!"
? Los fallos también cuentan
```js
await click("Carta 1");
await click("Carta 2");
await wait(1000);
for (const n of [1, 4, 2, 6, 3, 5]) await click("Carta " + n);
return text("#mensaje");
```
> "¡Ganaste en 4 movimientos!"
```js solución
const tablero = document.querySelector("#tablero");
const contador = document.querySelector("#movimientos");
const mensaje = document.querySelector("#mensaje");

const frutas = ["🍎", "🍋", "🍇", "🍎", "🍇", "🍋"];

let cartas = frutas.map(fruta => ({
  fruta,
  visible: false,
  encontrada: false
}));
let movimientos = 0;

const enJuego = () => cartas.filter(c => c.visible && !c.encontrada);

function dibujar() {
  const botones = cartas.map((carta, i) => {
    const boton = document.createElement("button");
    boton.className = "carta";
    boton.classList.toggle("visible", carta.visible);
    boton.classList.toggle("encontrada", carta.encontrada);
    boton.textContent = carta.visible ? carta.fruta : "?";
    boton.ariaLabel = "Carta " + (i + 1);
    boton.addEventListener("click", () => tocar(carta));
    return boton;
  });
  tablero.replaceChildren(...botones);
  contador.textContent = movimientos;
  mensaje.textContent = cartas.every(c => c.encontrada)
    ? `¡Ganaste en ${movimientos} movimientos!`
    : "";
}

function tocar(carta) {
  if (carta.visible || enJuego().length === 2) return;
  carta.visible = true;
  comparar();
  dibujar();
}

function comparar() {
  const [a, b] = enJuego();
  if (!b) return;
  movimientos++;
  if (a.fruta === b.fruta) {
    a.encontrada = b.encontrada = true;
    return;
  }
  setTimeout(() => {
    a.visible = b.visible = false;
    dibujar();
  }, 800);
}

dibujar();
```
= No existe un paso «ahora ganó»: el mensaje sale de mirar las cartas. Si mañana agregas más parejas, sigue funcionando sin tocar nada.

## Jugar de nuevo
Última etapa: una partida nueva con las cartas mezcladas.

- El botón `Jugar de nuevo` esconde todas las cartas, pone los movimientos en 0 y borra el mensaje.
- Las cartas quedan en otro orden, con las mismas tres parejas.
- Si había dos cartas esperando para esconderse, ese temporizador ya no afecta a la partida nueva.
* Junta en una función `empezar()` todo lo que define una partida: las cartas y los movimientos.
* Para mezclar, recorre la copia desde el final e intercambia cada posición con otra al azar anterior o igual: `Math.floor(Math.random() * (i + 1))`.
* Guarda lo que devuelve `setTimeout` en una variable y llama a `clearTimeout` al empezar.
? Esconde todo y vuelve a 0
```js
for (const n of [1, 4, 2, 6, 3, 5]) await click("Carta " + n);
await click("Jugar de nuevo");
return [texts("#tablero .carta").join(""), text("#movimientos"), text("#mensaje")];
```
> ["??????", "0", ""]
? Cambia el orden
```js
const primeras = new Set();
for (let i = 0; i < 25; i++) {
  await click("Jugar de nuevo");
  await click("Carta 1");
  primeras.add(text('[aria-label="Carta 1"]'));
}
return primeras.size > 1;
```
> true
? El temporizador viejo no toca la partida nueva
```js
await click("Carta 1");
await click("Carta 2");
await click("Jugar de nuevo");
await click("Carta 1");
await wait(1000);
return text('[aria-label="Carta 1"]') !== "?";
```
> true
? Se puede ganar la partida nueva
```js
await click("Jugar de nuevo");
for (let a = 1; a <= 6; a++) {
  for (let b = a + 1; b <= 6; b++) {
    if (has(`.encontrada[aria-label="Carta ${a}"]`) || has(`.encontrada[aria-label="Carta ${b}"]`)) continue;
    await click("Carta " + a);
    await click("Carta " + b);
    if (!has(`.encontrada[aria-label="Carta ${a}"]`)) await wait(850);
  }
}
return text("#mensaje").startsWith("¡Ganaste en ");
```
> true
```js solución
const tablero = document.querySelector("#tablero");
const contador = document.querySelector("#movimientos");
const mensaje = document.querySelector("#mensaje");
const reiniciar = document.querySelector("#reiniciar");

const frutas = ["🍎", "🍋", "🍇", "🍎", "🍇", "🍋"];

let cartas, movimientos, espera;

const enJuego = () => cartas.filter(c => c.visible && !c.encontrada);

function mezclar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function empezar(orden) {
  clearTimeout(espera);
  movimientos = 0;
  cartas = orden.map(fruta => ({
    fruta,
    visible: false,
    encontrada: false
  }));
  dibujar();
}

function dibujar() {
  const botones = cartas.map((carta, i) => {
    const boton = document.createElement("button");
    boton.className = "carta";
    boton.classList.toggle("visible", carta.visible);
    boton.classList.toggle("encontrada", carta.encontrada);
    boton.textContent = carta.visible ? carta.fruta : "?";
    boton.ariaLabel = "Carta " + (i + 1);
    boton.addEventListener("click", () => tocar(carta));
    return boton;
  });
  tablero.replaceChildren(...botones);
  contador.textContent = movimientos;
  mensaje.textContent = cartas.every(c => c.encontrada)
    ? `¡Ganaste en ${movimientos} movimientos!`
    : "";
}

function tocar(carta) {
  if (carta.visible || enJuego().length === 2) return;
  carta.visible = true;
  comparar();
  dibujar();
}

function comparar() {
  const [a, b] = enJuego();
  if (!b) return;
  movimientos++;
  if (a.fruta === b.fruta) {
    a.encontrada = b.encontrada = true;
    return;
  }
  espera = setTimeout(() => {
    a.visible = b.visible = false;
    dibujar();
  }, 800);
}

reiniciar.addEventListener("click", () => empezar(mezclar(frutas)));

empezar(frutas);
```
= La primera partida usa el orden fijo para que los tests sepan qué hay debajo. Cuando te lleves el proyecto, cambia la última línea por `empezar(mezclar(frutas))`.
