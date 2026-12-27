# Carrito de compras
jsx Tienda | Media | Componentes, estado y useReducer

Una tienda pequeña con React: catálogo, carrito, cantidades y total. Vas a ver cuándo guardar algo en el estado, cuándo calcularlo y qué hacer cuando `useState` se queda corto.

```css
ul{list-style:none;padding:0;margin:0 0 12px}
li{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid #d5dbef}
li span{flex:1} h2{font-size:18px;margin:16px 0 6px}
.total{font-weight:700;font-size:18px} .descuento{color:#16703f}
```
```js inicio
import { useState } from "react";

const PRODUCTOS = [
  { id: 1, nombre: "Café", precio: 5 },
  { id: 2, nombre: "Té", precio: 3 },
  { id: 3, nombre: "Galletas", precio: 4 }
];

export default function Tienda() {
  return <h1>Tienda</h1>;
}
```
```js vista
<Tienda />
```

## El catálogo
Empieza por lo que no cambia: mostrar los productos. Sepáralo en un componente `Producto`, que recibe sus datos por props y no sabe nada del resto.

- Los productos van en una lista `ul` con la clase `productos`.
- Cada `li` tiene un `span` con el texto `Café: $5`.
- Y un botón `Agregar` con `aria-label` igual a `Agregar Café`.
* `PRODUCTOS.map(p => <Producto key={p.id} producto={p} />)` crea uno por cada producto.
* En JSX, `{nombre}: ${precio}` escribe el signo `$` tal cual, seguido del valor.
* `aria-label` se escribe igual que en HTML, con guion: `aria-label={"Agregar " + nombre}`.
? Muestra los tres productos con su precio
```js
await render(<Tienda />);
return texts(".productos li span");
```
> ["Café: $5", "Té: $3", "Galletas: $4"]
? Cada uno tiene su botón
```js
await render(<Tienda />);
return [has('[aria-label="Agregar Café"]'), has('[aria-label="Agregar Té"]'), has('[aria-label="Agregar Galletas"]')];
```
> [true, true, true]
? Los elementos de la lista llevan key
```js
await render(<Tienda />);
return warned("key");
```
> false
! function\s+Producto\b|const\s+Producto\s*= | Separa cada producto en un componente llamado Producto.
```js solución
import { useState } from "react";

const PRODUCTOS = [
  { id: 1, nombre: "Café", precio: 5 },
  { id: 2, nombre: "Té", precio: 3 },
  { id: 3, nombre: "Galletas", precio: 4 }
];

function Producto({ producto }) {
  const { nombre, precio } = producto;
  return (
    <li>
      <span>{nombre}: ${precio}</span>
      <button aria-label={"Agregar " + nombre}>Agregar</button>
    </li>
  );
}

export default function Tienda() {
  return (
    <>
      <h1>Tienda</h1>
      <ul className="productos">
        {PRODUCTOS.map(p => <Producto key={p.id} producto={p} />)}
      </ul>
    </>
  );
}
```
= `Producto` se puede leer, probar y cambiar sin mirar la tienda. Eso es lo que se gana al separar componentes, no escribir menos.

## Agregar al carrito
Ahora sí hay algo que cambia. El carrito vive en `Tienda`, porque lo necesitan el catálogo y la lista de la compra.

