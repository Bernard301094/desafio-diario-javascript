## Elegir qué construir
Elegir un proyecto que realmente usarás te ayuda a mantener la motivación y a enfocarte en funcionalidades clave. Piensa en una idea pequeña que puedas completar, como un registro de gastos, y anótala en un objeto `plan` para visualizar los pasos iniciales y los que vendrán después.

El ejemplo muestra `const plan = { idea: "Registro de gastos", ... }`. Dentro defines la idea, el público, la primera versión con dos tareas y una lista de mejoras futuras. Así tienes una hoja de ruta clara antes de escribir código.

Consejo: no te lances a un proyecto demasiado grande; empieza con una versión mínima y añade funcionalidades gradualmente. Evita olvidar anotar tus ideas, ya que sin un plan puedes perder el foco y terminar con código incompleto.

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
Vite simplifica la configuración: crea un servidor de desarrollo que recarga la página al guardar y prepara la compilación final con TypeScript. Necesitas Node instalado, incluso en entornos como Termux.

Ejecuta `npm create vite@latest gastos -- --template react-ts` para generar la carpeta `gastos` con la plantilla React‑TS. Luego `cd gastos`, `npm install` instala dependencias y `npm run dev` inicia el servidor local donde verás tu app en tiempo real.

Tip: verifica que Node esté actualizado antes de iniciar. Un error común es olvidar el doble guion `--` después de `vite@latest`, lo que hace que la plantilla no se aplique correctamente.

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
Mantener una estructura de archivos clara facilita la lectura y el mantenimiento. Agrupa los componentes y lógica por dominio (por ejemplo, todo lo relacionado con gastos) en lugar de por tipo de archivo.

El árbol muestra `src/` con `App.tsx` y una carpeta `gastos/` que contiene `ListaGastos.tsx`, `FormularioGasto.tsx`, `useGastos.ts` y `tipos.ts`. Un directorio `comun/` guarda componentes reutilizables como `Boton.tsx`. Así cada módulo tiene su propio espacio.

Error frecuente: mezclar componentes de diferentes dominios en la misma carpeta, lo que genera confusión al escalar. Si un archivo se vuelve difícil de entender, sepáralo en su propia carpeta de dominio.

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
Publicar el proyecto permite que otros lo usen y que veas el proceso de entrega continua. Subes el código a GitHub y lo conectas a Vercel o Netlify, que despliegan automáticamente cada push a `main`.

Primero ejecuta `npm run build` para generar la versión optimizada; si aparecen errores de tipos, corrígelos antes de subir. Luego inicializa git, agrega los archivos, haz commit y crea el repositorio remoto con `gh repo create gastos --public --source=. --push`.

Recuerda nunca incluir claves secretas en el repositorio; usa variables de entorno en la plataforma de despliegue. Un error típico es subir el archivo `.env` con credenciales, lo que expone tu proyecto a riesgos de seguridad.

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
