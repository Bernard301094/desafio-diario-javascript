## Envolver un componente
Antes de los hooks, para reutilizar lógica se usaba una función que recibe un componente y devuelve otro con algo agregado. Se llama componente de orden superior, o HOC.

Todavía los vas a ver en código con años y en algunas librerías.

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
Un componente puede ocuparse del comportamiento y recibir como función cómo se ve cada cosa. Sirve para listas, tablas y menús que se usan en muchos lugares.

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
Si un componente falla al dibujarse, React quita la pantalla entera. Un límite de errores atrapa el fallo de lo que tiene adentro y muestra otra cosa.

Es el único caso en que todavía hace falta una clase. Muchos usan la librería `react-error-boundary`.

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
`useMemo` guarda un resultado mientras no cambien sus dependencias. `memo` evita ejecutar un componente si sus props son las mismas. `useCallback` conserva una función.

El compilador de React, que se puede activar desde la versión 19, hace casi todo esto solo.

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
En una clase, el estado vive en `this.state` y se cambia con `this.setState`: recibe un objeto con lo que cambia y React vuelve a dibujar. Es lo mismo que haces con `useState`, con otra forma.

Así un límite de errores puede ofrecer un botón que borra el fallo y prueba otra vez.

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
`<Boton primario grande icono cargando redondo />` empieza con una prop y termina con quince que se contradicen.

Suele ser mejor combinar piezas: que cada una haga una cosa y se armen como haga falta.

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
