## Recibir un archivo
Una página no puede mirar los archivos del teléfono. La persona elige uno en un campo de tipo `file` y tú recibes solo ese.

`input.files` es la lista de elegidos. Cada uno tiene `name`, `size` en bytes y `type`. En la vista previa puedes elegir uno de verdad.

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
Un `File` es un paquete de bytes. `text()` lo convierte en texto y devuelve una promesa, porque leer lleva tiempo.

Aquí se crea uno con `new File` para poder probar sin elegir nada.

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
`URL.createObjectURL` da una dirección temporal que apunta al archivo. Sirve para verlo en un `img` sin subirlo a ningún lado.

Esa dirección ocupa memoria hasta que cierras la página o la sueltas con `revokeObjectURL`.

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
Es el camino inverso: armas un `Blob` con el contenido, le pides una dirección y la pones en un enlace con `download`.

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
Para recibir un archivo arrastrado hay que cancelar dos eventos: `dragover`, para avisar que ahí se puede soltar, y `drop`, para que el navegador no lo abra.

Los archivos llegan en `e.dataTransfer.files`. En el teléfono casi no se usa: deja siempre también el campo normal.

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
Un archivo ajeno puede venir vacío, dañado, enorme o con otro formato. Comprueba el tamaño antes de leerlo y el contenido después, y di qué pasó en palabras simples.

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
