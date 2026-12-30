## Una hoja de puntos
`canvas` es una hoja en blanco. Todo se dibuja con su pincel, que pides con `getContext("2d")`.

El punto 0, 0 está arriba a la izquierda: `x` crece hacia la derecha e `y`, hacia abajo. `fillStyle` elige el color de lo que dibujes después.

```html
<canvas id="hoja" width="200" height="100">
</canvas>
```
```js
const hoja = document.querySelector("#hoja");
const pincel = hoja.getContext("2d");

pincel.fillStyle = "#2e6fdb";
pincel.fillRect(10, 20, 80, 50);
pincel.fillStyle = "#f7c948";
pincel.fillRect(60, 40, 80, 50);
console.log(hoja.width, hoja.height);
```
> 200 100

?? Los dos rectángulos se tocan. ¿Cuál se ve encima?
+ El amarillo, porque se dibujó después
- El azul, porque está más arriba | La posición no decide: manda el orden en que dibujas.
- Los colores se mezclan | Un color sin transparencia tapa lo que había.
= Un canvas no tiene capas. Lo nuevo tapa lo anterior, como en una hoja pintada.

## Líneas y círculos
Lo que no es un rectángulo se dibuja en dos pasos: marcas un camino y después lo pintas. `beginPath` empieza uno nuevo, `stroke` dibuja el borde y `fill`, el interior.

`arc` recibe el centro, el radio y dos ángulos. Una vuelta completa va de 0 a `2 * Math.PI`.

```html
<canvas width="200" height="120"></canvas>
```
```js
const pincel = document
  .querySelector("canvas").getContext("2d");

pincel.beginPath();
pincel.moveTo(20, 100);
pincel.lineTo(60, 20);
pincel.lineTo(100, 100);
pincel.closePath();
pincel.stroke();

pincel.beginPath();
pincel.arc(150, 60, 35, 0, 2 * Math.PI);
pincel.fillStyle = "#e4572e";
pincel.fill();
```

?? ¿Qué pasa si quitas el segundo `beginPath`?
+ También se rellena el triángulo
- No se dibuja el círculo | Se dibuja, pero sumado al camino anterior.
- Lanza un error | No avisa de nada, y por eso cuesta encontrarlo.
= Sin `beginPath`, el camino sigue siendo el mismo y `fill` rellena todo lo que contiene.

## Datos convertidos en dibujo
Un gráfico es una regla de tres: el valor más alto ocupa todo el alto y los demás, su parte.

Como `y` crece hacia abajo, una barra que nace en el piso empieza en `alto - largo`.

```html
<canvas width="200" height="100"></canvas>
```
```js
const lienzo = document.querySelector("canvas");
const pincel = lienzo.getContext("2d");
const ventas = [3, 6, 1.5, 4.5];

const mayor = Math.max(...ventas);
const ancho = lienzo.width / ventas.length;

ventas.forEach((v, i) => {
  const largo = v / mayor * lienzo.height;
  pincel.fillStyle = "#2f9e63";
  pincel.fillRect(
    i * ancho + 4, lienzo.height - largo,
    ancho - 8, largo
  );
  console.log(largo);
});
```
> 50
> 100
> 25
> 75

?? ¿Cómo se vería el gráfico si la `y` fuera 0 en lugar de `lienzo.height - largo`?
+ Las barras colgarían desde arriba
- Igual | La `y` dice dónde empieza el rectángulo, y desde ahí baja.
- No se vería nada | Seguirían estando dentro de la hoja.
= Es el error más frecuente al hacer un gráfico: el eje está al revés que en matemáticas.

## Escribir textos
`fillText` escribe en un punto. `textAlign` dice si ese punto es el principio, el centro o el final del texto, y la `y` es la línea donde se apoyan las letras.

`measureText` dice cuánto ocupa antes de escribirlo.

