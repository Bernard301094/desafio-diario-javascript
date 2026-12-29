## Lo que TypeScript agrega
Casi todo TypeScript desaparece al compilar: quitas los tipos y queda JavaScript. Hay unas pocas cosas que no: los `enum`, las propiedades en el constructor y los `namespace` crean código.

Conviene reconocerlas, porque algunas herramientas modernas no las aceptan. `erasableSyntaxOnly` en tu `tsconfig.json` las prohíbe.

```ts
class Punto {
  constructor(
    public x: number,
    public y: number,
    private readonly nombre = "p"
  ) {}

  toString() {
    return `${this.nombre}(${this.x}, ${this.y})`;
  }
}

console.log(String(new Punto(3, 4)));
```
> p(3, 4)

?? ¿Dónde se asigna `this.x`?
+ Lo escribe TypeScript, por el `public` del parámetro
- En ningún lado, por eso daría `undefined` | Imprime 3: alguien lo asignó.
- En `toString` | Ahí se lee, no se asigna.
= Con `public`, `private` o `readonly` delante, un parámetro del constructor es también una propiedad.

## Un decorador envuelve
Un decorador es una función que se pone con `@` delante de un método o una clase. Recibe el original y puede devolver un reemplazo.

Sirve para agregar algo que se repite, como medir, registrar o comprobar permisos, sin tocar el método.

```ts
function avisar<A extends unknown[], R>(
  metodo: (...datos: A) => R,
  contexto: ClassMethodDecoratorContext
) {
  return function (this: unknown, ...datos: A): R {
    console.log("→", String(contexto.name), datos);
    return metodo.call(this, ...datos);
  };
}

class Caja {
  total = 0;
  @avisar
  cobrar(monto: number) {
    this.total += monto;
    return this.total;
  }
}

const caja = new Caja();
console.log(caja.cobrar(50));
```
> → cobrar [50]
> 50

?? ¿Para qué está `metodo.call(this, …)`?
+ Para que el método original siga teniendo su objeto
- Para llamarlo dos veces | Se llama una sola vez, desde el reemplazo.
- Para cambiar los datos que recibe | Le llegan los mismos.
= El reemplazo es una `function` y no una flecha, porque necesita su propio `this`.

## Un decorador con opciones
Si quieres configurarlo, escribes una función que devuelve el decorador. Por eso algunos llevan paréntesis: `@hasta(3)` llama a `hasta` y usa lo que devuelve.

```ts
function hasta(limite: number) {
  return function <A extends unknown[], R>(
    metodo: (...datos: A) => R,
    contexto: ClassMethodDecoratorContext
  ) {
    let veces = 0;
    return function (this: unknown, ...datos: A): R {
      if (++veces > limite) {
        throw new Error("Límite de " +
          String(contexto.name));
      }
      return metodo.call(this, ...datos);
    };
  };
}

class Juego {
  @hasta(2)
  tirar() { return "dado"; }
}

const j = new Juego();
console.log(j.tirar(), j.tirar());
try { j.tirar(); } catch (e) {
  console.log((e as Error).message);
}
```
> dado dado
> Límite de tirar

?? Creas otro `new Juego()`. ¿Cuántas veces puede tirar?
+ Ninguna: la cuenta es una sola para toda la clase
- Dos, porque es otro objeto | El decorador corre una vez, al definir la clase, no por objeto.
- Dos más, y después se reinicia | Nada vuelve `veces` a 0.
= Para contar por objeto haría falta guardar la cuenta en un `WeakMap`, con `this` como clave.

## Dónde los vas a ver
Angular, NestJS y TypeORM se escriben casi enteros con decoradores. Muchos usan la versión anterior, que se activa con `experimentalDecorators` y funciona distinto: no mezcles ejemplos de las dos.

React y la mayoría del código de JavaScript no los usan.

```ts fijo
@Controller("productos")
export class ProductosController {
  constructor(private servicio: ProductosService) {}

  @Get(":id")
  buscar(@Param("id") id: string) {
    return this.servicio.buscar(Number(id));
  }
}
```

? Copias un decorador de un tutorial y TypeScript dice que la firma no coincide. ¿Qué miras primero?
+ Si el tutorial usa los de antes, con `experimentalDecorators`
- Si falta un punto y coma | Eso daría un error de sintaxis, no de firma.
- Si la clase es pública | Los decoradores no dependen de eso.
= Los nuevos reciben `(valor, contexto)`; los viejos, `(clase, nombre, descriptor)`. Decorar parámetros solo existe en los viejos.

## Importar solo el tipo
`import type` trae algo que se usa únicamente como tipo. Al compilar desaparece, así no se carga un archivo que no hace falta.

Los `namespace` son de antes de los módulos: agrupaban código en un nombre global. Los verás en librerías viejas; en código nuevo usa archivos y `export`.

```ts fijo
import type { Usuario } from "./usuario";
import { guardar, type Opciones } from "./guardar";

function crear(u: Usuario, o: Opciones) {
  return guardar(u, o);
}
```

? ¿Qué pasa si escribes `new Usuario()` después de un `import type`?
+ Da un error: ese nombre solo existe como tipo
- Funciona igual que siempre | Al compilar, la importación desaparece: no quedaría nada que crear.
- Crea un objeto vacío | TypeScript no inventa clases.
= Con `verbatimModuleSyntax` encendido, TypeScript te pide escribir `type` cuando corresponde.

## Error típico: decorar de más
Con tres o cuatro decoradores encima, nadie sabe qué hace el método ni en qué orden. Se aplican de abajo hacia arriba: el más cercano al método es el primero en envolver.

Si una función normal alcanza, es más clara.

```ts
const marcar = (texto: string) =>
  <A extends unknown[]>(
    metodo: (...datos: A) => string,
    contexto: ClassMethodDecoratorContext
  ) =>
    function (this: unknown, ...datos: A) {
      return texto + metodo.call(this, ...datos);
    };

class Mensaje {
  @marcar("A")
  @marcar("B")
  texto() { return "."; }
}
console.log(new Mensaje().texto());
```
> AB.

?? ¿Por qué sale «AB.» y no «BA.»?
+ `B` envuelve primero al método y `A` envuelve a ese resultado
- Porque van en orden alfabético | Es por el lugar donde están escritos.
- Porque se leen de arriba hacia abajo | Se aplican al revés; lo que ves primero es lo que envuelve por fuera.
= Es una composición de funciones: `marcar("A")(marcar("B")(texto))`.
