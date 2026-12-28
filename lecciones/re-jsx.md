## Una función que devuelve pantalla
Un componente de React es una función que devuelve lo que se tiene que ver. Eso que parece HTML dentro de JavaScript se llama JSX.

El nombre va con mayúscula: así React lo distingue de una etiqueta normal, como `div`.

```jsx
function Saludo() {
  return <p>Hola desde un componente</p>;
}

function App() {
  return (
    <div>
      <h1>Mi app</h1>
      <Saludo />
      <Saludo />
    </div>
  );
}
```
@ Mi appHola desde un componenteHola desde un componente

?? ¿Qué pasa si lo llamas `saludo`, en minúscula, y escribes `<saludo />`?
+ React lo trata como una etiqueta HTML desconocida y no dibuja tu componente
- Funciona igual | La mayúscula no es un adorno: cambia lo que significa.
- Lanza un error de sintaxis | Es JSX válido, y por eso el fallo es silencioso.
= Con minúscula, etiqueta del navegador. Con mayúscula, componente tuyo.

## JavaScript entre llaves
Dentro del JSX, las llaves abren un espacio para cualquier expresión: una variable, una cuenta o una llamada.

Tiene que ser una expresión, algo que dé un valor. Un `if` o un `for` no entran, pero sí `? :` y `map`.

```jsx
function App() {
  const nombre = "Ana";
  const compras = [12, 8];
  const total = compras.reduce((a, n) => a + n, 0);

  return (
    <section>
      <h1>Hola, {nombre.toUpperCase()}</h1>
      <p>Total: ${total}</p>
      <p>{total > 15 ? "Envío gratis" : "Falta poco"}</p>
    </section>
  );
}
```
@ Hola, ANATotal: $20Envío gratis

? ¿Qué muestra?
```jsx
function App() {
  const n = 3;
  return <p>n + 1 es {n + 1}</p>;
}
```
+ `n + 1 es 4`
- `3 + 1 es 4` | La primera parte está fuera de las llaves: es texto tal cual.
- `4 es 4` | Solo se calcula lo que está entre llaves.
= Fuera de las llaves, texto. Dentro, JavaScript.

## Mostrar o no mostrar
Para mostrar algo solo a veces, usa `condición && <p>…</p>`. Para elegir entre dos cosas, `condición ? <A /> : <B />`.

React no dibuja `true`, `false`, `null` ni `undefined`. Por eso funciona.

```jsx
function App() {
  const conectado = true;
  const mensajes = 0;

  return (
    <div>
      {conectado ? <p>En línea</p> : <p>Desconectado</p>}
      {mensajes > 0 && <p>Tienes mensajes</p>}
    </div>
  );
}
```
@ En línea

? ¿Qué muestra?
```jsx
function App() {
  const mensajes = 0;
  return <p>Hola{mensajes && " tienes mensajes"}</p>;
}
```
+ `Hola0`
- `Hola` | Eso pasaría con `false`. El 0 es un número, y los números se dibujan.
- `Hola tienes mensajes` | 0 cuenta como falso, así que no llega a la segunda parte.
= Es un clásico. Compara siempre: `mensajes > 0 && …`.

## Error típico: escribir HTML
JSX se parece a HTML, pero es JavaScript. Las tres diferencias que más tropiezan: `className` en lugar de `class`, `htmlFor` en lugar de `for`, y todas las etiquetas se cierran, también `<br />`.

Además, un componente devuelve un solo elemento. Si no quieres un `div` de más, envuelve con `<>` y `</>`.

```jsx
function App() {
  return (
    <>
      <label htmlFor="correo">Correo</label>
      <input id="correo" className="campo" />
      <p style={{ color: "green", fontWeight: 700 }}>
        Todo bien
      </p>
    </>
  );
}
```
@ CorreoTodo bien

? ¿Por qué `style` lleva dos pares de llaves?
+ Las de afuera abren JavaScript y las de adentro son un objeto
- Es una forma especial de React para los estilos | No hay nada especial: es un objeto como cualquier otro.
- Porque son dos propiedades | Con una sola también irían dobles.
= Es un objeto de JavaScript: por eso se escribe `fontWeight` y no `font-weight`.
