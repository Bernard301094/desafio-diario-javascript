## Algo que cambia
Una variable normal se pierde cada vez que React vuelve a dibujar. `useState` guarda un valor entre un dibujo y otro, y te da la función para cambiarlo.

Al llamar a esa función, React ejecuta el componente otra vez con el valor nuevo.

```jsx
import { useState } from "react";

function App() {
  const [cuenta, setCuenta] = useState(0);

  return (
    <>
      <p>Llevas {cuenta}</p>
      <button onClick={() => setCuenta(cuenta + 1)}>
        Sumar
      </button>
    </>
  );
}
```
@ Llevas 0Sumar
@ await click("Sumar"); await click("Sumar"); | Llevas 2Sumar

?? ¿Qué pasa si escribes `cuenta++` en lugar de `setCuenta(cuenta + 1)`?
+ La pantalla no cambia
- Funciona igual | React no vigila tus variables: solo se entera por `setCuenta`.
- Suma de dos en dos | Con `const`, además, lanza un error al tocar el botón.
= Sin llamar a la función, React no sabe que hay algo nuevo que dibujar.

## Escribir en un campo
En React, lo habitual es que el estado mande sobre el campo: `value` muestra el estado y `onChange` lo actualiza con cada letra. Se llama campo controlado.

Como siempre sabes qué hay escrito, puedes contarlo, validarlo o borrarlo.

```jsx
import { useState } from "react";

function App() {
  const [texto, setTexto] = useState("");

  return (
    <>
      <label>
        Nombre
        <input value={texto} onChange={e => setTexto(e.target.value)} />
      </label>
      <p>{texto ? `Hola, ${texto}` : "Escribe algo"}</p>
      <button onClick={() => setTexto("")}>Borrar</button>
    </>
  );
}
```
@ NombreEscribe algoBorrar
@ await type("Nombre", "Ana"); | NombreHola, AnaBorrar
@ await type("Nombre", "Ana"); await click("Borrar"); | NombreEscribe algoBorrar

? ¿Qué pasa si pones `value={texto}` y olvidas `onChange`?
+ No se puede escribir: el campo queda fijo
- Se escribe, pero no se guarda | El campo muestra siempre el estado, y nadie lo cambia.
- React agrega `onChange` solo | Solo te avisa en la consola.
= Van juntos: `value` lo muestra y `onChange` lo actualiza.

## Nunca modificar, siempre reemplazar
Con objetos y arrays, crea uno nuevo. Si cambias el que ya tenías, React compara, ve que es el mismo objeto y no dibuja nada.

El patrón: `{ ...anterior, propiedad: nuevo }` y `[...anterior, nuevo]`.

```jsx
import { useState } from "react";

function App() {
  const [perfil, setPerfil] = useState({ nombre: "Ana", nivel: 1 });
  const [notas, setNotas] = useState(["Primera"]);

  return (
    <>
      <p>{perfil.nombre}, nivel {perfil.nivel}</p>
      <button onClick={() => setPerfil({ ...perfil, nivel: perfil.nivel + 1 })}>
        Subir nivel
      </button>
      <p>{notas.join(", ")}</p>
      <button onClick={() => setNotas([...notas, "Otra"])}>
        Agregar nota
      </button>
    </>
  );
}
```
@ Ana, nivel 1Subir nivelPrimeraAgregar nota
@ await click("Subir nivel"); await click("Agregar nota"); | Ana, nivel 2Subir nivelPrimera, OtraAgregar nota

? ¿Qué va en el hueco para que el botón funcione?
```jsx
import { useState } from "react";

function App() {
  const [lista, setLista] = useState(["a"]);
  return (
    <button onClick={() => setLista(____)}>
      {lista.length} letras
    </button>
  );
}
```
@ await click("button"); | 2 letras
+ `[...lista, "b"]`
- `lista.push("b")` | `push` devuelve la cantidad, así que el estado pasaría a ser un número.
- `lista` | Es el mismo array: React no ve ningún cambio.
= Un array nuevo con lo de antes y el elemento que faltaba.

## Error típico: leer el estado justo después
`setCuenta` no cambia `cuenta` en el acto: pide un nuevo dibujo. Dentro de esa misma función, `cuenta` sigue valiendo lo de antes.

Si el valor nuevo depende del anterior, pasa una función: recibe el valor más reciente, no el de este dibujo.

```jsx
import { useState } from "react";

function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);

  function sumarTres() {
    setA(a + 1); setA(a + 1); setA(a + 1);
    setB(n => n + 1); setB(n => n + 1); setB(n => n + 1);
  }

  return (
    <>
      <p>a: {a}</p>
      <p>b: {b}</p>
      <button onClick={sumarTres}>Sumar 3</button>
    </>
  );
}
```
@ a: 0b: 0Sumar 3
@ await click("Sumar 3"); | a: 1b: 3Sumar 3

?? ¿Por qué `a` solo sube 1?
+ Las tres llamadas usan el mismo valor de `a`: piden 0 + 1 tres veces
- React ignora las llamadas repetidas | Las atiende todas; es que todas piden lo mismo.
- Falta esperar con `await` | `setA` no devuelve una promesa.
= `n => n + 1` no dice «pon 1», sino «suma uno a lo que haya».
