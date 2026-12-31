## Leer el mensaje
Pensar en un error como una señal de alerta, no como un castigo. Te indica qué salió mal y dónde. Leer el tipo de error es el primer paso para entender la causa raíz del problema.

En el ejemplo, `user` está definido como `undefined`, así que intentar leer `user.nombre` lanza un `TypeError`. El segundo bloque intenta acceder a `usuario`, que no existe, provocando un `ReferenceError`. El `catch` captura ambos y muestra su nombre.

No ignores el mensaje de error. Siempre revisa el tipo (`e.name`) y el mensaje (`e.message`) para identificar rápidamente si es un problema de sintaxis, de referencia o de tipo de dato.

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
El bloque `try` contiene el código que podría fallar. Si ocurre un error, la ejecución salta directamente al `catch`, evitando que el programa se detenga abruptamente. Solo coloca aquí lo que realmente puede fallar.

La función `leer` intenta parsear un texto JSON. Si el texto es válido, devuelve el nombre. Si el texto está roto, `JSON.parse` lanza un error, el `catch` lo atrapa y devuelve un mensaje de texto claro al usuario.

Evita poner código que no pueda fallar dentro de `try`. Si pones demasiado código, será difícil saber qué línea específica causó el problema cuando el error ocurra.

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
Usar `throw` es como levantar la mano para decir: 'esto no se puede procesar'. Es mejor lanzar un error explícito que devolver un valor incorrecto que cause problemas más adelante en la aplicación.

En `dividir`, si `b` es cero, se lanza un `Error` con un mensaje claro. El `try` intenta llamar a la función; la primera vez funciona, la segunda lanza el error, que es capturado por el `catch` y mostrado.

Escribe mensajes de error que sean específicos. Indica qué valor llegó y qué se esperaba. Esto te ahorrará mucho tiempo al depurar, ya que el mensaje te dará contexto inmediato.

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
El bloque `finally` se ejecuta siempre, sin importar si hubo error o si se devolvió un valor. Es ideal para limpiar recursos, como cerrar conexiones o ocultar mensajes de carga en la interfaz.

Se define una clase `SinSaldo` que hereda de `Error`. En `pagar`, si el precio supera el saldo, se lanza `SinSaldo`. El `catch` lo detecta con `instanceof` y devuelve un mensaje. El `finally` cierra la caja siempre.

No uses `finally` para lógica de negocio principal. Resérvalo estrictamente para tareas de limpieza que deben ocurrir independientemente del éxito o fracaso de la operación anterior.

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
Un `catch` vacío es peligroso porque silencia el error. La aplicación parece funcionar, pero el problema sigue ahí, oculto. Siempre registra o muestra el error para poder diagnosticarlo.

En `total`, se usa `console.log` con llaves para imprimir `precio` y `cantidad` antes de operar. Si hay un error de escritura como `cantidda`, el valor será `undefined`, lo que hará que la suma falle o sea incorrecta.

Al depurar, imprime los valores justo antes de la línea que falla. Compara lo que ves en la consola con lo que esperabas. Esto te permite detectar errores de tipeo o datos mal formados rápidamente.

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
