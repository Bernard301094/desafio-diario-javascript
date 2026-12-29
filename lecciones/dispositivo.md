## Pedir permiso
La ubicación, la cámara o las notificaciones son privadas: el navegador le pregunta a la persona la primera vez. Si dice que no, tu código recibe un error y no puede insistir.

Pide cada permiso cuando haga falta y se entienda para qué, nunca al abrir la página. Además, casi todo esto funciona solo con `https`.

```js fijo
boton.addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition(
    lugar => {
      const { latitude, longitude } = lugar.coords;
      buscarCerca(latitude, longitude);
    },
    error => {
      aviso("Escribe tu ciudad para buscar");
    },
    { timeout: 10_000, maximumAge: 60_000 }
  );
});
```

?? ¿Qué debe hacer la página si la persona no da permiso?
+ Ofrecer otro camino, como escribir la ciudad
- Volver a preguntar hasta que acepte | El navegador ya no muestra la pregunta: responde que no por su cuenta.
- Cerrarse, porque sin ubicación no sirve | Casi siempre se puede hacer lo mismo con un dato escrito.
= El segundo parámetro es la función para el error. Quien la olvida deja a la persona esperando para siempre.

## Distancia entre dos lugares
La ubicación llega como latitud y longitud, en grados. Para saber qué está más cerca hay que tener en cuenta que la Tierra es una esfera. Esta cuenta se llama fórmula del haversine.

```js
const RADIO = 6371; // km
const rad = grados => grados * Math.PI / 180;

function distancia(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) *
    Math.sin(dLon / 2) ** 2;
  return 2 * RADIO * Math.asin(Math.sqrt(h));
}

const lima = { lat: -12.05, lon: -77.04 };
const quito = { lat: -0.18, lon: -78.47 };
console.log(Math.round(distancia(lima, quito)));
```
> 1329

? Quieres mostrar la tienda más cercana. ¿Qué haces con las distancias?
+ Las calculas todas y te quedas con la menor
- Comparas solo la latitud | Dos lugares con la misma latitud pueden estar en continentes distintos.
- Pides la ubicación una vez por tienda | Tu ubicación es la misma: alcanza con pedirla una vez.
= Para una lista corta, recorrerla entera es instantáneo.

## Copiar y compartir
`navigator.clipboard.writeText` copia un texto. `navigator.share` abre el menú de compartir del teléfono, con las apps instaladas.

No todos los navegadores tienen los dos: pregunta antes de usarlos. Y solo funcionan como respuesta a un toque.

```js fijo
async function compartir(titulo, url) {
  if (navigator.share) {
    await navigator.share({ title: titulo, url });
    return;
  }
  await navigator.clipboard.writeText(url);
  aviso("Enlace copiado");
}
```

?? ¿Para qué está el `if (navigator.share)`?
+ Para copiar el enlace donde no existe el menú de compartir
- Para saber si la persona quiere compartir | Eso lo decide después, en el menú.
- Para pedir permiso | No es un permiso: comprueba si la función existe.
= Se pregunta por la función, no por el nombre del navegador: así sigue funcionando cuando otros la agreguen.

## Sonido y video
`audio` y `video` se manejan con `play()` y `pause()`. Avisan con eventos como `timeupdate`, mientras avanza, y `ended`, al terminar.

Los navegadores no dejan que una página suene sola: `play()` devuelve una promesa que se rechaza si nadie tocó nada.

```js fijo
const video = document.querySelector("video");

boton.addEventListener("click", () => {
  if (video.paused) video.play();
  else video.pause();
});

video.addEventListener("timeupdate", () => {
  const parte = video.currentTime / video.duration;
  barra.style.width = parte * 100 + "%";
});
```

? Una página llama a `audio.play()` al cargar y no se oye nada. ¿Por qué?
+ El navegador bloquea el sonido hasta que la persona toca algo
- Falta esperar a que cargue la página | Aunque esté cargada, hace falta un toque.
- `play` solo funciona con videos | Es igual en los dos.
= Un video sin sonido, con `muted`, sí puede empezar solo.

## Error típico: no saber si hay conexión
`navigator.onLine` dice si hay una red, no si internet funciona. Puedes estar conectado a un wifi que no lleva a ningún lado.

Úsalo para avisar rápido que no hay red, pero trata cada pedido como algo que puede fallar.

```js fijo
window.addEventListener("offline", () => {
  aviso("Sin conexión. Se guardará al volver.");
});
window.addEventListener("online", () => {
  enviarPendientes();
});
```

? `navigator.onLine` es `true` y `fetch` falla. ¿Es posible?
+ Sí: hay una red, pero no llega a internet o el servidor no responde
- No, son contradictorios | Miran cosas distintas: la red cercana y el camino completo.
- Solo si el código tiene un error | Pasa con el código perfecto, por ejemplo en un ascensor.
= El único modo de saber si un pedido llega es hacerlo.
