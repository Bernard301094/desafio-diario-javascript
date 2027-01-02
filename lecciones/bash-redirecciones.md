## Dos salidas distintas
Un comando escribe por dos lados: la salida normal (1) y la de errores (2). `>` guarda solo la normal; `2>` guarda los errores. Así un error no se mezcla con tus datos.

```bash proyecto
ls notas.txt nada.txt > ok.txt 2> mal.txt
cat ok.txt
wc -l < mal.txt
```
> notas.txt
> 1

? ¿Por qué `ls nada.txt > salida.txt` igual muestra el error en la pantalla?
+ Porque `>` guarda solo la salida normal
- Porque `salida.txt` no existe | `>` lo crea.
- Porque un error no se puede guardar | Con `2>` sí.
= Los errores van por otro lado, el número 2.

## Descartar lo que no interesa
`/dev/null` es un pozo sin fondo: lo que mandas ahí desaparece. `2> /dev/null` calla los errores que ya esperabas. `&>` manda las dos salidas al mismo lugar, y `2>&1` une la de errores a la normal.

```bash proyecto
cat nada.txt 2> /dev/null || echo "no está"
ls nada.txt > todo.txt 2>&1
wc -l < todo.txt
```
> no está
> 1

?? ¿Qué hace `2>&1`?
+ Manda los errores al mismo lugar que la salida normal
- Borra los errores | Eso lo hace `2> /dev/null`.
- Ejecuta la orden dos veces | Los números son las salidas: 2, errores; 1, normal.
= Se lee «la 2, adonde va la 1». Va después de `>`, cuando la 1 ya apunta al archivo.

## Un archivo como entrada
`<` hace lo contrario: un archivo entra al comando como si lo escribieras. Con tres, `<<<`, lo que entra es un texto.

```bash proyecto
sort < notas.txt
tr a-z A-Z <<< "sin gritar"
```
> actualizar estilos
> revisar pruebas
> revisar pruebas
> subir cambios
> SIN GRITAR

? ¿Qué hace `wc -w <<< "uno dos tres"`?
+ Cuenta las palabras de ese texto
- Busca un archivo llamado «uno dos tres» | Eso sería con un solo `<`.
- Guarda el texto en `wc` | `wc` es un programa: solo lee y cuenta.
= `<<<` ahorra un `echo "..." |` delante.

## Un texto de varias líneas
`<<FIN` toma todas las líneas que siguen, hasta una que diga solo `FIN`. Las variables se reemplazan por su valor. Es la forma cómoda de crear un archivo de configuración.

```bash proyecto
puerto=8080
cat > config.ini <<FIN
[servidor]
puerto=$puerto
FIN
cat config.ini
```
> [servidor]
> puerto=8080

? Con `<<'FIN'`, entre comillas simples, ¿qué cambia?
+ El texto queda tal cual: `$puerto` no se reemplaza
- Nada, son adornos | Las comillas cambian cómo lee Bash todo el bloque.
- El archivo queda entre comillas | Las comillas son de la palabra final, no del texto.
= Usa las comillas cuando guardes código que lleva `$`, como otro guion.

## Guardar y ver a la vez
`tee` guarda en un archivo y además deja pasar el texto. Sirve en el medio de una tubería, o para ver lo que se va guardando. Con `-a` agrega al final, como `>>`.

```bash proyecto
echo "primero" | tee diario.txt
echo "segundo" | tee -a diario.txt
wc -l < diario.txt
```
> primero
> segundo
> 2

? ¿En qué se diferencia `| tee log.txt` de `> log.txt`?
+ `tee` también lo muestra en la pantalla
- `tee` no guarda nada | Guarda lo mismo que muestra.
- `>` es más lento | No es cuestión de velocidad.
= El nombre viene de la letra T: entra por un lado y sale por dos.
