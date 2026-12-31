## Un archivo, una responsabilidad
Un módulo es un archivo que decide qué comparte. Lo que marcas con `export` se puede usar desde otros; lo demás queda privado.

En el ejemplo `precios.js` exportamos la constante `IVA` y la función `conIva`, además de la constante `moneda`. Así, otros archivos pueden usar solo lo que necesitan.

Evita exportar todo por defecto; mantén las exportaciones explícitas para que el código sea más legible y fácil de depurar.

```js fijo
// precios.js
const IVA = 0.21;

export function conIva(precio) {
  return precio * (1 + IVA);
}

export const moneda = "€";
```

?? ¿Puede otro archivo usar la constante `IVA`?
+ No, porque no tiene `export`
- Sí, porque está fuera de la función | Dentro del archivo sí; fuera, solo lo exportado.
- Sí, pero sin poder modificarla | Ni siquiera puede verla.
= Lo que no exportas lo puedes cambiar con tranquilidad: nadie más depende de ello.

## Traer lo que necesitas
Con `import` pides cosas por su nombre exacto, entre llaves. La ruta empieza con `./` y, en el navegador, lleva la extensión `.js`.

En `tienda.js` importamos `conIva` y `moneda` de `precios.js`, y la función `total` de `carrito.js` renombrándola como `sumar`. Luego calculamos el precio con IVA y lo mostramos.

Cuidado con los nombres duplicados; usa `as` para renombrar y evitar colisiones.

```js fijo
// tienda.js
import { conIva, moneda } from "./precios.js";
import { total as sumar } from "./carrito.js";

const precio = conIva(sumar([10, 20]));
console.log(precio.toFixed(2) + moneda);
```
> 36.30€

?? ¿Qué está mal en `import conIva from "./precios.js"`?
+ Faltan las llaves: `conIva` se exportó por su nombre
- Falta el punto y coma | JavaScript lo acepta sin él.
- La ruta no puede empezar con `./` | Al contrario: así se indica la misma carpeta.
= Sin llaves se importa la exportación por defecto, y `precios.js` no tiene ninguna.

## Exportación por defecto
Cada archivo puede tener una exportación principal con `export default`. Se importa sin llaves y con el nombre que quieras.

En `Tarjeta.js` exportamos por defecto una función y también la constante `ANCHO`. En `main.js` la importamos como `Tarjeta` y la constante con llaves. Así se separa la API principal del resto.

No mezcles exportaciones por defecto con nombres; elige un estilo consistente para que el código sea predecible.

```js fijo
// Tarjeta.js
export default function Tarjeta(texto) {
  return "[ " + texto + " ]";
}
export const ANCHO = 320;

// main.js
import Tarjeta, { ANCHO } from "./Tarjeta.js";
console.log(Tarjeta("Hola"), ANCHO);
```
> [ Hola ] 320

? ¿Cuántos `export default` puede tener un archivo?
+ Uno
- Los que quieras | De las exportaciones con nombre, sí. Por defecto, solo una.
- Ninguno si ya hay exportaciones con nombre | Pueden convivir, como en el ejemplo.
= Uno por archivo, y todas las exportaciones con nombre que necesites.

## En el navegador
La página carga el archivo principal con `type="module"`, y los `import` traen el resto. No hace falta una etiqueta por archivo ni cuidar el orden.

En `index.html` el script `main.js` se carga como módulo. Los demás archivos se importan automáticamente cuando se necesiten, sin crear variables globales.

Asegúrate de servir la página con un servidor HTTP; abrir el archivo directamente no funciona por restricciones de CORS.

```html fijo
<!-- index.html -->
<h1 id="titulo"></h1>
<script type="module" src="main.js"></script>
```

? Abres `index.html` con doble clic y la consola muestra un error de CORS. ¿Qué falta?
+ Un servidor local: los módulos no se cargan desde un archivo suelto
- Escribir `type="text/javascript"` | Así `import` ni siquiera funcionaría.
- Poner el `<script>` en el `<head>` | El lugar no es el problema.
= Con `npx serve` o la extensión Live Server de VS Code ya funciona.

## Error típico: importar en círculo
Si `a.js` importa de `b.js` y `b.js` importa de `a.js`, uno de los dos corre cuando el otro todavía no terminó y se encuentra con algo sin definir.

El ejemplo muestra cómo extraer la función `fecha` a un archivo común `formato.js` para evitar la dependencia circular entre `usuario.js` y `pedido.js`.

Revisa siempre las dependencias y crea archivos de utilidades cuando veas ciclos; así mantienes el código acoplado de forma limpia.

```js fijo
// Antes: usuario.js <-> pedido.js

// formato.js (lo que usaban los dos)
export const fecha = d =>
  d.toLocaleDateString("es");

// usuario.js
import { fecha } from "./formato.js";

// pedido.js
import { fecha } from "./formato.js";
```

? ¿Cuál es una buena razón para separar algo en otro módulo?
+ Tiene una tarea clara que puedes nombrar en pocas palabras
- El archivo pasó de 50 líneas | El tamaño es una pista, no la razón.
- Cada función debería tener su archivo | Obligaría a saltar entre decenas de archivos para seguir una idea.
= Si te cuesta ponerle nombre al archivo, quizá todavía no es un módulo.
