# Tu propio lenguaje
dom | Difícil | Expresiones regulares, árboles y recursión

Vas a crear Chispa, un lenguaje de programación pequeño y en español. Al terminar sabrás qué hace JavaScript con lo que escribes: cortarlo en piezas, armar un árbol y recorrerlo.

El programa que aparece escrito va a funcionar al final de la etapa 5.

```html
<h1>Chispa</h1>
<label for="codigo">Programa</label>
<textarea id="codigo" rows="6" spellcheck="false" autocapitalize="none">
guarda n = 1
repite 5 {
  muestra n * n
  guarda n = n + 1
}</textarea>
<button id="ejecutar">Ejecutar</button>
<p id="error" role="alert"></p>
<ul id="salida"></ul>
<details>
  <summary>Piezas</summary>
  <ol id="piezas"></ol>
</details>
```
```css
textarea{display:block;width:100%;margin:4px 0 10px;font:16px/1.5 ui-monospace,Menlo,Consolas,monospace;padding:10px 12px}
#ejecutar{background:#1b2340;color:#fff;border-color:#1b2340}
#salida{list-style:none;padding:0;margin:12px 0;font:16px/1.5 ui-monospace,Menlo,Consolas,monospace}
#salida li{padding:4px 12px;border-left:3px solid #2f9e63}
#error{min-height:24px;margin:8px 0 0;font-weight:600}
summary{min-height:44px;line-height:44px;cursor:pointer} #piezas{margin:0;padding-left:32px}
```
```js inicio
const codigo = document.querySelector("#codigo");
const salida = document.querySelector("#salida");
const listaPiezas = document.querySelector("#piezas");
const error = document.querySelector("#error");

function agregar(lista, texto) {
  const li = document.createElement("li");
  li.textContent = texto;
  lista.append(li);
}

function cortar(texto) {
  // Devuelve un array de piezas: { tipo, valor, linea }
  return [];
}

document.querySelector("#ejecutar").addEventListener("click", () => {
  salida.replaceChildren();
  listaPiezas.replaceChildren();
  error.textContent = "";
  try {
    const piezas = cortar(codigo.value);
    for (const { tipo, valor } of piezas) {
      agregar(listaPiezas, tipo + " " + valor);
    }
  } catch (e) {
    error.textContent = e.message;
  }
});
```

## Cortar en piezas
Todo lenguaje empieza igual: el texto se corta en piezas, sin entender todavía qué significan. `muestra 2 + 3` son cuatro.

Completa `cortar(texto)`. La parte que muestra las piezas y los errores ya está hecha.

- Cada pieza es `{ tipo, valor, linea }`. La primera línea es la 1.
- `número`: `12` o `3.5`, y su valor es un número de verdad.
- `texto`: lo que va entre comillas dobles, sin las comillas y en una sola línea.
- `nombre`: empieza con una letra y sigue con letras o números. Las tildes y la ñ valen.
- `símbolo`: uno de `+ - * / ( ) = < > { }`.
- Los espacios separan y no son piezas. Con cualquier otra cosa, lanza un error como `Línea 2: no entiendo «@»`.
* Una sola expresión regular con un grupo por tipo, separados por `|`. Con la bandera `g` y `matchAll` recorres todas las piezas en orden.
* Agrega dos grupos al final: `(\n)` para contar las líneas y `(\S)` para atrapar lo que nadie reconoció. Las letras con tilde son `\p{L}`, con la bandera `u`.
* Mira qué grupo tiene algo: `for (const [, numero, cadena, nombre, simbolo, salto, raro] of texto.matchAll(PIEZA))`. Un texto vacío, `""`, es válido: compara con `undefined`.
? Reconoce los cuatro tipos
```js
await type("#codigo", "muestra \"hola\" + 2.5");
await click("Ejecutar");
return texts("#piezas li");
```
> ["nombre muestra", "texto hola", "símbolo +", "número 2.5"]
? Los espacios no hacen falta
```js
await type("#codigo", "(a1<10)");
await click("Ejecutar");
return texts("#piezas li");
```
> ["símbolo (", "nombre a1", "símbolo <", "número 10", "símbolo )"]
? Acepta tildes y ñ
```js
await type("#codigo", "guarda año = 1");
await click("Ejecutar");
return texts("#piezas li");
```
> ["nombre guarda", "nombre año", "símbolo =", "número 1"]
? Lo que va entre comillas es una sola pieza
```js
await type("#codigo", "muestra \"2 + @ b\"");
await click("Ejecutar");
return [texts("#piezas li"), text("#error")];
```
> [["nombre muestra", "texto 2 + @ b"], ""]
? Avisa en qué línea está lo que no entiende
```js
await type("#codigo", "muestra 1\nmuestra @");
await click("Ejecutar");
return text("#error");
```
> "Línea 2: no entiendo «@»"
? Una comilla sin cerrar también es un error
```js
await type("#codigo", "muestra \"hola");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: no entiendo «\"»"
```js solución
const codigo = document.querySelector("#codigo");
const salida = document.querySelector("#salida");
const listaPiezas = document.querySelector("#piezas");
const error = document.querySelector("#error");

function agregar(lista, texto) {
  const li = document.createElement("li");
  li.textContent = texto;
  lista.append(li);
}

const PIEZA = new RegExp([
  /(\d+(?:\.\d+)?)/,   // número
  /"([^"\n]*)"/,       // texto
  /(\p{L}[\p{L}\d]*)/u, // nombre
  /([-+*/()=<>{}])/,   // símbolo
  /(\n)/,
  /(\S)/               // lo que nadie reconoció
].map(parte => parte.source).join("|"), "gu");

function cortar(texto) {
  const piezas = [];
  let linea = 1;
  const poner = (tipo, valor) => piezas.push({ tipo, valor, linea });
  for (const grupos of texto.matchAll(PIEZA)) {
    const [, numero, cadena, nombre, simbolo, salto, raro] = grupos;
    if (numero) poner("número", Number(numero));
    else if (cadena !== undefined) poner("texto", cadena);
    else if (nombre) poner("nombre", nombre);
    else if (simbolo) poner("símbolo", simbolo);
    else if (salto) linea++;
    else if (raro) {
      throw new Error(`Línea ${linea}: no entiendo «${raro}»`);
    }
  }
  return piezas;
}

