## Campos con tipo
En una clase declaras los campos con su tipo, antes del constructor. TypeScript comprueba que todos reciban un valor.

Si escribes `private`, `public` o `readonly` en un parámetro del constructor, el campo se declara y se asigna solo.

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
`private` impide usar un campo desde fuera de la clase, y `protected` lo permite también a las clases hijas.

Es una regla de TypeScript: al ejecutar no existe. Si necesitas que sea privado de verdad, usa `#campo`, que es de JavaScript.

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
Con `implements`, una clase promete tener lo que pide una interfaz. TypeScript revisa que cumpla.

La ventaja está del otro lado: `avisar` funciona con cualquier canal, exista ya o lo escribas mañana.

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
`extends` crea una relación muy fuerte: la hija recibe todo, le sirva o no. Úsalo cuando de verdad «es un»: un perro es un animal.

Si solo quieres usar algo, recíbelo en el constructor. Es más fácil de cambiar y de probar.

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
