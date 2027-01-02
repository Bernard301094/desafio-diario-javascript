## Dos salidas distintas
Imagina que un comando tiene dos bocas: una para la información útil y otra para los avisos de fallo. La primera se llama salida estándar y la segunda, salida de errores. Separarlas es clave para que un mensaje de advertencia no se mezcle con tus resultados finales.

En el ejemplo, `ls` busca dos archivos. El resultado correcto va a `ok.txt` gracias a `>`, mientras que el error por el archivo inexistente va a `mal.txt` gracias a `2>`. Al leer `ok.txt` ves solo `notas.txt`, y al contar líneas en `mal.txt` obtienes 1, confirmando que el error se guardó por separado.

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
A veces los errores son esperados y solo ensucian la pantalla. Para eso existe `/dev/null`, un dispositivo especial que actúa como un pozo sin fondo: cualquier dato que le envíes desaparece para siempre sin ocupar espacio en el disco.

El primer comando usa `2> /dev/null` para ocultar el error de `cat` y mostrar "no está" gracias a `||`. El segundo usa `2>&1` para enviar tanto la salida normal como la de errores a `todo.txt`. Al final, `wc -l` confirma que ese archivo tiene 1 línea, que corresponde al mensaje de error capturado.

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
Hasta ahora hemos visto cómo guardar resultados, pero también puedes hacer lo contrario: usar un archivo como si fuera el teclado. El símbolo `<` indica que el comando debe leer su información desde un archivo específico en lugar de esperar que escribas algo.

En el primer caso, `sort` lee `notas.txt` y ordena sus líneas alfabéticamente. En el segundo, `<<<` permite pasar un texto directo sin crear un archivo temporal. El comando `tr` convierte las minúsculas a mayúsculas, transformando "sin gritar" en "SIN GRITAR".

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
Para crear archivos de configuración con varias líneas, escribir cada línea con `echo` es tedioso. Los delimitadores permiten pegar un bloque de texto completo. El comando lee todo lo que sigue hasta encontrar una línea con la palabra clave que definiste.

Aquí se define `puerto=8080` y luego se usa `cat > config.ini <<FIN`. Todo lo que está entre `<<FIN` y la línea final `FIN` se guarda en el archivo. La variable `$puerto` se reemplaza automáticamente por su valor, por lo que al leer `config.ini` verás `puerto=8080` dentro de la sección `[servidor]`.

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
A veces quieres guardar un resultado en un archivo, pero también verlo en la pantalla al mismo tiempo. La herramienta `tee` funciona como un desviador de tubería: copia el flujo de datos y lo envía a dos destinos a la vez, el archivo y la salida estándar.

El primer `echo` envía "primero" a `diario.txt` y lo muestra en pantalla. El segundo usa `tee -a` para agregar "segundo" al final del archivo sin borrar lo anterior. Al contar las líneas de `diario.txt` con `wc -l`, el resultado es 2, demostrando que ambas líneas se guardaron correctamente.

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
