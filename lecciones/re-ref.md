## Llegar a un elemento
Imagina que React es un director de orquesta que gestiona la música, pero a veces necesitas tocar un instrumento específico tú mismo. useRef te da un acceso directo a ese elemento real en la página, permitiendo acciones físicas como enfocar un campo o medir su tamaño.

En el código, creamos `const campo = useRef(null)` y lo conectamos al input con `ref={campo}`. Cuando pulsas el botón, ejecutas `campo.current.focus()`. Esto funciona porque `.current` contiene la referencia al elemento HTML real, disponible solo después de que React ha dibujado la interfaz.

Evita leer o modificar `.current` directamente dentro del cuerpo del componente. Espera a un evento de clic o a un efecto para interactuar con el elemento, ya que al iniciar el componente la referencia aún es nula y no existe en el DOM.

```jsx
import { useRef } from "react";

function App() {
  const campo = useRef(null);

  return (
    <>
      <label>Nombre <input ref={campo} /></label>
      <button onClick={() => campo.current.focus()}>
        Ir al campo
      </button>
    </>
  );
}
```
@ Nombre Ir al campo
@ await click("Ir al campo"); return String(focused("input")); | true

?? ¿Qué vale `campo.current` mientras el componente se dibuja por primera vez?
+ `null`
- El elemento `input` | Todavía no existe: React lo crea al terminar.
- `undefined` | Empieza con lo que le diste a `useRef`.
= Por eso se usa después: en un clic o en un efecto.

## Recordar sin dibujar
A veces necesitas guardar información que no se muestra en pantalla, como el ID de un temporizador. useRef es ideal para esto porque guarda el valor entre dibujos sin provocar un redibujado, a diferencia del estado que siempre actualiza la vista.

Aquí, `reloj.current` almacena el identificador del `setInterval`. Al pulsar Empezar, guardamos ese ID. Al pulsar Parar, usamos `clearInterval(reloj.current)` para detenerlo. Como cambiar la ref no dispara un nuevo render, la interfaz solo cambia cuando el contador `s` se actualiza mediante `setS`.

No uses useRef para datos que deban reflejarse inmediatamente en la UI. Si el usuario necesita ver el cambio al instante, debes usar `useState`. Las refs son perfectas para datos técnicos o temporales que la pantalla no debe mostrar directamente.

```jsx
import { useRef, useState } from "react";

function App() {
  const [s, setS] = useState(0);
  const reloj = useRef(null);

  function empezar() {
    if (reloj.current) return;
    reloj.current = setInterval(() => setS(x => x + 1), 200);
  }
  function parar() {
    clearInterval(reloj.current);
    reloj.current = null;
  }

  return (
    <>
      <p>{s > 0 ? "En marcha" : "Quieto"}</p>
      <button onClick={empezar}>Empezar</button>
      <button onClick={parar}>Parar</button>
    </>
  );
}
```
@ QuietoEmpezarParar
@ await click("Empezar"); await wait(300); await click("Parar"); return activeTimers() + " activos"; | 0 activos

?? ¿Por qué no guardar el identificador en una variable normal del componente?
+ Se pierde en cada dibujo, y ya no podrías parar el reloj
- Funcionaría igual | Cada dibujo ejecuta la función de nuevo y crea otra variable.
- Porque React no permite variables | Las permite; simplemente no duran.
= La ref es la misma caja en todos los dibujos.

## Estado o ref
La regla de oro es simple: si el cambio de valor debe actualizar la pantalla, usa estado. Si el cambio es interno y no afecta a lo que el usuario ve, usa una ref. Esto evita renders innecesarios y mejora el rendimiento.

En este ejemplo, `toques.current` guarda el número de clics, pero la pantalla no se actualiza sola. Necesitas pulsar el botón Actualizar, que invoca `dibujar(n => n + 1)`, para forzar un nuevo render y ver el valor actualizado en el párrafo.

Un error común es pensar que cambiar una ref actualiza la vista automáticamente. Recuerda que las refs son invisibles para el motor de renderizado de React. Si olvidas forzar el dibujo, el usuario verá un valor desactualizado.

```jsx
import { useRef, useState } from "react";

function App() {
  const toques = useRef(0);
  const [, dibujar] = useState(0);

  return (
    <>
      <p>Toques: {toques.current}</p>
      <button onClick={() => { toques.current++; }}>
        Tocar
      </button>
      <button onClick={() => dibujar(n => n + 1)}>
        Actualizar
      </button>
    </>
  );
}
```
@ Toques: 0TocarActualizar
@ await click("Tocar"); await click("Tocar"); | Toques: 0TocarActualizar
@ await click("Tocar"); await click("Tocar"); await click("Actualizar"); | Toques: 2TocarActualizar

? ¿Dónde guardarías el texto que se está escribiendo en un buscador que filtra al instante?
+ En el estado
- En una ref | La lista no se actualizaría mientras escribes.
- En una variable fuera del componente | La compartirían todos los buscadores, y tampoco redibuja.
= Se ve en la pantalla, así que es estado.

## Error típico: manejar la página a mano
React gestiona el contenido de la página, así que si editas el DOM a mano, React se confundirá en el siguiente dibujo y puede borrar tus cambios. Usa refs solo para lo que React no puede hacer: controlar el foco, medir elementos o desplazar la vista.

En este caso, no editamos el texto manualmente. En cambio, usamos `final.current.scrollIntoView()` dentro de un `useEffect` que depende de `mensajes`. Cada vez que se añade un mensaje, React dibuja la lista y el efecto desplaza la pantalla suavemente hasta el final.

Nunca escribas `elemento.textContent = 'nuevo'` directamente. Deja que React gestione el contenido mediante el estado y usa las refs únicamente para interacciones físicas con el navegador, como el scroll o el foco.

```jsx
import { useEffect, useRef, useState } from "react";

function App() {
  const [mensajes, setMensajes] = useState(["Hola"]);
  const final = useRef(null);

  useEffect(() => {
    final.current.scrollIntoView({ block: "nearest" });
  }, [mensajes]);

  return (
    <>
      <button onClick={() => setMensajes([...mensajes, "Otro"])}>
        Nuevo
      </button>
      {mensajes.map((m, i) => <p key={i}>{m}</p>)}
      <span ref={final} />
    </>
  );
}
```
@ NuevoHola
@ await click("Nuevo"); | NuevoHolaOtro

? ¿Para cuál de estos usarías una ref?
+ Reproducir o pausar un vídeo
- Mostrar un mensaje de error | Es contenido: estado y JSX.
- Cambiar el color de un botón | Con una clase o un estilo que dependa del estado.
= `video.current.play()` es una orden, no algo que se describa en el JSX.
