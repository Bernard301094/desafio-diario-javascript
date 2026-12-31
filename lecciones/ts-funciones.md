## Opcionales y por defecto
Para los parámetros opcionales, se coloca un `?` después del nombre. Si no se pasa el argumento, su valor interno es `undefined`. Los parámetros por defecto se inicializan con un valor, garantizando siempre algo. Los opcionales deben ir al final de la lista para que el orden sea lógico.

En el ejemplo, `saludar` recibe `nombre` y un `titulo?`. Si el título se omite, la función devuelve solo el nombre. `repetir` tiene `veces = 2`, por lo que al llamarse sin ese argumento se repite el texto dos veces.

Evita colocar parámetros opcionales antes de los obligatorios, ya que el compilador no puede distinguirlos y el código se vuelve confuso.

```ts
function saludar(nombre: string, titulo?: string) {
  return titulo ? `${titulo} ${nombre}` : nombre;
}
function repetir(texto: string, veces = 2) {
  return texto.repeat(veces);
}

console.log(saludar("Ruiz", "Dra."));
console.log(saludar("Ana"));
console.log(repetir("ja"));
```
> Dra. Ruiz
> Ana
> jaja

?? ¿Qué tipo tiene `veces` dentro de `repetir`?
+ `number`
- `number | undefined` | Eso sería con `veces?: number`. Con un valor por defecto, nunca queda sin definir.
- `2` | Es el valor de repuesto, no el único posible.
= Lo dedujo del `= 2`. El valor por defecto te ahorra la comprobación.

## El tipo de una función
El tipo de una función se escribe como una arrow function: `parametros => retorno`. Cuando se declara un alias como `type Filtro = (n: number) => boolean;`, defines la firma que cualquier función debe cumplir.

La función `contar` recibe un array de números y un `cumple` que sigue la firma `Filtro`. TypeScript infiere automáticamente el tipo de la función anónima `n => n > 3`, sin necesidad de anotarlo explícitamente.

Un error común es olvidar que el tipo del parámetro de la función debe coincidir con el alias; si cambias el nombre del parámetro en la firma, sigue siendo válido, pero la claridad se pierde.

```ts
type Filtro = (n: number) => boolean;

function contar(datos: number[], cumple: Filtro) {
  return datos.filter(cumple).length;
}

console.log(contar([1, 5, 9], n => n > 3));
```
> 2

? ¿Cuál es el error?
```ts
type Filtro = (n: number) => boolean;
const pares: Filtro = n => n % 2;
```
! 2 2322
+ Devuelve un número, no un `boolean`
- Falta el tipo de `n` | Lo toma de `Filtro`: es `number`.
- Una arrow no puede tener un tipo con nombre | Sí puede, y es justo lo que se hace aquí.
= Faltaba comparar: `n => n % 2 === 0`.

## void, o no me importa el resultado
`void` indica que la función no devuelve nada útil; su valor de retorno se ignora. Es típico en manejadores de eventos donde solo importa la acción que se realiza.

En `crearBoton`, el parámetro `alTocar` es de tipo `AlTocar`, que devuelve `void`. Cuando se llama con `id => tocados.push(id)`, la función devuelve `undefined`, pero el efecto secundario de añadir al array se mantiene.

No confundir `void` con `undefined`. `void` es el tipo de retorno, mientras que `undefined` es un valor. Usar `void` permite que la función devuelva cualquier cosa, pero el compilador lo ignora.

```ts
type AlTocar = (id: number) => void;

function crearBoton(id: number, alTocar: AlTocar) {
  return { tocar: () => alTocar(id) };
}

const tocados: number[] = [];
const boton = crearBoton(7, id => tocados.push(id));

boton.tocar();
console.log(tocados);
```
> [7]

? ¿Qué va en el hueco? La función solo imprime.
```ts
function avisar(texto: string): ____ {
  console.log(texto);
}
avisar("Listo");
```
> Listo
+ `void`
- `string` | Prometes devolver un texto y no hay ningún `return`.
- `null` | `null` es un valor: tendrías que devolverlo.
= Sin `return`, lo correcto es `void`. También puedes omitirlo y dejar que lo deduzca.

## Error típico: parámetros sin tipo
Si un parámetro no tiene tipo, TypeScript lo trata como `any` en modo no estricto, perdiendo la seguridad de tipos. En modo estricto, es un error que detiene la compilación.

El ejemplo muestra `total(items)` sin tipos; el bucle suma `item.precio`. Al no declarar el tipo de `items`, el compilador no verifica que cada objeto tenga `precio`, lo que puede provocar errores en tiempo de ejecución.

Siempre declara los tipos de los parámetros. Si `items` es un array de objetos con `precio: number`, escribe `items: { precio: number }[]` para que el compilador te ayude a detectar inconsistencias.

```ts
function total(items) {
  let suma = 0;
  for (const item of items) suma += item.precio;
  return suma;
}

console.log(total([{ precio: 5 }, { precio: 3 }]));
```
! 1 7006

? ¿Qué va en el hueco para corregirlo?
```ts
function total(items: ____) {
  let suma = 0;
  for (const i of items) suma += i.precio;
  return suma;
}
console.log(total([{ precio: 5 }, { precio: 3 }]));
```
> 8
+ `{ precio: number }[]`
- `{ precio: number }` | Eso es un solo objeto. No se puede recorrer.
- `number[]` | Los elementos son objetos con `precio`, no números sueltos.
= Pide solo lo que usas. Así la función sirve para cualquier objeto que tenga `precio`.
