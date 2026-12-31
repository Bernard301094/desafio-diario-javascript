## Dibujar en cada cuadro
En una animación, cada cuadro se dibuja justo antes de que la pantalla se refresque. `requestAnimationFrame` te llama a tu función y, dentro de ella, vuelves a solicitar otro cuadro, creando un bucle continuo.

En el ejemplo se muestra un `<canvas>` de 200x60 y la función se auto‑invoca con `requestAnimationFrame`, lo que hace que el dibujo se actualice repetidamente.

Asegúrate de que la función que pasas a `requestAnimationFrame` sea la misma que la que llama a sí misma; de lo contrario, la animación se detendrá.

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
El número de cuadros por segundo varía entre dispositivos. Si avanzas un píxel por cuadro, la velocidad se dobla en pantallas de 120 fps. Por eso se mide el tiempo transcurrido y se multiplica por la velocidad para obtener la distancia.

El código define `mover(x, velocidad, ms)` y luego simula 60 y 120 cuadros por segundo, mostrando que ambos resultados son iguales cuando se usa tiempo en lugar de cuadros.

Evita usar un incremento fijo por cuadro; siempre calcula la distancia con `velocidad * ms / 1000`.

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
La gravedad afecta la velocidad, no la posición directamente. En cada cuadro la velocidad disminuye y la posición se actualiza con esa velocidad, haciendo que el salto sea más lento al subir y más rápido al bajar.

El ejemplo muestra una constante `GRAVEDAD`, una posición `y` y una velocidad vertical `vy`. Cada 10 ms, `vy` se reduce y `y` se actualiza, manteniéndose en el piso con `Math.max`.

No olvides limitar la posición al piso; de lo contrario la pelota se quedará por debajo del suelo.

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
Para rebotar, invierte la velocidad cuando la pelota toca un borde y corrige su posición para que quede exactamente en el límite. Así evita que se quede pegada o que oscile.

La función `paso` mueve `x` con `vx`, y si `x` pasa de 0 o del ancho, devuelve un objeto con la posición corregida y la velocidad invertida.

Un error común es no corregir la posición; la pelota puede quedar fuera del lienzo y volver a rebotar en el siguiente cuadro.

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
`requestAnimationFrame` devuelve un ID que se usa con `cancelAnimationFrame` para detener la animación. Cuando la pestaña no está visible, el navegador pausa la llamada, por lo que el tiempo puede saltar; se limita a 50 ms.

El código muestra cómo calcular `ms` con `Math.min` y cómo usar `matchMedia` para respetar la preferencia de reducción de movimiento antes de iniciar la animación.

Olvidar limitar `ms` puede hacer que la animación se acelere al volver a la pestaña.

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
Las transiciones de CSS son ideales para cambios de estado simples y más suaves, mientras que JavaScript se reserva para cálculos complejos, colisiones o dibujo en canvas. `element.animate` combina ambos mundos.

El ejemplo incluye un botón que, al hacer clic, podría usar `animate` para mover el elemento sin escribir CSS explícito.

No confundir `animate` con `transition`: la primera es una API de animación de Web Animations, la segunda es una propiedad CSS.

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
