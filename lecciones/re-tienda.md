## Un estado fuera de los componentes
Una tienda guarda el estado de la app en un solo lugar, fuera de React. Es la idea de Redux, y entra en pocas líneas: leer, cambiar con una acción y avisar a quien esté escuchando.

```js
function crearTienda(reductor, inicial) {
  let estado = inicial;
  const oyentes = new Set();
  return {
    leer: () => estado,
    enviar(accion) {
      estado = reductor(estado, accion);
      oyentes.forEach(avisar => avisar());
    },
    escuchar(avisar) {
      oyentes.add(avisar);
      return () => oyentes.delete(avisar);
    }
  };
}

const tienda = crearTienda(
  (n, a) => (a.tipo === "sumar" ? n + a.cuanto : n), 0);
const dejar = tienda.escuchar(() => console.log("ahora:", tienda.leer()));
tienda.enviar({ tipo: "sumar", cuanto: 5 });
dejar();
tienda.enviar({ tipo: "sumar", cuanto: 1 });
console.log(tienda.leer());
```
> ahora: 5
> 6

? ¿Por qué el estado no se puede cambiar directamente?
+ Con un solo camino para cambiarlo, se sabe siempre qué pasó y se puede avisar
- JavaScript no lo permite | Lo permitiría; es una decisión de diseño.
- Porque es una constante | `estado` cambia; lo que no hay es otra forma de llegar a él.
= Se llama flujo en una dirección: acción, estado nuevo, pantalla.

## Repartir el trabajo
Un reductor para toda la app sería enorme. Se hace uno por cada parte del estado y se combinan: a cada uno le llega su parte y la acción completa.

Si no le interesa, devuelve lo que recibió.

```js
const combinar = partes => (estado = {}, accion) =>
  Object.fromEntries(Object.entries(partes).map(
    ([clave, reductor]) => [clave, reductor(estado[clave], accion)]));

const carrito = (items = [], a) =>
  a.tipo === "agregar" ? [...items, a.producto] :
  a.tipo === "comprar" ? [] : items;
const compras = (n = 0, a) => (a.tipo === "comprar" ? n + 1 : n);

const app = combinar({ carrito, compras });
let e = app(undefined, { tipo: "inicio" });
console.log(e);
e = app(e, { tipo: "agregar", producto: "pan" });
console.log(e);
e = app(e, { tipo: "comprar" });
console.log(e);
```
> { carrito: [], compras: 0 }
> { carrito: ["pan"], compras: 0 }
> { carrito: [], compras: 1 }

?? La acción `comprar` cambió dos partes. ¿Es un problema?
+ No: es algo que pasó, y cada parte reacciona a su manera
- Sí, tendría que haber dos acciones | Habría que acordarse de enviar siempre las dos.
- Sí, una parte pisa a la otra | Cada una solo cambia la suya.
= Nombra las acciones por lo que ocurrió, no por lo que hay que cambiar.

## Conectarla con React
`useSyncExternalStore` une un componente con algo de afuera: recibe cómo escuchar y cómo leer. Cuando la tienda avisa, React vuelve a dibujar.

Cada componente lee solo lo que necesita. Las librerías como Redux o Zustand usan este hook por dentro.

```jsx
import { useSyncExternalStore } from "react";

let estado = { n: 0, nombre: "Ana" };
const oyentes = new Set();
const cambiar = parte => {
  estado = { ...estado, ...parte };
  oyentes.forEach(f => f());
};
const escuchar = f => { oyentes.add(f); return () => oyentes.delete(f); };
const useTienda = elegir =>
  useSyncExternalStore(escuchar, () => elegir(estado));

function Cuenta() {
  const n = useTienda(e => e.n);
  return <button onClick={() => cambiar({ n: n + 1 })}>{n}</button>;
}
function Total() {
  return <p>Total: {useTienda(e => e.n * 10)}</p>;
}
function App() {
  return <><Cuenta /><Total /></>;
}
```
@ 0Total: 0
@ await click("button"); | 1Total: 10

? ¿Por qué hace falta crear un objeto nuevo en `cambiar`?
+ React compara con `===`: el mismo objeto cambiado parece igual
- Para ahorrar memoria | Usa un poco más.
- Porque `estado` es constante | Es un `let`: se puede reasignar, y es lo que se hace.
= También por eso `elegir` tiene que devolver lo mismo si nada cambió: un `filter` ahí daría un array nuevo cada vez.

## Algo en el medio
Un middleware es una función que ve pasar cada acción antes de que llegue: sirve para registrar, medir o hacer pedidos a la red.

Aquí se puede enviar también una función: es como se manejan las acciones que tardan.

```js
function crear(reductor, estado) {
  const enviar = a => {
    if (typeof a === "function") return a(enviar, () => estado);
    console.log("→", a.tipo);
    estado = reductor(estado, a);
  };
  return { enviar, leer: () => estado };
}
const reductor = (e, a) => {
  if (a.tipo === "pidiendo") return { ...e, cargando: true };
  if (a.tipo === "llegó") return { cargando: false, datos: a.datos };
  return e;
};
const t = crear(reductor, { cargando: false, datos: [] });

const cargar = () => async enviar => {
  enviar({ tipo: "pidiendo" });
  const datos = await Promise.resolve(["pan", "miel"]);
  enviar({ tipo: "llegó", datos });
};
await t.enviar(cargar());
console.log(t.leer());
```
> → pidiendo
> → llegó
> { cargando: false, datos: ["pan", "miel"] }

? ¿Por qué el pedido no va dentro del reductor?
+ Un reductor tiene que dar siempre lo mismo con los mismos datos
- Porque los reductores no pueden recibir objetos | Reciben el estado y la acción, que son objetos.
- Porque sería más lento | El problema es que el resultado ya no sería predecible.
= Si es puro, se puede probar con una línea y hasta volver atrás en el tiempo.

## Error típico: una tienda para todo
No todo va en la tienda. Si un menú está abierto, eso es de ese componente. Y los datos del servidor son otra cosa: son una copia que envejece, y para eso están librerías como TanStack Query.

Hoy Redux se escribe con Redux Toolkit, que quita casi todo el código repetido.

```js fijo
import { configureStore, createSlice } from "@reduxjs/toolkit";

const carrito = createSlice({
  name: "carrito",
  initialState: [],
  reducers: {
    // parece que modifica, pero crea una copia
    agregar: (items, accion) => {
      items.push(accion.payload);
    },
    vaciar: () => []
  }
});

export const { agregar, vaciar } = carrito.actions;
export const tienda = configureStore({
  reducer: { carrito: carrito.reducer }
});
```

? Una app pequeña con tres pantallas. ¿Por dónde empiezas?
+ `useState` y props; algo más solo cuando moleste
- Redux, por si crece | Pagas hoy un problema que quizá no llegue.
- Contexto para todo | Cada cambio volvería a dibujar a todos los que lo leen.
= Los libros de hace años ponen Redux en el primer día. Desde que existen los hooks, muchas apps no lo necesitan.
