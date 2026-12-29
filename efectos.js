"use strict";
/* Lo que se oye, se siente y se ve al responder: sonidos hechos con Web Audio, vibración y
   confeti. Son tres cosas aparte: los sonidos y la vibración se apagan en Progreso, los
   sonidos también con el altavoz de cada pantalla, y el confeti no sale con «reducir
   movimiento». */

const EFFECT_KEYS = { sound: "desafio-diario-sonido", buzz: "desafio-diario-vibrar" };
const readEffect = key => { try { return localStorage.getItem(key) !== "no"; } catch (e) { return true; } };
const saveEffect = (key, on) => { try { localStorage.setItem(key, on ? "si" : "no"); } catch (e) { /* sin persistencia */ } };
let soundOn = readEffect(EFFECT_KEYS.sound), buzzOn = readEffect(EFFECT_KEYS.buzz);

// ===== Vibración =====
// En el APK usa el motor del teléfono con distinta fuerza; en la web solo se elige cuánto dura.
const BUZZ = { tick: 4, tap: 8, right: 18, wrong: [30, 50, 30], win: [20, 60, 20, 60, 60] };
BUZZ.day = [20, 60, 20, 60, 20, 60, 90];
const haptics = () => (isNativeApp() && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics) || null;
const HAPTICS = {
  tick: h => h.vibrate({ duration: 5 }),
  tap: h => h.vibrate({ duration: 10 }),
  right: h => h.impact({ style: "MEDIUM" }),
  wrong: h => h.notification({ type: "ERROR" }),
  win: h => h.notification({ type: "SUCCESS" }),
  day: h => { setTimeout(() => h.impact({ style: "HEAVY" }), 260); return h.notification({ type: "SUCCESS" }); }
};
const canBuzz = () => !!(haptics() || navigator.vibrate);
function buzz(kind) {
  if (!buzzOn) return;
  const h = haptics();
  if (h) Promise.resolve(HAPTICS[kind](h)).catch(() => { /* sin motor de vibración */ });
  else if (navigator.vibrate) navigator.vibrate(BUZZ[kind]);
}

// ===== Sonidos =====
/* Notas cortas, sin archivos. Acertar son dos notas que suben; completar algo, los tres
   escalones del icono. Fallar es una sola caída en menor, grave y apagada: avisa, no regaña.
   Cada nota: [cuándo, frecuencia, cuánto dura, volumen]. */
const SOUNDS = {
  right: { notes: [[0, 659.26, .16, .5], [.085, 987.77, .34, .5]] },
  wrong: { notes: [[0, 233.08, .2, .8], [.12, 196, .38, .8]], dull: 620 },
  win: { notes: [[0, 523.25, .26, .5], [.1, 659.26, .3, .5], [.2, 783.99, .34, .5], [.32, 1046.5, .7, .5]] },
  day: { notes: [[0, 523.25, .26, .5], [.1, 659.26, .3, .5], [.2, 783.99, .34, .5], [.32, 1046.5, .9, .45], [.46, 1318.5, .9, .3], [.46, 783.99, 1, .3], [.6, 1567.98, 1.1, .22]] }
};
const SOUND_LEVEL = .22;
let audio = null, audioRest = 0, rightRow = 0;

