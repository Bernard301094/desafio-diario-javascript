## Un componente que se pinta solo
El método `paintComponent` es como el lienzo de un artista: el sistema decide cuándo limpiarlo y volver a pintar, por eso no lo llamas tú directamente. La primera línea `super.paintComponent(g)` borra el dibujo anterior, dejando el fondo listo para el nuevo trazo.

En el ejemplo se crea `class Lienzo extends JPanel` y dentro de `paintComponent` se pinta un óvalo naranja y el texto “Hola”. Cada vez que Java necesite refrescar la ventana, ejecutará ese código y verá el óvalo y la palabra en la posición indicada.

Consejo: nunca pongas lógica pesada o cambios de estado dentro de `paintComponent`; solo dibuja. Si necesitas actualizar datos, hazlo fuera y llama a `repaint()`.

```java fijo
class Lienzo extends JPanel {
  @Override
  protected void paintComponent(Graphics g) {
    super.paintComponent(g);
    g.setColor(Color.ORANGE);
    g.fillOval(20, 20, 80, 80);
    g.setColor(Color.BLACK);
    g.drawString("Hola", 45, 65);
  }
}
```

? ¿Dónde está el punto 0, 0?
+ Arriba a la izquierda del componente
- Abajo a la izquierda | Eso es en matemáticas. En las pantallas, `y` crece hacia abajo.
- En el centro | Hay que calcularlo: `getWidth() / 2`.
= Es igual que en el canvas de la web.

## Pedir que se vuelva a dibujar
Cuando algo cambia, como el puntaje, no dibujas inmediatamente; llamas a `repaint()`. Ese método solo marca que el componente necesita ser repintado y Java lo hará cuando pueda, agrupando varios avisos en un solo dibujo para mayor eficiencia.

En `Contador` se declara `puntos`. El método `sumar()` incrementa `puntos` y llama a `repaint()`. Luego `paintComponent` muestra el texto "Puntos: X" usando el valor actual. Cada llamada a `sumar` provocará una actualización visual sin dibujar directamente allí.

Error común: intentar dibujar dentro de `sumar` o cualquier otro método; el dibujo siempre debe quedar en `paintComponent`. Usa `repaint()` para notificar el cambio y deja que Swing maneje el resto.

```java fijo
class Contador extends JPanel {
  private int puntos = 0;

  void sumar() {
    puntos++;
    repaint();
  }

  @Override
  protected void paintComponent(Graphics g) {
    super.paintComponent(g);
    g.drawString("Puntos: " + puntos, 20, 30);
  }
}
```

? ¿Por qué no se dibuja directamente en `sumar`?
+ Lo dibujado se perdería la próxima vez que Java pinte el componente
- Porque `sumar` no puede usar colores | El problema no son los colores: es quién manda sobre el dibujo.
- Porque sería más lento | Sería más rápido, pero desaparecería.
= Los datos son lo que dura; el dibujo se rehace a partir de ellos. React trabaja igual.

## Acomodar los componentes
Los `LayoutManager` organizan los componentes como si fueran organizadores de una mesa: `FlowLayout` los alinea en fila, `BorderLayout` tiene cinco zonas (NORTH, SOUTH, EAST, WEST, CENTER) y `BoxLayout` los apila vertical u horizontalmente.

En el código se crea `var botones = new JPanel(new FlowLayout())` y se añaden dos `JButton`. Después se crea `var ventana = new JFrame("Notas")` y se coloca un `JTextArea` en el centro y el panel de botones en la zona sur usando `BorderLayout.SOUTH`. Finalmente `ventana.pack()` ajusta el tamaño.

Tip: si un layout no te da la posición exacta que deseas, anida paneles con diferentes managers. Evita mezclar componentes sin contenedores, pues el layout por defecto puede colocar cosas en lugares inesperados.

```java fijo
var botones = new JPanel(new FlowLayout());
botones.add(new JButton("Guardar"));
botones.add(new JButton("Cancelar"));

var ventana = new JFrame("Notas");
ventana.add(new JTextArea(), BorderLayout.CENTER);
ventana.add(botones, BorderLayout.SOUTH);
ventana.pack();
```

?? Agrandas la ventana. ¿Quién ocupa el espacio nuevo?
+ El área de texto, porque el centro se lleva lo que sobra
- Los dos botones | El sur solo toma el alto que necesita.
- Se reparte en partes iguales | Eso haría `GridLayout`.
= Es la receta de casi todas las ventanas: lo importante al centro y las acciones abajo.