document.querySelector("#ejecutar").addEventListener("click", () => {
  salida.replaceChildren();
  listaPiezas.replaceChildren();
  error.textContent = "";
  try {
    const piezas = cortar(codigo.value);
    for (const { tipo, valor } of piezas) {
      agregar(listaPiezas, tipo + " " + valor);
    }
  } catch (e) {
    error.textContent = e.message;
  }
});
```
= Este paso se llama análisis léxico. Guardar la línea en cada pieza parece un detalle, pero sin ella ningún error de las etapas que siguen podría decir dónde está.

## La primera instrucción
Las piezas sueltas no significan nada. Ahora las lees en orden y armas un programa: una lista de instrucciones, cada una un objeto. Después, otra función lo recorre y lo ejecuta.

- `muestra` seguida de un número o un texto agrega un `li` con ese valor en `#salida`.
- Un programa puede tener varias instrucciones, en la misma línea o en distintas.
- Otra palabra da el error `Línea 1: no conozco la instrucción «mostrar»`.
- Si después de `muestra` no hay un valor: `Línea 1: falta un valor`. La línea es la de la última pieza leída.
- Si el programa está mal escrito, no se ejecuta nada.
* Haz `leerPrograma(piezas)` con una variable `i`, la posición. Adentro, una función por cada cosa que se puede leer: `instruccion()` y `valor()`. Cada una avanza `i`.
* Una función `fallar(mensaje)` que lance el error con la línea de `piezas[i - 1]`, la última leída.
* `leerPrograma` devuelve algo como `[{ tipo: "muestra", expresion: { tipo: "valor", valor: 2 } }]`. Recién cuando está completo, `ejecutar(programa)` lo recorre.
? Muestra un número y un texto
```js
await type("#codigo", "muestra 7\nmuestra \"hola\"");
await click("Ejecutar");
return texts("#salida li");
```
> ["7", "hola"]
? Varias instrucciones en una línea
```js
await type("#codigo", "muestra 1 muestra 2");
await click("Ejecutar");
return texts("#salida li");
```
> ["1", "2"]
? No conoce otras palabras
```js
await type("#codigo", "muestra 1\nmostrar 2");
await click("Ejecutar");
return [texts("#salida li"), text("#error")];
```
> [[], "Línea 2: no conozco la instrucción «mostrar»"]
? Falta el valor al final
```js
await type("#codigo", "muestra");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: falta un valor"
? Falta el valor en el medio
```js
await type("#codigo", "muestra\nmuestra 2");
await click("Ejecutar");
return [texts("#salida li"), text("#error")];
```
> [[], "Línea 1: falta un valor"]
? Un texto no es una instrucción
```js
await type("#codigo", "\"muestra\" 5");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: no conozco la instrucción «muestra»"
? Cada vez empieza de cero
```js
await type("#codigo", "muestra 1");
await click("Ejecutar");
await click("Ejecutar");
return texts("#salida li");
```
> ["1"]
```js solución
const codigo = document.querySelector("#codigo");
const salida = document.querySelector("#salida");
const listaPiezas = document.querySelector("#piezas");
const error = document.querySelector("#error");

function agregar(lista, texto) {
  const li = document.createElement("li");
  li.textContent = texto;
  lista.append(li);
}

const PIEZA = new RegExp([
  /(\d+(?:\.\d+)?)/,   // número
  /"([^"\n]*)"/,       // texto
  /(\p{L}[\p{L}\d]*)/u, // nombre
  /([-+*/()=<>{}])/,   // símbolo
  /(\n)/,
  /(\S)/               // lo que nadie reconoció
].map(parte => parte.source).join("|"), "gu");

function cortar(texto) {
  const piezas = [];
  let linea = 1;
  const poner = (tipo, valor) => piezas.push({ tipo, valor, linea });
  for (const grupos of texto.matchAll(PIEZA)) {
    const [, numero, cadena, nombre, simbolo, salto, raro] = grupos;
    if (numero) poner("número", Number(numero));
    else if (cadena !== undefined) poner("texto", cadena);
    else if (nombre) poner("nombre", nombre);
    else if (simbolo) poner("símbolo", simbolo);
    else if (salto) linea++;
    else if (raro) {
      throw new Error(`Línea ${linea}: no entiendo «${raro}»`);
    }
  }
  return piezas;
}

function leerPrograma(piezas) {
  let i = 0;

  function fallar(mensaje) {
    const { linea } = piezas[i - 1];
    throw new Error(`Línea ${linea}: ${mensaje}`);
  }
  // ¿La pieza que sigue es esta palabra o este símbolo?
  const es = valor => i < piezas.length
    && piezas[i].tipo !== "texto" && piezas[i].valor === valor;

  function expresion() {
    const pieza = piezas[i];
    if (pieza?.tipo === "número" || pieza?.tipo === "texto") {
      i++;
      return { tipo: "valor", valor: pieza.valor };
    }
    fallar("falta un valor");
  }

  function instruccion() {
    if (es("muestra")) {
      i++;
      return { tipo: "muestra", expresion: expresion() };
    }
    const { valor } = piezas[i++];
    fallar(`no conozco la instrucción «${valor}»`);
  }

  const programa = [];
  while (i < piezas.length) programa.push(instruccion());
  return programa;
}

function calcular(nodo) {
  return nodo.valor;
}

function ejecutar(programa) {
  for (const instruccion of programa) {
    if (instruccion.tipo === "muestra") {
      agregar(salida, calcular(instruccion.expresion));
    }
  }
}

document.querySelector("#ejecutar").addEventListener("click", () => {
  salida.replaceChildren();
  listaPiezas.replaceChildren();
  error.textContent = "";
  try {
    const piezas = cortar(codigo.value);
    for (const { tipo, valor } of piezas) {
      agregar(listaPiezas, tipo + " " + valor);
    }
    ejecutar(leerPrograma(piezas));
  } catch (e) {
    error.textContent = e.message;
  }
});
```
= Leer y ejecutar por separado es lo que permite avisar de un error en la línea 9 antes de que la 1 haga algo. JavaScript hace lo mismo con los errores de sintaxis.

