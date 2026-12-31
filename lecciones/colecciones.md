## Set: sin repetidos
Imagina una lista de invitados donde no se repite ningún nombre; el `Set` actúa igual, guardando cada elemento una sola vez. Cuando añades con `add` el valor se inserta solo si no existía, `has` verifica su presencia y `size` cuenta cuántos hay. En el ejemplo se crean `vistos`, se añaden tres nombres y se muestra que el tamaño es 2 porque "ana" se ignora la segunda vez. Un truco: para quitar duplicados de un array basta envolverlo en `new Set` y volver a convertirlo con el spread `[...]`.

En el código se declara `const vistos = new Set();` y luego `vistos.add("ana")`, `vistos.add("leo")` y otro `add("ana")`. La llamada `vistos.size` devuelve 2 y `vistos.has("leo")` devuelve true. Finalmente `console.log([...new Set([3, 1, 3, 2, 1])])` imprime `[3,1,2]`, el array sin repeticiones.

Evita usar `push` o `splice` sobre un `Set`; esas operaciones no existen. También recuerda que `size` es una propiedad, no un método, así que no escribas `size()`.

```js
const vistos = new Set();
vistos.add("ana");
vistos.add("leo");
vistos.add("ana");

console.log(vistos.size);
console.log(vistos.has("leo"));
console.log([...new Set([3, 1, 3, 2, 1])]);
```
> 2
> true
> [3, 1, 2]

? ¿Qué imprime?
```js
const s = new Set("banana");
console.log(s.size);
```
+ `3`
- `6` | Es el largo del texto. El `Set` no guarda letras repetidas.
- `1` | Un `Set` recorre lo que recibe: guarda cada letra, no el texto entero.
= Quedan "b", "a" y "n".

## Por qué es rápido
Buscar un elemento en un array con `includes` revisa uno por uno, como buscar una palabra en un libro página por página. Un `Set` tiene un índice interno, por eso `has` encuentra el elemento al instante, sea cual sea el número de ítems. Si vas a preguntar muchas veces si algo está, conviene convertir la lista a `Set` primero.

El ejemplo crea `bloqueados` como `new Set(["spam","bot"])` y un array `usuarios`. Luego `usuarios.filter(u => !bloqueados.has(u))` devuelve solo los nombres que no están en el `Set`. El `console.log` muestra `['ana','leo']`. Así se filtran rápidamente los usuarios no bloqueados.

Un error frecuente es crear un `Set` dentro del bucle de filtrado, lo que anula la ventaja de velocidad. Mantén el `Set` fuera y reutilízalo; de lo contrario volverás a hacer una búsqueda lineal en cada iteración.

```js
const bloqueados = new Set(["spam", "bot"]);
const usuarios = ["ana", "bot", "leo", "spam"];

const validos = usuarios
  .filter(u => !bloqueados.has(u));

console.log(validos);
```
> ["ana", "leo"]

? ¿Qué va en el hueco para obtener los valores que están en las dos listas?
```js
const a = [1, 2, 3];
const b = new Set([2, 3, 4]);
const comunes = a.filter(n => ____);
console.log(comunes);
```
> [2, 3]
+ `b.has(n)`
- `!b.has(n)` | Con `!` te quedas con los que no están en `b`: `[1]`.
- `b.includes(n)` | `includes` es de los arrays. En un `Set` es `has`.
= Recorres una lista y preguntas a la otra, que responde al instante.

## Map: claves y valores
Piensa en un cuaderno de contactos donde cada nombre (clave) tiene asociado un número (valor); el `Map` funciona igual, pero permite usar cualquier tipo como clave, no solo strings. Con `set` guardas la pareja, `get` la recuperas y `has` verifica su existencia. Además, conserva el orden de inserción y permite saber cuántas parejas hay con `size`.

En el código se crea `const edades = new Map();` y se añaden pares con `edades.set("Ana",30)` y `edades.set("Leo",25)`. Al volver a hacer `edades.set("Ana",31)` se actualiza el valor de "Ana". `edades.get("Ana")` devuelve 31 y `edades.size` es 2. El `for...of` recorre cada `[nombre, edad]` e imprime las parejas.

No confundir `set` del `Map` con el método `set` de los objetos; siempre usa `mapa.set(clave, valor)`. Además, si necesitas iterar en orden de inserción, usa directamente `for...of` sobre el `Map`; no intentes ordenar con `Object.keys`.

```js
const edades = new Map();
edades.set("Ana", 30);
edades.set("Leo", 25);
edades.set("Ana", 31);

console.log(edades.get("Ana"));
console.log(edades.size);

for (const [nombre, edad] of edades) {
  console.log(nombre, edad);
}
```
> 31
> 2
> Ana 31
> Leo 25

? ¿Qué imprime?
```js
const m = new Map();
m.set(1, "número");
m.set("1", "texto");
console.log(m.get(1));
```
+ `número`
- `texto` | En un objeto la segunda pisaría a la primera, porque las claves son texto. En un `Map`, no.
- `undefined` | La clave 1 existe: se guardó en la segunda línea.
= Para un `Map`, el número 1 y el texto "1" son claves distintas.

