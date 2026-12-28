## Varias pantallas, una página
En una app de React, el navegador carga una sola página. Un router mira la dirección y decide qué componente mostrar, sin recargar.

Los ejemplos de esta lección usan la librería `react-router`, que no está en la app: se leen, no se ejecutan.

```jsx fijo
import { BrowserRouter, Routes, Route } from "react-router";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/recetas" element={<Recetas />} />
        <Route path="*" element={<NoExiste />} />
      </Routes>
    </BrowserRouter>
  );
}
```

? ¿Para qué sirve la ruta `*`?
+ Muestra algo cuando ninguna otra coincide
- Se muestra en todas las pantallas | Para eso está un diseño común, no el comodín.
- Es la página de inicio | La de inicio es `/`.
= Es tu página de «no encontrado». Sin ella, una dirección mal escrita deja la pantalla en blanco.

## Enlaces que no recargan
Usa `Link` en lugar de `<a>` para moverte dentro de la app: cambia la dirección sin recargar, así que no se pierde el estado. `NavLink` hace lo mismo y además marca el enlace activo.

Para ir a otra parte desde el código, por ejemplo después de guardar, está `useNavigate`.

```jsx fijo
import { Link, useNavigate } from "react-router";

function Nueva() {
  const navigate = useNavigate();

  async function guardar(e) {
    e.preventDefault();
    const receta = await crearReceta(new FormData(e.target));
    navigate("/recetas/" + receta.id);
  }

  return (
    <form onSubmit={guardar}>
      <input name="titulo" />
      <button>Guardar</button>
      <Link to="/recetas">Cancelar</Link>
    </form>
  );
}
```

? ¿Qué pasa si usas `<a href="/recetas">` en lugar de `Link`?
+ Funciona, pero recarga toda la página y se pierde el estado
- No funciona | Funciona, y por eso el problema pasa desapercibido.
- Lo mismo que con `Link` | `Link` evita la recarga; `<a>` no.
= Para salir a otro sitio, `<a>`. Para moverte dentro, `Link`.

## Direcciones con datos
Con dos puntos, una parte de la dirección se convierte en un parámetro: `/recetas/:id` sirve para todas. Lo lees con `useParams`.

Así cada receta tiene su enlace, que se puede guardar y compartir. El parámetro siempre es un texto.

```jsx fijo
import { useParams } from "react-router";

// <Route path="/recetas/:id" element={<Receta />} />

function Receta() {
  const { id } = useParams();
  const receta = useReceta(Number(id));

  if (!receta) return <p>Cargando…</p>;
  return <h1>{receta.titulo}</h1>;
}
```

?? Alguien abre `/recetas/42`. ¿Qué vale `id`?
+ `"42"`
- `42` | Todo lo que viene de la dirección es texto. Conviértelo si lo necesitas.
- `":id"` | Eso es el nombre del parámetro en la ruta.
= Por eso el ejemplo usa `Number(id)`.

## Error típico: esconder el estado
Si filtras una lista y solo lo guardas en `useState`, al recargar o compartir el enlace se pierde. Lo que alguien querría guardar en favoritos merece estar en la dirección.

Otro tropiezo: al publicar, abrir `/recetas/42` directamente da un 404. El servidor busca ese archivo y no existe: configúralo para que responda siempre con `index.html`.

```jsx fijo
import { useSearchParams } from "react-router";

// /recetas?tipo=postre
function Recetas() {
  const [params, setParams] = useSearchParams();
  const tipo = params.get("tipo") ?? "todas";

  return (
    <select
      value={tipo}
      onChange={e => setParams({ tipo: e.target.value })}
    >
      <option value="todas">Todas</option>
      <option value="postre">Postres</option>
    </select>
  );
}
```

? ¿Cuál de estos pondrías en la dirección?
+ La página 3 de los resultados de una búsqueda
- Si el menú está abierto | Nadie comparte un enlace con el menú abierto.
- Lo que se está escribiendo en un formulario | Cambia con cada letra y puede ser privado.
= Pregunta útil: si alguien me manda este enlace, ¿espero ver lo mismo que él?
