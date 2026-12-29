## Saber por dónde va
Cuando un elemento tiene más contenido del que se ve, avisa con el evento `scroll` cada vez que se mueve.

`scrollTop` es cuánto se bajó, `clientHeight` lo que se ve y `scrollHeight` todo lo que hay. Para la página entera, usa `document.scrollingElement`.

```html
<div id="caja" style="height:80px;overflow:auto">
  <p style="height:300px;margin:0">Muy largo</p>
</div>
```
```js
const caja = document.querySelector("#caja");

console.log(caja.clientHeight, caja.scrollHeight);
caja.scrollTop = 1000;
console.log(caja.scrollTop);
```
> 80 300
> 220

?? ¿Por qué quedó en 220 si pediste 1000?
+ Es lo máximo: 300 de contenido menos 80 que se ven
- Se redondea al número de líneas | No hay redondeo: hay un tope.
- Hay que esperar al evento `scroll` | El valor ya está corregido apenas lo asignas.
= Ese máximo, `scrollHeight - clientHeight`, es la cuenta que se usa para saber si llegaste al final.

## Una barra de progreso
La parte recorrida es `scrollTop` dividido por ese máximo. Cuida el caso en que no hay nada que mover: dividirías por cero.

```js
function progreso(arriba, total, visible) {
  const maximo = total - visible;
  if (maximo <= 0) return 100;
  return Math.round(arriba / maximo * 100);
}

console.log(progreso(0, 1000, 500));
console.log(progreso(250, 1000, 500));
console.log(progreso(500, 1000, 500));
console.log(progreso(0, 300, 500));
```
> 0
> 50
> 100
> 100

? ¿Qué daría sin el `if` una página que entra entera, con `progreso(0, 500, 500)`?
+ `NaN`, porque divide 0 por 0
- `0` | 0 dividido por 0 no es 0 en JavaScript.
- Un error | Dividir por cero no lanza errores: da `NaN` o `Infinity`.
= Un `NaN` en un ancho de CSS se ignora en silencio, y la barra queda como estaba.

## Llevar hasta un lugar
`scrollIntoView` mueve la página hasta que un elemento se vea. `scrollTo` va a una posición.

Con `behavior: "smooth"` se desliza. Con `block: "nearest"` solo se mueve si hace falta.

```html
<div id="lista" style="height:60px;overflow:auto">
  <p>Uno</p><p>Dos</p><p>Tres</p>
  <p id="cuatro">Cuatro</p>
</div>
```
```js
const lista = document.querySelector("#lista");
const cuatro = document.querySelector("#cuatro");

console.log(lista.scrollTop);
cuatro.scrollIntoView({ block: "nearest" });
console.log(lista.scrollTop > 0);
```
> 0
> true

? En un chat llega un mensaje nuevo. ¿Cuándo bajas solo hasta el final?
+ Solo si la persona ya estaba abajo
- Siempre | Si está leyendo algo de hace un rato, la sacarías de ahí.
- Nunca | Quien está al día espera ver el mensaje nuevo.
= Se comprueba antes de agregar el mensaje: después, el final ya cambió de lugar.

## Que te avisen cuando se ve
Preguntar en cada `scroll` si un elemento ya se ve es mucho trabajo repetido. `IntersectionObserver` te avisa solo cuando entra o sale de la pantalla.

`isIntersecting` dice si se ve. Con `unobserve` dejas de vigilarlo.

```js fijo
const vigia = new IntersectionObserver(avisos => {
  for (const aviso of avisos) {
    if (!aviso.isIntersecting) continue;
    aviso.target.src = aviso.target.dataset.src;
    vigia.unobserve(aviso.target);
  }
}, { rootMargin: "200px" });

for (const foto of document
  .querySelectorAll("img[data-src]")) {
  vigia.observe(foto);
}
```

?? ¿Para qué está `rootMargin: "200px"`?
+ Avisa 200 píxeles antes, así la foto ya está cuando se llega
- Deja 200 píxeles de espacio entre fotos | No cambia el aspecto de nada.
- Solo vigila fotos de más de 200 píxeles | El tamaño de la foto no importa.
= Para imágenes, hoy alcanza con `loading="lazy"` en la etiqueta: el navegador hace esto mismo.

## Listas que no terminan
Una lista infinita pone un elemento vacío al final y lo vigila. Cuando aparece, pide más.

Mientras espera la respuesta no debe pedir otra vez, y cuando no queda nada tiene que dejar de vigilar.

```js
const TODO = [1, 2, 3, 4, 5];
let vistos = [], cargando = false;

async function cargarMas() {
  if (cargando || vistos.length === TODO.length) return;
  cargando = true;
  await new Promise(ok => setTimeout(ok, 10));
  const desde = vistos.length;
  vistos = [...vistos, ...TODO.slice(desde, desde + 2)];
  cargando = false;
  console.log(vistos.length);
}

cargarMas();
await cargarMas(); // mientras tanto, no hace nada
await new Promise(ok => setTimeout(ok, 30));
await cargarMas();
await cargarMas();
await cargarMas();
```
> 2
> 4
> 5

?? ¿Qué pasaría sin la variable `cargando`?
+ Dos avisos seguidos pedirían lo mismo y se verían elementos repetidos
- La lista quedaría vacía | Se llenaría, pero de más.
- Se pediría una sola vez | Es al revés: nadie frenaría el segundo pedido.
= Las dos llamadas leerían `vistos.length` antes de que cambie: las dos pedirían desde 0.

## Error típico: hacer mucho en cada scroll
`scroll` puede avisar decenas de veces por segundo. Medir con `getBoundingClientRect` y cambiar estilos en cada aviso traba la página.

Junta el trabajo y hazlo una vez por cuadro. Y si no vas a frenar el movimiento, dilo con `passive: true`.

```js fijo
let pendiente = false;

caja.addEventListener("scroll", () => {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    barra.style.width = progreso() + "%";
    pendiente = false;
  });
}, { passive: true });
```

?? Llegan 5 avisos antes del próximo cuadro. ¿Cuántas veces se cambia la barra?
+ Una
- Cinco | Los otros cuatro salen en el primer `if`.
- Ninguna, hasta que se detenga | Eso haría un debounce: aquí se actualiza en cada cuadro.
= Dibujar más veces que la pantalla no sirve: nadie lo vería.
