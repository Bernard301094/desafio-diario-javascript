## Las reglas del proyecto
`tsconfig.json` está en la raíz y le dice a TypeScript qué archivos revisar y con qué exigencia. Lo lee el compilador, y también tu editor.

Los ejemplos de esta lección son archivos de configuración: se leen, no se ejecutan.

```json fijo
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "noEmit": true
  },
  "include": ["src"]
}
```

? ¿Qué hace `"include": ["src"]`?
+ Limita la revisión a los archivos de esa carpeta
- Copia `src` al resultado final | No copia nada: solo indica dónde mirar.
- Instala las dependencias de `src` | De eso se ocupa npm con `package.json`.
= Sin `include`, revisaría todos los archivos de TypeScript que encuentre en el proyecto.

## strict: siempre encendido
`strict` activa un grupo de comprobaciones. Las dos que más ayudan: obliga a pensar en `null` y `undefined`, y no permite parámetros sin tipo.

Con `strict` apagado, este código no daría ningún aviso y fallaría al ejecutar. Los ejemplos de esta app lo usan.

```ts
const nombres = ["Ana", "Leo"];

const corto = nombres.find(n => n.length < 3);
console.log(corto.toUpperCase());
```
! 4 18048

? ¿Cuándo conviene activar `strict`?
+ Desde el primer día del proyecto
- Al final, cuando ya funciona todo | Aparecerían cientos de errores juntos.
- Solo en proyectos grandes | Los pequeños crecen, y activarlo al principio es gratis.
= En un proyecto viejo se puede activar por partes, pero cuesta mucho más.

## Quién genera el JavaScript
El navegador no entiende TypeScript: alguien tiene que quitar los tipos. Hoy suele hacerlo la herramienta del proyecto, como Vite, que es muy rápida porque no los comprueba.

Por eso se separan las tareas: `noEmit` deja a TypeScript solo la revisión, y la haces antes de publicar.

```json fijo
{
  "scripts": {
    "dev": "vite",
    "revisar": "tsc --noEmit",
    "build": "npm run revisar && vite build"
  }
}
```

? La app abre bien con `vite`, pero hay un error de tipos. ¿Por qué no se nota?
+ Vite quita los tipos sin comprobarlos
- Vite corrige el error solo | No lo ve: ni lo busca ni lo arregla.
- Porque `strict` está apagado | Ni siquiera con `strict` lo comprobaría Vite.
= Lo verás en el editor o al ejecutar `tsc`. Con ese `build`, un error de tipos impide publicar.

## Error típico: callar los avisos
`// @ts-ignore` oculta el error de la línea siguiente, sea cual sea. Dentro de seis meses puede estar tapando otro distinto.

Si de verdad hace falta, usa `// @ts-expect-error` con el motivo: cuando el problema desaparece, TypeScript te avisa de que ya sobra.

```ts
function area(lado: number): number {
  return lado * lado;
}

// @ts-expect-error: probamos un dato incorrecto
console.log(area("3"));
```
> 9

? ¿Qué pasa si corriges el código y dejas `@ts-expect-error`?
```ts
// @ts-expect-error
const n: number = 3;
```
! 1 2578
+ TypeScript marca que ese comentario ya no hace falta
- Nada, se ignora | Eso pasa con `@ts-ignore`, y por eso se quedan para siempre.
- Vuelve a aparecer el error anterior | El error ya no existe.
= Un aviso silenciado tiene que tener fecha de salida, y este la tiene.
