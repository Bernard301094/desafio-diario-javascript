## Recibir un archivo
Cuando el usuario abre el selector de archivos, el navegador le muestra solo lo que él elija; la página no puede inspeccionar el resto del dispositivo. El objeto `input.files` contiene la lista de archivos seleccionados, cada uno con propiedades como `name`, `size` y `type`. Así sabes exactamente qué archivo recibiste y puedes usarlo para una vista previa o procesamiento.

El ejemplo muestra un `<label>` con un `<input id="campo" type="file">` y un `<p id="dato">Nada elegido</p>`. Al seleccionar un archivo, `campo.files[0]` será el `File` que contiene `name`, `size` y `type`. Puedes actualizar el párrafo con esa información para confirmar la elección.

Consejo: no intentes leer `input.files` antes de que el usuario haya interactuado; si lo haces obtendrás una lista vacía. Además, siempre verifica que `files.length > 0` antes de acceder al primer elemento para evitar errores.

```html
<label>Archivo <input id="campo" type="file"></label>
<p id="dato">Nada elegido</p>
```
```js
const campo = document.querySelector("#campo");
const dato = document.querySelector("#dato");

campo.addEventListener("change", () => {
  const [archivo] = campo.files;
  if (!archivo) return;
  dato.textContent =
    `${archivo.name}: ${archivo.size} bytes`;
});
console.log(campo.files.length);
```
> 0

?? ¿Para qué está el `if (!archivo) return`?
+ La persona puede cancelar y dejar el campo vacío
- Para rechazar archivos grandes | Eso se mira en `archivo.size`.
- Porque `files` puede ser `null` | En un campo de archivos siempre es una lista, a veces vacía.
= Al cancelar, algunos navegadores vacían la selección y avisan igual con `change`.

## Leer su contenido
Un `File` es simplemente un conjunto de bytes; `text()` lo transforma en una cadena y devuelve una promesa porque la lectura es asíncrona. Usar `await` permite esperar el resultado sin bloquear la UI. En el ejemplo se crea un `File` artificial para probar el flujo sin necesidad de seleccionar nada.

El código declara `const archivo = new File(["pan;10\nleche;4\n"], "precios.csv", { type: "text/csv" });` y luego `const texto = await archivo.text();`. Después se corta el texto en líneas y columnas con `trim().split("\n").map(linea => linea.split(";"));`. Finalmente se imprimen `archivo.name`, `archivo.size` y la matriz `filas`.

Tip: al leer archivos grandes, considera usar `slice` o `stream` para no cargar todo en memoria. También recuerda que `text()` asume UTF‑8; si el archivo tiene otra codificación, el contenido puede quedar corrupto.

```js
const archivo = new File(
  ["pan;10\nleche;4\n"],
  "precios.csv",
  { type: "text/csv" }
);

const texto = await archivo.text();
const filas = texto.trim().split("\n")
  .map(linea => linea.split(";"));

console.log(archivo.name, archivo.size);
console.log(filas);
```
> precios.csv 15
> [["pan", "10"], ["leche", "4"]]

? ¿Qué imprime?
```js
const archivo = new File(["año"], "a.txt");
const texto = await archivo.text();
console.log(archivo.size, texto.length);
```
+ `4 3`
- `3 3` | `size` cuenta bytes, y la «ñ» ocupa dos.
- `3 4` | Es al revés: los bytes son más que las letras.
= Para poner un límite de tamaño, usa `size`: es lo que ocupa de verdad.

## Mostrar una imagen
`URL.createObjectURL` genera una URL temporal que apunta al contenido del `File` sin subirlo a un servidor. Esa URL puede asignarse a la propiedad `src` de un `<img>` para mostrar la imagen directamente en la página.

En el ejemplo tienes `<input id="foto" type="file" accept="image/*">` y `<img id="vista" alt="" width="160" hidden>`. Cuando el usuario elige una foto, llamas a `URL.createObjectURL(e.target.files[0])` y asignas el resultado a `vista.src`, quitando el atributo `hidden` para que la imagen sea visible.

Error frecuente: olvidar liberar la URL con `URL.revokeObjectURL(url)` cuando ya no la necesitas. Si no lo haces, la memoria asignada a la URL temporal permanecerá ocupada hasta que la página se recargue.

```html
<label>Foto
  <input id="foto" type="file" accept="image/*">
</label>
<img id="vista" alt="" width="160" hidden>
```
```js
const foto = document.querySelector("#foto");
const vista = document.querySelector("#vista");

foto.addEventListener("change", () => {
  const [archivo] = foto.files;
  if (!archivo) return;
  URL.revokeObjectURL(vista.src);
  vista.src = URL.createObjectURL(archivo);
  vista.alt = archivo.name;
  vista.hidden = false;
});
```

?? ¿Alcanza con `accept="image/*"` para estar seguro de que es una imagen?
+ No: es una sugerencia, la persona puede elegir otra cosa
- Sí, el navegador rechaza el resto | Solo filtra lo que se ofrece primero.
- Sí, si además miras el nombre | Cualquiera puede cambiarle el nombre a un archivo.
= Si lo vas a subir, el servidor tiene que comprobarlo otra vez.