// Toca las notas en ctx y devuelve cuántos segundos duran. shift sube el tono.
function playNotes(ctx, { notes, dull }, shift = 1) {
  const out = ctx.createGain(), start = ctx.currentTime + .02;
  let end = 0;
  out.gain.value = SOUND_LEVEL;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = dull || 5200;
  filter.connect(out).connect(ctx.destination);
  for (const [at, hz, length, level] of notes) {
    // Una nota y, más bajo, su octava: suena a campanita de madera y no a pitido.
    for (const [times, share, type] of dull ? [[1, 1, "triangle"]] : [[1, .8, "sine"], [2, .2, "triangle"]]) {
      const wave = ctx.createOscillator(), gain = ctx.createGain(), t = start + at, stop = t + length / Math.sqrt(times);
      wave.type = type;
      wave.frequency.value = hz * times * shift;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level * share, t + .008); // sin este arranque se oye un clic
      gain.gain.exponentialRampToValueAtTime(.0008, stop);
      wave.connect(gain).connect(filter);
      wave.start(t);
      wave.stop(stop + .02);
    }
    end = Math.max(end, at + length);
  }
  return end;
}
function playSound(kind) {
  // Varios aciertos seguidos suben de a un tono, hasta cinco veces.
  rightRow = kind === "right" ? Math.min(rightRow + 1, 6) : 0;
  if (!soundOn || document.hidden) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    if (!audio) audio = new Audio({ latencyHint: "interactive" });
    const play = () => {
      const length = playNotes(audio, SOUNDS[kind], kind === "right" ? 2 ** ((rightRow - 1) * 2 / 12) : 1);
      // En reposo se suspende: si no, el teléfono mantiene encendida la salida de audio.
      clearTimeout(audioRest);
      audioRest = setTimeout(() => audio.suspend(), length * 1000 + 600);
    };
    if (audio.state === "running") play();
    else audio.resume().then(play, () => { /* el navegador no lo permitió */ });
  } catch (e) { /* sin salida de audio */ }
}

// Suena y vibra. kind: right, wrong, win (algo completo) o day (el desafío del día).
function feedback(kind) {
  buzz(kind);
  playSound(kind);
}

// ===== Confeti =====
/* canvas-confetti dibuja en un hilo aparte, así que no frena la pantalla. Las formas son las de
   la app: la pieza ondulada, los escalones del icono y signos de código. */
const CONFETTI_PAPERS = ["hoja", "coral", "cielo", "menta", "lila", "rosa", "lima"];
let confettiReady = null, confettiShapes = null, confettiStage = null;
function loadConfetti() {
  if (!confettiReady) {
    confettiReady = loadScript("vendor/confetti.js");
    confettiReady.catch(() => { confettiReady = null; });
  }
  return confettiReady;
}
function makeShapes(style) {
  const piece = /d='([^']+)'/.exec(style.getPropertyValue("--pieza"));
  const sign = (text, paper) => confetti.shapeFromText({ text, scalar: 3, color: style.getPropertyValue("--" + paper).trim(), fontFamily: '"JetBrains Mono", monospace' });
  return {
    paper: [
      ...(piece ? [confetti.shapeFromPath({ path: piece[1] })] : ["circle"]),
      confetti.shapeFromPath({ path: "M6 0h20a6 6 0 0 1 0 12h-20a6 6 0 0 1 0-12z" }) // un escalón
    ],
    signs: [sign("{ }", "cielo"), sign(";", "coral"), sign("=>", "menta")]
  };
}
// El lienzo existe solo mientras cae: uno del tamaño de la pantalla ocupa varios MB.
function openStage() {
  if (confettiStage) { confettiStage.open++; return confettiStage; }
  const canvas = node("canvas", "confetti"), sharp = devicePixelRatio > 1.4 ? 2 : 1;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.setProperty("--k", sharp); // al doble de tamaño y reducido, para que no se vea borroso
  document.body.append(canvas);
  confettiStage = { canvas, sharp, open: 1, fire: confetti.create(canvas, { resize: true, useWorker: true }) };
  return confettiStage;
}
function closeStage(stage) {
  if (--stage.open > 0) return;
  stage.fire.reset();
  stage.canvas.remove();
  if (confettiStage === stage) confettiStage = null;
}
/* Desde el elemento origin. size: "small" (una respuesta), "big" (algo completo) o
   "day" (además, dos cañones desde las esquinas). */
