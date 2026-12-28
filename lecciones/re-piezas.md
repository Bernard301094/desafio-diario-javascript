## Detrás del JSX
El JSX no llega al navegador. Cada etiqueta se convierte en una llamada a `createElement`, con el tipo, las props y lo que va adentro.

Lo que devuelve es un objeto común que describe lo que quieres ver. Todavía no hay nada en la página.

```jsx
import { createElement } from "react";

const conJsx = <h1 className="t">Hola</h1>;
const sinJsx = createElement("h1", { className: "t" }, "Hola");

function App() {
  return (
    <>
      {sinJsx}
      <p>{conJsx.type} {conJsx.props.className} {conJsx.props.children}</p>
      <p>{typeof conJsx}</p>
    </>
  );
}
```
@ Holah1 t Holaobject

? ¿Por qué `class` se escribe `className`?
+ Se convierte en una clave de un objeto de JavaScript, donde `class` es una palabra reservada
- React lo eligió para distinguirse | Viene del DOM: la propiedad de un elemento se llama `className`.
- Porque es otra cosa | Es la misma clase de CSS.
= Por eso también es `htmlFor` en lugar de `for`.

## Decir qué, no cómo
Con el DOM das órdenes: busca, crea, agrega, quita. Con React describes cómo se ve la pantalla para cada estado, y React calcula qué cambiar.

Se llama programación declarativa. En SQL haces lo mismo: dices qué filas quieres, no cómo buscarlas.

```jsx
import { useState } from "react";

function App() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button onClick={() => setAbierto(!abierto)}>
        {abierto ? "Cerrar" : "Abrir"}
      </button>
      {abierto && <p>Contenido</p>}
    </>
  );
}
```
@ Abrir
@ await click("button"); | CerrarContenido

? ¿Dónde dice que hay que quitar el párrafo al cerrar?
+ En ningún lado: con `abierto` en falso, no está en la descripción
- En `setAbierto` | Solo cambia el estado.
- En el `&&` | Decide si está en la descripción; quitarlo de la página es tarea de React.
= Con el DOM habría que acordarse de quitarlo en cada camino posible. Ahí nacen muchos errores.

## Comparar y cambiar lo mínimo
Al cambiar el estado, React ejecuta tu componente, recibe otra descripción y la compara con la anterior. En la página toca solo lo distinto.

Por eso el campo conserva lo que escribiste, aunque el componente se vuelva a ejecutar.

```jsx
import { useRef, useState } from "react";

function App() {
  const [n, setN] = useState(0);
  const campo = useRef(null);
  const primero = useRef(null);
  function sumar() {
    primero.current ??= campo.current;
    setN(n + 1);
  }
  const mismo = n > 0 && primero.current === campo.current;
  return (
    <>
      <input ref={campo} defaultValue="hola" />
      <button onClick={sumar}>{n}</button>
      <p>{mismo ? "Es el mismo campo" : "…"}</p>
    </>
  );
}
```
@ 0…
@ await click("button"); | 1Es el mismo campo

? ¿Que un componente se ejecute muchas veces es un problema?
+ Casi nunca: ejecutar una función es barato, y la página cambia poco
- Sí, hay que evitarlo siempre | Complica el código para ganar algo que no se nota.
- Sí, borra y crea todo | La comparación existe para que eso no pase.
= Si algo es lento de verdad, se mide y se arregla ese lugar.

## Árboles
Los componentes forman un árbol: `App` arriba y los demás adentro. Los datos bajan por las props y los avisos suben por funciones.

Si divides bien, cada pieza se entiende sola.

```jsx
function Estrella({ llena }) {
  return <span>{llena ? "★" : "☆"}</span>;
}

function Puntaje({ valor, maximo = 5 }) {
  return (
    <p>
      {Array.from({ length: maximo }, (_, i) => (
        <Estrella key={i} llena={i < valor} />
      ))}
    </p>
  );
}

function App() {
  return (
    <>
      <Puntaje valor={3} />
      <Puntaje valor={1} maximo={3} />
    </>
  );
}
```
@ ★★★☆☆★☆☆

? ¿Cuándo conviene separar un componente?
+ Cuando se repite, o cuando el grande ya no se entiende de un vistazo
- Cuando pasa de diez líneas | Las líneas no dicen si se entiende.
- Uno por cada etiqueta | Tendrías que saltar entre archivos para leer una frase.
= Un buen nombre es la mejor señal: si cuesta ponerle uno, quizá no es una pieza.

## Error típico: un componente dentro de otro
Si defines `Campo` dentro de `App`, en cada ejecución nace una función nueva. Para React es otro componente: tira el anterior con todo lo que tenía y crea uno.

Se nota al escribir: el campo pierde el foco con cada letra.

```jsx
import { useState } from "react";

function Fila({ id }) {
  const [n, setN] = useState(0);
  return <button id={id} onClick={() => setN(n + 1)}>{n}</button>;
}

function App() {
  const [veces, setVeces] = useState(0);
  const Adentro = () => <Fila id="b" />;
  return (
    <>
      <button id="otro" onClick={() => setVeces(veces + 1)}>Dibujar</button>
      <Fila id="a" />
      <Adentro />
    </>
  );
}
```
@ Dibujar00
@ await click("#a"); await click("#b"); | Dibujar11
@ await click("#a"); await click("#b"); await click("#otro"); | Dibujar10

?? ¿Cuál perdió la cuenta?
+ El de `Adentro`, porque es otro componente en cada dibujo
- Los dos | El primero conserva su 1: `Fila` está afuera y es siempre la misma.
- Ninguno | Mira el último número después de tocar «Dibujar».
= Los componentes se definen siempre afuera, en lo más alto del archivo.
