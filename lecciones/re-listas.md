## De datos a elementos
Para dibujar una lista, `map` convierte cada dato en un elemento. No hay ninguna sintaxis especial: es el mismo `map` de siempre.

Cada elemento lleva una `key` única para que React sepa cuál es cuál.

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
Al redibujar, React compara la lista nueva con la anterior. Con la `key` reconoce que un elemento se movió, y conserva lo que tenga dentro: texto escrito, foco, estado.

Usa el `id` de tus datos. La posición (`index`) solo vale si la lista nunca cambia de orden ni se borran elementos.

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
Escucha `onSubmit` en el `form`: así funciona también con la tecla Intro. Lo primero, `e.preventDefault()`, o la página se recarga.

Después valida, agrega y limpia el campo.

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
Si tienes la lista y el texto buscado, la lista filtrada no es otro estado: es una cuenta. Guardarla obliga a actualizarla en cada cambio, y un día se olvida.

Regla práctica: si se puede calcular con lo que ya tienes, calcúlalo al dibujar.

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
