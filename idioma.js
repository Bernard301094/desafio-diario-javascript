"use strict";
/* El motor de las sugerencias, en un hilo aparte para que escribir nunca se trabe. Es el
   mismo que usan los editores de escritorio: el servicio de lenguaje de TypeScript, que
   también entiende JavaScript. Recibe el código y dónde está el cursor; devuelve qué
   se puede escribir ahí (ver sugerencias.js). */

importScripts("vendor/ts-lib.js", "vendor/typescript.js");

// La parte del navegador que se usa en los ejercicios. La lista completa pesa 3 MB.
const DOM_TYPES = `
interface EventMap { click: MouseEvent; input: InputEvent; change: Event; submit: SubmitEvent; keydown: KeyboardEvent; keyup: KeyboardEvent; focus: FocusEvent; blur: FocusEvent; mouseenter: MouseEvent; mouseleave: MouseEvent; scroll: Event; load: Event; popstate: PopStateEvent; pointerdown: PointerEvent; pointermove: PointerEvent; pointerup: PointerEvent; dragover: DragEvent; drop: DragEvent; DOMContentLoaded: Event; }
interface EventTarget {
  addEventListener<K extends keyof EventMap>(evento: K, accion: (event: EventMap[K]) => void, opciones?: { once?: boolean; capture?: boolean; passive?: boolean }): void;
  removeEventListener<K extends keyof EventMap>(evento: K, accion: (event: EventMap[K]) => void): void;
  dispatchEvent(event: Event): boolean;
}
interface Event { readonly type: string; readonly target: HTMLElement; readonly currentTarget: HTMLElement; readonly defaultPrevented: boolean; preventDefault(): void; stopPropagation(): void; }
declare var Event: { new(tipo: string, opciones?: { bubbles?: boolean; cancelable?: boolean }): Event };
interface UIEvent extends Event {}
interface MouseEvent extends UIEvent { readonly clientX: number; readonly clientY: number; readonly button: number; readonly ctrlKey: boolean; readonly shiftKey: boolean; readonly altKey: boolean; }
interface KeyboardEvent extends UIEvent { readonly key: string; readonly code: string; readonly ctrlKey: boolean; readonly shiftKey: boolean; readonly altKey: boolean; readonly repeat: boolean; }
interface PopStateEvent extends Event { readonly state: any; }
interface PointerEvent extends MouseEvent { readonly pointerId: number; readonly pointerType: string; }
interface DragEvent extends MouseEvent { readonly dataTransfer: { readonly files: NodeListOf<File>; readonly items: any; getData(tipo: string): string }; }
interface InputEvent extends UIEvent { readonly data: string | null; readonly inputType: string; }
interface FocusEvent extends UIEvent { readonly relatedTarget: HTMLElement | null; }
interface SubmitEvent extends Event { readonly submitter: HTMLElement | null; }
interface NodeListOf<T> { readonly length: number; item(indice: number): T; forEach(accion: (elemento: T, indice: number) => void): void; [indice: number]: T; [Symbol.iterator](): IterableIterator<T>; }
interface DOMTokenList { readonly length: number; add(...clases: string[]): void; remove(...clases: string[]): void; toggle(clase: string, forzar?: boolean): boolean; contains(clase: string): boolean; replace(clase: string, nueva: string): boolean; }
interface CSSStyleDeclaration { color: string; background: string; backgroundColor: string; display: string; width: string; height: string; margin: string; padding: string; border: string; opacity: string; transform: string; fontSize: string; fontWeight: string; visibility: string; setProperty(propiedad: string, valor: string): void; getPropertyValue(propiedad: string): string; removeProperty(propiedad: string): string; }
interface ParentNode {
  querySelector(selector: string): HTMLInputElement | null;
  querySelectorAll(selector: string): NodeListOf<HTMLInputElement>;
  readonly children: NodeListOf<HTMLElement>; readonly firstElementChild: HTMLElement | null; readonly lastElementChild: HTMLElement | null;
  append(...hijos: (Node | string)[]): void; prepend(...hijos: (Node | string)[]): void; replaceChildren(...hijos: (Node | string)[]): void;
}
interface Node extends EventTarget { textContent: string; readonly parentNode: HTMLElement | null; readonly nextSibling: Node | null; appendChild<T extends Node>(hijo: T): T; removeChild<T extends Node>(hijo: T): T; contains(otro: Node | null): boolean; cloneNode(conHijos?: boolean): HTMLElement; }
interface Element extends Node, ParentNode {
  id: string; className: string; innerHTML: string; readonly tagName: string; readonly classList: DOMTokenList;
  readonly parentElement: HTMLElement | null; readonly nextElementSibling: HTMLElement | null; readonly previousElementSibling: HTMLElement | null;
  getAttribute(nombre: string): string | null; setAttribute(nombre: string, valor: string): void; removeAttribute(nombre: string): void; hasAttribute(nombre: string): boolean; toggleAttribute(nombre: string, forzar?: boolean): boolean;
  closest(selector: string): HTMLElement | null; matches(selector: string): boolean; remove(): void; replaceWith(...nodos: (Node | string)[]): void; before(...nodos: (Node | string)[]): void; after(...nodos: (Node | string)[]): void;
  getBoundingClientRect(): { x: number; y: number; width: number; height: number; top: number; left: number; bottom: number; right: number }; scrollIntoView(opciones?: { behavior?: "smooth" | "auto"; block?: "start" | "center" | "end" | "nearest" }): void;
}
interface HTMLElement extends Element { hidden: boolean; scrollTop: number; scrollLeft: number; readonly scrollHeight: number; readonly clientHeight: number; readonly clientWidth: number; readonly offsetWidth: number; readonly offsetHeight: number; scrollTo(opciones: { top?: number; left?: number; behavior?: "smooth" | "auto" }): void; animate(cuadros: any[], opciones: { duration: number; iterations?: number; easing?: string }): any; setPointerCapture(id: number): void; title: string; tabIndex: number; innerText: string; readonly dataset: { [nombre: string]: string }; readonly style: CSSStyleDeclaration; focus(): void; blur(): void; click(): void; }
interface HTMLInputElement extends HTMLElement { value: string; checked: boolean; disabled: boolean; name: string; type: string; placeholder: string; required: boolean; readonly files: NodeListOf<File>; width: number; height: number; src: string; alt: string; href: string; download: string; getContext(tipo: "2d"): CanvasRenderingContext2D; select(): void; reset(): void; }
interface Document extends Node, ParentNode { title: string; readonly body: HTMLElement; readonly head: HTMLElement; readonly documentElement: HTMLElement; readonly activeElement: HTMLElement | null; getElementById(id: string): HTMLInputElement | null; createElement(etiqueta: string): HTMLInputElement; createElementNS(espacio: string, etiqueta: string): HTMLElement; cookie: string; readonly scrollingElement: HTMLElement; createTextNode(texto: string): Node; }
declare var document: Document;
interface Almacen { getItem(clave: string): string | null; setItem(clave: string, valor: string): void; removeItem(clave: string): void; clear(): void; readonly length: number; }
declare var localStorage: Almacen;
declare var sessionStorage: Almacen;
declare class FormData { constructor(formulario?: HTMLElement); get(nombre: string): string | null; set(nombre: string, valor: string): void; append(nombre: string, valor: string): void; has(nombre: string): boolean; entries(): IterableIterator<[string, string]>; }
declare function alert(mensaje?: any): void;
declare function requestAnimationFrame(accion: (tiempo: number) => void): number;
declare function cancelAnimationFrame(id: number): void;
interface CanvasRenderingContext2D {
  fillStyle: string; strokeStyle: string; lineWidth: number; font: string; globalAlpha: number; textAlign: "left" | "center" | "right" | "start" | "end"; textBaseline: "top" | "middle" | "bottom" | "alphabetic"; lineCap: "butt" | "round" | "square";
  fillRect(x: number, y: number, ancho: number, alto: number): void; strokeRect(x: number, y: number, ancho: number, alto: number): void; clearRect(x: number, y: number, ancho: number, alto: number): void;
  beginPath(): void; closePath(): void; moveTo(x: number, y: number): void; lineTo(x: number, y: number): void; arc(x: number, y: number, radio: number, desde: number, hasta: number): void; rect(x: number, y: number, ancho: number, alto: number): void; roundRect(x: number, y: number, ancho: number, alto: number, radio: number): void; fill(): void; stroke(): void;
  fillText(texto: string, x: number, y: number): void; measureText(texto: string): { readonly width: number }; drawImage(imagen: any, x: number, y: number, ancho?: number, alto?: number): void; getImageData(x: number, y: number, ancho: number, alto: number): { readonly data: Uint8Array };
  save(): void; restore(): void; translate(x: number, y: number): void; rotate(angulo: number): void; scale(x: number, y: number): void;
}
declare class Blob { constructor(partes: any[], opciones?: { type?: string }); readonly size: number; readonly type: string; text(): Promise<string>; }
declare class File extends Blob { constructor(partes: any[], nombre: string, opciones?: { type?: string }); readonly name: string; }
declare var history: { pushState(estado: any, titulo: string, url?: string): void; replaceState(estado: any, titulo: string, url?: string): void; back(): void; forward(): void; readonly length: number; readonly state: any };
declare var location: { readonly href: string; readonly pathname: string; readonly search: string; hash: string; readonly hostname: string; readonly origin: string };
interface MessageEvent extends Event { readonly data: any; }
declare class WebSocket { constructor(url: string); static readonly OPEN: number; readonly readyState: number; send(datos: string): void; close(): void; addEventListener(evento: "open" | "close" | "error", accion: (e: Event) => void): void; addEventListener(evento: "message", accion: (e: MessageEvent) => void): void; }
declare var window: EventTarget & { readonly innerWidth: number; readonly innerHeight: number; readonly scrollY: number; scrollTo(x: number, y: number): void };
`;
const NET_TYPES = `
interface Headers { get(nombre: string): string | null; has(nombre: string): boolean; }
interface Response { readonly ok: boolean; readonly status: number; readonly statusText: string; readonly headers: Headers; json(): Promise<any>; text(): Promise<string>; }
interface AbortSignal { readonly aborted: boolean; readonly reason: any; throwIfAborted(): void; addEventListener(evento: "abort", accion: () => void): void; }
declare var AbortSignal: { timeout(ms: number): AbortSignal; any(señales: AbortSignal[]): AbortSignal };
declare class AbortController { readonly signal: AbortSignal; abort(motivo?: any): void; }
declare function fetch(url: string, opciones?: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; headers?: { [nombre: string]: string }; body?: string; signal?: AbortSignal }): Promise<Response>;
declare class URL { constructor(url: string, base?: string); readonly searchParams: URLSearchParams; href: string; pathname: string; search: string; hash: string; hostname: string; readonly origin: string; static createObjectURL(archivo: any): string; static revokeObjectURL(url: string): void; }
declare class URLSearchParams { constructor(datos?: any); get(nombre: string): string | null; getAll(nombre: string): string[]; has(nombre: string): boolean; delete(nombre: string): void; set(nombre: string, valor: string): void; append(nombre: string, valor: string): void; toString(): string; }
`;

