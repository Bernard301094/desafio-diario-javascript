# Tutor con IA

Cuando el código falla, el botón **Pregúntale al tutor** devuelve una pregunta sobre ese código, nunca la solución. Con el ejercicio resuelto, **Revisar mi código** señala un acierto, una mejora y la complejidad. Es opcional: sin configurarlo, sin conexión o sin cuota, la app queda con sus tres pistas de siempre.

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

4. **Vercel:** agrega `APPWRITE_TUTOR_ID` con el valor `tutor` y vuelve a publicar. Para el APK, el mismo valor en `.env` antes de compilar.
5. Elimina la API key de Appwrite y borra las tres claves de `.env`.

`npm run tutor` se puede repetir. Hazlo si cambias a mano los ejercicios, porque la función lleva su propia copia. Los que agrega la [fábrica de desafíos](fabrica.md) los lee sola del repositorio.

## Variables de la función

Están en la consola, en *Functions → Tutor → Settings*. Después de cambiarlas hay que volver a desplegar.

| Variable | Normal | Para qué |
|---|---|---|
| `MODELOS` | Los elige `npm run tutor` | Orden de prueba: `groq:nombre,openrouter:nombre` |
| `AYUDAS_POR_DIA` | 10 | Por persona. La app limita además a 3 por ejercicio |
| `REVISIONES_POR_DIA` | 5 | Revisiones de código por persona |
| `TOPE_DIARIO` | 400 | Pedidos de toda la app en un día. Las revisiones se cortan al 70 % |
| `IA_ACTIVA` | | `0` apaga el tutor sin publicar otra versión |
| `GROQ_API_KEY`, `OPENROUTER_API_KEY` | | Secretas |
| `BASE_DATOS` | `desafio` | ID de la base de datos |
| `CATALOGO_URL` | El `exercises-ia.js` publicado en `main` | Los ejercicios nuevos de cada semana |

## Qué se envía y qué se guarda

- Se envían el código, el enunciado, el primer test que falla y las pistas ya vistas. Nunca el correo ni la solución. La app pide permiso la primera vez.
- `ia_uso`: cuántas ayudas usó cada persona por día y qué modelos están en pausa.
- `ia_cache`: las respuestas, durante 30 días, con una huella del código en lugar del código.
- Los registros de la función guardan ejercicio, modelo, tokens y duración.

Las dos tablas no tienen permisos para usuarios: solo las usa la función.

## Contra los spoilers

`filtro.mjs` compara cada respuesta con la solución real. La descarta si copia una línea, si repite su estructura con otros nombres o si trae código nuevo. No reconoce una solución explicada con palabras; eso depende de las instrucciones de `prompt.mjs`.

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
| «El tutor todavía no conoce este ejercicio» | Hay que repetir `npm run tutor` |
| `npm run tutor` descarta todos los modelos de OpenRouter | Falta el permiso de privacidad del paso 1 |