- Al agregar, el producto aparece en una lista `ul` con la clase `carrito`.
- Cada `li` tiene un `span` con `Café x 1`.
- Agregar otra vez el mismo producto sube la cantidad: `Café x 2`. No crea otra fila.
- Con el carrito vacío se ve `Tu carrito está vacío`.
* El estado puede ser un array de `{ id, cantidad }`. El nombre y el precio ya están en `PRODUCTOS`: no los copies.
* `Tienda` pasa una función a cada `Producto`: `alAgregar={() => agregar(p.id)}`.
* Nunca modifiques el array: con `map` creas uno nuevo donde cambia solo ese elemento, y con `[...carrito, nuevo]` agregas.
? Empieza vacío
```js
await render(<Tienda />);
return content().includes("Tu carrito está vacío");
```
> true
? Agrega un producto
```js
await render(<Tienda />);
await click("Agregar Té");
return texts(".carrito li span");
```
> ["Té x 1"]
? El mismo producto sube la cantidad
```js
await render(<Tienda />);
await click("Agregar Café");
await click("Agregar Galletas");
await click("Agregar Café");
return texts(".carrito li span");
```
> ["Café x 2", "Galletas x 1"]
? Con productos ya no dice que está vacío
```js
await render(<Tienda />);
await click("Agregar Café");
return content().includes("Tu carrito está vacío");
```
> false
```js solución
import { useState } from "react";

const PRODUCTOS = [
  { id: 1, nombre: "Café", precio: 5 },
  { id: 2, nombre: "Té", precio: 3 },
  { id: 3, nombre: "Galletas", precio: 4 }
];

function Producto({ producto, alAgregar }) {
  const { nombre, precio } = producto;
  return (
    <li>
      <span>{nombre}: ${precio}</span>
      <button aria-label={"Agregar " + nombre} onClick={alAgregar}>Agregar</button>
    </li>
  );
}

export default function Tienda() {
  const [carrito, setCarrito] = useState([]);

  function agregar(id) {
    const yaEsta = carrito.some(item => item.id === id);
    setCarrito(yaEsta
      ? carrito.map(item => item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item)
      : [...carrito, { id, cantidad: 1 }]);
  }

  return (
    <>
      <h1>Tienda</h1>
      <ul className="productos">
        {PRODUCTOS.map(p => <Producto key={p.id} producto={p} alAgregar={() => agregar(p.id)} />)}
      </ul>
      <h2>Carrito</h2>
      {carrito.length === 0 && <p>Tu carrito está vacío</p>}
      <ul className="carrito">
        {carrito.map(({ id, cantidad }) => (
          <li key={id}>
            <span>{PRODUCTOS.find(p => p.id === id).nombre} x {cantidad}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
```
= El estado guarda lo mínimo: qué producto y cuántos. Si mañana cambia un precio, el carrito no se queda con el viejo.

## Cambiar cantidades
Desde el carrito se puede subir y bajar.

- Cada fila tiene un botón `+` con `aria-label` `Más Café` y uno `−` con `aria-label` `Menos Café`.
- Al bajar de 1, el producto sale del carrito.
* Escribe una función `cambiar(id, diferencia)` que sirva para los dos: `cambiar(id, 1)` y `cambiar(id, -1)`.
* Primero `map` para cambiar la cantidad y después `filter` para quitar los que quedaron en 0.
* Subir desde el carrito y agregar desde el catálogo hacen casi lo mismo. Fíjate si puedes aprovechar una función.
? Más sube la cantidad
```js
await render(<Tienda />);
await click("Agregar Café");
await click("Más Café");
await click("Más Café");
return texts(".carrito li span");
```
> ["Café x 3"]
? Menos la baja
```js
await render(<Tienda />);
await click("Agregar Café");
await click("Agregar Café");
await click("Menos Café");
return texts(".carrito li span");
```
> ["Café x 1"]
? Al bajar de 1, desaparece
```js
await render(<Tienda />);
await click("Agregar Café");
await click("Agregar Té");
await click("Menos Café");
return texts(".carrito li span");
```
> ["Té x 1"]
? Solo cambia el que tocas
```js
await render(<Tienda />);
await click("Agregar Café");
await click("Agregar Té");
await click("Más Té");
return texts(".carrito li span");
```
> ["Café x 1", "Té x 2"]
```js solución
import { useState } from "react";

const PRODUCTOS = [
  { id: 1, nombre: "Café", precio: 5 },
  { id: 2, nombre: "Té", precio: 3 },
  { id: 3, nombre: "Galletas", precio: 4 }
];

function Producto({ producto, alAgregar }) {
  const { nombre, precio } = producto;
  return (
    <li>
      <span>{nombre}: ${precio}</span>
      <button aria-label={"Agregar " + nombre} onClick={alAgregar}>Agregar</button>
    </li>
  );
}

function Fila({ nombre, cantidad, alCambiar }) {
  return (
    <li>
      <span>{nombre} x {cantidad}</span>
      <button aria-label={"Menos " + nombre} onClick={() => alCambiar(-1)}>−</button>
      <button aria-label={"Más " + nombre} onClick={() => alCambiar(1)}>+</button>
    </li>
  );
}

export default function Tienda() {
  const [carrito, setCarrito] = useState([]);

  function agregar(id) {
    if (carrito.some(item => item.id === id)) cambiar(id, 1);
    else setCarrito([...carrito, { id, cantidad: 1 }]);
  }

  function cambiar(id, diferencia) {
    setCarrito(carrito
      .map(item => item.id === id ? { ...item, cantidad: item.cantidad + diferencia } : item)
      .filter(item => item.cantidad > 0));
  }

  return (
    <>
      <h1>Tienda</h1>
      <ul className="productos">
        {PRODUCTOS.map(p => <Producto key={p.id} producto={p} alAgregar={() => agregar(p.id)} />)}
      </ul>
      <h2>Carrito</h2>
      {carrito.length === 0 && <p>Tu carrito está vacío</p>}
      <ul className="carrito">
        {carrito.map(({ id, cantidad }) => (
          <Fila
            key={id}
            nombre={PRODUCTOS.find(p => p.id === id).nombre}
            cantidad={cantidad}
            alCambiar={diferencia => cambiar(id, diferencia)}
          />
        ))}
      </ul>
    </>
  );
}
```
= «Cantidad 0» y «no está» son lo mismo para la persona. Quitarlo con `filter` deja una sola forma de representarlo, y ningún otro código tiene que preguntarse por los ceros.

