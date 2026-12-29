"use strict";
/* Qué hace cada cosa que ofrece el editor, en una línea. El orden importa: después de
   un punto, lo más usado aparece primero. Formato: nombre|explicación; las que son de
   un tipo llevan el tipo delante. */

const REFERENCE = new Map(`
Array.map|Crea otro array con el resultado de tu función para cada elemento.
Array.filter|Crea otro array solo con los elementos que cumplen la condición.
Array.reduce|Recorre el array acumulando un único resultado.
Array.forEach|Ejecuta tu función una vez por elemento. No devuelve nada.
Array.find|Devuelve el primer elemento que cumple la condición, o undefined.
Array.includes|Dice si el valor está en el array.
Array.push|Agrega elementos al final. Cambia el array.
Array.length|Cuántos elementos tiene.
Array.join|Une los elementos en un texto, con el separador que elijas.
Array.slice|Copia una parte, sin cambiar el original.
Array.some|Dice si al menos un elemento cumple la condición.
Array.every|Dice si todos los elementos cumplen la condición.
Array.sort|Ordena el array y lo cambia. Con números usa (a, b) => a - b.
Array.findIndex|Posición del primer elemento que cumple la condición, o -1.
Array.indexOf|Posición del valor, o -1 si no está.
Array.concat|Une arrays en uno nuevo.
Array.flat|Saca los elementos de los arrays que están dentro.
Array.flatMap|Como map, y después saca un nivel de arrays.
Array.reverse|Invierte el orden. Cambia el array.
Array.pop|Quita y devuelve el último elemento.
Array.shift|Quita y devuelve el primer elemento.
Array.unshift|Agrega elementos al principio.
Array.splice|Quita, reemplaza o agrega elementos en una posición. Cambia el array.
Array.at|Elemento en esa posición; con negativos cuenta desde el final.
Array.fill|Llena el array con un mismo valor.
Array.entries|Pares de posición y valor, para recorrer con for...of.
Array.keys|Las posiciones, para recorrer con for...of.
Array.values|Los valores, para recorrer con for...of.
Array.from|Crea un array desde un texto, un Set, un Map u otra lista.
Array.isArray|Dice si el valor es un array.
Array.of|Crea un array con esos elementos.
String.length|Cuántos caracteres tiene.
String.split|Parte el texto y devuelve un array.
String.toLowerCase|El texto en minúsculas.
String.toUpperCase|El texto en mayúsculas.
String.trim|Quita los espacios del principio y del final.
String.includes|Dice si contiene ese texto.
String.replace|Reemplaza la primera coincidencia.
String.replaceAll|Reemplaza todas las coincidencias.
String.slice|Una parte del texto; con negativos cuenta desde el final.
String.startsWith|Dice si empieza con ese texto.
String.endsWith|Dice si termina con ese texto.
String.indexOf|Posición donde aparece, o -1.
String.charAt|El carácter en esa posición.
String.at|El carácter en esa posición; con negativos cuenta desde el final.
String.charCodeAt|El código numérico del carácter.
String.padStart|Completa por el principio hasta llegar al largo pedido.
String.padEnd|Completa por el final hasta llegar al largo pedido.
String.repeat|Repite el texto varias veces.
String.substring|Una parte del texto entre dos posiciones.
String.match|Busca con una expresión regular.
String.matchAll|Todas las coincidencias de una expresión regular.
String.localeCompare|Compara dos textos para ordenarlos bien, con acentos.
String.normalize|Unifica la forma de los acentos.
Number.toFixed|El número como texto, con esa cantidad de decimales.
Number.toString|El número como texto.
Number.toLocaleString|El número con formato: miles, moneda o porcentaje.
Number.isInteger|Dice si es un entero.
Number.isNaN|Dice si es NaN.
Number.parseFloat|Convierte un texto en número, con decimales.
Number.parseInt|Convierte un texto en entero.
Object.keys|Los nombres de las propiedades, en un array.
Object.values|Los valores, en un array.
Object.entries|Pares [nombre, valor], en un array.
Object.fromEntries|Arma un objeto desde pares [nombre, valor].
Object.assign|Copia propiedades de un objeto a otro.
Object.hasOwn|Dice si el objeto tiene esa propiedad.
Object.freeze|Impide que el objeto cambie.
Object.groupBy|Agrupa los elementos según tu función.
Object.create|Crea un objeto que usa a otro como prototipo.
Object.getPrototypeOf|El prototipo de un objeto, o null.
Math.max|El mayor de los números.
Math.min|El menor de los números.
Math.round|Redondea al entero más cercano.
Math.floor|Redondea hacia abajo.
Math.ceil|Redondea hacia arriba.
Math.random|Un número al azar entre 0 y 1, sin llegar a 1.
Math.abs|El valor sin signo.
Math.sqrt|La raíz cuadrada.
Math.pow|Una potencia. También puedes usar **.
Math.trunc|Quita los decimales.
Math.PI|El número pi.
Console.log|Muestra valores en la consola.
Console.error|Muestra un error en la consola.
Console.warn|Muestra un aviso en la consola.
JSON.stringify|Convierte un valor en texto JSON.
JSON.parse|Convierte un texto JSON en un valor.
Map.get|El valor guardado con esa clave.
Map.set|Guarda un valor con una clave.
Map.has|Dice si existe la clave.
Map.delete|Borra la clave.
Map.size|Cuántas claves tiene.
Set.add|Agrega un valor, si no estaba.
Set.has|Dice si está el valor.
Set.delete|Quita el valor.
Set.size|Cuántos valores tiene.
Promise.then|Qué hacer cuando la promesa se cumple.
Promise.catch|Qué hacer si la promesa falla.
Promise.finally|Qué hacer al terminar, bien o mal.
Promise.all|Espera a todas; si una falla, falla.
Promise.allSettled|Espera a todas, aunque alguna falle.
Promise.race|Se queda con la primera que termine.
Promise.any|Se queda con la primera que se cumpla.
Promise.resolve|Una promesa ya cumplida con ese valor.
Promise.reject|Una promesa ya rechazada.
Date.now|Los milisegundos desde 1970, ahora mismo.
Date.UTC|Los milisegundos de una fecha en UTC. Los meses empiezan en 0.
Date.getFullYear|El año.
Date.getMonth|El mes, de 0 (enero) a 11 (diciembre).
Date.getDate|El día del mes, de 1 a 31.
Date.getDay|El día de la semana, de 0 (domingo) a 6 (sábado).
Date.setDate|Cambia el día. Si te pasas, avanza al mes siguiente.
Date.getUTCDate|El día del mes en UTC.
Date.setUTCDate|Cambia el día en UTC. Si te pasas, avanza al mes siguiente.
Date.getTime|Los milisegundos desde 1970.
Date.toISOString|La fecha como texto en UTC: "2027-05-09T00:00:00.000Z".
Date.toLocaleDateString|La fecha escrita en el idioma que elijas.
Function.call|Llama a la función con el this y los argumentos que le des.
Function.apply|Como call, pero con los argumentos en un array.
Function.bind|Crea una copia de la función con this fijo.
readFile|Lee un archivo. Con "utf8" da un texto; sin eso, bytes.
writeFile|Escribe un archivo. Si existe, reemplaza todo su contenido.
appendFile|Agrega al final del archivo, y lo crea si no existe.
readdir|Los nombres de lo que hay en una carpeta.
mkdir|Crea una carpeta. Con recursive, también las que falten.
rename|Cambia el nombre de un archivo, o lo mueve.
copyFile|Copia un archivo.
unlink|Borra un archivo.
stat|Los datos de una ruta: su tamaño y si es archivo o carpeta.
join|Une partes de una ruta con las barras justas.
resolve|La ruta completa, desde la raíz.
basename|El nombre del archivo, sin la carpeta.
dirname|La carpeta de una ruta.
extname|La extensión, con su punto.
createServer|Crea un servidor. Tu función se ejecuta con cada pedido.
process|El programa en marcha: argumentos, entorno y salida.
nodo|Ayuda de esta práctica: prepara archivos y hace pedidos.
Process.argv|Lo que se escribió al ejecutar. Lo tuyo empieza en el 2.
Process.env|Las variables de entorno, siempre textos.
Process.exitCode|Con qué número termina: 0 si salió bien.
Process.cwd|La carpeta desde la que se ejecutó.
Dirent.name|El nombre, sin la carpeta.
Dirent.isFile|Dice si es un archivo.
Dirent.isDirectory|Dice si es una carpeta.
Stats.size|El tamaño en bytes.
IncomingMessage.url|Lo que piden, después del dominio, con sus parámetros.
IncomingMessage.method|La acción: GET, POST, DELETE...
IncomingMessage.headers|Las cabeceras del pedido, en minúsculas.
ServerResponse.statusCode|El código de la respuesta. Si no lo cambias, 200.
ServerResponse.setHeader|Agrega una cabecera, antes de responder.
ServerResponse.writeHead|Pone el código y las cabeceras de una vez.
ServerResponse.write|Envía una parte de la respuesta.
ServerResponse.end|Envía la respuesta y la termina.
Server.listen|Empieza a atender en ese puerto.
Server.close|Deja de atender.
NodoArchivos.archivos|Prepara los archivos: { "a.txt": "contenido" }.
NodoArchivos.leer|El contenido de un archivo, o null.
NodoArchivos.lista|Las rutas de todos los archivos.
NodoArchivos.pedir|Le hace un pedido a tu servidor y da { estado, tipo, cuerpo }.
RegExp.test|Dice si el texto cumple el patrón.
RegExp.exec|Busca la siguiente coincidencia.
ParentNode.querySelector|El primer elemento que cumple el selector de CSS.
ParentNode.querySelectorAll|Todos los elementos que cumplen el selector.
ParentNode.append|Agrega elementos o texto al final.
ParentNode.prepend|Agrega elementos o texto al principio.
ParentNode.replaceChildren|Cambia todo el contenido por lo que le pases.
Node.textContent|El texto del elemento.
Document.createElement|Crea un elemento que todavía no está en la página.
Document.getElementById|El elemento con ese id.
EventTarget.addEventListener|Ejecuta tu función cada vez que ocurre el evento.
EventTarget.removeEventListener|Deja de escuchar el evento.
Element.classList|Las clases del elemento: add, remove, toggle, contains.
Element.innerHTML|El contenido como HTML. No lo uses con datos de otras personas.
Element.setAttribute|Cambia un atributo.
Element.getAttribute|Lee un atributo.
Element.remove|Quita el elemento de la página.
Element.closest|El antecesor más cercano que cumple el selector.
HTMLElement.dataset|Los atributos data-* del elemento.
HTMLElement.style|Los estilos escritos en el elemento.
HTMLElement.focus|Lleva el foco al elemento.
HTMLInputElement.value|Lo que hay escrito en el campo.
HTMLInputElement.checked|Si la casilla está marcada.
DOMTokenList.add|Agrega una clase.
DOMTokenList.remove|Quita una clase.
DOMTokenList.toggle|Pone la clase si falta y la quita si está.
DOMTokenList.contains|Dice si tiene la clase.
PointerEvent.clientX|Distancia al borde izquierdo de la pantalla, en píxeles.
PointerEvent.clientY|Distancia al borde de arriba de la pantalla, en píxeles.
Storage.getItem|El texto guardado con esa clave, o null.
Storage.setItem|Guarda un texto con esa clave.
Storage.removeItem|Borra esa clave.
Storage.clear|Borra todo lo guardado.
FormData.get|El valor del campo con ese name, como texto.
FormData.has|Dice si el campo está. Una casilla sin marcar no está.
HTMLFormElement.elements|Los campos del formulario, por su name.
HTMLFormElement.reset|Vuelve los campos a su valor inicial.
HTMLFormElement.requestSubmit|Envía el formulario como si tocaran el botón.
HTMLInputElement.checkValidity|Dice si el campo cumple required, type, min...
Event.preventDefault|Evita lo que el navegador haría, como enviar el formulario.
Event.target|El elemento donde ocurrió el evento.
Event.currentTarget|El elemento que escucha el evento.
Event.stopPropagation|El evento no sigue hacia los elementos que lo contienen.
KeyboardEvent.key|La tecla que se presionó.
Response.json|Lee la respuesta como JSON. Devuelve una promesa.
Response.text|Lee la respuesta como texto. Devuelve una promesa.
Response.ok|Si el servidor respondió bien (200 a 299).
Response.status|El código de la respuesta, como 200 o 404.
Almacen.getItem|Lee un dato guardado, como texto.
Almacen.setItem|Guarda un texto en el navegador.
Almacen.removeItem|Borra un dato guardado.
console|La consola: log, warn, error.
Math|Operaciones con números: max, round, random...
Object|Herramientas para objetos: keys, values, entries...
Array|Herramientas para arrays: from, isArray...
JSON|Convierte entre valores y texto JSON.
Number|Convierte a número: Number("5").
String|Convierte a texto: String(5).
Boolean|Convierte a true o false.
Promise|Un valor que llegará después.
Map|Una colección de claves y valores.
Set|Una colección sin valores repetidos.
Date|Fechas y horas.
Error|Un error para lanzar con throw.
RegExp|Un patrón para buscar en textos.
Symbol|Un identificador único.
BigInt|Enteros sin límite de tamaño.
Infinity|Un número mayor que cualquier otro.
NaN|«No es un número»: el resultado de una cuenta imposible.
parseInt|Convierte un texto en entero.
parseFloat|Convierte un texto en número, con decimales.
isNaN|Dice si el valor no es un número.
setTimeout|Ejecuta una función después de unos milisegundos.
clearTimeout|Cancela un setTimeout.
setInterval|Ejecuta una función cada cierto tiempo.
clearInterval|Detiene un setInterval.
structuredClone|Copia un objeto completo, con todo lo que tiene dentro.
document|La página: buscar, crear y cambiar elementos.
window|La ventana del navegador.
localStorage|Datos que quedan guardados en el navegador.
fetch|Pide datos a una dirección. Devuelve una promesa.
FormData|Los datos de un formulario.
useState|Un valor que el componente recuerda. Al cambiarlo, se dibuja de nuevo.
useEffect|Código que se conecta con algo externo después de dibujar.
useRef|Un valor que se recuerda sin volver a dibujar, o un elemento de la página.
useMemo|Recuerda un cálculo mientras no cambien sus dependencias.
useCallback|Recuerda una función mientras no cambien sus dependencias.
useContext|Lee el valor de un contexto.
useReducer|Un estado que cambia según acciones.
createContext|Crea un contexto para compartir un valor.
`.trim().split("\n").map(line => line.split("|")));

