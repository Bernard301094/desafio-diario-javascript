## Saber por dónde va
Cuando un elemento tiene más contenido del que cabe, el navegador dispara el evento `scroll` cada vez que el usuario lo mueve. `scrollTop` indica cuántos píxeles se ha bajado, `clientHeight` es la zona visible y `scrollHeight` la altura total. Para la página completa se usa `document.scrollingElement`.

En el ejemplo hay un `<div id="caja">` de 80 px de alto con `overflow:auto`. Dentro hay un `<p>` de 300 px, por lo que al hacer scroll el contenedor genera el evento y sus propiedades cambian según la posición.

No olvides que el evento se dispara muchas veces; evita colocar lógica pesada dentro del listener y usa `requestAnimationFrame` o `throttle` para no bloquear la UI.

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
La barra de progreso se calcula dividiendo la posición actual (`scrollTop`) entre el desplazamiento máximo (`scrollHeight - clientHeight`). Si el contenido cabe entero, el máximo sería cero y habría que evitar la división.

La función `progreso(arriba, total, visible)` calcula `maximo = total - visible`; si es ≤ 0 devuelve 100 % y, de lo contrario, redondea `arriba / maximo * 100`. Los `console.log` muestran distintos escenarios, incluido el caso donde el contenido es menor que la zona visible.

Recuerda siempre validar que `maximo` sea positivo antes de dividir; de lo contrario obtendrás `Infinity` o errores en la barra.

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
`scrollIntoView` desplaza la página hasta que el elemento especificado quede visible; `scrollTo` permite ir a coordenadas exactas. Con la opción `behavior:"smooth"` el movimiento se anima y `block:"nearest"` solo desplaza si el elemento está fuera de la vista.

En el HTML hay un `<div id="lista">` con varios `<p>` y el cuarto tiene `id="cuatro"`. Llamar `document.getElementById('cuatro').scrollIntoView({behavior:'smooth',block:'nearest'})` hará que el contenedor se desplace suavemente hasta mostrar “Cuatro”.

Un error frecuente es olvidar pasar el objeto de opciones; sin `behavior:'smooth'` el scroll será instantáneo y puede resultar brusco para el usuario.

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
Comprobar en cada `scroll` si un elemento está visible es costoso. `IntersectionObserver` observa varios nodos y notifica solo cuando entran o salen del área de intersección, ahorrando cálculos repetidos. La propiedad `isIntersecting` indica si el elemento se ve.

El código crea `vigia = new IntersectionObserver(...)` con `rootMargin:"200px"` para ampliar la zona de detección. Cada vez que una imagen con `data-src` intersecta, se asigna su `src` y se llama `vigia.unobserve` para dejar de observarla.

No olvides desconectar el observador (`unobserve` o `disconnect`) cuando ya no necesites seguir vigilando, de lo contrario seguirás recibiendo callbacks innecesarios.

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
Una lista infinita añade un elemento “sentinela” al final y lo observa. Cuando el sentinela entra en la vista, se solicita más datos y se reemplaza por nuevos ítems, manteniendo siempre un elemento vacío al final.

En el ejemplo `TODO` contiene datos ficticios. La función `cargarMas` verifica `cargando` y si ya se han mostrado todos los elementos; si no, marca `cargando=true`, espera 10 ms simulando una petición y añade los siguientes dos ítems a `vistos`. Después vuelve a `cargando=false`.

Un error típico es lanzar varias peticiones simultáneas; por eso se usa la bandera `cargando`. También hay que detener la observación cuando `vistos.length === TODO.length` para evitar llamadas infinitas.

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
El evento `scroll` puede dispararse decenas de veces por segundo; ejecutar cálculos pesados o cambiar estilos en cada disparo congestiona la UI. La solución es agrupar el trabajo y ejecutarlo una vez por frame con `requestAnimationFrame`.

El código declara `pendiente` y, dentro del listener, si ya hay una tarea pendiente sale. Cuando el frame está listo, `requestAnimationFrame` actualiza el ancho de la barra con `progreso()` y libera la bandera. El listener se registra con `{passive:true}` para indicar que no se llamará `preventDefault`.

Un error común es olvidar `passive:true` en navegadores móviles; sin él, el scroll puede volverse menos fluido porque el navegador espera a saber si el listener cancelará el desplazamiento.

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
