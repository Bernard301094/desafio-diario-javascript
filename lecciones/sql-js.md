## Una consulta desde JavaScript
Imagina que tu programa le pide información a la base de datos y esta le responde con una lista de tarjetas. En JavaScript, cada fila de la base se convierte en un objeto donde cada columna es una propiedad que puedes usar directamente.

El código usa `DatabaseSync` para crear la tabla `productos` y llenarla con datos. Luego, `prepare` crea la consulta `SELECT nombre, precio FROM productos` y `.all()` devuelve un arreglo de objetos. El bucle `for` extrae `nombre` y `precio` de cada objeto para mostrarlos en la consola.

Recuerda que `exec` sirve para comandos que no devuelven filas, como `CREATE` o `INSERT`. Para leer datos, siempre usa `prepare` junto con `.all()` o `.get()` para obtener resultados estructurados.

```js fijo
import { DatabaseSync } from "node:sqlite";

const base = new DatabaseSync("tienda.db");
base.exec(`CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY, nombre TEXT, precio REAL
)`);
base.exec("DELETE FROM productos");
base.exec("INSERT INTO productos (nombre, precio) VALUES ('Café', 12), ('Miel', 15)");

const filas = base
  .prepare("SELECT nombre, precio FROM productos")
  .all();
for (const { nombre, precio } of filas) {
  console.log(nombre, precio);
}
```
> Café 12
> Miel 15

? ¿Dónde tiene que correr este código?
+ En el servidor, nunca en el navegador
- En los dos, da igual | Desde el navegador cualquiera vería la contraseña de la base.
- Solo en el navegador | El navegador no puede conectarse a una base, por seguridad.
= El navegador le pide a tu API, y tu API le pregunta a la base.

## El agujero más famoso
Si construyes una consulta pegando textos, el usuario puede escribir comandos SQL disfrazados de datos. Esto se llama inyección SQL y permite a un atacante leer o borrar información que no debería ver.

En el ejemplo, la variable `nombre` contiene la cadena `' OR '1'='1`. Al concatenarla, la consulta final se vuelve `SELECT * FROM clientes WHERE nombre = '' OR '1'='1'`. Como la condición siempre es verdadera, la base devuelve todos los clientes sin importar el nombre real.

Nunca confíes en el texto que ingresa el usuario. Si ves concatenaciones de cadenas para formar SQL, estás creando una brecha de seguridad crítica que debe corregirse inmediatamente.

```js
const nombre = "' OR '1'='1";

const consulta =
  "SELECT * FROM clientes WHERE nombre = '"
  + nombre + "'";

console.log(consulta);
```
> SELECT * FROM clientes WHERE nombre = '' OR '1'='1'

?? ¿Qué devuelve esa consulta?
+ Todos los clientes
- Ninguno, porque nadie se llama así | `'1'='1'` siempre es cierto, y con `OR` alcanza.
- Un error | Las comillas quedan bien cerradas: es una consulta válida.
= La persona no escribió un nombre: escribió SQL, y tu programa lo ejecutó.

## Los datos, aparte
La solución es separar el código de los datos. Usas un signo de interrogación `?` como marcador en la consulta y pasas los valores por separado. Así, la base de datos sabe que esos datos son solo texto, no instrucciones.

El código prepara `SELECT nombre FROM clientes WHERE nombre = ?`. Al llamar `buscar.all("Ana")`, busca a Ana. Si intentas pasar `' OR '1'='1`, la base lo trata como un nombre literal que no existe, devolviendo cero resultados y bloqueando el ataque.

En SQL Server, los parámetros usan el símbolo `@` seguido de un nombre, como `@nombre`. En SQLite y PostgreSQL, el `?` es el estándar. Siempre usa parámetros para cualquier dato que venga del usuario.

```js fijo
import { DatabaseSync } from "node:sqlite";

const base = new DatabaseSync(":memory:");
base.exec("CREATE TABLE clientes (nombre TEXT)");
base.exec("INSERT INTO clientes VALUES ('Ana'), ('Luis')");

const buscar = base.prepare(
  "SELECT nombre FROM clientes WHERE nombre = ?"
);
console.log(buscar.all("Ana").length);
console.log(buscar.all("' OR '1'='1").length);
```
> 1
> 0

