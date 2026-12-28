## Ponerle nombre a una forma
Una `interface` describe qué propiedades tiene un objeto. Le das un nombre una vez y lo usas en todas partes.

TypeScript exige que estén todas y que no sobre ninguna escrita por error.

```ts
interface Producto {
  nombre: string;
  precio: number;
}

function mostrar(p: Producto): string {
  return `${p.nombre} cuesta $${p.precio}`;
}

console.log(mostrar({ nombre: "Pan", precio: 2 }));
```
> Pan cuesta $2

? ¿Qué está mal aquí?
```ts
interface Producto {
  nombre: string;
  precio: number;
}
const p: Producto = { nombre: "Pan" };
```
! 5 2741
+ Falta la propiedad `precio`
- `Producto` tendría que ser una clase | Una interfaz sirve para cualquier objeto, sin `new`.
- Hay que escribir `new Producto()` | Las interfaces no se crean: solo describen.
= Todas las propiedades son obligatorias, salvo que digas lo contrario.

## Opcional y de solo lectura
Con `?` una propiedad puede faltar. Antes de usarla, TypeScript te obliga a pensar en ese caso.

Con `readonly` se puede leer, pero no reasignar. Es ideal para un `id`.

```ts
interface Contacto {
  readonly id: number;
  nombre: string;
  telefono?: string;
}

const ana: Contacto = { id: 1, nombre: "Ana" };

console.log(ana.telefono ?? "Sin teléfono");
ana.id = 2;
```
! 10 2540

? ¿Qué va en el hueco? `telefono` es opcional.
```ts
interface Contacto { telefono?: string }

function largo(c: Contacto): number {
  return ____;
}
console.log(largo({}));
```
> 0
+ `c.telefono?.length ?? 0`
- `c.telefono.length` | Puede ser `undefined`: TypeScript no te deja, y tiene razón.
- `c.telefono?.length` | Si falta, devuelve `undefined`, y prometiste un `number`.
= `?.` se detiene si no hay nada y `??` pone el valor de repuesto.

## Ampliar sin repetir
Con `extends`, una interfaz recibe las propiedades de otra y agrega las suyas.

Donde se pide un `Libro` puedes pasar un `LibroDigital`: tiene todo lo que hace falta, y algo más.

```ts
interface Libro {
  titulo: string;
  paginas: number;
}
interface LibroDigital extends Libro {
  formato: "pdf" | "epub";
}

const resumen = (l: Libro) =>
  `${l.titulo}, ${l.paginas} páginas`;

const guia: LibroDigital = {
  titulo: "Guía", paginas: 90, formato: "pdf"
};
console.log(resumen(guia));
```
> Guía, 90 páginas

?? ¿Se puede al revés: pasar un `Libro` donde se pide un `LibroDigital`?
+ No, porque le falta `formato`
- Sí, son compatibles en los dos sentidos | Solo en uno: el que tiene más sirve como el que tiene menos.
- Sí, y `formato` queda vacío | TypeScript no inventa valores: marca que falta.
= Lo que cuenta es la forma. Tener de más está bien; tener de menos, no.

## Error típico: type o interface
Los dos dan nombre a la forma de un objeto y casi siempre son intercambiables. La diferencia: `type` también sirve para uniones, tuplas y funciones; `interface` se puede ampliar con `extends`.

Elige uno para los objetos y sé constante. Mezclarlos sin motivo confunde más que cualquiera de los dos.

```ts
type Id = string | number;
type Punto = { x: number; y: number };

interface Lugar extends Punto {
  id: Id;
}

const casa: Lugar = { id: "a1", x: 3, y: 4 };
console.log(Math.hypot(casa.x, casa.y));
```
> 5

? ¿Cuál de estos solo se puede escribir con `type`?
+ `string | number`
- `{ nombre: string }` | Un objeto se puede describir con los dos.
- Un objeto con propiedades opcionales | El `?` funciona igual en `interface`.
= Una unión no es la forma de un objeto, así que necesita `type`.
