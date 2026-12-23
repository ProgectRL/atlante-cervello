export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const mescola = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const semplice = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const cent = (v, d = 0) => v.toLocaleString('it-IT', { maximumFractionDigits: d, minimumFractionDigits: d });
export const morbido = t => t * t * (3 - 2 * t);
/** Esegue f a ogni fotogramma solo mentre l'elemento è visibile sullo schermo. */
export function finche(el, f) {
  let vivo = false, t0 = 0;
  const passo = t => { if (!vivo) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; f(dt, t / 1000); requestAnimationFrame(passo); };
  const io = new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !vivo) { vivo = true; t0 = performance.now(); requestAnimationFrame(passo); } vivo = v; });
  io.observe(el); return io;
}
/** Canvas nitido: restituisce contesto e misure in px CSS. */
export function tela(c, alt) {
  const w = c.clientWidth || 600, h = typeof alt === 'function' ? alt(w) : alt, r = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); c.style.height = h + 'px'; }
  const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); return [x, w, h];
}
export const carattere = (px, peso = 500) => `${peso} ${px}px "Alegreya Sans",sans-serif`;
