## La ficha del proyecto
npm viene con Node y sirve para usar código de otras personas. Cada proyecto tiene su ficha, `package.json`: cómo se llama, qué necesita y qué comandos tiene.

La creas con `npm init -y` y le agregas `"type": "module"` para usar `import` en los archivos `.js`.

```bash fijo
mkdir mi-app && cd mi-app
npm init -y
npm pkg set type=module
cat package.json
```

? Clonas un proyecto y solo tiene el código y `package.json`. ¿Qué ejecutas primero?
+ `npm install`
- `npm init` | Crea una ficha nueva, y ese proyecto ya tiene la suya.
- `node package.json` | Es un archivo de datos, no un programa.
= Lee la ficha y descarga todo lo que el proyecto necesita.

## Usar un paquete
`npm install nombre` descarga el paquete en `node_modules` y lo anota en `dependencies`. Lo que solo usas para desarrollar va con `-D`.

Se importa por su nombre, sin ruta. Los que empiezan con `node:` ya vienen con Node y no se instalan.

```bash fijo
npm install marked      # para la app
npm install -D prettier # solo para desarrollar
ls node_modules
```

? ¿Qué hay que instalar para usar `import { marked } from "marked"` y `import { join } from "node:path"`?
+ Solo `marked`
- Los dos | `node:path` es parte de Node: siempre está.
- Ninguno | `marked` lo escribió otra persona y hay que descargarlo.
= El prefijo `node:` dice que viene incluido.

## Qué dicen las versiones
Una versión tiene tres números: `4.2.1`. El primero sube cuando algo deja de ser compatible, el segundo con novedades y el tercero con arreglos.

En la ficha, `^4.2.1` acepta de ahí en adelante sin llegar a la 5. `~4.2.1`, solo arreglos: hasta antes de la 4.3.

```node
const sirve = (version, desde) => {
  const [a, b, c] = version.split(".").map(Number);
  const [x, y, z] = desde.split(".").map(Number);
  if (a !== x) return false;
  return b > y || (b === y && c >= z);
};

console.log(sirve("4.9.0", "4.2.1"));
console.log(sirve("4.2.0", "4.2.1"));
console.log(sirve("5.0.0", "4.2.1"));
```
> true
> false
> false

? La ficha dice `^4.2.1` y tú tienes la 4.2.1. ¿Para qué sirve entonces `package-lock.json`?
+ Para que todos instalen exactamente las mismas versiones
- Para bloquear el proyecto y que nadie lo cambie | Solo anota versiones.
- Es una copia de seguridad de la ficha | Guarda más: la versión exacta de cada paquete y de los que ese usa.
= Con `^`, mañana se podría instalar la 4.3. El archivo de bloqueo evita el «en mi máquina funciona». Se sube al repositorio.

## Comandos y tests
En `scripts` guardas los comandos del proyecto. `npm run nombre` los ejecuta; `npm start` y `npm test` se escriben sin `run`.

Node trae su propio corredor de tests: `node --test` busca los archivos que terminan en `.test.js` o `.test.mjs`.

```js fijo
// suma.test.mjs
import test from "node:test";
import assert from "node:assert/strict";

const suma = (a, b) => a + b;

test("suma dos números", () => {
  assert.equal(suma(2, 3), 5);
});

// En package.json:
// "scripts": {
//   "start": "node app.js",
//   "test": "node --test"
// }
```

? ¿Qué ventaja tiene `npm test` sobre recordar el comando?
+ Es el mismo en todos los proyectos, aunque por dentro cambie
- Corre más rápido | Ejecuta exactamente lo que dice `scripts`.
- Arregla los tests que fallan | Solo los ejecuta y dice cuáles.
= Quien llega al proyecto no tiene que adivinar cómo se prueba. GitHub tampoco.

## Error típico: subir node_modules
`node_modules` pesa mucho y se vuelve a crear con `npm install`. No va al repositorio. `.env` tampoco, porque tiene tus claves.

Escribe `.gitignore` antes del primer commit. Si ya lo subiste, bórralo de Git sin borrarlo del disco.

```bash fijo
echo "node_modules" >> .gitignore
echo ".env" >> .gitignore

# si ya estaba subido:
git rm -r --cached node_modules
```

? Subiste `.env` con una clave a un repositorio público. ¿Qué haces primero?
+ Anulo esa clave y creo otra
- Borro el archivo y hago otro commit | Sigue en el historial, y hay programas que buscan claves todo el tiempo.
- Pongo el repositorio en privado | Quizá ya la copiaron: la clave hay que darla por perdida.
= Una clave publicada deja de ser secreta. Lo demás viene después.
