## Importa la forma, no el nombre
En TypeScript el tipo de un objeto se decide por sus propiedades, igual que reconoces a una persona por su ropa y no por su nombre. Esa idea se llama tipado estructural: si tiene lo que se pide, vale. No necesitas declarar que implementa una interfaz, solo que su forma coincide.

El código define `interface ConNombre` con una propiedad `nombre`. La función `saludar` acepta cualquier argumento que tenga esa propiedad. El objeto literal `perro` tiene `nombre` y `patas`; al pasarlo a `saludar` solo se usa `nombre`. Lo mismo ocurre con la instancia de `Tienda`, que expone `nombre` mediante el constructor público.

Tip: no declares una interfaz solo para “marcar” objetos; confía en la forma. Un error común es crear una clase que implementa una interfaz pero olvidar alguna propiedad; TypeScript no lo detectará si la usas como literal, así que revisa siempre que la forma coincida.

```ts
interface ConNombre {
  nombre: string;
}
function saludar(alguien: ConNombre) {
  console.log("Hola, " + alguien.nombre);
}

const perro = { nombre: "Toby", patas: 4 };
saludar(perro);

class Tienda {
  constructor(public nombre: string) {}
}
saludar(new Tienda("Andes"));
```
> Hola, Toby
> Hola, Andes

? `Tienda` nunca dijo `implements ConNombre`. ¿Por qué se acepta?
+ Tiene un `nombre` de tipo `string`, y es lo único que se pide
- Las clases aceptan cualquier interfaz | Solo si tienen lo que pide.
- Porque `nombre` es público en todos lados | Ser público ayuda, pero lo que decide es la forma.
= `implements` sirve igual: te avisa en la clase, y no más tarde, donde se usa.

## Propiedades de más
Cuando escribes un objeto literal directamente, TypeScript verifica que no haya propiedades inesperadas; sirve como defensa contra errores de tipeo, como escribir `colr` en vez de `color`. Si el objeto proviene de una variable, esas propiedades extra no se rechazan porque la variable ya tiene un tipo más amplio.

En el ejemplo `interface Opciones` permite `color` y `ancho` opcionales. La llamada `dibujar({ colr: "rojo" })` falla porque `colr` no está definido en la interfaz. En cambio, la variable `guardadas` contiene `color` y `alto`; al pasarla a `dibujar` TypeScript la acepta aunque `alto` no sea parte de `Opciones`, pues la variable tiene un tipo superset.

Tip: si necesitas evitar propiedades extra en variables, usa `as const` o declara el tipo exacto con `type`. También puedes activar `exactOptionalPropertyTypes` para mayor rigor.

```ts
interface Opciones {
  color?: string;
  ancho?: number;
}
function dibujar(o: Opciones) {
  console.log(o.color ?? "negro");
}

dibujar({ colr: "rojo" });

const guardadas = { color: "azul", alto: 5 };
dibujar(guardadas);
```
! 9 2561

? ¿Qué error evita esta regla?
+ Escribir `colr` y no entender por qué sale negro
- Pasar objetos demasiado grandes | El tamaño no importa: la variable `guardadas` también tiene de más.
- Olvidar una propiedad obligatoria | Eso se revisa siempre, con o sin esta regla.
= Las propiedades opcionales son las que más lo necesitan: sin esto, el error pasaría en silencio.

## Claves que no conoces
Un diccionario es un objeto cuyas claves no se conocen de antemano; se declara con una firma de índice `[clave: string]: Tipo`. TypeScript asume que cualquier clave puede existir y que su valor tiene el tipo indicado, aunque en tiempo de ejecución puede faltar.

El ejemplo crea `stock` como `{ [producto: string]: number }`. Se añaden entradas con `stock["pan"] = 5` y `stock.miel = 2`. La función `hay` devuelve el valor o `0` usando el operador de coalescencia `??`. Al iterar con `Object.entries` se obtienen pares `[nombre, n]` que se imprimen en mayúsculas.