// Atajos: escribes la palabra y se completa la estructura. $ es donde queda el cursor.
const SNIPPETS = {
  js: [
    ["for", "for (const elemento of $) {\n  \n}", "Recorrer una lista"],
    ["fori", "for (let i = 0; i < $; i++) {\n  \n}", "Repetir con un contador"],
    ["if", "if ($) {\n  \n}", "Ejecutar algo solo si se cumple"],
    ["ifelse", "if ($) {\n  \n} else {\n  \n}", "Elegir entre dos caminos"],
    ["while", "while ($) {\n  \n}", "Repetir mientras se cumpla"],
    ["switch", "switch ($) {\n  case 1:\n    break;\n  default:\n}", "Elegir entre varios valores"],
    ["function", "function $() {\n  \n}", "Declarar una función"],
    ["flecha", "const $ = () => {\n  \n};", "Función flecha"],
    ["try", "try {\n  $\n} catch (error) {\n  \n}", "Atrapar un error"],
    ["class", "class $ {\n  constructor() {\n    \n  }\n}", "Declarar una clase"],
    ["log", "console.log($)", "Mostrar en la consola"]
  ],
  react: [
    ["useState", "const [$, set] = useState();", "Estado"],
    ["useEffect", "useEffect(() => {\n  $\n}, []);", "Efecto"]
  ]
};

