## Un valor, muchos caminos
Cuando comparas la misma variable con varios valores, `switch` se lee mejor que una fila de `else if`. Compara con `===`, así que `"1"` y `1` son distintos.

En el ejemplo, `estado` es "enviado" y el `switch` evalúa cada `case`. Cuando llega a `case "enviado":` ejecuta el `console.log("En camino")` y el `break` evita que se siga ejecutando el `default`.

Evita olvidar el `break` al final de cada `case`; de lo contrario, el flujo caerá en los casos siguientes y puede producir resultados inesperados.

```js
const estado = "enviado";

switch (estado) {
  case "pagado":
    console.log("Preparando el paquete");
    break;
  case "enviado":
    console.log("En camino");
    break;
  default:
    console.log("Estado desconocido");
}
```
> En camino

? ¿Qué imprime?
```js
const opcion = "2";
switch (opcion) {
  case 2:
    console.log("dos");
    break;
  default:
    console.log("otra");
}
```
+ `otra`
- `dos` | `switch` compara con `===`: el texto `"2"` no es el número `2`.
- `undefined` | Ningún `case` coincide, pero hay un `default`.
= Si el dato viene de un campo de la página, es un texto. Conviértelo antes con `Number`.

## Si falta break, sigue de largo
Sin `break`, el código continúa con el `case` de abajo aunque no coincida. Casi siempre es un descuido.

En el ejemplo, `nivel` es 1. Al no haber `break` después de `case 1:`, se ejecuta también `case 2:` y se muestra "medio" antes de detenerse.

Revisa siempre que cada `case` tenga un `break` o un `return` para evitar caídas accidentales.

```js
const nivel = 1;

switch (nivel) {
  case 1:
    console.log("básico");
  case 2:
    console.log("medio");
    break;
  case 3:
    console.log("alto");
}
```
> básico
> medio

?? ¿Por qué se imprime «medio» si `nivel` es 1?
+ Al primer `case` le falta `break`
- Porque 1 es menor que 2 | `switch` no compara tamaños, solo igualdad.
- Porque no hay `default` | `default` solo actúa cuando nada coincide.
= Una vez que entra, `switch` ya no vuelve a comparar: sigue hasta un `break` o hasta el final.

## Varios valores, el mismo resultado
Esa caída sí es útil cuando varios valores comparten la respuesta: se escriben los `case` seguidos, vacíos.

En la función `diasDe`, los meses con 30 días están listados sin código entre ellos; al coincidir con cualquiera, se ejecuta `return 30;`. Los demás casos devuelven 28 o 31.

Cuando uses caídas, recuerda que el `return` termina toda la función, no solo el `switch`. Si necesitas seguir ejecutando código después, usa `break`.

```js
function diasDe(mes) {
  switch (mes) {
    case "abril":
    case "junio":
    case "septiembre":
    case "noviembre":
      return 30;
    case "febrero":
      return 28;
    default:
      return 31;
  }
}

console.log(diasDe("junio"), diasDe("mayo"));
```
> 30 31

? ¿Qué imprime?
```js
function tipo(dia) {
  switch (dia) {
    case "sábado":
    case "domingo":
      return "descanso";
  }
  return "trabajo";
}
console.log(tipo("sábado"), tipo("lunes"));
```
+ `descanso trabajo`
- `undefined trabajo` | El `case` vacío cae en el de abajo, que sí devuelve algo.
- `descanso descanso` | El lunes no coincide con ningún `case` y llega al último `return`.
= Con `return` no hace falta `break`: la función ya terminó.

## Repetir al menos una vez
`while` pregunta antes de empezar y puede no dar ninguna vuelta. `do…while` trabaja primero y pregunta después, así que siempre da una.

La función `cifras` cuenta dígitos: entra al bucle, incrementa `cuenta`, reduce `n` y luego comprueba si sigue >0. Así, incluso con `n=0` devuelve 1.

Para evitar bucles infinitos, asegúrate de que la condición cambie dentro del bloque; aquí `n` se reduce con `Math.floor(n/10)`.

```js
function cifras(n) {
  let cuenta = 0;
  do {
    cuenta++;
    n = Math.floor(n / 10);
  } while (n > 0);
  return cuenta;
}

console.log(cifras(4096), cifras(7), cifras(0));
```
> 4 1 1

?? ¿Qué daría `cifras(0)` con un `while (n > 0)` normal?
+ 0, porque no daría ninguna vuelta
- 1, igual que ahora | `while` pregunta primero: 0 no es mayor que 0.
- No terminaría nunca | La condición es falsa desde el principio.
= El 0 también tiene una cifra. Ese caso es el que `do…while` resuelve sin un `if` aparte.

## Salir de dos bucles
`break` sale solo del bucle en el que está. Con una etiqueta, un nombre seguido de dos puntos, puedes salir también del exterior.

En el ejemplo, la etiqueta `buscar` permite que al encontrar el asiento "X" se salga tanto del bucle interno como del externo, mostrando la sala donde se encontró.

Si la búsqueda es compleja, considera moverla a una función y usar `return` para salir de manera más clara.

```js
const salas = [["A", "B"], ["X", "C"], ["D"]];

buscar: for (const [i, sala] of salas.entries()) {
  for (const asiento of sala) {
    if (asiento === "X") {
      console.log("está en la sala", i);
      break buscar;
    }
    console.log("miro", asiento);
  }
}
```
> miro A
> miro B
> está en la sala 1

? ¿Qué imprime?
```js
for (const a of [1, 2]) {
  for (const b of [1, 2]) {
    if (b === 2) break;
    console.log(a, b);
  }
}
```
+ `1 1, 2 1`
- `1 1` | `break` corta el bucle de `b`, pero el de `a` sigue.
- `1 1, 1 2, 2 1, 2 2` | Cuando `b` es 2 se sale antes de imprimir.
= Sin etiqueta, `break` corta únicamente el bucle más cercano.

## ¿switch o un objeto?
Si cada caso solo devuelve un valor, un objeto es más corto y se puede ampliar sin tocar el código. Deja `switch` para cuando cada camino hace algo distinto.

La constante `ICONOS` mapea climas a emojis. La función `icono` devuelve el emoji correspondiente o un signo de interrogación si no existe.

Cuando la lógica es simple y solo necesitas un valor, el objeto es más legible y fácil de mantener que un `switch`.

```js
const ICONOS = {
  sol: "☀️", lluvia: "🌧️", nieve: "❄️"
};
const icono = clima => ICONOS[clima] ?? "❔";

console.log(icono("lluvia"), icono("niebla"));
```
> 🌧️ ❔

? Cada tecla de un juego mueve, salta, dispara o pausa. ¿Qué conviene?
+ Un `switch` o un objeto de funciones, porque cada tecla hace algo distinto
- Un objeto con textos | Un texto no mueve al personaje: haría falta otra comparación después.
- Un `if` por tecla, sin `else` | Funciona, pero comprueba todas aunque ya haya encontrado la suya.
= Lo importante es que agregar una tecla nueva sea escribir en un solo lugar.
