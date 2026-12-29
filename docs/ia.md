# Tutor con IA

**Preguntar al tutor** está en todos los ejercicios y proyectos, falle o no el código. Avanza de a un paso: una pista (la línea o el concepto), una pregunta que guía y, si sigues sin verlo, un ejemplo mínimo de otro problema. Nunca da la solución. Con el ejercicio resuelto, **Revisar mi código** señala un acierto y una mejora. Es opcional: sin configurarlo, sin conexión o sin cuota, la app queda con sus tres pistas de siempre.

La respuesta la prepara una Appwrite Function (`funciones/tutor`), que pregunta a Groq y, si no puede, a OpenRouter. Las claves viven solo ahí.

## Ponerlo en marcha

1. **Claves de IA.** Crea una en [Groq](https://console.groq.com/keys) y otra en [OpenRouter](https://openrouter.ai/settings/keys). Alcanza con una; con las dos hay respaldo. En OpenRouter, los modelos `:free` pueden exigir que permitas el uso de tus datos en [Settings → Privacy](https://openrouter.ai/settings/privacy).
2. **API key de Appwrite**, temporal, con todos los permisos de *Databases* y de *Functions*.
3. Con las tres en `.env` (ver `.env.example`):

   ```bash
   npm install
   npm run tablas   # agrega ia_uso e ia_cache; lo que ya existe no se toca
   npm run tutor    # prueba los modelos y publica la función
   ```

4. **Vercel:** agrega `APPWRITE_TUTOR_ID` con el valor `tutor` y vuelve a publicar. El APK ya lo lleva en `.github/workflows/apk.yml`.
5. Elimina la API key de Appwrite y borra las tres claves de `.env`.

### Que se actualice solo

La función lleva su propia copia de los ejercicios escritos a mano. Para no repetir `npm run tutor` con cada cambio, `.github/workflows/tutor.yml` la publica cuando cambian. Usa los secretos `GROQ_API_KEY` y `OPENROUTER_API_KEY` de la [fábrica de desafíos](fabrica.md) y uno más, que se guarda una sola vez:

1. En la consola de Appwrite, crea una API key **solo** con `functions.read` y `functions.write`.
2. Guárdala con `gh secret set APPWRITE_API_KEY`: la pide sin mostrarla.
3. Lánzalo con `gh workflow run tutor.yml`, o espera al próximo cambio.

Trátala como una contraseña: quien la tenga puede cambiar la función del tutor y, a través de ella, llegar a los datos guardados. GitHub la oculta y no se la da a los *pull requests* de otras personas. Para retirarla, elimínala en Appwrite: el tutor sigue funcionando y solo deja de actualizarse.

También puedes seguir publicándolo a mano con `npm run tutor`. Los que agrega la [fábrica de desafíos](fabrica.md) los lee sola del repositorio.

## Variables de la función

Están en la consola, en *Functions → Tutor → Settings*. Después de cambiarlas hay que volver a desplegar.

| Variable | Normal | Para qué |
|---|---|---|
| `MODELOS` | Los elige `npm run tutor` | Orden de prueba: `groq:nombre,openrouter:nombre` |
| `AYUDAS_POR_DIA` | 30 | Por persona. La app limita además a 5 por ejercicio |
| `REVISIONES_POR_DIA` | 10 | Revisiones de código por persona |
| `TOPE_DIARIO` | 400 | Pedidos de toda la app en un día. Las revisiones se cortan al 70 % |
| `IA_ACTIVA` | | `0` apaga el tutor sin publicar otra versión |
| `GROQ_API_KEY`, `OPENROUTER_API_KEY` | | Secretas |
| `BASE_DATOS` | `desafio` | ID de la base de datos |
| `CATALOGO_URL` | El `exercises-ia.js` publicado en `main` | Los ejercicios nuevos de cada semana |

## Qué se envía y qué se guarda

- La app envía el código, tu duda, el primer test que falla y las dos últimas ayudas. La función agrega el enunciado y las pistas ya vistas. Nunca se envían el correo ni la solución. La app pide permiso la primera vez.
- `ia_uso`: cuántas ayudas usó cada persona por día y qué modelos están en pausa.
- `ia_cache`: las respuestas, durante 30 días, con una huella del código en lugar del código.
- Los registros de la función guardan ejercicio, modelo, tokens y duración.

Las dos tablas no tienen permisos para usuarios: solo las usa la función.

## Contra los spoilers

`filtro.mjs` compara cada respuesta con la solución real. La descarta si copia una línea, si repite su estructura con otros nombres o si trae código nuevo, y la pide otra vez, una sola. El ejemplo del tercer paso puede llevar código, pero si se parece a la solución se quita. No reconoce una solución explicada con palabras; eso depende de las instrucciones de `prompt.mjs`.

En las revisiones no hay nada que ocultar, pero la IA se puede equivocar: si propone otra versión, la app la ejecuta y solo la muestra si pasa los tests y las reglas.

## Revisar los ejercicios

```bash
npm install --no-save playwright-core
npm run verificar                        # todos, con el motor de la app
npm run verificar -- mcd rango           # solo algunos
npm run errores                          # vuelve a generar errores.js
node scripts/ia/calendario.mjs HEAD~1    # ningún día publicado cambia de desafío
```

GitHub hace lo mismo en cada cambio (`.github/workflows/pruebas.yml`).

Reglas para agregar ejercicios: siempre al final, con `since` en el futuro. Los que salgan mal no se borran: se marcan con `retirado: "AAAA-MM-DD"`.

## Si algo falla

| Qué ves | Causa probable |
|---|---|
| No aparece el botón | Falta `APPWRITE_TUTOR_ID` en Vercel o no se volvió a publicar |
| «El tutor no está disponible ahora» siempre | Mira *Functions → Tutor → Executions*: dice qué modelo falló y por qué |
| «El tutor todavía no conoce este ejercicio» | Mira en GitHub, *Actions → Publicar el tutor*, o repite `npm run tutor` |
| «El tutor todavía se está actualizando» | La app ya es la nueva y la función no. Espera a que termine *Publicar el tutor* |
| `npm run tutor` descarta todos los modelos de OpenRouter | Falta el permiso de privacidad del paso 1 |
