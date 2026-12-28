## Una clase es un molde
Una clase dice qué sabe y qué hace cada objeto: sus campos y sus métodos. Con `new` creas los que quieras, y cada uno tiene sus propios datos.

Estos métodos no son `static`: trabajan con el objeto sobre el que los llamas.

```java
class Caja {
  String producto;
  int unidades;

  void vender(int cuantas) {
    unidades = unidades - cuantas;
  }
}

Caja a = new Caja();
a.producto = "Pan";
a.unidades = 10;
Caja b = new Caja();

a.vender(3);
System.out.println(a.unidades);
System.out.println(b.unidades);
```
> 7
> 0

?? ¿Por qué `b.unidades` es 0, si nadie le dio un valor?
+ Los campos empiezan en 0, `false` o `null`
- Porque `a` y `b` comparten los campos | Cada objeto tiene los suyos: a `a` le quedan 7.
- Es un error que Java esconde | Es la regla, solo para los campos. Las variables de un método no tienen valor inicial.
= `b.producto` vale `null`: si le pides `length()`, falla.

## El constructor
Un constructor se llama igual que la clase y no tiene tipo de vuelta. Corre con `new`, y sirve para que ningún objeto nazca a medias.

`this.unidades` es el campo; `unidades`, lo que llegó.

```java
class Caja {
  String producto;
  int unidades;

  Caja(String producto, int unidades) {
    this.producto = producto;
    this.unidades = unidades;
  }

  Caja(String producto) {
    this(producto, 1);
  }
}

System.out.println(new Caja("Pan", 5).unidades);
System.out.println(new Caja("Miel").unidades);
```
> 5
> 1

? Con esa clase, ¿funciona `new Caja()`?
+ No: hay que darle por lo menos el producto
- Sí, siempre hay un constructor vacío | Java lo agrega solo si no escribiste ninguno.
- Sí, con los campos en `null` | No compila.
= `this(…)` llama a otro constructor de la misma clase, para no repetir.

## Dos variables, un objeto
Asignar un objeto no lo copia. Las dos variables llegan al mismo, y lo que cambias por una se ve por la otra.

Cuando ninguna variable llega a un objeto, Java libera su memoria sola.

```java
class Punto {
  int x;
  Punto(int x) { this.x = x; }
}

Punto a = new Punto(1);
Punto b = a;
b.x = 50;
System.out.println(a.x);
System.out.println(a == b);
System.out.println(a == new Punto(50));
```
> 50
> true
> false

? ¿Cuántos objetos quedan en uso después de `a = new Punto(3);`?
+ Dos: el nuevo, y el que sigue teniendo `b`
- Uno: el nuevo | `b` todavía llega al primero.
- Tres | El que se creó en el último `println` no lo guardó nadie.
= A eso se le llama recolector de basura: libera lo que ya no se puede alcanzar.

## Que un objeto sepa mostrarse
Al imprimir un objeto, Java llama a su `toString`. Si no escribes uno, muestra la clase y un código que no sirve.

`@Override` avisa que reemplazas un método que ya existía. Si te equivocas en el nombre, no compila.

```java
class Caja {
  String producto = "Pan";
  int unidades = 7;

  @Override
  public String toString() {
    return producto + " x" + unidades;
  }
}

Caja caja = new Caja();
System.out.println(caja);
System.out.println("Hay " + caja);
```
> Pan x7
> Hay Pan x7

? ¿Para qué sirve escribir `@Override`?
+ Para que el compilador revise que de verdad reemplaza a otro
- Sin eso no funciona | Funciona igual; se pierde la comprobación.
- Para que sea más rápido | No cambia cómo se ejecuta.
= Si escribes `tostring` con `@Override`, te avisa. Sin él, seguirías viendo el código raro.

## Error típico: todo static
Si `unidades` fuera `static`, habría una sola para todas las cajas. `static` es de la clase; sin él, de cada objeto.

Desde `main`, que es `static`, no hay ningún objeto: por eso aparece «non-static … cannot be referenced from a static context».

```java
class Contador {
  static int creados = 0;
  int numero;

  Contador() {
    creados++;
    numero = creados;
  }
}

Contador a = new Contador();
Contador b = new Contador();
System.out.println(a.numero + " " + b.numero);
System.out.println(Contador.creados);
```
> 1 2
> 2

? Java te dice que `total()` no es `static` y no la puedes llamar desde `main`. ¿Qué haces?
+ Creo un objeto y la llamo sobre él
- Le pongo `static` a todo hasta que compile | Se pierde la razón de tener objetos: todos compartirían los datos.
- La copio dentro de `main` | Duplicas código para esquivar el mensaje.
= `static` va bien para lo que no depende de ningún objeto, como `Math.max`.
