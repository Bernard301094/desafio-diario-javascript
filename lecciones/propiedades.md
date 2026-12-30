## Propiedades que calculan
Con `get`, una propiedad se lee como un dato, pero se calcula en el momento. Con `set`, al asignarla se ejecuta una función: es el lugar para comprobar o limpiar lo que llega.

```js
const cuenta = {
  centavos: 1550,
  get total() {
    return this.centavos / 100;
  },
  set total(valor) {
    this.centavos = Math.round(valor * 100);
  }
};

console.log(cuenta.total);
cuenta.total = 20.1;
console.log(cuenta.centavos);
```
> 15.5
> 2010

? ¿Qué imprime?
```js
const caja = {
  ancho: 2,
  alto: 3,
  get area() { return this.ancho * this.alto; }
};
caja.ancho = 5;
console.log(caja.area);
```
+ `15`
- `6` | El área no se guardó: se calcula cada vez que la lees.
- Una función | Con `get` no se escriben los paréntesis.
= Un dato que se puede calcular a partir de otros no se queda viejo.

## Congelar un objeto
`const` impide reasignar la variable, no cambiar el objeto. `Object.freeze` impide agregar, cambiar y borrar propiedades.

En un módulo, intentar cambiarlo lanza un error; en código sin modo estricto, no pasa nada y no te enteras. Solo congela el primer nivel.

```js
const config = Object.freeze({
  idioma: "es",
  colores: ["azul"]
});

config.idioma = "en";       // no hace nada
config.colores.push("rojo"); // esto sí
console.log(config.idioma, config.colores);
console.log(Object.isFrozen(config));
```
> es ["azul", "rojo"]
> true

?? ¿Por qué se pudo agregar «rojo»?
+ `freeze` no llega a los objetos que hay dentro
- Porque `push` no cambia el array | Sí lo cambia: por eso aparece «rojo».
- Porque `config` es `const` | `const` no tiene nada que ver con lo que hay dentro.
= Congela la propiedad `colores`, que sigue apuntando al mismo array, no el array.

## Los permisos de cada propiedad
Cada propiedad tiene tres permisos: si se puede cambiar (`writable`), si aparece al recorrer (`enumerable`) y si se puede borrar o volver a definir (`configurable`).

`Object.defineProperty` los elige. Lo que no escribas queda en `false`.

```js
const usuario = { nombre: "Ana" };
Object.defineProperty(usuario, "id", {
  value: 7,
  enumerable: false
});

console.log(usuario.id);
console.log(Object.keys(usuario));
console.log(JSON.stringify(usuario));
```
> 7
> ["nombre"]
> {"nombre":"Ana"}

? Quieres guardar un dato interno que no salga en `JSON.stringify`. ¿Qué permiso cambias?
+ `enumerable: false`
- `writable: false` | Eso impide cambiarlo, pero sigue saliendo.
- `configurable: false` | Eso impide borrarlo, pero sigue saliendo.
= Es lo que hacen los arrays con `length`: existe, pero no aparece al recorrerlos.

## Símbolos: claves que no chocan
Un `Symbol` es un valor único. Como clave, no puede chocar con ninguna otra, aunque tenga la misma descripción.

El lenguaje usa algunos: con `Symbol.toPrimitive` decides cómo se convierte tu objeto en número o en texto.

```js
const precio = {
  valor: 10,
  [Symbol.toPrimitive](tipo) {
    return tipo === "number"
      ? this.valor
      : "$" + this.valor;
  }
};

console.log(`Cuesta ${precio}`);
console.log(Number(precio) * 2);
console.log(Symbol("a") === Symbol("a"));
```
> Cuesta $10
> 20
> false

? ¿Qué imprime?
```js
const clave = Symbol("clave");
const o = { [clave]: 1, b: 2 };
console.log(Object.keys(o).length, o[clave]);
```
+ `1 1`
- `2 1` | `Object.keys` no incluye los símbolos.
- `1 undefined` | Con el mismo símbolo se lee sin problema.
= Los símbolos no salen al recorrer, así que sirven para agregar algo a un objeto ajeno sin molestar.

