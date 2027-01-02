"use strict";
/* Uso sin conexión. Con internet siempre se pide la versión más nueva y se
   guarda una copia; sin internet se responde con la última copia. Si se agrega
   un archivo a la app, hay que sumarlo a FILES. TypeScript, React, SQLite,
   Java, Prettier y Appwrite (vendor/) no están en la lista por su tamaño: se guardan la primera vez que se usan. */

const CACHE = "desafio-diario-v2";
const FILES = [
  "./", "index.html", "styles.css", "config.js", "app.js", "exercises.js", "exercises-ts.js", "exercises-react.js", "exercises-dom.js", "exercises-html.js", "exercises-web.js", "exercises-fondo.js", "exercises-node.js", "exercises-sql.js", "exercises-oficio.js", "exercises-git.js", "exercises-java.js", "exercises-python.js", "exercises-bash.js", "git.js", "java.js", "java-motor.js", "python.js", "python-motor.js", "bash.js", "terminal.js", "cuaderno.js", "cursos.js", "elegir.js", "conceptos.js", "intro.js", "iconos.js", "ordenar.js", "efectos.js", "vendor/confetti.js", "vendor/motion.js", "exercises-ia.js", "ia-redactor.js", "nodo.js", "bases.js", "consultas.js", "sql-motor.js", "android.js", "errores.js", "variantes.js", "alternativos.js",
  "ruta.js", "lecciones.js", "leccion.js", "memoria.js", "vendor/fsrs.js", "entrenador.js", "recordatorio.js", "proyectos.js", "proyecto.js", "probar.js", "progreso.js", "repaso.js", "nube.js", "resultado.js", "tutor.js", "vida.js", "tipos.js", "pagina.js", "vista.js", "resaltar.js", "referencia.js", "sugerencias-java.js", "sugerencias-bash.js", "sugerencias.js", "seleccion.js", "idioma.js",
  "fuentes/google-sans-flex.woff2", "fuentes/jetbrains-mono.woff2",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  // Solo se borran cachés viejas de esta app: el dominio puede alojar otras.
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("desafio-diario-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Python pesa 33 MB: lo que ya se guardó no se vuelve a pedir. Su lista de paquetes sí, y si
    // cambió se borra lo anterior.
    if (/\/vendor\/python\/.*\.(?:whl|wasm|zip)$/.test(request.url)) {
      const saved = await cache.match(request);
      if (saved) return saved;
    } else if (request.url.endsWith("/vendor/python/pyodide-lock.json")) {
      const [fresh, saved] = [await fetch(request).catch(() => null), await cache.match(request)];
      if (!fresh || !fresh.ok) return saved || Response.error();
      if (saved && await saved.text() !== await fresh.clone().text()) for (const key of await cache.keys()) if (key.url.includes("/vendor/python/")) await cache.delete(key);
      event.waitUntil(cache.put(request, fresh.clone()));
      return fresh;
    }
    try {
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put(request, response.clone()));
      return response;
    } catch (error) {
      const saved = await cache.match(request, { ignoreSearch: true });
      if (saved) return saved;
      throw error;
    }
  })());
});