## Cuentas en orden
`2 + 3 * 4` tiene que dar 14. El truco es que cada nivel de prioridad sea una función, y que la de sumar use a la de multiplicar.

El resultado es un árbol: la suma arriba, con el 2 de un lado y la multiplicación del otro.

- Funcionan `+`, `-`, `*` y `/`, con la prioridad de siempre. Con la misma prioridad, de izquierda a derecha: `10 - 3 - 2` es 5.
- Los paréntesis van primero, y un `-` delante cambia el signo.
- `+` con un texto junta. Los otros dan `Línea 1: no se puede usar «-» con un texto`.
- Un paréntesis sin cerrar da `Línea 1: falta «)»`.
* Tres funciones: `factor()` lee un número, un texto, un paréntesis o un menos; `termino()` lee factores unidos por `*` o `/`; `suma()` lee términos unidos por `+` o `-`.
* `termino` y `suma` son iguales: leen una parte y, mientras siga uno de sus símbolos, arman `{ tipo: "operación", operador, linea, izquierda, derecha }`. Lo ya leído pasa a ser la izquierda.
* `calcular` se llama a sí misma con cada lado y después opera. Un paréntesis no necesita un tipo propio: `factor` devuelve lo que lee adentro.
? La multiplicación va primero
```js
await type("#codigo", "muestra 2 + 3 * 4\nmuestra 20 / 4 - 1");
await click("Ejecutar");
return texts("#salida li");
```
> ["14", "4"]
? De izquierda a derecha
```js
await type("#codigo", "muestra 10 - 3 - 2\nmuestra 16 / 4 / 2");
await click("Ejecutar");
return texts("#salida li");
```
> ["5", "2"]
? Paréntesis, uno dentro de otro
```js
await type("#codigo", "muestra (2 + 3) * 4\nmuestra 2 * (3 + (4 - 1))");
await click("Ejecutar");
return texts("#salida li");
```
> ["20", "12"]
? Cambia el signo
```js
await type("#codigo", "muestra -3 + 5\nmuestra 2 * -(1 + 1)");
await click("Ejecutar");
return texts("#salida li");
```
> ["2", "-4"]
? El + junta textos
```js
await type("#codigo", "muestra \"total: \" + 2 * 3");
await click("Ejecutar");
return texts("#salida li");
```
> ["total: 6"]
? Los demás no aceptan textos
```js
await type("#codigo", "muestra 1\nmuestra \"a\" - 1");
await click("Ejecutar");
return [texts("#salida li"), text("#error")];
```
> [["1"], "Línea 2: no se puede usar «-» con un texto"]
? Falta cerrar un paréntesis
```js
await type("#codigo", "muestra (1 + 2");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: falta «)»"
? Falta un lado de la cuenta
```js
await type("#codigo", "muestra 1 +");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: falta un valor"
```js solución
const codigo = document.querySelector("#codigo");
const salida = document.querySelector("#salida");
const listaPiezas = document.querySelector("#piezas");
const error = document.querySelector("#error");

function agregar(lista, texto) {
  const li = document.createElement("li");
  li.textContent = texto;
  lista.append(li);
}

const PIEZA = new RegExp([
  /(\d+(?:\.\d+)?)/,   // número
  /"([^"\n]*)"/,       // texto
  /(\p{L}[\p{L}\d]*)/u, // nombre
  /([-+*/()=<>{}])/,   // símbolo
  /(\n)/,
  /(\S)/               // lo que nadie reconoció
].map(parte => parte.source).join("|"), "gu");

function cortar(texto) {
  const piezas = [];
  let linea = 1;
  const poner = (tipo, valor) => piezas.push({ tipo, valor, linea });
  for (const grupos of texto.matchAll(PIEZA)) {
    const [, numero, cadena, nombre, simbolo, salto, raro] = grupos;
    if (numero) poner("número", Number(numero));
    else if (cadena !== undefined) poner("texto", cadena);
    else if (nombre) poner("nombre", nombre);
    else if (simbolo) poner("símbolo", simbolo);
    else if (salto) linea++;
    else if (raro) {
      throw new Error(`Línea ${linea}: no entiendo «${raro}»`);
    }
  }
  return piezas;
}

function leerPrograma(piezas) {
  let i = 0;

  function fallar(mensaje) {
    const { linea } = piezas[i - 1];
    throw new Error(`Línea ${linea}: ${mensaje}`);
  }
  // ¿La pieza que sigue es esta palabra o este símbolo?
  const es = valor => i < piezas.length
    && piezas[i].tipo !== "texto" && piezas[i].valor === valor;

  function esperar(simbolo) {
    if (!es(simbolo)) fallar(`falta «${simbolo}»`);
    i++;
  }

  function factor() {
    const pieza = piezas[i];
    if (pieza?.tipo === "número" || pieza?.tipo === "texto") {
      i++;
      return { tipo: "valor", valor: pieza.valor };
    }
    if (es("(")) {
      i++;
      const adentro = expresion();
      esperar(")");
      return adentro;
    }
    if (es("-")) {
      const { linea } = piezas[i++];
      const cero = { tipo: "valor", valor: 0 };
      return operacion("-", linea, cero, factor());
    }
    fallar("falta un valor");
  }

  const operacion = (operador, linea, izquierda, derecha) =>
    ({ tipo: "operación", operador, linea, izquierda, derecha });

  // Partes unidas por alguno de esos operadores
  function cadena(parte, operadores) {
    let nodo = parte();
    while (operadores.some(o => es(o))) {
      const { valor, linea } = piezas[i++];
      nodo = operacion(valor, linea, nodo, parte());
    }
    return nodo;
  }
  const termino = () => cadena(factor, ["*", "/"]);
  const suma = () => cadena(termino, ["+", "-"]);
  const expresion = suma;

  function instruccion() {
    if (es("muestra")) {
      i++;
      return { tipo: "muestra", expresion: expresion() };
    }
    const { valor } = piezas[i++];
    fallar(`no conozco la instrucción «${valor}»`);
  }

  const programa = [];
  while (i < piezas.length) programa.push(instruccion());
  return programa;
}

const OPERADORES = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b
};

function calcular(nodo) {
  if (nodo.tipo === "valor") return nodo.valor;
  const { operador, linea } = nodo;
  const a = calcular(nodo.izquierda);
  const b = calcular(nodo.derecha);
  const hayTexto = [a, b].some(x => typeof x === "string");
  if (hayTexto && ["-", "*", "/"].includes(operador)) {
    throw new Error(
      `Línea ${linea}: no se puede usar «${operador}» con un texto`
    );
  }
  return OPERADORES[operador](a, b);
}

function ejecutar(programa) {
  for (const instruccion of programa) {
    if (instruccion.tipo === "muestra") {
      agregar(salida, calcular(instruccion.expresion));
    }
  }
}

document.querySelector("#ejecutar").addEventListener("click", () => {
  salida.replaceChildren();
  listaPiezas.replaceChildren();
  error.textContent = "";
  try {
    const piezas = cortar(codigo.value);
    for (const { tipo, valor } of piezas) {
      agregar(listaPiezas, tipo + " " + valor);
    }
    ejecutar(leerPrograma(piezas));
  } catch (e) {
    error.textContent = e.message;
  }
});
```
= La prioridad no está escrita en ninguna tabla: sale de quién llama a quién. Lo que se lee más adentro queda más abajo en el árbol, y se calcula antes.

