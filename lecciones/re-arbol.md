## Subir el estado
En React, cuando dos componentes hermanos necesitan el mismo dato, ninguno puede acceder al estado del otro. Por eso el estado se “sube” al componente padre, que lo mantiene y lo pasa a ambos hijos mediante props. Así cada hijo recibe la misma fuente de verdad y no hay que sincronizar estados por separado.

En el ejemplo, `App` declara `const [texto, setTexto] = useState("")`. Luego pasa `texto` y `setTexto` a `Filtro` y `Resultados`. `Filtro` muestra un `<input>` cuyo valor proviene de `texto` y llama a `setTexto` cuando cambia, actualizando el estado en el padre.

Un error común es intentar que el hijo modifique directamente la prop. Recuerda que las props son inmutables; el hijo debe usar la función que le pasa el padre para notificar cambios.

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
Un hijo nunca cambia las props que recibe; en su lugar, llama a una función que le entregó el padre. Así el componente que posee el estado decide cómo actualizarse. Este patrón permite reutilizar componentes que solo muestran datos y notifican eventos.

En el código, `Producto` recibe `nombre`, `cantidad`, `alSumar` y `alQuitar`. Al hacer clic en los botones, llama a las funciones pasadas, que en `App` actualizan el estado del carrito. Los datos fluyen de arriba a abajo, las acciones de abajo a arriba.

Evita pasar funciones que no dependan de props o estado local, ya que pueden crear referencias nuevas en cada render y provocar renders innecesarios. Usa `useCallback` cuando sea necesario.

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
Cuando un dato atraviesa varios componentes que no lo usan, el código se vuelve engorroso. Una solución es pasar los elementos ya montados con `children`, evitando prop drilling. Así, `Pagina` no necesita saber nada del usuario y solo envuelve el contenido.

El ejemplo muestra `Pagina` que devuelve `<main><Columna>{children}</Columna></main>`. `Columna` envuelve `<section>{children}</section>`. En `App`, se pasa `<Saludo usuario={usuario} />` como hijo de `Pagina`. El flujo de datos se mantiene sin exponer la lógica interna.

Asegúrate de que los componentes que reciben `children` no alteren su contenido, ya que React los trata como elementos fijos. Si necesitas manipularlos, pásalos como props explícitas.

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
React mantiene el estado de un componente mientras su posición en el árbol sea la misma, incluso si cambian sus props. Si quieres reiniciar el estado, cambia la `key` del componente para que React lo trate como nuevo.

En el ejemplo, `Mensaje` tiene su propio estado `texto`. Cuando el botón cambia la variable `para`, se renderiza `Mensaje` con una nueva `key={para}`. React crea una instancia nueva y el estado se reinicia a cadena vacía.

Un error típico es usar `key` de forma incorrecta: si la `key` nunca cambia, el estado no se reiniciará. Asegúrate de que la `key` sea única y cambie cuando necesites un reset completo.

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
`useState(precio)` solo toma el valor inicial. Si la prop `precio` cambia, la copia queda obsoleta. Si no vas a editarla, usa la prop directamente; si la derivas, calcula el valor en cada render.

En el ejemplo, `Mal` guarda `copia` con `useState(precio)` y nunca se actualiza cuando `precio` cambia. `Bien` muestra el precio con IVA calculado directamente. Así se evita la copia desactualizada.

Evita copiar props en el estado a menos que necesites una edición local. Si necesitas un valor derivado, recomputa en cada render o usa `useMemo` para optimizar.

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
