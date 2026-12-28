## Qué probar
No pruebes cada línea: prueba cada comportamiento. Uno por el caso normal, uno por cada borde y uno por cada cosa que puede salir mal.

Los bordes son siempre parecidos: vacío, uno solo, el primero, el último, cero, repetidos, muy grande.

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
Tres partes: preparo, hago, compruebo. El nombre dice qué se espera, no cómo se llama la función. Cuando falle, ese nombre es lo primero que vas a leer.

Un test, una razón para fallar.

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
Que algo lance un error también es un comportamiento. Si no lo compruebas bien, el test pasa por la razón equivocada.

El truco: si no lanzó nada, eso es un fallo.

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
Un test sirve si falla cuando el código está mal. La forma de saberlo es romperlo a propósito: cambia un `<` por `<=`, y mira si alguien avisa.

Si nada falla, falta un test.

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
Si el test revisa detalles internos, se rompe con cada mejora aunque el resultado siga bien. Terminas arreglando tests en lugar de código.

Prueba lo que ve quien usa la función: lo que entra y lo que sale.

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
