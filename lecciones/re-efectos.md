## Hacer algo después de dibujar
El efecto actúa como un asistente que interviene después de que la pantalla ya está lista, similar a un camarero que sirve la comida una vez que la mesa está puesta. Sirve para tocar cosas que React no controla directamente, como el título del documento o un temporizador. Usa `useEffect` para separar esa lógica del cálculo de la UI y evitar interferencias.

En el ejemplo se declara `const [n, setN] = useState(0)`. Cada vez que el botón incrementa `n`, el efecto `useEffect(()=>{ document.title = `Van ${n}`; console.log("Título:", document.title); }, [n]);` se ejecuta porque `n` está en la lista de dependencias. Así el título del navegador refleja el número actual.

Consejo: nunca olvides incluir en la lista todas las variables que usas dentro del efecto; si falta alguna, el efecto trabajará con valores obsoletos y generarás bugs difíciles de detectar.

```jsx
import { useEffect, useState } from "react";

function App() {
  const [n, setN] = useState(0);

  useEffect(() => {
    document.title = `Van ${n}`;
    console.log("Título:", document.title);
  }, [n]);

  return <button onClick={() => setN(n + 1)}>Sumar ({n})</button>;
}
```
@ Sumar (0)
@ await click("button"); | Sumar (1)

? ¿Cuál de estos necesita un efecto?
+ Conectarse a un chat mientras el componente está en pantalla
- Sumar los precios de un carrito | Es una cuenta: se hace al dibujar.
- Responder a un clic | Para eso está la función del evento.
= Un efecto sincroniza con algo externo. Para lo demás hay formas más simples.

## La lista de dependencias
La lista de dependencias es como una lista de control que le dice al efecto cuándo volver a actuar. Si la lista está vacía (`[]`), el efecto se ejecuta una sola vez al montar el componente, como una configuración inicial. Si la omites, el efecto se lanza después de cada render, lo que suele ser innecesario y costoso.

En el código se crean dos estados `a` y `b`. El primer `useEffect(()=>{ console.log("al aparecer"); }, []);` se muestra solo una vez. El segundo `useEffect(()=>{ console.log("cambió a:", a); }, [a]);` se dispara únicamente cuando `a` cambia, aunque `b` también exista. Los botones modifican cada estado por separado.

Error común: poner una dependencia que nunca cambia o, al contrario, olvidar una que sí cambia. Revisa siempre qué variables usas dentro del efecto y añádelas a la lista para que el comportamiento sea predecible.

```jsx
import { useEffect, useState } from "react";

function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);

  useEffect(() => { console.log("al aparecer"); }, []);
  useEffect(() => { console.log("cambió a:", a); }, [a]);

  return (
    <>
      <button onClick={() => setA(a + 1)}>a: {a}</button>
      <button onClick={() => setB(b + 1)}>b: {b}</button>
    </>
  );
}
```
@ a: 0b: 0
@ await click("b: 0"); | a: 0b: 1

?? Al tocar el botón `b`, ¿qué se imprime?
+ Nada
- `cambió a: 0` | Ese efecto depende de `a`, que no cambió.
- `al aparecer` | Con `[]` corre solo la primera vez.
= El componente se dibujó otra vez, pero ninguna dependencia era distinta. Compruébalo en el ejemplo.

## Limpiar al salir
Cuando un efecto crea algo que permanece activo (un temporizador, una suscripción, etc.), necesita una forma de apagarlo antes de volver a ejecutarse o al desmontarse. `useEffect` permite devolver una función de limpieza que React llamará automáticamente.

En el ejemplo `Reloj` crea un intervalo con `setInterval` que actualiza el contador cada segundo. El efecto devuelve `()=> clearInterval(id)`, que elimina el intervalo cuando el componente desaparece o antes de crear uno nuevo. El botón controla la visibilidad del reloj mediante `visible`.

Tip: nunca dejes intervalos o suscripciones sin limpiar; de lo contrario seguirán consumiendo recursos aunque el componente ya no esté en pantalla, lo que provoca fugas de memoria y comportamientos inesperados.

```jsx
import { useEffect, useState } from "react";

function Reloj() {
  const [s, setS] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setS(x => x + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>{s} segundos</p>;
}

function App() {
  const [visible, setVisible] = useState(true);
  return (
    <>
      <button onClick={() => setVisible(!visible)}>
        {visible ? "Ocultar" : "Mostrar"}
      </button>
      {visible && <Reloj />}
    </>
  );
}
```
@ Ocultar0 segundos
@ await click("Ocultar"); | Mostrar

?? ¿Por qué usa `setS(x => x + 1)` y no `setS(s + 1)`?
+ El efecto corrió una vez y recuerda el `s` de aquel momento: siempre 0
- Porque es más rápido | La velocidad es la misma; cambia el resultado.
- Porque `s` no existe dentro del efecto | Existe, pero es la de cuando se creó.
= Con `s + 1` se quedaría en 1 para siempre. La función recibe el valor actual.

## Error típico: el efecto que sobra
A veces se intenta usar `useEffect` para calcular un valor que depende de otro estado, pero eso es redundante porque React ya puede hacerlo durante el render. Es como esperar a que el camarero vuelva a servir para cambiar la receta que ya sabes preparar.

El código muestra `precio` y calcula `total = precio * 1.21` directamente en el render, sin usar `useState` ni `useEffect`. Cada vez que `precio` cambia, `total` se recalcula automáticamente, evitando un efecto extra que solo duplicaría trabajo.

Consejo: usa `useEffect` solo para efectos secundarios, no para derivar datos. Si necesitas memoizar cálculos costosos, considera `useMemo`, pero para simples operaciones matemáticas basta con calcularlas en el cuerpo del componente.

```jsx
import { useState } from "react";

function App() {
  const [precio, setPrecio] = useState(100);

  // Sobra: useState para el total y un useEffect
  // que lo actualice cuando cambia el precio.
  const total = precio * 1.21;

  return (
    <>
      <p>Total: ${total.toFixed(2)}</p>
      <button onClick={() => setPrecio(precio + 50)}>+50</button>
    </>
  );
}
```
@ Total: $121.00+50
@ await click("+50"); | Total: $181.50+50

? ¿Qué provoca un efecto sin lista de dependencias que llama a `setN(n + 1)`?
+ Un bucle: dibuja, cambia el estado, dibuja otra vez…
- Suma 1 una sola vez | Eso sería con `[]`.
- Nada, React lo impide | Lo corta después de muchas vueltas, con un error.
= Cada dibujo dispara el efecto y cada efecto pide otro dibujo.
