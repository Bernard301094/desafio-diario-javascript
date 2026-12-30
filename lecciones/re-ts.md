## Tipar las props
Describe las props con un tipo y TypeScript comprueba cada uso del componente: si falta una, sobra o es de otro tipo, lo sabes al escribir.

El editor, además, te sugiere cuáles existen.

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
Casi siempre se deduce: `useState(0)` es un número. Escribe el tipo cuando el valor inicial no cuenta toda la historia, como `null` o una lista vacía.

Después, TypeScript te obliga a contemplar el caso `null`.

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
Si escribes la función dentro del atributo, no hace falta ningún tipo: TypeScript lo sabe. Si la sacas fuera, tienes que decirle qué evento es y de qué elemento.

No hace falta memorizarlos: escribe primero el evento en línea, pasa el cursor por encima y copia el tipo.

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
En un componente genérico, TypeScript deduce `T` mirando todas las props. Si `valor` trae algo que no está en `opciones`, amplía `T` y el error se escapa.

`NoInfer<T>` dice: de aquí no deduzcas, solo comprueba. Así `T` sale únicamente de `opciones`.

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
No copies el mismo tipo en el componente, en el estado y en la petición. Defínelo una vez y saca los demás de él con `Pick`, `Omit` o `Producto["id"]`.

Para `children` usa `ReactNode`: acepta todo lo que React sabe dibujar.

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
