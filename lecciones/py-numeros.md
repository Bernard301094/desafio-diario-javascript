## Enteros y cuentas
El operador `+` suma, `-` resta, `*` multiplica y `/` divide, tal como en la vida real. `**` eleva a potencia y sigue la regla de precedencia: primero potencias, luego multiplicaciones y divisiones, y finalmente sumas y restas. Los paréntesis controlan el orden.

En el ejemplo, `3 ** 2` devuelve 9, `2 + 3 * 4` devuelve 14 porque primero se multiplica 3 por 4, luego se suma 2. Al usar paréntesis, `(2 + 3) * 4` cambia el orden y da 20. `7 / 2` produce 3.5, una división real.

Ten cuidado con la división `/`; siempre devuelve un `float`. Si necesitas una división entera, usa `//`.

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
`//` devuelve la parte entera de una división y `%` devuelve el resto. Juntos te dicen cuántas unidades completas caben y cuántas quedan sin usar, como contar cajas y piezas sobrantes.

El código muestra que 50 // 12 es 4, porque 12 cabe cuatro veces en 50. 50 % 12 es 2, el sobrante. La expresión `10 % 2 == 0` evalúa si 10 es divisible por 2, resultando `True`.

Evita confundir `//` con `/`; el primero no da decimales y el segundo sí.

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
Los números con punto decimal son `float`. La computadora los representa en binario, lo que puede generar pequeñas imprecisiones. `round(n, 2)` ayuda a mostrar solo dos decimales.

Al sumar 0.1 + 0.2 obtienes 0.30000000000000004, pero `round(0.1 + 0.2, 2)` devuelve 0.3. El formato `f"{12.5:.2f}"` también muestra 12.50.

No confundir `round` con la precisión interna; simplemente redondea la salida, no cambia el valor almacenado.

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
`int()` y `float()` convierten cadenas numéricas en valores numéricos, mientras que `str()` hace lo contrario. Si la cadena no representa un número, se lanza `ValueError`.

El ejemplo convierte "23" a entero y suma 1, resultando 24. Convierte "3.5" a float y lo multiplica por 2, dando 7.0. `int(9.99)` redondea hacia abajo a 9. La cadena "7" multiplicada 3 veces produce "777".

Recuerda que `int()` truncará, no redondeará. Si necesitas redondeo, usa `round()` antes de convertir.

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
Un guion bajo `_` separa grupos de dígitos para mayor legibilidad, sin afectar el valor: `1_000_000` es igual a 1000000. Los nombres en mayúsculas indican constantes; Python no las protege, pero es una convención.

El código define `POBLACION = 1_500_000`. Luego asigna `x, y, z = 0, 5, 10` y suma 15. El formato `f"{POBLACION:,}"` inserta comas, mostrando 1,500,000.

Evita usar guiones bajos en nombres de variables que no sean constantes; solo se recomienda para separar miles y mejorar la lectura.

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
