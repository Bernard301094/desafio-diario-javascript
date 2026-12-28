## Pedir datos al aparecer
Para cargar algo cuando el componente aparece, haz la petición dentro de un `useEffect` con `[]` y guarda la respuesta en el estado.

La función del efecto no puede ser `async`: crea una dentro y llámala. Aquí la red es de práctica y funciona sin internet.

```js red
mockFetch(() => ({ body: { nombre: "Ana", ciudad: "Lima" }, delay: espera }));
```
```jsx
import { useEffect, useState } from "react";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function cargar() {
      const r = await fetch("/api/usuario");
      setUser(await r.json());
    }
    cargar();
  }, []);

  if (!user) return <p>Cargando…</p>;
  return <p>{user.nombre} vive en {user.ciudad}</p>;
}
```
@ Cargando…
@ await wait(60); | Ana vive en Lima

?? ¿Qué pasaría sin la línea `if (!user)`?
+ Falla: en el primer dibujo `user` es `null`
- Espera a que lleguen los datos | React no espera: dibuja con lo que hay.
- Muestra un espacio vacío | Leer `null.nombre` lanza un error.
= El primer dibujo siempre ocurre antes de que llegue la respuesta. Hay que decidir qué se ve ahí.

## Tres estados, no uno
Una petición puede estar cargando, haber llegado o haber fallado. Guárdalo en un solo estado y no podrás estar en dos a la vez.

Recuerda que `fetch` no falla con un 404 o un 500: comprueba `r.ok`.

```js red
mockFetch(() => ({ status: 500, body: null, delay: espera }));
```
```jsx
import { useEffect, useState } from "react";

function App() {
  const [estado, setEstado] = useState({ tipo: "cargando" });

  useEffect(() => {
    async function cargar() {
      try {
        const r = await fetch("/api/notas");
        if (!r.ok) throw new Error("HTTP " + r.status);
        setEstado({ tipo: "listo", notas: await r.json() });
      } catch (e) {
        setEstado({ tipo: "error", mensaje: e.message });
      }
    }
    cargar();
  }, []);

  if (estado.tipo === "cargando") return <p>Cargando…</p>;
  if (estado.tipo === "error") return <p>Falló: {estado.mensaje}</p>;
  return <p>{estado.notas.length} notas</p>;
}
```
@ Cargando…
@ await wait(60); | Falló: HTTP 500

? ¿Qué ventaja tiene un solo estado frente a `cargando`, `error` y `datos` por separado?
+ No puede haber un error y estar cargando a la vez
- Ocupa menos memoria | La diferencia no importa; importa que no se contradigan.
- Se dibuja una sola vez | Dibuja igual en cada cambio.
= Con tres variables hay ocho combinaciones y solo tres tienen sentido.

## Respuestas que llegan tarde
Si cambia lo que pides antes de que llegue la respuesta anterior, puede llegar la vieja después y pisar a la nueva.

La limpieza del efecto lo resuelve: marca la petición anterior como vencida.

```js red
mockFetch(url => ({ body: { texto: "Detalle de " + url.at(-1) }, delay: url.endsWith("A") ? espera * 4 : espera }));
```
```jsx
import { useEffect, useState } from "react";

function App() {
  const [id, setId] = useState("A");
  const [texto, setTexto] = useState("");

  useEffect(() => {
    let vigente = true;
    setTexto("Cargando…");
    fetch("/api/" + id)
      .then(r => r.json())
      .then(d => { if (vigente) setTexto(d.texto); });
    return () => { vigente = false; };
  }, [id]);

  return (
    <>
      <button onClick={() => setId("A")}>A</button>
      <button onClick={() => setId("B")}>B</button>
      <p>{texto}</p>
    </>
  );
}
```
@ ABCargando…
@ await click("B"); await wait(120); | ABDetalle de B

?? La petición de A tarda más que la de B. Si tocas B enseguida, ¿qué verías sin `vigente`?
+ Primero B y luego A, aunque elegiste B
- Solo B | La respuesta de A llega igual y nadie la detiene.
- Un error | No falla nada, y por eso cuesta tanto descubrirlo.
= Las respuestas no llegan en el orden en que las pides.

## Error típico: pedir en cada dibujo
Un `fetch` escrito directamente en el componente se repite cada vez que dibuja. Y como al llegar cambia el estado, dibuja otra vez: un bucle de peticiones.

En una app real, una librería como TanStack Query se ocupa de esto, de guardar lo ya pedido y de reintentar. Entender el efecto te ayuda a entender qué hace por ti.

```js red
let veces = 0;
mockFetch(() => ({ body: ++veces, delay: espera }));
```
```jsx
import { useEffect, useState } from "react";

function App() {
  const [veces, setVeces] = useState(0);
  const [n, setN] = useState(0);

  useEffect(() => {
    fetch("/api/contar").then(r => r.json()).then(setVeces);
  }, []); // sin esto, una petición por cada dibujo

  return (
    <>
      <p>Peticiones: {veces}</p>
      <button onClick={() => setN(n + 1)}>Dibujar otra vez ({n})</button>
    </>
  );
}
```
@ await wait(60); await click("button"); await wait(60); | Peticiones: 1Dibujar otra vez (1)

? Quieres guardar un formulario al tocar «Enviar». ¿Dónde va el `fetch`?
+ En la función del evento
- En un `useEffect` que mire los campos | Se enviaría al escribir, sin que nadie lo pida.
- En el cuerpo del componente | Se enviaría en cada dibujo.
= Los efectos son para lo que pasa por estar en pantalla. Lo que pasa por un clic va en el clic.
