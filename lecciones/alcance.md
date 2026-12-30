## Dónde vive una variable
Una variable creada con `let` o `const` existe solo dentro de sus llaves. Desde adentro se ve lo de afuera, pero no al revés.

Si adentro usas el mismo nombre, creas otra variable que tapa a la primera.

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
Una función declarada con `function` se puede llamar desde cualquier lugar, también antes de su línea.

Con `let` y `const` no: hasta que se ejecuta su línea, tocarlas es un error. Es bueno que sea así, porque avisa de un orden equivocado.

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
`this` no es «el objeto donde escribí la función». Es el objeto que está antes del punto cuando la llamas.

La misma función puede servir a dos objetos distintos.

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
Una arrow function no tiene `this` propio: usa el del lugar donde está escrita. Por eso es ideal dentro de un método, en un `map` o un `setTimeout`.

Y por lo mismo no sirve como método: el `this` sería el de afuera del objeto.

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
Una función tiene métodos propios. `call` la llama y le dice quién es `this`; los demás datos van uno por uno. `apply` es igual, pero los recibe en una lista. `bind` no la llama: devuelve otra con `this` ya puesto.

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
Al guardar `c.sumar` en una variable, guardas la función sin su objeto. Cuando se llame, no habrá nada antes del punto.

`bind` crea una copia con `this` fijo. Envolverla en una flecha también funciona, y suele leerse mejor.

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
