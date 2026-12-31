## Detrás del JSX
El JSX no llega al navegador. Cada etiqueta se convierte en una llamada a `createElement`, con el tipo, las props y lo que va adentro.

En el ejemplo, `conJsx` es un `<h1>` con clase `t` y texto "Hola". `createElement` genera un objeto con `type: "h1"`, `props: {className: "t", children: "Hola"}`. El componente `App` muestra esos valores.

Evita confundir el JSX con HTML real; es solo una sintaxis que se transpila a objetos JavaScript.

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
Con React describes el estado de la pantalla, no las acciones del DOM. En el ejemplo, un botón alterna `abierto` y muestra u oculta un párrafo.

El estado se gestiona con `useState`. Al hacer clic, `setAbierto` cambia el valor y React vuelve a renderizar, mostrando solo el párrafo cuando `abierto` es verdadero.

No intentes manipular el DOM directamente dentro del JSX; usa el estado y las props para reflejar cambios.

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
React compara la nueva descripción con la anterior y actualiza solo lo que cambió. En el ejemplo, el campo mantiene su valor al incrementar `n` porque la referencia del input no cambia.

`useRef` guarda la referencia al input y `primero.current ??= campo.current` asegura que se use la misma instancia. Al cambiar `n`, React vuelve a renderizar pero el DOM del input permanece intacto.

Cuidado con re-renderizados innecesarios: si pasas funciones nuevas como props, React puede pensar que el componente cambió.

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
Los componentes forman un árbol de composición. En el ejemplo, `App` contiene `Puntaje`, que a su vez usa `Estrella` para dibujar estrellas.

Cada componente recibe datos por props y devuelve JSX. `Puntaje` crea un array de estrellas usando `Array.from` y la función `Estrella` para decidir si la estrella está llena.

Mantén las funciones de componente fuera de otras funciones para evitar recreaciones y pérdidas de estado.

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
Definir un componente dentro de otro crea una nueva función en cada render. En el ejemplo, `Adentro` se redefine cada vez que `App` se renderiza, provocando que `Fila` pierda su foco al escribir.

Al hacer clic en el botón, `setVeces` fuerza un re-render, y `Adentro` se vuelve a crear, lo que hace que React trate a `Fila` como un nuevo componente.

Define componentes a nivel superior o usa `useCallback`/`React.memo` para evitar recreaciones innecesarias.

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
