## Envolver un componente
Imagina que tienes una receta base y quieres añadirle un toque extra sin cambiar la receta original. Un componente de orden superior, o HOC, es una función que recibe un componente y devuelve otro nuevo con comportamiento adicional, como mostrar una carga.

En el código, `conCarga` recibe `Lista` y devuelve `ListaConCarga`. Cuando usas `ListaConCarga` con `cargando` en true, muestra un párrafo de carga. Si es false, renderiza `Lista` pasando las demás props como `items`.

Aunque hoy usamos hooks, verás HOCs en librerías antiguas. No intentes crearlos a mano si puedes usar composición o hooks personalizados, ya que los HOCs pueden complicar el flujo de props.

```jsx
function conCarga(Componente) {
  return function ({ cargando, ...props }) {
    if (cargando) return <p>Cargando…</p>;
    return <Componente {...props} />;
  };
}

function Lista({ items }) {
  return <p>{items.join(", ")}</p>;
}
const ListaConCarga = conCarga(Lista);

function App() {
  return (
    <>
      <ListaConCarga cargando={true} />
      <ListaConCarga cargando={false} items={["pan", "miel"]} />
    </>
  );
}
```
@ Cargando…pan, miel

? Hoy, ¿qué se usa casi siempre en su lugar?
+ Un hook propio, como `useCarga`
- Copiar el código en cada componente | Es justo lo que se quería evitar.
- Una clase base de la que heredar | En React no se usa la herencia entre componentes.
= Un hook se ve en la primera línea del componente. Con tres HOC encadenados, cuesta saber de dónde sale cada prop.

## Dejar que otro decida qué dibujar
A veces un componente maneja la lógica, pero no sabe cómo debe verse cada elemento. Pasar una función como prop, llamada render prop, permite que el padre decida el diseño mientras el hijo controla el comportamiento.

En `Tabla`, la prop `children` es una función que recibe cada dato `d` y su índice `i`. Dentro de `App`, pasas una función que formatea el nombre y precio. Si `datos` está vacío, se muestra el texto de la prop `vacio`.

No confundas `children` como texto con `children` como función. Si esperas una función y pasas texto, React fallará al intentar ejecutarlo. Revisa siempre qué tipo de valor espera el componente.

```jsx
function Tabla({ datos, vacio, children }) {
  if (datos.length === 0) return <p>{vacio}</p>;
  return (
    <ul>
      {datos.map((d, i) => <li key={d.id}>{children(d, i)}</li>)}
    </ul>
  );
}

function App() {
  const productos = [
    { id: 1, nombre: "Pan", precio: 5 },
    { id: 2, nombre: "Miel", precio: 15 }
  ];
  return (
    <>
      <Tabla datos={productos} vacio="Sin productos">
        {(p, i) => <>{i + 1}. {p.nombre} ${p.precio}. </>}
      </Tabla>
      <Tabla datos={[]} vacio="Sin pedidos">{p => p.id}</Tabla>
    </>
  );
}
```
@ 1. Pan $5. 2. Miel $15. Sin pedidos

? ¿Qué recibe `children` aquí?
+ Una función
- Un elemento | Es lo habitual, pero entre las etiquetas puede ir cualquier valor.
- Un texto | Podría, pero aquí se está llamando: `children(d, i)`.
= Este patrón se llama «render prop». El nombre de la prop da igual: puede ser `dibujarFila`.

## Que un error no rompa todo
Si un componente lanza un error al dibujarse, React puede borrar toda la interfaz. Un límite de errores actúa como una red de seguridad que atrapa el fallo y muestra un mensaje amable en su lugar.

La clase `Limite` usa `getDerivedStateFromError` para detectar fallos. En `App`, el primer `Limite` funciona bien, pero el segundo falla porque `producto` no tiene `precio`. React muestra el mensaje de error solo en ese bloque.

Este es uno de los pocos casos donde aún se necesita una clase en React. Asegúrate de que el límite envuelva solo la parte propensa a fallar, no la aplicación entera, para no ocultar errores globales.

```jsx
import { Component } from "react";

class Limite extends Component {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  render() {
    if (this.state.fallo) return <p>Esto no se pudo mostrar.</p>;
    return this.props.children;
  }
}

function Precio({ producto }) {
  return <p>${producto.precio.toFixed(2)}</p>;
}

function App() {
  return (
    <>
      <h1>Tienda</h1>
      <Limite><Precio producto={{ precio: 5 }} /></Limite>
      <Limite><Precio producto={{}} /></Limite>
    </>
  );
}
```
@ Tienda$5.00Esto no se pudo mostrar.

? ¿Atrapa un error dentro de un `onClick`?
+ No: solo los que ocurren al dibujar
- Sí, cualquiera | En un evento, la pantalla ya está dibujada: usa `try`.
- Solo si es de red | Un `fetch` que falla tampoco lo atrapa.
= Pon uno por zona de la pantalla. Si falla el gráfico, el menú tiene que seguir funcionando.

