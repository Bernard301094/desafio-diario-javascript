## Las claves como tipo
`keyof T` da una unión con los nombres de las propiedades de `T`. Así una función acepta solo claves que existen.

`T[K]` es el tipo que tiene esa propiedad.

```ts
interface Producto { nombre: string; precio: number }

function leer<K extends keyof Producto>(p: Producto, clave: K): Producto[K] {
  return p[clave];
}

const miel = { nombre: "Miel", precio: 15 };
console.log(leer(miel, "nombre").toUpperCase());
console.log(leer(miel, "precio").toFixed(2));
leer(miel, "peso");
```
! 10 2345

? ¿Qué es el tipo `T`?
```ts
interface Producto { nombre: string; precio: number }
type T = Producto[keyof Producto];
```
+ `string | number`
- `"nombre" | "precio"` | Esas son las claves: `keyof Producto`.
- `Producto` | Es el tipo de los valores, no del objeto.
= `Producto["precio"]` es uno; con todas las claves, la unión de todos.

## Un tipo a partir de un valor
`typeof`, en un tipo, copia el tipo de una variable. Es útil cuando ya tienes el objeto y no quieres describirlo dos veces.

No es el mismo `typeof` que devuelve un texto al ejecutar.

```ts
const base = { idioma: "es", tamano: 16 };
type Config = typeof base;

function guardar(c: Config) {
  console.log(c.idioma, c.tamano);
}
guardar({ ...base, tamano: 20 });
guardar({ idioma: "es" });
```
! 8 2345

? ¿Qué es el tipo `T`?
```ts
const precios = { pan: 5, miel: 15 };
type T = keyof typeof precios;
```
+ `"pan" | "miel"`
- `string` | Se conocen las claves exactas del objeto.
- `number` | Ese es el tipo de los valores.
= `keyof typeof` se usa muchísimo: del objeto saca su tipo, y del tipo, sus claves.

## as const: no va a cambiar
`["alta", "baja"]` es un `string[]`, porque alguien podría agregar otra cosa. Con `as const` TypeScript guarda los valores exactos y no deja cambiarlos.

De esa lista puedes sacar el tipo: queda escrita en un solo lugar.

```ts
const NIVELES = ["alta", "media", "baja"] as const;
type Nivel = (typeof NIVELES)[number];

function pedir(n: Nivel) {
  console.log(NIVELES.indexOf(n) + 1);
}
pedir("media");
pedir("urgente");
```
! 8 2345

? ¿Qué gana frente a escribir `type Nivel = "alta" | "media" | "baja"`?
+ La lista también existe al ejecutar: sirve para mostrar las opciones
- Se comprueba más rápido | No cambia la velocidad.
- Acepta otros textos | Acepta exactamente los mismos.
= Un tipo desaparece al ejecutar. La constante se queda, y el tipo sale de ella.

## satisfies: revisar sin perder
Si anotas `const c: Record<string, …>`, TypeScript revisa, pero olvida qué claves tenía. `satisfies` revisa y conserva el tipo exacto.

```ts
type Ruta = { url: string; privada?: boolean };

const rutas = {
  inicio: { url: "/" },
  cuenta: { url: "/cuenta", privada: true }
} satisfies Record<string, Ruta>;

console.log(rutas.inicio.url);
console.log(Object.keys(rutas).length);
rutas.ayuda;
```
! 10 2339

? ¿Qué pasaría con `const rutas: Record<string, Ruta> = …`?
+ `rutas.ayuda` se aceptaría, y al ejecutar daría `undefined`
- Sería lo mismo | Cambia lo que TypeScript recuerda.
- No revisaría los objetos | Los revisa igual; lo que se pierde son las claves.
= Es ideal para objetos de configuración.

## Error típico: as para callar el error
`as` le dice a TypeScript «créeme». No convierte ni comprueba nada: si te equivocas, el error aparece al ejecutar, lejos de ahí.

El `!` hace lo mismo con `null`: promete que hay un valor.

```ts
interface Usuario { nombre: string; correos: string[] }

const datos = JSON.parse('{"nombre":"Ana"}') as Usuario;
console.log(datos.nombre);

try {
  console.log(datos.correos.length);
} catch {
  console.log("No había correos");
}
```
> Ana
> No había correos

? ¿Cuándo es razonable un `as`?
+ Cuando sabes algo que TypeScript no puede saber, y lo comprobaste
- Cuando un error no se entiende | Ese error suele tener razón.
- Al recibir datos de una API | Es donde más falla: conviene comprobar la forma.
= Con `unknown` y una función que revise los datos, la promesa se vuelve cierta.
