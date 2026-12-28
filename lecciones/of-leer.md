## Empieza por los bordes
En un trabajo se lee mucho más código del que se escribe, y casi todo es de otra persona. No lo leas de arriba abajo como una novela.

Mira primero qué recibe y qué devuelve. Con eso ya tienes una idea de para qué sirve, y lees el medio buscando confirmarla.

```js
function procesar(pedidos, tope) {
  return pedidos
    .filter(p => p.total > tope)
    .map(p => p.cliente);
}

const pedidos = [
  { cliente: "Ana", total: 80 },
  { cliente: "Luis", total: 20 }
];
console.log(procesar(pedidos, 50));
```
> ["Ana"]

?? ¿Qué nombre le pondrías a `procesar`?
+ `clientesQueSuperan`
- `filtrarPedidos` | Devuelve clientes, no pedidos: quien lea el nombre se equivocaría.
- `obtenerDatos` | Sirve para cualquier función, así que no dice nada.
= Si puedes ponerle un buen nombre, la entendiste. Si no puedes, todavía falta mirar.

## Sigue los valores
Cuando no se entiende, elige un dato chico y sigue la ejecución a mano, línea por línea, anotando cuánto vale cada variable.

Es lento, pero no falla. Y muchas veces descubres el error antes de ejecutar.

```js
function f(texto) {
  let r = "";
  for (const c of texto) {
    if (!r.includes(c)) r += c;
  }
  return r;
}

console.log(f("banana"));
```
> ban

? ¿Qué imprime?
```js
function g(n) {
  let a = 0, b = 1;
  while (n > 0) {
    [a, b] = [b, a + b];
    n--;
  }
  return a;
}
console.log(g(6));
```
+ `8`
- `13` | Es el siguiente. Después de la sexta vuelta se devuelve `a`, no `b`.
- `5` | Sería `g(5)`. Anota `a` y `b` en cada vuelta: 0 y 1, 1 y 1, 1 y 2…
= Es la sucesión de Fibonacci. Con nombres mejores se vería sin seguirla.

## ¿Cambia algo de afuera?
Una función puede hacer más de lo que devuelve: modificar lo que recibió, tocar una variable externa o guardar algo. Esos efectos no se ven donde se la llama.

Antes de usarla, busca en su código `push`, `sort`, `splice`, `delete` y asignaciones a cosas que no creó.

```js
function masCaro(productos) {
  return productos.sort((a, b) => b.precio - a.precio)[0];
}

const lista = [{ precio: 3 }, { precio: 9 }, { precio: 5 }];
console.log(masCaro(lista).precio);
console.log(lista.map(p => p.precio));
```
> 9
> [9, 5, 3]

?? ¿Qué tiene de malo?
+ Desordena la lista de quien la llamó
- No encuentra el más caro | Lo encuentra bien: ese es el problema, que parece correcta.
- Es lenta | Ordenar para buscar uno es trabajo de más, pero no es lo grave.
= Alguien, en otro archivo, va a ver su lista cambiada y no va a sospechar de esta función.

## Pregúntale al historial
Hay líneas que parecen sobrar. Antes de borrar una, averigua por qué está: `git blame` dice quién la escribió y en qué commit, y el mensaje suele tener la razón.

También sirven los tests: son ejemplos de uso que alguien pensó.

```js
function precioFinal(precio) {
  // 0.1 + 0.2 no da 0.3: se redondea a centavos
  return Math.round(precio * 1.21 * 100) / 100;
}

console.log(precioFinal(1.1));
console.log(1.1 * 1.21);
```
> 1.33
> 1.331

? Encuentras `await esperar(300)` sin ningún comentario. ¿Qué haces?
+ Busco por qué está antes de quitarlo
- Lo borro: esperar no sirve para nada | Puede estar tapando un problema real, y volvería a aparecer.
- Lo dejo y no digo nada | La próxima persona tendrá la misma duda. Averígualo y escríbelo.
= Un buen comentario dice por qué, no qué. El qué ya está en el código.

## Error típico: creerle al nombre
Los nombres mienten: el código cambia y el nombre queda. `esValido` a veces también corrige, y `obtenerUsuario` a veces lo crea.

Lee lo que hace, no lo que dice que hace. Y si el nombre miente, cámbialo.

```js
function esMayorDeEdad(persona) {
  persona.revisada = true;
  return persona.edad > 18;
}

const leo = { edad: 18 };
console.log(esMayorDeEdad(leo));
console.log(leo.revisada);
```
> false
> true

?? ¿Cuántas cosas no cuenta el nombre?
+ Dos: modifica a la persona y deja afuera a quien tiene 18
- Una: que modifica a la persona | Mira también la comparación: con 18 ya se es mayor de edad.
- Ninguna | Pregunta algo, pero además escribe, y la respuesta con 18 es dudosa.
= Una función que pregunta no debería cambiar nada.
