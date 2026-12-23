import { $, $$, finche, tela, cent, carattere } from '../util.js';
import { calmo } from '../scena.js';
export const fondo = 'scura';
const PARTI = {
  dendriti: ['Dendriti', 'I rami che ricevono: un solo neurone può raccogliere migliaia di contatti.'],
  corpo: ['Corpo cellulare', 'Contiene il nucleo e somma tutti i segnali in arrivo, eccitatori e inibitori.'],
  cono: ['Cono d\'emergenza', 'Il punto della decisione: se la somma supera la soglia, parte l\'impulso.'],
  assone: ['Assone', 'Il cavo d\'uscita. Può essere lungo una frazione di millimetro o più di un metro, come quello che muove l\'alluce.'],
  mielina: ['Guaina mielinica', 'Strati di grasso avvolti da cellule gliali. Isolano l\'assone e accelerano l\'impulso.'],
  nodo: ['Nodo di Ranvier', 'L\'interruzione tra due manicotti di mielina, dove l\'impulso si rigenera saltando da un nodo all\'altro.'],
  terminali: ['Terminali', 'Le estremità che toccano altre cellule e liberano i neurotrasmettitori.'] };
export const html = `<h2>L'impulso nervoso</h2><p class="intro">Un neurone parla con una sola parola, sempre uguale: un impulso elettrico di circa un millesimo di secondo. Il messaggio sta in quante volte la ripete.</p>
<svg class="lab spazio" id="ne-svg" viewBox="0 0 1100 250" role="img" aria-label="Neurone con dendriti, corpo, assone mielinizzato e terminali" style="background:none;overflow:visible">
<g fill="none" stroke="#f3b6a8" stroke-linecap="round" data-p="dendriti"><path d="M150 125C110 90 90 60 50 45M110 82C90 85 70 90 40 85M150 125C105 125 70 130 25 128M150 130C110 160 90 190 55 210M112 160C90 160 70 165 38 170M150 110C145 75 150 50 130 18M147 72C160 55 172 45 180 22" stroke-width="9"/></g>
<path data-p="corpo" d="M125 95q40-35 80 0q22 20 45 28q-30 14-50 34q-40 28-78-6q-22-28 3-56z" fill="#f3b6a8"/><circle cx="165" cy="124" r="15" fill="#a63d2c" pointer-events="none"/>
<path data-p="cono" d="M232 112L292 121V129L228 140z" fill="#ffd84a"/>
<path data-p="assone" d="M285 125H900" stroke="#f3b6a8" stroke-width="8"/>
${[0, 1, 2, 3, 4].map(i => `<rect data-p="mielina" x="${318 + i * 112}" y="104" width="92" height="42" rx="20" fill="#f6efe9"/>${i < 4 ? `<rect data-p="nodo" x="${411 + i * 112}" y="114" width="18" height="22" fill="#ff8a5c"/>` : ''}`).join('')}
<g data-p="terminali" fill="#6fd0e8" stroke="#6fd0e8" stroke-width="7" stroke-linecap="round"><path fill="none" d="M895 125C930 120 960 80 1010 62M895 125C940 125 980 125 1035 125M895 125C930 130 960 170 1010 190M940 97C965 78 975 50 985 28"/><circle cx="1016" cy="60" r="11"/><circle cx="1044" cy="125" r="11"/><circle cx="1016" cy="193" r="11"/><circle cx="988" cy="22" r="11"/></g><circle id="ne-imp" r="13" fill="#fff" opacity="0" pointer-events="none"/></svg>
<div class="riga" id="ne-bott">${Object.entries(PARTI).map(([k, [n]]) => `<button data-p="${k}">${n}</button>`).join('')}</div><p id="ne-testo" style="font-size:19px;min-height:3.2em;margin-top:14px"></p>
<div class="due spazio"><div><h3>Fallo scaricare</h3><canvas class="lab" id="ne-hh" style="margin-top:12px" aria-label="Grafico del potenziale di membrana nel tempo"></canvas>
<div class="cifre"><div><b id="ne-v">-65</b>millivolt adesso</div><div><b id="ne-f">0</b>impulsi al secondo</div></div></div>
<div><p>Questa è una simulazione vera: risolve le equazioni con cui Alan Hodgkin e Andrew Huxley descrissero nel 1952 l'assone gigante del calamaro.</p>
<div class="manopola"><label for="ne-i">Corrente in ingresso <output id="ne-io"></output></label><input type="range" id="ne-i" min="0" max="30" step="0.5" value="10"></div>
<div class="riga"><button id="ne-colpo">Una scossa breve</button><button id="ne-na" aria-pressed="false">Blocca il sodio</button><button id="ne-k" aria-pressed="false">Blocca il potassio</button></div><p id="ne-dice" style="margin-top:14px;min-height:5em"></p></div></div>
<h3 class="spazio">Con e senza mielina</h3><p>Dal piede al cervello ci sono circa 1,7 metri. Le fibre mieliniche più veloci superano i 100 metri al secondo; quelle nude, del dolore lento, stanno attorno a 1.</p>
<div id="ne-gara"><div class="corsia"><span>Con mielina</span><i></i><b></b></div><div class="corsia"><span>Senza mielina</span><i></i><b></b></div></div><button id="ne-parti" style="margin-top:10px">Avvia la gara in tempo reale</button>
<style>.corsia{display:grid;grid-template-columns:8em minmax(0,1fr) 5.5em;gap:14px;align-items:center;margin:9px 0}.corsia i{display:block;height:14px;border-radius:7px;background:linear-gradient(var(--nervo),var(--nervo)) 0/var(--p,0%) 100% no-repeat var(--alto)}#ne-svg [data-p]{cursor:pointer;transition:opacity .2s}#ne-svg.sc [data-p]:not(.on){opacity:.28}</style>`;

