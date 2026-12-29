## Dibujar en cada cuadro
Una animación es un dibujo que cambia muchas veces por segundo. `requestAnimationFrame` llama a tu función justo antes de que la pantalla se vuelva a pintar. Para seguir, la función se pide a sí misma otra vez.

```html
<canvas width="200" height="60"></canvas>
```
```js
const lienzo = document.querySelector("canvas");
const pincel = lienzo.getContext("2d");
let x = 0;

function cuadro() {
  pincel.clearRect(0, 0, 200, 60);
  pincel.fillStyle = "#2e6fdb";
  pincel.fillRect(x, 20, 20, 20);
  x = (x + 1) % 200;
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);
```

?? ¿Para qué está `clearRect`?
+ Borra el cuadro anterior; sin él quedaría una estela
- Para reiniciar la posición | `x` es una variable tuya: borrar la hoja no la toca.
- Para que vaya más rápido | La velocidad depende de cuánto cambia `x`.
= La hoja no sabe qué es «mover». Se borra todo y se dibuja en el lugar nuevo.

## El tiempo, no los cuadros
Algunas pantallas pintan 60 veces por segundo y otras, 120. Si avanzas un píxel por cuadro, en la segunda todo va al doble.

Mide cuánto pasó desde el cuadro anterior y multiplica: distancia = velocidad × tiempo.

```js
// velocidad en píxeles por segundo
const mover = (x, velocidad, ms) =>
  x + velocidad * ms / 1000;

let lenta = 0, rapida = 0;
for (let i = 0; i < 60; i++) {
  lenta = mover(lenta, 120, 1000 / 60);
}
for (let i = 0; i < 120; i++) {
  rapida = mover(rapida, 120, 1000 / 120);
}
console.log(Math.round(lenta), Math.round(rapida));
```
> 120 120

? Un personaje va a 200 píxeles por segundo y pasaron 50 milisegundos. ¿Cuánto avanza?
+ 10 píxeles
- 4 píxeles | Sería 200 dividido 50: lo que hace falta es multiplicar.
- 10 000 píxeles | Falta pasar los milisegundos a segundos.
= 200 × 50 / 1000 = 10. Dividir por mil es el paso que más se olvida.

## Saltar y caer
La gravedad no cambia la posición: cambia la velocidad. En cada cuadro la velocidad crece un poco y la posición avanza según ella. Por eso un salto sube cada vez más lento, se frena y cae.

```js
const GRAVEDAD = 1000;
const PISO = 0;
let y = 0, vy = 400; // hacia arriba
let mayor = 0;

for (let ms = 0; ms < 1000; ms += 10) {
  vy -= GRAVEDAD * 0.01;
  y = Math.max(PISO, y + vy * 0.01);
  mayor = Math.max(mayor, y);
}
console.log(Math.round(mayor), y);
```
> 78 0

?? ¿Qué cambias para que el salto llegue más alto?
+ Sube la velocidad inicial, `vy`
- Sube la gravedad | Lo frenaría antes: el salto sería más bajo.
- Empieza con `y` más grande | Empezaría desde más arriba, pero saltaría lo mismo.
= Con el doble de velocidad se sube cuatro veces más alto.

## Rebotar sin quedarse pegado
Para rebotar se da vuelta la velocidad. Pero si la pelota ya pasó la pared, en el cuadro siguiente podría darse vuelta otra vez y quedar temblando.

Además de cambiar la velocidad, devuelve la pelota al borde.

```js
function paso({ x, vx }, ms, ancho) {
  x += vx * ms / 1000;
  if (x < 0) return { x: 0, vx: Math.abs(vx) };
  if (x > ancho) {
    return { x: ancho, vx: -Math.abs(vx) };
  }
  return { x, vx };
}

let pelota = { x: 90, vx: 400 };
pelota = paso(pelota, 50, 100);
console.log(pelota);
pelota = paso(pelota, 50, 100);
console.log(pelota);
```
> { x: 100, vx: -400 }
> { x: 80, vx: -400 }

?? ¿Por qué `Math.abs` y no solo `-vx`?
+ Así la dirección queda siempre hacia dentro, aunque se compruebe dos veces
- Porque la velocidad no puede ser negativa | Sí puede: negativa es hacia la izquierda.
- Para que vaya más rápido | `Math.abs` no cambia el tamaño, solo el signo.
= En la pared derecha siempre conviene ir a la izquierda, venga como venga.

## Pausar y respetar al que mira
`requestAnimationFrame` devuelve un número y `cancelAnimationFrame` lo detiene. En una pestaña que no se ve, el navegador ya no la llama: al volver, el tiempo transcurrido puede ser enorme. Ponle un límite.

A algunas personas el movimiento las marea. Consulta su preferencia antes de animar algo que solo decora.

```js fijo
let id = null, antes = 0;

function cuadro(ahora) {
  const ms = Math.min(ahora - antes, 50);
  antes = ahora;
  actualizar(ms);
  dibujar();
  id = requestAnimationFrame(cuadro);
}

const calma = matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
if (!calma) id = requestAnimationFrame(cuadro);

pausa.addEventListener("click", () => {
  cancelAnimationFrame(id);
});
```

?? ¿Para qué está el límite de 50?
+ Para que, al volver a la pestaña, nada salte de golpe
- Para que dibuje cada 50 milisegundos | Dibuja en todos los cuadros; el límite es para el cálculo.
- Porque la función no acepta más | No tiene límite: es una decisión tuya.
= Sin él, después de un minuto fuera, la pelota avanzaría de un paso todo ese minuto y atravesaría las paredes.

## ¿CSS o JavaScript?
Si el movimiento va de un estado a otro, una transición de CSS es más corta y más fluida. JavaScript es para lo que depende de cálculos o de otros objetos: choques, juegos, dibujos en canvas.

`element.animate` queda en el medio: una animación de CSS, pero escrita desde JavaScript.

```html
<button id="b">Agregar</button>
```
```js
const boton = document.querySelector("#b");

boton.addEventListener("click", () => {
  const animacion = boton.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.2)" },
      { transform: "scale(1)" }
    ],
    { duration: 200 }
  );
  console.log(animacion.playState);
});
```

? Un menú se abre deslizándose desde el costado. ¿Qué conviene?
+ Una transición de CSS sobre `transform`
- `requestAnimationFrame` cambiando `left` | Más código y menos fluido: `left` obliga a recalcular la página.
- `setInterval` cada 16 milisegundos | No está sincronizado con la pantalla y se nota a los saltos.
= `transform` y `opacity` se pueden animar sin volver a acomodar el resto de la página.
