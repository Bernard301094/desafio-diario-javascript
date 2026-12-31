## Ponerle nombre a una forma
Una `interface` actúa como un molde: imagina una plantilla de receta que indica qué ingredientes (propiedades) necesita un plato (objeto). TypeScript usa esa plantilla para comprobar que el objeto tenga exactamente lo indicado, ni más ni menos.

En el ejemplo se declara `interface Producto` con `nombre` y `precio`. La función `mostrar` recibe un parámetro `p: Producto`, por lo que TypeScript exige que cualquier argumento tenga esas dos propiedades. Al pasar `{ nombre: "Pan", precio: 2 }` el compilador lo acepta sin problemas.

Consejo: no añadas propiedades extra al crear el objeto; si lo haces, TypeScript mostrará un error y te evitará bugs inesperados.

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
El signo `?` marca una propiedad como opcional, similar a un ingrediente que puedes omitir en la receta. `readonly` es como un ingrediente sellado: puedes usarlo, pero no cambiarlo después de haberlo puesto.

En `interface Contacto` `telefono?` permite que el objeto no tenga esa clave, y `readonly id` impide reasignar `id`. El objeto `ana` se crea sin `telefono`; al imprimir `ana.telefono ?? "Sin teléfono"` se muestra el mensaje alternativo. Intentar `ana.id = 2` genera error de compilación.

Error frecuente: olvidar comprobar la existencia de una propiedad opcional antes de usarla; siempre usa el operador de coalescencia (`??`) o una verificación `if` para evitar `undefined`.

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
`extends` permite que una interfaz herede las propiedades de otra, como si una receta base se ampliara con ingredientes extra. Así no repites código y mantienes consistencia.

Se define `interface Libro` y luego `interface LibroDigital extends Libro` añadiendo `formato`. La función `resumen` espera un `Libro`, por lo que puede recibir tanto un `Libro` como un `LibroDigital`. Al pasar `guia` (tipo `LibroDigital`) la función funciona porque contiene todas las propiedades de `Libro`.

Tip: usa `extends` cuando varias interfaces comparten un conjunto de propiedades; evita crear interfaces duplicadas que solo difieran en un par de campos.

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
`type` y `interface` cumplen roles similares, pero `type` es más flexible: permite crear alias para uniones, tuplas o funciones, mientras que `interface` solo describe objetos y puede ampliarse con `extends`.

En el ejemplo `type Id = string | number` y `type Punto = { x: number; y: number }` definen alias simples. Luego `interface Lugar extends Punto` combina esas definiciones y agrega `id`. El objeto `casa` cumple con ambas estructuras y se usa en `Math.hypot`.

Consejo: elige un estilo (preferiblemente `interface` para objetos) y mantenlo en todo el proyecto; mezclar ambos sin necesidad clara genera confusión y dificulta el mantenimiento.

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
