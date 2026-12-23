import { $, $$ } from '../util.js';
// [nome, testo, scala sensitiva, scala motoria] — proporzioni indicative ispirate alle mappe di Penfield
const Z = {
  testa: ['Volto', 'Fronte e guance hanno una sensibilità media; i muscoli dell\'espressione occupano molto spazio nella mappa motoria.', 1.25, 1.35],
  labbra: ['Labbra', 'Tra le zone più ricche di recettori: due punti distanti pochi millimetri si distinguono ancora.', 3.6, 3],
  lingua: ['Lingua', 'Parlare e deglutire richiedono un controllo finissimo.', 2.6, 3.4],
  mani: ['Mani', 'Pollice e indice da soli occupano più corteccia di tutto il tronco. Nei lettori esperti di Braille la zona dell\'indice si allarga ancora.', 3.1, 3.5],
  braccia: ['Braccia', 'Tanta pelle, pochi recettori.', .72, .7], tronco: ['Tronco', 'La schiena è una delle zone meno precise: due punti devono distare circa quattro centimetri per essere distinti.', .55, .45],
  gambe: ['Gambe', 'Nella corteccia stanno sulla faccia mediale, dentro la scissura tra gli emisferi.', .58, .5], piedi: ['Piedi', 'La pianta è sensibile, perché serve all\'equilibrio.', 1.35, .9] };
export const html = `<h2>Il corpo nella corteccia</h2><div class="due"><div><p class="intro">Negli anni Trenta Wilder Penfield stimolava la corteccia di pazienti svegli e chiedeva che cosa sentissero. Ne uscì una mappa del corpo, deformata.</p>
<p>Sposta il cursore: il corpo prende le proporzioni che ha nel cervello.</p>
<div class="riga"><button id="om-s" aria-pressed="true">Sensibilità</button><button id="om-m" aria-pressed="false">Movimento</button></div>
<div class="manopola" style="margin-top:18px"><label for="om-q"><span>Com'è fuori</span><span>Com'è nella corteccia</span></label><input type="range" id="om-q" min="0" max="100" value="100"></div>
<div class="organi" id="om-z">${Object.entries(Z).map(([k, z]) => `<button data-z="${k}">${z[0]}</button>`).join('')}</div><p id="om-t" style="font-size:19px;margin-top:16px;min-height:5em"></p>
<div class="riga"><a class="bott" href="#cervello-postcentrale">Corteccia sensitiva in 3D</a><a class="bott" href="#cervello-precentrale">Corteccia motoria in 3D</a></div></div>
<svg class="lab" id="om-svg" viewBox="-75 62 670 450" role="img" aria-label="Figura umana che si deforma secondo lo spazio occupato nella corteccia"></svg></div><p class="nota">Proporzioni indicative. Studi recenti mostrano che tra le zone della mappa motoria si trovano aree che coordinano l'intero corpo: la mappa classica è una buona prima approssimazione.</p>`;
export function avvia(el) {
  let q = 1, mot = 0, sel = 'mani'; const svg = $('#om-svg');
  const disegna = () => {
    const k = z => 1 + (Z[z][2 + mot] - 1) * q, on = z => `data-z="${z}" fill="${z === sel ? '#ffd84a' : '#f3b6a8'}" stroke="${z === sel ? '#ffd84a' : '#f3b6a8'}"`;
    const cx = 260, t = k('testa'), tr = k('tronco'), b = k('braccia'), g = k('gambe'), m = k('mani'), p = k('piedi'), l = k('labbra'), li = k('lingua');
    const rT = 34 * t, yS = 150 + rT * .5, w = 38 * tr + 8, hT = 130 * (.45 + .55 * tr), yB = yS + hT, wB = 17 * b + 3, wG = 24 * g + 4, hG = 150 * (.45 + .55 * g), yT = yS - rT * 1.18;
    const mano = s => { const X = cx + s * (w + 62 + 34 * m), Y = yS + 72; const d = [-62, -31, -6, 18, 78].map((a, i) => { const r = a * Math.PI / 180, L = (i === 4 ? 16 : 25) * m, x0 = X + s * 6 * m * Math.cos(r), y0 = Y + 6 * m * Math.sin(r); return `<line x1="${x0}" y1="${y0}" x2="${x0 + s * L * Math.cos(r)}" y2="${y0 + L * Math.sin(r)}" stroke-width="${6.6 * m}" stroke-linecap="round"/>`; }).join(''); return `<g ${on('mani')}>${d}<circle cx="${X}" cy="${Y}" r="${11 * m}" stroke="none"/></g>`; };
    svg.innerHTML = `<style>#om-svg [data-z]{cursor:pointer}</style>
    ${[1, -1].map(s => `<path ${on('braccia')} fill="none" stroke-width="${wB}" stroke-linecap="round" stroke-linejoin="round" d="M${cx + s * w * .8} ${yS + 14}L${cx + s * (w + 34)} ${yS + 62}L${cx + s * (w + 62 + 30 * m)} ${yS + 72}"/>${mano(s)}<line ${on('gambe')} x1="${cx + s * w * .5}" y1="${yB}" x2="${cx + s * (w * .5 + 8)}" y2="${yB + hG}" stroke-width="${wG}" stroke-linecap="round"/><ellipse ${on('piedi')} cx="${cx + s * (w * .5 + 8 + 15 * p)}" cy="${yB + hG + 8 * p}" rx="${24 * p}" ry="${9.5 * p}"/>`).join('')}
    <rect ${on('tronco')} x="${cx - w}" y="${yS}" width="${w * 2}" height="${hT + 12}" rx="${w * .6}"/><rect ${on('tronco')} x="${cx - 9}" y="${yS - 18}" width="18" height="30"/>
    <ellipse ${on('testa')} cx="${cx}" cy="${yT}" rx="${rT * .86}" ry="${rT}"/><circle cx="${cx - rT * .36}" cy="${yT - rT * .3}" r="${rT * .1 + 1}" fill="#0a2a30"/><circle cx="${cx + rT * .36}" cy="${yT - rT * .3}" r="${rT * .1 + 1}" fill="#0a2a30"/>
    <ellipse ${on('labbra')} style="${sel === 'labbra' ? '' : 'fill:#c9483b'}" stroke="none" cx="${cx}" cy="${yT + rT * .42}" rx="${11 * l}" ry="${5 * l}"/><ellipse ${on('lingua')} style="${sel === 'lingua' ? '' : 'fill:#e88a80'}" stroke="none" cx="${cx}" cy="${yT + rT * .42 + 4.5 * li}" rx="${5.6 * li}" ry="${6.4 * li}"/><path d="M${cx - 10 * l} ${yT + rT * .42}q${10 * l} ${2.5 * l} ${20 * l} 0" stroke="#5b1a12" stroke-width="2.5" fill="none" pointer-events="none"/>`;
    $('#om-t').innerHTML = `<b>${Z[sel][0]}.</b> ${Z[sel][1]}`; $$('#om-z button').forEach(x => x.setAttribute('aria-pressed', x.dataset.z === sel)); $('#om-s').setAttribute('aria-pressed', !mot); $('#om-m').setAttribute('aria-pressed', !!mot);
  };
  el.addEventListener('click', e => { const z = e.target.closest('[data-z]')?.dataset.z; if (z) { sel = z; disegna(); } }); $('#om-q').oninput = e => { q = e.target.value / 100; disegna(); }; $('#om-s').onclick = () => { mot = 0; disegna(); }; $('#om-m').onclick = () => { mot = 1; disegna(); }; disegna();
}
