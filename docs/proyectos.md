# Proyectos guiados

Cada archivo de `proyectos/` es una app que se construye por etapas. Para que aparezca, agrega su nombre a `projects` en la etapa de la ruta que corresponda (`ruta.js`).

Después de cambiar algo:

```bash
npm install
npm run proyectos
```

Comprueba que cada solución pasa los tests de su etapa y de las anteriores, que el código de la etapa anterior no la resuelve ya y que por lo menos la mitad de los tests nuevos fallan antes de empezar. Si todo está bien, escribe `proyectos.js`.

## Formato

````
# Título
dom | Fácil | qué se practica
(o: jsx Componente | Media | qué se practica)

Presentación.

```html       la página (solo dom)
```css        su aspecto; no se muestra
```js red     opcional: una API de práctica, con mockFetch. `espera` es lo que tarda
```js inicio  el código con el que se empieza
```js vista   el JSX de la vista previa (solo jsx)

## Título de la etapa
Explicación.

- Lo que tiene que hacer, punto por punto.
* Pista 1
* Pista 2
* Pista 3
? Lo que comprueba el test
```js
return text("#total");
```
> "5"
! patrón | Mensaje si falta en el código
!no patrón | Mensaje si aparece en el código
```js solución
el código completo de la app hasta esta etapa
```
= Por qué funciona.
````

- Los tests usan la página como una persona, con las funciones de `vista.js`: `click`, `type`, `submit`, `wait`, `text`, `texts`, `has`, `value`, `content`, `mockFetch`, `press` (una tecla), `swipe` (deslizar), `drag` (un trazo por los puntos de un `canvas`), `pixel` (el color de un punto), `attr` y `reload`, que recarga y conserva `localStorage`. En React, además, `render`.
- Lo que un iframe aislado no permite, está simulado y dura lo que dura cada test:
  - `frames(n, ms)` avanza una animación: en los tests, `requestAnimationFrame` corre solo con esta función (o con `wait`), y así da siempre lo mismo. `pendingFrames()` dice cuántos cuadros hay pedidos.
  - `choose(campo, { name, content })` elige archivos y `drop(elemento, …)` los suelta. `await downloaded()` da la última descarga: `{ name, text }`.
  - `location` y `history`, con `back()` y `forward()`. La dirección empieza en `https://mi-app.com/`. Los usan igual el código y los tests.
  - `document.cookie`, con `max-age` y `expires`.
  - `WebSocket`, con `server.last.receive(texto)`, `server.last.sent`, `server.last.cut()`, `server.down` y, para la vista previa, `server.onMessage`.
  - `mockFetch` recibe también las opciones del pedido, y respeta `signal`.
  - `scroll(elemento, y)` mueve el contenido. El ejercicio lleva `visible: true`, para que el navegador lo mida.
- `>` es el resultado esperado, en JSON.
- **No cambies el nombre del archivo ni el orden de las etapas** de un proyecto publicado: el progreso se guarda como `proyecto-<archivo>-<número>`. Las etapas nuevas van al final.