? ¿Puede ir un `?` en lugar del nombre de una columna, como en `ORDER BY ?`?
+ No: solo reemplaza valores. Elige la columna de una lista tuya
- Sí, funciona con cualquier parte | Ordenaría por un texto fijo, igual para todas las filas: no ordena nada.
- Sí, pero sin comillas | Las comillas nunca van: la base sabe que es un dato.
= Para columnas, compara lo que llega con las permitidas y usa el nombre que escribiste tú.

## Una consulta en lugar de cien
Hacer una consulta por cada fila es como ir al almacén una vez por cada artículo. Con pocos datos no pasa nada, pero con miles de usuarios, el servidor se satura por los viajes constantes a la base de datos.

El ejemplo simula dos escenarios. Primero, un bucle que llama a `cliente(id)` por cada pedido, sumando viajes. Luego, usa `clientes(ids)` para traer todos los nombres de una vez y los relaciona en JavaScript con un `Map`, reduciendo los viajes a solo dos.

Evita el patrón N+1. Si necesitas datos relacionados, usa `JOIN` en SQL o trae los datos en lote con `IN` y arma los objetos en JavaScript. Esto mejora drásticamente el rendimiento en producción.

```js
let viajes = 0;
const base = {
  pedidos: () => { viajes++; return [1, 2, 1]; },
  cliente: id => { viajes++; return "C" + id; },
  clientes: ids => {
    viajes++;
    return new Map(ids.map(id => [id, "C" + id]));
  }
};

for (const id of base.pedidos()) base.cliente(id);
console.log(viajes);

viajes = 0;
const ids = base.pedidos();
const nombres = base.clientes([...new Set(ids)]);
console.log(ids.map(id => nombres.get(id)).join());
console.log(viajes);
```
> 4
> C1,C2,C1
> 2

? Con 500 pedidos, ¿cuántos viajes hace cada versión?
+ 501 y 2
- 500 y 1 | Falta contar el viaje que trae la lista de pedidos.
- Las dos hacen 501 | La segunda pide todos los clientes en una sola consulta.
= Se conoce como el problema «N + 1», y es la causa más común de una página lenta.

## Error típico: dejar un cambio a medias
Si dos cambios deben ocurrir juntos, como mover dinero entre cuentas, necesitan una transacción. Si algo falla a mitad del proceso, la base debe deshacer todo para no quedar en un estado inconsistente.

La función `mover` inicia con `BEGIN`. Si `sumar.run` falla al intentar restar más de lo disponible, el `catch` ejecuta `ROLLBACK` para deshacer los cambios previos y lanza el error. El `try` externo captura el error y muestra un mensaje claro al usuario.

Siempre envuelve operaciones múltiples en `BEGIN` y `COMMIT`. Si ocurre un error, usa `ROLLBACK` en el `catch`. Olvidar el `ROLLBACK` puede dejar tu base de datos en un estado corrupto o con datos incompletos.

```js fijo
import { DatabaseSync } from "node:sqlite";

const base = new DatabaseSync(":memory:");
base.exec("CREATE TABLE cajas (lugar TEXT, n INTEGER CHECK (n >= 0))");
base.exec("INSERT INTO cajas VALUES ('A', 5), ('B', 0)");
const sumar = base.prepare("UPDATE cajas SET n = n + ? WHERE lugar = ?");

function mover(cuantas) {
  base.exec("BEGIN");
  try {
    sumar.run(cuantas, "B");
    sumar.run(-cuantas, "A");
    base.exec("COMMIT");
  } catch (error) {
    base.exec("ROLLBACK");
    throw error;
  }
}

try { mover(9); } catch { console.log("no alcanza"); }
console.log(base.prepare("SELECT n FROM cajas").all().map(f => f.n).join());
```
> no alcanza
> 5,0

?? ¿Qué mostraría sin la transacción?
+ `5,9`: aparecerían 9 cajas de la nada
- `5,0`, igual | La primera sentencia ya habría quedado guardada cuando falla la segunda.
- `-4,9` | El `CHECK` no deja que queden cajas negativas.
= El error se avisa igual en los dos casos. La diferencia es cómo quedan los datos.
