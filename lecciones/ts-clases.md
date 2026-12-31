## Campos con tipo
En una clase, los campos se declaran con su tipo antes del constructor, lo que permite que TypeScript verifique que cada instancia reciba los valores correctos. Cuando usas modificadores como `private`, `public` o `readonly` en los parámetros del constructor, el compilador crea automáticamente los campos y los inicializa.

En el ejemplo, la clase `Punto` declara `x` y `y` como `readonly` y `public`. Al crear `new Punto(0, 0)`, se asignan valores y se bloquea su reasignación. El método `distancia` usa `this.x` y `this.y` para calcular la distancia con `Math.hypot`.

Recuerda que `readonly` solo impide reasignaciones, no modificaciones de objetos mutables. Si necesitas proteger un objeto completo, considera usar tipos inmutables o copiarlo antes de exponerlo.

```ts
class Punto {
  constructor(
    public readonly x: number,
    public readonly y: number
  ) {}

  distancia(otro: Punto): number {
    return Math.hypot(this.x - otro.x, this.y - otro.y);
  }
}

const a = new Punto(0, 0);
console.log(a.distancia(new Punto(3, 4)));
```
> 5

? ¿Qué está mal?
```ts
class Contador {
  total: number;
  sumar() { this.total++; }
}
```
! 2 2564
+ `total` no recibe un valor inicial
- Falta escribir `public` | Es lo que se supone si no pones nada.
- `total++` no se puede usar con `this` | Se puede sin problema.
= Escribe `total = 0;`. El tipo se deduce y el campo empieza con un valor.

## Quién puede tocar qué
El modificador `private` evita que un campo sea accedido desde fuera de la clase, mientras que `protected` permite el acceso en clases hijas. En JavaScript puro, la única forma de hacer un campo realmente privado es con `#campo`.

En el ejemplo, `Cuenta` tiene un campo `saldo` declarado como `private`. El método `depositar` modifica el saldo, pero el intento de asignar directamente `c.saldo = 1000` falla en tiempo de ejecución porque el campo no es accesible.

Un error común es pensar que `private` es una barrera a nivel de ejecución; en realidad, solo impide el acceso a través del lenguaje. Si necesitas seguridad real, usa la sintaxis `#` de JavaScript.

```ts
class Cuenta {
  private saldo = 0;

  depositar(monto: number): void {
    if (monto > 0) this.saldo += monto;
  }
  ver(): string {
    return `$${this.saldo}`;
  }
}

const c = new Cuenta();
c.depositar(50);
c.saldo = 1000;
```
! 14 2341

? ¿Qué diferencia hay entre `private saldo` y `#saldo`?
+ `#saldo` sigue siendo privado al ejecutar
- Ninguna, son dos formas de escribir lo mismo | `private` desaparece al convertir a JavaScript.
- `#saldo` solo funciona en TypeScript | Es de JavaScript: funciona en los dos.
= Para avisar a tu equipo basta `private`. Para proteger de verdad, `#`.

## Cumplir un contrato
`implements` permite que una clase declare que cumple con una interfaz, lo que obliga al compilador a verificar que todas las propiedades y métodos estén presentes. Esto facilita la programación orientada a contratos.

En el ejemplo, las clases `Correo` y `Mensaje` implementan la interfaz `Canal`. La función `avisar` acepta cualquier objeto que cumpla con `Canal`, demostrando polimorfismo y flexibilidad.

Evita omitir métodos obligatorios al implementar una interfaz; TypeScript marcará un error, pero si usas `any` o `unknown`, podrías pasar por alto la verificación.

```ts
interface Canal {
  enviar(texto: string): string;
}
class Correo implements Canal {
  enviar(texto: string) { return "correo: " + texto; }
}
class Mensaje implements Canal {
  enviar(texto: string) { return "sms: " + texto; }
}

const avisar = (canales: Canal[], texto: string) =>
  canales.map(c => c.enviar(texto));

console.log(avisar([new Correo(), new Mensaje()], "hola"));
```
> ["correo: hola", "sms: hola"]

? ¿Cuál es el error?
```ts
interface Canal {
  enviar(texto: string): string;
}
class Push implements Canal {
  mandar(texto: string) { return texto; }
}
```
! 4 2420
+ No tiene el método `enviar` que prometió
- Una clase no puede implementar una interfaz | Para eso es `implements`.
- Falta `extends` | `extends` hereda código de otra clase; aquí solo hay un contrato.
= El nombre tiene que coincidir: `mandar` no es `enviar`.

## Error típico: heredar para reutilizar
`extends` crea una relación de herencia fuerte donde la subclase hereda todo el comportamiento de la superclase, lo que puede ser inapropiado si la relación no es realmente «es un». En su lugar, la composición permite usar funcionalidades sin heredar.

El ejemplo muestra que `Pedido` no es un `Registro`; en lugar de heredar, recibe una instancia de `Registro` en su constructor y la usa para registrar pagos. Esto hace que la clase sea más flexible y más fácil de probar.

Un error típico es usar `extends` cuando solo necesitas delegar responsabilidades. La composición suele ser más mantenible y evita la complejidad de la jerarquía de herencia.

```ts
class Registro {
  anotar(texto: string) { console.log("> " + texto); }
}

// Un pedido no «es un» registro: usa uno
class Pedido {
  constructor(private registro: Registro) {}
  pagar(monto: number) {
    this.registro.anotar(`Pagado $${monto}`);
  }
}

new Pedido(new Registro()).pagar(20);
```
> > Pagado $20

? ¿Cuándo tiene sentido `extends`?
+ Cuando la hija puede usarse en cualquier lugar donde sirve la madre
- Siempre que dos clases compartan un método | Para eso basta con compartir una función o recibir un objeto.
- Cuando quieres escribir menos | Ahorras líneas hoy y quedas atado a todo lo de la madre.
= Es la prueba más simple: si reemplazar una por otra suena raro, no es herencia.
