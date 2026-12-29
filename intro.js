"use strict";
/* La bienvenida: los tres escalones del icono caen con resorte, les pasa un brillo y la
   hoja oscura se levanta para mostrar la app. Dura 1,6 s y solo sale al abrir la app: no
   al volver de otra ni al recargar. Un toque la salta.
   Se carga al principio de la página. El movimiento lo hace el navegador aparte (WAAPI),
   así que no se traba mientras se cargan los demás archivos, y no los retrasa. */

const INTRO_KEY = "desafio-diario-intro";
const INTRO_MS = 1200;    // hasta que la hoja empieza a levantarse
const INTRO_OUT_MS = 400;
const INTRO_LINES = ["Un paso más hoy.", "Escribe, prueba, aprende.", "Cada error enseña algo.", "Poco a poco se construye.", "Tu código te espera.", "Hoy también se avanza."];

const intro = document.getElementById("intro");
let introOn = false;

function endIntro(fast) {
  if (!introOn) return;
  introOn = false;
  intro.style.pointerEvents = "none"; // desde aquí ya se puede usar la app
  const out = Motion.animate(intro, { transform: ["translateY(0%)", "translateY(-102%)"] }, { duration: (fast ? .6 : 1) * INTRO_OUT_MS / 1000, ease: [.6, 0, .2, 1] });
  out.finished.then(() => intro.remove(), () => intro.remove());
  if (typeof updateThemeColor === "function") updateThemeColor();
}

function startIntro() {
  let seen = false;
  try {
    seen = sessionStorage.getItem(INTRO_KEY) === "1";
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch (e) { /* sin almacenamiento: sale siempre */ }
  if (seen || !window.Motion || matchMedia("(prefers-reduced-motion: reduce)").matches) { intro.remove(); return; }
  introOn = true;
  intro.hidden = false;
  document.querySelector("meta[name=theme-color]").content = "#16171d";
  intro.querySelector(".intro-line").textContent = INTRO_LINES[Math.floor(Math.random() * INTRO_LINES.length)];

  const { animate, spring } = Motion, bars = [...intro.querySelectorAll(".intro-mark i")];
  // En Android el sistema ya muestra el icono: ahí los escalones saltan desde su lugar.
  // En la web no hay nada antes: caen desde arriba.
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  bars.forEach((bar, i) => {
    const delay = i * .09;
    if (native) {
      animate(bar, { transform: ["translateY(0px) scale(1, 1)", "translateY(" + (-26 - i * 10) + "px) scale(.96, 1.06)"] }, { duration: .16, delay, ease: "easeOut" })
        .finished.then(() => animate(bar, { transform: "translateY(0px) scale(1, 1)" }, { type: spring, bounce: .5, duration: .6 }), () => { /* se saltó */ });
    } else {
      animate(bar, { transform: ["translateY(-46vh) rotate(" + (i % 2 ? 9 : -9) + "deg)", "translateY(0px) rotate(0deg)"] }, { type: spring, bounce: .38, duration: .62, delay });
      animate(bar, { opacity: [0, 1] }, { duration: .12, delay });
    }
    animate(bar.firstElementChild, { transform: ["translateX(-120%)", "translateX(260%)"] }, { duration: .5, delay: .66 + i * .06, ease: "easeInOut" });
  });
  animate(intro.querySelector(".intro-line"), { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] }, { duration: .35, delay: .3, ease: "easeOut" });
  animate(intro.querySelector(".intro-load i"), { transform: ["scaleX(0)", "scaleX(1)"] }, { duration: INTRO_MS / 1000 - .1, delay: .1, ease: [.3, .1, .3, 1] });

  intro.addEventListener("pointerdown", () => endIntro(true));
  addEventListener("keydown", () => endIntro(true), { once: true });
  // Se levanta cuando pasó el tiempo y la app terminó de cargar, lo que ocurra después.
  const loaded = new Promise(done => (document.readyState === "loading" ? addEventListener("DOMContentLoaded", done, { once: true }) : done()));
  Promise.all([loaded, new Promise(done => setTimeout(done, INTRO_MS))]).then(() => endIntro());
}
startIntro();
