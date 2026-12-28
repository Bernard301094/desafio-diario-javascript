## Una consulta desde JavaScript
Tu programa le manda el SQL a la base y recibe las filas como objetos: cada columna es una propiedad.

Node trae SQLite incluido desde la versión 22. Con SQL Server cambia el paquete, por ejemplo `mssql`, pero la idea es la misma. En Termux, este ejemplo funciona tal cual.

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
Si armas la consulta pegando textos, lo que escribe la persona pasa a ser parte del SQL. Con las palabras justas, puede leer o borrar lo que quiera. Se llama inyección SQL.

Mira qué consulta queda cuando alguien escribe eso en el campo del nombre.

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
La solución no es limpiar comillas. Es mandar el SQL con un `?` donde va cada dato, y los datos por separado. La base nunca los confunde con código.

En SQL Server los parámetros llevan nombre: `@nombre`.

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
Pides 100 pedidos y, por cada uno, haces otra consulta para traer su cliente: son 101 viajes a la base. En tu máquina no se nota; con usuarios de verdad, sí.

Pide todo junto con un `JOIN`, o con un `IN`, y arma los objetos en JavaScript.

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
Dos cambios que van juntos necesitan una transacción también desde JavaScript. Si algo falla entre los dos, el `catch` tiene que deshacer con `ROLLBACK` y volver a lanzar el error.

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
