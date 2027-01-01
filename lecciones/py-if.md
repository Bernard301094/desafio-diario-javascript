## Un camino u otro
Imagina una encrucijada: si cumples un requisito, tomas un camino; si no, tomas el otro. En Python, `if` evalúa una condición y `else` define qué hacer cuando esa condición no se cumple.

En el ejemplo, `edad` vale 17. Como 17 no es mayor o igual a 18, se salta el bloque `if` y se ejecuta `else`. El programa imprime que no puedes votar y calcula que te faltan 1 año.

Recuerda que la sangría es obligatoria para indicar qué código pertenece a cada bloque. Un error común es olvidar los dos puntos al final de la línea `if` o `else`.

```python
edad = 17
if edad >= 18:
    print("Puedes votar.")
else:
    print("Todavía no puedes votar.")
    print("Te faltan", 18 - edad)
```
> Todavía no puedes votar.
> Te faltan 1

? ¿Cuándo se ejecuta un `if` sin `else` que no se cumple?
+ Nunca: se sigue con lo que hay después
- Una vez, para avisar | No hace nada.
- Da un error | El `else` es opcional.
= Usa `else` solo si hay algo que hacer en el otro caso.

## Varios casos
Cuando hay más de dos opciones, `elif` permite encadenar condiciones. Python las revisa en orden y, al encontrar la primera que es verdadera, ejecuta su bloque e ignora el resto.

Con `edad` en 12, la primera condición `edad < 4` es falsa. La segunda, `edad < 18`, es verdadera, así que `precio` se asigna a 5. Las condiciones siguientes no se evalúan.

El orden de las condiciones importa mucho. Si pones `edad < 65` antes que `edad < 18`, el programa podría asignar el precio incorrecto a un niño pequeño.

```python
edad = 12
if edad < 4:
    precio = 0
elif edad < 18:
    precio = 5
elif edad < 65:
    precio = 10
else:
    precio = 5
print(f"La entrada cuesta {precio}")
```
> La entrada cuesta 5

? ¿Qué imprime?
```python
n = 95
if n > 50:
    print("bien")
elif n > 90:
    print("excelente")
```
+ `bien`
- `excelente` | La primera condición ya se cumplió: no se mira la segunda.
- `bien, excelente` | Se ejecuta un solo bloque.
= Pon primero la condición más exigente.

## Cuando pueden cumplirse varias
A veces varias condiciones pueden ser verdaderas al mismo tiempo. Si usas `elif`, solo se ejecuta la primera. Si quieres que se evalúen todas independientemente, usa varios `if` seguidos.

La lista `extras` tiene queso y ajo. El primer `if` detecta el queso y lo imprime. El segundo `if` busca jamón y no encuentra nada. El tercer `if` detecta el ajo y también lo imprime.

No confundas `elif` con `if` independiente. Si necesitas que varias acciones ocurran simultáneamente porque varias condiciones se cumplen, evita usar `elif` entre ellas.

```python
extras = ["queso", "ajo"]
if "queso" in extras:
    print("Agrego queso")
if "jamón" in extras:
    print("Agrego jamón")
if "ajo" in extras:
    print("Agrego ajo")
```
> Agrego queso
> Agrego ajo

? Un pedido puede llevar varios extras. ¿Qué usas?
+ Varios `if`
- `if` con `elif` | Solo agregaría el primero que encuentre.
- Un solo `if` con `and` | Pediría que estén todos.
= `elif` es para casos que se excluyen entre sí.

## Decidir mientras recorres
Puedes tomar decisiones mientras recorres una lista. Un `if` dentro de un `for` permite tratar cada elemento de forma distinta. Antes de iniciar, conviene verificar que la lista no esté vacía.

El código verifica que `pedido` no esté vacío. Luego recorre cada `extra`. Si el extra está en `hay`, imprime que va. Si no, imprime que no queda. Así, queso se acepta y piña se rechaza.

Si intentas recorrer una lista vacía sin comprobarla antes, el bucle simplemente no se ejecuta. Usar `if pedido:` es una buena práctica para manejar casos donde no hay elementos.

```python
hay = ["queso", "ajo", "atún"]
pedido = ["queso", "piña"]
if pedido:
    for extra in pedido:
        if extra in hay:
            print(f"Va {extra}.")
        else:
            print(f"No queda {extra}.")
else:
    print("¿Pizza sin nada?")
```
> Va queso.
> No queda piña.

? ¿Para qué sirve el `if pedido:` del principio?
+ Para el caso de que la lista esté vacía
- Para evitar un error en el `for` | Recorrer una lista vacía no falla: no hace nada.
- Para contar los extras | Solo pregunta si hay alguno.
= Sin él, un pedido vacío no mostraría nada.

## Un if en una línea
Para elegir entre dos valores simples, existe una forma compacta: `valor si condición sino otro`. Es útil para asignaciones rápidas, pero si la lógica es compleja, es mejor usar un `if` normal.

Aquí, `cantidad` es 1. La condición `cantidad == 1` es verdadera, por lo que `palabra` toma el valor "día". Si fuera 2, tomaría "días". El resultado final es "1 día".

No abuses de esta forma si la condición es muy larga o difícil de leer. La legibilidad es clave; si la frase se vuelve confusa, vuelve a la estructura de líneas separadas con `if` y `else`.

```python
cantidad = 1
palabra = "día" if cantidad == 1 else "días"
print(f"{cantidad} {palabra}")
```
> 1 día

? ¿Qué imprime?
```python
n = 0
print("hay" if n else "vacío")
```
+ `vacío`
- `hay` | El 0 vale como falso.
- `0` | Se imprime uno de los dos textos.
= Es una expresión: puedes guardarla, imprimirla o devolverla.
