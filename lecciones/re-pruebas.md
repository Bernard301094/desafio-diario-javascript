## Qué conviene probar
Lo más barato de probar es lo que no tiene pantalla: reductores, cálculos y validaciones. Si sacas esa lógica del componente, no necesitas nada especial.

```js
function reductor(items, accion) {
  switch (accion.tipo) {
    case "agregar": return [...items, accion.item];
    case "quitar": return items.filter(i => i !== accion.item);
    default: return items;
  }
}

const probar = (nombre, da, espero) => console.log(
  JSON.stringify(da) === JSON.stringify(espero) ? "✓" : "✗",
  nombre);

const antes = ["pan"];
probar("agrega", reductor(antes, { tipo: "agregar", item: "sal" }), ["pan", "sal"]);
probar("no modifica", antes, ["pan"]);
probar("quita", reductor(antes, { tipo: "quitar", item: "pan" }), []);
probar("ignora otras", reductor(antes, { tipo: "?" }), ["pan"]);
```
> ✓ agrega
> ✓ no modifica
> ✓ quita
> ✓ ignora otras

? ¿Por qué se comprueba que `antes` no cambió?
+ Un reductor que modifica lo que recibe hace que React no vea el cambio
- Para tener más tests | La cantidad no es la meta.
- Porque `const` podría fallar | `const` no impide cambiar el contenido de un array.
= El mejor test es el que encuentra un error que alguien cometería de verdad.

## Usarlo como una persona
Para componentes se usa Testing Library, con Vitest o Jest. La idea: buscar como busca una persona, por el texto o el nombre del botón, y comprobar lo que se ve.

Nada de mirar el estado por dentro.

```jsx fijo
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import Contador from "./Contador.jsx";

test("suma al tocar el botón", async () => {
  render(<Contador />);
  const boton = screen.getByRole("button", { name: "Sumar" });

  await userEvent.click(boton);

  expect(screen.getByText("Van 1")).toBeVisible();
});
```

? ¿Por qué se busca con `getByRole` y no por la clase CSS?
+ Las clases cambian sin que nada se rompa, y además comprueba que sea accesible
- Es más rápido | Es un poco más lento, y no importa.
- React no tiene clases | Las tiene, como `className`.
= Si `getByRole` no encuentra tu botón, un lector de pantalla tampoco.

## Un minilaboratorio
Aquí tienes la idea sin librerías: una función que busca botones por su texto y otra que comprueba. Los ejercicios de React de esta app funcionan así.

```jsx
import { useState } from "react";

function Contador() {
  const [n, setN] = useState(0);
  return (
    <>
      <p>Van {n}</p>
      <button onClick={() => setN(n + 1)}>Sumar</button>
      <button onClick={() => setN(0)} disabled={n === 0}>Vaciar</button>
    </>
  );
}

function App() {
  return <Contador />;
}
```
@ Van 0SumarVaciar
@ await click("Sumar"); await click("Sumar"); | Van 2SumarVaciar
@ await click("Sumar"); await click("Vaciar"); | Van 0SumarVaciar

? ¿Qué otro caso probarías?
+ Que `Vaciar` esté desactivado cuando va en 0
- Que `useState` funcione | Eso ya lo prueba React.
- Que el botón sea verde | El color cambia a menudo, y no es lo que hace el componente.
= Prueba lo que tú escribiste, en los bordes, y con las palabras de quien lo usa.

## La red, de mentira
Un test no llama al servidor de verdad: sería lento, y fallaría cuando el servidor falle. Se le da una respuesta preparada.

Prueba las tres situaciones: cargando, con datos y con error. La última es la que nadie mira.

```jsx fijo
test("avisa si no hay conexión", async () => {
  vi.stubGlobal("fetch", vi.fn()
    .mockRejectedValue(new Error("sin red")));

  render(<Pedidos />);

  expect(screen.getByText("Cargando…")).toBeVisible();
  expect(await screen.findByText("No se pudo cargar"))
    .toBeVisible();
});
```

? ¿Qué diferencia hay entre `getByText` y `findByText`?
+ `find` espera a que aparezca; `get` tiene que encontrarlo ya
- Ninguna | Con `get`, el mensaje de error todavía no estaría.
- `find` busca en toda la página | Las dos buscan en lo mismo.
= Y `queryByText` devuelve `null` si no está: sirve para comprobar que algo no aparece.

## Error típico: probar cómo está hecho
Un test que comprueba el nombre de una variable o cuántas veces se llamó una función falla al reordenar el código, aunque todo siga funcionando.

Lo mismo con las instantáneas gigantes: nadie las lee, y se aceptan sin mirar.

```jsx fijo
// se rompe si cambias useState por useReducer
expect(componente.state.items.length).toBe(1);

// sigue sirviendo aunque cambies todo por dentro
expect(screen.getAllByRole("listitem"))
  .toHaveLength(1);

// una foto de 400 líneas: ¿qué comprueba?
expect(container).toMatchSnapshot();
```

? Cambias el código por dentro, la app funciona igual y fallan 30 tests. ¿Qué te dice?
+ Que los tests miraban cómo está hecho, y no qué hace
- Que el cambio está mal | La app funciona igual: el problema son los tests.
- Que hay que volver a tomar las fotos | Es taparlo hasta la próxima.
= Un buen test falla cuando algo se rompe para quien usa la app, y solo entonces.
