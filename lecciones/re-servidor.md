## Una página que llega hecha
Imagina que el servidor envía una foto de la página ya terminada. En lugar de mandar un lienzo en blanco, envía el texto y la estructura lista. Así, el usuario ve contenido de inmediato, incluso si su conexión es lenta o su procesador es básico.

La función `aTexto` recorre el árbol de componentes. Si recibe un componente como `Saludo`, llama a su función interna para obtener el resultado. Luego, construye una cadena de caracteres con las etiquetas HTML, como `<h1>Hola, Ana</h1>`, simulando lo que vería el navegador.

No intentes usar `document` o `window` dentro de esta función. Al ejecutarse en el servidor, no existe el entorno del navegador. Si necesitas datos dinámicos, asegúrate de que estén disponibles en el momento de la generación del texto.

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
Hidratar es como ponerle vida a una estatua. El navegador ya ve el HTML enviado por el servidor. React no lo pinta de nuevo, sino que compara su estado interno con ese HTML existente y le añade los manejadores de eventos para que la interfaz responda a los clics.

En `servidor.jsx`, `renderToString` genera el HTML y lo inyecta en la respuesta. En `cliente.jsx`, `hydrateRoot` toma ese mismo componente `<App>` y lo conecta con el elemento `#root` del DOM. React verifica que ambos coincidan antes de activar la interactividad.

Asegúrate de que el componente que hidratas sea idéntico al que se renderizó en el servidor. Si cambias la lógica de renderizado entre ambos lados, React emitirá advertencias y podría reemplazar el HTML existente, causando un parpadeo visual.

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
El servidor y el navegador deben contar la misma historia al inicio. Si el servidor dice que la hora es 10:00 y el navegador calcula 10:01, React detecta la discrepancia. Para evitarlo, lo que depende del entorno del navegador se debe calcular después de que la página esté montada.

En el ejemplo, `idioma` inicia como `null` en ambos lados. Dentro de `useEffect`, que solo corre en el navegador, se lee `navigator.language` y se actualiza el estado. Así, el HTML inicial muestra un marcador de posición, y luego se reemplaza por el idioma real sin conflictos.

Evita usar funciones no deterministas como `Math.random()` o `Date.now()` directamente en el renderizado inicial. Si necesitas datos asíncronos o del navegador, usa efectos o hooks específicos para garantizar que el servidor y el cliente generen el mismo HTML base.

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
Algunos componentes no necesitan interacción ni estado en el cliente. Pueden ejecutarse exclusivamente en el servidor, donde tienen acceso directo a la base de datos. Esto reduce el tamaño del JavaScript que se descarga, ya que ese código nunca llega al teléfono del usuario.

En `page.jsx`, la función es `async` y consulta `base.query` para obtener pedidos. Este código corre solo en el servidor. El componente `Boton` lleva la directiva `"use client"`, indicando que React debe enviar su código al navegador porque usa `onClick` y `useState`.

No olvides la directiva `"use client"` en archivos que importan hooks como `useState` o `useEffect`. Si la olvidas en un proyecto con renderizado en el servidor, obtendrás errores de compilación o el componente no funcionará correctamente en el cliente.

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
Usar el servidor para todo añade complejidad. Si tu app funciona perfectamente sin conexión o no necesita aparecer en buscadores, un build estático es más simple y rápido de mantener. No uses el renderizado en el servidor por defecto si no resuelve un problema específico de rendimiento o SEO.

El comando `npm create vite` genera una app que corre solo en el navegador. Es ideal para prototipos o apps internas. Por otro lado, `npx create-next-app` configura un entorno con servidor, útil si necesitas rutas dinámicas, datos de base de datos o optimización extrema de la carga inicial.

Evalúa si realmente necesitas SEO o una carga inicial ultra rápida. Si tu aplicación es una herramienta interna o una SPA que el usuario abre directamente, un enfoque cliente-puro suele ser suficiente y mucho más fácil de desplegar y actualizar.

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
