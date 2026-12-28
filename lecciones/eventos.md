## Los eventos suben
Al tocar un botón, el evento pasa primero por el botón y después por todo lo que lo contiene, hasta llegar a la página. A eso se le llama propagación.

`e.target` es el elemento que se tocó; `e.currentTarget`, el que tiene la función que se está ejecutando.

```html
<div id="caja">
  <button id="boton">Tócame</button>
</div>
```
```js
const caja = document.querySelector("#caja");
const boton = document.querySelector("#boton");

boton.addEventListener("click", () => {
  console.log("botón");
});
caja.addEventListener("click", e => {
  console.log("caja, por", e.target.id);
});

boton.click(); // como si lo tocaras
```
> botón
> caja, por boton

?? ¿Cuál se ejecuta primero al tocar el botón?
+ La del botón y después la de la caja
- La de la caja, porque se ve primero | El evento sube: empieza en lo que tocaste.
- Solo la del botón | La caja también se entera, salvo que alguien lo frene.
= Gracias a esto, una sola función en la lista atiende a todos sus botones.

## Dos frenos distintos
`preventDefault()` evita lo que haría el navegador: seguir un enlace, enviar un formulario. `stopPropagation()` evita que el evento siga subiendo.

Son independientes: usar uno no hace lo del otro.

```html
<div id="tarjeta">
  <p>Factura de luz</p>
  <button id="borrar">Borrar</button>
</div>
```
```js
const tarjeta = document.querySelector("#tarjeta");
const borrar = document.querySelector("#borrar");

tarjeta.addEventListener("click", () => {
  console.log("abrir");
});
borrar.addEventListener("click", e => {
  e.stopPropagation();
  console.log("borrar");
});

borrar.click();
```
> borrar

? Un formulario recarga la página al enviarlo. ¿Qué necesitas?
+ `e.preventDefault()`
- `e.stopPropagation()` | El evento deja de subir, pero el navegador envía el formulario igual.
- `return false` | Dentro de `addEventListener`, devolver algo no tiene ningún efecto.
= Recargar es lo que hace el navegador por su cuenta: eso lo evita `preventDefault`.

## El teclado
`keydown` avisa cuando se pulsa una tecla. `e.key` dice cuál, con su nombre: `"a"`, `"Enter"`, `"Escape"`, `"ArrowUp"`. Para combinaciones están `e.ctrlKey` y `e.shiftKey`.

En un celular, el teclado de la pantalla no siempre dice qué tecla fue. Para saber qué escribe alguien, usa `input`.

```html
<p>Volumen: <b id="v">5</b></p>
```
```js
const v = document.querySelector("#v");

document.addEventListener("keydown", e => {
  if (e.key === "ArrowUp") v.textContent++;
  if (e.key === "ArrowDown") v.textContent--;
});

const pulsar = key => document.dispatchEvent(
  new KeyboardEvent("keydown", { key })
);
pulsar("ArrowUp");
pulsar("ArrowUp");
pulsar("a");
console.log(v.textContent);
```
> 7

? Quieres contar las letras mientras alguien escribe en un campo. ¿Qué evento usas?
+ `input`
- `keydown` | No se entera al pegar ni al dictar, y llega antes de que cambie el texto.
- `change` | En un campo de texto avisa al salir, no mientras escribes.
= `input` ocurre siempre que cambia el contenido, sin importar cómo.

## El dedo, el lápiz y el ratón
Los eventos `pointer` sirven para los tres. `pointerdown` empieza, `pointermove` sigue el movimiento y `pointerup` termina. `clientX` y `clientY` dicen dónde.

En una pantalla táctil, el navegador puede quedarse con el gesto para desplazar la página. Con `touch-action: pan-y` en el CSS le dejas solo el movimiento vertical.

```html
<p id="zona">Desliza aquí</p>
```
```js
const zona = document.querySelector("#zona");
zona.style.touchAction = "pan-y";
let inicio = 0;

zona.addEventListener("pointerdown", e => {
  inicio = e.clientX;
});
zona.addEventListener("pointerup", e => {
  const cuanto = e.clientX - inicio;
  if (cuanto > 50) console.log("derecha");
  if (cuanto < -50) console.log("izquierda");
});

const mover = (tipo, x) => zona.dispatchEvent(
  new PointerEvent(tipo, { clientX: x })
);
mover("pointerdown", 200);
mover("pointerup", 80);
```
> izquierda

?? ¿Para qué sirve el límite de 50?
+ Para no tomar un toque por un deslizamiento
- Porque `clientX` va de 50 en 50 | Es una posición en píxeles, y puede ser cualquier número.
- Para que solo funcione con el dedo | Vale para los tres: el ratón también mueve `clientX`.
= Un dedo nunca se queda quieto del todo. Unos píxeles no son una intención.

## Error típico: escuchar dos veces
Si agregas la función cada vez que dibujas, se acumulan y un toque cuenta varias veces.

Agrégala una sola vez. Para quitarla necesitas la misma función, no otra igual. Y `{ once: true }` la quita sola después del primer uso.

```html
<button id="b">Sumar</button>
```
```js
const b = document.querySelector("#b");
let total = 0;

function dibujar() {
  b.addEventListener("click", () => total++);
}
dibujar();
dibujar();
b.click();
console.log(total);

const avisar = () => console.log("hola");
b.addEventListener("click", avisar);
b.removeEventListener("click", avisar);
b.click();
```
> 2

? Alguien escribe esto. ¿Qué pasa al tocar el botón?
```html
<button>Ok</button>
```
```js
const b = document.querySelector("button");
b.addEventListener("click", () => console.log("x"));
b.removeEventListener("click", () => console.log("x"));
b.click();
```
+ Imprime `x`: no se quitó nada
- No imprime nada | Son dos funciones distintas, aunque digan lo mismo.
- Lanza un error | Quitar algo que no está no da error, y por eso cuesta notarlo.
= Guárdala en una constante y pasa la misma a los dos.
