import { $, $$, finche, tela, carattere } from '../util.js';
import { calmo } from '../scena.js';
// e: effetto sul neurone che riceve (+ eccita, - inibisce, 0.5 modula). f: [farmaco, tipo, spiegazione]
const NT = {
  glutammato: ['Glutammato', '#ffb06b', 1, 'Il principale eccitatore del cervello. Serve ad apprendere; in eccesso, per esempio dopo un ictus, danneggia i neuroni.', ['Ketamina', 'blocca', 'Occupa un tipo di recettore del glutammato, l\'NMDA: anestesia, e a dosi basse un effetto antidepressivo rapido.']],
  gaba: ['GABA', '#8fdcec', -1, 'Il principale freno. Senza di lui l\'attività si propagherebbe fino alla crisi epilettica.', ['Benzodiazepina', 'potenzia', 'Rende il recettore GABA-A più sensibile: meno ansia, più sonno, ma anche assuefazione.']],
  dopamina: ['Dopamina', '#ffd84a', .55, 'Movimento, motivazione, apprendimento dalle ricompense. Non è la "molecola del piacere": segnala che qualcosa vale lo sforzo.', ['Metilfenidato', 'ricaptazione', 'Blocca il recupero: la dopamina resta più a lungo nella fessura. Si usa nell\'ADHD.']],
  serotonina: ['Serotonina', '#d9a5e8', .4, 'Umore, sonno, appetito, dolore. Nel cervello la produce un gruppo di poche centinaia di migliaia di neuroni.', ['Fluoxetina (SSRI)', 'ricaptazione', 'Blocca il recupero in poche ore, ma l\'umore migliora dopo settimane: conta anche l\'adattamento dei circuiti.']],
  acetilcolina: ['Acetilcolina', '#a8e6a1', .9, 'Muove i muscoli e, nel cervello, sostiene attenzione e memoria. Viene spezzata da un enzima nella fessura.', ['Donepezil', 'enzima', 'Frena l\'enzima che la distrugge. Allevia per un periodo i sintomi della malattia di Alzheimer.']],
  noradrenalina: ['Noradrenalina', '#ff9d8a', .6, 'Vigilanza e reazione allo stress. Quasi tutta quella del cervello viene dal minuscolo locus coeruleus, nel ponte.', ['Propranololo', 'blocca', 'Occupa i recettori beta: il cuore rallenta, le mani non tremano prima di un concerto.']],
};
export const html = `<h2>La sinapsi</h2><p class="intro">Tra un neurone e l'altro c'è un vuoto di circa venti milionesimi di millimetro. L'impulso elettrico lo attraversa trasformandosi in chimica.</p>
<div class="riga spazio" id="si-nt">${Object.entries(NT).map(([k, v]) => `<button data-k="${k}">${v[0]}</button>`).join('')}</div>
<div class="due spazio"><div><canvas id="si-cv" class="lab" aria-label="Animazione di una sinapsi: vescicole, molecole, recettori"></canvas></div>
<div><h3 id="si-n"></h3><p id="si-t" style="margin-top:8px"></p><div class="riga"><button class="primario" id="si-imp">Manda un impulso</button><button id="si-f" aria-pressed="false"></button></div><p id="si-ft" style="margin-top:14px;min-height:4.5em"></p>
<div class="manopola"><label>Risposta del neurone che riceve <output id="si-r"></output></label><div style="height:14px;border-radius:7px;background:var(--alto);position:relative;overflow:hidden"><i id="si-b" style="position:absolute;top:0;bottom:0;left:50%;width:0"></i><i style="position:absolute;left:50%;top:0;bottom:0;width:2px;background:var(--ink)"></i></div><p class="nota" style="display:flex;justify-content:space-between"><span>inibito</span><span>eccitato</span></p></div></div></div>
<p class="nota">Simulazione semplificata. Dopamina, serotonina e noradrenalina agiscono su molti recettori diversi e possono sia eccitare sia frenare. Le informazioni sui farmaci sono a scopo didattico.</p>`;
export function avvia() {
  let k = 'glutammato', farm = false, mol = [], ves = [], flash = 0, risp = 0, att = .4; const cv = $('#si-cv'), W = 720, H = 460, R = Array.from({ length: 9 }, (_, i) => ({ x: 120 + i * 60, occ: 0, blo: false }));
  const nuove = () => ves = Array.from({ length: 16 }, () => ({ x: 170 + Math.random() * 380, y: 60 + Math.random() * 105, d: 0 })); nuove();
  const impulso = () => { flash = 1; const v = [...ves].filter(v => !v.d).sort((a, b) => b.y - a.y).slice(0, 4); v.forEach((q, i) => { q.d = .001 + i * .02; }); };
  const scegli = q => { if (q) { k = q; farm = false; } const n = NT[k], f = n[4]; $$('#si-nt button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $('#si-n').textContent = n[0]; $('#si-t').textContent = n[3]; $('#si-f').textContent = (farm ? 'Togli ' : 'Aggiungi ') + f[0]; $('#si-f').setAttribute('aria-pressed', farm); $('#si-ft').textContent = farm ? f[2] : ''; R.forEach((r, i) => r.blo = farm && f[1] === 'blocca' && i % 3 !== 1); if (q) mol = []; };
  const passo = dt => {
    const [, , e, , f] = NT[k], tipo = farm ? f[1] : ''; att -= dt; if (att < 0) { impulso(); att = 2.6; } flash = Math.max(0, flash - dt * 2.2);
    for (const v of ves) if (v.d) { v.d += dt; const y1 = 196; v.y += (y1 - v.y) * Math.min(1, dt * 7); if (v.y > 189) { for (let i = 0; i < 9; i++) mol.push({ x: v.x + (Math.random() - .5) * 22, y: 206, r: null, t: 0 }); v.x = 170 + Math.random() * 380; v.y = 55 + Math.random() * 30; v.d = 0; } }
    let legate = 0; mol = mol.filter(m => {
      m.t += dt; if (m.r) { legate++; m.b -= dt; if (m.b < 0) { m.r.occ--; m.r = null; m.y -= 6; m.pausa = .25; } return true; }
      m.pausa = Math.max(0, (m.pausa ?? 0) - dt); m.x += (Math.random() - .5) * 420 * dt * 1.6; m.y += (Math.random() - .5) * 420 * dt * 1.6 + 16 * dt; m.x = Math.max(75, Math.min(645, m.x)); m.y = Math.max(204, Math.min(297, m.y));
      if (m.y > 286 && !m.pausa) for (const r of R) if (!r.blo && r.occ < 2 && Math.abs(r.x - m.x) < 15) { r.occ++; m.r = r; m.x = r.x + (r.occ - 1.5) * 12; m.y = 302; m.b = tipo === 'potenzia' ? 1.5 : .55; return true; }
      const enz = k === 'acetilcolina', rate = tipo === 'ricaptazione' || tipo === 'enzima' ? .1 : 1; if (enz ? Math.random() < dt * .9 * rate && m.t > .3 : m.y < 214 && m.t > .35 && (Math.abs(m.x - 150) < 45 || Math.abs(m.x - 570) < 45) && Math.random() < dt * 9 * rate) return false; return Math.random() > dt * .16 * rate; });
    const meta = Math.max(-1, Math.min(1, legate / 9 * e * (tipo === 'potenzia' ? 1.35 : 1))); risp += (meta - risp) * Math.min(1, dt * 4);
  };
  const disegna = () => {
    const [g, w, h] = tela(cv, w => w * H / W), s = w / W; g.clearRect(0, 0, w, h); g.save(); g.scale(s, s); const c = NT[k][1];
    g.fillStyle = `rgb(${243 - 0 * flash},${182 + 34 * flash},${168 - 94 * flash})`; g.beginPath(); g.moveTo(290, -10); g.bezierCurveTo(290, 40, 60, 20, 60, 120); g.bezierCurveTo(60, 200, 110, 200, 160, 200); g.lineTo(560, 200); g.bezierCurveTo(610, 200, 660, 200, 660, 120); g.bezierCurveTo(660, 20, 430, 40, 430, -10); g.fill();
    g.fillStyle = '#c9897c'; g.beginPath(); g.moveTo(20, 480); g.bezierCurveTo(20, 330, 40, 310, 110, 310); g.lineTo(610, 310); g.bezierCurveTo(680, 310, 700, 330, 700, 480); g.fill(); if (Math.abs(risp) > .02) { g.globalAlpha = Math.abs(risp) * .75; g.fillStyle = risp > 0 ? '#ffd84a' : '#2d8fb0'; g.fill(); g.globalAlpha = 1; }
    for (const x of [150, 570]) { if (k === 'acetilcolina') continue; g.fillStyle = farm && NT[k][4][1] === 'ricaptazione' ? '#7a2f22' : '#136f8c'; g.beginPath(); g.roundRect(x - 26, 184, 20, 24, 5); g.roundRect(x + 6, 184, 20, 24, 5); g.fill(); if (farm && NT[k][4][1] === 'ricaptazione') { g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(x, 204, 10, 0, 7); g.fill(); } }
    for (const v of ves) { g.fillStyle = '#fff3ec'; g.beginPath(); g.arc(v.x, v.y, 17, 0, 7); g.fill(); g.fillStyle = c; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(v.x + 8.5 * Math.cos(i * 1.05), v.y + 8.5 * Math.sin(i * 1.05), 3.6, 0, 7); g.fill(); } }
    for (const r of R) { g.fillStyle = r.occ ? '#ffd84a' : '#0c4047'; g.beginPath(); g.roundRect(r.x - 17, 300, 12, 30, 5); g.roundRect(r.x + 5, 300, 12, 30, 5); g.fill(); if (r.blo) { g.fillStyle = '#7a2f22'; g.beginPath(); g.arc(r.x, 301, 9, 0, 7); g.fill(); } }
    g.fillStyle = c; for (const m of mol) { g.beginPath(); g.arc(m.x, m.y, 4.4, 0, 7); g.fill(); }
    g.fillStyle = '#0a2a30'; g.font = carattere(18, 700); g.fillText('Neurone che invia', 285, 40); g.fillText('Neurone che riceve', 285, 400); g.font = carattere(17); g.fillText('vescicole', 575, 90); g.fillText('recettori', 616, 352); if (k !== 'acetilcolina') g.fillText('recupero', 76, 172); g.restore();
    $('#si-r').textContent = Math.abs(risp) < .08 ? 'a riposo' : risp > 0 ? 'più attivo' : 'più calmo'; const b = $('#si-b'); b.style.width = Math.abs(risp) * 50 + '%'; b.style.left = risp < 0 ? 50 - Math.abs(risp) * 50 + '%' : '50%'; b.style.background = risp < 0 ? '#6fd0e8' : '#ffd84a';
  };
  $('#si-nt').onclick = e => e.target.dataset.k && scegli(e.target.dataset.k); $('#si-f').onclick = () => { farm = !farm; scegli(); }; $('#si-imp').onclick = () => { impulso(); att = 2.6; if (calmo) { for (let i = 0; i < 70; i++) passo(.016); disegna(); } };
  scegli('glutammato'); for (let i = 0; i < 80; i++) passo(.016); disegna(); if (!calmo) finche(cv, dt => { passo(dt); disegna(); });
}
