## Un componente que se pinta solo
En Swing, para dibujar se hereda de `JPanel` y se escribe `paintComponent`. No lo llamas tú: lo llama Java cada vez que hace falta, por ejemplo al mover la ventana.

La primera línea, `super.paintComponent(g)`, borra lo anterior. Estos ejemplos se ejecutan en una computadora: en el teléfono no hay ventanas.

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
Cuando cambian los datos, llamas a `repaint()`. No dibuja en ese momento: avisa que hace falta, y Java lo hace cuando puede. Diez avisos seguidos pueden terminar en un solo dibujo.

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
Un `LayoutManager` decide dónde va cada cosa. `FlowLayout` pone todo en fila y baja de línea; `BorderLayout` tiene cinco zonas y `BoxLayout` apila.

Se combinan metiendo un panel dentro de otro.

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
La parte difícil de un dibujo son las cuentas, y esas no necesitan una ventana. Si las pones en un método aparte, que devuelve datos, puedes probarlas.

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
Un `Timer` de Swing llama a tu código cada tantos milisegundos, en el hilo de la pantalla. Cambias los datos, llamas a `repaint()` y listo.

Con `Thread.sleep` en ese hilo, en cambio, la ventana no respondería.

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
Si `paintComponent` mueve la pelota, el movimiento depende de cuántas veces Java decida pintar. Al pasar otra ventana por encima, la pelota se acelera.

Pintar solo lee; los cambios van en el `Timer`.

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
