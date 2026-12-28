## Un tipo que recorre otro
Un tipo mapeado crea uno nuevo pasando por cada clave de otro. `[K in keyof T]` es como un `for` de tipos.

```ts
interface Tarea { titulo: string; hecha: boolean }

type Errores<T> = { [K in keyof T]?: string };

function revisar(t: Tarea): Errores<Tarea> {
  return t.titulo ? {} : { titulo: "Falta el título" };
}
console.log(revisar({ titulo: "", hecha: false }));

const mal: Errores<Tarea> = { fecha: "x" };
```
! 10 2561

? ¿Qué es el tipo `T`?
```ts
interface P { x: number; y: number }
type T = { [K in keyof P]: string };
```
+ `{ x: string; y: string }`
- `{ x: number; y: number }` | Las claves se conservan; el tipo es el que pusiste.
- `{ K: string }` | `K` es el nombre de la variable que recorre las claves.
= Si mañana `Tarea` tiene otro campo, `Errores<Tarea>` lo incluye solo.

## Poner y quitar modificadores
`?` y `readonly` se agregan delante o detrás. Con un `-` se quitan. Así están hechos los utility types que ya usaste.

```ts
type MiPartial<T> = { [K in keyof T]?: T[K] };
type Completo<T> = { [K in keyof T]-?: T[K] };
type Editable<T> = { -readonly [K in keyof T]: T[K] };

interface Perfil {
  readonly id: number;
  apodo?: string;
}

const p: Completo<Perfil> = { id: 1, apodo: "Ani" };
console.log(p.apodo.length);

const e: Editable<Perfil> = { id: 1 };
e.id = 2;
console.log(e.id);

p.id = 3;
```
! 17 2540

? ¿Cómo se llama el utility type que hace lo mismo que `Completo`?
+ `Required`
- `Partial` | Es el contrario: vuelve todo opcional.
- `Readonly` | Agrega `readonly`; no toca los opcionales.
= No hace falta escribirlos: están en TypeScript. Verlos por dentro ayuda a crear los que no están.

## Partir de una lista
También se puede recorrer una unión de textos. Es lo que hace `Record`.

Si a la lista le agregas un caso, TypeScript te muestra cada objeto al que le falta.

```ts
type Estado = "pendiente" | "pagado" | "enviado";

const colores: { [E in Estado]: string } = {
  pendiente: "amarillo",
  pagado: "verde",
  enviado: "azul"
};
console.log(colores.pagado);

const textos: Record<Estado, string> = {
  pendiente: "Por pagar",
  pagado: "Listo"
};
```
! 10 2741

? ¿Qué ventaja tiene sobre un `switch`?
+ Que falte un caso es un error, sin escribir nada especial
- Se ejecuta más rápido | La diferencia no se nota.
- Acepta estados nuevos sin cambiarlo | Al contrario: te obliga a agregarlos.
= Un objeto con todos los casos es muchas veces más claro que el `switch`.

## Cambiar los nombres
Con `as` cambias la clave mientras la recorres. Junto con los textos de plantilla, arma nombres nuevos.

`Capitalize` pone la primera en mayúscula. Si la clave da `never`, desaparece.

```ts
interface Datos { nombre: string; edad: number }

type Cambios<T> = {
  [K in keyof T as `on${Capitalize<string & K>}`]: (v: T[K]) => void
};

const c: Cambios<Datos> = {
  onNombre: v => console.log(v.toUpperCase()),
  onEdad: v => console.log(v + 1)
};
c.onNombre("ana");
c.onEdad(30);
```
> ANA
> 31

? ¿Qué es el tipo `T`?
```ts
interface P { id: number; nombre: string }
type T = { [K in keyof P as Exclude<K, "id">]: P[K] };
```
+ `{ nombre: string }`
- `{ id: number }` | `Exclude` quita `id`: es la que desaparece.
- `{ id: never; nombre: string }` | La clave que da `never` no queda en el tipo.
= Es exactamente lo que hace `Omit`.

## Error típico: tipos que nadie entiende
Se puede hacer casi cualquier cosa con tipos. Eso no quiere decir que convenga. Si para leer un tipo hay que resolver un acertijo, escribe el tipo a mano.

Un buen nombre y dos pasos pequeños valen más que una línea brillante.

```ts
interface Pedido { id: number; total: number; nota: string }

// en dos pasos, cada uno con nombre
type CamposEditables = Omit<Pedido, "id">;
type Edicion = Partial<CamposEditables>;

function editar(p: Pedido, cambios: Edicion): Pedido {
  return { ...p, ...cambios };
}
const p = { id: 1, total: 50, nota: "" };
console.log(editar(p, { nota: "frágil" }).nota);
editar(p, { id: 2 });
```
! 12 2353

? ¿Cuándo vale la pena un tipo mapeado propio?
+ Cuando evita repetir a mano algo que tiene que cambiar junto
- Siempre que se pueda | Cada uno es algo más que hay que entender.
- Nunca: están los utility types | Hay casos que no cubren, como `Errores`.
= La prueba: ¿alguien que llega mañana lo entiende en un minuto?
