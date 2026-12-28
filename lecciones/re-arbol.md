## Subir el estado
Dos componentes hermanos necesitan el mismo dato. Ninguno puede mirar el estado del otro. La solución: el estado sube al padre, que se lo pasa a los dos.

```jsx
import { useState } from "react";

function Filtro({ texto, alCambiar }) {
  return <input value={texto} onChange={e => alCambiar(e.target.value)} />;
}
function Resultados({ texto }) {
  const frutas = ["uva", "kiwi", "pera"];
  return <p>{frutas.filter(f => f.includes(texto)).join(", ")}</p>;
}

function App() {
  const [texto, setTexto] = useState("");
  return (
    <>
      <Filtro texto={texto} alCambiar={setTexto} />
      <Resultados texto={texto} />
    </>
  );
}
```
@ uva, kiwi, pera
@ await type("input", "i"); | kiwi

? ¿Hasta dónde hay que subirlo?
+ Hasta el padre más cercano que contenga a los dos
- Siempre hasta `App` | Todo lo del medio tendría que pasar datos que no usa.
- Hasta el que se dibuja primero | El orden no importa, sino quién contiene a quién.
= Si después lo usa uno solo, vuelve a bajarlo. El estado vive lo más cerca posible de quien lo usa.

## Los datos bajan, los avisos suben
Un hijo nunca cambia las props que recibe. Avisa qué pasó llamando a una función que le dieron, y el dueño del estado decide.

Un componente que solo recibe datos y avisa se puede usar en cualquier lado.

```jsx
import { useState } from "react";

function Producto({ nombre, cantidad, alSumar, alQuitar }) {
  return (
    <li>
      {nombre}: {cantidad}
      <button onClick={alSumar}>+</button>
      <button onClick={alQuitar} disabled={cantidad === 0}>-</button>
    </li>
  );
}

function App() {
  const [carrito, setCarrito] = useState({ pan: 1, miel: 0 });
  const cambiar = (que, cuanto) =>
    setCarrito(c => ({ ...c, [que]: c[que] + cuanto }));
  return (
    <ul>
      {Object.entries(carrito).map(([nombre, n]) => (
        <Producto key={nombre} nombre={nombre} cantidad={n}
          alSumar={() => cambiar(nombre, 1)}
          alQuitar={() => cambiar(nombre, -1)} />
      ))}
    </ul>
  );
}
```
@ pan: 1+-miel: 0+-
@ await click("+"); | pan: 2+-miel: 0+-

? ¿Por qué `Producto` no guarda su propia cantidad?
+ Porque el total del carrito también la necesita, y habría dos verdades
- Porque un hijo no puede tener estado | Puede; aquí el dato es de todo el carrito.
- Porque sería más lento | No es cuestión de velocidad.
= Un dato, un dueño. Los demás lo reciben.

## Pasar por cinco niveles
Si un dato atraviesa componentes que no lo usan, el código se vuelve incómodo. Antes de ir al contexto, prueba a pasar los elementos ya armados con `children`.

Así `Pagina` no necesita saber nada del usuario.

```jsx
function Pagina({ children }) {
  return <main><Columna>{children}</Columna></main>;
}
function Columna({ children }) {
  return <section>{children}</section>;
}
function Saludo({ usuario }) {
  return <p>Hola, {usuario.nombre}</p>;
}

function App() {
  const usuario = { nombre: "Ana" };
  return (
    <Pagina>
      <Saludo usuario={usuario} />
    </Pagina>
  );
}
```
@ Hola, Ana

? ¿Cuándo sí conviene el contexto?
+ Cuando lo leen muchos componentes en lugares distintos, como el tema
- Cuando pasa por dos niveles | Dos niveles de props se leen sin problema.
- Siempre: es más corto | Quien lo lee queda atado a que exista ese contexto.
= Orden recomendado: props, después `children`, y al final contexto.

## Reiniciar con key
React conserva el estado de un componente mientras siga en el mismo lugar del árbol, aunque cambien sus props. A veces no quieres eso: otra persona, otro formulario.

Con una `key` distinta, React entiende que es otro y empieza de cero.

```jsx
import { useState } from "react";

function Mensaje({ para }) {
  const [texto, setTexto] = useState("");
  return (
    <label>
      Para {para}: <input value={texto} onChange={e => setTexto(e.target.value)} />
      ({texto.length})
    </label>
  );
}

function App() {
  const [para, setPara] = useState("Ana");
  return (
    <>
      <button onClick={() => setPara("Luis")}>Cambiar</button>
      <Mensaje key={para} para={para} />
    </>
  );
}
```
@ CambiarPara Ana: (0)
@ await type("input", "Hola"); | CambiarPara Ana: (4)
@ await type("input", "Hola"); await click("button"); | CambiarPara Luis: (0)

? ¿Qué pasaría sin la `key`?
+ El «Hola» para Ana quedaría escrito en el mensaje de Luis
- Lo mismo | Sin `key`, es el mismo componente con otra prop: conserva su estado.
- Un aviso en la consola | Ese aviso es para listas. Aquí nadie te diría nada.
= Es un error peligroso de verdad: un mensaje enviado a la persona equivocada.

## Error típico: copiar props al estado
`useState(precio)` toma el valor solo la primera vez. Si la prop cambia, la copia queda vieja.

Si no lo vas a editar, usa la prop directamente. Si se calcula a partir de otra cosa, calcúlalo al dibujar.

```jsx
import { useState } from "react";

function Mal({ precio }) {
  const [copia] = useState(precio);
  return <p>Copia: {copia}</p>;
}
function Bien({ precio }) {
  return <p>Con IVA: {precio * 1.5}</p>;
}

function App() {
  const [precio, setPrecio] = useState(10);
  return (
    <>
      <button onClick={() => setPrecio(20)}>Subir</button>
      <Mal precio={precio} />
      <Bien precio={precio} />
    </>
  );
}
```
@ SubirCopia: 10Con IVA: 15
@ await click("button"); | SubirCopia: 10Con IVA: 30

? Alguien lo arregla con un efecto que copia la prop al estado. ¿Qué opinas?
+ Funciona, pero se dibuja dos veces y sobra código: era mejor no copiar
- Es la forma correcta | React recomienda no hacerlo: el estado de más es el problema.
- No funcionaría | Funciona, y por eso se ve tanto.
= Antes de crear un estado, pregunta: ¿se puede calcular con lo que ya tengo?
