## Lo que TypeScript agrega
En TypeScript la mayor parte del código desaparece al compilar: los tipos se eliminan y solo queda JavaScript puro. Algunas construcciones, como los `enum`, las propiedades declaradas en el constructor o los `namespace`, sí generan código adicional, por lo que hay que conocerlas para evitar sorpresas con herramientas modernas. Un truco útil es activar `erasableSyntaxOnly` en `tsconfig.json` para que el compilador impida usar esas características.

El ejemplo muestra la clase `Punto` cuyo constructor declara `public x`, `public y` y `private readonly nombre`. Estas declaraciones crean automáticamente las propiedades `x`, `y` y `nombre` sin escribir código extra. El método `toString` usa esas propiedades y al crear `new Punto(3,4)` el `console.log` imprime `p(3, 4)`.

No olvides que los modificadores de acceso en el constructor son una abreviatura; si los omites tendrás que declarar las propiedades por separado, lo que aumenta el código y la probabilidad de errores.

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
Un decorador es una función que se coloca con `@` delante de un método o clase; recibe la función original y puede devolver una nueva que la envuelva. Así puedes añadir comportamiento repetitivo sin tocar la lógica del método.

En el código, `avisar` recibe `metodo` y `contexto`. Devuelve una función que muestra por consola el nombre del método y los argumentos, luego llama a `metodo.call(this, ...datos)`. Cuando `caja.cobrar(50)` se ejecuta, primero se registra la llamada y después se actualiza `total`.

Un error frecuente es olvidar devolver el resultado de la llamada original; si omites `return metodo.call(...)` el método dejará de devolver su valor esperado.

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
Cuando quieres que un decorador acepte parámetros, lo conviertes en una función que devuelve el decorador real. Por eso ves `@hasta(3)`: la primera llamada recibe el límite y devuelve la función que actuará como decorador.

En el ejemplo, `hasta` recibe `limite` y devuelve otro decorador que lleva un contador `veces`. Cada vez que se llama al método envuelto, incrementa el contador y lanza un error si supera el límite. Así `j.tirar()` funciona dos veces y la tercera lanza la excepción con el nombre del método.

Asegúrate de usar `metodo.call(this, ...datos)` para preservar el contexto `this`; de lo contrario el método envuelto perderá acceso a sus propiedades internas.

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
Los decoradores son la base de frameworks como Angular, NestJS o TypeORM, donde se usan para declarar controladores, rutas, inyección de dependencias, etc. Estos proyectos habilitan `experimentalDecorators` y siguen la especificación actual.

El fragmento muestra un controlador NestJS: `@Controller("productos")` marca la clase, `@Get(":id")` define la ruta y `@Param("id")` extrae el parámetro. Cada decorador aporta metadata que el framework interpreta en tiempo de ejecución.

No mezcles la sintaxis antigua de decoradores con la nueva; si tu `tsconfig` usa `experimentalDecorators`, sigue la misma estilo en todo el proyecto para evitar comportamientos inesperados.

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
`import type` permite traer solo la definición de un tipo sin generar código de importación en el bundle. Es útil cuando el tipo proviene de un módulo que solo necesitas para comprobar tipos en tiempo de compilación.

En el ejemplo, `import type { Usuario }` y `type Opciones` se usan únicamente en la firma de `crear`. En tiempo de ejecución, esas importaciones desaparecen, evitando cargar archivos innecesarios. Los `namespace` son una forma antigua de agrupar código y hoy se reemplazan por módulos ES con `export`.

Usa siempre módulos y `export` en código nuevo; los `namespace` pueden generar conflictos de nombres y no son compatibles con herramientas modernas de bundling.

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
Aplicar varios decoradores a un mismo método puede volver el código confuso, porque se ejecutan de abajo hacia arriba: el decorador más cercano al método se aplica primero y envuelve al siguiente.

El ejemplo define `marcar` que antepone un texto al resultado del método. Al colocar `@marcar("A")` y luego `@marcar("B")`, la ejecución produce `B A .` porque `marcar("B")` envuelve a `marcar("A")`. El orden importa y debe quedar claro en la documentación.

Un error típico es abusar de decoradores; si la lógica se vuelve compleja, es mejor usar una función normal o una clase helper. Mantén el número de decoradores bajo control y comenta el propósito de cada uno.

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
