## Llegar a un elemento
React se ocupa de la página, pero a veces necesitas el elemento real: para darle el foco, medirlo o desplazarte hasta él. `useRef` te da una caja donde React lo deja.

El elemento está en `.current`, y solo existe después de dibujar. Úsalo en eventos y efectos.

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
Una ref también guarda cualquier valor entre un dibujo y otro. La diferencia con el estado: cambiarla no redibuja nada.

Es el lugar para lo que la pantalla no muestra, como el identificador de un temporizador.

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
Pregúntate: si este valor cambia, ¿tiene que cambiar la pantalla? Si sí, estado. Si no, ref.

Aquí `toques` cambia de verdad, pero la pantalla no se entera hasta que algo la redibuja.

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
Con la ref podrías escribir `caja.current.textContent = "…"`. No lo hagas: React cree que la página está como él la dejó, y en el siguiente dibujo tu cambio se pierde o choca.

Las refs son para lo que React no hace por ti: foco, medidas, desplazamiento, vídeo.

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