## Calcular antes de pintar
Separar los cálculos del dibujo permite probar la lógica sin abrir una ventana. Piensa en ello como preparar los datos de una tabla antes de imprimirla; el método devuelve una lista de objetos que describen cada barra del gráfico.

El método `barras` recibe una lista de valores y el tamaño del área, calcula el valor máximo, la anchura de cada barra y su altura proporcional, creando objetos `Barra` con coordenadas y dimensiones. Al final devuelve la lista lista para dibujar.

Consejo: escribe pruebas unitarias para `barras`. Como no depende de la UI, puedes verificar que para datos `[3,6]` y dimensiones `100x60` produce las coordenadas esperadas. Así detectas errores de cálculo antes de que afecten el dibujo.

```java
record Barra(int x, int y, int ancho, int alto) {}

static List<Barra> barras(
    List<Integer> datos, int ancho, int alto) {
  int mayor = Collections.max(datos);
  int cada = ancho / datos.size();
  List<Barra> lista = new ArrayList<>();
  for (int i = 0; i < datos.size(); i++) {
    int largo = datos.get(i) * alto / mayor;
    lista.add(new Barra(
      i * cada, alto - largo, cada - 4, largo));
  }
  return lista;
}

barras(List.of(3, 6), 100, 60)
  .forEach(System.out::println);
```
> Barra[x=0, y=30, ancho=46, alto=30]
> Barra[x=50, y=0, ancho=46, alto=60]

?? ¿Por qué se multiplica antes de dividir en `datos.get(i) * alto / mayor`?
+ Son enteros: `3 / 6` daría 0 y la barra desaparecería
- Porque la multiplicación va siempre primero | Tienen la misma prioridad: van de izquierda a derecha.
- Para que el número sea más grande | El resultado sería el mismo con decimales.
= `paintComponent` queda en una línea: recorrer la lista y llamar a `fillRect`.

## Animar sin congelar
`Timer` de Swing es como un metrónomo que dispara eventos cada cierto intervalo en el mismo hilo que la UI, evitando bloquear la pantalla. Cada tick actualiza la posición de la pelota y llama a `repaint()`, manteniendo la animación fluida.

En el ejemplo se crea `Timer reloj = new Timer(16, e -> { pelota.avanzar(16); lienzo.repaint(); });` y se inicia con `reloj.start()`. Un botón `pausa` detiene el timer con `reloj.stop()`, congelando la animación sin afectar la respuesta de la ventana.

Error típico: usar `Thread.sleep` dentro del hilo de la UI. Eso congela toda la interfaz. Siempre usa `Timer` o hilos separados para tareas que requieran esperas.

```java fijo
Timer reloj = new Timer(16, e -> {
  pelota.avanzar(16);
  lienzo.repaint();
});
reloj.start();

pausa.addActionListener(e -> reloj.stop());
```

? Un botón descarga un archivo de 200 MB y la ventana se congela. ¿Qué falta?
+ Hacer la descarga en otro hilo y mostrar el resultado con `SwingUtilities.invokeLater`
- Un `Timer` más rápido | Corre en el mismo hilo, que está ocupado.
- Llamar a `repaint()` más seguido | Solo avisa: nadie puede dibujar mientras ese hilo descarga.
= Igual que en la web: el hilo que dibuja no se ocupa con trabajo largo.

## Error típico: cambiar datos al pintar
Pintar debe ser solo lectura; mover objetos dentro de `paintComponent` hace que el movimiento dependa del número de repintados, lo que varía según la actividad del usuario y puede acelerar o detener la animación.

En el código se muestra `@Override protected void paintComponent(Graphics g) { super.paintComponent(g); // x += 5; ← aquí no: va en el Timer g.fillOval(x, y, 20, 20); }`. El comentario indica que la actualización de `x` debe hacerse en el `Timer`, no al pintar.

Consejo: mantén la lógica de actualización de estado fuera del método de dibujo. Si necesitas depurar, imprime valores dentro del `Timer` y verifica que `repaint()` se llame después de cada cambio.

```java fijo
@Override
protected void paintComponent(Graphics g) {
  super.paintComponent(g);
  // x += 5;  ← aquí no: va en el Timer
  g.fillOval(x, y, 20, 20);
}
```

? ¿Cuál de estas líneas puede ir en `paintComponent`?
+ `g.drawString("Puntos: " + puntos, 10, 20)`
- `puntos++` | Sumaría puntos cada vez que se redibuja.
- `repaint()` | Pediría otro dibujo desde el dibujo: no terminaría nunca.
= Es la misma regla que un componente de React: dibujar no cambia nada.