const HTML_TAGS = new Map(`
div|Un bloque sin significado propio.
p|Un párrafo.
a|Un enlace.
img|Una imagen. Necesita alt.
span|Un trozo de texto sin significado propio.
button|Un botón.
ul|Una lista sin orden.
ol|Una lista numerada.
li|Un elemento de la lista.
h1|El título principal de la página.
h2|Un título de sección.
h3|Un título dentro de una sección.
h4|Un título de cuarto nivel.
header|El encabezado de la página o de una sección.
nav|Los enlaces para navegar.
main|El contenido principal. Uno por página.
section|Una parte con su propio título.
article|Un contenido que se entiende solo.
aside|Contenido relacionado, al costado.
footer|El pie de la página o de una sección.
form|Un formulario.
label|El nombre de un campo.
input|Un campo. No lleva cierre.
textarea|Un texto de varias líneas.
select|Una lista para elegir.
option|Una opción del select.
fieldset|Un grupo de campos.
legend|El título de un fieldset.
table|Una tabla.
thead|Las filas de encabezado.
tbody|Las filas de datos.
tr|Una fila.
th|Una celda de encabezado.
td|Una celda.
caption|El título de la tabla.
strong|Texto importante.
em|Texto con énfasis.
code|Código dentro del texto.
pre|Texto que respeta espacios y líneas.
br|Un salto de línea.
hr|Un cambio de tema.
figure|Una imagen con su explicación.
figcaption|La explicación de una figure.
blockquote|Una cita.
time|Una fecha u hora.
video|Un video.
audio|Un sonido.
source|Un archivo para video, audio o picture.
picture|Una imagen con varias versiones.
details|Contenido que se abre y se cierra.
summary|El título de un details.
dialog|Una ventana sobre la página.
style|Estilos CSS.
dl|Una lista de términos.
dt|Un término.
dd|La explicación de un término.
small|Letra chica.
mark|Texto resaltado.
`.trim().split("\n").map(line => line.split("|")));
const NO_CLOSING_TAGS = new Set(["img", "input", "br", "hr", "source"]);
const HTML_ATTRIBUTES = {
  "": ["class", "id", "style", "title", "hidden", "lang", "tabindex", "role", "aria-label", "aria-hidden", "aria-describedby", "data-"],
  a: ["href", "target", "rel", "download"], img: ["src", "alt", "width", "height", "loading"], button: ["type", "disabled"],
  input: ["type", "name", "value", "placeholder", "required", "checked", "disabled", "min", "max", "step", "minlength", "maxlength", "pattern", "autocomplete"],
  label: ["for"], form: ["action", "method", "novalidate"], select: ["name", "multiple", "required", "disabled"], option: ["value", "selected", "disabled"],
  textarea: ["name", "rows", "placeholder", "required", "maxlength"], th: ["scope", "colspan", "rowspan"], td: ["colspan", "rowspan"], ol: ["start", "reversed"],
  time: ["datetime"], video: ["src", "controls", "poster", "width", "height", "muted", "loop"], audio: ["src", "controls"], source: ["src", "srcset", "media", "type"],
  details: ["open"], dialog: ["open"]
};
const BARE_ATTRIBUTES = new Set(["hidden", "disabled", "required", "checked", "selected", "multiple", "novalidate", "download", "reversed", "controls", "muted", "loop", "open"]);
const HTML_VALUES = {
  type: ["text", "email", "password", "number", "checkbox", "radio", "date", "tel", "url", "search", "range", "color", "file", "submit", "button", "reset"],
  target: ["_blank", "_self"], rel: ["noopener", "noreferrer"], loading: ["lazy", "eager"], method: ["get", "post"], scope: ["col", "row"],
  role: ["alert", "status", "button", "dialog", "navigation", "list", "img"], autocomplete: ["email", "name", "tel", "off", "current-password", "new-password"], "aria-hidden": ["true", "false"], lang: ["es", "en", "pt"]
};