// Lo que ofrece el Node de práctica (nodo.js).
const NODE_TYPES = `
interface Buffer extends Uint8Array { toString(codificacion?: "utf8" | "hex" | "base64"): string; }
declare var Buffer: { from(datos: string | Uint8Array): Buffer; concat(lista: Uint8Array[]): Buffer; byteLength(texto: string): number; isBuffer(valor: any): boolean };
interface Process { argv: string[]; env: { [nombre: string]: string | undefined }; exitCode: number | undefined; exit(codigo?: number): never; cwd(): string; readonly platform: string; readonly version: string; readonly stdout: { write(texto: string): boolean }; }
declare var process: Process;
interface NodoArchivos { archivos(arbol?: { [ruta: string]: string | null }): void; leer(ruta: string): string | null; lista(): string[]; pedir(servidor: any, metodo: string, url: string, cuerpo?: string, cabeceras?: { [nombre: string]: string }): Promise<{ estado: number; tipo: string | null; cuerpo: string }>; }
declare var nodo: NodoArchivos;
declare module "node:fs/promises" {
  export interface Dirent { readonly name: string; readonly parentPath: string; isFile(): boolean; isDirectory(): boolean; }
  export interface Stats { readonly size: number; readonly mtime: Date; readonly mtimeMs: number; isFile(): boolean; isDirectory(): boolean; }
  export function readFile(ruta: string): Promise<Buffer>;
  export function readFile(ruta: string, codificacion: "utf8" | { encoding: "utf8" }): Promise<string>;
  export function writeFile(ruta: string, datos: string | Uint8Array, opciones?: { flag?: "w" | "a" | "wx" }): Promise<void>;
  export function appendFile(ruta: string, datos: string | Uint8Array): Promise<void>;
  export function readdir(ruta: string, opciones: { withFileTypes: true; recursive?: boolean }): Promise<Dirent[]>;
  export function readdir(ruta: string, opciones?: { recursive?: boolean }): Promise<string[]>;
  export function mkdir(ruta: string, opciones?: { recursive?: boolean }): Promise<void>;
  export function rm(ruta: string, opciones?: { recursive?: boolean; force?: boolean }): Promise<void>;
  export function unlink(ruta: string): Promise<void>;
  export function rename(ruta: string, nueva: string): Promise<void>;
  export function copyFile(ruta: string, destino: string): Promise<void>;
  export function stat(ruta: string): Promise<Stats>;
  export function access(ruta: string): Promise<void>;
}
declare module "node:fs" {
  export function existsSync(ruta: string): boolean;
  export function readFileSync(ruta: string): Buffer;
  export function readFileSync(ruta: string, codificacion: "utf8"): string;
  export function writeFileSync(ruta: string, datos: string | Uint8Array): void;
  export function appendFileSync(ruta: string, datos: string | Uint8Array): void;
  export function readdirSync(ruta: string): string[];
  export function mkdirSync(ruta: string, opciones?: { recursive?: boolean }): void;
  export interface ReadStream { [Symbol.asyncIterator](): AsyncIterableIterator<any>; on(evento: "data" | "end" | "error", accion: (dato: any) => void): this; pipe(destino: any): any; }
  export interface WriteStream { write(datos: string | Uint8Array): boolean; end(datos?: string | Uint8Array): this; on(evento: "finish" | "error", accion: (dato: any) => void): this; }
  export function createReadStream(ruta: string, opciones?: "utf8" | { encoding?: "utf8"; highWaterMark?: number; start?: number; end?: number }): ReadStream;
  export function createWriteStream(ruta: string, opciones?: { flags?: "w" | "a" }): WriteStream;
}
declare module "node:readline" { export function createInterface(opciones: { input: any; crlfDelay?: number }): { [Symbol.asyncIterator](): AsyncIterableIterator<string>; on(evento: "line" | "close", accion: (linea: string) => void): any; close(): void }; }
declare module "node:events" { export function once(emisor: any, evento: string): Promise<any[]>; export class EventEmitter { on(evento: string, accion: (...datos: any[]) => void): this; once(evento: string, accion: (...datos: any[]) => void): this; off(evento: string, accion: (...datos: any[]) => void): this; emit(evento: string, ...datos: any[]): boolean; } }
declare module "node:stream" { export const Readable: { from(lista: Iterable<any> | AsyncIterable<any>): any }; }
declare module "node:stream/promises" { export function pipeline(...partes: any[]): Promise<void>; }
declare module "node:path" {
  export function join(...partes: string[]): string;
  export function resolve(...partes: string[]): string;
  export function basename(ruta: string, final?: string): string;
  export function dirname(ruta: string): string;
  export function extname(ruta: string): string;
  export function normalize(ruta: string): string;
  export function relative(desde: string, hasta: string): string;
  export function isAbsolute(ruta: string): boolean;
  export const sep: string;
}
declare module "node:http" {
  export interface IncomingMessage { readonly method: string; readonly url: string; readonly headers: { [nombre: string]: string | undefined }; on(evento: "data" | "end", accion: (trozo: Buffer) => void): this; setEncoding(codificacion: "utf8"): void; [Symbol.asyncIterator](): AsyncIterableIterator<Buffer>; }
  export interface ServerResponse { statusCode: number; readonly headersSent: boolean; setHeader(nombre: string, valor: string | number): this; getHeader(nombre: string): string | undefined; writeHead(estado: number, cabeceras?: { [nombre: string]: string | number }): this; write(trozo: string | Uint8Array): boolean; end(trozo?: string | Uint8Array): this; }
  export interface Server { listen(puerto?: number, listo?: () => void): this; close(listo?: () => void): this; address(): { port: number } | null; }
  export function createServer(atender: (req: IncomingMessage, res: ServerResponse) => void): Server;
}
declare module "node:process" { const proceso: Process; export default proceso; }
`;

