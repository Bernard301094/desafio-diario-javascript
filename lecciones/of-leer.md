## Empieza por los bordes
En el trabajo diario, leerás más código del que escribirás. No lo leas como una novela de principio a fin, sino como un mapa. Primero identifica los límites: qué datos entran y qué resultado sale.

En el ejemplo, `procesar` recibe `pedidos` y un `tope`. Devuelve una lista de clientes. Al ver esto, sabes que filtra y transforma. El código usa `filter` para quitar totales bajos y `map` para extraer solo el nombre del cliente.

No intentes entender cada línea interna de inmediato. Si conoces la entrada y la salida, puedes inferir la lógica general y buscar confirmaciones específicas solo si algo no cuadra.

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
Cuando la lógica es confusa, elige un dato simple y sigue su camino línea por línea. Anota cómo cambia cada variable. Es un método lento pero infalible para descubrir errores antes de ejecutar.

En la función `f`, el texto es "banana". La variable `r` empieza vacía. El bucle recorre cada letra. Si la letra no está en `r`, se agrega. Así, las 'a' y 'n' repetidas se ignoran, y el resultado final es "bn".

No confíes solo en la intuición. Al simular la ejecución con un ejemplo concreto, verás exactamente qué hace el código, incluso si la sintaxis parece compleja o poco familiar.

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
Las funciones no solo devuelven valores; a veces modifican datos externos. Esto se llama efecto secundario. Si una función cambia una lista que le pasaste, ese cambio persiste después de que la función termine.

En `masCaro`, se usa `sort` sobre `productos`. Esto reordena la lista original en memoria. Aunque la función devuelve el primer elemento, la variable `lista` fuera ya está ordenada de mayor a menor precio.

Antes de usar una función desconocida, busca palabras clave como `sort`, `push` o `splice`. Si las ves, asume que los datos de entrada pueden alterarse, lo cual puede causar bugs si no lo esperabas.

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
A veces hay líneas que parecen innecesarias o extrañas. Antes de borrarlas, investiga su origen. Herramientas como `git blame` muestran quién escribió esa línea y por qué, revelando el contexto histórico del código.

En `precioFinal`, se usa `Math.round` para manejar decimales. Esto evita errores de precisión en operaciones con dinero, como `1.1 * 1.21`, que en JavaScript puede dar resultados con muchos decimales inesperados.

No elimines código que no entiendas sin antes consultar el historial o los tests. Esos registros suelen explicar la razón técnica o de negocio detrás de una solución que hoy parece redundante.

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
Los nombres de las funciones a menudo no reflejan su comportamiento real, especialmente si el código cambió con el tiempo. Un nombre puede sugerir una acción simple, pero la función puede hacer más cosas en segundo plano.

En `esMayorDeEdad`, el nombre sugiere solo una verificación. Pero el código también asigna `persona.revisada = true`. Al llamarla, no solo obtienes un booleano, sino que el objeto `leo` queda modificado con esa propiedad.

Lee el cuerpo de la función, no solo su nombre. Si descubres que el nombre es engañoso, renómbralo para que refleje todas las acciones que realiza, incluyendo cualquier modificación de estado.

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
