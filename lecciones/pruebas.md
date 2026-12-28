## Código que prueba código
Un test llama a tu función con un dato conocido y compara el resultado con el que debería dar. Es lo que hace esta app cuando envías una solución.

Escribirlos tú te deja cambiar el código sin miedo: si algo se rompe, te enteras en segundos.

```js
function conIva(precio) {
  return precio * 1.2;
}

function probar(nombre, ok) {
  console.log(ok ? "✓" : "✗", nombre);
}

probar("cien", conIva(100) === 120);
probar("cero", conIva(0) === 0);
```
> ✓ cien
> ✓ cero

? ¿Qué ventaja tiene sobre mirar la consola a ojo?
+ Se repite solo cada vez que cambias algo
- Encuentra todos los errores | Solo encuentra los de los casos que probaste.
- Hace más rápido el código | No lo cambia: solo lo comprueba.
= A ojo revisas una vez. Un test revisa siempre, también lo que ya funcionaba.

## Prueba los bordes
Los errores casi nunca están en el caso normal. Están en los extremos: la lista vacía, un solo elemento, el cero, los negativos, los repetidos.

```js
const promedio = notas =>
  notas.reduce((a, b) => a + b, 0)
    / notas.length;

console.log(promedio([6, 8]));
console.log(promedio([5]));
console.log(promedio([]));
```
> 7
> 5
> NaN

? Escribiste `maximo(lista)` empezando con `let max = 0`. ¿Qué test lo descubre?
+ `maximo([-5, -2])`
- `maximo([3, 9, 4])` | Da 9, que es correcto. El error no se ve con positivos.
- `maximo([7])` | Da 7: también pasa.
= Con todos negativos devolvería 0, que ni siquiera está en la lista.

## Funciones fáciles de probar
Una función que solo depende de lo que recibe, y solo devuelve un resultado, se prueba en una línea. Se llama función pura.

Si lee la hora, la red o una variable de afuera, el resultado cambia solo. La solución es recibir ese dato como parámetro.

```js
const saludo = hora =>
  hora < 12 ? "Buenos días" : "Buenas tardes";

console.log(saludo(9));
console.log(saludo(12));
```
> Buenos días
> Buenas tardes

?? ¿Qué la haría difícil de probar?
+ Leer la hora adentro, con `new Date()`
- Que devuelva un texto | Comparar textos es de lo más fácil.
- Que sea una arrow function | Se llama igual que cualquier otra.
= El test daría distinto a la mañana y a la tarde. Recibir la hora lo arregla.

## Busca la causa, no adivines
Cuando algo falla, no cambies cosas al azar. Piensa qué debería valer cada variable, mírala y encuentra el primer lugar donde no coincide.

```js
function contarPalabras(texto) {
  const partes = texto.split(" ");
  console.log(partes);
  return partes.length;
}

console.log(contarPalabras("hola  mundo"));
```
> ["hola", "", "mundo"]
> 3

?? La función devuelve 3 y esperabas 2. ¿Qué te dice la consola?
+ Que el doble espacio crea un texto vacío
- Que `length` cuenta mal | Cuenta bien: el array tiene tres elementos.
- Que `split` no funciona con textos largos | Hace lo que le pediste: cortar en cada espacio.
= La causa está en `partes`, no en `length`. Sobran los vacíos: `.filter(Boolean)`.

## Error típico: comparar arrays con ===
`===` entre arrays u objetos pregunta si son el mismo, no si tienen lo mismo. En un test, siempre daría falso.

Para casos simples alcanza con comparar su texto JSON. Las herramientas de test traen `toEqual`, que compara por contenido.

```js
const dobles = l => l.map(n => n * 2);
const r = dobles([1, 2]);

console.log(r === [2, 4]);
console.log(JSON.stringify(r) === "[2,4]");
```
> false
> true

? ¿Qué imprime?
```js
console.log(0.1 + 0.2 === 0.3);
```
+ `false`
- `true` | Con decimales hay un error diminuto: da 0.30000000000000004.
- `NaN` | Una comparación siempre da `true` o `false`.
= Con decimales, compara con margen: `Math.abs(a - b) < 0.001`.