## Datos que se olvidan solos
Un `Map` mantiene vivas sus claves aunque nadie más las use. En un `WeakMap` las claves son objetos y, cuando el objeto desaparece del resto del programa, su dato también.

Sirve para anotar algo sobre un objeto que no es tuyo, como un elemento de la página. A cambio, no se puede recorrer ni tiene tamaño.

```js
const visitas = new WeakMap();

function visitar(pagina) {
  const n = (visitas.get(pagina) ?? 0) + 1;
  visitas.set(pagina, n);
  return n;
}

const inicio = { ruta: "/" };
visitar(inicio);
console.log(visitar(inicio), inicio);
console.log(visitas.size);
```
> 2 { ruta: "/" }
> undefined

? ¿Cuándo prefieres un `Map` normal?
+ Cuando necesitas recorrerlo o usar textos como clave
- Cuando las claves son elementos que se borran de la página | Ahí un `Map` los mantendría en la memoria sin necesidad.
- Siempre que las claves sean objetos | Depende de si tienen que olvidarse solas.
= Un `WeakMap` solo sabe responder por una clave que ya tienes.

## Vigilar un objeto con Proxy
Un `Proxy` se pone delante de un objeto y atiende lo que le hacen: leer, escribir, borrar. Así avisan de los cambios algunas librerías de estado.

`Reflect.set` hace la escritura normal. En la trampa `set`, devolver `true` significa que salió bien.

```js
const alCambiar = (objeto, avisar) =>
  new Proxy(objeto, {
    set(destino, clave, valor) {
      avisar(clave, valor);
      return Reflect.set(destino, clave, valor);
    }
  });

const datos = alCambiar(
  { puntos: 0 },
  (clave, valor) => console.log(clave, "→", valor)
);
datos.puntos += 5;
console.log(datos.puntos);
```
> puntos → 5
> 5

?? ¿Qué pasa si `set` no llama a `Reflect.set`?
+ Avisa, pero el valor no cambia
- Cambia igual | El `Proxy` reemplaza la escritura: si no la haces tú, nadie la hace.
- Se borra la propiedad | No se toca el objeto para nada.
= La trampa decide todo: puede guardar, corregir el valor o rechazarlo.

## Plantillas con una función delante
Si pones una función pegada a un texto entre comillas invertidas, recibe por separado los trozos fijos y los valores. Puede limpiar los valores antes de juntar todo.

```js
function seguro(trozos, ...valores) {
  const limpio = v => String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;");
  return trozos.reduce(
    (texto, t, i) => texto + limpio(valores[i - 1]) + t
  );
}

const nombre = "<b>Ana</b>";
console.log(seguro`<p>${nombre}</p>`);
```
> <p>&lt;b>Ana&lt;/b></p>

?? ¿Por qué la etiqueta `<p>` no se escapó?
+ Está en los trozos fijos, y solo se limpian los valores
- Porque es la primera | El `</p>` del final tampoco se escapó.
- Porque `replaceAll` no cambia la letra p | Lo que se cambia es el símbolo <, no las letras.
= Lo que escribes tú es de confianza; lo que llega en una variable, no. Esta sintaxis permite distinguirlos.

## ¿Son el mismo valor?
`===` falla en un caso: `NaN` no es igual a sí mismo. `Object.is` sí lo reconoce. En casi todo lo demás responden lo mismo.

Es útil para saber si algo cambió de verdad antes de avisar. React lo usa para comparar el estado.

```js
console.log(NaN === NaN);
console.log(Object.is(NaN, NaN));
console.log(Object.is(3, 3));
console.log(Object.is({}, {}));
```
> false
> true
> true
> false

? ¿Por qué `Object.is({}, {})` da `false`?
+ Son dos objetos distintos, aunque se vean iguales
- Porque están vacíos | Con contenido pasaría lo mismo.
- Porque no compara objetos | Los compara: mira si son el mismo.
= Compara la identidad, no el contenido.
