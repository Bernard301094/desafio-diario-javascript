## Qué está corriendo
Cada programa en marcha es un proceso, con un número: su PID. `ps aux` los muestra todos y `top`, los que más usan el procesador, en vivo (se sale con `q`). `pgrep` busca por nombre. Estos comandos se usan en tu terminal: en la app no hay otros programas corriendo.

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
Ctrl+C corta lo que está al frente. A otro se lo pides con `kill` y su PID: recibe un aviso y puede cerrar bien. `kill -9` lo corta en seco, sin dejarle guardar nada: es el último recurso.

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
Con `&` al final, una orden corre de fondo y la terminal queda libre. `wait` espera a que terminen todas. Así varias cosas lentas se hacen a la vez.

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
`du -sh` dice cuánto ocupa una carpeta y `df -h`, cuánto queda en el disco. Cuando falta lugar, esta tubería muestra qué carpetas ocupan más.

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