## Descargar algo que creaste
Para ofrecer una descarga, se crea un `Blob` que contiene los datos que quieres que el usuario guarde. Luego se genera una URL con `URL.createObjectURL(blob)` y se asigna a un `<a download>` para que al hacer clic el navegador descargue el archivo.

El ejemplo muestra solo `<button id="bajar">Descargar notas</button>`. En el manejador del clic crearías `const blob = new Blob([textoNotas], {type: "text/plain"}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'notas.txt'; a.click(); URL.revokeObjectURL(url);`.

Cuidado: no uses `innerHTML` para crear el enlace si el contenido proviene de usuarios, ya que podrías introducir código malicioso. Usa siempre `createElement` y asigna atributos de forma segura.

```html
<button id="bajar">Descargar notas</button>
```
```js
const notas = ["Comprar pan", "Leer"];

function descargar(nombre, texto) {
  const blob = new Blob([texto], {
    type: "text/plain"
  });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(blob);
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

document.querySelector("#bajar")
  .addEventListener("click", () => {
    descargar("notas.txt", notas.join("\n"));
  });
```

?? ¿Hace falta un servidor para esto?
+ No: el archivo se crea y se guarda en el mismo dispositivo
- Sí, para darle el nombre | El nombre lo pone el atributo `download`.
- Sí, `Blob` sube el contenido | Un `Blob` vive solo en la memoria de la página.
= Así funciona la copia de seguridad de esta app: tus datos no pasan por nadie.

## Arrastrar y soltar
El mecanismo de arrastrar‑soltar necesita interceptar dos eventos: `dragover` para indicar que el área acepta archivos (con `e.preventDefault()`), y `drop` para obtener los archivos y evitar que el navegador los abra como página. Los archivos llegan en `e.dataTransfer.files`.

En el ejemplo tienes `<div id="zona">Suelta aquí tus archivos</div>`. En el script añades `zona.addEventListener('dragover', e => e.preventDefault()); zona.addEventListener('drop', e => { e.preventDefault(); const archivos = e.dataTransfer.files; /* procesar */ });`.

Truco: siempre muestra una señal visual (cambio de color o borde) durante `dragover` para que el usuario sepa que puede soltar allí. En dispositivos móviles el drag‑and‑drop es poco usado, así que mantén también el `<input type="file">`.

```html
<div id="zona">Suelta aquí tus archivos</div>
```
```js
const zona = document.querySelector("#zona");

zona.addEventListener("dragover", e => {
  e.preventDefault();
});
zona.addEventListener("drop", e => {
  e.preventDefault();
  const nombres = [...e.dataTransfer.files]
    .map(a => a.name);
  zona.textContent = nombres.join(", ");
});
```

? Sueltas una foto y la página desaparece: ahora se ve solo la foto. ¿Qué falta?
+ `preventDefault` en `drop`
- `stopPropagation` en `dragover` | Eso no cambia lo que hace el navegador.
- Un campo de tipo `file` | Es buena idea tenerlo, pero no evita esto.
= Abrir el archivo es lo que haría el navegador si tu código no lo cancela.

## Leer con cuidado
Los archivos externos pueden ser vacíos, estar corruptos, ser demasiado grandes o no ser del tipo esperado. Por eso es esencial validar `size` antes de leer y, después de leer, comprobar que el contenido tiene el formato correcto, lanzando errores claros si algo falla.

El código define `const LIMITE = 1_000_000;` y una función `async function leerJson(archivo)`. Primero verifica `archivo.size > LIMITE` y lanza un error. Luego lee `await archivo.text()` y usa `JSON.parse`; si falla, captura la excepción y lanza otro error con mensaje descriptivo. Finalmente se prueba con un `File` dañado y se muestra el mensaje de error.

Consejo práctico: muestra los mensajes de error al usuario de forma amigable, no solo en la consola. Además, usa `try/catch` alrededor de `JSON.parse` y cualquier otra operación que pueda lanzar, para que la aplicación no se detenga inesperadamente.

```js
const LIMITE = 1_000_000;

async function leerJson(archivo) {
  if (archivo.size > LIMITE) {
    throw new Error("Pesa más de 1 MB");
  }
  const texto = await archivo.text();
  try {
    return JSON.parse(texto);
  } catch {
    throw new Error("No es una copia válida");
  }
}

const roto = new File(["{hola"], "copia.json");
try {
  await leerJson(roto);
} catch (e) {
  console.log(e.message);
}
```
> No es una copia válida

?? ¿Por qué se mira el tamaño antes de leer?
+ Para no cargar en la memoria algo enorme
- Porque `text()` tiene un límite de 1 MB | No lo tiene: el límite lo pones tú.
- Porque después de leer ya no se sabe | `size` sigue ahí, pero el daño ya estaría hecho.
= Un video de 2 GB elegido por error puede cerrar la página en un teléfono.
