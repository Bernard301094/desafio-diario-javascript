## Un molde para objetos
Una clase actúa como el molde de una figura de plastilina: sabes qué forma tendrá antes de crearla. El `constructor` es la primera acción que prepara la pieza y `this` representa la pieza que estás moldeando ahora. Los métodos se escriben sin `function` porque ya están dentro del plano.

En el ejemplo se declara `class Mascota` con un `constructor` que guarda `nombre` y una energía inicial. El método `jugar` reduce la energía y devuelve una cadena. Con `new Mascota("Luna")` se crea la instancia `luna` y al llamar `luna.jugar()` se actualiza su energía.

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
Los campos privados son como cajones con llave dentro del objeto: solo el propio objeto puede abrirlos. Se indican con `#` al inicio del nombre y se declaran antes del `constructor` para que existan desde el principio.

En `class Cuenta` el atributo `#saldo` está oculto. El método `depositar` valida que el monto sea positivo antes de sumarlo; si no, devuelve `false`. `verSaldo` devuelve el valor interno. Al crear `c` y llamar `c.depositar(50)` el saldo pasa a 50, mientras que `c.depositar(-10)` falla y no altera el saldo.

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
Los getters son como interruptores que, al activarse, calculan lo que muestran en vez de guardar un valor estático. Se usan sin paréntesis, como si fuera una propiedad normal, pero su código se ejecuta cada vez que se accede.

En `class Caja` el getter `area` devuelve `this.ancho * this.alto`. Cuando se imprime `caja.area` se calcula 3 × 4 = 12. Después se cambia `caja.ancho` a 10 y al volver a leer `caja.area` el resultado se actualiza automáticamente a 40, sin necesidad de recomponer la propiedad.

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
La herencia permite que una clase hija tome todo lo que ya tiene la clase padre y añada o modifique lo que necesite, como si una sub‑receta usara la receta base y le pusiera un ingrediente extra. `super()` llama al constructor del padre y `super.metodo()` a su versión original.

En el código `class Perro extends Animal` hereda `nombre` y `hablar`. El método `hablar` de `Perro` llama a `super.hablar()` para obtener el mensaje del animal y le agrega “¡guau!”. Al crear `toby` y ejecutar `toby.hablar()` se muestra “Toby hace ruido: ¡guau!”. Además, `toby instanceof Animal` confirma que sigue siendo un `Animal`.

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
Cuando una operación no puede completarse, lanzar (`throw`) un error corta la ejecución del método y permite que quien lo llamó decida cómo reaccionar, similar a levantar la mano para decir “¡no puedo!”. Es importante validar antes de cambiar el estado interno.

En `class Alcancia` el método `sacar` verifica si el monto supera `#total`. Si lo hace, lanza `new Error("No alcanza")`. En el bloque `try…catch` se captura el error y se muestra su mensaje, mientras que la alcancía mantiene su saldo original. Luego `a.sacar(4)` funciona y reduce el total a 6.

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
`this` se enlaza al objeto desde el que se llama el método, no al lugar donde está escrito. Si pasas el método sin su objeto, pierde la referencia y deja de apuntar al objeto correcto, generando errores comunes.

En el ejemplo `Boton` tiene el método `tocar`. Cuando se llama `ejecutar(() => b.tocar())` la arrow function mantiene el contexto y devuelve “Tocaste Enviar”. Pero al pasar directamente `b.tocar` a `ejecutar`, `this` ya no apunta a `b` y se produce un error de referencia. Usar una arrow function o `bind` evita este problema.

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