## Variables
Un lenguaje sin memoria es una calculadora. `guarda` le pone nombre a un valor.

- `guarda precio = 5` lo guarda. Volver a guardar con el mismo nombre lo reemplaza, y puede usar el valor anterior.
- Un nombre se puede usar en cualquier cuenta.
- Usar uno que no existe da `Línea 2: no existe la variable «precio»`.
- Después de `guarda` tiene que venir un nombre; si no, `Línea 1: falta un nombre`. Las palabras del lenguaje, como `muestra`, no sirven como nombre.
- Cada vez que se toca `Ejecutar`, las variables empiezan vacías.
* Un `Map` llamado `variables`, y `variables.clear()` al empezar a ejecutar.
* En `factor`, un nombre se convierte en `{ tipo: "variable", nombre, linea }`. El valor se busca al calcular, no al leer.
* Pon las palabras del lenguaje en un `Set`. Si `factor` encuentra una de ellas, no es una variable: sigue y falla con «falta un valor».
? Guarda y usa un valor
```js
await type("#codigo", "guarda precio = 5\nmuestra precio * 3");
await click("Ejecutar");
return texts("#salida li");
```
> ["15"]
? Se puede reemplazar usando el anterior
```js
await type("#codigo", "guarda n = 1\nguarda n = n + 1\nguarda n = n * 10\nmuestra n");
await click("Ejecutar");
return texts("#salida li");
```
> ["20"]
? Guarda textos, y acepta tildes
```js
await type("#codigo", "guarda año = \"2027\"\nmuestra \"Año \" + año");
await click("Ejecutar");
return texts("#salida li");
```
> ["Año 2027"]
? Avisa si no existe
```js
await type("#codigo", "muestra 1\nmuestra x");
await click("Ejecutar");
return [texts("#salida li"), text("#error")];
```
> [["1"], "Línea 2: no existe la variable «x»"]
? constructor tampoco existe
```js
await type("#codigo", "muestra constructor");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: no existe la variable «constructor»"
? Falta el nombre
```js
await type("#codigo", "guarda 5 = 1");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: falta un nombre"
? Una palabra del lenguaje no es un nombre
```js
await type("#codigo", "guarda muestra = 1");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: falta un nombre"
? Falta el igual
```js
await type("#codigo", "guarda x 5");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: falta «=»"
? Una instrucción no es un valor
```js
await type("#codigo", "muestra\nguarda x = 1");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: falta un valor"
? Las variables no pasan a la siguiente ejecución
```js
await type("#codigo", "guarda x = 1 muestra x");
await click("Ejecutar");
await type("#codigo", "muestra x");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: no existe la variable «x»"
```js solución
const codigo = document.querySelector("#codigo");
const salida = document.querySelector("#salida");
const listaPiezas = document.querySelector("#piezas");
const error = document.querySelector("#error");

function agregar(lista, texto) {
  const li = document.createElement("li");
  li.textContent = texto;
  lista.append(li);
}

const PIEZA = new RegExp([
  /(\d+(?:\.\d+)?)/,   // número
  /"([^"\n]*)"/,       // texto
  /(\p{L}[\p{L}\d]*)/u, // nombre
  /([-+*/()=<>{}])/,   // símbolo
  /(\n)/,
  /(\S)/               // lo que nadie reconoció
].map(parte => parte.source).join("|"), "gu");

function cortar(texto) {
  const piezas = [];
  let linea = 1;
  const poner = (tipo, valor) => piezas.push({ tipo, valor, linea });
  for (const grupos of texto.matchAll(PIEZA)) {
    const [, numero, cadena, nombre, simbolo, salto, raro] = grupos;
    if (numero) poner("número", Number(numero));
    else if (cadena !== undefined) poner("texto", cadena);
    else if (nombre) poner("nombre", nombre);
    else if (simbolo) poner("símbolo", simbolo);
    else if (salto) linea++;
    else if (raro) {
      throw new Error(`Línea ${linea}: no entiendo «${raro}»`);
    }
  }
  return piezas;
}

const PALABRAS = new Set(["muestra", "guarda"]);

function leerPrograma(piezas) {
  let i = 0;

  function fallar(mensaje) {
    const { linea } = piezas[i - 1];
    throw new Error(`Línea ${linea}: ${mensaje}`);
  }
  // ¿La pieza que sigue es esta palabra o este símbolo?
  const es = valor => i < piezas.length
    && piezas[i].tipo !== "texto" && piezas[i].valor === valor;

  const esNombre = () => piezas[i]?.tipo === "nombre"
    && !PALABRAS.has(piezas[i].valor);

  function esperar(simbolo) {
    if (!es(simbolo)) fallar(`falta «${simbolo}»`);
    i++;
  }

  function factor() {
    const pieza = piezas[i];
    if (pieza?.tipo === "número" || pieza?.tipo === "texto") {
      i++;
      return { tipo: "valor", valor: pieza.valor };
    }
    if (esNombre()) {
      i++;
      const { valor: nombre, linea } = pieza;
      return { tipo: "variable", nombre, linea };
    }
    if (es("(")) {
      i++;
      const adentro = expresion();
      esperar(")");
      return adentro;
    }
    if (es("-")) {
      const { linea } = piezas[i++];
      const cero = { tipo: "valor", valor: 0 };
      return operacion("-", linea, cero, factor());
    }
    fallar("falta un valor");
  }

  const operacion = (operador, linea, izquierda, derecha) =>
    ({ tipo: "operación", operador, linea, izquierda, derecha });

  // Partes unidas por alguno de esos operadores
  function cadena(parte, operadores) {
    let nodo = parte();
    while (operadores.some(o => es(o))) {
      const { valor, linea } = piezas[i++];
      nodo = operacion(valor, linea, nodo, parte());
    }
    return nodo;
  }
  const termino = () => cadena(factor, ["*", "/"]);
  const suma = () => cadena(termino, ["+", "-"]);
  const expresion = suma;

  function instruccion() {
    if (es("muestra")) {
      i++;
      return { tipo: "muestra", expresion: expresion() };
    }
    if (es("guarda")) {
      i++;
      if (!esNombre()) fallar("falta un nombre");
      const nombre = piezas[i++].valor;
      esperar("=");
      return { tipo: "guarda", nombre, expresion: expresion() };
    }
    const { valor } = piezas[i++];
    fallar(`no conozco la instrucción «${valor}»`);
  }

  const programa = [];
  while (i < piezas.length) programa.push(instruccion());
  return programa;
}

const OPERADORES = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b
};

const variables = new Map();

function calcular(nodo) {
  if (nodo.tipo === "valor") return nodo.valor;
  const { operador, linea, nombre } = nodo;
  if (nodo.tipo === "variable") {
    if (!variables.has(nombre)) {
      throw new Error(
        `Línea ${linea}: no existe la variable «${nombre}»`
      );
    }
    return variables.get(nombre);
  }
  const a = calcular(nodo.izquierda);
  const b = calcular(nodo.derecha);
  const hayTexto = [a, b].some(x => typeof x === "string");
  if (hayTexto && ["-", "*", "/"].includes(operador)) {
    throw new Error(
      `Línea ${linea}: no se puede usar «${operador}» con un texto`
    );
  }
  return OPERADORES[operador](a, b);
}

function ejecutar(programa) {
  for (const { tipo, nombre, expresion } of programa) {
    const valor = calcular(expresion);
    if (tipo === "muestra") agregar(salida, valor);
    if (tipo === "guarda") variables.set(nombre, valor);
  }
}

document.querySelector("#ejecutar").addEventListener("click", () => {
  salida.replaceChildren();
  listaPiezas.replaceChildren();
  error.textContent = "";
  try {
    const piezas = cortar(codigo.value);
    for (const { tipo, valor } of piezas) {
      agregar(listaPiezas, tipo + " " + valor);
    }
    const programa = leerPrograma(piezas);
    variables.clear();
    ejecutar(programa);
  } catch (e) {
    error.textContent = e.message;
  }
});
```
= Un `Map` y no un objeto: con un objeto, `muestra constructor` mostraría algo que nadie guardó. Es la trampa del tema «Prototipos», en un caso real.

