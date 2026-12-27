## Ir a otro lugar
Los enlaces son lo que convierte páginas sueltas en la web. La etiqueta es `a` y el atributo `href` dice adónde lleva.

Un atributo es un dato extra que va en la etiqueta que abre: `nombre="valor"`.

```html
<p>
  Aprende más en
  <a href="https://developer.mozilla.org/es/">
    la guía de MDN</a>.
</p>
<p><a href="/contacto">Contacto</a></p>
<p><a href="mailto:hola@ejemplo.com">Escríbenos</a></p>
```
@ = attr("Contacto", "href") | /contacto

? ¿Adónde lleva `href="/contacto"`?
+ A la página `/contacto` del mismo sitio
- A un sitio llamado contacto | Para otro sitio hace falta la dirección completa, con `https://`.
- A una sección de esta misma página | Eso se escribe con `#`, como `#contacto`.
= Sin `https://`, la dirección es relativa al sitio donde estás.

## Un texto que se entienda solo
Hay quien recorre la página saltando de enlace en enlace. Si todos dicen «clic aquí», no sabe adónde va ninguno.

Escribe el destino en el propio enlace.

```html
<!-- Confuso: Para ver el horario, clic aquí -->

<p>Consulta el <a href="/horario">horario de clases</a>.</p>
<p>Descarga el <a href="/guia.pdf">programa (PDF)</a>.</p>
```
@ = texts("a").join() | horario de clases,programa (PDF)

? ¿Cuál es el mejor texto para un enlace a los precios?
+ `Ver los precios`
- `Haz clic aquí` | Fuera de contexto no dice nada.
- `https://ejemplo.com/precios?id=3` | Un lector de pantalla la leería letra por letra.
= Léelo sin el resto de la frase. Si se entiende, está bien.

## Imágenes
`img` no tiene contenido, así que no se cierra. `src` es el archivo y `alt`, el texto que la reemplaza: lo lee el lector de pantalla y aparece si la imagen no carga.

Con `width` y `height` el navegador reserva el espacio y la página no salta mientras carga.

```html
<h2>Fin de semana</h2>
<img
  src="foto.svg"
  alt="Montañas verdes con el sol detrás"
  width="320"
  height="200"
>
```
@ = attr("img", "alt") | Montañas verdes con el sol detrás
@ = box("img").width | 320

? ¿Qué escribes en el `alt` de una imagen que solo es decoración?
+ `alt=""`, vacío
- Nada, quito el atributo | Entonces el lector de pantalla lee el nombre del archivo.
- `alt="decoración"` | Obliga a escuchar algo que no aporta nada.
= Vacío significa «no hace falta mencionarla». Ausente significa «se me olvidó».

## Error típico: describir la imagen, no su función
El `alt` depende de para qué está la imagen. Si está dentro de un enlace, no describas el dibujo: di adónde lleva.

Si dudas, imagina que lees la página por teléfono a alguien. ¿Qué dirías ahí?

```html
<a href="/">
  <img src="foto.svg" alt="Ir al inicio" width="80">
</a>
<p>Ventas de marzo:</p>
<img src="foto.svg" width="160"
  alt="Las ventas subieron de 20 a 35 en un mes">
```
@ = attr("a img", "alt") | Ir al inicio

? Una lupa es el único contenido de un botón que busca. ¿Qué `alt` lleva?
+ `Buscar`
- `Lupa` | Describe el dibujo. Quien lo escucha no sabe qué hace el botón.
- `Icono de una lupa de color gris` | Más detalle del dibujo sigue sin decir qué pasa al tocarlo.
= En un botón o un enlace, el `alt` es su nombre.
