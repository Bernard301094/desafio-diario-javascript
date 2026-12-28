## Solo tipos, sin código
Una librería escrita en JavaScript no tiene tipos. Un archivo `.d.ts` los describe aparte: dice qué hay, sin decir cómo funciona.

`declare` significa «esto existe, créeme». No genera nada al ejecutar.

```ts fijo
// saludos.js
export function saludar(nombre) {
  return "Hola, " + nombre;
}

// saludos.d.ts
export declare function saludar(
  nombre: string
): string;
```

? ¿Qué pasa si el `.d.ts` dice algo que no es cierto?
+ TypeScript le cree, y el error aparece al ejecutar
- TypeScript lo compara con el `.js` | No mira el código: solo la declaración.
- La función cambia para cumplirlo | Los tipos nunca cambian lo que se ejecuta.
= Es una promesa, como `as`. Por eso conviene que la genere la propia librería.

## Los tipos de los demás
Muchas librerías ya traen sus tipos. Para las que no, la comunidad los publica con el nombre `@types/…`, y se instalan como dependencia de desarrollo.

Los de Node están en `@types/node`, y los del navegador vienen con TypeScript: es la opción `lib`.

```bash fijo
npm install lodash
npm install --save-dev @types/lodash

# si no existen, aparece este error:
# Could not find a declaration file
# for module 'mi-libreria'
```

? ¿Por qué van en las dependencias de desarrollo?
+ Al ejecutar no hacen falta: los tipos ya desaparecieron
- Porque pesan mucho | El tamaño no es la razón.
- Porque pueden fallar | Cuando fallan, lo hacen al compilar.
= Las versiones tienen que coincidir: `@types/react` 19 es para React 19.

## Variables que llegan de afuera
Un valor que pone otro script no aparece en tu código. Con `declare` le cuentas a TypeScript que existe y qué forma tiene.

`declare global` agrega algo a lo que ya está, como `Window`.

```ts
declare const VERSION: string | undefined;

declare global {
  interface Array<T> {
    ultimo?(): T;
  }
}
export {};

const v = typeof VERSION === "undefined" ? "local" : VERSION;
console.log(v.toUpperCase());

const lista = [1, 2, 3];
console.log(lista.ultimo?.() ?? "no existe");
```
> LOCAL
> no existe

? `declare` dice que los arrays tienen `ultimo`. ¿Por qué imprime `no existe`?
+ Declarar un tipo no crea el método
- Porque la lista es corta | La lista no influye: el método no está.
- Falta un `import` | Nadie lo escribió: no hay nada que importar.
= Al declararlo opcional, TypeScript te obligó a usar `?.`. Sin eso, fallaría.

## Un módulo sin tipos
Si una librería no tiene tipos en ningún lado, puedes describir solo lo que usas en un archivo tuyo. Con una línea sola, todo lo que importes será `any`: úsalo como último recurso.

También sirve para importar archivos que no son código.

```ts fijo
// tipos.d.ts
declare module "codigo-de-barras" {
  export function leer(imagen: Blob): Promise<string>;
}

declare module "*.svg" {
  const url: string;
  export default url;
}

// lo mínimo: todo queda como any
declare module "otra-libreria";
```

? Usas dos funciones de una librería enorme sin tipos. ¿Qué describes?
+ Solo esas dos
- Todas, para que esté completo | Mucho trabajo para lo que no usas.
- Ninguna, con `any` alcanza | Pierdes la ayuda justo donde menos conoces el código.
= Si después usas otra, la agregas.

## Error típico: tipos que no se publican
Si publicas una librería, tus usuarios necesitan los `.d.ts`. Con `declaration: true`, TypeScript los crea al compilar. En `package.json`, `types` dice dónde están.

Y si solo importas un tipo, dilo: `import type` desaparece por completo.

```json fijo
{
  "name": "mis-utiles",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  },
  "files": ["dist"]
}
```

? ¿Para qué sirve `import type { Usuario } from "./tipos.ts"`?
+ Asegura que al ejecutar no se cargue ese archivo
- Importa más rápido | No importa nada: esa es la idea.
- Convierte el tipo en una clase | Un tipo no existe al ejecutar.
= Herramientas como Vite quitan los tipos archivo por archivo, y así saben qué importaciones borrar.
