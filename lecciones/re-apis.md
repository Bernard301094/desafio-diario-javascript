## Pedir datos al aparecer
Para que un componente solicite datos al mostrarse, se coloca la llamada dentro de un `useEffect` con un array vacío. Así la función de efecto se ejecuta solo una vez, cuando el componente monta. La función del efecto no puede ser `async`; en su lugar se crea una función interna `async` y se invoca. En el ejemplo se usa `mockFetch` que simula la red y devuelve un objeto con `body` y `delay`.

En el código se llama a `mockFetch` con una función que devuelve un objeto con `body: { nombre: "Ana", ciudad: "Lima" }` y un `delay` llamado `espera`. La respuesta se guarda en el estado del componente, lo que permite mostrar los datos una vez que llegan.

Evita colocar `fetch` directamente dentro del cuerpo del componente, ya que se ejecutaría en cada render, provocando peticiones repetidas y posibles fugas de memoria. Usa siempre `useEffect` para controlar el ciclo de vida de la llamada.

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
Una petición puede estar en tres estados: cargando, con datos o con error. Es importante mantenerlos en un solo estado para que el componente no esté simultáneamente en dos de ellos. En el ejemplo se muestra cómo comprobar `r.ok` porque `fetch` no lanza una excepción cuando el servidor devuelve 404 o 500. El código simula una respuesta con `status: 500` y `body: null` para ilustrar este caso.

Al usar `r.ok` se determina si la respuesta fue exitosa; si no lo es, se lanza un error que se captura y se muestra al usuario. Así el componente puede cambiar su UI según el estado actual.

Un error común es confiar solo en la promesa y no verificar `r.ok`. Así, una respuesta 404 se trataría como éxito y el componente intentaría usar datos inexistentes, generando errores de ejecución.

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
Cuando el componente cambia lo que solicita antes de que la respuesta anterior llegue, la respuesta antigua puede llegar después y sobrescribir los datos nuevos. Para evitarlo, se marca la petición anterior como vencida en la limpieza del efecto. El ejemplo muestra un `mockFetch` que devuelve un cuerpo con `texto: "Detalle de " + url.at(-1)` y un `delay` mayor cuando la URL termina en "A".

La función de limpieza del `useEffect` se ejecuta antes de la próxima ejecución o cuando el componente desmonta. Al marcar la petición como vencida, cualquier respuesta que llegue después se ignora, asegurando que solo los datos más recientes se usen.

Los principiantes a menudo olvidan limpiar la petición, lo que lleva a que datos antiguos aparezcan en la UI. Asegúrate siempre de devolver una función de limpieza que invalide la respuesta pendiente.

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
Un error típico es colocar `fetch` directamente dentro del cuerpo del componente. Cada vez que el componente re‑renderiza, se dispara otra petición, creando un bucle infinito de peticiones y renders. El ejemplo usa una variable `veces` que incrementa en cada llamada, demostrando el problema.

Al usar `useEffect` con dependencias adecuadas, la petición solo se hace cuando realmente cambia la dependencia (por ejemplo, una prop). Así se evita el bucle y el componente solo se renderiza cuando los datos cambian.

Evita usar `fetch` sin `useEffect`. Si necesitas datos cada vez que cambie una prop, incluye esa prop en el array de dependencias del efecto para que la llamada se vuelva a ejecutar solo cuando sea necesario.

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
