## Una hoja de puntos
Piensa en `canvas` como una hoja de papel en blanco pegada en tu página. A diferencia de otras etiquetas, no tiene contenido interno; es un lienzo vacío donde tú decides qué pintar. Necesitas pedirle al navegador un pincel para empezar a trabajar sobre esa superficie.

En el código ves una etiqueta `canvas` con un ancho de 200 y una altura de 100 píxeles. Este espacio define el área de dibujo. Recuerda que el origen (0,0) está en la esquina superior izquierda, y el eje Y crece hacia abajo, lo cual es clave para posicionar elementos correctamente.

Un error común es olvidar definir el ancho y alto en los atributos HTML. Si solo los cambias con CSS, el dibujo se estirará y se verá borroso. Siempre define las dimensiones reales en la etiqueta para mantener la nitidez.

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
Para dibujar formas que no sean rectángulos simples, el canvas usa un sistema de caminos. Primero marcas el trazado que quieres seguir y luego decides si quieres pintar solo el borde o rellenar el interior. Es como trazar una línea con lápiz antes de colorear.

El método `beginPath` inicia un nuevo camino. Luego usas `arc` para definir un círculo indicando su centro, radio y los ángulos de inicio y fin. Una vuelta completa requiere ir de 0 a `2 * Math.PI`. Finalmente, `stroke` dibuja el contorno y `fill` rellena la forma.

No olvides llamar a `beginPath` antes de cada nueva figura. Si lo olvidas, las nuevas líneas se conectarán con las anteriores, creando formas extrañas que no esperabas. Reiniciar el camino evita sorpresas visuales.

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
Convertir datos en un gráfico es básicamente una regla de tres. Necesitas traducir valores numéricos en longitudes visuales. El valor máximo de tus datos debe ocupar todo el espacio disponible, y los demás se calculan proporcionalmente.

Como el eje Y crece hacia abajo en canvas, las barras que nacen desde el suelo deben calcular su posición inicial restando su altura al total. Por ejemplo, si el canvas mide 100 de alto y la barra tiene 40, su Y inicial será 60 para que apunte hacia arriba visualmente.

Muchos principiantes olvidan que el origen está arriba. Si dibujas una barra desde Y=0 hacia abajo, parecerá que cuelga del techo en lugar de crecer desde el suelo. Revisa siempre la dirección del eje Y al posicionar elementos.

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
Escribir texto en canvas es más directo que en HTML, pero requiere precisión. El método `fillText` pinta las letras en un punto específico. Debes definir la fuente y el color antes de escribir para que se vea como deseas.

La propiedad `textAlign` determina cómo se alinea el texto respecto al punto X que indiques: puede ser el inicio, el centro o el final. La coordenada Y indica la línea base donde se apoyan las letras. Usa `measureText` si necesitas saber el ancho exacto antes de dibujar.

Si el texto se corta o se desalinea, revisa `textAlign` y `textBaseline`. Asumir que el punto X es siempre el inicio del texto es un error frecuente cuando necesitas centrar etiquetas sobre gráficos o botones.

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
A veces es más fácil mover el lienzo que recalcular todas las posiciones. Métodos como `translate`, `rotate` y `scale` cambian el sistema de coordenadas para todo lo que dibujes después. Es como girar la mesa en lugar de girar cada plato.

Usa `save` para guardar el estado actual del pincel (posición, rotación, escala) y `restore` para volver a ese estado exacto. Esto permite aplicar transformaciones a un grupo de elementos sin afectar al resto del dibujo.

Olvidar llamar a `restore` después de una transformación es el error más común. Si no lo haces, las siguientes figuras se dibujarán rotadas o escaladas incorrectamente. Siempre cierra cada bloque de transformación con `restore`.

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
SVG es diferente: cada figura es un elemento real de la página, como un `div` o una `img`. Esto significa que puedes aplicarles estilos CSS, eventos de clic y se agrandan sin perder nitidez. Es perfecto para iconos y gráficos estáticos.

En el ejemplo ves un `svg` con un `viewBox` que define su sistema de coordenadas interno. Dentro hay un `rect` que ocupa todo el espacio. Desde JavaScript, puedes crear estos elementos usando `createElementNS` para manipularlos dinámicamente.

No uses SVG para dibujar miles de puntos en tiempo real, como en un juego de partículas; será muy lento. Para eso, canvas es superior. Usa SVG cuando necesites interactividad, escalabilidad y accesibilidad en elementos gráficos simples.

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
El canvas no tiene memoria: no guarda las figuras que dibujaste, solo los píxeles actuales. Si quieres cambiar algo, no puedes 'mover' una figura; debes borrar el área y redibujarla en la nueva posición. Es como pintar encima de la pintura anterior.

Para borrar, usas `clearRect` indicando las coordenadas y dimensiones del área a limpiar. Esto deja los píxeles transparentes. Luego, redibujas todos los elementos visibles en el orden correcto para que la escena parezca actualizada.

Un error típico es intentar 'mover' un objeto borrando solo su posición anterior y dibujándolo en la nueva, olvidando redibujar el fondo o los objetos detrás. El canvas siempre muestra el resultado final de todas las capas pintadas.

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
