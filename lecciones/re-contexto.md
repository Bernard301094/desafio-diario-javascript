## Datos para todos
Pasar el mismo dato por cinco componentes que no lo usan, solo para llegar al sexto, cansa. El contexto lo pone a disposición de todos los que estén debajo.

Son tres pasos: crear el contexto, dar un valor arriba y leerlo con `useContext` donde haga falta.

```jsx
import { createContext, useContext } from "react";

const Usuario = createContext(null);

function Saludo() {
  const usuario = useContext(Usuario);
  return <p>Hola, {usuario.nombre}</p>;
}
function Cabecera() {
  return <header><Saludo /></header>; // no sabe nada
}

function App() {
  return (
    <Usuario value={{ nombre: "Ana" }}>
      <Cabecera />
    </Usuario>
  );
}
```
@ Hola, Ana

?? ¿Qué recibe `Cabecera` en este ejemplo?
+ Nada: el dato pasa por encima de ella
- El usuario, como prop | No hay ninguna prop. Esa es la gracia.
- Una copia del contexto | Solo lo lee quien llama a `useContext`.
= Solo se enteran los que lo piden.

## Un valor que cambia
El contexto no guarda nada: transporta. El dato vive en un `useState` de arriba, y puedes compartir también la función para cambiarlo.

Cuando el valor cambia, se redibujan los componentes que lo leen.

```jsx
import { createContext, useContext, useState } from "react";

const Tema = createContext(null);

function Boton() {
  const { tema, cambiar } = useContext(Tema);
  return <button onClick={cambiar}>Tema: {tema}</button>;
}

function App() {
  const [tema, setTema] = useState("claro");
  const cambiar = () =>
    setTema(t => (t === "claro" ? "oscuro" : "claro"));

  return (
    <Tema value={{ tema, cambiar }}>
      <Boton />
      <Boton />
    </Tema>
  );
}
```
@ Tema: claroTema: claro
@ await click("button"); | Tema: oscuroTema: oscuro

?? Tocas un solo botón. ¿Por qué cambian los dos?
+ Leen el mismo valor, que vive en `App`
- Porque son el mismo componente | Dos `Boton` con su propio estado irían por separado.
- Porque el contexto redibuja toda la app | Redibuja a quienes lo leen.
= Un solo dato, dos lectores.

## Un hook propio para leerlo
Si alguien usa el contexto fuera de su proveedor, recibe el valor inicial, `null`, y falla con un mensaje confuso.

Un hook pequeño lo soluciona: comprueba, avisa con claridad y evita repetir `useContext` por todas partes.

```jsx
import { createContext, useContext } from "react";

const Idioma = createContext(null);

function useIdioma() {
  const valor = useContext(Idioma);
  if (!valor) throw new Error("Falta el proveedor de Idioma");
  return valor;
}

const TEXTOS = { es: "Hola", pt: "Olá" };
const Titulo = () => <h1>{TEXTOS[useIdioma()]}</h1>;

function App() {
  return (
    <Idioma value="pt">
      <Titulo />
    </Idioma>
  );
}
```
@ Olá

? ¿Qué muestra?
```jsx
import { createContext, useContext } from "react";

const Color = createContext("rojo");
const Ver = () => <p>{useContext(Color)}</p>;

function App() {
  return (
    <>
      <Ver />
      <Color value="azul"><Ver /></Color>
    </>
  );
}
```
+ `rojoazul`
- `azulazul` | El primero está fuera del proveedor: usa el valor inicial.
- `rojorojo` | El segundo tiene un proveedor justo encima.
= Cada uno recibe el valor del proveedor más cercano hacia arriba.

## Error típico: contexto antes de tiempo
El contexto esconde de dónde vienen los datos, y un componente que lo usa ya no funciona solo. Antes de crearlo, prueba dos cosas: pasar las props uno o dos niveles, o usar `children`.

Resérvalo para lo que de verdad es de toda la app: la persona conectada, el tema, el idioma.

```jsx
function Pagina({ children }) {
  return <main>{children}</main>; // no necesita saber nada
}
function Perfil({ usuario }) {
  return <p>{usuario.nombre}</p>;
}

function App() {
  const usuario = { nombre: "Ana" };
  return (
    <Pagina>
      <Perfil usuario={usuario} />
    </Pagina>
  );
}
```
@ Ana

?? ¿Cómo evitó este ejemplo pasar `usuario` por `Pagina`?
+ `App` crea `Perfil` directamente y lo mete como `children`
- `Pagina` lo recibe sin mostrarlo | No recibe nada: mira sus props.
- Con una variable global | `usuario` está dentro de `App`.
= Muchas veces basta con reordenar quién crea a quién.
