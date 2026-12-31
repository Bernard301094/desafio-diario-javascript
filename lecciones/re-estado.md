## Algo que cambia
Una variable normal desaparece cuando React vuelve a dibujar, como si cerraras la puerta y perdieras lo que había dentro. `useState` actúa como una caja fuerte que guarda el valor entre cada dibujo y te entrega una función para cambiarlo. Cada vez que llamas a esa función, React vuelve a ejecutar el componente con el nuevo número, por eso ves el contador subir.

En el ejemplo importamos `useState` y declaramos `const [cuenta, setCuenta] = useState(0)`. `cuenta` empieza en 0 y `setCuenta` es la función que lo actualiza. El botón tiene `onClick={() => setCuenta(cuenta + 1)}`; al pulsar, se suma 1 y React renderiza de nuevo mostrando el nuevo valor en `<p>Llevas {cuenta}</p>`.

Consejo: nunca modifiques directamente `cuenta`; siempre usa `setCuenta`. Un error típico es intentar hacer `cuenta = cuenta + 1`, lo cual no dispara una nueva renderización y el UI no cambia.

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
En un formulario, necesitas que el UI refleje exactamente lo que el usuario escribe. Un campo controlado usa `value` para mostrar el estado y `onChange` para actualizarlo, como si el input fuera un espejo que siempre muestra el último valor guardado.

El código declara `const [texto, setTexto] = useState("")`. El `<input>` tiene `value={texto}` y `onChange={e => setTexto(e.target.value)}`; cada tecla dispara `onChange`, actualiza `texto` y React vuelve a dibujar, mostrando el saludo o el mensaje “Escribe algo”. El botón `Borrar` llama `setTexto("")` para limpiar el campo.

Error frecuente: olvidar el `value` y usar solo `defaultValue`. El input dejaría de estar sincronizado con el estado y perderías la posibilidad de validar o resetear el contenido desde el componente.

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
Los objetos y arrays en JavaScript son referencias; si modificas la misma referencia, React piensa que nada cambió y no vuelve a dibujar. Por eso siempre debes crear una nueva copia y reemplazarla, como si entregaras una hoja nueva en vez de tachar la anterior.

En el ejemplo `setPerfil({ ...perfil, nivel: perfil.nivel + 1 })` usa el spread `...` para copiar todas las propiedades y cambiar solo `nivel`. Para el array, `setNotas([...notas, "Otra"])` crea una nueva lista añadiendo el nuevo elemento. Cada llamada produce un nuevo objeto/array y React actualiza la UI.

Truco: usa siempre el operador spread o funciones como `map`/`filter` para generar nuevas estructuras. Un error común es hacer `perfil.nivel++` y luego `setPerfil(perfil)`, lo que mantiene la misma referencia y no dispara render.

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
`setCuenta` no actualiza `cuenta` de inmediato; la actualización se programa para el próximo render. Es como pedirle a un camarero que traiga la cuenta: no la tienes en la mesa hasta que vuelva. Por eso, leer `cuenta` justo después de `setCuenta` sigue dando el valor viejo.

En el código, `sumarTres` llama tres veces `setA(a + 1)`. Como `a` no cambia entre esas llamadas, el resultado es solo `a + 1`. En cambio, `setB(n => n + 1)` usa la forma funcional: la función recibe el valor más reciente, por lo que tres llamadas incrementan `b` en 3. Así evitamos la pérdida de actualizaciones.

Recomendación: cuando el nuevo estado depende del anterior, siempre usa la versión funcional `setX(prev => ...)`. Evita la tentación de escribir `setX(x + 1)` varias veces seguidas; eso solo usa el valor del render actual.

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
