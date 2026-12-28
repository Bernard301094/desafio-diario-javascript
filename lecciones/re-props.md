## Datos que entran
Las props son los parámetros de un componente. Se escriben como atributos y llegan juntas en un objeto, que casi siempre se separa con destructuring.

El mismo componente, con datos distintos, sirve muchas veces.

```jsx
function Tarjeta({ nombre, puntos }) {
  return <p>{nombre}: {puntos} puntos</p>;
}

function App() {
  return (
    <>
      <Tarjeta nombre="Ana" puntos={30} />
      <Tarjeta nombre="Leo" puntos={12 + 5} />
    </>
  );
}
```
@ Ana: 30 puntosLeo: 17 puntos

? ¿Qué diferencia hay entre `puntos={30}` y `puntos="30"`?
+ El primero es un número y el segundo, un texto
- Ninguna, React lo convierte | No convierte nada: llega lo que escribiste.
- El segundo da un error | Es válido, y por eso el fallo aparece después, al sumar.
= Entre comillas siempre es texto. Para todo lo demás, llaves.

## Valores por defecto
Si una prop no llega, vale `undefined`. Dale un valor de repuesto en el destructuring, igual que en cualquier función.

Una prop escrita sola, como `activo`, equivale a `activo={true}`.

```jsx
function Boton({ texto = "Aceptar", activo = false }) {
  return <button disabled={!activo}>{texto}</button>;
}

function App() {
  return (
    <>
      <Boton />
      <Boton texto="Enviar" activo />
    </>
  );
}
```
@ AceptarEnviar

? ¿Qué muestra?
```jsx
function Precio({ valor, moneda = "$" }) {
  return <p>{moneda}{valor}</p>;
}
function App() {
  return <Precio valor={5} />;
}
```
+ `$5`
- `5` | `moneda` no llegó, así que usa su valor por defecto.
- `undefined5` | React no dibuja `undefined`, y además aquí hay un repuesto.
= El valor por defecto entra solo cuando la prop falta.

## Lo que va dentro: children
Lo que escribes entre la etiqueta que abre y la que cierra llega como `children`. Sirve para componentes que envuelven a otros: marcos, tarjetas, diálogos.

El marco no necesita saber qué lleva dentro.

```jsx
function Marco({ titulo, children }) {
  return (
    <section>
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}

function App() {
  return (
    <Marco titulo="Aviso">
      <p>Mañana no hay clase.</p>
      <button>Entendido</button>
    </Marco>
  );
}
```
@ AvisoMañana no hay clase.Entendido

? ¿Qué va en el hueco para que se vea el texto?
```jsx
function Alerta({ children }) {
  return <strong>¡{____}!</strong>;
}
function App() {
  return <Alerta>Cuidado</Alerta>;
}
```
@ ¡Cuidado!
+ `children`
- `props.children` | Aquí ya separaste las props: no existe ninguna variable `props`.
- `"children"` | Entre comillas es solo una palabra.
= `children` es una prop más, solo que se escribe entre las etiquetas.

## Error típico: cambiar las props
Las props son de quien las envía. Un componente las lee, pero no las modifica: si necesita algo distinto, lo calcula en una variable suya.

Y si quiere avisar de algo hacia arriba, recibe una función y la llama. Los datos bajan, los avisos suben.

```jsx
import { useState } from "react";

function Opcion({ texto, alElegir }) {
  return <button onClick={() => alElegir(texto)}>{texto}</button>;
}

function App() {
  const [elegida, setElegida] = useState("ninguna");
  return (
    <>
      <p>Elegiste: {elegida}</p>
      <Opcion texto="Té" alElegir={setElegida} />
      <Opcion texto="Café" alElegir={setElegida} />
    </>
  );
}
```
@ Elegiste: ningunaTéCafé
@ await click("Café"); | Elegiste: CaféTéCafé

?? ¿Quién guarda qué opción está elegida?
+ `App`, y `Opcion` solo le avisa
- Cada `Opcion` guarda la suya | Entonces ninguna sabría qué pasó con las demás.
- Las dos partes, para estar seguros | Con dos copias, tarde o temprano dicen cosas distintas.
= El dato vive en el componente que está por encima de todos los que lo necesitan.
