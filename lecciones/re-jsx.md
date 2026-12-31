## Una función que devuelve pantalla
Un componente de React es una función que devuelve lo que se tiene que ver. El JSX es el lenguaje que combina HTML y JavaScript, permitiendo escribir la estructura de la interfaz dentro del código. Al usar una función, React puede volver a renderizarla cuando cambian los datos.

En el ejemplo, `Saludo` devuelve un párrafo con texto fijo. `App` devuelve un contenedor `div` que incluye un encabezado y dos instancias de `Saludo`. Cada llamada a `<Saludo />` crea un nuevo elemento en el DOM.

Recuerda que el nombre del componente debe empezar con mayúscula; de lo contrario React lo interpreta como una etiqueta HTML y no lo renderiza correctamente.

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
Dentro del JSX, las llaves abren un espacio para cualquier expresión JavaScript: variables, funciones o cálculos. El contenido entre llaves debe devolver un valor, no una estructura de control completa.

En el código, `nombre` se convierte a mayúsculas con `toUpperCase()`, `total` se calcula con `reduce`, y se muestra dentro de un párrafo. La expresión ternaria decide si se muestra “Envío gratis” o “Falta poco”.

Evita colocar instrucciones como `if` o `for` directamente entre llaves; usa expresiones ternarias o métodos como `map` para mantener el código limpio y funcional.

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
Para mostrar elementos solo bajo ciertas condiciones, React ofrece dos patrones: el operador `&&` para mostrar algo si es verdadero, y el ternario `? :` para elegir entre dos opciones.

En el ejemplo, `conectado` es verdadero, así que se muestra “En línea”. Como `mensajes` es cero, la condición `mensajes > 0` es falsa y el párrafo de mensajes no aparece en pantalla.

React no dibuja valores como `false`, `null` o `undefined`. Aprovecha esto para ocultar elementos sin necesidad de lógica adicional compleja.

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
JSX se parece a HTML, pero tiene reglas propias: usa `className` en lugar de `class`, `htmlFor` en lugar de `for`, y todas las etiquetas deben cerrarse, incluso las vacías como `<br />`.

El código muestra un `label` con `htmlFor` vinculado a un `input` con `id`. El estilo se aplica con un objeto JavaScript dentro de `style`, usando `fontWeight` en lugar de `font-weight`.

Si un componente devuelve varios elementos sin un contenedor padre, usa la fragmentación `<>` y `</>` para evitar añadir `div` innecesarios al DOM.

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
