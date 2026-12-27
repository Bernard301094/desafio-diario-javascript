# Fábrica de desafíos

Cada lunes, GitHub crea ejercicios con IA, los comprueba ejecutándolos y deja los que pasan en un pull request. Nada llega a la app hasta que lo apruebas.

## Ponerla en marcha

Se hace una vez, con [GitHub CLI](https://cli.github.com):

```bash
R=Bernard301094/desafio-diario-javascript
gh secret set GROQ_API_KEY -R $R          # pide la clave y no la muestra
gh secret set OPENROUTER_API_KEY -R $R
# Permite que la fábrica abra pull requests
gh api -X PUT repos/$R/actions/permissions/workflow -f default_workflow_permissions=read -F can_approve_pull_request_reviews=true
```

Para no esperar al lunes: `gh workflow run desafios.yml -R $R -f cantidad=3`, o en la web, *Actions → Desafíos nuevos → Run workflow*.

## Aprobar un lote

1. Abre el pull request y lee cada ejercicio: enunciado, solución, tests y resultado de los controles.
2. Si uno no te convence, comenta `/quitar nombre-del-ejercicio`. Solo funciona para el dueño del repositorio.
3. Toca **Merge pull request**. Vercel lo publica.

Los ejercicios entran en la rotación tres semanas después, un lunes, para que todos los dispositivos los tengan. En **Practicar** aparecen ese mismo día, en *Desafíos nuevos*. Mientras haya un lote sin aprobar no se crea otro.

Si uno ya publicado sale mal, agrégale `"retirado": "AAAA-MM-DD"` con una fecha futura. No lo borres: cambiaría el desafío de días pasados.

## Qué hace

| Paso | Archivo | Claves | Ejecuta código de la IA |
|---|---|---|---|
| Decide cuántos hacen falta y sobre qué | `planificar.mjs` | | |
| Pide los ejercicios y sus resoluciones a ciegas | `generar.mjs` | Sí | No |
| Los comprueba | `comprobar.mjs` | No | Sí |
| Corrige los que fallaron, una vez | `generar.mjs --reparar` | Sí | No |
| Escribe `exercises-ia.js` y el pull request | `proponer.mjs` | No | No |

Se piden los necesarios para tener cinco semanas de estrenos, con un máximo de siete, y el doble de candidatos.

## Los controles

Un candidato se descarta, o vuelve a la IA con el error exacto, si:

- la solución no pasa sus tests tres veces, o el código inicial sí los pasa;
- la resuelve la solución de un ejercicio que ya existe, o el enunciado se parece demasiado a otro;
- otros dos modelos, que solo ven el enunciado, no lo resuelven, o coinciden entre sí en un resultado distinto. En difíciles alcanza con uno;
- los tests no notan más del 15 % de los errores introducidos en la solución. Entre ellos está quitar condiciones enteras. No cuentan los cambios que dan siempre el mismo resultado;
- una regla no se puede incumplir como dice el enunciado;
- las dos primeras pistas revelan código, el texto no es español neutro, hay emojis o signos difíciles de escribir en el celular, o la solución usa fechas, azar o red.

Lo que no comprueba nadie más que tú: si el ejercicio es interesante, si la dificultad es justa y si las pistas ayudan.

Cada ejercicio trae hasta dos **errores frecuentes**, ya ejecutados. Si alguien obtiene ese mismo resultado, la app le muestra una pregunta sin usar IA ni conexión.

## Si algo falla

| Qué ves | Causa probable |
|---|---|
| «Ningún proveedor de IA disponible» | Faltan los secretos o una clave venció |
| «GitHub Actions is not permitted to create or approve pull requests» | Falta el último comando de la puesta en marcha |
| Terminó sin pull request | Ningún candidato pasó, o no hacían falta. El resumen de la ejecución explica cada descarte |
| Dejó de ejecutarse los lunes | GitHub pausa los horarios tras 60 días sin actividad: actívalo en *Actions* |
