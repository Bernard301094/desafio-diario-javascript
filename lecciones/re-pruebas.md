## Qué conviene probar
La lógica sin pantalla es la más barata de probar. Cuando extraes funciones como reductores o validaciones, no necesitas renderizar nada. Simplemente llamas a la función con parámetros de prueba y comparas el resultado con lo esperado.

En el ejemplo, `reductor` recibe un array y una acción. Se prueban cuatro casos: agregar, quitar, no modificar y ignorar acciones desconocidas. La función `probar` compara la salida con el valor esperado y muestra un ✔ o ✗.

Evita usar `JSON.stringify` para comparar objetos complejos; si los objetos contienen funciones o fechas, el resultado puede ser falso aunque la lógica sea correcta. Usa una librería de aserción que compruebe la estructura de forma profunda.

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
Para componentes, Testing Library simula la búsqueda de elementos como lo haría un usuario. Se busca por texto o rol y se interactúa con ellos, luego se verifica lo que se muestra.

En el test de `Contador`, se renderiza el componente, se busca el botón con nombre "Sumar" y se hace click. Luego se comprueba que el texto "Van 1" sea visible. No se inspecciona el estado interno ni la función de actualización.

Un error común es usar `getByText` antes de que el componente haya actualizado el DOM. Usa `await` con `findByText` o `waitFor` para esperar la aparición del elemento.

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
Se muestra una forma simple de crear un mini laboratorio sin librerías externas. Se define un componente `Contador` con estado y botones, y se expone en `App` para que las pruebas lo puedan renderizar.

El código muestra cómo usar `useState` para mantener el contador y cómo habilitar o deshabilitar el botón "Vaciar" según el valor. Al renderizar `App`, el DOM contiene los elementos que las pruebas buscarán.

Asegúrate de que los textos de los botones coincidan exactamente con los que usarás en las pruebas; cualquier diferencia de mayúsculas o espacios hará que `getByRole` falle.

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
Los tests no deben hacer peticiones reales a la red. Se sustituye `fetch` por una función simulada que devuelve una respuesta preparada o un error. Se prueban los estados de carga, éxito y fallo.

El test sustituye `fetch` con `vi.stubGlobal` y simula una falla. Luego se verifica que el mensaje de carga sea visible y que, al encontrar la palabra "No se pudo cargar", el componente muestre el error.

Un error típico es olvidar limpiar el stub después del test, lo que puede afectar a pruebas posteriores. Usa `vi.unstubAllGlobals()` en un `afterEach` para evitar efectos colaterales.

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
Probar detalles internos, como el nombre de una variable o cuántas veces se llamó una función, crea pruebas frágiles. Si el código cambia, las pruebas fallarán aunque el comportamiento externo sea correcto.

En los ejemplos, se comprueba la longitud del estado interno, el número de elementos en la lista y se usa una instantánea gigante. Estas pruebas no aportan valor real y pueden pasar desapercibidas cuando el código se refactoriza.

En lugar de eso, enfócate en los resultados visibles: el texto que el usuario ve y las interacciones que puede realizar. Así las pruebas permanecen estables y útiles a largo plazo.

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