## Recordar lo que cuesta
Recalcular datos complejos en cada renderizado puede ser lento. `useMemo` guarda el resultado de un cálculo hasta que cambien sus dependencias, y `memo` evita re-renderizar un componente si sus props no cambian.

En el ejemplo, `Pesado` está envuelto en `memo`. La prop `alTocar` se crea con `useCallback` para que su referencia no cambie. Al hacer clic en el botón, `n` cambia, pero `Pesado` no se re-renderiza porque sus props son idénticas.

No uses `memo` o `useMemo` por defecto en todo. Primero mide el rendimiento. Si el componente es ligero, la sobrecarga de optimizar puede ser mayor que el beneficio. Úsalos solo donde el cálculo sea costoso.

```jsx
import { memo, useCallback, useState } from "react";

let veces = 0;
const Pesado = memo(function Pesado({ alTocar }) {
  veces++;
  return <p onClick={alTocar}>Me ejecuté: {veces}</p>;
});

function App() {
  const [n, setN] = useState(0);
  const alTocar = useCallback(() => {}, []);
  return (
    <>
      <button id="n" onClick={() => setN(n + 1)}>{n}</button>
      <Pesado alTocar={alTocar} />
    </>
  );
}
```
@ 0Me ejecuté: 1
@ await click("#n"); await click("#n"); | 2Me ejecuté: 1

? ¿Qué pasa si quitas el `useCallback` y dejas el `memo`?
+ `memo` no sirve de nada: la función es otra en cada dibujo
- Sigue igual | Las props se comparan con `===`, y dos funciones iguales no son la misma.
- Deja de funcionar el botón | Funciona; solo se pierde el ahorro.
= Úsalos después de medir. Puestos en todos lados, solo hacen más difícil leer.

## Volver a intentar, con setState
En componentes de clase, el estado se guarda en `this.state` y se actualiza con `this.setState`. React compara el estado anterior con el nuevo para decidir qué redibujar, igual que con `useState`.

La clase `Aviso` inicia con `visible` en true. Al hacer clic en el botón, `this.setState` cambia `visible` a false. React vuelve a ejecutar `render` y ahora muestra el párrafo 'Cerrado' en lugar del botón.

Recuerda que `setState` puede ser asíncrono. No asumas que el estado cambió inmediatamente después de llamarlo. Si necesitas el nuevo valor, usa la función de actualización o efectos.

```jsx
import { Component } from "react";

class Aviso extends Component {
  state = { visible: true };
  render() {
    if (!this.state.visible) return <p>Cerrado</p>;
    return (
      <button
        onClick={() => this.setState({ visible: false })}
      >
        Cerrar
      </button>
    );
  }
}

const App = () => <Aviso />;
```
@ Cerrar
@ await click("Cerrar"); | Cerrado

? ¿Por qué no basta con `this.state.visible = false`?
+ React no se entera y no vuelve a dibujar
- Porque `state` es privado | Se puede leer y escribir, pero escribirlo no sirve.
- Porque falta un `return` | El problema no es ese: nadie avisa del cambio.
= `setState` cambia y avisa, igual que la función que da `useState`.

## Error típico: una prop para cada caso
Crear un componente con una prop para cada variante posible, como `grande`, `rojo` o `conIcono`, lleva a un código confuso y difícil de mantener. Es mejor combinar piezas pequeñas que hagan una sola cosa.

En el código, `Tarjeta`, `Titulo` y `Acciones` son componentes simples. En `App`, los anidamos: `Tarjeta` contiene `Titulo`, un párrafo y `Acciones`. Cada pieza es reutilizable y su propósito es claro, sin props contradictorias.

Evita la tentación de crear un 'componente maestro' que lo haga todo. Si te ves agregando props para cada caso especial, detente y piensa en cómo dividir la interfaz en bloques lógicos más pequeños.

```jsx
function Tarjeta({ children }) {
  return <article className="tarjeta">{children}</article>;
}
function Titulo({ children }) {
  return <h2>{children}. </h2>;
}
function Acciones({ children }) {
  return <footer>{children}</footer>;
}

function App() {
  return (
    <Tarjeta>
      <Titulo>Pedido 7</Titulo>
      <p>Listo para enviar. </p>
      <Acciones><button>Enviar</button></Acciones>
    </Tarjeta>
  );
}
```
@ Pedido 7. Listo para enviar. Enviar

? Piden una tarjeta con dos botones y sin título. ¿Qué cambia en `Tarjeta`?
+ Nada: se arma con otras piezas
- Se agregan `sinTitulo` y `segundoBoton` | Así empieza el problema.
- Hay que hacer otra tarjeta | Es la misma, con otro contenido.
= Los elementos de HTML son así: `ul` no tiene una prop por cada `li`.
