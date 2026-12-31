## Código que prueba código
Un test actúa como un comprobante: le das una entrada y esperas una salida concreta, igual que cuando revisas una receta y verificas el sabor al final. Así sabes si la función se comporta bien o no.

En el ejemplo se define `function conIva(precio)` que multiplica por 1.2. Luego `probar` imprime ✓ o ✗ según la comparación `conIva(100) === 120` y `conIva(0) === 0`. Cada llamada muestra si la función pasa el test.

Consejo: escribe siempre el test antes de cambiar la lógica; así cualquier error aparece inmediatamente y no tendrás que adivinar qué parte falló.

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
Los casos extremos son como los bordes de una mesa: los problemas suelen aparecer allí, no en el centro. Probar con listas vacías, un solo elemento o valores negativos revela fallos que el caso típico oculta.

El código `const promedio = notas => notas.reduce((a,b)=>a+b,0)/notas.length;` calcula el promedio. Después se imprimen resultados para `[6,8]`, `[5]` y `[]`. Observa que la última llamada provocará división por cero, mostrando la necesidad de cubrir ese borde.

Tip: antes de usar `reduce` o dividir, verifica que la colección no esté vacía; de lo contrario tu test fallará y tendrás que añadir una condición para manejarla.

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
Una función pura es como una máquina de vending que solo depende de la moneda que le das; no mira la hora ni lee notas externas. Por eso es predecible y fácil de testear.

En el ejemplo `const saludo = hora => hora < 12 ? "Buenos días" : "Buenas tardes";` solo usa el parámetro `hora`. Las dos llamadas `saludo(9)` y `saludo(12)` devuelven los mensajes esperados, sin depender de nada más.

Error común: intentar usar variables globales dentro de la función. Si necesitas la hora actual, pásala como argumento para mantener la pureza y que el test siga siendo válido.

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
Cuando algo falla, busca la causa exacta en lugar de cambiar cosas al azar. Es como seguir el rastro de una pista: revisas el valor de cada variable hasta encontrar la primera discordancia.

El fragmento `function contarPalabras(texto){ const partes = texto.split(" "); console.log(partes); return partes.length; }` muestra cómo imprimir el array intermedio `partes`. Al ejecutar `contarPalabras("hola mundo")` verás `['hola','','mundo']`, lo que indica que hay un espacio extra que influyó en el conteo.

Consejo: usa `console.log` o depuradores para inspeccionar valores paso a paso; así localizas rápidamente el punto donde el resultado deja de coincidir con lo esperado.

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
Comparar arrays con `===` es como preguntar si dos cajas son la misma, no si contienen los mismos objetos. Por eso siempre devuelve `false` aunque los contenidos coincidan.

En el ejemplo `const dobles = l => l.map(n=>n*2); const r = dobles([1,2]); console.log(r === [2,4]);` muestra `false`. Convertir ambos a texto con `JSON.stringify` permite una comparación superficial: `JSON.stringify(r) === "[2,4]"` da `true`.

Tip: en pruebas reales usa los matchers de tu framework, como `toEqual`, que comparan por contenido y evitan este error típico.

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
