## Pedir permiso
Pensar en la ubicación como una llave privada. El navegador actúa como un portero que solo abre la puerta si el usuario dice sí. Nunca insistas si la respuesta es negativa, porque eso genera frustración y bloqueos futuros.

En el código, `boton.addEventListener` espera un clic para llamar a `navigator.geolocation.getCurrentPosition`. Si funciona, extrae `latitude` y `longitude` para buscar cerca. Si falla, el segundo argumento muestra un aviso pidiendo la ciudad manualmente.

Recuerda que esto solo funciona con HTTPS. Un error común es pedir el permiso al cargar la página en vez de cuando el usuario interactúa, lo cual puede ser denegado automáticamente por el navegador.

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
La Tierra es redonda, así que no puedes usar una regla plana para medir distancias largas. La fórmula del haversine convierte las coordenadas en un arco sobre la esfera, dándote la distancia real en kilómetros.

La función `distancia` toma dos objetos con `lat` y `lon`. Convierte los grados a radianes con `rad`, calcula la diferencia y usa trigonometría. Al final, multiplica por el radio terrestre para obtener el valor en kilómetros, como el ejemplo entre Lima y Quito.

No intentes restar directamente las latitudes y longitudes como si fueran ejes cartesianos. Siempre usa la fórmula completa o una librería, porque en distancias cortas el error es pequeño, pero en distancias largas es enorme.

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
Compartir es como pasar un papel a un amigo. El navegador ofrece el menú nativo del teléfono, que es más seguro y fácil de usar que copiar y pegar manualmente. Si no hay menú, copiar el enlace es el plan B.

La función `compartir` primero pregunta si `navigator.share` existe. Si sí, lo usa con `await`. Si no, usa `navigator.clipboard.writeText` para copiar la URL y muestra un aviso. Esto asegura que el código no rompa en navegadores antiguos.

Estas funciones solo funcionan si el usuario toca un botón. Si intentas copiar o compartir al cargar la página, el navegador bloqueará la acción por seguridad. Siempre espera un evento de interacción.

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
El audio y video son como un semáforo: `play()` es verde y `pause()` es rojo. El navegador no quiere que suene algo sin permiso, así que solo permite reproducir si el usuario hizo clic en algo.

El código selecciona el elemento `video` y alterna entre `play()` y `pause()` según el estado `paused`. El evento `timeupdate` actualiza la barra de progreso calculando la proporción entre `currentTime` y `duration`.

No asumas que `play()` siempre funciona. A veces devuelve una promesa que se rechaza si no hubo interacción previa. Maneja ese error para no dejar la interfaz congelada o con un mensaje de consola ruidoso.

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
Estar conectado a una red no significa que haya internet. Es como tener un teléfono sin señal: el aparato está encendido, pero no llega a ningún lado. `navigator.onLine` solo dice si hay una red activa.

El código escucha los eventos `offline` y `online`. Cuando se pierde la red, avisa al usuario que se guardará todo. Cuando vuelve, llama a `enviarPendientes` para reintentar las acciones que fallaron antes.

No confíes solo en `navigator.onLine` para saber si tus peticiones HTTP funcionan. Una red puede estar activa pero sin acceso a internet. Siempre maneja los errores de red en cada petición individual.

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
