## Los eventos suben
Cuando tocas un botón, el evento se dispara primero en el botón y luego sube a sus contenedores, hasta la página. Este proceso se llama propagación y permite que varios manejadores reaccionen al mismo evento.

En el ejemplo, `e.target` indica el botón tocado y `e.currentTarget` el elemento que tiene la función de manejo, lo que ayuda a diferenciar el origen del evento del elemento que lo procesa.

El código muestra un botón dentro de una caja; al hacer clic, el evento llega primero al botón y después al div contenedor, demostrando la cadena de propagación.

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
`preventDefault()` detiene la acción que el navegador haría por defecto, como seguir un enlace o enviar un formulario. `stopPropagation()` evita que el evento siga ascendiendo por el DOM.

El ejemplo con una tarjeta y un botón muestra cómo usar ambos métodos: `preventDefault()` evita el envío del formulario, mientras que `stopPropagation()` impide que el evento llegue al contenedor padre.

Es importante recordar que ambos son independientes; usar uno no afecta al otro, por lo que a veces se combinan para lograr el comportamiento deseado.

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
`keydown` se dispara cuando se pulsa cualquier tecla y `e.key` devuelve su nombre, como "a", "Enter" o "ArrowUp". Para combinaciones se usan `e.ctrlKey` y `e.shiftKey`.

En dispositivos móviles, el teclado en pantalla no siempre identifica la tecla; para saber lo que escribe el usuario, se emplea el evento `input` que detecta cada cambio de texto.

El ejemplo muestra un párrafo con un número de volumen; al pulsar teclas, el valor se actualiza en tiempo real, ilustrando cómo capturar y usar la información del teclado.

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
Los eventos `pointer` sirven para el dedo, el lápiz y el ratón. `pointerdown` marca el inicio, `pointermove` sigue el movimiento y `pointerup` finaliza.

El código muestra un párrafo con id `zona`; al deslizar, `clientX` y `clientY` indican la posición del puntero, permitiendo crear interacciones táctiles precisas.

Para evitar que el navegador desplace la página al deslizar, se aplica `touch-action: pan-y` en CSS, limitando el gesto a movimientos verticales y manteniendo la experiencia de usuario.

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
Si añades la función de escucha cada vez que dibujas, se acumulan manejadores y un toque se cuenta varias veces.

El ejemplo con un botón de sumar muestra cómo agregar el listener una sola vez y usar `{ once: true }` para que se elimine automáticamente después del primer uso.

Evita errores comunes: usar una función diferente en `removeEventListener` no la elimina; siempre reutiliza la misma referencia para poder quitarla correctamente.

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