async function throwConfetti(origin, size = "big") {
  if (calmMotion.matches || document.hidden) return;
  const box = origin.getBoundingClientRect();
  try { await loadConfetti(); } catch (e) { return; }
  const style = getComputedStyle(document.documentElement);
  if (!confettiShapes) confettiShapes = makeShapes(style);
  const { paper, signs } = confettiShapes, colors = CONFETTI_PAPERS.map(p => style.getPropertyValue("--" + p).trim());
  const stage = openStage(), k = stage.sharp;
  const from = { x: Math.min(.9, Math.max(.1, (box.left + box.width / 2) / innerWidth)), y: Math.min(.72, Math.max(.12, (box.top + box.height / 2) / innerHeight)) };
  // Medidas para una pantalla normal; k las lleva al tamaño del lienzo.
  const fire = ({ speed, scalar = 1, gravity = 1, drift = 0, ...options }) => stage.fire({
    origin: from, colors, shapes: paper, ticks: 190, decay: .91,
    ...options, startVelocity: speed * k, scalar: scalar * k, gravity: gravity * k, drift: drift * k
  });
  const parts = [];
  if (size === "small") parts.push(fire({ particleCount: 14, spread: 70, speed: 17, scalar: .75, gravity: .9, ticks: 70 }));
  else {
    // Tres capas: unas pocas rápidas y cerradas, muchas abiertas y otras lentas que quedan flotando.
    parts.push(
      fire({ particleCount: 16, spread: 34, speed: 44, scalar: 1.05 }),
      fire({ particleCount: 34, spread: 88, speed: 31, scalar: 1.2, drift: .15 }),
      fire({ particleCount: 14, spread: 120, speed: 22, scalar: .85, gravity: .55, ticks: 250, drift: -.25 }),
      fire({ particleCount: 7, spread: 76, speed: 34, scalar: 1.5, shapes: signs, flat: true, gravity: .8 }));
  }
  if (size === "day") {
    for (const [wait, side] of [[180, 0], [330, 1], [620, 0], [760, 1]]) {
      parts.push(new Promise(done => setTimeout(done, wait)).then(() => fire({ particleCount: 24, angle: side ? 122 : 58, spread: 52, speed: 52, scalar: 1.1, origin: { x: side, y: .82 }, drift: side ? -.2 : .2 })));
    }
  }
  await Promise.race([Promise.all(parts), new Promise(done => setTimeout(done, 7000))]);
  closeStage(stage);
}

// ===== Controles =====
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path class="on" d="M15.500 9a4.200 4.200 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/><path class="off" d="M16 9.500l5 5M21 9.500l-5 5"/></svg>';
function setSound(on) {
  soundOn = on;
  saveEffect(EFFECT_KEYS.sound, on);
  paintSound();
  if (on) { rightRow = 0; playSound("right"); }
}
function paintSound() {
  for (const button of document.querySelectorAll(".sound-toggle")) {
    button.setAttribute("aria-pressed", String(soundOn));
    button.title = soundOn ? "Silenciar" : "Activar sonidos";
  }
  $("soundPicker").querySelector("[value=" + (soundOn ? "si" : "no") + "]").checked = true;
}
function initEffects() {
  for (const button of document.querySelectorAll(".sound-toggle")) {
    button.innerHTML = SPEAKER;
    button.setAttribute("aria-label", "Sonidos");
    button.addEventListener("click", () => { buzz("tap"); setSound(!soundOn); });
  }
  $("soundPicker").addEventListener("change", e => setSound(e.target.value === "si"));
  paintSound();
  const picker = $("buzzPicker");
  picker.hidden = !canBuzz();
  picker.querySelector("[value=" + (buzzOn ? "si" : "no") + "]").checked = true;
  picker.addEventListener("change", e => {
    buzzOn = e.target.value === "si";
    saveEffect(EFFECT_KEYS.buzz, buzzOn);
    buzz("right");
  });
  // Se prepara con la app ya quieta, para que la primera vez salga al instante.
  if (!calmMotion.matches) setTimeout(() => loadConfetti().catch(() => {}), 4000);
}
