## Ir a otro lugar
Los enlaces son como puertas que llevan a otro sitio; sin ellos, cada página sería una habitación aislada. El atributo `href` indica la dirección a la que abre la puerta, igual que una señal en la manija. Cuando añades `mailto:` el enlace abre el cliente de correo en vez de una página web.

En el ejemplo se escribe `<a href="https://developer.mozilla.org/es/">` para dirigir al lector a la guía de MDN, y `<a href="/contacto">Contacto</a>` lleva a la página de contacto interna. El último `<a href="mailto:hola@ejemplo.com">Escríbenos</a>` abre el programa de correo con la dirección predefinida.

Tip: nunca dejes el atributo `href` vacío; si el enlace no tiene destino usa `#` solo temporalmente y recuérdalo reemplazar antes de publicar.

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
Un buen enlace habla por sí mismo, como una señal que indica el destino sin necesidad de preguntar. Cuando todos dicen «clic aquí», el usuario que navega con teclado o lector de pantalla no sabe a dónde irá, lo que dificulta la experiencia.

En el código se muestra `<a href="/horario">horario de clases</a>` y `<a href="/guia.pdf">programa (PDF)</a>`. El texto del enlace describe claramente el recurso, evitando la frase genérica «clic aquí».

Consejo: incluye siempre la palabra clave del destino dentro del texto del enlace; evita usar solo símbolos o palabras vagas, y revisa que el texto tenga sentido fuera de contexto.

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
Una etiqueta `img` es como una foto sin marco: necesita decir qué muestra para los que no la ven. El atributo `src` indica el archivo y `alt` ofrece una descripción breve que usan los lectores de pantalla o que aparece si la imagen falla. Además, `width` y `height` reservan espacio para que la página no se desplace al cargar.

El ejemplo `<img src="foto.svg" alt="Montañas verdes con el sol detrás" width="320" height="200">` muestra una foto de montaña; los valores de ancho y alto evitan saltos visuales mientras la imagen se descarga.

Error frecuente: no rellenes `alt` con palabras como “imagen” o “foto”. Describe lo esencial y, si la imagen es decorativa, déjala vacía (`alt=""`) para que los lectores la ignoren.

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
El texto alternativo debe reflejar la función de la imagen, no solo su apariencia. Si la imagen está dentro de un enlace, el `alt` debe indicar a dónde lleva la puerta, porque el lector de pantalla leerá primero el `alt` y luego el enlace.

En el primer fragmento `<a href="/"><img src="foto.svg" alt="Ir al inicio" width="80"></a>` el `alt` dice “Ir al inicio”, indicando la acción. En el segundo caso, la imagen muestra datos de ventas, por lo que el `alt` describe la información: “Las ventas subieron de 20 a 35 en un mes”.

Tip práctico: imagina que estás describiendo la página a alguien por teléfono; si la descripción no ayuda a entender la acción o la información, ajusta el `alt` para que sea más útil.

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