## Decidir y repetir
Con bloques, el árbol crece: una instrucción puede tener otras adentro. Al terminar esta etapa funciona el programa del principio.

- `<`, `>` e `=` comparan, después de hacer las cuentas. Al mostrarlos dicen `verdadero` o `falso`.
- `si n > 3 { ... }` ejecuta el bloque si se cumple. Puede seguir `sino { ... }`.
- `repite 3 { ... }` ejecuta el bloque esa cantidad de veces. Vale cualquier cuenta.
- Los bloques pueden ir unos dentro de otros, y usan las mismas variables.
- Si falta una llave: `Línea 1: falta «{»` o `Línea 3: falta «}»`.
* Comparar es un nivel más, por encima de la suma: `cadena(suma, ["<", ">", "="])`. Agrega los tres a `OPERADORES`.
* `bloque()` espera `{`, lee instrucciones hasta encontrar `}` y devuelve la lista. Si las piezas se acaban antes, falla.
* `ejecutar` ya recibe una lista de instrucciones, así que sirve para un bloque: se llama a sí misma con `bloque` o con `sino`.
? El programa del principio
```js
await type("#codigo", "guarda n = 1\nrepite 5 {\n  muestra n * n\n  guarda n = n + 1\n}");
await click("Ejecutar");
return texts("#salida li");
```
> ["1", "4", "9", "16", "25"]
? Compara después de hacer las cuentas
```js
await type("#codigo", "muestra 2 + 2 = 4\nmuestra 3 * 2 < 5\nmuestra 5 > 4");
await click("Ejecutar");
return texts("#salida li");
```
> ["verdadero", "falso", "verdadero"]
? Si se cumple, y si no
```js
await type("#codigo", "guarda n = 5\nsi n > 3 { muestra \"grande\" } sino { muestra \"chico\" }\nsi n = 1 { muestra \"uno\" } sino { muestra \"otro\" }\nsi n < 0 { muestra \"negativo\" }");
await click("Ejecutar");
return texts("#salida li");
```
> ["grande", "otro"]
? Bloques dentro de bloques
```js
await type("#codigo", "guarda n = 0\nrepite 2 {\n  repite 2 {\n    guarda n = n + 1\n    si n = 3 { muestra \"tres\" }\n  }\n}\nmuestra n");
await click("Ejecutar");
return texts("#salida li");
```
> ["tres", "4"]
? Repite según una cuenta, también cero
```js
await type("#codigo", "guarda n = 2\nrepite n + 1 { muestra \"a\" }\nrepite 0 { muestra \"b\" }");
await click("Ejecutar");
return texts("#salida li");
```
> ["a", "a", "a"]
? Falta abrir la llave
```js
await type("#codigo", "repite 2 muestra 1");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: falta «{»"
? Falta cerrar la llave
```js
await type("#codigo", "repite 2 {\n  muestra 1\n  muestra 2");
await click("Ejecutar");
return [texts("#salida li"), text("#error")];
```
> [[], "Línea 3: falta «}»"]
? Las palabras nuevas no son nombres
```js
await type("#codigo", "guarda si = 1");
await click("Ejecutar");
return text("#error");
```
> "Línea 1: falta un nombre"
```js solución
const codigo = document.querySelector("#codigo");
const salida = document.querySelector("#salida");
const listaPiezas = document.querySelector("#piezas");
const error = document.querySelector("#error");

