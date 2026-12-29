# App de Android (APK)

El APK es la misma app, empaquetada con Capacitor 8 y conectada al mismo proyecto de Appwrite: usas tu cuenta y ves el mismo progreso que en la web. Se compila en GitHub Actions; no hace falta Android Studio.

## Crear el APK

En Termux:

```bash
gh api repos/Bernard301094/desafio-diario-javascript/contents/scripts/crear-apk.sh -H "Accept: application/vnd.github.raw" > ~/crear-apk.sh && bash ~/crear-apk.sh
```

La primera vez crea la clave de firma, la guarda como secretos del repositorio (`APK_CLAVE` y `APK_CONTRASENA`), compila y deja `compila-1.N.apk` en Descargas, con el número de la versión. Las siguientes, solo compila y descarga.

Después de esa primera vez, cada cambio de la app en `main` publica un APK nuevo en [Releases](https://github.com/Bernard301094/desafio-diario-javascript/releases/latest).

## Qué se actualiza solo

| Cambio | En la web | En el APK |
|---|---|---|
| Progreso | Al momento | Al momento |
| Desafíos semanales aprobados | Al publicar | La app los pide cada 12 horas y los muestra al abrirla de nuevo |
| Cualquier otro cambio de la app | Al publicar | Avisa que hay una versión nueva, con el botón **Descargar** en Progreso |

El APK nuevo se instala encima y conserva todo.

## La clave de firma

Android solo acepta una actualización firmada con la misma clave que la app instalada.

- Hay una copia en `~/clave-apk` de Termux. Guarda otra en un lugar privado; nunca en el repositorio.
- GitHub la usa para compilar, pero no permite leerla.
- Si se pierden las dos, hay que desinstalar la app e instalar una firmada con otra clave. El progreso vuelve al iniciar sesión.

## Qué hay dentro

- `capacitor.config.json`: nombre, identificador y origen (`https://localhost`, registrado en Appwrite como plataforma web `localhost`).
- `scripts/android.mjs`: crea la carpeta `android/` en cada compilación. Lo propio de esta app (icono, colores, arranque) está en `scripts/android/`.
- `android.js`: botón «atrás», color de las barras del sistema, desafíos nuevos y aviso de versión.
- `.github/workflows/apk.yml`: compila, firma y publica.
- `scripts/android/TextoPlugin.java` y `seleccion.js`: el menú de cortar, copiar y pegar. El primero evita el de Android y ejecuta sus acciones; el segundo lo dibuja con el estilo de la app.

Ninguna API key viaja en el APK: solo los datos públicos de Appwrite. El tutor funciona igual que en la web, a través de la función de Appwrite.

## Recordatorio diario

Se activa en **Progreso → Recordatorio**. Son avisos del propio teléfono, sin servidor: la app programa los próximos días con el título de cada desafío, y los renueva al abrirse, al cerrarse y al completar el del día. Si completas el desafío en la página web, el teléfono no se entera hasta que abras la app. Tras tres semanas sin abrirla, deja de avisar.

Android puede retrasar un aviso unos minutos para ahorrar batería. En Samsung, si no llegan, revisa que la app no esté en **Ajustes → Batería → Límites de uso en segundo plano**.

## Compilar en un equipo

Con Node 22, Java 21 y el SDK de Android, y los datos de Appwrite en `.env`:

```bash
npm ci
npm run android
cd android && ./gradlew assembleDebug
```
