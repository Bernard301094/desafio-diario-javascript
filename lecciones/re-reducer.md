## Una función que decide
El estado es como una hoja de cálculo y cada acción una regla que indica cómo modificarla; el reductor actúa como el motor que evalúa esas reglas. La función `reducer` recibe dos parámetros: `estado`, el valor actual, y `accion`, un objeto que describe el evento. Dentro usamos un `switch` para decidir según `accion.tipo` y devolvemos un nuevo objeto con la actualización, sin tocar el original.

En el ejemplo se define `reducer` con tres casos: `sumar` crea un nuevo estado aumentando `n` con `accion.cuanto`; `vaciar` reinicia `n` a cero; y el `default` lanza un error si la acción es desconocida. Después se inicializa `estado = { n: 1 }` y se llama a `reducer` dos veces, mostrando por consola los resultados. Cada llamada devuelve un nuevo objeto, por eso `estado` se reasigna.

Consejo: siempre devuelve un nuevo objeto y nunca modifiques `estado` directamente. Si olvidas el operador de propagación (`...`) el estado se muta y React no detecta el cambio.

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
`useReducer` recibe el reductor y el estado inicial. Te devuelve el estado y una función para enviar acciones, que muchos llaman `dispatch`. El componente cuenta qué pasó y el reductor decide qué significa. En el código se importa `useReducer` de React, se define un reductor que suma o resta, y se llama dentro de `App`. Los botones disparan `enviar({ tipo: "menos" })` y `enviar({ tipo: "mas" })` para actualizar el estado.

El reductor es una función pura: no hace side‑effects ni llama a la red. Cada vez que `enviar` se invoca, React vuelve a renderizar con el nuevo valor de `n`. Si olvidas pasar el estado inicial (el segundo argumento de `useReducer`), el estado será `undefined` y el componente fallará.

Tip: usa nombres claros para las acciones (`mas`, `menos`) y evita pasar datos que no son parte del estado dentro del reductor.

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
Una acción es un objeto: `tipo` indica qué pasó y las demás propiedades llevan los detalles. En el ejemplo la acción `alternar` lleva `id` y la acción `borrar_hechas` no lleva datos adicionales. El reductor devuelve un nuevo array sin mutar el original, usando `map` o `filter` según corresponda.

El código muestra un reducer que alterna el estado `hecha` de una tarea y otro que elimina todas las tareas marcadas. Se inicializa con `INICIO` y se renderiza cada tarea con un botón que dispara `enviar({ tipo: "alternar", id: t.id })`. El botón “Limpiar” dispara `enviar({ tipo: "borrar_hechas" })`.

Errores comunes: olvidar usar `key` en la lista, lo que provoca advertencias de React, o mutar el objeto de tarea en lugar de crear uno nuevo con el operador de propagación.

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
Un campo de texto o un menú abierto no necesitan reducer: `useState` es más sencillo y directo. El reducer se reserva cuando varias acciones tocan los mismos datos o cuando un cambio afecta a varios valores a la vez. En el ejemplo se muestra un reducer que agrega notas a un array.

El reducer no debe incluir peticiones a la red, fechas ni números aleatorios; esos datos deben pasar en la acción. Con la misma entrada siempre produce la misma salida, lo que garantiza la previsibilidad. Se prueba el reducer sin React, pasando un array vacío y una acción `agregar` con una nota.

Tip: si el estado es simple (una cadena o un número), usa `useState`. Si el estado es complejo y varias acciones lo modifican, entonces `useReducer` aporta claridad y mantenibilidad.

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