function agregar(lista, texto) {
  const li = document.createElement("li");
  li.textContent = texto;
  lista.append(li);
}

const PIEZA = new RegExp([
  /(\d+(?:\.\d+)?)/,   // número
  /"([^"\n]*)"/,       // texto
  /(\p{L}[\p{L}\d]*)/u, // nombre
  /([-+*/()=<>{}])/,   // símbolo
  /(\n)/,
  /(\S)/               // lo que nadie reconoció
].map(parte => parte.source).join("|"), "gu");

function cortar(texto) {
  const piezas = [];
  let linea = 1;
  const poner = (tipo, valor) => piezas.push({ tipo, valor, linea });
  for (const grupos of texto.matchAll(PIEZA)) {
    const [, numero, cadena, nombre, simbolo, salto, raro] = grupos;
    if (numero) poner("número", Number(numero));
    else if (cadena !== undefined) poner("texto", cadena);
    else if (nombre) poner("nombre", nombre);
    else if (simbolo) poner("símbolo", simbolo);
    else if (salto) linea++;
    else if (raro) {
      throw new Error(`Línea ${linea}: no entiendo «${raro}»`);
    }
  }
  return piezas;
}

const PALABRAS = new Set(
  ["muestra", "guarda", "si", "sino", "repite"]
);

function leerPrograma(piezas) {
  let i = 0;

  function fallar(mensaje) {
    const { linea } = piezas[i - 1];
    throw new Error(`Línea ${linea}: ${mensaje}`);
  }
  // ¿La pieza que sigue es esta palabra o este símbolo?
  const es = valor => i < piezas.length
    && piezas[i].tipo !== "texto" && piezas[i].valor === valor;

  const esNombre = () => piezas[i]?.tipo === "nombre"
    && !PALABRAS.has(piezas[i].valor);

  function esperar(simbolo) {
    if (!es(simbolo)) fallar(`falta «${simbolo}»`);
    i++;
  }

  function factor() {
    const pieza = piezas[i];
    if (pieza?.tipo === "número" || pieza?.tipo === "texto") {
      i++;
      return { tipo: "valor", valor: pieza.valor };
    }
    if (esNombre()) {
      i++;
      const { valor: nombre, linea } = pieza;
      return { tipo: "variable", nombre, linea };
    }
    if (es("(")) {
      i++;
      const adentro = expresion();
      esperar(")");
      return adentro;
    }
    if (es("-")) {
      const { linea } = piezas[i++];
      const cero = { tipo: "valor", valor: 0 };
      return operacion("-", linea, cero, factor());
    }
    fallar("falta un valor");
  }

  const operacion = (operador, linea, izquierda, derecha) =>
    ({ tipo: "operación", operador, linea, izquierda, derecha });

  // Partes unidas por alguno de esos operadores
  function cadena(parte, operadores) {
    let nodo = parte();
    while (operadores.some(o => es(o))) {
      const { valor, linea } = piezas[i++];
      nodo = operacion(valor, linea, nodo, parte());
    }
    return nodo;
  }
  const termino = () => cadena(factor, ["*", "/"]);
  const suma = () => cadena(termino, ["+", "-"]);
  const expresion = () => cadena(suma, ["<", ">", "="]);

  function bloque() {
    esperar("{");
    const instrucciones = [];
    while (!es("}")) {
      if (i >= piezas.length) fallar("falta «}»");
      instrucciones.push(instruccion());
    }
    i++;
    return instrucciones;
  }

  function instruccion() {
    if (es("muestra")) {
      i++;
      return { tipo: "muestra", expresion: expresion() };
    }
    if (es("guarda")) {
      i++;
      if (!esNombre()) fallar("falta un nombre");
      const nombre = piezas[i++].valor;
      esperar("=");
      return { tipo: "guarda", nombre, expresion: expresion() };
    }
    if (es("si")) {
      i++;
      const nodo = { tipo: "si", expresion: expresion() };
      nodo.bloque = bloque();
      if (es("sino")) {
        i++;
        nodo.sino = bloque();
      }
      return nodo;
    }
    if (es("repite")) {
      i++;
      const veces = expresion();
      return { tipo: "repite", expresion: veces, bloque: bloque() };
    }
    const { valor } = piezas[i++];
    fallar(`no conozco la instrucción «${valor}»`);
  }

  const programa = [];
  while (i < piezas.length) programa.push(instruccion());
  return programa;
}

const OPERADORES = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b,
  "<": (a, b) => a < b,
  ">": (a, b) => a > b,
  "=": (a, b) => a === b
};

const variables = new Map();

