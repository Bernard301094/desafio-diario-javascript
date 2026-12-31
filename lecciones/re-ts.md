## Tipar las props
Imagina las props como una lista de ingredientes obligatorios para una receta. TypeScript actúa como un chef que revisa que no falte nada y que no pongas sal en lugar de azúcar antes de cocinar.

En el código, `TarjetaProps` define que `nombre` y `puntos` son obligatorios, mientras que `destacada` es opcional. Al usar `<Tarjeta>`, el editor te avisa si intentas pasar un texto donde se espera un número o si olvidas un campo requerido.

Evita escribir tipos inline directamente en la función. Crear un `type` o `interface` separado te permite reutilizar la definición y facilita el mantenimiento si cambias las reglas del componente.

```tsx
type TarjetaProps = {
  nombre: string;
  puntos: number;
  destacada?: boolean;
};

function Tarjeta({ nombre, puntos, destacada = false }: TarjetaProps) {
  return <p>{destacada && "★ "}{nombre}: {puntos}</p>;
}

function App() {
  return (
    <>
      <Tarjeta nombre="Ana" puntos={30} destacada />
      <Tarjeta nombre="Leo" puntos={12} />
    </>
  );
}
```
@ ★ Ana: 30Leo: 12

? ¿Cuál es el error?
```tsx
type Props = { texto: string };

function Aviso({ texto }: Props) {
  return <p>{texto}</p>;
}
const App = () => <Aviso mensaje="Hola" />;
```
! 6 2322
+ La prop se llama `texto`, no `mensaje`
- `texto` tiene que ser opcional | Entonces faltaría sin que nadie lo notara.
- Las comillas deberían ser llaves | Para un texto, las comillas están bien.
= Sin tipos, se vería un párrafo vacío y tendrías que buscar por qué.

## Tipar el estado
El estado es como una caja que cambia su contenido. Si empiezas con una caja vacía (null), TypeScript necesita saber que podría contener un objeto o seguir vacía para no fallar al intentar leer datos que no existen.

Aquí usamos `useState<Usuario | null>(null)`. Esto indica que `usuario` puede ser un objeto `Usuario` o `null`. La condición `if (!usuario)` protege el código para que solo acceda a `usuario.nombre` cuando realmente hay datos cargados.

No omitas la anotación de tipo si el valor inicial es ambiguo, como `null` o un array vacío. Si escribes solo `useState(null)`, TypeScript lo considerará de tipo `null` y no permitirá asignarle un objeto después.

```tsx
import { useState } from "react";

type Usuario = { id: number; nombre: string };

function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  if (!usuario) {
    return (
      <button onClick={() => setUsuario({ id: 1, nombre: "Ana" })}>
        Entrar
      </button>
    );
  }
  return <p>Hola, {usuario.nombre}</p>;
}
```
@ Entrar
@ await click("Entrar"); | Hola, Ana

? ¿Qué va en el hueco? La lista empieza vacía y guardará textos.
```tsx
import { useState } from "react";

function App() {
  const [notas, setNotas] = useState____([]);
  return (
    <button onClick={() => setNotas([...notas, "a"])}>
      {notas.length}
    </button>
  );
}
```
@ await click("button"); | 1
+ `<string[]>`
- `<string>` | Es una lista de textos, no un texto.
- `<[]>` | Ese tipo es el de una lista que siempre está vacía.
= De `[]` no se puede deducir qué va a haber dentro.

## Tipar los eventos
Los eventos son mensajes que React envía cuando algo pasa, como un clic o una escritura. Si defines la función fuera del componente, debes decirle a TypeScript qué tipo de mensaje espera para poder leer sus datos correctamente.

La función `escribir` recibe un parámetro `e` de tipo `ChangeEvent<HTMLInputElement>`. Esto le permite acceder a `e.target.value` con seguridad, sabiendo que viene de un campo de texto y no de otro elemento del DOM.

Si defines el manejador directamente en el atributo `onChange`, TypeScript lo infiere automáticamente. Solo necesitas declarar el tipo explícitamente cuando extraes la función para reutilizarla o probarla por separado.

