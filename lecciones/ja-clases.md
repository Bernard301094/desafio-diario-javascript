## Una clase es un molde
Piensa en una clase como el plano de una casa: define las habitaciones y puertas, pero no es la casa en sí. Cuando usas new, construyes una casa real. Cada objeto creado tiene sus propios datos, aunque siga el mismo diseño.

En el código, la clase Caja tiene campos producto y unidades. Creamos dos objetos, a y b. Al llamar a.vender(3), solo se modifica el objeto a. El objeto b sigue intacto con sus valores iniciales, demostrando que cada instancia es independiente.

Evita asumir que los métodos cambian todos los objetos a la vez. Recuerda que los métodos no estáticos actúan sobre el objeto específico que los invoca, no sobre la clase completa.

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
El constructor es la receta de preparación que se ejecuta automáticamente al crear un objeto. Garantiza que el objeto nazca completo y funcional, sin datos vacíos o en estado confuso.

Aquí vemos dos constructores. El primero asigna valores a producto y unidades usando this para distinguir el campo del parámetro. El segundo constructor llama al primero con this(producto, 1), reutilizando la lógica para asignar un valor por defecto si no se indica la cantidad.

Un error común es olvidar this cuando el nombre del parámetro es igual al del campo. Sin this, estarías asignando el valor al parámetro local en lugar de guardarlo en el objeto.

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
Asignar un objeto a otra variable no crea una copia, sino un segundo nombre para la misma cosa. Es como poner dos etiquetas en la misma caja; si abres una, ves el mismo contenido.

En el ejemplo, b apunta al mismo objeto que a. Al cambiar b.x a 50, a.x también cambia porque son la misma referencia en memoria. La comparación a == b devuelve true porque comparten dirección, mientras que a == new Punto(50) es false por ser objetos distintos.

No confundas la igualdad de valores con la de referencias. Dos objetos pueden tener los mismos datos pero ser distintos en memoria, y una asignación simple nunca clona el contenido.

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
Por defecto, Java imprime una dirección de memoria difícil de leer. Al definir toString, le dices al programa cómo describir el objeto en texto plano, haciendo la depuración y la salida mucho más legibles.

El método toString en la clase Caja devuelve una cadena que combina producto y unidades. Al imprimir caja directamente o concatenarlo con texto, Java llama automáticamente a este método y muestra Pan x7 en lugar de una referencia técnica.

Siempre usa la anotación @Override al redefinir métodos de la clase padre. Esto ayuda al compilador a detectar errores de escritura en el nombre del método, evitando bugs silenciosos.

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
La palabra static indica que un dato pertenece a la clase en sí, no a cada objeto individual. Es como un contador global de producción: hay uno solo para todas las instancias, no uno por cada unidad fabricada.

En Contador, creados es estático y se incrementa en cada constructor. Al crear a y b, ambos comparten la misma variable creados, por lo que a.numero es 1 y b.numero es 2. Accedemos al total vía Contador.creados, no a través de una instancia.

Recuerda que desde métodos estáticos como main no puedes acceder a variables no estáticas directamente, porque no existe ningún objeto específico en ese contexto. Usa siempre el nombre de la clase para acceder a miembros estáticos.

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
