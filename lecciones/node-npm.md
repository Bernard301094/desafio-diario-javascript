## La ficha del proyecto
La ficha del proyecto funciona como la hoja de datos de un aparato: indica su nombre, qué necesita y qué acciones puedes lanzar. npm init -y genera automáticamente package.json con valores por defecto y npm pkg set type=module añade la clave para usar import en archivos .js.

Al crear la carpeta mi-app y ejecutar esos comandos, el fichero aparece y puedes inspeccionarlo con cat package.json. Verás campos como name, version y type. Un error frecuente es olvidar el -y, lo que deja la consola pidiendo datos manualmente y retrasa el inicio.

Recuerda que package.json es la base de todo el proyecto. Si lo borras, pierdes la configuración de dependencias y scripts. Mantén siempre este archivo bajo control de versiones para que tu equipo trabaje con la misma estructura.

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
Instalar un paquete es como añadir un accesorio listo para usar. npm install marked descarga el módulo a node_modules y lo registra en la sección dependencies de package.json. Con -D, como en npm install -D prettier, el paquete queda en devDependencies, útil solo durante el desarrollo.

En el ejemplo, después de ejecutar ls node_modules verás carpetas como marked y prettier. Los paquetes que empiezan con node: ya vienen con Node y no se instalan. Un error típico es usar npm i -g para paquetes locales, lo que los instala globalmente y no en el proyecto.

Siempre verifica que el paquete aparece en package.json tras instalarlo. Si no está, revisa si usaste el comando correcto o si hubo un error de red. Esto asegura que otros desarrolladores puedan reproducir tu entorno.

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
Los rangos de versión son como reglas de compatibilidad de piezas: el primer número indica un cambio que rompe la compatibilidad, el segundo añade novedades y el tercero arregla errores. En la ficha, ^4.2.1 acepta versiones desde 4.2.1 hasta antes de la 5.0.0.

El código muestra una función llamada sirve que compara dos versiones. Divide los números por puntos y verifica que el mayor sea igual y el menor o igual sea mayor o igual. Por ejemplo, sirve("4.9.0", "4.2.1") devuelve true, pero sirve("5.0.0", "4.2.1") devuelve false.

Un error común es asumir que ^ significa cualquier versión posterior. En realidad, solo acepta cambios menores y de parche dentro del mismo número mayor. Usa ~ si quieres restringir aún más a solo arreglos de parche.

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
En scripts guardas los comandos del proyecto para ejecutarlos con npm run nombre. Los comandos start y test se escriben sin run, es decir, npm start y npm test. Node trae su propio corredor de tests con node --test, que busca archivos que terminan en .test.js o .test.mjs.

El ejemplo muestra un archivo suma.test.mjs que importa test y assert desde node:test y node:assert/strict. Define una función suma y un test que verifica que suma(2, 3) es igual a 5. En package.json, el script test ejecuta node --test.

No olvides añadir los scripts a package.json para que npm los reconozca. Un error frecuente es escribir npm run test en lugar de npm test, aunque ambos funcionan, la segunda forma es más corta y estándar para los comandos predefinidos.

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
node_modules pesa mucho y se vuelve a crear con npm install, por lo que no debe subirse al repositorio. .env tampoco, porque contiene claves sensibles. Escribe .gitignore antes del primer commit para excluir estas carpetas y archivos.

El ejemplo muestra cómo añadir node_modules y .env a .gitignore usando echo. Si ya subiste node_modules, usa git rm -r --cached node_modules para borrarlo de Git sin eliminarlo del disco. Esto limpia el historial de Git para ese directorio.

Un error típico es olvidar .gitignore y subir node_modules por accidente. Si ocurre, usa el comando git rm --cached para corregirlo. Siempre verifica el estado de Git antes de hacer commit para asegurar que no hay archivos sensibles o innecesarios.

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