```html
<canvas width="200" height="80"></canvas>
```
```js
const lienzo = document.querySelector("canvas");
const pincel = lienzo.getContext("2d");

pincel.font = "bold 24px sans-serif";
pincel.textAlign = "center";
pincel.fillText("Compila", 100, 48);

const { width } = pincel.measureText("Compila");
console.log(width > 50 && width < 200);
```
> true

? Un lector de pantalla llega a tu gráfico. ¿Qué lee?
+ Nada, salvo que agregues un texto aparte o un `aria-label`
- Los textos escritos con `fillText` | Son puntos de color, no texto.
- La lista de barras | El canvas no recuerda qué dibujaste.
= Un canvas es una imagen. Dale una descripción o pon los datos también en una tabla.

## Mover la hoja, no el dibujo
`translate`, `rotate` y `scale` cambian el sistema de coordenadas para lo que dibujes después. `save` guarda cómo estaba el pincel y `restore` vuelve a ese punto.

```html
<canvas width="200" height="120"></canvas>
```
```js
const pincel = document
  .querySelector("canvas").getContext("2d");

function flor(x, y, color) {
  pincel.save();
  pincel.translate(x, y);
  pincel.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    pincel.rotate(Math.PI / 4);
    pincel.fillRect(8, -3, 26, 6);
  }
  pincel.restore();
}

flor(50, 60, "#e4572e");
flor(140, 60, "#2e6fdb");
```

?? ¿Qué pasaría sin `save` ni `restore`?
+ La segunda flor quedaría corrida, fuera de lugar
- Las dos se dibujarían en el mismo punto | Al contrario: los movimientos se suman.
- Nada, cada función tiene su pincel | El pincel es uno solo para toda la hoja.
= El segundo `translate` se sumaría al primero: la flor quedaría en 190, 120.

## SVG: dibujos que son elementos
En SVG cada figura es un elemento de la página: tiene estilos, eventos y se agranda sin perder nitidez. Desde JavaScript se crea con `createElementNS`.

Usa SVG para iconos y gráficos con pocas piezas. Usa canvas para juegos, fotos o miles de puntos.

```html
<svg viewBox="0 0 100 40" width="200">
  <rect width="100" height="40" fill="#eef1fb" />
</svg>
```
```js
const SVG = "http://www.w3.org/2000/svg";
const svg = document.querySelector("svg");

const sol = document.createElementNS(SVG, "circle");
sol.setAttribute("cx", 50);
sol.setAttribute("cy", 20);
sol.setAttribute("r", 12);
sol.setAttribute("fill", "#f7c948");
svg.append(sol);

sol.addEventListener("click", () => {
  sol.setAttribute("fill", "#e4572e");
});
console.log(svg.children.length);
```
> 2

? Creas el círculo con `document.createElement("circle")` y no se ve. ¿Por qué?
+ Crea una etiqueta HTML desconocida, no una figura de SVG
- Falta llamar a `fill()` | Eso es del pincel de canvas.
- Los círculos van solo dentro de `canvas` | `circle` es una figura de SVG.
= El espacio de nombres le dice al navegador en qué idioma está la etiqueta.

## Borrar antes de volver a dibujar
El canvas no recuerda figuras: lo nuevo se pinta encima. Para cambiar algo, borras con `clearRect(x, y, ancho, alto)` y dibujas todo otra vez.

Borrar deja los puntos transparentes: el cuarto número de `getImageData` es 0.

```html
<canvas width="100" height="60"></canvas>
```
```js
const lienzo = document.querySelector("canvas");
const pincel = lienzo.getContext("2d");

function dibujar(x) {
  pincel.clearRect(0, 0, 100, 60);
  pincel.fillRect(x, 20, 20, 20);
}
dibujar(0);
dibujar(60);

const viejo = pincel.getImageData(5, 25, 1, 1);
console.log(viejo.data[3]);
```
> 0

? Tu gráfico se actualiza y se ven las barras viejas detrás. ¿Qué falta?
+ `clearRect` al empezar a dibujar
- Crear otro canvas | Alcanza con borrar el que hay.
- Pintar más despacio | La velocidad no borra nada.
= Cada dibujo empieza con la hoja limpia.
