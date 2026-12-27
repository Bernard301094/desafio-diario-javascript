## Elegir qué construir
El mejor proyecto es uno que vayas a usar tú. Que sea pequeño y termine, no grande y a medias: siempre puedes agregarle algo después.

Si buscas algo que te enseñe de todo, incluye una lista, un formulario, datos de la red con sus tres estados y dos pantallas. Antes de escribir código, anótalo así:

```js fijo
const plan = {
  idea: "Registro de gastos",
  paraQuien: "Yo, desde el celular",
  primeraVersion: [
    "Agregar un gasto con monto y categoría",
    "Ver la lista y el total del mes"
  ],
  despues: ["Gráficos", "Varias cuentas"]
};
```

? Tienes una semana. ¿Qué primera versión conviene?
+ Agregar gastos y ver el total, y nada más
- Todo lo de la lista, aunque quede sin pulir | Diez cosas a medias no se pueden usar.
- Primero el diseño completo y después el código | Sin usarla, no sabes qué necesita el diseño.
= Lo que uses de verdad te dirá qué agregar después.

## Crear el proyecto
Vite prepara todo: servidor de desarrollo, TypeScript y la compilación final. Necesitas Node instalado; en Termux también funciona.

Al guardar un archivo, la página se actualiza sola.

```bash fijo
npm create vite@latest gastos -- --template react-ts
cd gastos
npm install
npm run dev
```

? ¿Qué hace `npm run dev`?
+ Abre la app en tu equipo y la actualiza al guardar
- La publica en internet | Solo se ve en tu equipo. Publicar es otro paso.
- Genera los archivos finales | Eso lo hace `npm run build`.
= `dev` es para trabajar y `build` para publicar.

## Ordenar los archivos
Al principio, pocos archivos. Cuando uno te cueste leer, sepáralo. Una forma que escala bien: agrupar por tema y no por tipo.

Todo lo de los gastos junto: si mañana lo quitas, borras una carpeta.

```js fijo
// src/
//   App.tsx
//   gastos/
//     ListaGastos.tsx
//     FormularioGasto.tsx
//     useGastos.ts      <- estado y guardado
//     tipos.ts
//   comun/
//     Boton.tsx         <- lo que usa más de un tema
```

? ¿Dónde guardarías los gastos y las funciones para cambiarlos?
+ En un hook, `useGastos`, que usan los componentes
- En cada componente que los muestra | Habría varias copias que se contradicen.
- En `Boton.tsx` | Un botón no tiene por qué saber de gastos.
= Así los componentes se ocupan de lo que se ve y el hook, de los datos.

## Publicarla
Sube el código a GitHub y conéctalo con Vercel o Netlify: cada cambio en `main` se publica solo. Es lo mismo que hace esta app.

Antes, ejecuta `npm run build`: si hay un error de tipos, mejor verlo tú. Y nunca subas claves secretas: todo lo que está en el código de la página lo puede leer cualquiera.

```bash fijo
npm run build
git init
git add .
git commit -m "Primera versión"
gh repo create gastos --public --source=. --push
```

? Tu app usa una API que pide una clave secreta. ¿Dónde va?
+ En una función del servidor, que llama a la API por ti
- En una variable `VITE_CLAVE` | Vite la copia dentro de la página: queda a la vista.
- En el código, pero con otro nombre | Cambiarle el nombre no la esconde.
= Lo que llega al navegador es público. Así funciona el tutor de esta app: la clave nunca sale del servidor.
