## Un servidor en diez líneas
Un servidor espera pedidos y responde a cada uno. `createServer` recibe una función con dos parámetros: `req`, lo que piden, y `res`, con la que respondes. `res.end()` envía la respuesta.

En Termux, quita las tres últimas líneas y ejecútalo: el programa queda esperando y puedes abrir `http://localhost:3000` en Chrome. Con Ctrl + C lo detienes.

```node
import { createServer } from "node:http";

const servidor = createServer((req, res) => {
  res.end("Hola desde Node");
});
servidor.listen(3000);

const r = await fetch("http://localhost:3000");
console.log(r.status, await r.text());
servidor.close();
```
> 200 Hola desde Node

? Una función del servidor nunca llama a `res.end()`. ¿Qué ve quien hizo el pedido?
+ La página se queda cargando
- Una página vacía, enseguida | Vacía sería `res.end()` sin nada. Sin llamarla, no hay respuesta.
- Un error 404 | Los códigos los pones tú; Node no inventa ninguno.
= El servidor no sabe que terminaste hasta que lo dices.

## Cada dirección, su respuesta
`req.method` es la acción, como `GET` o `POST`, y `req.url` lo que va después del dominio. `new URL` separa la ruta de los parámetros.

El código le dice al otro programa qué pasó: 200 bien, 404 no existe, 405 esa acción aquí no.

```node
import { createServer } from "node:http";

const servidor = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/hola") {
    const nombre = url.searchParams.get("nombre");
    res.end("Hola, " + (nombre ?? "mundo"));
    return;
  }
  res.statusCode = 404;
  res.end("No encontrado");
}).listen(3000);

const base = "http://localhost:3000";
for (const ruta of ["/hola?nombre=Ana", "/otra"]) {
  const r = await fetch(base + ruta);
  console.log(r.status, await r.text());
}
servidor.close();
```
> 200 Hola, Ana
> 404 No encontrado

?? ¿Por qué no comparar `req.url === "/hola"`?
+ Con parámetros, `req.url` es `/hola?nombre=Ana`
- Porque `req.url` trae el dominio | No lo trae: por eso `new URL` necesita el segundo parámetro.
- Porque `req.url` es un objeto | Es un texto.
= `pathname` es solo la ruta, haya parámetros o no.

## Responder datos
Una API responde JSON. Son dos cosas: convertir el dato a texto y avisar de qué tipo es, con `content-type`.

`writeHead` pone el código y las cabeceras de una vez.

```node
import { createServer } from "node:http";

const servidor = createServer((req, res) => {
  res.writeHead(200, {
    "content-type": "application/json"
  });
  res.end(JSON.stringify({ temperatura: 21 }));
}).listen(3000);

const r = await fetch("http://localhost:3000");
console.log(r.headers.get("content-type"));
console.log((await r.json()).temperatura);
servidor.close();
```
> application/json
> 21

? Respondes un HTML con tildes y se ven símbolos raros. ¿Qué falta?
+ `content-type: text/html; charset=utf-8`
- Usar `JSON.stringify` | Eso es para datos; agregaría comillas a tu página.
- Quitar las tildes | Las tildes están bien: falta decir cómo se guardaron.
= Sin `charset`, el navegador adivina, y a veces mal.

## Recibir datos
El cuerpo de un `POST` llega de a trozos, porque puede ser grande. Los juntas con `for await` y, cuando terminan, conviertes el texto.

Lo que llega no es de confianza. Si no es JSON válido, responde 400: el error es de quien pidió.

```node
import { createServer } from "node:http";

const servidor = createServer(async (req, res) => {
  let texto = "";
  for await (const trozo of req) texto += trozo;
  try {
    const { nombre } = JSON.parse(texto);
    res.end("Guardado: " + nombre);
  } catch {
    res.statusCode = 400;
    res.end("Eso no es JSON");
  }
}).listen(3000);

for (const body of ['{"nombre":"Ana"}', "{roto"]) {
  const r = await fetch("http://localhost:3000", {
    method: "POST", body
  });
  console.log(r.status, await r.text());
}
servidor.close();
```
> 200 Guardado: Ana
> 400 Eso no es JSON

? Tu base de datos falla mientras atiendes un pedido correcto. ¿Qué código respondes?
+ 500
- 400 | Eso diría que el pedido estaba mal, y no lo estaba.
- 200, con un mensaje de error | El otro programa mira el código, y creería que salió bien.
= Los 4xx son culpa de quien pide; los 5xx, del servidor.

## Error típico: responder dos veces
`res.end()` envía la respuesta, pero no termina tu función. Si falta el `return`, el código sigue y trata de responder otra vez.

En un servidor de verdad, ese error sin atrapar detiene el programa entero, para todos.

```node
import { createServer } from "node:http";

const servidor = createServer((req, res) => {
  if (req.url === "/secreto") {
    res.writeHead(403);
    res.end("Prohibido");
    // falta return
  }
  try {
    res.writeHead(200);
    res.end("Bienvenida");
  } catch (error) {
    console.log(error.code);
  }
}).listen(3000);

const r = await fetch("http://localhost:3000/secreto");
console.log(r.status, await r.text());
servidor.close();
```
> ERR_HTTP_HEADERS_SENT
> 403 Prohibido

? ¿Qué hace que un servidor siga en pie si un pedido falla?
+ Un `try` alrededor de lo que atiende cada pedido, que responda 500
- Nada: Node atrapa los errores solo | Un error sin atrapar termina el programa.
- `process.exitCode = 0` | Solo cambia con qué número termina.
= Un pedido que falla no tiene que afectar a los demás.
