## Órdenes en un archivo
Un guion es un archivo con las mismas órdenes que escribirías a mano, una debajo de otra. Se ejecuta con `bash nombre.sh`. Lo que va después de `#` es un comentario.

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
`#!/usr/bin/env bash` dice con qué programa se ejecuta. Con esa línea y `chmod +x`, el guion se usa como un comando más: `./resumen.sh`.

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
Lo que escribes después del nombre son los argumentos. Dentro del guion, `$1` es el primero, `$2` el segundo y `$#`, cuántos son. Ponlos entre comillas, por si traen espacios.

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
`"$@"` son todos los argumentos, cada uno por separado. `shift` descarta el primero: `$2` pasa a ser `$1`. Sirve cuando el primero es especial y los demás, una lista.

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
