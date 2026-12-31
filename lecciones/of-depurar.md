## Primero, que falle siempre
Un error que aparece solo a veces es casi imposible de arreglar. Necesitas encontrar los datos exactos que hacen que falle siempre y escribirlos en tu código. Esto convierte un problema misterioso en uno reproducible.

En el ejemplo, la función `iniciales` falla con "Ana Torres" (doble espacio). Al usar `console.log` con `split`, ves que genera un elemento vacío. Ese dato específico es tu punto de partida para investigar.

No intentes arreglar todo a la vez. Identifica primero el caso de prueba que rompe tu función y asegúrate de que puedas ejecutarlo en cualquier momento para verificar tus cambios.

```js
function iniciales(nombre) {
  return nombre.split(" ").map(p => p[0]).join("");
}

console.log(iniciales("Ana Torres"));
console.log(iniciales("Ana  Torres"));
console.log("Ana  Torres".split(" "));
```
> AT
> AT
> ["Ana", "", "Torres"]

? Te escriben: «no funciona el buscador». ¿Qué preguntas primero?
+ Qué escribiste, qué apareció y qué esperabas ver
- Qué teléfono tienes | Puede importar después. Sin saber qué falla, no.
- Si probaste reiniciando | Quizá tape el problema, y no te dice nada de la causa.
= Con esas tres respuestas puedes repetirlo en tu máquina.

## Corta el problema por la mitad
Imagina que un dato entra bien pero sale mal. Puedes encontrar el error mirando los valores intermedios. Si el valor está bien en el medio, el fallo es posterior; si ya está mal, es anterior. Repite el proceso con la mitad sospechosa.

En el código, `texto.split(";")` crea un array con un "x" no numérico. Al aplicar `map(Number)`, ese "x" se convierte en `NaN`. El `console.log` de `numeros` muestra que el error ya está presente antes del `reduce`.

No revises cada línea una por una. Usa los puntos de control en el código para dividir el problema por la mitad hasta aislar la línea exacta donde el valor se corrompe.

```js
const texto = "10;20;x;40";

const partes = texto.split(";");
const numeros = partes.map(Number);
console.log(numeros); // aquí ya está mal

const total = numeros.reduce((a, b) => a + b, 0);
console.log(total);
```
> [10, 20, NaN, 40]
> NaN

?? ¿Dónde está la causa?
+ En los datos: hay una `x` donde debía ir un número
- En `reduce` | Hace bien su parte: suma lo que le dan.
- En `split` | Cortó donde tenía que cortar.
= El error se ve al final, pero nació antes. Decide qué hacer con lo que no es un número, y hazlo al convertir.

## Una hipótesis por vez
Cambia solo una cosa a la vez. Si modificas tres líneas y el error desaparece, no sabrás cuál era la solución ni si las otras dos rompieron algo nuevo. Una hipótesis clara te permite confirmar o descartar tu idea.

Aquí se prueba si `descuento` en cero se ignora. La función usa `descuento || 10`. Al llamar `precio(100, 0)`, el cero es falso, así que usa 10. El resultado es 90, confirmando que el cero se trata como falta de dato.

Escribe tu suposición antes de cambiar el código. Si tu hipótesis era "el cero se ignora", verifica que el `console.log` muestre exactamente eso antes de intentar corregirlo.

```js
// Hipótesis: el descuento 0 se ignora
function precio(base, descuento) {
  return base - (descuento || 10);
}

console.log(precio(100, 20));
console.log(precio(100, 0));
```
> 80
> 90

?? ¿Qué confirma la hipótesis?
+ Con 0 resta 10, y debía dar 100
- Que con 20 da 80 | Eso está bien: no dice nada del 0.
- Que `descuento` llega como texto | Aquí llegan números; sería otra hipótesis.
= `||` toma el 0 como si faltara. La solución es `??`.

## Arregla la causa
Poner un `if` para esconder el error es como tapar una fuga con cartón. El problema sigue ahí y aparecerá en otro lugar. Busca la causa raíz preguntándote "¿por qué?" hasta llegar al origen del fallo.

La función `promedio` devuelve `null` si el array está vacío. Esto evita dividir por cero. El `console.log` confirma que `promedio([])` es `null` y `promedio([8, 6])` es 7. La causa se arregla, no el síntoma.

Después de corregir la causa, escribe un test con el caso que fallaba. Así, si en el futuro alguien cambia el código, el test te avisará de que el error ha regresado.

```js
const promedio = notas => {
  if (notas.length === 0) return null;
  return notas.reduce((a, b) => a + b, 0) / notas.length;
};

console.log(promedio([8, 6]) === 7);
console.log(promedio([]) === null);
```
> true
> true

? La pantalla muestra «NaN años». ¿Cuál es la mejor solución?
+ Encontrar por qué la fecha de nacimiento llega vacía
- Mostrar «0 años» si es `NaN` | Cambia un error visible por un dato falso, que es peor.
- Ocultar el texto si es `NaN` | El dato sigue faltando, y ahora nadie se entera.
= A veces el parche hace falta hoy. Hazlo, pero anota la causa y vuelve.

## Error típico: culpar a lo de afuera
A veces culpamos al navegador o a una librería, pero suele ser nuestro código. Millones de personas usan esa librería sin problemas. Lo más probable es que el error esté en lo que tú escribiste o modificaste recientemente.

En el primer ejemplo, `includes("20")` falla porque busca un string en un array de números. En el segundo, `map(parseInt)` falla porque `parseInt` recibe el índice como segundo argumento, interpretando la base numérica incorrectamente.

Revisa lo último que cambiaste. Usa herramientas como `git diff` para ver tus modificaciones recientes y empieza a depurar desde ahí, no desde el principio del proyecto.

```js
const numeros = [5, 20, 100];
console.log(numeros.includes("20"));
console.log(["1", "2", "3"].map(parseInt));
```
> false
> [1, NaN, NaN]

?? ¿Por qué `map(parseInt)` da eso?
+ `map` le pasa también la posición, y `parseInt` la toma como la base
- Hay un error en `parseInt` | Hace lo que dice su documentación: el segundo parámetro es la base.
- Los textos tienen espacios | No tienen ninguno.
= Cuando algo «no puede ser», lee la documentación de lo que estás usando. Casi siempre está ahí.