// En los ejercicios, lo de React se usa sin importarlo.
const REACT_NAMES = ["useState", "useEffect", "useRef", "useMemo", "useCallback", "useContext", "useReducer", "useId", "createContext", "memo", "Fragment"]
  .map(name => "declare const " + name + ": typeof React." + name + ";").join("\n");

const files = { "lib.d.ts": TS_LIB, "dom.d.ts": DOM_TYPES, "red.d.ts": NET_TYPES, "nodo.d.ts": NODE_TYPES };
let main = "solucion.js", text = "", version = 0, roots = [];
const service = ts.createLanguageService({
  getScriptFileNames: () => [main, ...roots],
  getScriptVersion: name => (name === main ? String(version) : "1"),
  getScriptSnapshot: name => (name === main ? ts.ScriptSnapshot.fromString(text) : files[name] === undefined ? undefined : ts.ScriptSnapshot.fromString(files[name])),
  getCurrentDirectory: () => "",
  getDefaultLibFileName: () => "lib.d.ts",
  fileExists: name => name === main || name in files,
  readFile: name => files[name],
  getCompilationSettings: () => ({
    allowJs: true, strict: /tsx?$/.test(main), noEmit: true, types: [], target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
    jsx: ts.JsxEmit.React, allowUmdGlobalAccess: true, skipLibCheck: true
  }),
  resolveModuleNames: names => names.map(name => {
    const resolvedFileName = { react: "react/index.d.ts", csstype: "csstype.d.ts" }[name];
    if (name.startsWith("node:")) return undefined; // están declarados en NODE_TYPES
    return resolvedFileName && files[resolvedFileName] ? { resolvedFileName, extension: ".d.ts" } : undefined;
  })
});

