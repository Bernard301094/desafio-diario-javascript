## Un estado fuera de los componentes
Una tienda mantiene el estado fuera de los componentes, como una base de datos local. Así, cualquier parte de la app puede leerlo sin depender de la jerarquía de React. El código muestra cómo crear la tienda, sus oyentes y cómo se notifican los cambios.

El ejemplo crea `tienda` con un reductor que suma valores. Al suscribirse con `escuchar`, cada vez que se envía una acción de tipo "sumar" se actualiza el estado y se imprime el nuevo valor. Luego se cancela la suscripción y se envía otra acción.

Evita olvidar eliminar la suscripción; si no lo haces, el oyente seguirá activo y la consola seguirá mostrando mensajes, lo que puede provocar fugas de memoria.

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
Los reductores se dividen por partes del estado y se combinan con `combinar`. Cada reductor recibe solo su segmento y la acción completa, devolviendo el nuevo estado parcial. El código combina `carrito` y `compras` y muestra cómo se actualiza el estado con distintas acciones.

En el ejemplo, `app` se llama con `undefined` y una acción de tipo "inicio" para inicializar. Luego se agrega un producto y se compra, mostrando cómo cada reductor responde a la misma acción y devuelve su parte del estado.

No confundir la inicialización: si pasas `undefined` al reductor, debe devolver el estado inicial. De lo contrario, podrías obtener `undefined` en partes del estado.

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
`useSyncExternalStore` conecta un componente con una fuente externa. Se pasa una función para suscribirse (`escuchar`) y otra para leer el valor actual. Cuando la tienda llama a los oyentes, React vuelve a renderizar solo los componentes que usan ese dato.

El ejemplo define `useTienda` que devuelve el valor seleccionado del estado global. `Cuenta` muestra el número y lo incrementa al hacer clic, mientras `Total` muestra el doble. Cada componente lee solo lo que necesita.

Evita leer el estado completo si no lo necesitas; usar `e => e.n` en lugar de `() => estado` reduce renders innecesarios y mejora el rendimiento.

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
Un middleware intercepta cada acción antes de que llegue al reductor. En el ejemplo, se registra la acción y se permite enviar funciones (thunks) que realizan lógica asíncrona antes de despachar nuevas acciones.

La función `cargar` envía primero una acción de tipo "pidiendo", luego espera datos simulados y finalmente despacha "llegó" con los datos. La tienda actualiza el estado en cada paso.

Un error común es olvidar devolver la función de middleware; sin ella, las acciones asíncronas no se ejecutan y la tienda nunca recibe la actualización.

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
No todo debe ir en la tienda. El estado local de un componente, como si un menú está abierto, debe mantenerse dentro del componente. Los datos del servidor son otra copia que envejece, mejor manejada por librerías como TanStack Query. Redux Toolkit simplifica la escritura de slices y la configuración de la tienda.

El ejemplo crea un slice `carrito` con `createSlice`, que permite mutar el estado de forma segura y devuelve una copia. Luego se configura la tienda con `configureStore` y se exportan las acciones y el store.

Cuidado con mutar directamente el estado en los reducers; aunque Redux Toolkit lo permite, no hacerlo puede llevar a bugs cuando se usan otras librerías que esperan inmutabilidad.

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
