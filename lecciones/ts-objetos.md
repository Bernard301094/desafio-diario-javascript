## Importa la forma, no el nombre
En Java, una clase cumple una interfaz solo si lo declara. En TypeScript alcanza con tener las propiedades que se piden. Se llama tipado estructural.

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
Si escribes el objeto en el lugar, TypeScript rechaza lo que no esperaba: casi siempre es un error de tipeo. Si viene de una variable, puede tener de más.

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
Un diccionario tiene claves que se van a saber después. Se escribe con `[clave: string]`, o de forma más corta con `Record`.

TypeScript supone que cualquier clave existe. Con `noUncheckedIndexedAccess` te obliga a comprobarlo; si no está activado, hazlo tú.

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
`&` junta dos tipos: el resultado tiene todo lo de los dos. Es parecido a `extends`, y sirve también con uniones y tipos ya hechos.

Dos `interface` con el mismo nombre se suman solas. Con `type`, da un error.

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
`string & number` pide algo que sea las dos cosas. No existe: el tipo es `never`. Pasa lo mismo cuando dos objetos se contradicen.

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