function loadReact() {
  if (files["react/index.d.ts"]) return;
  importScripts("vendor/react-types.js");
  files["react-global.d.ts"] = REACT_TYPES.global;
  files["react/index.d.ts"] = REACT_TYPES.index;
  files["react-nombres.d.ts"] = REACT_NAMES;
  files["csstype.d.ts"] = "export interface Properties<A = {}, B = {}> { [propiedad: string]: string | number | undefined }";
}

/* En JavaScript los parámetros no tienen tipo, y sin tipo no hay nada que sugerir. Los
   tests del ejercicio dicen con qué se llama a la función: con eso se agrega, solo
   aquí, un comentario con los tipos delante de ella. */
function withParameterTypes(code, fn, types) {
  const file = ts.createSourceFile("a.jsx", code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JSX);
  for (const statement of file.statements) {
    let target = ts.isFunctionDeclaration(statement) && statement.name && statement.name.text === fn ? statement : null;
    if (ts.isVariableStatement(statement)) {
      const [item] = statement.declarationList.declarations;
      if (item && item.name.text === fn && item.initializer && (ts.isArrowFunction(item.initializer) || ts.isFunctionExpression(item.initializer))) target = item.initializer;
    }
    if (!target || ts.getJSDocCommentsAndTags(target).length) continue;
    const lines = target.parameters.map((p, i) => {
      if (!ts.isIdentifier(p.name) || !types[i]) return "";
      return p.dotDotDotToken ? "" : "@param {" + types[i] + "} " + p.name.text;
    }).filter(Boolean);
    if (!lines.length) return null;
    return { at: statement.getStart(), comment: "/** " + lines.join("\n") + " */ " };
  }
  return null;
}