function calcular(nodo) {
  if (nodo.tipo === "valor") return nodo.valor;
  const { operador, linea, nombre } = nodo;
  if (nodo.tipo === "variable") {
    if (!variables.has(nombre)) {
      throw new Error(
        `Línea ${linea}: no existe la variable «${nombre}»`
      );
    }
    return variables.get(nombre);
  }
  const a = calcular(nodo.izquierda);
  const b = calcular(nodo.derecha);
  const hayTexto = [a, b].some(x => typeof x === "string");
  if (hayTexto && ["-", "*", "/"].includes(operador)) {
    throw new Error(
      `Línea ${linea}: no se puede usar «${operador}» con un texto`
    );
  }
  return OPERADORES[operador](a, b);
}

function comoTexto(valor) {
  if (valor === true) return "verdadero";
  if (valor === false) return "falso";
  return valor;
}

function ejecutar(programa) {
  for (const instruccion of programa) {
    const { tipo, nombre, expresion, bloque, sino } = instruccion;
    const valor = calcular(expresion);
    if (tipo === "muestra") agregar(salida, comoTexto(valor));
    if (tipo === "guarda") variables.set(nombre, valor);
    if (tipo === "si") ejecutar(valor ? bloque : sino ?? []);
    if (tipo === "repite") {
      for (let n = 0; n < valor; n++) ejecutar(bloque);
    }
  }
}

document.querySelector("#ejecutar").addEventListener("click", () => {
  salida.replaceChildren();
  listaPiezas.replaceChildren();
  error.textContent = "";
  try {
    const piezas = cortar(codigo.value);
    for (const { tipo, valor } of piezas) {
      agregar(listaPiezas, tipo + " " + valor);
    }
    const programa = leerPrograma(piezas);
    variables.clear();
    ejecutar(programa);
  } catch (e) {
    error.textContent = e.message;
  }
});
```
= `leerPrograma` y `ejecutar` son recursivas por la misma razón: el programa lo es. La forma del código sigue la forma de los datos.

## Mientras, con un freno
La última pieza es `mientras`. Con ella, Chispa puede calcular cualquier cosa que calcule JavaScript. También puede colgarse, y un buen lenguaje te cuida de eso.

- `mientras n > 0 { ... }` repite el bloque mientras se cumpla. La condición se vuelve a calcular antes de cada vuelta.
- Cada vuelta de `mientras` o de `repite` cuenta. Al pasar de 10000 en total, el programa se detiene con `Línea 2: demasiadas vueltas`, con la línea del bucle.
- Lo que ya se había mostrado sigue a la vista.
- El contador empieza de cero en cada ejecución.
* Con `mientras` no sirve el `valor` que calculaste al principio: dentro del bucle hay que llamar a `calcular(expresion)` otra vez.
* Una función `vuelta(linea)` que sume uno a un contador y lance el error si pasó de 10000. La llaman los dos bucles.
* La instrucción tiene que recordar su línea: guárdala al leer `repite` y `mientras`, con `const { linea } = piezas[i++]`.
? Repite mientras se cumpla
```js
await type("#codigo", "guarda n = 3\nmientras n > 0 {\n  muestra n\n  guarda n = n - 1\n}\nmuestra \"ya\"");
await click("Ejecutar");
return texts("#salida li");
```
> ["3", "2", "1", "ya"]
? Si no se cumple, no entra
```js
await type("#codigo", "mientras 1 > 2 { muestra \"no\" }\nmuestra \"sí\"");
await click("Ejecutar");
return texts("#salida li");
```
> ["sí"]
? El factorial de 6
```js
await type("#codigo", "guarda n = 6\nguarda f = 1\nmientras n > 1 {\n  guarda f = f * n\n  guarda n = n - 1\n}\nmuestra f");
await click("Ejecutar");
return texts("#salida li");
```
> ["720"]
? Detiene un bucle infinito
```js
await type("#codigo", "muestra \"empieza\"\nmientras 1 = 1 {\n  guarda x = 1\n}\nmuestra \"nunca\"");
await click("Ejecutar");
return [texts("#salida li"), text("#error")];
```
> [["empieza"], "Línea 2: demasiadas vueltas"]
? También un repite enorme
```js
await type("#codigo", "repite 200 {\n  repite 200 {\n    guarda x = 1\n  }\n}");
await click("Ejecutar");
return text("#error");
```
> "Línea 2: demasiadas vueltas"
? 10000 vueltas justas están bien
```js
await type("#codigo", "guarda n = 0\nrepite 10000 { guarda n = n + 1 }\nmuestra n");
await click("Ejecutar");
return [texts("#salida li"), text("#error")];
```
> [["10000"], ""]
? El contador empieza de cero cada vez
```js
await type("#codigo", "repite 6000 { guarda x = 1 } muestra x");
await click("Ejecutar");
await click("Ejecutar");
return [texts("#salida li"), text("#error")];
```
> [["1"], ""]
```js solución
const codigo = document.querySelector("#codigo");
const salida = document.querySelector("#salida");
const listaPiezas = document.querySelector("#piezas");
const error = document.querySelector("#error");

function agregar(lista, texto) {
  const li = document.createElement("li");
  li.textContent = texto;
  lista.append(li);
}

const PIEZA = new RegExp([
  /(\d+(?:\.\d+)?)/,   // número
  /"([^"\n]*)"/,       // texto
  /(\p{L}[\p{L}\d]*)/u, // nombre
  /([-+*/()=<>{}])/,   // símbolo
  /(\n)/,
  /(\S)/               // lo que nadie reconoció
].map(parte => parte.source).join("|"), "gu");

function cortar(texto) {
  const piezas = [];
  let linea = 1;
  const poner = (tipo, valor) => piezas.push({ tipo, valor, linea });
  for (const grupos of texto.matchAll(PIEZA)) {
    const [, numero, cadena, nombre, simbolo, salto, raro] = grupos;
    if (numero) poner("número", Number(numero));
    else if (cadena !== undefined) poner("texto", cadena);
    else if (nombre) poner("nombre", nombre);
    else if (simbolo) poner("símbolo", simbolo);
    else if (salto) linea++;
    else if (raro) {
      throw new Error(`Línea ${linea}: no entiendo «${raro}»`);
    }
  }
  return piezas;
}

