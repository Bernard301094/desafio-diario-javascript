# Bash en la app

Es [just-bash](https://github.com/vercel-labs/just-bash) (Apache-2.0): un intérprete de Bash con unos 80 programas de Linux, escrito en TypeScript, que trabaja sobre archivos en memoria. Funciona sin conexión y nada de lo que se ejecuta toca el teléfono.

| Pieza | Qué hace |
|---|---|
| `scripts/bash.mjs` | Arma `vendor/bash/` al compilar, con tres cambios para la app. Si una versión nueva los mueve, se detiene |
| `bash.js` | Los archivos de partida, lo que al intérprete le falta, los errores explicados y los tests |
| `sugerencias-bash.js` | Colores, sugerencias y sangría en el editor |
| `exercises-bash.js` | Los ejercicios, con dos clases de test (están al principio del archivo) |

`vendor/bash/` no está en el repositorio. Después de clonar: `npm install && npm run bash`.

## Cómo se comporta

- **Cada ejecución empieza de cero**, en una copia nueva de `/proyecto`. La carpeta personal es `/home/compila`.
- **`read`** pregunta en la consola. Por dentro, el guion se vuelve a ejecutar desde el principio con cada respuesta; lo que ya se vio no se repite.
- **Los errores** se muestran como en Linux, en inglés, con una explicación debajo.
- **Se detiene** con 50 000 órdenes o a los 8 segundos.
- `ls`, `tar`, `gzip`, `realpath` y `trap ... EXIT` son propios de la app; `xargs`, `uniq` y `paste`, con pequeños arreglos.
- **No hay**: `select`, otros programas corriendo (`ps`, `kill`, `jobs`), internet (`curl`, `ssh`), editores (`nano`), `bc` ni opciones que preguntan, como `rm -i`. Esos comandos avisan que existen solo en la terminal de verdad.

## Comprobado contra el Bash de verdad

Los ejemplos de las lecciones y las soluciones de los ejercicios se ejecutaron también con GNU Bash 5.2 y dieron lo mismo. Al agregar contenido, conviene hacer lo mismo: lo que se enseña tiene que funcionar en Termux.
