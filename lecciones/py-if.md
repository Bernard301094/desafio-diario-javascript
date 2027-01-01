## Un camino u otro
Si la condición se cumple, se ejecuta lo que va con sangría. `else` es lo que pasa si no.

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
`elif` agrega otro caso. Python los prueba en orden y se queda con el primero que se cumple: los demás ni se miran.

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
Si cada condición es independiente, usa varios `if` seguidos. Con `elif` solo se haría una.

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
Un `if` dentro de un `for` trata distinto a algunos elementos. Antes de recorrer, conviene preguntar si la lista tiene algo.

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
Para elegir entre dos valores existe la forma corta: `valor si condición sino otro`. Si la frase se alarga, vuelve al `if` normal.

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
