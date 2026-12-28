## Sacar la lógica fuera
Un hook propio es una función que usa otros hooks. Sirve para darle nombre a una idea y reutilizarla, sin copiar estado y efectos de un componente a otro.

Su nombre empieza por `use`: así React y tu editor saben que hay que respetar sus reglas.

```jsx
import { useState } from "react";

function useInterruptor(inicial = false) {
  const [activo, setActivo] = useState(inicial);
  const cambiar = () => setActivo(a => !a);
  return [activo, cambiar];
}

function App() {
  const [abierto, cambiar] = useInterruptor();
  return (
    <>
      <button onClick={cambiar}>
        {abierto ? "Cerrar" : "Abrir"}
      </button>
      {abierto && <p>Contenido</p>}
    </>
  );
}
```
@ Abrir
@ await click("Abrir"); | CerrarContenido

?? Dos componentes usan `useInterruptor`. ¿Comparten el valor?
+ No, cada uno tiene su propio estado
- Sí, es el mismo hook | Se comparte la receta, no el plato.
- Solo si están en el mismo archivo | El lugar no influye: cada llamada crea su estado.
= Para compartir el valor, súbelo a un padre común o usa contexto.

## Un hook con efecto
Aquí es donde más se nota: el estado, el efecto y su limpieza viajan juntos. Quien lo usa escribe una línea y no puede olvidarse de limpiar.

Este avisa del valor solo cuando la persona deja de escribir. Es ideal para no pedir datos con cada letra.

```jsx
import { useEffect, useState } from "react";

function useEspera(valor, ms) {
  const [listo, setListo] = useState(valor);
  useEffect(() => {
    const id = setTimeout(() => setListo(valor), ms);
    return () => clearTimeout(id);
  }, [valor, ms]);
  return listo;
}

function App() {
  const [texto, setTexto] = useState("");
  const buscado = useEspera(texto, 400);
  return (
    <>
      <label>
        Buscar
        <input value={texto} onChange={e => setTexto(e.target.value)} />
      </label>
      <p>Buscando: {buscado || "nada"}</p>
    </>
  );
}
```
@ BuscarBuscando: nada
@ await type("Buscar", "pan"); | BuscarBuscando: nada
@ await type("Buscar", "pan"); await wait(500); | BuscarBuscando: pan

?? ¿Qué pasa si escribes otra letra antes de los 400 ms?
+ Se cancela el temporizador anterior y empieza otro
- Se busca con la primera letra | La limpieza lo cancela antes de que llegue.
- Se acumulan dos búsquedas | Eso pasaría sin la función de limpieza.
= React limpia el efecto anterior antes de repetirlo. Eso es todo el truco.

## Las dos reglas
Los hooks se llaman siempre, en el mismo orden, y solo desde un componente u otro hook. Nada de ponerlos dentro de un `if`, un bucle o después de un `return`.

React no conoce sus nombres: sabe cuál es cuál por el orden en que los llamas.

```jsx
import { useState } from "react";

function App() {
  // Los hooks, arriba y siempre
  const [visible, setVisible] = useState(false);
  const [n, setN] = useState(0);

  // Las condiciones, después
  if (!visible) {
    return <button onClick={() => setVisible(true)}>Ver</button>;
  }
  return <button onClick={() => setN(n + 1)}>Van {n}</button>;
}
```
@ Ver
@ await click("Ver"); await click("button"); | Van 1

? ¿Cuál de estos rompe las reglas?
+ `if (abierto) { useEffect(…) }`
- `useEffect(() => { if (abierto) … }, [abierto])` | Correcto: el hook se llama siempre y la condición va dentro.
- Llamar a `useState` tres veces seguidas | Puedes llamarlo todas las veces que necesites.
= Mete la condición dentro del efecto, no el efecto dentro de la condición.

## Error típico: un hook para todo
Si una función no usa ningún hook, no la llames `useAlgo`: es una función normal, y así se puede usar en cualquier parte.

Y no saques un hook por si acaso. Espera a repetir la misma lógica, o a que esconder los detalles haga el componente más fácil de leer.

```jsx
import { useState } from "react";

// Función normal: no usa hooks
const formatear = n => "$" + n.toFixed(2);

// Hook: guarda estado
function useCantidad(inicial) {
  const [n, setN] = useState(inicial);
  return { n, mas: () => setN(x => x + 1) };
}

function App() {
  const { n, mas } = useCantidad(1);
  return <button onClick={mas}>{n} x {formatear(n * 2.5)}</button>;
}
```
@ 1 x $2.50
@ await click("button"); | 2 x $5.00

? ¿Cuál merece ser un hook?
+ Saber si hay conexión, con un evento que avisa cuando cambia
- Convertir una fecha en texto | No usa estado ni efectos: es una función.
- Un botón con un color distinto | Eso es un componente.
= Estado más efecto más limpieza: ahí un hook brilla.
