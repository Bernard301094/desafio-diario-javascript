## Un objeto puede apoyarse en otro
Cada objeto tiene un prototipo: otro objeto al que le pregunta cuando no encuentra una propiedad. Si ese tampoco la tiene, pregunta al suyo, y así hasta el final.

`Object.create(base)` crea un objeto con `base` como prototipo. En el ejemplo, `auto` se crea con `base` como prototipo, luego se le asigna `color`. Al leer `auto.color` se obtiene el valor propio, mientras que `auto.ruedas` se busca en `base` y se devuelve 4. `auto.alas` no existe ni en `auto` ni en `base`, por eso devuelve `undefined`.

Tip: No confundas crear una propiedad con sobrescribir una heredada; si asignas `auto.ruedas = 6`, crearás una nueva propiedad en `auto` que oculta la del prototipo, sin modificar `base`.

```js
const base = { ruedas: 4 };
const auto = Object.create(base);
auto.color = "rojo";

console.log(auto.color);
console.log(auto.ruedas);
console.log(auto.alas);
```
> rojo
> 4
> undefined

? ¿Qué imprime?
```js
const padre = { idioma: "es" };
const hijo = Object.create(padre);
padre.idioma = "pt";
console.log(hijo.idioma);
```
+ `pt`
- `es` | No se copió nada al crearlo: `hijo` pregunta a `padre` cada vez.
- `undefined` | `hijo` no la tiene, pero su prototipo sí.
= La búsqueda ocurre al leer, así que ve el valor actual de `padre`.

## Leer sube, escribir no
Al leer, el motor recorre la cadena de prototipos hasta encontrar la primera coincidencia; al escribir, siempre crea o actualiza la propiedad en el objeto que hizo la petición, sin tocar los prototipos superiores. En el código, `base` tiene `vidas:3`. Tanto `jefe` como `peon` heredan ese valor. Cuando asignamos `jefe.vidas = 10`, solo cambiamos la propiedad en `jefe`; `peon.vidas` sigue siendo 3 y `base.vidas` permanece 3.

Tip: Evita sobrescribir accidentalmente una propiedad heredada; antes de asignar, verifica con `hasOwnProperty` si la propiedad ya existe en el objeto.

```js
const base = { vidas: 3 };
const jefe = Object.create(base);
const peon = Object.create(base);

jefe.vidas = 10;

console.log(jefe.vidas);
console.log(peon.vidas);
console.log(base.vidas);
```
> 10
> 3
> 3

? ¿Qué imprime?
```js
const base = { items: [] };
const a = Object.create(base);
const b = Object.create(base);
a.items.push("pan");
console.log(b.items.length);
```
+ `1`
- `0` | `push` no asigna nada en `a`: lee el array de `base` y lo cambia.
- `undefined` | `b` llega a `items` a través de su prototipo.
= Los dos comparten el mismo array. Por eso cada objeto debe crear el suyo, en el constructor.

## Las clases son prototipos con mejor letra
Los métodos de una clase se guardan una sola vez, en `Nota.prototype`. Cada objeto tiene sus propios datos y encuentra los métodos subiendo por la cadena. En el ejemplo, `n` tiene la propiedad `texto`, pero el método `largo` se encuentra en `Nota.prototype`. Al llamar `n.largo()`, el motor busca `largo` en `n`, no lo encuentra y sube a `Nota.prototype`.

Tip: No definas métodos dentro del constructor; eso crearía una copia por cada instancia y aumentaría el consumo de memoria.

```js
class Nota {
  constructor(t) { this.texto = t; }
  largo() { return this.texto.length; }
}
const n = new Nota("hola");

console.log(Object.keys(n));
console.log(n.largo());
console.log(
  n.largo === Nota.prototype.largo
);
```
> ["texto"]
> 4
> true

?? Creas mil notas. ¿Cuántas copias de `largo` hay en memoria?
+ Una, en `Nota.prototype`
- Mil, una por nota | Eso pasaría si la crearas en el constructor con `this.largo = ...`.
- Ninguna hasta que la llames | Existe desde que se define la clase.
= Todas las notas comparten la misma función. Lo que cambia es el `this`.

## ¿Es suya o heredada?
`in` responde si la propiedad se puede leer, venga de donde venga. `Object.hasOwn` responde si es del propio objeto. En el ejemplo, `usuario` tiene la propiedad `nombre` propia, pero también hereda `toString` del prototipo. `Object.hasOwn(usuario, "toString")` devuelve falso porque `toString` no es propia.

Tip: Cuando uses un objeto como diccionario, verifica con `hasOwn` para evitar leer propiedades heredadas que puedan interferir.

```js
const usuario = { nombre: "Ana" };

console.log("nombre" in usuario);
console.log("toString" in usuario);
console.log(
  Object.hasOwn(usuario, "toString")
);
```
> true
> true
> false

? ¿Qué va en el hueco para saber si una persona está en la lista?
```js
const edades = { Ana: 30 };
const existe = n => ____;
console.log(existe("Ana"));
console.log(existe("constructor"));
```
> true
> false
+ `Object.hasOwn(edades, n)`
- `n in edades` | `constructor` se hereda, y `in` también mira lo heredado.
- `edades[n] !== undefined` | Leer sube por la cadena, y ahí hay un `constructor`.
= Con datos que no controlas, `Object.hasOwn` o directamente un `Map`.

## Subir por la cadena
`Object.getPrototypeOf(x)` da el prototipo de un objeto. Si lo repites, subes un escalón cada vez, hasta llegar a `null`: ahí termina la cadena. En el ejemplo, `toby` sube hasta `animal` y se cuenta cuántos pasos se hicieron. El prototipo de `Object.prototype` es `null`.

Tip: No confundir `Object.getPrototypeOf` con `__proto__`; la primera es la forma estándar y segura de acceder al prototipo.

```js
const animal = { vive: true };
const perro = Object.create(animal);
const toby = Object.create(perro);

let actual = toby, pasos = 0;
while (actual !== animal) {
  actual = Object.getPrototypeOf(actual);
  pasos++;
}
console.log(pasos);
console.log(
  Object.getPrototypeOf(Object.prototype)
);
```
> 2
> null

? En un bucle que sube por la cadena, ¿cuándo hay que parar?
+ Cuando el prototipo es `null`
- Cuando es `undefined` | El final de la cadena es `null`.
- Cuando el objeto está vacío | Uno vacío puede tener prototipo, y ese, propiedades.
= Pedir el prototipo de `null` da un error, así que se comprueba antes.

## Error típico: tocar los prototipos del lenguaje
Puedes agregar métodos a `Array.prototype`, y todos los arrays los tendrán. También los de otras personas, las librerías y lo que JavaScript agregue mañana con ese mismo nombre. En el ejemplo, se añade `primero` a `Array.prototype`, por lo que cualquier array puede usarlo. El bucle `for...in` también recorre esa nueva propiedad.

Tip: Evita modificar prototipos nativos a menos que sea absolutamente necesario; puede romper código de terceros y causar efectos secundarios inesperados.

```js
Array.prototype.primero = function () {
  return this[0];
};

const letras = ["a", "b"];
console.log(letras.primero());

for (const i in letras) {
  console.log(i);
}
```
> a
> 0
> 1
> primero

? Necesitas el primer elemento de muchas listas. ¿Qué haces?
+ Una función: `const primero = lista => lista[0]`
- `Array.prototype.primero`, solo en tu archivo | No existe «solo en tu archivo»: cambia todos los arrays de la página.
- Una copia de `Array` con tu método | Los arrays normales no serían de esa clase y no lo tendrían.
= Una función suelta no molesta a nadie y se puede probar sola.
