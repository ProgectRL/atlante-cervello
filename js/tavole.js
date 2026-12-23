// Sezione 2: tavole anatomiche. Le immagini nascono dal modello 3D; una seconda immagine
// a colori piatti (…-id.png) dice quale struttura c'è sotto ogni punto.
import { PER_ID, GRUPPI } from '../data/parti.js';
import { $, $$, mescola } from './util.js';
let T, ID, t, scelta, muta = false, viste = new Set, mappa, ord = [];
const NS = 'http://www.w3.org/2000/svg';

export async function avvia(el) {
  [T, ID] = await Promise.all(['tavole', 'tavole-id'].map(f => fetch(`data/${f}.json`).then(r => r.json())));
  el.innerHTML = `<div class="indice" id="t-ind">${T.map(x => `<button data-t="${x.id}">${x.n}</button>`).join('')}</div>
  <div class="fascia"><div class="due" style="grid-template-columns:minmax(0,1fr)">
    <div style="display:flex;flex-wrap:wrap;gap:14px 40px;justify-content:space-between;align-items:end"><div style="flex:1 1 420px"><h1 id="t-n"></h1><p class="intro" id="t-x"></p></div>
    <div class="riga"><button id="t-nomi" aria-pressed="true">Con i nomi</button><button id="t-muta" aria-pressed="false">Tavola muta</button></div></div></div>
    <div class="spazio due tavola-due"><div><div class="tavola"><div class="telaio"><div class="foglio"><img id="t-img" alt=""><canvas id="t-cv"></canvas></div><svg id="t-svg" aria-hidden="true"></svg><div id="t-eti"></div></div><div class="elenco-eti" id="t-elenco"></div><div class="didascalia"><span id="t-l"></span><span id="t-num"></span></div></div>
    <p class="nota" style="margin-top:10px">Tavole ricavate dallo stesso modello della sezione 3D. Colori convenzionali, uno per lobo o sistema.</p></div>
    <div class="scheda" id="t-scheda" aria-live="polite"></div></div></div>`;
  $('#t-ind').onclick = e => e.target.dataset.t && (location.hash = 'tavole-' + e.target.dataset.t);
  $('#t-nomi').onclick = () => modo(false); $('#t-muta').onclick = () => modo(true);
  const cv = $('#t-cv'); let sopra;
  cv.onpointermove = e => { const i = sotto(e); if (i !== sopra) { sopra = i; colora(i || scelta); cv.style.cursor = i ? 'pointer' : 'default'; } };
  cv.onpointerleave = () => { sopra = null; colora(scelta); };
  cv.onclick = e => { const i = sotto(e); if (i) scegli(i); };
  for (const c of ['#t-eti', '#t-elenco']) { $(c).onclick = e => { const b = e.target.closest('button'); if (b) scegli(b.dataset.id); }; }
  $('#t-eti').onpointerover = e => e.target.dataset.id && colora(e.target.dataset.id); $('#t-eti').onpointerout = () => colora(scelta);
  new ResizeObserver(() => t && etichette()).observe($('.telaio', el));
}
export function entra(id) { apri(T.find(x => x.id === id) ?? t ?? T[0]); }
function modo(m) { muta = m; viste.clear(); scelta = null; $('#t-nomi').setAttribute('aria-pressed', !m); $('#t-muta').setAttribute('aria-pressed', m); if (m) ord = mescola(t.e.map((_, i) => i)); etichette(); colora(); testo(); }
async function apri(x) {
  if (t === x) return; t = x; scelta = null; viste.clear(); mappa = null;
  $$('#t-ind button').forEach(b => { const q = b.dataset.t === x.id; b.setAttribute('aria-pressed', q); if (q) $('#t-ind').scrollLeft = b.offsetLeft - 40; });
  $('#t-n').textContent = x.n; $('#t-x').textContent = x.x; $('#t-l').textContent = x.l; $('#t-num').textContent = `Tavola ${T.indexOf(x) + 1} di ${T.length}`;
  const im = $('#t-img'); im.alt = x.n; im.style.aspectRatio = x.r; im.src = `img/tavola-${x.id}.webp`;
  $('.telaio').style.setProperty('--r', x.r);
  etichette(); testo(); colora();
  const m = new Image; m.src = `img/tavola-${x.id}-id.png`; await m.decode(); if (t !== x) return;
  const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0);
  mappa = g.getImageData(0, 0, m.width, m.height); const cv = $('#t-cv'); cv.width = m.width; cv.height = m.height; colora();
}
const leggi = i => mappa.data[i * 4 + 2] > 100 ? ID[mappa.data[i * 4] - 1] : null;
function sotto(e) { if (!mappa) return; const b = e.target.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width * mappa.width | 0, y = (e.clientY - b.top) / b.height * mappa.height | 0; return leggi(x + y * mappa.width); }
function colora(id) {
  const cv = $('#t-cv'), g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  $$('#t-eti [data-id], #t-svg [data-id]').forEach(n => n.classList.toggle('on', n.dataset.id === id));
  if (!id || !mappa) return;
  const k = ID.indexOf(id) + 1, o = g.createImageData(mappa.width, mappa.height), W = mappa.width, d = mappa.data, q = i => d[i * 4] === k && d[i * 4 + 2] > 100;
  for (let i = W; i < W * (mappa.height - 1); i++) {
    if (!d[i * 4 + 2]) continue; const j = i * 4;
    if (!q(i)) { o.data.set([255, 247, 243, 130], j); continue; }
    if (!q(i - 1) || !q(i + 1) || !q(i - W) || !q(i + W)) o.data.set([192, 44, 18, 255], j);
  }
  g.putImageData(o, 0, 0);
}
function etichette() {
  const tel = $('.telaio'), f = $('.foglio'), W = tel.clientWidth, H = tel.clientHeight, fx = f.offsetLeft, fw = f.offsetWidth, fh = f.offsetHeight, fy = f.offsetTop;
  const sv = $('#t-svg'), box = $('#t-eti'); sv.setAttribute('viewBox', `0 0 ${W} ${H}`); sv.replaceChildren(); box.replaceChildren();
  const stretto = getComputedStyle(sv).display === 'none' || innerWidth < 821;
  $('#t-elenco').innerHTML = t.e.map((e, i) => `<button data-id="${e.id}">${nome(e, i)}</button>`).join('');
  if (stretto || !H) return;
  const col = { sx: [], dx: [] }; const ord2 = [...t.e].sort((a, b) => a.x - b.x), meta = Math.ceil(ord2.length / 2);
  ord2.forEach((e, i) => col[i < meta ? 'sx' : 'dx'].push(e));
  for (const l in col) {
    const v = col[l].sort((a, b) => a.y - b.y), passo = Math.min(46, (H - 20) / v.length); let ys = v.map(e => fy + e.y * fh);
    for (let k = 0; k < 60; k++) for (let i = 1; i < ys.length; i++) { const d = passo - (ys[i] - ys[i - 1]); if (d > 0) { ys[i] += d / 2; ys[i - 1] -= d / 2; } }
    const giu = Math.max(0, 18 - ys[0]); ys = ys.map(y => y + giu); const su = Math.max(0, ys.at(-1) - (H - 18)); ys = ys.map(y => y - su);
    v.forEach((e, i) => {
      const b = document.createElement('button'); b.className = `eti ${l}` + (muta && !viste.has(e.id) ? ' muta' : ''); b.dataset.id = e.id; b.style.top = ys[i] + 'px'; b.textContent = nome(e, t.e.indexOf(e)); box.append(b);
      const x0 = l === 'sx' ? W * .208 : W * .792, x1 = l === 'sx' ? x0 + 16 : x0 - 16, p = document.createElementNS(NS, 'polyline');
      p.setAttribute('points', `${x0},${ys[i]} ${x1},${ys[i]} ${fx + e.x * fw},${fy + e.y * fh}`); p.dataset.id = e.id; sv.append(p);
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', fx + e.x * fw); c.setAttribute('cy', fy + e.y * fh); c.setAttribute('r', 2.6); c.setAttribute('fill', '#0a2a30'); sv.append(c);
    });
  }
}
const corto = n => n.replace(/ \((?!fisi).*\)/, '').replace('Ventricolo laterale, ', 'Ventricolo: ').replace('Talamo, ', 'Talamo: ').replace('Giro frontale inferiore, parte', 'Frontale inf., parte').replace('Sostanza bianca dell\'emisfero', 'Sostanza bianca').replace('Sostanza bianca del cervelletto', 'Albero della vita').replace(' del cervelletto', '');
const nome = (e, i) => muta && !viste.has(e.id) ? String(ord[i] + 1) : corto(PER_ID[e.id].n);
function scegli(id) { scelta = id; viste.add(id); if (muta) etichette(); colora(id); testo(); if (innerWidth < 821) $('#t-scheda').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
function testo() {
  const el = $('#t-scheda');
  if (!scelta) { el.innerHTML = muta ? `<h2>Tavola muta</h2><p style="margin-top:10px">I nomi sono nascosti. Pensa a come si chiama la parte, poi tocca il numero o la struttura per controllare.</p><p class="segno" style="color:var(--rosa)">${viste.size} di ${t.e.length}</p>` : `<h2>Tocca una parte</h2><p style="margin-top:10px">Ogni etichetta apre la scheda della struttura: posizione, funzione, che cosa succede se si lesiona. Anche le parti senza etichetta rispondono al tocco.</p>`; return; }
  const d = PER_ID[scelta];
  el.innerHTML = `<span class="grup" style="--c:${GRUPPI[d.g].c}">${GRUPPI[d.g].n}</span><h2>${d.n}</h2><span class="lat">${d.l}</span><dl><dt>Dove si trova</dt><dd>${d.dove}</dd><dt>Che cosa fa</dt><dd>${d.fa}</dd><dt>Se si lesiona</dt><dd>${d.danno}</dd></dl><a class="bott primario" href="#cervello-${d.id}">Vedila in 3D</a>${muta ? `<p class="nota" style="margin-top:14px">Viste ${viste.size} strutture.</p>` : ''}`;
}
