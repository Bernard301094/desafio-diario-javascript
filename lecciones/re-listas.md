## De datos a elementos
Para mostrar una lista, usas `map` para transformar cada dato en un elemento de interfaz. Es la misma lógica de iteración que conoces, pero ahora devuelve nodos JSX en lugar de valores simples.

En el código, `FRUTAS` se recorre para crear un `<li>` por cada fruta dentro de un `<ul>`. Se accede a `f.nombre` y `f.precio` para mostrar la información, y se asigna `key={f.id}` para identificar cada nodo.

Evita usar el índice del array como `key` si la lista puede cambiar de orden o tener elementos eliminados, ya que React podría confundir los nodos y perder su estado interno.

```jsx
const FRUTAS = [
  { id: "p", nombre: "Pera", precio: 3 },
  { id: "u", nombre: "Uva", precio: 5 }
];

function App() {
  return (
    <ul>
      {FRUTAS.map(f => (
        <li key={f.id}>{f.nombre}: ${f.precio}</li>
      ))}
    </ul>
  );
}
```
@ Pera: $3Uva: $5

? ¿Qué muestra?
```jsx
function App() {
  const notas = [4, 8, 9];
  return (
    <p>
      {notas.filter(n => n > 5).map(n => <b key={n}>{n} </b>)}
    </p>
  );
}
```
+ `8 9`
- `4 8 9` | Antes del `map`, `filter` quitó el 4.
- `true true` | `filter` devuelve los elementos, no las respuestas.
= Puedes encadenar todo lo que sabes de arrays antes de dibujar.

## Para qué sirve la key
La propiedad `key` ayuda a React a reconocer qué elementos son los mismos entre renders. Esto permite conservar el estado interno, como el texto escrito en un input o el foco, incluso si los elementos cambian de posición.

En este ejemplo, al hacer clic en el botón, el array `tareas` se invierte usando `reverse()`. Como cada `<p>` tiene `key={t.id}`, React mueve los nodos existentes en el DOM en lugar de destruirlos y crearlos de nuevo, preservando el contenido de los inputs.

Usa siempre un identificador único y estable de tus datos, como un `id`. Evita el índice (`index`) como `key` a menos que la lista sea estática y nunca cambie de orden ni se agreguen o borren elementos.

```jsx
import { useState } from "react";

function App() {
  const [tareas, setTareas] = useState([
    { id: 1, texto: "Leer" },
    { id: 2, texto: "Correr" }
  ]);

  return (
    <>
      <button onClick={() => setTareas([...tareas].reverse())}>
        Dar la vuelta
      </button>
      {tareas.map(t => (
        <p key={t.id}>
          {t.texto} <input aria-label={"Nota de " + t.texto} />
        </p>
      ))}
    </>
  );
}
```
@ Dar la vueltaLeer Correr
@ await click("Dar la vuelta"); | Dar la vueltaCorrer Leer

?? En el ejemplo, escribe algo en «Leer» y da la vuelta a la lista. ¿Qué pasaría con `key={index}`?
+ El texto se quedaría arriba, junto a «Correr»
- Se borraría | React reutiliza el campo: no lo crea de nuevo.
- Lo mismo que con el `id` | Pruébalo cambiando el ejemplo: el texto cambia de dueño.
= Para React, «el primero» seguiría siendo el primero, aunque ahora sea otra tarea.

## Un formulario completo
Un formulario controlado guarda el valor del input en el estado de React. Esto permite validar y manipular los datos antes de enviarlos, y evita que la página se recargue al presionar el botón o la tecla Intro.

El código usa `onSubmit` en el `<form>` para capturar el envío. Dentro de `agregar`, se llama a `e.preventDefault()` para bloquear el comportamiento por defecto. Luego se limpia el texto con `trim()`, se agrega al estado `lista` y se vacía el campo `texto`.

No olvides llamar a `e.preventDefault()` al inicio de la función de envío. Si lo olvidas, el navegador intentará recargar la página y perderás el estado actual de tu aplicación.

```jsx
import { useState } from "react";

function App() {
  const [texto, setTexto] = useState("");
  const [lista, setLista] = useState([]);

  function agregar(e) {
    e.preventDefault();
    const limpio = texto.trim();
    if (!limpio) return;
    setLista([...lista, { id: Date.now(), limpio }]);
    setTexto("");
  }

  return (
    <form onSubmit={agregar}>
      <label>
        Compra
        <input value={texto} onChange={e => setTexto(e.target.value)} />
      </label>
      <button>Agregar</button>
      <ul>{lista.map(x => <li key={x.id}>{x.limpio}</li>)}</ul>
    </form>
  );
}
```
@ CompraAgregar
@ await type("Compra", " Pan "); await submit(); | CompraAgregarPan
@ await type("Compra", "  "); await submit(); | CompraAgregar

?? ¿Por qué escuchar `onSubmit` y no el `onClick` del botón?
+ Porque también atiende la tecla Intro
- Porque `onClick` no funciona dentro de un `form` | Funciona, pero se pierde a quien envía con el teclado.
- Porque así no hace falta `preventDefault` | Al revés: es en `submit` donde hace falta.
= El formulario se puede enviar de varias formas. `onSubmit` las cubre todas.

## Error típico: guardar lo que se puede calcular
No guardes en el estado datos que se pueden calcular a partir de otros datos existentes. Si derivas una lista filtrada de una lista original, esa lista derivada es un cálculo, no un estado independiente.

En el ejemplo, `visibles` se calcula directamente con `PAISES.filter()` dentro del componente. Cada vez que `busca` cambia, React redibuja y recalcula `visibles` automáticamente, mostrando la cantidad de coincidencias y la lista actualizada.

Si intentas guardar `visibles` en un `useState`, tendrás que actualizarlo manualmente cada vez que cambie `busca`, lo que genera código redundante y propenso a errores de sincronización.

```jsx
import { useState } from "react";

const PAISES = ["Perú", "Panamá", "Chile"];

function App() {
  const [busca, setBusca] = useState("");
  const visibles = PAISES.filter(p =>
    p.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <>
      <label>
        Buscar
        <input value={busca} onChange={e => setBusca(e.target.value)} />
      </label>
      <p>{visibles.length} de {PAISES.length}</p>
      <ul>{visibles.map(p => <li key={p}>{p}</li>)}</ul>
    </>
  );
}
```
@ Buscar3 de 3PerúPanamáChile
@ await type("Buscar", "p"); | Buscar2 de 3PerúPanamá

? En una lista de tareas, ¿cuál de estos merece ser estado?
+ Las tareas
- Cuántas faltan | Se cuentan con `filter` a partir de las tareas.
- Si la lista está vacía | Es `tareas.length === 0`.
= Un solo estado y todo lo demás calculado: no hay forma de que se contradigan.
