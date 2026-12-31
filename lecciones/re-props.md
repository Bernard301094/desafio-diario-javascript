## Datos que entran
Las `props` funcionan como los argumentos que le pasas a una función; imagina que cada componente es una mini‑máquina que necesita piezas para operar. Esas piezas llegan agrupadas en un objeto y, al desestructurarlo, puedes usar cada pieza por su nombre. Así, el mismo componente puede servir para varios casos sin copiar código.

En el ejemplo se declara `function Tarjeta({ nombre, puntos })`. Cuando `App` escribe `<Tarjeta nombre="Ana" puntos={30} />` y `<Tarjeta nombre="Leo" puntos={12 + 5} />`, React crea dos objetos `{nombre:'Ana',puntos:30}` y `{nombre:'Leo',puntos:17}` que el componente descompone y muestra en un `<p>`. Cada llamada genera una tarjeta distinta con los datos que le pasaste.

Tip: no olvides que el orden de los atributos no importa, pero el nombre sí. Un error frecuente es escribir `puntos=30` sin llaves cuando el valor es una expresión; siempre usa `{}` para pasar variables o cálculos.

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
Cuando una `prop` no se envía, su valor es `undefined`. Puedes evitar que eso cause errores asignando un valor por defecto en la desestructuración, igual que en cualquier función. Así, si no llega `texto`, se mostrará "Aceptar" y si no llega `activo`, el botón no estará deshabilitado.

En el código se ve `function Boton({ texto = "Aceptar", activo = false })`. Cuando `App` escribe `<Boton />` y `<Boton texto="Enviar" activo />`, React pasa `{texto:'Aceptar',activo:false}` y `{texto:'Enviar',activo:true}` respectivamente. El botón se renderiza con el texto y el estado correcto.

Tip: evita confundir `activo` con `activo={true}`; en JSX, escribir solo `activo` equivale a `activo={true}`. Si quieres que sea falso por defecto, debes especificarlo explícitamente.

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
El contenido que colocas entre la etiqueta de apertura y cierre llega a la propiedad `children`. Es útil para componentes que actúan como contenedores, como marcos o diálogos, sin necesidad de saber qué hay dentro.

En el ejemplo, `function Marco({ titulo, children })` devuelve un `<section>` con un `<h2>` y luego `{children}`. Cuando `App` escribe `<Marco titulo="Aviso"><p>Mañana no hay clase.</p><button>Entendido</button></Marco>`, React pasa el `<p>` y el `<button>` como `children` y los inserta en la posición indicada.

Tip: recuerda que `children` puede ser cualquier cosa: texto, elementos JSX o incluso funciones. Si solo quieres un texto, no lo envuelvas en un fragmento; simplemente escribe el texto entre las etiquetas.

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
Las `props` son de quien las envía; un componente solo las lee. Si necesita algo distinto, lo calcula internamente. Para comunicar eventos hacia arriba, se pasa una función que el hijo llama cuando ocurre algo.

En el ejemplo, `Opcion` recibe `texto` y `alElegir`. Al hacer clic, ejecuta `alElegir(texto)`. `App` pasa `setElegida` como `alElegir`, por lo que al hacer clic en una opción, el estado `elegida` se actualiza y el texto cambia.

Tip: nunca modifiques directamente una prop dentro del hijo. Si necesitas un valor derivado, crea una variable local. Además, evita pasar funciones anónimas dentro de `render` si el componente es pesado; usa `useCallback` para optimizar.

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