## El total
Lo que se puede calcular no se guarda en el estado.

- Con productos en el carrito, un elemento con la clase `total` dice `Total: $13`.
- Desde $20 hay un 10 % de descuento: una línea con la clase `descuento` dice `Descuento: $2`, y el total ya lo resta.
- Con el carrito vacío no aparece ninguno.
* Calcula `subtotal` con `reduce`, en el cuerpo del componente. Se recalcula solo cada vez que se dibuja.
* `const descuento = subtotal >= 20 ? subtotal * 0.1 : 0;`. El total es la resta.
* Cuidado con `{descuento && <p>…</p>}`: si es 0, React muestra el 0. Usa `descuento > 0 &&`.
? Suma precio por cantidad
```js
await render(<Tienda />);
await click("Agregar Café");
await click("Agregar Café");
await click("Agregar Té");
return text(".total");
```
> "Total: $13"
? Cambia al bajar la cantidad
```js
await render(<Tienda />);
await click("Agregar Café");
await click("Agregar Té");
await click("Menos Té");
return text(".total");
```
> "Total: $5"
? Desde $20 aplica el descuento
```js
await render(<Tienda />);
for (let i = 0; i < 4; i++) await click("Agregar Café");
return [text(".descuento"), text(".total")];
```
> ["Descuento: $2", "Total: $18"]
? Con menos de $20 no hay descuento
```js
await render(<Tienda />);
await click("Agregar Café");
return has(".descuento");
```
> false
? Vacío, no muestra el total ni un 0 suelto
```js
await render(<Tienda />);
return [has(".total"), /0/.test(content())];
```
> [false, false]
```js solución
import { useState } from "react";

const PRODUCTOS = [
  { id: 1, nombre: "Café", precio: 5 },
  { id: 2, nombre: "Té", precio: 3 },
  { id: 3, nombre: "Galletas", precio: 4 }
];
const buscar = id => PRODUCTOS.find(p => p.id === id);

function Producto({ producto, alAgregar }) {
  const { nombre, precio } = producto;
  return (
    <li>
      <span>{nombre}: ${precio}</span>
      <button aria-label={"Agregar " + nombre} onClick={alAgregar}>Agregar</button>
    </li>
  );
}

function Fila({ nombre, cantidad, alCambiar }) {
  return (
    <li>
      <span>{nombre} x {cantidad}</span>
      <button aria-label={"Menos " + nombre} onClick={() => alCambiar(-1)}>−</button>
      <button aria-label={"Más " + nombre} onClick={() => alCambiar(1)}>+</button>
    </li>
  );
}

export default function Tienda() {
  const [carrito, setCarrito] = useState([]);

  const subtotal = carrito.reduce((suma, { id, cantidad }) => suma + buscar(id).precio * cantidad, 0);
  const descuento = subtotal >= 20 ? subtotal * 0.1 : 0;

  function agregar(id) {
    if (carrito.some(item => item.id === id)) cambiar(id, 1);
    else setCarrito([...carrito, { id, cantidad: 1 }]);
  }

  function cambiar(id, diferencia) {
    setCarrito(carrito
      .map(item => item.id === id ? { ...item, cantidad: item.cantidad + diferencia } : item)
      .filter(item => item.cantidad > 0));
  }

  return (
    <>
      <h1>Tienda</h1>
      <ul className="productos">
        {PRODUCTOS.map(p => <Producto key={p.id} producto={p} alAgregar={() => agregar(p.id)} />)}
      </ul>
      <h2>Carrito</h2>
      {carrito.length === 0 && <p>Tu carrito está vacío</p>}
      <ul className="carrito">
        {carrito.map(({ id, cantidad }) => (
          <Fila
            key={id}
            nombre={buscar(id).nombre}
            cantidad={cantidad}
            alCambiar={diferencia => cambiar(id, diferencia)}
          />
        ))}
      </ul>
      {descuento > 0 && <p className="descuento">Descuento: ${descuento}</p>}
      {carrito.length > 0 && <p className="total">Total: ${subtotal - descuento}</p>}
    </>
  );
}
```
= Si el total fuera otro estado, tendrías que actualizarlo en cada función que toca el carrito, y un día se te olvidaría una. Calculado, siempre es correcto.

