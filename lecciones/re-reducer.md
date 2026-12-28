## Una función que decide
Cuando el estado cambia de muchas formas, las reglas quedan repartidas por todo el componente. Un reducer las junta: recibe el estado actual y una acción, y devuelve el estado nuevo.

Todavía sin React: es una función normal, y eso es justo lo bueno.

```js
function reducer(estado, accion) {
  switch (accion.tipo) {
    case "sumar":
      return { ...estado, n: estado.n + accion.cuanto };
    case "vaciar":
      return { ...estado, n: 0 };
    default:
      throw new Error("Acción desconocida: " + accion.tipo);
  }
}

let estado = { n: 1 };
estado = reducer(estado, { tipo: "sumar", cuanto: 5 });
console.log(estado);
estado = reducer(estado, { tipo: "vaciar" });
console.log(estado);
```
> { n: 6 }
> { n: 0 }

?? ¿Para qué sirve el `default` que lanza un error?
+ Para descubrir al instante una acción mal escrita
- Es obligatorio en un `switch` | Un `switch` funciona sin `default`.
- Para reiniciar el estado | Eso lo hace `vaciar`. El error solo avisa.
= Sin él, `"vacair"` no haría nada, y buscarías el fallo en cualquier otro lado.

## Conectarlo al componente
`useReducer` recibe el reducer y el estado inicial. Te devuelve el estado y una función para enviar acciones, que muchos llaman `dispatch`.

El componente cuenta qué pasó. El reducer decide qué significa.

```jsx
import { useReducer } from "react";

function reducer(n, accion) {
  switch (accion.tipo) {
    case "mas": return n + 1;
    case "menos": return Math.max(0, n - 1);
    default: throw new Error(accion.tipo);
  }
}

function App() {
  const [n, enviar] = useReducer(reducer, 0);
  return (
    <>
      <button onClick={() => enviar({ tipo: "menos" })}>−</button>
      <b> {n} </b>
      <button onClick={() => enviar({ tipo: "mas" })}>+</button>
    </>
  );
}
```
@ − 0 +
@ await click("+"); await click("+"); await click("−"); | − 1 +
@ await click("−"); | − 0 +

?? La regla «no baja de 0», ¿dónde está?
+ En el reducer, así que vale para cualquiera que envíe `menos`
- En el botón | El botón solo avisa; no sabe nada de límites.
- En `useReducer` | React no conoce tus reglas.
= Si mañana hay otro botón o un atajo de teclado, la regla ya está puesta.

## Acciones con datos
Una acción es un objeto: `tipo` dice qué pasó y las demás propiedades llevan los detalles. Nómbralas por lo que ocurrió, no por lo que hay que cambiar.

Como con cualquier estado, el reducer devuelve uno nuevo y nunca modifica el que recibe.

```jsx
import { useReducer } from "react";

function reducer(tareas, accion) {
  switch (accion.tipo) {
    case "alternar":
      return tareas.map(t =>
        t.id === accion.id ? { ...t, hecha: !t.hecha } : t);
    case "borrar_hechas":
      return tareas.filter(t => !t.hecha);
    default: throw new Error(accion.tipo);
  }
}
const INICIO = [
  { id: 1, texto: "Leer", hecha: false },
  { id: 2, texto: "Correr", hecha: true }
];

function App() {
  const [tareas, enviar] = useReducer(reducer, INICIO);
  return (
    <>
      {tareas.map(t => (
        <p key={t.id}>
          <button onClick={() => enviar({ tipo: "alternar", id: t.id })}>
            {t.hecha ? "✓" : "○"} {t.texto}
          </button>
        </p>
      ))}
      <button onClick={() => enviar({ tipo: "borrar_hechas" })}>
        Limpiar
      </button>
    </>
  );
}
```
@ ○ Leer✓ CorrerLimpiar
@ await click("○ Leer"); | ✓ Leer✓ CorrerLimpiar
@ await click("Limpiar"); | ○ LeerLimpiar

? ¿Qué está mal en `case "alternar": tareas[0].hecha = true; return tareas;`?
+ Devuelve el mismo array: React no ve ningún cambio
- Falta un `break` | El `return` ya sale del `switch`.
- No se puede usar `[0]` | Se puede leer; el problema es modificar y devolver lo mismo.
= Un estado nuevo es un objeto nuevo.

## Error típico: usarlo para todo
Un campo de texto o un menú abierto no necesitan reducer: `useState` se lee de un vistazo. El reducer compensa cuando varias acciones tocan los mismos datos o cuando un cambio afecta a varios valores a la vez.

Dentro no van peticiones, fechas ni números al azar: con lo mismo de entrada, da siempre lo mismo de salida. Esos datos llegan en la acción.

```js
function reducer(notas, accion) {
  if (accion.tipo === "agregar") {
    return [...notas, accion.nota];
  }
  return notas;
}

// Se puede comprobar sin React ni pantalla
const antes = [];
const despues = reducer(antes, {
  tipo: "agregar",
  nota: { id: 1, texto: "Hola" }
});

console.log(antes.length, despues.length);
```
> 0 1

? ¿En qué caso conviene pasar de `useState` a `useReducer`?
+ Cuatro funciones distintas cambian el mismo carrito
- Un interruptor de modo oscuro | Un booleano con `useState` es perfecto.
- El componente tiene muchos elementos en pantalla | Lo que importa es cómo cambia el estado, no cuánto se dibuja.
= La señal es ver la misma lógica repetida en varias funciones `set`.