export function avvia(el) {
  // anatomia
  const svg = $('#ne-svg'); const mostra = k => { svg.classList.add('sc'); $$('[data-p]', el).forEach(n => { n.classList.toggle('on', n.dataset.p === k); if (n.tagName === 'BUTTON') n.setAttribute('aria-pressed', n.dataset.p === k); }); $('#ne-testo').innerHTML = `<b>${PARTI[k][0]}.</b> ${PARTI[k][1]}`; };
  el.addEventListener('click', e => { const k = e.target.closest('[data-p]')?.dataset.p; if (k) mostra(k); }); mostra('cono'); svg.classList.remove('sc');
  // Hodgkin-Huxley (parametri classici, mV e ms)
  let V = -65, m = .053, h = .596, n = .318, I = 10, na = 1, k = 1, colpo = 0, tempo = 0, su = false; const traccia = [], picchi = [];
  const x = (a, b) => Math.abs(b) < 1e-6 ? a : 0; const am = v => x(1, v + 40) || .1 * (v + 40) / (1 - Math.exp(-(v + 40) / 10)), bm = v => 4 * Math.exp(-(v + 65) / 18), ah = v => .07 * Math.exp(-(v + 65) / 20), bh = v => 1 / (1 + Math.exp(-(v + 35) / 10)), an = v => x(.1, v + 55) || .01 * (v + 55) / (1 - Math.exp(-(v + 55) / 10)), bn = v => .125 * Math.exp(-(v + 65) / 80);
  const passo = dt => { const INa = 120 * na * m ** 3 * h * (V - 50), IK = 36 * k * n ** 4 * (V + 77), IL = .3 * (V + 54.387); const c = I + (colpo > 0 ? 35 : 0); colpo -= dt; const v = V; V += dt * (c - INa - IK - IL); m += dt * (am(v) * (1 - m) - bm(v) * m); h += dt * (ah(v) * (1 - h) - bh(v) * h); n += dt * (an(v) * (1 - n) - bn(v) * n); tempo += dt; if (V > 0 && !su) { su = true; picchi.push(tempo); } if (V < -30) su = false; };
  const avanza = ms => { const N = Math.round(ms / .01); for (let i = 0; i < N; i++) { passo(.01); if (i % 10 === 0) traccia.push(V); } if (traccia.length > 1200) traccia.splice(0, traccia.length - 1200); while (picchi.length && picchi[0] < tempo - 120) picchi.shift(); };
  const cv = $('#ne-hh'); const disegna = () => { const [g, w, H] = tela(cv, w => Math.max(230, Math.min(330, w * .42))); g.clearRect(0, 0, w, H); const y = v => 16 + (50 - v) / 135 * (H - 32); g.font = carattere(14); g.lineWidth = 1; for (const [v, t] of [[50, '+50'], [0, '0'], [-55, 'soglia, circa -55'], [-65, '']]) { g.strokeStyle = v === -55 ? '#ff8a5c' : '#2b6972'; g.setLineDash(v === -55 ? [5, 5] : []); g.beginPath(); g.moveTo(0, y(v)); g.lineTo(w, y(v)); g.stroke(); g.fillStyle = v === -55 ? '#ff8a5c' : '#b9d2d2'; g.fillText(t, 8, y(v) - 5); } g.setLineDash([]); g.strokeStyle = '#ffd84a'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); traccia.forEach((v, i) => g.lineTo(w - (traccia.length - i) * w / 1200, y(v))); g.stroke(); $('#ne-v').textContent = cent(V); const fr = picchi.length > 1 ? 1000 * (picchi.length - 1) / (picchi.at(-1) - picchi[0]) : 0; $('#ne-f').textContent = cent(tempo - (picchi.at(-1) ?? -99) > 45 ? 0 : fr); };
  const dice = () => { $('#ne-io').textContent = cent(I, 1) + ' µA/cm²'; $('#ne-dice').textContent = !na ? 'Senza canali del sodio l\'impulso non parte, qualunque sia la corrente. È così che agiscono gli anestetici locali e la tetrodotossina del pesce palla.' : !k ? 'Senza canali del potassio la membrana sale ma non riesce a tornare a riposo: il neurone resta bloccato e non può ripetere l\'impulso.' : I < 6.5 ? 'Sotto una certa corrente il neurone tace, o risponde con un impulso isolato. Prova la scossa breve: o parte un impulso intero, o niente.' : 'Alza la corrente: gli impulsi non diventano più alti, diventano più frequenti. È la legge del tutto o nulla.'; };
  $('#ne-i').oninput = e => { I = +e.target.value; dice(); }; $('#ne-colpo').onclick = () => { colpo = 1; if (calmo) { avanza(60); disegna(); } };
  const inter = (id, f) => $(id).onclick = e => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on); f(on ? 0 : 1); dice(); if (calmo) { avanza(110); disegna(); } }; inter('#ne-na', v => na = v); inter('#ne-k', v => k = v);
  dice(); avanza(120); disegna(); if (calmo) $('#ne-i').addEventListener('change', () => { avanza(120); disegna(); }); else finche(cv, dt => { avanza(Math.min(1.2, dt * 26)); disegna(); });
  if (!calmo) finche(svg, (dt, t) => { const u = (t % 2.6) / 1.7, i = $('#ne-imp'); i.setAttribute('opacity', u < 1 ? 1 : 0); i.setAttribute('cx', 250 + u * 640); i.setAttribute('cy', 125); });
  // gara
  $('#ne-parti').onclick = () => { const t0 = performance.now(), c = $$('.corsia', el), T = [17, 1700]; const f = t => { const q = t - t0; c.forEach((r, i) => { const u = Math.min(1, q / T[i]); $('i', r).style.setProperty('--p', u * 100 + '%'); $('b', r).textContent = u < 1 ? '' : T[i] < 100 ? '17 ms' : '1,7 s'; }); q < 1750 && requestAnimationFrame(f); }; requestAnimationFrame(f); };
}
