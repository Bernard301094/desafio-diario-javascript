# Fábrica de desafíos

Cada lunes, GitHub crea ejercicios con IA de los conceptos que menos tienen, los comprueba ejecutándolos y deja los que pasan en un pull request. Así «Hoy» repasa sin repetir. Nada llega a la app hasta que lo apruebas.

## Ponerla en marcha

Se hace una vez, con [GitHub CLI](https://cli.github.com):

```bash
R=Bernard301094/desafio-diario-javascript
gh secret set GROQ_API_KEY -R $R          # pide la clave y no la muestra
gh secret set OPENROUTER_API_KEY -R $R
# Permite que la fábrica abra pull requests
gh api -X PUT repos/$R/actions/permissions/workflow -f default_workflow_permissions=read -F can_approve_pull_request_reviews=true
```

Para no esperar al lunes: `gh workflow run desafios.yml -R $R -f cantidad=3`, o en la web, *Actions → Desafíos nuevos → Run workflow*. Con `-f lenguaje=sql` son todos de ese lenguaje: `js`, `ts`, `sql`, `java`, `html` o `css`.

## Aprobar un lote

1. Abre el pull request y lee cada ejercicio: enunciado, solución, tests y resultado de los controles.
2. Si uno no te convence, comenta `/quitar nombre-del-ejercicio`. Solo funciona para el dueño del repositorio.
3. Toca **Merge pull request**. Vercel lo publica.

Los ejercicios empiezan a salir tres semanas después, un lunes, para que todos los dispositivos los tengan. En «Hoy» aparecen cuando ya viste todos sus conceptos. En **Practicar** aparecen ese mismo día, en *Desafíos nuevos*. Mientras haya un lote sin aprobar no se crea otro.

Si uno ya publicado sale mal, agrégale `"retirado": "AAAA-MM-DD"` con una fecha futura. No lo borres: cambiaría el desafío de días pasados.

## Qué hace

| Paso | Archivo | Claves | Ejecuta código de la IA |
|---|---|---|---|
| Decide cuántos hacen falta y sobre qué | `planificar.mjs` | | |
| Pide los ejercicios y sus resoluciones a ciegas | `generar.mjs` | Sí | No |
| Los comprueba | `comprobar.mjs` | No | Sí |
| Corrige los que fallaron, una vez | `generar.mjs --reparar` | Sí | No |
| Escribe `exercises-ia.js` y el pull request | `proponer.mjs` | No | No |

Se eligen los conceptos con menos de cinco ejercicios (`npm run conceptos -- --todo` los muestra), empezando por los que menos tienen y con dos por lenguaje como máximo. Cada lote busca hasta siete ejercicios y pide el doble de candidatos.

## Qué lenguajes

Hace ejercicios de los lenguajes en los que un resultado se puede comprobar sin confiar en los tests que escriba la IA. Lo propio de cada uno está en `lenguajes.mjs`.

| Lenguaje | De dónde sale lo esperado |
|---|---|
| JavaScript y TypeScript | Lo escribe la IA y tiene que coincidir con lo que da la solución. En TypeScript, además, hay pruebas de tipos: unas que compilan y otras que no |
| SQL | De ejecutar la solución con los datos de la práctica y con otros que tienen que cambiar el resultado |
| Java | De lo que imprime la solución |
| HTML y CSS | La IA solo dice qué mirar (un selector y un dato). El test se arma aquí y el valor sale de la solución |

React, Node, Git y el DOM necesitan tests escritos a medida, igual que algunos conceptos de los demás: grid, `:hover`, crear tablas, transacciones, archivos o hilos. Esos se siguen escribiendo a mano; la lista está en `planificar.mjs`.

## Qué modelos usa

Groq hace casi todo, porque responde enseguida. OpenRouter gratis queda de respaldo: suele rechazar los pedidos (HTTP 429) cuando hay mucha gente, así que a los cinco fallos seguidos se deja de usar en esa etapa. Con una clave de Groq alcanza.

Si a una respuesta le falta una parte, se pide la corrección en el momento. Lo que solo se ve al ejecutar tiene dos rondas de reparación.

Para ver qué pasó con cada candidato: `gh run view NÚMERO -R $R --log | grep -E "Z +(·|✓|✗|~|[?] )"`.

## Los controles

Un candidato se descarta, o vuelve a la IA con el error exacto, si:

- la solución no pasa sus tests tres veces, o el código inicial sí los pasa;
- en SQL, `ORDER BY` deja empates, una columna calculada no tiene nombre, un juego de datos no cambia el resultado, sobra una parte de la consulta o la solución no usa el concepto que dice practicar;
- en HTML y CSS, un valor cambia con el ancho de la pantalla; en Java, el código inicial no compila o se imprime un objeto sin `toString`;
- la resuelve la solución de un ejercicio que ya existe, o el enunciado o la solución se parecen demasiado a los de otro;
- otros dos modelos, que solo ven el enunciado, no lo resuelven, o coinciden entre sí en un resultado distinto. En difíciles basta con uno. Al menos uno tiene que ser de otra familia que quien lo creó;
- los tests no notan más del 15 % de los errores introducidos en la solución. Entre ellos está quitar condiciones enteras, una línea de CSS o una etiqueta de HTML. No cuentan los cambios que dan siempre el mismo resultado;
- una regla no se puede incumplir como dice el enunciado;
- las dos primeras pistas revelan código, el texto no es español neutro, hay emojis o signos difíciles de escribir en el celular, o la solución usa fechas, azar, archivos o red.

Lo que no comprueba nadie más que tú: si el ejercicio es interesante, si la dificultad es justa y si las pistas ayudan.

Los de JavaScript traen hasta dos **errores frecuentes**, ya ejecutados. Si alguien obtiene ese mismo resultado, la app le muestra una pregunta sin usar IA ni conexión.

## Si algo falla

| Qué ves | Causa probable |
|---|---|
| «Ningún proveedor de IA disponible» | Faltan los secretos o una clave venció |
| «GitHub Actions is not permitted to create or approve pull requests» | Falta el último comando de la puesta en marcha |
| Terminó sin pull request | Ningún candidato pasó, o ya todos los conceptos tienen bastantes. El resumen de la ejecución explica cada descarte |
| «HTTP 429» de Groq muchas veces | Se terminó el límite gratuito del día, que también usa el tutor. Prueba otro día |
| Dejó de ejecutarse los lunes | GitHub pausa los horarios tras 60 días sin actividad: actívalo en *Actions* |