const CSS_REFERENCE = new Map(`
color|El color del texto.
background|El fondo: color, imagen o degradado.
background-color|El color del fondo.
display|Cómo se acomodan el elemento y sus hijos.
padding|Espacio por dentro, entre el borde y el contenido.
margin|Espacio por fuera, entre elementos.
border|El borde: grosor, estilo y color.
border-radius|Redondea las esquinas.
width|El ancho.
height|El alto.
max-width|El ancho máximo.
min-width|El ancho mínimo.
min-height|El alto mínimo.
max-height|El alto máximo.
font-size|El tamaño de la letra.
font-weight|El grosor de la letra.
font-family|El tipo de letra.
line-height|La altura de cada línea.
text-align|Alinea el texto.
text-decoration|Subrayado o tachado.
text-transform|Mayúsculas o minúsculas.
gap|Espacio entre los hijos de flex o grid.
justify-content|Reparte los hijos en la dirección principal.
align-items|Alinea los hijos en la otra dirección.
align-self|Alinea solo este hijo.
flex-direction|En fila o en columna.
flex-wrap|Si los hijos pueden bajar de línea.
flex|Cuánto crece y se achica un hijo de flex.
grid-template-columns|Las columnas de la cuadrícula.
grid-template-rows|Las filas de la cuadrícula.
grid-template-areas|La cuadrícula con nombres.
grid-area|El área que ocupa.
grid-column|Las columnas que ocupa.
grid-row|Las filas que ocupa.
position|Cómo se ubica en la página.
top|Distancia desde arriba.
right|Distancia desde la derecha.
bottom|Distancia desde abajo.
left|Distancia desde la izquierda.
inset|Las cuatro distancias a la vez.
z-index|Qué queda encima.
box-sizing|Si el ancho incluye padding y borde.
box-shadow|La sombra.
opacity|La transparencia, de 0 a 1.
overflow|Qué pasa con lo que no cabe.
cursor|La forma del puntero.
transition|Anima los cambios.
transform|Mueve, gira o agranda.
animation|Usa una animación de @keyframes.
list-style|Las marcas de la lista.
object-fit|Cómo llena su espacio una imagen.
aspect-ratio|La proporción entre ancho y alto.
outline|El contorno del foco. No lo quites sin poner otro.
visibility|Lo oculta, pero deja su espacio.
content|El contenido de ::before y ::after.
letter-spacing|Espacio entre letras.
white-space|Cómo se tratan los espacios y las líneas.
`.trim().split("\n").map(line => line.split("|")));
const COLORS = ["black", "white", "red", "green", "blue", "yellow", "orange", "purple", "pink", "gray", "teal", "navy", "tomato", "gold", "transparent", "currentColor", "rgb()", "hsl()", "var()"];
const SIZES = ["auto", "100%", "fit-content", "min-content", "max-content", "calc()", "min()", "max()", "clamp()", "var()"];
const CSS_VALUES = {
  color: COLORS, background: [...COLORS, "none", "linear-gradient()", "url()"], "background-color": COLORS, "border-color": COLORS,
  display: ["flex", "grid", "block", "inline-block", "inline", "inline-flex", "none"],
  "justify-content": ["center", "space-between", "flex-start", "flex-end", "space-around", "space-evenly", "start", "end"],
  "align-items": ["center", "flex-start", "flex-end", "stretch", "baseline", "start", "end"], "align-self": ["center", "flex-start", "flex-end", "stretch", "start", "end"],
  "flex-direction": ["row", "column", "row-reverse", "column-reverse"], "flex-wrap": ["wrap", "nowrap"], position: ["relative", "absolute", "fixed", "sticky", "static"],
  "text-align": ["center", "left", "right", "justify", "start", "end"], "text-decoration": ["none", "underline", "line-through"], "text-transform": ["uppercase", "lowercase", "capitalize", "none"],
  "font-weight": ["400", "500", "600", "700", "bold", "normal"], "font-family": ["sans-serif", "serif", "monospace", "system-ui", "inherit"], "font-size": ["1rem", "1.25rem", "1.5rem", "2rem", "clamp()", "inherit"],
  "box-sizing": ["border-box", "content-box"], overflow: ["hidden", "auto", "scroll", "visible"], "overflow-x": ["auto", "hidden", "scroll"], cursor: ["pointer", "default", "not-allowed", "grab"],
  "object-fit": ["cover", "contain", "fill", "none"], "list-style": ["none", "disc", "decimal"], visibility: ["hidden", "visible"], width: SIZES, height: SIZES, "max-width": SIZES, "min-width": SIZES, margin: ["0", "0 auto", "auto"], padding: ["0", "1rem"],
  border: ["1px solid", "2px solid", "none"], "border-style": ["solid", "dashed", "dotted", "none"], "grid-template-columns": ["repeat()", "1fr 1fr", "repeat(auto-fit, minmax(200px, 1fr))", "auto 1fr"], transform: ["scale()", "rotate()", "translate()", "translateX()", "translateY()", "none"],
  transition: ["all 0.2s ease", "transform 0.2s ease", "background-color 0.2s ease"], "white-space": ["nowrap", "pre", "pre-wrap", "normal"], outline: ["2px solid", "none"], "grid-area": ["auto"], opacity: ["0", "0.5", "1"]
};
const CSS_STATES = ["hover", "focus-visible", "focus", "active", "disabled", "checked", "first-child", "last-child", "nth-child()", "not()", "root", ":before", ":after", "empty", "focus-within", "has()"];

