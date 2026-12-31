## Solo tipos, sin código
Imagina que tienes una caja de herramientas antigua sin manual. Un archivo .d.ts es como una etiqueta pegada en la caja que dice qué herramientas hay dentro, sin abrir la caja ni explicar cómo funcionan. Esto separa la descripción de los tipos del código real de ejecución.

En el ejemplo, saludos.js contiene la lógica real, pero saludos.d.ts solo declara la firma de la función saludar. Al usar declare, le dices a TypeScript que esa función existe con parámetros de tipo string, pero no genera ningún código JavaScript al compilar.

Evita escribir lógica dentro de los archivos .d.ts. Si intentas poner código ejecutable ahí, TypeScript lo ignorará o dará error, ya que estos archivos son puramente descriptivos y no deben contener implementaciones.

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
Muchas librerías populares ya vienen con tipos integrados, pero otras dependen de la comunidad. El prefijo @types/ indica que esos tipos son una extensión externa que la gente mantuvo para ti, funcionando como un puente entre tu proyecto y la librería original.

El comando npm install --save-dev @types/lodash instala los tipos de lodash solo para desarrollo. Si intentas importar una librería sin tipos, verás un error que indica que no se encontró el archivo de declaración, señalando que falta esta dependencia.

Recuerda que los tipos de Node.js están en @types/node y los del navegador vienen incluidos en TypeScript. No necesitas instalarlos manualmente si usas la configuración estándar de lib en tu tsconfig.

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
A veces, otros scripts o el navegador inyectan variables en tu entorno que no ves en tu código. Usar declare le dice a TypeScript que confíe en que esa variable existe y le asigna un tipo, evitando que el compilador se queje por variables desconocidas.

En el código, declare const VERSION define una variable global de tipo string o undefined. Luego, declare global amplía la interfaz de Array para añadir un método opcional llamado ultimo, permitiendo usarlo en cualquier lista de tu proyecto.

No uses declare para variables que creas tú mismo en el mismo archivo. Solo úsalo para cosas que realmente vienen de fuera, como variables globales del navegador o inyectadas por otros módulos, para no confundir el alcance local.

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
Si una librería no tiene tipos disponibles, puedes crear un archivo .d.ts en tu proyecto para describir solo lo que necesitas. Es como escribir un manual rápido para las pocas herramientas de esa caja que realmente vas a usar, en lugar de documentar todo.

El ejemplo muestra cómo declarar el módulo codigo-de-barras con su función leer. También se usa para importar archivos como SVG, donde se exporta una URL por defecto. La última línea, declare module "otra-libreria", es un atajo para aceptar todo como any.

Usa la declaración completa de módulos siempre que sea posible. Dejar todo como any con una sola línea elimina las ventajas de TypeScript, así que reserva ese truco solo para casos urgentes donde no tengas tiempo de escribir los tipos exactos.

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
Cuando publicas tu propia librería, tus usuarios necesitan saber qué tipos ofrece. Configurar declaration: true en TypeScript hace que el compilador cree automáticamente los archivos .d.ts junto con tu código JavaScript, asegurando que la documentación de tipos viaje con tu paquete.

En package.json, la propiedad types dentro de exports apunta al archivo de tipos, mientras que default apunta al código ejecutable. Esto permite que los usuarios de tu librería obtengan autocompletado y verificación de tipos al importarla en sus proyectos.

Si solo importas un tipo sin usarlo como valor, usa import type. Esto elimina la importación por completo en el código final, evitando errores de runtime por módulos que no existen en tiempo de ejecución.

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
