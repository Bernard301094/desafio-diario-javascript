## Propiedades que calculan
Con `get` y `set` la propiedad parece un dato, pero su valor se genera o valida en el momento que lo lees o lo asignas, como una balanza que muestra el peso exacto solo cuando la pesas. En el ejemplo `cuenta.total` divide `centavos` por 100 al leer y redondea al asignar, garantizando que siempre haya centavos enteros. Recuerda no usar `this` fuera del objeto o perderás la referencia al estado interno.

El bloque `get total()` devuelve `this.centavos / 100`, mientras que `set total(valor)` actualiza `this.centavos` con `Math.round(valor * 100)`. Así `console.log(cuenta.total)` muestra 15.5 y después `cuenta.total = 20.1` deja `centavos` en 2010. Evita usar lógica pesada dentro de `get` porque se ejecuta cada vez que se accede.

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
`const` solo protege la variable, no el contenido del objeto; `Object.freeze` sella el objeto impidiendo añadir, modificar o borrar propiedades en su nivel superior. En el ejemplo `config` queda inmóvil: intentar cambiar `idioma` no produce efecto y `push` en `colores` sí, porque el array sigue siendo mutable. En modo estricto, la asignación fallará con error.

`Object.isFrozen(config)` devuelve `true`, confirmando que el objeto está congelado. Si necesitas proteger también los objetos internos, deberás congelarlos recursivamente o usar `deepFreeze`. Evita confiar en `freeze` para proteger datos sensibles sin revisar cada nivel.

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
Cada propiedad tiene tres banderas: `writable`, `enumerable` y `configurable`. `Object.defineProperty` permite establecerlas; si no las indicas, se usan valores por defecto (`false`). En el ejemplo, `id` es no enumerable, por lo que no aparece en `Object.keys` ni en `JSON.stringify`.

El objeto `usuario` sigue siendo accesible directamente con `usuario.id`, pero al recorrerlo con `for...in` o `Object.keys` no se mostrará. `configurable: false` evita que se elimine o redefina la propiedad. Usa `configurable: true` solo cuando necesites cambiar la definición más adelante.

Un error común es olvidar que `enumerable: false` no oculta la propiedad de todas las operaciones; sigue siendo accesible. Si quieres que sea completamente invisible, combina `enumerable: false` con `configurable: false` y `writable: false`.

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
Un `Symbol` es un identificador único, incluso si comparte la misma descripción. Cuando se usa como clave, garantiza que no haya colisión con otras propiedades. En el ejemplo, `Symbol.toPrimitive` permite controlar la conversión a número o cadena, devolviendo el valor o un prefijo de dólar.

El `console.log` muestra `Cuesta $10` porque la plantilla usa la conversión a cadena, y `Number(precio) * 2` devuelve 20 al convertir a número. `Symbol("a") === Symbol("a")` es `false` porque cada llamada crea un símbolo distinto. No confundir con strings.

Evita usar símbolos como claves cuando necesites serializar el objeto a JSON, ya que los símbolos no se incluyen. Si necesitas persistir datos, usa strings o claves numéricas.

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
Un `Map` mantiene sus claves activas mientras existan referencias, pero un `WeakMap` permite que las claves sean objetos que se eliminen automáticamente cuando ya no se usan. En el ejemplo, `visitas` almacena el número de visitas por página, y al eliminar la referencia a `inicio` su entrada desaparece.

El método `visitar` incrementa el contador usando `visitas.get(pagina) ?? 0` y luego `visitas.set(pagina, n)`. Como `WeakMap` no tiene propiedad `size`, `visitas.size` devuelve `undefined`. Esto evita fugas de memoria en aplicaciones grandes.

Un error frecuente es intentar iterar sobre un `WeakMap` con `for...of`; no es iterable. Si necesitas recorrer todas las entradas, usa un `Map` normal.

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
Un `Proxy` intercepta operaciones sobre un objeto. En el ejemplo, la trampa `set` llama a `avisar` antes de delegar la escritura con `Reflect.set`. Devolver `true` indica que la operación fue exitosa y permite que el objeto se actualice.

El `Proxy` envuelve `{ puntos: 0 }`; al hacer `datos.puntos += 5`, la trampa se dispara, llama a `avisar` que imprime la clave y el nuevo valor, y luego actualiza el objeto. Así se puede observar cada cambio en tiempo real.

Evita usar `Proxy` para objetos muy grandes o con operaciones frecuentes, ya que añade sobrecarga. Además, no puedes usar `delete` en una propiedad sin una trampa `deleteProperty` explícita.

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
Las plantillas literales con funciones permiten sanitizar valores antes de insertarlos en el HTML. La función `seguro` recibe los trozos fijos y los valores, reemplaza `&` y `<` por entidades HTML y concatena todo.

En el ejemplo, `nombre` contiene `<b>Ana</b>`. Al llamar `seguro`<p>${nombre}</p>``, la función devuelve `<p>&lt;b&gt;Ana&lt;/b&gt;</p>`, evitando que el navegador interprete la etiqueta como HTML real.

Un error común es olvidar que los valores se convierten a string antes de reemplazar; si pasas un objeto, `String(v)` lo convierte a `[object Object]`. Usa `JSON.stringify` o una función de escape específica cuando necesites más control.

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
El operador `===` compara valor y tipo, pero falla con `NaN`, ya que `NaN === NaN` es `false`. `Object.is` reconoce `NaN` como igual a sí mismo y también distingue `+0` de `-0`. En el ejemplo, `Object.is(NaN, NaN)` devuelve `true` mientras que `NaN === NaN` es `false`.

`Object.is` también devuelve `false` para objetos diferentes, incluso si tienen la misma estructura, porque compara referencias. Esto es útil para detectar cambios reales en estructuras complejas antes de disparar actualizaciones.

Un error típico es usar `===` para comparar objetos y esperar que detecte cambios internos. En su lugar, usa `Object.is` o una comparación profunda cuando necesites saber si el contenido cambió.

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