// SQL. Las que terminan en () son funciones.
const SQL_REFERENCE = new Map(`
SELECT|Qué columnas quieres ver.
FROM|De qué tabla salen.
WHERE|Con qué filas te quedas.
ORDER BY|En qué orden. DESC es de mayor a menor.
GROUP BY|Junta las filas que tienen el mismo valor.
HAVING|Como WHERE, pero para los grupos.
LIMIT|Cuántas filas, como máximo. En SQL Server es TOP.
JOIN|Une con otra tabla. Deja solo lo que coincide.
LEFT JOIN|Une con otra tabla y conserva todas las filas de la primera.
ON|Con qué condición se unen las tablas.
AND|Se tienen que cumplir las dos.
OR|Alcanza con una de las dos.
NOT|Lo contrario.
IN|Es uno de la lista: IN ('a', 'b').
BETWEEN|Está entre dos valores, con los dos incluidos.
LIKE|Se parece: % es cualquier texto y _ una sola letra.
IS NULL|No tiene valor.
IS NOT NULL|Tiene algún valor.
DISTINCT|Sin filas repetidas.
AS|Le pone nombre a una columna o a una tabla.
DESC|De mayor a menor.
ASC|De menor a mayor. Es lo normal.
CASE WHEN|Elige un valor según una condición. Termina con END.
THEN|El valor, si se cumple.
ELSE|El valor, si no se cumplió ninguna.
END|Cierra un CASE.
INSERT INTO|Agrega filas a una tabla.
VALUES|Los valores de cada fila nueva.
UPDATE|Cambia filas. Sin WHERE, las cambia todas.
SET|Qué columnas cambian, y a qué valor.
DELETE FROM|Borra filas. Sin WHERE, las borra todas.
BEGIN|Empieza una transacción: o se hace todo, o nada.
COMMIT|Confirma los cambios de la transacción.
ROLLBACK|Deshace los cambios de la transacción.
UNION|Junta dos resultados, sin repetidos.
UNION ALL|Junta dos resultados, con repetidos.
EXISTS|Dice si una subconsulta encuentra algo.
WITH|Le pone nombre a una consulta, para usarla después.
COUNT()|Cuántas filas. Con una columna, cuántas tienen valor.
SUM()|La suma.
AVG()|El promedio, sin contar los NULL.
MIN()|El menor.
MAX()|El mayor.
ROUND()|Redondea: ROUND(valor, decimales).
COALESCE()|El primer valor que no sea NULL.
SUBSTR()|Una parte del texto: SUBSTR(texto, desde, cuántos).
LENGTH()|Cuántos caracteres tiene. En SQL Server es LEN.
UPPER()|En mayúsculas.
LOWER()|En minúsculas.
TRIM()|Sin espacios en los extremos.
STRFTIME()|Partes de una fecha: STRFTIME('%Y-%m', fecha).
`.trim().split("\n").map(line => line.split("|")));

