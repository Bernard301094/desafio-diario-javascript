## Qué probar
Imagina que pruebas un ascensor: no verificas cada tornillo, sino que sube, baja y se detiene en el piso correcto. En programación, un comportamiento es la respuesta que tu función da ante una situación específica, como recibir una lista vacía o un número negativo.

El código define `ultimo` para obtener el final de una lista. Se crean cuatro casos: varios elementos, uno solo, lista vacía y terminación en cero. El bucle `for` compara el resultado `dio` con lo esperado `espera`, mostrando una palomita o cruz según si coinciden exactamente.

Evita probar cada línea de código individualmente. Si tu función cambia internamente pero sigue dando el mismo resultado, tus tests no deberían romperse. Concéntrate en lo que el usuario recibe, no en cómo se calcula por dentro.

```js
const ultimo = lista => lista[lista.length - 1] ?? null;

const casos = [
  ["varios", ultimo([1, 2, 3]), 3],
  ["uno solo", ultimo([7]), 7],
  ["vacía", ultimo([]), null],
  ["termina en cero", ultimo([5, 0]), 0]
];
for (const [nombre, dio, espera] of casos) {
  console.log(dio === espera ? "✓" : "✗", nombre);
}
```
> ✓ varios
> ✓ uno solo
> ✓ vacía
> ✓ termina en cero

?? ¿Qué error detecta el último caso?
+ Haber usado `||` en lugar de `??`
- Que la lista esté desordenada | A la función no le importa el orden.
- Que la lista sea muy larga | Tiene solo dos elementos.
= Un 0, un texto vacío y un `false` son los datos que más errores descubren.

## Un buen test se lee solo
Un buen test se lee como una frase completa que describe la expectativa. En lugar de nombrarlo `test1`, usa algo como `el total suma lo agregado`. Así, cuando falle, sabrás de inmediato qué comportamiento se rompió sin leer todo el código.

Se crea una función `carrito` que gestiona productos. El test sigue tres pasos: se prepara un carrito vacío, se agregan pan y miel, y se comprueba que `c.total()` sea exactamente 20. Este flujo lineal hace que la lógica sea fácil de seguir y depurar.

Recuerda la regla de oro: un test, una razón para fallar. Si un test verifica la suma y también el formato de los nombres, se vuelve confuso. Divide las pruebas para que cada una tenga una única responsabilidad clara.

```js
function carrito() {
  const items = [];
  return {
    agregar: (n, p) => items.push({ n, p }),
    total: () => items.reduce((t, i) => t + i.p, 0)
  };
}

// el total suma lo agregado
const c = carrito();       // preparo
c.agregar("pan", 5);       // hago
c.agregar("miel", 15);
console.log(c.total() === 20); // compruebo
```
> true

? ¿Cuál es el mejor nombre para un test?
+ «no deja sacar más dinero del que hay»
- «test 3» | Cuando falle, no dirá nada.
- «funciona sacar()» | ¿Qué significa que funcione? Es lo que el test tiene que decir.
= Leídos juntos, los nombres de los tests cuentan qué hace el programa.

## Comprobar que falla
A veces, el éxito de una función es lanzar un error controlado. Si esperas que algo falle y no lo hace, tu aplicación podría comportarse de forma impredecible. Por eso, verificar que un error específico se dispare es tan importante como verificar un resultado correcto.

La función `dividir` lanza un error si el divisor es cero. La función `lanza` captura ese error usando `try/catch`. Si no se lanza ningún error, devuelve `false`. Si se lanza, compara el mensaje del error con el esperado para confirmar que es el correcto.

No asumas que un error se lanza por defecto. Debes verificar el mensaje exacto del error. Si el mensaje cambia por un error de tipeo, tu test debe fallar para avisarte de que la comunicación con el usuario se ha roto.

```js
function dividir(a, b) {
  if (b === 0) throw new Error("No se puede dividir por cero");
  return a / b;
}

function lanza(fn, mensaje) {
  try {
    fn();
    return false;
  } catch (error) {
    return error.message === mensaje;
  }
}

console.log(lanza(() => dividir(1, 0), "No se puede dividir por cero"));
console.log(lanza(() => dividir(1, 2), "No se puede dividir por cero"));
```
> true
> false

?? ¿Por qué se compara el mensaje, y no solo que haya un error?
+ Un error de tipeo también lanza algo, y el test pasaría
- Es más rápido | La velocidad no cambia.
- Para mostrarlo en pantalla | El test no muestra nada: solo comprueba.
= `TypeError: dividr is not defined` también es «un error». No es el que querías.

## Un test que se queja
La mejor prueba de que un test es útil es romper el código a propósito. Si cambias un operador y ningún test falla, significa que tu prueba no estaba mirando el punto crítico. Un test que nunca falla es un test que no protege nada.

Se define `probar` para verificar si una función de edad devuelve `true` para 20 y `false` para 10. Se comparan dos versiones: `bien` usa `>= 18` y `mal` usa `> 18`. El test falla con `mal` porque 18 no es mayor que 18, demostrando que detecta el error.

Practica el 'test de rotura'. Cambia un `<` por `<=` o invierte una condición. Si tus tests siguen pasando, estás probando el código equivocado. Asegúrate de cubrir los bordes exactos donde el comportamiento cambia.

```js
const probar = esMayor =>
  esMayor(20) === true
  && esMayor(10) === false;

const bien = edad => edad >= 18;
const mal = edad => edad > 18;

console.log(probar(bien));
console.log(probar(mal));
```
> true
> true

?? El test no nota la versión equivocada. ¿Qué caso falta?
+ `esMayor(18)`
- `esMayor(100)` | Las dos versiones responden lo mismo.
- `esMayor(0)` | También coinciden: está lejos del límite.
= Los errores viven en el límite. Prueba justo ahí, y uno a cada lado.

## Error típico: probar cómo, y no qué
Si tu test revisa variables internas o estructuras de datos privadas, se romperá cada vez que optimices el código, aunque el resultado final siga siendo correcto. Esto te obliga a arreglar tests en lugar de mejorar la aplicación, lo cual es contraproducente.

La función `crear` usa un `Set` interno llamado `guardado`. El test no accede a `guardado` directamente. En su lugar, usa la interfaz pública: `lista.agregar` y `lista.tiene`. Esto permite cambiar el `Set` por un `Array` sin que el test falle, ya que solo importa la entrada y salida.

Limita tus pruebas a la API pública de tus funciones. Si necesitas inspeccionar el estado interno, considera si esa lógica debería ser pública o si estás acoplando tu test a una implementación que puede cambiar en el futuro.

```js
const crear = () => {
  const guardado = new Set();
  return {
    agregar: x => guardado.add(x),
    tiene: x => guardado.has(x)
  };
};

const lista = crear();
lista.agregar("pan");
console.log(lista.tiene("pan"));
console.log(lista.tiene("miel"));
```
> true
> false

? Alguien cambia el `Set` por un array. ¿Qué debería pasar con los tests?
+ Nada: siguen pasando
- Tienen que fallar, porque cambió el código | Cambió por dentro. Lo que ve quien la usa es igual.
- Hay que escribirlos de nuevo | Si hiciera falta, estarían probando el `Set` y no la lista.
= Unos tests que resisten los cambios internos son los que te dejan mejorar sin miedo.
