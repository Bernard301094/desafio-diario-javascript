## Un tipo a partir de otro
Tienes `Tarea` y necesitas una versión donde todo sea opcional, para guardar cambios. No la copies: `Partial<Tarea>` la crea.

Si mañana agregas una propiedad a `Tarea`, la otra se actualiza sola.

```ts
interface Tarea {
  id: number;
  texto: string;
  hecha: boolean;
}

function cambiar(t: Tarea, cambios: Partial<Tarea>): Tarea {
  return { ...t, ...cambios };
}

const t = { id: 1, texto: "Leer", hecha: false };
console.log(cambiar(t, { hecha: true }));
```
> { id: 1, texto: "Leer", hecha: true }

? ¿Qué es el tipo `Cambios`?
```ts
type Punto = { x: number; y: number };
type Cambios = Partial<Punto>;
```
+ `{ x?: number; y?: number }`
- `{ x: number } | { y: number }` | Eso obliga a tener al menos una. `Partial` permite que falten todas.
- `{ x: undefined; y: undefined }` | Pueden faltar o tener un número.
= `Required` hace lo contrario: vuelve todo obligatorio.

## Elegir y quitar
`Pick` se queda con las propiedades que nombras. `Omit` se queda con todas menos esas.

El caso más común: lo que llega de un formulario no tiene `id` todavía.

```ts
interface Usuario {
  id: number;
  nombre: string;
  clave: string;
}
type UsuarioNuevo = Omit<Usuario, "id">;
type Publico = Pick<Usuario, "id" | "nombre">;

function crear(datos: UsuarioNuevo): Publico {
  const usuario: Usuario = { id: 7, ...datos };
  return { id: usuario.id, nombre: usuario.nombre };
}

console.log(crear({ nombre: "Ana", clave: "secreta" }));
```
> { id: 7, nombre: "Ana" }

? ¿Qué va en el hueco para quitar solo la clave?
```ts
type User = { id: number; clave: string };
type Seguro = ____;

const u: Seguro = { id: 1 };
console.log(u.id);
```
> 1
+ `Omit<User, "clave">`
- `Pick<User, "clave">` | Se queda justo con la que quieres quitar.
- `Partial<User, "clave">` | `Partial` recibe un solo tipo y no quita nada.
= Si la lista de lo que quieres es corta, usa `Pick`; si es más corta la de lo que sobra, `Omit`.

## Diccionarios
`Record<Claves, Valor>` describe un objeto donde todas las claves tienen el mismo tipo de valor.

Con una unión como clave, TypeScript te obliga a cubrirlas todas: si agregas un nivel y olvidas su color, lo sabrás.

```ts
type Nivel = "bajo" | "medio" | "alto";

const colores: Record<Nivel, string> = {
  bajo: "verde",
  medio: "amarillo",
  alto: "rojo"
};

const cuenta: Record<string, number> = {};
for (const letra of "ana") {
  cuenta[letra] = (cuenta[letra] ?? 0) + 1;
}

console.log(colores.alto);
console.log(cuenta);
```
> rojo
> { a: 2, n: 1 }

? ¿Qué está mal?
```ts
type Nivel = "bajo" | "alto";
const puntos: Record<Nivel, number> = { bajo: 1 };
```
! 2 2741
+ Falta la clave `alto`
- Las claves tienen que ser `string` | Pueden ser una unión de textos, y es mejor.
- `1` no es un número válido | Lo es. El problema es lo que no está.
= `Record` con una unión exige todas las claves. Si pueden faltar, usa `Partial<Record<Nivel, number>>`.

## Error típico: repetir la definición
Copiar un tipo para cambiarle una propiedad funciona hoy. Dentro de un mes alguien corrige uno y olvida el otro, y TypeScript no puede avisarte: para él son dos tipos sin relación.

También puedes sacar el tipo de lo que ya existe: `typeof` da el de un valor y `ReturnType` el de lo que devuelve una función.

```ts
const PREDETERMINADO = { tema: "claro", tamano: 14 };
type Ajustes = typeof PREDETERMINADO;

function cargar(guardado: Partial<Ajustes>): Ajustes {
  return { ...PREDETERMINADO, ...guardado };
}
type Resultado = ReturnType<typeof cargar>;

const r: Resultado = cargar({ tamano: 18 });
console.log(r);
```
> { tema: "claro", tamano: 18 }

? ¿Qué es el tipo `Ajustes` del ejemplo?
```ts
const PREDETERMINADO = { tema: "claro", tamano: 14 };
type Ajustes = typeof PREDETERMINADO;
```
+ `{ tema: string; tamano: number }`
- `{ tema: "claro"; tamano: 14 }` | Eso sería con `as const`. Las propiedades de un objeto pueden cambiar.
- `object` | `typeof` conserva la forma completa.
= Una sola fuente de verdad: el valor. El tipo lo sigue.
