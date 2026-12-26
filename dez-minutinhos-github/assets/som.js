// Trilha e efeitos gerados na hora pelo navegador. Nenhum arquivo de áudio, composição própria.
{
let ctx, geral, musica, filtro, eco, timer, passo = 0, prox = 0, modo = "noite", ligado = false;
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
const acordes = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]];
function montar() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  geral = ctx.createGain(); geral.gain.value = 0; geral.connect(ctx.destination);
  filtro = ctx.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = 1500;
  musica = ctx.createGain(); musica.gain.value = .5; musica.connect(filtro); filtro.connect(geral);
  eco = ctx.createDelay(1); eco.delayTime.value = .33; const f = ctx.createGain(); f.gain.value = .34; eco.connect(f); f.connect(eco); f.connect(geral);
}
function nota(freq, t, dur, vol, tipo, destino, comEco) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo || "sine"; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(destino || geral); if (comEco) g.connect(eco); o.start(t); o.stop(t + dur + .05); return o;
}
function vento(t, dur, vol, de, ate) {
  const n = ctx.sampleRate * dur | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = "bandpass"; f.Q.value = .8; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .4); g.gain.linearRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(geral); s.start(t);
}
function agenda() {
  if (!ligado || ctx.state !== "running") return;
  if (prox < ctx.currentTime) prox = ctx.currentTime + .05;
  while (prox < ctx.currentTime + .35) {
    const c = acordes[(passo / 8 | 0) % 4], p = passo % 8, dia = modo === "dia", nevoa = modo === "nevoa";
    if (p === 0) c.slice(0, 3).forEach(n => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = hz(nevoa ? n - 12 : n); g.gain.setValueAtTime(.0001, prox); g.gain.linearRampToValueAtTime(.05, prox + .7); g.gain.linearRampToValueAtTime(.0001, prox + 2.6); o.connect(g); g.connect(musica); o.start(prox); o.stop(prox + 2.7); });
    if (p === 0 || p === 5) nota(hz(c[0] - 24), prox, .7, .2, "sine", musica);
    if (Math.random() < (nevoa ? .16 : dia ? .78 : .5)) nota(hz(c[Math.random() * 4 | 0] + (dia ? 12 : Math.random() < .4 ? 12 : 0)), prox, .5, .085, "triangle", musica, true);
    if (dia && p % 2) nota(6200, prox, .035, .012, "square", musica);
    passo++; prox += dia ? .25 : .3;
  }
}
const fx = {
  toque: t => nota(520, t, .09, .16, "triangle").frequency.exponentialRampToValueAtTime(760, t + .07),
  certo: t => [72, 76, 79].forEach((n, i) => nota(hz(n), t + i * .07, .32, .15, "triangle", geral, true)),
  errado: t => nota(230, t, .26, .16, "triangle").frequency.exponentialRampToValueAtTime(140, t + .22),
  estrela: t => { [67, 72, 76, 79, 84].forEach((n, i) => nota(hz(n), t + i * .1, .55, .16, "triangle", geral, true)); [96, 100, 103, 108].forEach((n, i) => nota(hz(n), t + .5 + i * .06, .5, .05, "sine", geral, true)); },
  andar: t => vento(t, .7, .11, 300, 1500),
  nevoa: t => vento(t, 2.4, .2, 700, 190),
  final: t => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79]].forEach((c, i) => c.forEach(n => nota(hz(n), t + i * .24, i === 3 ? 1.8 : .34, .11, "triangle", geral, true))); [84, 88, 91, 96, 100].forEach((n, i) => nota(hz(n), t + 1 + i * .08, .8, .05, "sine", geral, true)); }
};
const guarda = v => { try { localStorage.setItem("som", v); } catch {} };
const S = window.Som = {
  get ligado() { return ligado; },
  ligar() { if (!ctx) montar(); ligado = true; guarda("sim"); ctx.resume(); geral.gain.cancelScheduledValues(0); geral.gain.setTargetAtTime(.8, ctx.currentTime, .15); if (!timer) timer = setInterval(agenda, 90); mostra(); },
  desligar() { ligado = false; guarda("nao"); if (ctx) geral.gain.setTargetAtTime(0, ctx.currentTime, .08); mostra(); },
  clima(m) { modo = m; if (ctx) filtro.frequency.setTargetAtTime(m === "nevoa" ? 420 : m === "dia" ? 4200 : 1500, ctx.currentTime, .7); },
  fx(n) { if (ligado && ctx) fx[n](ctx.currentTime + .01); }
};
const mostra = () => document.querySelectorAll(".somb").forEach(b => { b.setAttribute("aria-pressed", ligado); b.setAttribute("aria-label", ligado ? "Desligar som" : "Ligar som"); });
document.querySelectorAll(".somb").forEach(b => { b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#2a1e35" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9z" fill="#ffcf33"/><path class="ond" d="M15.5 9a4 4 0 010 6M18.5 6a8 8 0 010 12"/><path class="mud" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'; b.addEventListener("click", () => ligado ? S.desligar() : (S.ligar(), S.fx("certo"))); });
mostra();
document.addEventListener("visibilitychange", () => { if (ctx) document.hidden ? ctx.suspend() : ligado && ctx.resume(); });
}