Tip: si tu proyecto usa `noUncheckedIndexedAccess`, el acceso `stock[producto]` devuelve `number | undefined`; entonces debes comprobar la existencia antes de usarlo. Sin esa opción, recuerda siempre validar que la clave exista para evitar `undefined` inesperado.

```ts
const stock: { [producto: string]: number } = {};
stock["pan"] = 5;
stock.miel = 2;

function hay(producto: string): number {
  return stock[producto] ?? 0;
}
console.log(hay("pan"), hay("sal"));

for (const [nombre, n] of Object.entries(stock)) {
  console.log(nombre.toUpperCase(), n);
}
```
> 5 0
> PAN 5
> MIEL 2

? Solo existen las claves `"alta"` y `"baja"`. ¿Qué tipo conviene?
+ `Record<"alta" | "baja", number>`
- `Record<string, number>` | Aceptaría `prioridad.altta` sin avisar.
- `{ [k: string]: number }` | Es lo mismo que el anterior.
= Cuanto más preciso es el tipo, más errores encuentra.

## Sumar tipos
El operador `&` combina dos tipos creando uno que contiene todas sus propiedades, como juntar dos piezas de un rompecabezas. Es útil cuando quieres que un valor cumpla simultáneamente varios requisitos, similar a `extends` pero aplicable a tipos ya definidos.

En el código `type Nota = { titulo: string } & Fechas;` produce un tipo con `titulo`, `creado` y opcionalmente `editado`. El objeto `n` cumple esa forma y `Object.keys(n)` muestra sus claves. Con `interface` el mismo nombre se fusiona automáticamente: `Config` termina con `idioma` y `oscuro` sin usar `&`.

Tip: al combinar tipos con `&` ten cuidado de no crear conflictos; si dos tipos declaran la misma propiedad con tipos incompatibles, el resultado será `never`. Con `interface` la fusión es segura siempre que los tipos coincidan.

```ts
type Fechas = { creado: string; editado?: string };
type Nota = { titulo: string } & Fechas;

const n: Nota = { titulo: "Ideas", creado: "hoy" };
console.log(Object.keys(n).join(" "));

interface Config { idioma: string }
interface Config { oscuro: boolean }
const c: Config = { idioma: "es", oscuro: true };
console.log(c.oscuro);
```
> titulo creado
> true

? ¿Para qué sirve que las interfaces se sumen?
+ Para agregar algo a un tipo ajeno, como una propiedad a `Window`
- Para repetir menos código | Se escribe lo mismo; lo útil es que puede estar en otro archivo.
- Para crear uniones | Eso es `|`, y significa otra cosa.
= Con `|`, uno de los dos; con `&`, los dos a la vez.

## Error típico: confundir & con |
El operador `&` exige que un valor sea simultáneamente de ambos tipos. Si los tipos son incompatibles, el resultado es `never`, un tipo que nunca tiene valores. Es como intentar que algo sea a la vez redondo y cuadrado.

En el ejemplo `type Los2 = A & B;` une `{ id: string; nombre: string }` y `{ id: number }`. Como `id` no puede ser string y number a la vez, `Los2` se vuelve `never`. La función `ver` intenta usar `x.id` como string, pero nunca podrá recibir un valor válido; la asignación `const uno: Los2 = …` produce error de tipo.

Tip: evita mezclar tipos que comparten propiedades con tipos diferentes. Si necesitas que una propiedad acepte varios tipos, usa la unión `|` en esa propiedad, por ejemplo `id: string | number`, en lugar de combinar los objetos completos con `&`.

```ts
type A = { id: string; nombre: string };
type B = { id: number };

type Los2 = A & B;

function ver(x: Los2) {
  const id: string = x.id;
  return id;
}
const uno: Los2 = { id: "7", nombre: "Ana" };
console.log(typeof uno);
```
! 10 2322

? ¿Qué es el tipo `T`?
```ts
type T = ("a" | "b" | "c") & ("b" | "c" | "d");
```
+ `"b" | "c"`
- `"a" | "b" | "c" | "d"` | Eso es la unión, con `|`.
- `never` | Sería así si no tuvieran nada en común.
= Con textos concretos, `&` deja lo que está en los dos lados.