```tsx
import { useState, type ChangeEvent } from "react";

function App() {
  const [correo, setCorreo] = useState("");

  function escribir(e: ChangeEvent<HTMLInputElement>) {
    setCorreo(e.target.value.trim());
  }

  return (
    <>
      <label>Correo <input onChange={escribir} /></label>
      <p>{correo.includes("@") ? "Válido" : "Falta la @"}</p>
    </>
  );
}
```
@ Correo Falta la @
@ await type("Correo", "a@b.co"); | Correo Válido

? ¿Qué tipo le pondrías a una prop `alGuardar` que recibe el texto y no devuelve nada?
+ `(texto: string) => void`
- `Function` | Acepta cualquier función: pierdes la comprobación de lo que recibe.
- `void` | Eso es lo que devuelve, no la función.
= El tipo dice qué recibe quien la escriba y qué se espera de vuelta.

## Que un dato no decida el tipo
A veces TypeScript intenta adivinar el tipo general mirando todas las entradas. Si una entrada es muy específica, puede 'contaminar' el tipo general. `NoInfer` le dice: 'no mires este dato para adivinar, solo comprueba que encaje'.

En `Props<T>`, `opciones` define el tipo `T`. Al usar `NoInfer<T>` en `valor`, TypeScript no amplía `T` si `valor` trae algo inesperado. Así, si `opciones` son strings, `valor` debe ser uno de esos strings, sin alterar el tipo base.

Usa `NoInfer` cuando tengas una lista de opciones y un valor seleccionado. Previene que un valor atípico en la prop `valor` fuerce a TypeScript a expandir el tipo genérico de forma incorrecta.

```tsx
interface Props<T extends string> {
  opciones: readonly T[];
  valor: NoInfer<T>;
}

function Elegida<T extends string>(p: Props<T>) {
  return <p>{p.opciones.indexOf(p.valor) + 1}</p>;
}

const App = () => (
  <Elegida opciones={["S", "M", "L"]} valor="M" />
);
```
@ 2

? Con `NoInfer`, ¿qué pasa si escribes `valor="XL"`?
+ Es un error: «XL» no está entre las opciones
- `T` pasa a incluir «XL» | Eso pasa sin `NoInfer`.
- Se acepta porque es un texto | `T` son esas tres opciones, no cualquier texto.
= Una prop decide el tipo y la otra lo obedece.

## Error típico: tipos que se repiten
Repetir la misma definición de tipo en varios lugares es como tener tres copias de una receta que puedes olvidar actualizar. Si cambias un campo, tienes que cambiarlo en todas las copias. Es mejor definirlo una vez y derivar el resto.

Definimos `Producto` una sola vez. Luego usamos `Omit<Producto, "id">` en `Fila` para pedir solo `nombre` y `precio`. También usamos `ReactNode` para `children`, que acepta cualquier elemento, texto o número que React pueda renderizar.

No copies y pegues interfaces similares. Usa utilidades como `Pick` o `Omit` para crear subtipos. Para `children`, siempre usa `ReactNode` en lugar de `JSX.Element` si quieres aceptar también textos simples o números.

```tsx
import type { ReactNode } from "react";

type Producto = { id: number; nombre: string; precio: number };

function Marco({ children }: { children: ReactNode }) {
  return <section>{children}</section>;
}
function Fila({ nombre, precio }: Omit<Producto, "id">) {
  return <p>{nombre}: ${precio}</p>;
}

const PRODUCTOS: Producto[] = [
  { id: 1, nombre: "Pan", precio: 2 }
];

const App = () => (
  <Marco>
    {PRODUCTOS.map(({ id, ...p }) => <Fila key={id} {...p} />)}
  </Marco>
);
```
@ Pan: $2

?? Agregas `stock` a `Producto`. ¿Qué pasa con `Fila`?
+ Lo pide también, porque su tipo sale de `Producto`
- Nada, hay que cambiarla a mano | Eso pasaría con el tipo copiado.
- Deja de compilar para siempre | TypeScript te muestra qué falta y lo agregas.
= Un cambio en un lugar y el compilador te lleva a todos los demás.