const PALABRAS = new Set(
  ["muestra", "guarda", "si", "sino", "repite", "mientras"]
);

function leerPrograma(piezas) {
  let i = 0;

  function fallar(mensaje) {
    const { linea } = piezas[i - 1];
    throw new Error(`Línea ${linea}: ${mensaje}`);
  }
  // ¿La pieza que sigue es esta palabra o este símbolo?
  const es = valor => i < piezas.length
    && piezas[i].tipo !== "texto" && piezas[i].valor === valor;

  const esNombre = () => piezas[i]?.tipo === "nombre"
    && !PALABRAS.has(piezas[i].valor);

  function esperar(simbolo) {
    if (!es(simbolo)) fallar(`falta «${simbolo}»`);
    i++;
  }

  function factor() {
    const pieza = piezas[i];
    if (pieza?.tipo === "número" || pieza?.tipo === "texto") {
      i++;
      return { tipo: "valor", valor: pieza.valor };
    }
    if (esNombre()) {
      i++;
      const { valor: nombre, linea } = pieza;
      return { tipo: "variable", nombre, linea };
    }
    if (es("(")) {
      i++;
      const adentro = expresion();
      esperar(")");
      return adentro;
    }
    if (es("-")) {
      const { linea } = piezas[i++];
      const cero = { tipo: "valor", valor: 0 };
      return operacion("-", linea, cero, factor());
    }
    fallar("falta un valor");
  }

  const operacion = (operador, linea, izquierda, derecha) =>
    ({ tipo: "operación", operador, linea, izquierda, derecha });

  // Partes unidas por alguno de esos operadores
  function cadena(parte, operadores) {
    let nodo = parte();
    while (operadores.some(o => es(o))) {
      const { valor, linea } = piezas[i++];
      nodo = operacion(valor, linea, nodo, parte());
    }
    return nodo;
  }
  const termino = () => cadena(factor, ["*", "/"]);
  const suma = () => cadena(termino, ["+", "-"]);
  const expresion = () => cadena(suma, ["<", ">", "="]);

  function bloque() {
    esperar("{");
    const instrucciones = [];
    while (!es("}")) {
      if (i >= piezas.length) fallar("falta «}»");
      instrucciones.push(instruccion());
    }
    i++;
    return instrucciones;
  }

  function instruccion() {
    if (es("muestra")) {
      i++;
      return { tipo: "muestra", expresion: expresion() };
    }
    if (es("guarda")) {
      i++;
      if (!esNombre()) fallar("falta un nombre");
      const nombre = piezas[i++].valor;
      esperar("=");
      return { tipo: "guarda", nombre, expresion: expresion() };
    }
    if (es("si")) {
      i++;
      const nodo = { tipo: "si", expresion: expresion() };
      nodo.bloque = bloque();
      if (es("sino")) {
        i++;
        nodo.sino = bloque();
      }
      return nodo;
    }
    if (es("repite") || es("mientras")) {
      const { valor: tipo, linea } = piezas[i++];
      const nodo = { tipo, linea, expresion: expresion() };
      nodo.bloque = bloque();
      return nodo;
    }
    const { valor } = piezas[i++];
    fallar(`no conozco la instrucción «${valor}»`);
  }

  const programa = [];
  while (i < piezas.length) programa.push(instruccion());
  return programa;
}

const OPERADORES = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b,
  "<": (a, b) => a < b,
  ">": (a, b) => a > b,
  "=": (a, b) => a === b
};

const variables = new Map();

function calcular(nodo) {
  if (nodo.tipo === "valor") return nodo.valor;
  const { operador, linea, nombre } = nodo;
  if (nodo.tipo === "variable") {
    if (!variables.has(nombre)) {
      throw new Error(
        `Línea ${linea}: no existe la variable «${nombre}»`
      );
    }
    return variables.get(nombre);
  }
  const a = calcular(nodo.izquierda);
  const b = calcular(nodo.derecha);
  const hayTexto = [a, b].some(x => typeof x === "string");
  if (hayTexto && ["-", "*", "/"].includes(operador)) {
    throw new Error(
      `Línea ${linea}: no se puede usar «${operador}» con un texto`
    );
  }
  return OPERADORES[operador](a, b);
}

function comoTexto(valor) {
  if (valor === true) return "verdadero";
  if (valor === false) return "falso";
  return valor;
}

const MAXIMO = 10000;
let vueltas = 0;
function vuelta(linea) {
  vueltas++;
  if (vueltas > MAXIMO) {
    throw new Error(`Línea ${linea}: demasiadas vueltas`);
  }
}

function ejecutar(programa) {
  for (const instruccion of programa) {
    const { tipo, linea, nombre, expresion } = instruccion;
    const { bloque, sino } = instruccion;
    const valor = calcular(expresion);
    if (tipo === "muestra") agregar(salida, comoTexto(valor));
    if (tipo === "guarda") variables.set(nombre, valor);
    if (tipo === "si") ejecutar(valor ? bloque : sino ?? []);
    if (tipo === "repite") {
      for (let n = 0; n < valor; n++) {
        vuelta(linea);
        ejecutar(bloque);
      }
    }
    if (tipo === "mientras") {
      while (calcular(expresion)) {
        vuelta(linea);
        ejecutar(bloque);
      }
    }
  }
}

document.querySelector("#ejecutar").addEventListener("click", () => {
  salida.replaceChildren();
  listaPiezas.replaceChildren();
  error.textContent = "";
  try {
    const piezas = cortar(codigo.value);
    for (const { tipo, valor } of piezas) {
      agregar(listaPiezas, tipo + " " + valor);
    }
    const programa = leerPrograma(piezas);
    variables.clear();
    vueltas = 0;
    ejecutar(programa);
  } catch (e) {
    error.textContent = e.message;
  }
});
```
= Hiciste un lenguaje completo. Para seguir por tu cuenta: comentarios con `#`, una instrucción `pregunta` que pida un dato, o funciones con sus propias variables.
