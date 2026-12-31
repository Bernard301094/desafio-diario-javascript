## Un tipo que recorre otro
Piensa en un tipo mapeado como una plantilla que copia las llaves de un objeto y les asigna un valor nuevo. Es como tomar una lista de tareas y crear una lista de errores para cada una sin escribir cada campo a mano.

En el código, `Errores<T>` usa `[K in keyof T]?` para hacer que todas las propiedades sean opcionales y de tipo `string`. La función `revisar` devuelve un objeto vacío si el título existe, o un error si falta. La última línea falla porque `fecha` no es una clave válida de `Tarea`.

Evita asumir que cualquier propiedad puede existir. Si intentas asignar una clave que no está en el tipo original, TypeScript te marcará un error, lo cual es bueno para evitar typos.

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
Los modificadores como `?` y `readonly` son como interruptores que puedes activar o desactivar en cada propiedad. El signo `-` sirve para quitar un modificador que ya estaba presente en el tipo original.

Aquí, `MiPartial` hace opcionales todas las propiedades de `T`. `Completo` usa `-?` para forzar que sean obligatorias. `Editable` quita `readonly` con `-readonly`. Al intentar cambiar `p.id` al final, falla porque `Perfil` mantiene su propiedad `id` como solo lectura.

No olvides que quitar un modificador no cambia el tipo de dato, solo su comportamiento. Si un campo es `readonly` en la interfaz original, necesitarás explícitamente quitarlo para poder editarlo luego.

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
Puedes mapear no solo objetos, sino también uniones de strings. Esto es útil para crear objetos donde cada clave de la unión debe tener un valor específico, asegurando que no falte ninguna.

El tipo `Estado` es una unión de tres strings. El objeto `colores` debe tener exactamente esas tres claves. `Record<Estado, string>` hace lo mismo. La variable `textos` falla porque le falta la clave `enviado`, y TypeScript te lo indica claramente.

Si agregas un nuevo estado a la unión `Estado`, TypeScript te obligará a actualizar todos los objetos que usen ese tipo mapeado. Esto previene errores en producción por estados olvidados.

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
Con la palabra clave `as` puedes cambiar el nombre de las claves mientras mapeas. Esto es poderoso para generar nombres de eventos o funciones automáticamente basados en las propiedades originales.

En `Cambios<T>`, la clave `K` se transforma en `on` seguido de la primera letra en mayúscula de `K`. Por eso `nombre` se convierte en `onNombre`. La función `c.onNombre` recibe el valor y lo imprime en mayúsculas, demostrando que el tipo de dato se conserva.

Cuidado con la sintaxis de `as`. Si la expresión resultante es `never`, esa propiedad desaparece del tipo final. Asegúrate de que el nombre generado sea válido y no cause conflictos con otras propiedades.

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
Aunque TypeScript permite crear tipos muy complejos, la legibilidad es clave. Si un tipo es difícil de entender, es mejor romperlo en pasos pequeños con nombres claros en lugar de usar una línea larga y críptica.

Aquí, `CamposEditables` usa `Omit` para quitar `id`, y `Edicion` usa `Partial` para hacer el resto opcional. La función `editar` combina el pedido original con los cambios. La última línea falla porque `id` no está en `Edicion`, protegiendo el campo inmutable.

Prioriza la claridad sobre la concisión. Un tipo con dos nombres descriptivos es más fácil de mantener que uno genérico. Si tu equipo no entiende el tipo en un vistazo, simplifícalo.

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
