## Dónde vive una variable
Una variable declarada con `let` o `const` solo existe dentro de las llaves donde se crea. Desde dentro puedes acceder a variables externas, pero las externas no ven la interna.

En el ejemplo, `const nombre = "fuera";` se declara fuera. Dentro del bloque `if`, se crea otra `const nombre = "dentro";` que oculta la externa. El `console.log` dentro muestra "dentro" y fuera muestra "fuera".

Evita usar el mismo nombre en bloques anidados si quieres que la variable externa siga siendo accesible; de lo contrario, la interna la ocultará y podrías perder datos.

```js
const nombre = "fuera";

if (true) {
  const nombre = "dentro";
  console.log(nombre);
}
console.log(nombre);
```
> dentro
> fuera

? ¿Qué imprime?
```js
let total = 10;
for (const n of [1, 2]) {
  let total = 0;
  total += n;
}
console.log(total);
```
+ `10`
- `13` | Sin el `let` de adentro sería así. Con él, el bucle suma en otra variable.
- `2` | Ese es el último total de adentro, y desaparece al terminar cada vuelta.
= El `let total` del bucle es otra variable. La de afuera no se tocó.

## Usar algo antes de declararlo
Las funciones declaradas con `function` se elevan, lo que permite llamarlas antes de su definición. Con `let` y `const` no ocurre; intentar usarlas antes lanza un error.

El código muestra `console.log(saludar("Ana"));` antes de la declaración de `saludar`. También intenta usar `edad` antes de su declaración, atrapando el error y mostrando su nombre.

Para evitar confusiones, declara tus variables antes de usarlas o usa funciones flecha que no se elevan; así el flujo del código será más predecible.

```js
console.log(saludar("Ana"));

function saludar(n) {
  return "Hola, " + n;
}

try {
  console.log(edad);
  const edad = 30;
} catch (error) {
  console.log(error.name);
}
```
> Hola, Ana
> ReferenceError

? ¿Qué pasa si `saludar` fuera `const saludar = n => "Hola, " + n` y la llamas una línea antes?
+ Da un `ReferenceError`
- Funciona igual | Solo las declaradas con `function` están listas desde el principio.
- Devuelve `undefined` | Eso pasaba con `var`. Con `const`, tocarla antes es un error.
= Con `const` manda la regla de las variables, aunque adentro haya una función.

## this depende de cómo llamas
El valor de `this` no es el lugar donde escribiste la función, sino el objeto que aparece antes del punto al llamarla. Una misma función puede pertenecer a varios objetos.

En el ejemplo, `gato.hablar()` devuelve "Michi" porque `this` apunta a `gato`. Cuando asignas `gato.hablar` a `perro.hablar`, la llamada a `perro.hablar()` devuelve "Toby" porque `this` ahora apunta a `perro`.

Recuerda que al pasar funciones como callbacks pierdes el contexto; usa `bind` o flechas para mantener el `this` correcto.

```js
const gato = {
  nombre: "Michi",
  hablar() { return this.nombre; }
};
const perro = {
  nombre: "Toby",
  hablar: gato.hablar
};

console.log(gato.hablar());
console.log(perro.hablar());
```
> Michi
> Toby

? ¿Qué imprime?
```js
const a = { n: 1, ver() { return this.n } };
const b = { n: 5, ver: a.ver };
console.log(b.ver());
```
+ `5`
- `1` | La función se escribió en `a`, pero se llama con `b` delante del punto.
- `undefined` | Hay un objeto antes del punto, y ese objeto tiene `n`.
= Se llama como `b.ver()`, así que `this` es `b`.

## Las flechas usan el this de afuera
Las funciones flecha no tienen su propio `this`; heredan el del entorno donde se escriben. Por eso son útiles dentro de métodos, `map` o `setTimeout`, pero no como métodos de objetos.

En el ejemplo, `equipo.saludos()` usa una flecha dentro de `map`. La flecha captura `this` de `equipo`, por lo que `this.lema` y `this.nombres` funcionan correctamente. Si la flecha fuera un método, `this` sería el objeto externo.

Evita usar funciones flecha como métodos de objetos cuando necesites que `this` sea el propio objeto; en ese caso, define la función con la sintaxis tradicional.

```js
const equipo = {
  lema: "Vamos",
  nombres: ["Ana", "Leo"],
  saludos() {
    return this.nombres.map(
      n => this.lema + ", " + n
    );
  }
};

console.log(equipo.saludos());
```
> ["Vamos, Ana", "Vamos, Leo"]

? ¿Dónde no conviene usar una arrow function?
+ Como método de un objeto que usa `this`
- Dentro de `map` o `filter` | Es donde mejor va: conserva el `this` del método que la contiene.
- Cuando recibe un solo parámetro | Eso no cambia nada; hasta puedes quitar los paréntesis.
= Como método, su `this` no sería el objeto, sino el de fuera.

## Decidir quién es this
Puedes controlar el valor de `this` con `call`, `apply` y `bind`. `call` y `apply` llaman la función inmediatamente, pasando argumentos de forma individual o en lista. `bind` devuelve una nueva función con `this` fijado.

El código muestra `saludar.call(ana, "!", "?")` y `saludar.apply(ana, ["!", "?"])` que llaman a la función con `this` igual a `ana`. Luego `saludar.bind(ana)` crea `lista`, que se llama después con argumentos.

Cuando necesites pasar una función como callback pero conservar su contexto, utiliza `bind` o una función flecha que capture `this`.

```js
function saludar(a, b) {
  return this.nombre + a + b;
}
const ana = { nombre: "Ana" };

console.log(saludar.call(ana, "!", "?"));
console.log(saludar.apply(ana, ["!", "?"]));

const lista = saludar.bind(ana);
console.log(lista(".", "."));
```
> Ana!?
> Ana!?
> Ana..

? Tienes los datos en un array. ¿Cuál es la llamada correcta?
+ `f.apply(obj, datos)`
- `f.call(obj, datos)` | La función recibiría el array entero como primer dato.
- `f.bind(obj, datos)` | No la llama: devuelve otra función.
= También sirve `f.call(obj, ...datos)`, con los tres puntos.

## Error típico: pasar un método suelto
Un error común es asignar un método a una variable sin su objeto, lo que hace que `this` sea `undefined` al llamarlo. `bind` crea una copia con `this` fijo, y una flecha también funciona.

En el ejemplo, `const suelta = c.sumar;` pierde el contexto; al llamarla lanza un error. Luego `const fija = c.sumar.bind(c);` crea una función con `this` fijado a `c`, y `fija()` funciona correctamente.

Para evitar este error, siempre enlaza el método con su objeto usando `bind` o encapsúlalo en una flecha cuando lo guardes en una variable.

```js
class Contador {
  total = 0;
  sumar() { return ++this.total; }
}
const c = new Contador();

const suelta = c.sumar;
try { suelta(); } catch (e) {
  console.log(e.name);
}

const fija = c.sumar.bind(c);
fija();
console.log(fija());
```
> TypeError
> 2

? ¿Qué va en el hueco para que se vea la hora?
```js
const reloj = {
  hora: 8,
  ver() { console.log(this.hora); }
};
setTimeout(____, 0);
```
> 8
+ `() => reloj.ver()`
- `reloj.ver` | Pasas la función sin su objeto: `this` ya no es `reloj`.
- `reloj.ver.bind()` | Falta decir a qué objeto atarla: `bind(reloj)`.
= La flecha llama a `reloj.ver()`, con el objeto antes del punto.
