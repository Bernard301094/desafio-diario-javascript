## Un molde para objetos
Una clase describe cómo son los objetos de un tipo. `new` crea uno, el `constructor` prepara sus datos y `this` es el objeto que se está usando.

Los métodos se escriben sin la palabra `function`.

```js
class Mascota {
  constructor(nombre) {
    this.nombre = nombre;
    this.energia = 10;
  }
  jugar() {
    this.energia -= 3;
    return `${this.nombre}: ${this.energia}`;
  }
}

const luna = new Mascota("Luna");
luna.jugar();
console.log(luna.jugar());
```
> Luna: 4

? ¿Qué imprime?
```js
class Punto {
  constructor(x) { this.x = x; }
}
const a = new Punto(1);
const b = new Punto(2);
a.x = 10;
console.log(b.x);
```
+ `2`
- `10` | Cada `new` crea un objeto con sus propios datos.
- `undefined` | El constructor guardó el 2 en `b.x`.
= `a` y `b` salen del mismo molde, pero son independientes.

## Proteger los datos
Un campo que empieza con `#` es privado: solo se puede usar dentro de la clase. Así obligas a pasar por tus métodos, que pueden validar.

Los campos privados se declaran arriba, antes del constructor.

```js
class Cuenta {
  #saldo = 0;

  depositar(monto) {
    if (monto <= 0) return false;
    this.#saldo += monto;
    return true;
  }
  verSaldo() {
    return this.#saldo;
  }
}

const c = new Cuenta();
c.depositar(50);
console.log(c.depositar(-10));
console.log(c.verSaldo());
```
> false
> 50

?? ¿Para qué sirve que `#saldo` sea privado?
+ Para que nadie lo cambie sin pasar por `depositar`
- Para que la clase ocupe menos memoria | No cambia la memoria: cambia quién puede tocarlo.
- Para que no se pueda leer nunca | Se puede leer con `verSaldo()`. La clase decide qué muestra.
= Si todo cambio pasa por un método, un saldo inválido no puede aparecer por sorpresa.

## Propiedades que se calculan
Con `get` creas algo que se lee como una propiedad, pero se calcula en el momento. Sin paréntesis.

Es mejor que guardar el resultado: si cambian los datos, no puede quedarse viejo.

```js
class Caja {
  constructor(ancho, alto) {
    this.ancho = ancho;
    this.alto = alto;
  }
  get area() {
    return this.ancho * this.alto;
  }
}

const caja = new Caja(3, 4);
console.log(caja.area);
caja.ancho = 10;
console.log(caja.area);
```
> 12
> 40

? ¿Qué va en el hueco para leer el nombre completo?
```js
class Persona {
  constructor(n, a) {
    this.n = n;
    this.a = a;
  }
  get completo() {
    return `${this.n} ${this.a}`;
  }
}
const p = new Persona("Ana", "Ruiz");
console.log(____);
```
> Ana Ruiz
+ `p.completo`
- `p.completo()` | Con paréntesis intentas llamar a un texto: lanza un error.
- `Persona.completo` | Es del objeto, no de la clase.
= Un `get` se usa como si fuera una propiedad normal.

## Heredar
Con `extends`, una clase recibe todo lo de otra y agrega o cambia lo suyo. `super(...)` llama al constructor del padre y `super.metodo()` usa su versión de un método.

En el constructor de la hija, `super()` va antes de usar `this`.

```js
class Animal {
  constructor(nombre) {
    this.nombre = nombre;
  }
  hablar() {
    return `${this.nombre} hace ruido`;
  }
}
class Perro extends Animal {
  hablar() {
    return super.hablar() + ": ¡guau!";
  }
}

const toby = new Perro("Toby");
console.log(toby.hablar());
console.log(toby instanceof Animal);
```
> Toby hace ruido: ¡guau!
> true

? ¿Qué imprime?
```js
class A {
  saludo() { return "A"; }
}
class B extends A {
  saludo() { return "B"; }
}
const lista = [new A(), new B()];
console.log(
  lista.map(x => x.saludo()).join("")
);
```
+ `AB`
- `AA` | `B` tiene su propia versión del método, y es la que se usa.
- `BB` | El primero es un `A` y conserva el suyo.
= Cada objeto responde con su versión. Quien recorre la lista no necesita saber cuál es cuál.

## Negarse a hacer algo
Un objeto cuida sus datos. Si le piden algo imposible, lanza un error con `throw`: el método se corta ahí y nada de lo que sigue se ejecuta.

Comprueba primero y cambia después. Así, si falla, el objeto queda como estaba. Quien llama puede atraparlo con `try` y `catch`.

```js
class Alcancia {
  #total = 10;
  sacar(n) {
    if (n > this.#total) {
      throw new Error("No alcanza");
    }
    this.#total -= n;
    return this.#total;
  }
}

const a = new Alcancia();
try {
  a.sacar(50);
} catch (e) {
  console.log(e.message);
}
console.log(a.sacar(4));
```
> No alcanza
> 6

? ¿Por qué la comprobación va antes de restar?
+ Para que, si falla, el total no haya cambiado
- Porque `throw` solo funciona al principio | Funciona en cualquier línea.
- Para que el error se vea en pantalla | Se ve si nadie lo atrapa, esté donde esté.
= Primero las condiciones, después los cambios.

## Error típico: perder this
`this` depende de cómo llamas al método, no de dónde lo escribiste. Si pasas `obj.metodo` como callback, se separa del objeto y `this` deja de apuntar a él.

Envuélvelo en una arrow function para llamarlo sobre el objeto.

```js
class Boton {
  constructor(texto) {
    this.texto = texto;
  }
  tocar() {
    return "Tocaste " + this.texto;
  }
}
const b = new Boton("Enviar");
const ejecutar = fn => fn();

console.log(ejecutar(() => b.tocar()));
try {
  ejecutar(b.tocar);
} catch (e) {
  console.log("Sin objeto:", e.name);
}
```
> Tocaste Enviar
> Sin objeto: TypeError

? ¿Cuándo conviene un objeto simple en lugar de una clase?
+ Cuando solo agrupas datos y no hay comportamiento propio
- Nunca: las clases son siempre mejores | Más estructura no es mejor si no aporta nada.
- Cuando necesitas crear muchos iguales | Justo ahí una clase ayuda.
= Un producto con nombre y precio puede ser un objeto. Una cuenta con reglas pide una clase.
