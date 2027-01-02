## Órdenes en un archivo
Un guion agrupa instrucciones tal como lo harías al teclear línea a línea, pero guardado en un archivo. Piensa en una lista de pasos para armar un mueble: cada paso está escrito y se sigue en orden. El símbolo `#` marca comentarios, que el intérprete ignora, igual que notas al margen en un manual.

El ejemplo usa `cat > resumen.sh <<'FIN' … FIN` para crear el archivo `resumen.sh` con tres líneas: un comentario, un `echo` y un `wc -l` que cuenta líneas del archivo `logs/app.log`. Luego `bash resumen.sh` lo ejecuta, mostrando la palabra “Líneas:” y el número 6, que corresponde al conteo real del archivo.

```bash proyecto
cat > resumen.sh <<'FIN'
# Cuenta lo que hay en el registro
echo "Líneas:"
wc -l < logs/app.log
FIN
bash resumen.sh
```
> Líneas:
> 6

? ¿Qué es un guion de Bash?
+ Un archivo de texto con órdenes, que se ejecutan de arriba abajo
- Un programa compilado | No se compila: Bash lo lee y lo ejecuta.
- Un archivo que tiene que terminar en `.sh` | La terminación es solo una costumbre, para reconocerlo.
= Si sabes usar la terminal, ya sabes escribir un guion.

## La primera línea
La primera línea `#!/usr/bin/env bash` indica al sistema cuál programa debe interpretar el guion, similar a una etiqueta que dice “este documento es de tipo X”. Con `chmod +x` le das permiso de ejecución, de modo que el archivo se comporta como cualquier otro comando.

En el ejemplo se escribe esa línea y un `echo` dentro de `hola.sh`. Después `chmod +x hola.sh` lo marca como ejecutable y `./hola.sh` lo lanza, produciendo la salida “Hola desde un guion”. Así el guion se ejecuta sin necesidad de anteponer `bash`.

```bash proyecto
printf '%s\n' '#!/usr/bin/env bash' \
  'echo "Hola desde un guion"' > hola.sh
chmod +x hola.sh
./hola.sh
```
> Hola desde un guion

? ¿Para qué sirve `#!/usr/bin/env bash`?
+ Para que el sistema sepa que lo tiene que ejecutar con Bash
- Es un comentario sin efecto | Para Bash sí, pero el sistema lee esa primera línea.
- Para dar permiso de ejecución | Eso lo hace `chmod +x`.
= Un guion de Python empezaría con `#!/usr/bin/env python3`.

## Recibir datos
Los argumentos son los valores que colocas después del nombre del guion, como si le pasaras datos a una función. `$1` representa el primer argumento, `$2` el segundo, y `$#` indica cuántos hay en total. Usar comillas alrededor protege los valores que contienen espacios, evitando que se dividan en varios argumentos.

El guion `saludo.sh` contiene dos `echo`. El primero muestra `$1` y `$2` dentro de un mensaje; el segundo muestra `$#`. Cuando se llama con `bash saludo.sh Ana 3` la salida muestra “Hola, Ana. Tienes 3 mensajes.” y “Recibí 2 datos”. Con `"Ana Ruiz"` el nombre con espacio se mantiene intacto, produciendo la salida correspondiente.

```bash proyecto
cat > saludo.sh <<'FIN'
echo "Hola, $1. Tienes $2 mensajes."
echo "Recibí $# datos"
FIN
bash saludo.sh Ana 3
bash saludo.sh "Ana Ruiz" 1
```
> Hola, Ana. Tienes 3 mensajes.
> Recibí 2 datos
> Hola, Ana Ruiz. Tienes 1 mensajes.
> Recibí 2 datos

? En `bash copia.sh foto.jpg fotos`, ¿qué es `$2`?
+ `fotos`
- `foto.jpg` | Ese es `$1`.
- `copia.sh` | El nombre del guion es `$0`.
= Se cuentan después del nombre del guion, empezando en 1.

## Todos a la vez
`"$@"` representa la lista completa de argumentos, manteniendo cada uno como una unidad independiente, lo que permite iterar sobre ellos sin perder los espacios internos. El comando `shift` descarta el primer argumento, desplazando los restantes una posición hacia la izquierda, útil cuando el primero tiene un significado especial y el resto forman una colección.

En `avisa.sh` se guarda el primer argumento en la variable `quien`, luego `shift` elimina ese valor y deja que `$@` contenga solo los elementos restantes. El script imprime “Para Leo:” y luego, mediante `printf -- '- %s\n' "$@"`, lista cada argumento en una línea separada, resultando en “- pan negro” y “- leche”.

```bash proyecto
cat > avisa.sh <<'FIN'
quien="$1"
shift
echo "Para $quien:"
printf -- '- %s\n' "$@"
FIN
bash avisa.sh Leo "pan negro" leche
```
> Para Leo:
> - pan negro
> - leche

?? ¿Por qué `"$@"` va entre comillas?
+ Para que `pan negro` siga siendo un solo dato
- Para que se junten todos en uno | Eso hace `"$*"`. Con `"$@"` siguen separados.
- Porque el `@` es un signo especial | Funciona sin comillas, pero parte los que tienen espacios.
= Sin comillas, saldrían «pan» y «negro» en líneas distintas.
