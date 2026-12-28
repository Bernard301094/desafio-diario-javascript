## Una página que llega hecha
Una app de React normal manda un HTML vacío y arma todo en el navegador. Con un teléfono lento, se ve una pantalla en blanco.

Como un componente solo devuelve una descripción, también se puede convertir en texto en el servidor. Esta función hace lo esencial.

```jsx
function aTexto(e) {
  if (e == null || e === false) return "";
  if (typeof e !== "object") return String(e);
  if (Array.isArray(e)) return e.map(aTexto).join("");
  if (typeof e.type === "function") return aTexto(e.type(e.props));
  const { children } = e.props;
  return `<${e.type}>${aTexto(children)}</${e.type}>`;
}

function Saludo({ nombre }) {
  return <h1>Hola, {nombre}</h1>;
}
function App() {
  return <code>{aTexto(<main><Saludo nombre="Ana" /></main>)}</code>;
}
```
@ <main><h1>Hola, Ana</h1></main>

? ¿Qué se pierde al convertirlo en texto?
+ Los eventos: el botón se ve, pero todavía no hace nada
- Los estilos | Las clases van en el HTML como siempre.
- Los datos | Van escritos en el texto: por eso se ve al instante.
= La función de verdad es `renderToString`, de `react-dom/server`. También cuida que un dato no pueda meter HTML.

## Darle vida
El navegador muestra el HTML y descarga el JavaScript. React ejecuta los componentes, comprueba que coincidan con lo que ya está y conecta los eventos. Se llama hidratar.

```jsx fijo
// servidor.jsx
import { renderToString } from "react-dom/server";
const html = renderToString(<App pedidos={pedidos} />);
res.end(`<!doctype html>
  <div id="root">${html}</div>
  <script type="module" src="/cliente.js"></script>`);

// cliente.jsx
import { hydrateRoot } from "react-dom/client";
hydrateRoot(document.getElementById("root"),
  <App pedidos={pedidos} />);
```

? ¿Qué pasa entre que se ve la página y se hidrata?
+ Se puede leer, pero los botones no responden
- No se ve nada | Verla antes es la ventaja.
- Los datos están viejos | Son los mismos que usó el servidor.
= Por eso importa cuánto JavaScript envías: hasta que llega, la página es una foto.

## Lo mismo en los dos lados
Si el servidor dibuja una cosa y el navegador otra, React avisa y vuelve a armar esa parte. Pasa con la hora, con `Math.random()` y con todo lo que solo existe en el navegador.

Lo que depende del navegador se pone después de aparecer, en un efecto.

```jsx
import { useEffect, useState } from "react";

function App() {
  const [idioma, setIdioma] = useState(null);
  useEffect(() => {
    setIdioma(navigator.language ? "conocido" : "no se sabe");
  }, []);
  return <p>Idioma: {idioma ?? "…"}</p>;
}
```
@ Idioma: conocido

? ¿Por qué no usar `if (typeof window !== "undefined")` al dibujar?
+ Daría un resultado en el servidor y otro en el navegador
- Porque `window` siempre existe | En el servidor no existe.
- Porque es más lento | El problema es que no coincidan.
= Los efectos no se ejecutan en el servidor: es el lugar para lo que es solo del navegador.

## Componentes que se quedan en el servidor
Con herramientas como Next.js, un componente puede ejecutarse solo en el servidor. Puede leer la base de datos directamente, y su código nunca viaja al teléfono.

Los que tienen estado o eventos llevan `"use client"` al principio del archivo.

```jsx fijo
// app/pedidos/page.jsx: corre en el servidor
export default async function Pagina() {
  const pedidos = await base.query(
    "SELECT id, cliente FROM pedidos");
  return (
    <ul>
      {pedidos.map(p => (
        <li key={p.id}>
          {p.cliente} <Boton id={p.id} />
        </li>
      ))}
    </ul>
  );
}

// Boton.jsx
"use client";
export function Boton({ id }) { /* onClick, useState */ }
```

? ¿Cuál necesita `"use client"`?
+ Un buscador que filtra mientras escribes
- El texto de un artículo | Solo muestra: puede quedarse en el servidor.
- Una lista que viene de la base | Es lo ideal para el servidor.
= Empieza todo en el servidor y marca solo las piezas que responden a la persona.

## Error típico: servidor para todo
Dibujar en el servidor agrega un programa que mantener, y no siempre hace falta. Esta app, por ejemplo, funciona sin conexión: todo ocurre en el teléfono.

Vale la pena si la página tiene que aparecer en los buscadores o abrir muy rápido la primera vez.

```bash fijo
# solo en el navegador: rápido de armar
npm create vite@latest mi-app -- --template react

# con servidor, rutas y datos
npx create-next-app@latest mi-tienda
```

? ¿Cuál conviene para el panel interno de un depósito?
+ Vite: nadie llega desde un buscador, y se usa todo el día
- Next.js, porque es más nuevo | Que sea más nuevo no resuelve ningún problema del panel.
- Ninguno: React no sirve para paneles | Es uno de sus usos más comunes.
= Elige por lo que necesita la persona que lo usa, y no por lo que esté de moda.