function prepare({ code, pos, lang, node, page, network, fn, types }) {
  const react = lang === "jsx" || lang === "tsx";
  if (react) loadReact();
  roots = ["lib.d.ts", ...(react ? ["react-global.d.ts", "react/index.d.ts", "react-nombres.d.ts"] : []), ...(page || react ? ["dom.d.ts"] : []), ...(page || react || network ? ["red.d.ts"] : []), ...(node ? ["nodo.d.ts"] : [])];
  const extra = !lang && fn && types ? withParameterTypes(code, fn, types) : null;
  main = "solucion." + (lang || "js");
  text = extra ? code.slice(0, extra.at) + extra.comment + code.slice(extra.at) : code;
  version++;
  return extra && pos >= extra.at ? pos + extra.comment.length : pos;
}
const plain = parts => (parts || []).map(p => p.text).join("");

const answer = {
  complete(request) {
    const pos = prepare(request);
    const found = service.getCompletionsAtPosition(main, pos, { includeCompletionsWithInsertText: true, includeAutomaticOptionalChainCompletions: true });
    return {
      member: !!found && found.isMemberCompletion,
      entries: (found ? found.entries : []).filter(e => e.kind !== "warning")
        .map(e => ({ name: e.name, kind: e.kind, sort: e.sortText, optional: !!e.insertText && e.insertText.startsWith("?.") }))
    };
  },
  signature(request) {
    const pos = prepare(request);
    const help = service.getSignatureHelpItems(main, pos, {});
    if (!help) return null;
    const item = help.items[help.selectedItemIndex];
    return { name: plain(item.prefixDisplayParts).replace(/<.*/s, "").replace(/\($/, ""), parameters: item.parameters.map(p => plain(p.displayParts)), active: help.argumentIndex };
  },
  details(request) {
    const pos = prepare(request);
    const found = service.getCompletionEntryDetails(main, pos, request.name, {}, undefined, {}, undefined);
    return found ? { text: plain(found.displayParts) } : null;
  }
};
onmessage = ({ data }) => {
  let result = null;
  try { result = answer[data.ask](data); } catch (error) { /* código a medio escribir: sin sugerencias */ }
  postMessage({ id: data.id, result });
};
postMessage({ ready: true });
