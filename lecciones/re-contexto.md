## Datos para todos
Imagina que quieres enviar una carta a tu amigo que vive en el mismo edificio, pero en vez de pasarla por cada vecino, la dejas en la oficina de correos del edificio; así cualquiera que la necesite la recoge directamente. En React, `createContext` crea esa oficina y el `Provider` la abre para los componentes bajo él.

En el ejemplo se declara `const Usuario = createContext(null)`, luego `App` envuelve a `Cabecera` con `<Usuario value={{ nombre: "Ana" }}>`, y dentro `Saludo` usa `useContext(Usuario)` para obtener el nombre y mostrarlo. El componente `Cabecera` no necesita saber nada del usuario, solo renderiza `Saludo`.

Un error frecuente es olvidar envolver el árbol con el `Provider`, lo que hace que `useContext` devuelva el valor inicial (`null`) y provoque errores inesperados. Recuerda que el `Provider` se escribe con la etiqueta del contexto y recibe la prop `value`.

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
El contexto no guarda datos, solo los transporta. El valor real vive en un `useState` de un componente superior, y puedes compartir también la función para modificarlo. Cuando el valor cambia, React redibuja automáticamente a todos los componentes que lo leen.

En el código se crea `const Tema = createContext(null)` y en `App` se define `const [tema, setTema] = useState("claro")`. Se pasa un objeto `{ tema, cambiar }` como `value` al proveedor. El componente `Boton` desestructura ese objeto con `const { tema, cambiar } = useContext(Tema)` para mostrar el estado actual y cambiarlo al hacer clic.

Evita poner lógica compleja directamente en el `value` del proveedor. Si necesitas derivar datos, hazlo en el componente que contiene el `useState` y pasa solo el resultado. Así mantienes el contexto ligero y fácil de depurar.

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
Si un componente usa el contexto fuera de su proveedor, recibe el valor inicial, `null`, y falla con un mensaje confuso. Un hook propio soluciona esto: comprueba que el valor existe, avisa con claridad si falta el proveedor y evita repetir `useContext` por todas partes.

En el ejemplo se define `function useIdioma()` que llama a `useContext(Idioma)`. Si el valor es falso, lanza un error claro: `throw new Error("Falta el proveedor de Idioma")`. Luego, `Titulo` usa `useIdioma()` para obtener el idioma y mostrar el texto correspondiente desde el objeto `TEXTOS`.

Este patrón es muy útil en aplicaciones grandes. Al centralizar la validación en un hook, te aseguras de que cualquier componente que use `useIdioma` tenga acceso seguro al contexto. Si olvidas el proveedor, el error te dirá exactamente qué falta.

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
El contexto esconde de dónde vienen los datos, y un componente que lo usa ya no funciona solo. Antes de crear un contexto, prueba dos cosas: pasar las props uno o dos niveles, o usar `children`. Si la solución es simple, no uses contexto.

En el ejemplo, `Pagina` recibe `children` y los renderiza dentro de un `main`. `Perfil` recibe `usuario` como prop y muestra su nombre. `App` pasa `usuario` a `Perfil` y lo envuelve en `Pagina`. No se usa contexto porque solo hay un nivel intermedio.

Reserva el contexto para lo que de verdad es de toda la app: la persona conectada, el tema, el idioma. Si solo necesitas pasar un dato a un hijo o nieto, las props son más simples y fáciles de entender. No compliques lo que se puede resolver con una prop.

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
