# Appwrite, Vercel y Android

Con las variables de entorno, la app pide iniciar sesión y no muestra nada más hasta entrar. Sin ellas no hay cuenta ni pantalla de acceso, y el progreso se guarda solo en cada dispositivo.

La pantalla de acceso oculta la app, pero los ejercicios son archivos públicos del sitio. Lo que está protegido de verdad es el progreso: cada persona solo puede leer sus filas.

## 1. Proyecto y acceso

1. Crea un proyecto en [Appwrite Cloud](https://cloud.appwrite.io) y copia de **Overview** el **API Endpoint** (incluye la región, por ejemplo `https://fra.cloud.appwrite.io/v1`) y el **Project ID**.
2. En **Auth → Settings**, deja activado **Email OTP**. Los demás métodos se pueden desactivar.

## 2. Plataformas (CORS)

En la consola actual están en **Overview → Connect → Apps → Web**; antes se llamaban *Platforms*.

| Tipo | Hostname | Para qué |
|---|---|---|
| Web | `TU-PROYECTO.vercel.app` | La versión publicada. Solo el dominio, sin `https://` ni `/` |
| Web | `localhost` | **El APK de Capacitor** (su origen es `https://localhost`) y las pruebas en tu equipo |
| Web | tu dominio propio | Solo si agregas uno en Vercel |

El APK es una página web dentro de Android y usa el SDK web, así que lo que lo autoriza es la plataforma **Web** `localhost`. Registrar además una plataforma **Android** con `com.bernard.desafiodiario` no hace falta mientras no se use el SDK nativo.

Si cambias `server.hostname` en `capacitor.config.json`, registra ese nombre en lugar de `localhost`.

## 3. Base de datos

Se puede crear sola: agrega a `.env` una API key con los permisos `databases.read`, `databases.write`, `tables.read`, `tables.write`, `columns.read`, `columns.write`, `indexes.read` e `indexes.write`, y ejecuta:

```bash
npm install
npm run tablas
```

Después borra la clave de `.env` y de la consola. Si prefieres crearla a mano, los nombres deben ser **exactamente** estos. Appwrite llama ahora *tablas*, *columnas* y *filas* a las colecciones, atributos y documentos.

**Base de datos:** ID `desafio`.

**En las tres tablas:**

- Permisos de la tabla: rol **Users** (All users), solo **Create**. Nada más: ni Read, ni Update, ni Delete.
- **Row security** activada. La app da a cada fila permisos de lectura, cambio y borrado solo para su dueño.
- Índice `por_usuario`, tipo *Key*, columna `userId`, orden ASC.

Solo son obligatorias (*Required*) las columnas que lo indican. Ninguna es *Array* ni lleva valor por defecto.

### Tabla `perfil` (una fila por persona)

| Columna | Tipo | Tamaño | Obligatoria |
|---|---|---|---|
| `userId` | Varchar | 36 | Sí |
| `ejecuciones` | Integer | | No |
| `temas` | Mediumtext | | No |
| `logros` | Mediumtext | | No |
| `editadoEn` | Datetime | | No |

### Tabla `desafios` (una fila por día)

| Columna | Tipo | Tamaño | Obligatoria |
|---|---|---|---|
| `userId` | Varchar | 36 | Sí |
| `fecha` | Varchar | 10 | Sí |
| `ejercicioId` | Varchar | 64 | No |
| `completado` | Boolean | | No |
| `titulo` | Varchar | 200 | No |
| `codigo` | Mediumtext | | No |
| `pistas` | Integer | | No |
| `editadoEn` | Datetime | | No |

### Tabla `ejercicios` (una fila por ejercicio)

| Columna | Tipo | Tamaño | Obligatoria |
|---|---|---|---|
| `userId` | Varchar | 36 | Sí |
| `ejercicioId` | Varchar | 64 | Sí |
| `resueltoEl` | Varchar | 10 | No |
| `sinPistas` | Boolean | | No |
| `primerIntento` | Boolean | | No |
| `dominado` | Boolean | | No |
| `ejecuciones` | Integer | | No |
| `codigo` | Mediumtext | | No |
| `pistas` | Integer | | No |
| `repasoEl` | Varchar | 10 | No |
| `repasoPaso` | Integer | | No |
| `repasoCodigo` | Mediumtext | | No |
| `repasoPistas` | Integer | | No |
| `repasoEjecuciones` | Integer | | No |
| `editadoEn` | Datetime | | No |

`fecha`, `resueltoEl` y `repasoEl` son texto (`AAAA-MM-DD`) a propósito: son días del calendario de São Paulo y, como fecha con hora, podrían correrse un día.

## 4. Variables de entorno

| Variable | Valor | Vercel | `.env` local |
|---|---|---|---|
| `APPWRITE_ENDPOINT` | El API Endpoint de tu consola, terminado en `/v1` | Sí | Sí |
| `APPWRITE_PROJECT_ID` | El Project ID | Sí | Sí |
| `APPWRITE_DATABASE_ID` | `desafio` (se puede omitir) | Opcional | Opcional |
| `APPWRITE_TUTOR_ID` | `tutor`, si activas el [tutor con IA](ia.md) | Opcional | Opcional |
| `APPWRITE_API_KEY` | Clave secreta, solo para `npm run tablas` y `npm run tutor` | **Nunca** | Solo mientras creas las tablas |

Las cuatro primeras son públicas: viajan dentro de la app. Lo que protege los datos son los permisos de las filas.

**Vercel:** *Settings → Environment Variables*, para *Production* (y *Preview* si la usas). Se leen al compilar, así que después de cambiarlas hay que volver a desplegar. `vercel.json` ya indica el comando y la carpeta de salida.

**En tu equipo:** `cp .env.example .env` y completa los valores. `.env` está en `.gitignore`.

## 5. APK con Capacitor

Requiere Node 22 o superior y el SDK de Android (Android Studio).

```bash
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
npm run build            # debe decir: dist/ lista. Appwrite: …
npx cap add android      # solo la primera vez
npm run android          # compila la web y la copia al proyecto Android
cd android && ./gradlew assembleDebug
```

El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

Los valores de `.env` se incluyen al ejecutar `npm run build`, no al compilar con Gradle: después de cambiar `.env` o la app, repite `npm run android` antes de generar otro APK. Para comprobarlos, mira `android/app/src/main/assets/public/config.js`.

## Si algo falla

| Mensaje en la app | Causa probable |
|---|---|
| No pide iniciar sesión ni aparece **Cuenta** | Se compiló sin las variables |
| «no se pudo conectar» o «no reconoce esta dirección» | Falta registrar ese hostname como plataforma web |
| «Falta crear en Appwrite…» | El ID de la base o de una tabla no coincide |
| «Unknown attribute» o «Missing required attribute» | Una columna falta o tiene otro nombre |
| No llega el código | Revisa el correo no deseado y que Email OTP esté activado |
