## Qué está corriendo
Cada proceso en ejecución tiene un número único, el PID, que sirve como etiqueta para identificarlo. Con `ps aux` ves todos los procesos activos y con `top` observas en tiempo real los que más CPU consumen; `pgrep` te permite buscar por nombre. En la práctica, ejecutar `ps aux | grep node` muestra los procesos que contienen la palabra node, y `pgrep -l node` lista sus nombres y PIDs.

En el ejemplo, la salida muestra dos líneas: la primera con el usuario, PID y detalles del proceso `node servidor.js`, y la segunda con el PID y el nombre `node`. Así puedes identificar rápidamente el proceso que buscas y su número.

```bash fijo
ps aux | grep node
pgrep -l node
```
> u0_a312  8421  2.1  1.4  node servidor.js
> 8421 node

? ¿Qué es el PID?
+ El número que identifica a un programa en marcha
- El puerto que usa | Un programa puede no usar ninguno.
- Cuánta memoria ocupa | Eso es otra columna de `ps`.
= Con ese número le puedes pedir que termine.

## Cerrar un programa
Cuando un proceso está en primer plano, `Ctrl+C` envía una señal de interrupción que suele terminarlo de forma limpia. Si el proceso está en segundo plano o no responde, `kill` con su PID envía la señal por defecto (SIGTERM), permitiendo que el proceso cierre correctamente. `kill -9` envía SIGKILL, forzando su terminación inmediata sin guardado. El comando `pkill -f servidor.js` busca procesos cuyo comando contenga `servidor.js` y los termina.

En el ejemplo, `kill 8421` envía SIGTERM al proceso 8421, `kill -9 8421` lo fuerza a cerrar, y `pkill -f servidor.js` busca y termina cualquier proceso cuyo comando incluya `servidor.js`.

```bash fijo
kill 8421
kill -9 8421
pkill -f servidor.js
```

? ¿Por qué probar `kill` antes que `kill -9`?
+ Porque así el programa puede guardar y cerrar bien
- Porque `-9` necesita ser administrador | Los dos funcionan con tus propios programas.
- Porque `kill` es más rápido | Puede tardar más: espera a que termine lo suyo.
= `-9` es desenchufar; `kill` es pedir por favor.

## Seguir mientras trabaja
Al añadir `&` al final de una orden, ésta se ejecuta en segundo plano, liberando la terminal para otras tareas. El comando `wait` bloquea la ejecución del script hasta que todos los procesos en segundo plano finalicen, asegurando que las tareas se completen antes de continuar.

El ejemplo ejecuta `sleep 0.1 && echo "copia lista" &`, que duerme 0.1 segundos y luego imprime "copia lista" en segundo plano. `wait` espera a que termine, y finalmente `echo "sigo"` muestra "sigo" después de que la orden de fondo haya terminado.

```bash proyecto
sleep 0.1 && echo "copia lista" &
wait
echo "sigo"
```
> copia lista
> sigo

? ¿Para qué sirve `wait` en un guion?
+ Para no seguir hasta que termine lo que quedó de fondo
- Para hacer una pausa de un segundo | Eso es `sleep 1`.
- Para pedir un dato | Eso es `read`.
= Sin `wait`, el guion puede terminar antes que su trabajo.

## Cuánto espacio queda
`du -sh` muestra el tamaño total de una carpeta en formato legible, mientras que `df -h` indica el espacio disponible en cada sistema de archivos. La tubería `du -sh ~/* | sort -hr | head -n 5` ordena las subcarpetas del directorio home por tamaño y muestra las cinco más grandes.

En la salida, `df -h ~` muestra que el disco donde está tu carpeta personal tiene 107 G, con 81 G usados y 26 G libres. `du -sh ~/Descargas` indica que la carpeta Descargas ocupa 3.2 G. El comando de tubería lista las cinco carpetas más grandes dentro de home, ayudándote a identificar dónde se acumula el espacio.

```bash fijo
df -h ~
du -sh ~/Descargas
du -sh ~/* | sort -hr | head -n 5
```
> /dev/fuse  107G  81G  26G  76%  /storage
> 3.2G  /home/ana/Descargas

? ¿Cuál dice cuánto ocupa la carpeta `fotos`?
+ `du -sh fotos`
- `df -h fotos` | Da el espacio libre del disco donde está.
- `ls -l fotos` | Muestra cada archivo, sin el total de la carpeta.
= `du` es *disk usage*, lo usado; `df`, *disk free*, lo libre.