## Contar y agrupar
Contar ocurrencias es como llevar una tabla de puntuación: cada vez que ves un voto, aumentas su contador. Con un `Map` puedes iniciar el conteo en cero usando el operador `?? 0` cuando `get` devuelve `undefined`. Luego actualizas con `set`.

El ejemplo declara `const votos = ["sí","no","sí","sí"]` y un `Map` vacío `cuenta`. En el `for` se hace `cuenta.set(v, (cuenta.get(v) ?? 0) + 1)`, que suma 1 al valor existente o parte de 0. Al final `console.log(cuenta)` muestra `Map { 'sí' => 3, 'no' => 1 }`. Después se convierte a array, se ordena por frecuencia y se imprime la clave más votada.

Cuidado con olvidar el `?? 0`; sin él, la primera vez `get` devuelve `undefined` y al sumarle 1 obtienes `NaN`. Usa siempre esa coalescencia o verifica con `if (!cuenta.has(v)) cuenta.set(v,0)`.

```js
const votos = ["sí", "no", "sí", "sí"];
const cuenta = new Map();

for (const v of votos) {
  cuenta.set(v, (cuenta.get(v) ?? 0) + 1);
}

console.log(cuenta);

const orden = [...cuenta]
  .sort((a, b) => b[1] - a[1]);
console.log(orden[0]);
```
> Map {"sí" => 3, "no" => 1}
> ["sí", 3]

?? ¿Qué pasa si quitas el `?? 0` del ejemplo?
+ Todas las cuentas dan `NaN`
- Todas empiezan en 1 y sigue bien | La primera vez sería `undefined + 1`, que no es 1.
- Lanza un error | Sumar con `undefined` no falla: da `NaN`, y ese valor contagia a los siguientes.
= `undefined + 1` es `NaN`, y `NaN + 1` también. Pruébalo en el ejemplo.

## Borrar, y saber quién llegó primero
Un `Map` recuerda el orden en que se insertan las claves, como una fila de personas esperando. `keys().next().value` devuelve la primera clave insertada. Si eliminas una clave y la vuelves a añadir, pasa al final de la fila.

En el código se crea `visitas` y se añaden `"inicio"` y `"tienda"`. Luego `visitas.delete("inicio")` la quita y `visitas.set("inicio",3)` la vuelve a insertar. `visitas.keys().next().value` ahora devuelve `"tienda"`, la clave más antigua, y `visitas.size` muestra 2.

No uses `delete` sin comprobar que la clave exista; aunque no lanza error, puede generar resultados inesperados al contar elementos. Si necesitas mover una clave al final, la forma correcta es borrar y volver a insertar, como muestra el ejemplo.

```js
const visitas = new Map();
visitas.set("inicio", 1);
visitas.set("tienda", 2);

visitas.delete("inicio");
visitas.set("inicio", 3);

console.log(visitas.keys().next().value);
console.log(visitas.size);
```
> tienda
> 2

? ¿Qué imprime?
```js
const m = new Map([["a", 1], ["b", 2]]);
m.set("a", 9);
console.log([...m.keys()].join(""));
```
+ `ab`
- `ba` | Cambiar el valor no cambia el lugar. Habría que borrar «a» antes.
- `aba` | Las claves no se repiten.
= El valor de «a» es otro, pero sigue siendo la primera.

## Error típico: tratarlo como un objeto
Tratar a un `Map` como si fuera un objeto simple (`mapa.clave = valor`) no almacena nada en la estructura interna; solo crea una propiedad en el propio objeto JavaScript, por eso `size` sigue siendo 0 y `get` devuelve `undefined`. Siempre usa `set` y `get` para interactuar con el `Map`.

El ejemplo crea `precios = new Map();` y luego asigna `precios.pan = 2`. Al imprimir `precios.size` se muestra 0 y `precios.get("pan")` devuelve `undefined`. Después, usando `precios.set("pan",2)`, `size` pasa a 1 y `get` devuelve 2.

Recuerda que los `Map` son ideales para diccionarios dinámicos; si tus datos son estáticos y conoces todas las claves, un objeto literal puede ser más sencillo. Nunca mezcles la sintaxis de objetos con la de `Map`.

```js
const precios = new Map();
precios.pan = 2;

console.log(precios.size);
console.log(precios.get("pan"));

precios.set("pan", 2);
console.log(precios.size);
```
> 0
> undefined
> 1

? ¿Qué imprime?
```js
const s = new Set();
s.add([1, 2]);
console.log(s.has([1, 2]));
```
+ `false`
- `true` | Se ven iguales, pero son dos arrays distintos.
- Lanza un error | Un `Set` acepta arrays; el problema es cómo los compara.
= Los arrays y objetos se comparan por identidad. Para buscarlos, guarda un texto, como `"1,2"`.
