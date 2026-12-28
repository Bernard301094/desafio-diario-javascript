## Leer el mensaje
Un error no es un castigo: te dice qué pasó y dónde. Lee primero el tipo, después el mensaje y por último la línea.

Los tres que más verás: `ReferenceError` (ese nombre no existe), `TypeError` (usaste un valor como lo que no es) y `SyntaxError` (el código está mal escrito).

```js
const user = undefined;

try {
  console.log(user.nombre);
} catch (e) {
  console.log(e.name);
}

try {
  console.log(usuario);
} catch (e) {
  console.log(e.name);
}
```
> TypeError
> ReferenceError

? Ves este mensaje: «Cannot read properties of undefined (reading 'nombre')». ¿Qué está mal?
+ Lo que está antes de `.nombre` es `undefined`
- La propiedad `nombre` no existe | Si faltara la propiedad, obtendrías `undefined`, no un error.
- `nombre` está mal escrito | El problema está un paso antes: en el objeto.
= Busca de dónde sale ese objeto. Quizá la función no devolvió nada o los datos no llegaron.

## Atrapar un error
Si algo falla dentro de `try`, la ejecución salta a `catch` y el programa sigue. Lo que estaba después, dentro del `try`, no se ejecuta.

Pon dentro solo lo que puede fallar por una causa que sabes manejar.

```js
function leer(texto) {
  try {
    const datos = JSON.parse(texto);
    return datos.nombre;
  } catch (e) {
    return "Datos inválidos";
  }
}

console.log(leer('{"nombre":"Ana"}'));
console.log(leer("{roto"));
```
> Ana
> Datos inválidos

? ¿Qué imprime?
```js
try {
  console.log("A");
  JSON.parse("{mal");
  console.log("B");
} catch (e) {
  console.log("C");
}
```
+ `A, C`
- `A, B, C` | Al fallar `JSON.parse` salta al `catch`: "B" nunca se imprime.
- `C` | "A" se imprimió antes del fallo.
= Todo lo anterior al fallo ya ocurrió. Lo que sigue dentro del `try` se salta.

## Avisar con throw
Cuando tu función recibe algo que no puede usar, lanza un error claro con `throw`. Es mejor que devolver un resultado absurdo y que alguien lo descubra mucho después.

Escribe mensajes que digan qué llegó y qué se esperaba.

```js
function dividir(a, b) {
  if (b === 0) {
    throw new Error("No se puede dividir por 0");
  }
  return a / b;
}

try {
  console.log(dividir(10, 2));
  console.log(dividir(1, 0));
} catch (e) {
  console.log(e.message);
}
```
> 5
> No se puede dividir por 0

? ¿Qué va en el hueco para lanzar el error?
```js
function validar(edad) {
  if (edad < 0) ____;
  return edad;
}
try {
  validar(-1);
} catch (e) {
  console.log(e.message);
}
```
> Edad inválida
+ `throw new Error("Edad inválida")`
- `return new Error("Edad inválida")` | Lo devuelve como un valor cualquiera: el `catch` no se entera.
- `new Error("Edad inválida")` | Crea el error, pero no lo lanza.
= `new Error` lo crea y `throw` lo lanza. Hacen falta los dos.

## Limpiar pase lo que pase
`finally` se ejecuta siempre, haya fallado o no, incluso si hubo un `return`. Es el lugar para cerrar, ocultar el «Cargando…» o soltar algo.

Los errores también pueden ser clases tuyas. Así distingues lo que sabes manejar y vuelves a lanzar lo demás.

```js
class SinSaldo extends Error {}

function pagar(saldo, precio) {
  try {
    if (precio > saldo) throw new SinSaldo();
    return "Pagado";
  } catch (e) {
    if (e instanceof SinSaldo) return "Falta saldo";
    throw e;
  } finally {
    console.log("Cerrando caja");
  }
}

console.log(pagar(5, 20));
```
> Cerrando caja
> Falta saldo

? ¿Qué imprime?
```js
function f() {
  try {
    return "A";
  } finally {
    console.log("B");
  }
}
console.log(f());
```
+ `B, A`
- `A` | `finally` corre aunque haya un `return`.
- `A, B` | "A" se imprime al recibir el resultado, y para entonces `finally` ya corrió.
= El `return` espera a que termine `finally`.

## Error típico: el catch vacío
Un `catch` vacío esconde el problema: la app no hace nada y no sabes por qué. Como mínimo, muestra el error.

Para depurar, imprime los valores justo antes de donde falla y compáralos con lo que esperabas. Con llaves, `console.log` te muestra también el nombre.

```js
function total(carrito) {
  let suma = 0;
  for (const item of carrito) {
    const { precio, cantidad } = item;
    console.log({ precio, cantidad });
    suma += precio * cantidad;
  }
  return suma;
}

console.log(total([
  { precio: 10, cantidad: 2 },
  { precio: 5, cantidda: 1 }
]));
```
> { precio: 10, cantidad: 2 }
> { precio: 5, cantidad: undefined }
> NaN

?? En el ejemplo, ¿cuál es la causa del `NaN`?
+ En el segundo producto, la clave `cantidad` está mal escrita
- `suma` empieza en 0 | Empezar en 0 es lo correcto para sumar.
- Falta un `try/catch` | No hay ningún error que atrapar: `NaN` es un resultado, no una excepción.
= La consola lo delata: `cantidad` llegó como `undefined`. Corrígelo y vuelve a ejecutar.