// ===== Java =====
// Tipo: método(datos)|qué hace. Sirve para lo que sale después del punto.
const JAVA_REFERENCE = Object.fromEntries(`
String
length()|Cuántas letras tiene.
charAt(i)|La letra de esa posición.
substring(desde, hasta)|Una parte. La posición final no se incluye.
equals(otro)|Si dicen lo mismo. Con textos, nunca uses ==.
equalsIgnoreCase(otro)|Como equals, sin mirar mayúsculas.
contains(parte)|Si aparece ese texto dentro.
indexOf(parte)|Dónde empieza, o -1 si no está.
startsWith(inicio)|Si empieza así.
endsWith(final)|Si termina así.
toUpperCase()|Otro texto, en mayúsculas.
toLowerCase()|Otro texto, en minúsculas.
strip()|Otro texto, sin espacios en los extremos.
replace(que, por)|Otro texto, con todas las apariciones cambiadas.
split(separador)|Lo corta en un array de textos.
isEmpty()|Si no tiene ninguna letra.
isBlank()|Si está vacío o solo tiene espacios.
repeat(veces)|Lo repite.
chars()|Sus letras, como un stream de números.
toCharArray()|Un array con sus letras.
compareTo(otro)|Negativo, cero o positivo, según el orden alfabético.
formatted(datos)|Completa los %s y %d del texto.
List
add(elemento)|Lo agrega al final.
get(i)|El elemento de esa posición.
set(i, elemento)|Cambia el de esa posición.
remove(i)|Quita el de esa posición, o el que le des.
size()|Cuántos hay.
contains(elemento)|Si está. Compara con equals.
indexOf(elemento)|Dónde está, o -1.
isEmpty()|Si no hay ninguno.
sort(comparador)|La ordena en el lugar. Con null, por el orden natural.
forEach(accion)|Hace algo con cada uno.
stream()|Empieza una cadena de operaciones.
addAll(otra)|Agrega todos los de otra colección.
removeIf(condicion)|Quita los que cumplen la condición.
clear()|La deja vacía.
Map
put(clave, valor)|Guarda un valor. Reemplaza el que hubiera.
get(clave)|El valor, o null si no está.
getOrDefault(clave, valor)|El valor, o ese otro si no está.
containsKey(clave)|Si está esa clave.
remove(clave)|La quita.
keySet()|Todas las claves.
values()|Todos los valores.
entrySet()|Las parejas, para recorrer clave y valor.
merge(clave, valor, unir)|Suma a lo que hay, o lo guarda si no había.
computeIfAbsent(clave, crear)|El valor; si no está, lo crea y lo guarda.
size()|Cuántas parejas hay.
isEmpty()|Si está vacío.
forEach(accion)|Hace algo con cada clave y valor.
Set
add(elemento)|Lo agrega. Devuelve false si ya estaba.
contains(elemento)|Si está.
remove(elemento)|Lo quita.
size()|Cuántos hay.
isEmpty()|Si está vacío.
stream()|Empieza una cadena de operaciones.
Stream
filter(condicion)|Deja pasar los que cumplen.
map(cambio)|Cambia cada uno por otra cosa.
mapToInt(cambio)|A números enteros: después puedes usar sum() o max().
sorted(comparador)|En orden.
distinct()|Sin repetidos.
limit(cuantos)|Como mucho esa cantidad.
skip(cuantos)|Se salta los primeros.
flatMap(cambio)|Junta las listas que hay dentro de cada uno.
toList()|Termina en una lista que no se puede cambiar.
collect(destino)|Termina en otra forma: Collectors.joining, groupingBy, toMap…
forEach(accion)|Termina haciendo algo con cada uno.
count()|Cuántos quedaron.
anyMatch(condicion)|Si alguno cumple.
allMatch(condicion)|Si todos cumplen.
findFirst()|El primero, dentro de un Optional.
max(comparador)|El mayor, dentro de un Optional.
min(comparador)|El menor, dentro de un Optional.
reduce(inicio, unir)|Los une a todos en un solo valor.
sum()|La suma, en un stream de números.
average()|El promedio, dentro de un OptionalDouble.
Optional
isPresent()|Si hay algo.
isEmpty()|Si no hay nada.
orElse(otro)|Lo que hay, o ese otro valor.
orElseThrow()|Lo que hay, o un error.
map(cambio)|Cambia lo que hay, si hay.
ifPresent(accion)|Hace algo solo si hay.
get()|Lo que hay. Falla si está vacío: mejor orElse.
StringBuilder
append(algo)|Lo agrega al final.
insert(i, algo)|Lo mete en esa posición.
reverse()|Lo da vuelta.
length()|Cuántas letras tiene.
toString()|El texto terminado.
deleteCharAt(i)|Quita una letra.
setLength(n)|Lo recorta a ese largo.
Scanner
nextLine()|Lee una línea entera.
nextInt()|Lee un entero.
nextDouble()|Lee un número con decimales.
hasNextLine()|Si queda otra línea.
hasNextInt()|Si lo que sigue es un entero.
Math
max(a, b)|El mayor de los dos.
min(a, b)|El menor de los dos.
abs(n)|Sin el signo.
round(n)|Al entero más cercano. Devuelve long.
floor(n)|Hacia abajo.
ceil(n)|Hacia arriba.
pow(base, exponente)|Una potencia.
sqrt(n)|La raíz cuadrada.
random()|Un número entre 0 y 1, sin llegar a 1.
floorMod(a, b)|El resto, siempre positivo si b es positivo.
Integer
parseInt(texto)|De texto a int.
valueOf(n)|El objeto Integer.
toString(n)|De int a texto.
toBinaryString(n)|En binario.
compare(a, b)|Negativo, cero o positivo.
MAX_VALUE|El int más grande: 2147483647.
MIN_VALUE|El int más chico: -2147483648.
Arrays
toString(array)|El contenido, para imprimirlo.
sort(array)|Lo ordena en el lugar.
stream(array)|Empieza una cadena de operaciones.
fill(array, valor)|Pone el mismo valor en todas las posiciones.
copyOf(array, largo)|Una copia, con ese largo.
equals(a, b)|Si tienen lo mismo. Con == comparas si son el mismo.
asList(elementos)|Una lista de tamaño fijo.
Collectors
toList()|A una lista.
joining(separador)|A un solo texto.
groupingBy(clave)|A un Map de listas, según la clave.
counting()|Cuántos hay, dentro de groupingBy.
toMap(clave, valor)|A un Map.
partitioningBy(condicion)|A dos grupos: true y false.
summingInt(cambio)|La suma, dentro de groupingBy.
Comparator
comparing(dato)|Ordena por ese dato.
comparingInt(dato)|Ordena por ese número.
reverseOrder()|Al revés del orden natural.
naturalOrder()|El orden natural.
thenComparing(dato)|Si empatan, por este otro.
reversed()|El orden contrario.
Files
readString(ruta)|Todo el archivo, como texto.
readAllLines(ruta)|Una lista con sus líneas.
writeString(ruta, texto)|Escribe el archivo entero.
write(ruta, lineas)|Escribe una línea por elemento.
exists(ruta)|Si existe.
delete(ruta)|Lo borra.
createDirectories(ruta)|Crea la carpeta y las que falten.
Path
of(texto)|Una ruta.
resolve(nombre)|La ruta de algo que está dentro.
getFileName()|Solo el nombre.
Thread
start()|Empieza a correr en paralelo.
join()|Espera a que termine.
sleep(ms)|Espera ese tiempo.
ExecutorService
submit(tarea)|Le da una tarea. Devuelve un Future con el resultado.
execute(tarea)|Le da una tarea sin resultado.
shutdown()|No acepta más tareas, y termina las que tiene.
close()|Termina lo que falta y se cierra.
System
out|La consola: System.out.println(...).
currentTimeMillis()|Milisegundos desde 1970: sirve para medir.
nanoTime()|Para medir tiempos muy cortos.
System.out
println(algo)|Lo imprime y baja de línea.
print(algo)|Lo imprime sin bajar de línea.
printf(formato, datos)|Imprime con formato: %d, %s, %.2f y %n.
array
length|Cuántas posiciones tiene. Sin paréntesis.
clone()|Una copia.
Object
equals(otro)|Si son equivalentes.
hashCode()|Un número para buscarlo rápido en un HashMap.
toString()|Cómo se ve como texto.
getClass()|De qué clase es.
`.trim().split(/\n(?=[A-Z][\w.]*\n|array\n)/).map(block => {
  const [type, ...rows] = block.split("\n");
  return [type, rows.map(row => { const [name, doc] = row.split("|"); return { label: name.replace(/\(.*/, ""), call: name.includes("("), bare: name.endsWith("()"), detail: name, doc }; })];
}));
const JAVA_SAME = { ArrayList: "List", LinkedList: "List", Collection: "List", HashMap: "Map", TreeMap: "Map", LinkedHashMap: "Map", ConcurrentHashMap: "Map", HashSet: "Set", TreeSet: "Set", LinkedHashSet: "Set", IntStream: "Stream", DoubleStream: "Stream", Runnable: "Object" };
const JAVA_WORDS = new Set(("abstract assert break case catch class continue default do else enum extends final finally for if implements import instanceof interface native new package permits private protected public record return sealed static strictfp super switch synchronized this throw throws transient try var void volatile while yield").split(" "));
const JAVA_PRIMITIVES = new Set("boolean byte char double float int long short".split(" "));
