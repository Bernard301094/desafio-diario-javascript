## Un servidor en diez líneas
Un servidor necesita estar a la espera de solicitudes, como una recepcionista que atiende a cada visitante que toca el timbre. `createServer` crea esa recepcionista y le pasa dos objetos: `req` con lo que el cliente pide y `res` para contestar. Cada vez que llega una petición se ejecuta la función que le diste.

El ejemplo importa `createServer` de `node:http`, define `servidor` con una función que solo llama `res.end("Hola desde Node")`. Después `servidor.listen(3000)` abre el puerto 3000. La línea con `fetch` muestra cómo el propio script hace una petición y muestra el código y cuerpo. Finalmente `servidor.close()` libera el puerto.

Tip: en entornos como Termux, elimina las últimas líneas que hacen la petición y el cierre mientras pruebas; así el proceso queda escuchando y puedes abrir `http://localhost:3000` en el navegador.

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
`req.method` indica la acción HTTP (GET, POST, etc.) y `req.url` la parte que sigue al dominio, como `/hola?nombre=Ana`. Usar `new URL` es como separar la dirección completa en calle y número para acceder a la ruta y a los parámetros de búsqueda.

En el código se crea `url = new URL(req.url, "http://localhost")`. Si `url.pathname` es `"/hola"` se extrae `nombre` con `url.searchParams.get("nombre")` y se responde con `res.end("Hola, " + (nombre ?? "mundo"))`. Si la ruta no coincide, se asigna `res.statusCode = 404` y se envía "No encontrado". Después se hacen dos peticiones con `fetch` y se imprimen los resultados.

Error típico: olvidar el `return` después de responder una ruta hace que el flujo continúe y se intente enviar otra respuesta, provocando excepciones.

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
Cuando una API devuelve datos estructurados, lo hace en JSON. Primero hay que convertir el objeto a texto con `JSON.stringify` y luego decir al cliente qué tipo de contenido está recibiendo mediante la cabecera `content-type`.

El ejemplo llama `res.writeHead(200,{"content-type":"application/json"})` para fijar el código 200 y la cabecera. Luego `res.end(JSON.stringify({ temperatura: 21 }))` envía el cuerpo. La petición con `fetch` muestra cómo leer la cabecera y obtener el campo `temperatura` usando `r.json()`.

Tip: siempre establece la cabecera `content-type` antes de `res.end`; si la omites, el cliente puede interpretar el cuerpo como texto plano y fallar al parsear JSON.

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
Los datos de un `POST` pueden llegar en varios fragmentos porque el cuerpo puede ser grande o estar transmitido en streaming. `for await (const trozo of req)` es como ir recogiendo piezas de un rompecabezas hasta completarlo.

En el código se inicializa `texto = ""` y se concatenan los fragmentos. Luego se intenta `JSON.parse(texto)`; si falla, se responde con `res.statusCode = 400` y un mensaje de error. Las pruebas envían dos cuerpos, uno válido y otro roto, y se imprimen los códigos y respuestas.

Error frecuente: asumir que el cuerpo llega completo en una sola lectura. Usa siempre el bucle `for await` o un acumulador similar para asegurarte de recibir todo antes de procesarlo.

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
Responder con `res.end()` envía la respuesta, pero la función sigue ejecutándose. Si no se corta el flujo con `return`, el código puede intentar enviar otra respuesta, lo que lanza una excepción y puede detener todo el servidor.

En el ejemplo, cuando la URL es `"/secreto"` se escribe `res.writeHead(403)` y `res.end("Prohibido")` pero falta `return`. Después el bloque `try` intenta otra respuesta `200` y `"Bienvenida"`, provocando el error de doble envío.

Consejo: siempre coloca `return` justo después de cualquier `res.end()` que finalice la petición, o usa `else` para separar los caminos y evitar respuestas duplicadas.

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
