## Enteros y cuentas
`+`, `-`, `*` y `/` hacen lo que esperas. `**` es la potencia. Primero van las potencias, después multiplicar y dividir, y al final sumar y restar; los paréntesis mandan sobre todo.

```python
print(3 ** 2)
print(2 + 3 * 4)
print((2 + 3) * 4)
print(7 / 2)
```
> 9
> 14
> 20
> 3.5

? ¿Qué imprime?
```python
print(8 / 2)
```
+ `4.0`
- `4` | La división con `/` siempre da un número con decimales.
- `4,0` | Python usa punto, no coma.
= Si necesitas un entero, usa `//`.

## Partes enteras y restos
`//` divide y se queda con la parte entera. `%` da lo que sobra. Juntos responden cuántas cajas completas salen y cuántas piezas quedan sueltas.

```python
piezas = 50
print(piezas // 12)
print(piezas % 12)
print(10 % 2 == 0)
```
> 4
> 2
> True

? ¿Cómo sabes si `n` es impar?
+ `n % 2 == 1`
- `n / 2 == 1` | Eso solo es cierto para el 2.
- `n // 2 == 1` | Da cierto para 2 y para 3.
= Un impar siempre deja 1 al dividirlo entre 2.

## Decimales que sorprenden
Los números con punto son `float`. La computadora los guarda en binario, y algunos no caben exactos. `round(n, 2)` redondea a dos decimales para mostrarlos.

```python
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
print(f"{12.5:.2f}")
```
> 0.30000000000000004
> 0.3
> 12.50

? Trabajas con dinero. ¿Qué es lo más seguro?
+ Guardar los centavos como enteros
- Redondear solo al final | Los errores pequeños se van sumando antes.
- Usar más decimales | El problema no es la cantidad de decimales.
= También existe `decimal.Decimal`, que cuenta como en papel.

## Convertir entre tipos
`int()` y `float()` convierten un texto en número; `str()` hace lo contrario. Si el texto no es un número, dan `ValueError`.

```python
edad = int("23")
print(edad + 1)
print(float("3.5") * 2)
print(int(9.99))
print("7" * 3)
```
> 24
> 7.0
> 9
> 777

? ¿Qué imprime?
```python
print("2" + "3")
```
+ `23`
- `5` | Son textos: `+` los une, no los suma.
- `2 3` | `+` no agrega espacios.
= Para sumar: `int("2") + int("3")`.

## Constantes y números largos
Un guion bajo separa los miles sin cambiar el valor: `1_000_000`. Si un valor no debería cambiar, se escribe en mayúsculas: es un acuerdo, Python no lo impide. Y puedes dar valor a varios nombres a la vez.

```python
POBLACION = 1_500_000
x, y, z = 0, 5, 10
print(POBLACION)
print(x + y + z)
print(f"{POBLACION:,}")
```
> 1500000
> 15
> 1,500,000

? Ves `MAX_INTENTOS = 3`. ¿Qué te dice el nombre?
+ Que no hay que cambiarlo en el resto del programa
- Que Python da error si lo cambias | Lo permite: las mayúsculas son un aviso.
- Que es un texto | El nombre no dice el tipo.
= Si un día son 5 intentos, lo cambias en un solo lugar.
