## Sacar la lógica fuera
Los hooks personalizados extraen la lógica a una función que usa otros hooks, permitiendo nombrar una idea y reutilizarla sin copiar código. Así, el estado y la funcionalidad quedan encapsulados y son fáciles de compartir.

En el ejemplo se define `useInterruptor` que usa `useState` para manejar un booleano y devuelve `[activo, cambiar]`. `App` llama a ese hook y usa `abierto` y `cambiar` en un botón y un párrafo condicional.

Recuerda siempre invocar el hook al nivel superior del componente; no lo coloques dentro de condicionales ni bucles para que React mantenga el orden de llamadas.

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
Este hook combina estado y efecto para retrasar una actualización, evitando ejecuciones innecesarias mientras el usuario escribe. Es útil para búsquedas o validaciones que no deben dispararse en cada tecla.

`useEspera` recibe `valor` y `ms`. Usa `useState` para almacenar `listo` y `useEffect` crea un `setTimeout` que actualiza `listo` tras el retraso. La función de limpieza con `clearTimeout` evita que timers antiguos afecten al nuevo estado.

No olvides incluir la función de limpieza en `useEffect`; sin ella, los temporizadores pendientes seguirán ejecutándose y pueden producir actualizaciones inesperadas.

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
Las reglas de los hooks indican que siempre se llaman en el mismo orden y solo desde componentes o otros hooks. No deben estar dentro de `if`, bucles o después de un `return`.

En el código, los dos `useState` están al inicio de `App`. Después, se usan condicionales para decidir qué renderizar, pero nunca se llama a un hook dentro de esas condiciones, cumpliendo la regla.

Un error típico es colocar un hook dentro de una rama condicional; si la rama cambia, el orden de los hooks varía y React pierde la referencia al estado correspondiente.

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
No conviertas funciones normales en hooks si no usan ningún hook interno; deben llamarse sin el prefijo `use`. Además, no crees hooks prematuramente solo por comodidad, espera a que la lógica sea reutilizable.

En el ejemplo, `formatear` es una función pura que no usa hooks, por eso no lleva `use`. `useCantidad` sí usa `useState`, por lo que es un hook que devuelve el valor y una función para incrementarlo.

Evita nombrar funciones sin hooks como `useAlgo`, ya que confunde al lector y al linter. Y no extraigas un hook innecesario; si la lógica no se repite, mantenla como función simple.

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
