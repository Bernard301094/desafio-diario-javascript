## Hacer algo después de dibujar
Un componente solo debería calcular qué se ve. Si necesitas tocar algo de fuera de React, como el título de la página, un temporizador o la red, usa `useEffect`.

React dibuja primero y ejecuta el efecto después.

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
El segundo argumento dice cuándo repetir el efecto: solo si cambió alguno de esos valores. Con `[]` corre una sola vez, al aparecer. Sin lista, después de cada dibujo.

No es una lista de deseos: va todo lo que el efecto usa y puede cambiar.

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
Si el efecto deja algo encendido, devuelve una función que lo apague. React la llama antes de repetir el efecto y cuando el componente desaparece.

Un temporizador sin limpiar sigue corriendo aunque nadie lo vea, y se acumulan.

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
Si un efecto solo mira un estado para cambiar otro, casi seguro sobra: dibuja una vez con datos viejos, corre, y dibuja otra vez.

Calcula durante el dibujo. Menos código, menos pasos y nada que sincronizar.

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