## Pasar a useReducer
Ya hay varias formas de cambiar el carrito y todas viven dentro del componente. Un reducer las junta en una función: recibe el carrito y una acción, y devuelve el carrito nuevo.

- Todo lo anterior sigue funcionando igual.
- Usa `useReducer` en lugar de `useState`.
- Un botón `Vaciar carrito`, visible solo si hay productos, lo deja vacío.
* El reducer va fuera del componente: `function reducer(carrito, accion) { switch (accion.tipo) { … } }`.
* Cada función se convierte en un caso. En el JSX escribes `enviar({ tipo: "cambiar", id, diferencia: 1 })`.
* Termina el `switch` con `default: throw new Error("Acción desconocida: " + accion.tipo)`: un nombre mal escrito se nota enseguida.
? Vaciar carrito lo deja vacío
```js
await render(<Tienda />);
await click("Agregar Café");
await click("Agregar Té");
await click("Vaciar carrito");
return [texts(".carrito li").length, content().includes("Tu carrito está vacío")];
```
> [0, true]
? El botón solo aparece si hay productos
```js
await render(<Tienda />);
const antes = content().includes("Vaciar carrito");
await click("Agregar Café");
return [antes, content().includes("Vaciar carrito")];
```
> [false, true]
! \buseReducer\s*\( | Usa useReducer para el carrito.
!no \buseState\s*\( | Ya no hace falta useState: el carrito vive en el reducer.
```js solución
import { useReducer } from "react";

const PRODUCTOS = [
  { id: 1, nombre: "Café", precio: 5 },
  { id: 2, nombre: "Té", precio: 3 },
  { id: 3, nombre: "Galletas", precio: 4 }
];
const buscar = id => PRODUCTOS.find(p => p.id === id);

function reducer(carrito, accion) {
  switch (accion.tipo) {
    case "agregar": {
      const yaEsta = carrito.some(item => item.id === accion.id);
      return yaEsta
        ? reducer(carrito, { tipo: "cambiar", id: accion.id, diferencia: 1 })
        : [...carrito, { id: accion.id, cantidad: 1 }];
    }
    case "cambiar":
      return carrito
        .map(item => item.id === accion.id
          ? { ...item, cantidad: item.cantidad + accion.diferencia }
          : item)
        .filter(item => item.cantidad > 0);
    case "vaciar":
      return [];
    default:
      throw new Error("Acción desconocida: " + accion.tipo);
  }
}

function Producto({ producto, alAgregar }) {
  const { nombre, precio } = producto;
  return (
    <li>
      <span>{nombre}: ${precio}</span>
      <button aria-label={"Agregar " + nombre} onClick={alAgregar}>Agregar</button>
    </li>
  );
}

function Fila({ nombre, cantidad, alCambiar }) {
  return (
    <li>
      <span>{nombre} x {cantidad}</span>
      <button aria-label={"Menos " + nombre} onClick={() => alCambiar(-1)}>−</button>
      <button aria-label={"Más " + nombre} onClick={() => alCambiar(1)}>+</button>
    </li>
  );
}

export default function Tienda() {
  const [carrito, enviar] = useReducer(reducer, []);

  const subtotal = carrito.reduce((suma, { id, cantidad }) => suma + buscar(id).precio * cantidad, 0);
  const descuento = subtotal >= 20 ? subtotal * 0.1 : 0;

  return (
    <>
      <h1>Tienda</h1>
      <ul className="productos">
        {PRODUCTOS.map(p => (
          <Producto key={p.id} producto={p} alAgregar={() => enviar({ tipo: "agregar", id: p.id })} />
        ))}
      </ul>
      <h2>Carrito</h2>
      {carrito.length === 0 && <p>Tu carrito está vacío</p>}
      <ul className="carrito">
        {carrito.map(({ id, cantidad }) => (
          <Fila
            key={id}
            nombre={buscar(id).nombre}
            cantidad={cantidad}
            alCambiar={diferencia => enviar({ tipo: "cambiar", id, diferencia })}
          />
        ))}
      </ul>
      {descuento > 0 && <p className="descuento">Descuento: ${descuento}</p>}
      {carrito.length > 0 && (
        <>
          <p className="total">Total: ${subtotal - descuento}</p>
          <button onClick={() => enviar({ tipo: "vaciar" })}>Vaciar carrito</button>
        </>
      )}
    </>
  );
}
```
= El componente ahora dice qué pasó («agregar el 2») y el reducer decide cómo cambia el carrito. Como el reducer es una función normal, se puede probar sin dibujar nada.
