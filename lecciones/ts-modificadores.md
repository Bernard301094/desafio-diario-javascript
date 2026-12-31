## Las claves como tipo
`keyof` devuelve una unión de los nombres de las propiedades de un tipo. Así, una función puede aceptar únicamente claves que realmente existen en el objeto, evitando errores de acceso a campos inexistentes.

En el ejemplo, `leer` recibe un `Producto` y una clave `K` que extiende `keyof Producto`. Al llamar con "nombre" o "precio", el retorno tiene el tipo correcto: `string` o `number`. La llamada a `leer(miel, "peso")` falla en tiempo de compilación porque "peso" no es una clave válida.

Evita usar `keyof` con tipos que cambian frecuentemente; actualiza la definición del tipo cuando añades o eliminas propiedades para mantener la seguridad.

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
`typeof` en un contexto de tipo copia la forma de una variable existente. Así, cuando ya tienes un objeto, puedes usar su forma sin repetirla, manteniendo la coherencia entre el valor y el tipo.

El ejemplo crea `Config` como el tipo de `base`. La función `guardar` acepta cualquier objeto que coincida con ese tipo, y al pasar un objeto literal con `tamano: 20` TypeScript lo valida correctamente. La llamada con `{ idioma: "es" }` falla porque falta `tamano`.

No confundir el `typeof` de tipos con el operador de tiempo de ejecución. En tipos, `typeof` solo lee la forma, no ejecuta código.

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
`as const` convierte un array o objeto en un tipo literal, preservando cada valor exacto y evitando que se trate como un tipo genérico. Así, la lista queda inmutable y cada elemento es un literal específico.

Con `NIVELES` declarado como `as const`, el tipo `Nivel` se extrae como unión de "alta", "media" y "baja". La función `pedir` solo acepta esos valores, y la llamada con "urgente" genera un error de compilación.

Evita usar `as const` en variables que deban modificarse; el tipo se vuelve de solo lectura y cualquier intento de reasignación fallará.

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
`satisfies` permite validar que un objeto cumpla con una interfaz sin perder la información de sus claves. El tipo resultante conserva los nombres exactos de las propiedades.

En el ejemplo, `rutas` satisface `Record<string, Ruta>` pero mantiene las claves `inicio` y `cuenta`. Se puede acceder a `rutas.inicio.url` y contar las claves con `Object.keys(rutas).length`. La referencia a `rutas.ayuda` falla en tiempo de compilación.

No confundir `satisfies` con una asignación de tipo; no cambia el tipo real del objeto, solo verifica la compatibilidad.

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
El operador `as` es solo una promesa al compilador, no una comprobación. Si el valor no coincide con el tipo, el error aparecerá en tiempo de ejecución. El operador `!` hace lo mismo con `null` o `undefined`.

El ejemplo muestra que `datos` se interpreta como `Usuario` aunque el JSON solo contiene `nombre`. Acceder a `datos.correos.length` lanza una excepción en tiempo de ejecución. El bloque `try/catch` captura ese error.

Evita usar `as` para ignorar errores; en su lugar, valida el dato antes de usarlo o emplea tipos de unión con `null` y verifica su presencia.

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
