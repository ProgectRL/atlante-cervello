import { $, $$, tela, cent } from '../util.js';
import { calmo } from '../scena.js';
export const fondo = 'rosa';
// Rete di Hopfield 12×12; pesi con la regola di proiezione, che separa bene ricordi simili tra loro.
const F = { Cuore: '............|..##....##..|.####..####.|############|############|############|.##########.|..########..|...######...|....####....|.....##.....|............', Casa: '.....##.....|....####....|...######...|..########..|.##########.|############|.##......##.|.##.###..##.|.##.###..##.|.##.###..##.|.##.###..##.|.##.###..##.', Gatto: '#........#..|##......##..|###.##.###..|##########..|##.####.##..|##########..|####..####..|.########...|..######...#|..#######.##|..##########|..##..##.##.', Nota: '....########|....########|....##....##|....##....##|....##....##|....##....##|....##....##|....##....##|.#####.#####|############|#####.#####.|.###...###..' };
const N = 144, nomi = Object.keys(F), P = nomi.map(k => [...F[k].replaceAll('|', '')].map(c => c === '#' ? 1 : -1));
export const html = `<h2>Una rete che ricorda</h2><div class="due"><div><p class="intro">Un ricordo non sta in un neurone, ma nel modo in cui tanti neuroni sono collegati. Basta un frammento per far riemergere il resto.</p>
<p>Questa rete di 144 neuroni ha imparato quattro figure. Scegline una, rovinala o ridisegnala a mano, poi lasciala ricordare.</p>
<div class="riga" id="me-f">${nomi.map((n, i) => `<button data-i="${i}">${n}</button>`).join('')}</div>
<div class="riga" style="margin-top:12px"><button id="me-rum">Aggiungi disturbo</button><button id="me-mez">Cancella metà</button><button id="me-ric" class="primario">Ricorda</button></div>
<div class="manopola" style="margin-top:22px"><label for="me-les">Connessioni tagliate <output id="me-lo">0%</output></label><input type="range" id="me-les" min="0" max="95" step="5" value="0"></div>
<p id="me-msg" style="min-height:3.6em;font-size:19px"></p></div><canvas id="me-cv" class="lab" style="cursor:crosshair;touch-action:none;max-width:480px;margin-inline:auto" aria-label="Griglia di neuroni da disegnare"></canvas></div>
<p class="nota">È il modello proposto da John Hopfield nel 1982, premio Nobel per la fisica nel 2024. I ricordi si degradano con dolcezza: anche tagliando molte connessioni la figura resta riconoscibile, un po' come nel cervello.</p>`;
export function avvia() {
  // pesi = Pᵀ (P Pᵀ)⁻¹ P
  const n = P.length, G = P.map(a => P.map(b => a.reduce((s, x, i) => s + x * b[i], 0))), A = G.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]);
  for (let i = 0; i < n; i++) { const d = A[i][i]; A[i] = A[i].map(x => x / d); for (let j = 0; j < n; j++) if (j !== i) { const f = A[j][i]; A[j] = A[j].map((x, k) => x - f * A[i][k]); } }
  const inv = A.map(r => r.slice(n)), J = new Float32Array(N * N), caso = Float32Array.from({ length: N * N }, Math.random);
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (a !== b) { let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += P[i][a] * inv[i][j] * P[j][b]; J[a * N + b] = s; }
  let S = P[2].slice(), les = 0, gira = 0, ferma = false; const cv = $('#me-cv'), dice = t => $('#me-msg').textContent = t;
  const disegna = () => { const [g, w] = tela(cv, w => w), q = w / 12; g.fillStyle = '#082f35'; g.fillRect(0, 0, w, w); S.forEach((v, i) => { const x = i % 12, y = i / 12 | 0; g.fillStyle = v > 0 ? '#ffd84a' : '#145059'; g.beginPath(); g.arc((x + .5) * q, (y + .5) * q, q * (v > 0 ? .43 : v ? .2 : .07), 0, 7); g.fill(); }); };
  const somiglia = () => { const s = P.map(p => p.reduce((a, x, i) => a + (x === S[i]), 0) / N); const m = Math.max(...s); return [nomi[s.indexOf(m)], m]; };
  const giro = () => { let c = 0; const T = S.slice(); for (let a = 0; a < N; a++) { let s = 0; for (let b = 0; b < N; b++) if (caso[a * N + b] >= les) s += J[a * N + b] * S[b]; const v = s >= 0 ? 1 : -1; if (v !== S[a]) { c++; if (calmo || Math.random() < .3) T[a] = v; } } S = T; return c; };
  const ricorda = () => { const io = ++gira; let k = 0; const f = () => { if (io !== gira) return; const c = giro(); disegna(); if (c && k++ < 45) return setTimeout(f, calmo ? 0 : 75); const [q, m] = somiglia(); dice(m > .985 ? `Ricordo ritrovato: ${q}.` : m > .85 ? `Assomiglia a: ${q}, ma con qualche errore (${cent(m * 100)}% dei neuroni al posto giusto).` : 'Un falso ricordo: la rete si è fermata su una figura che non ha mai imparato.'); }; f(); };
  $('#me-f').onclick = e => { if (!e.target.dataset.i) return; gira++; S = P[e.target.dataset.i].slice(); disegna(); dice('Ricordo intatto. Ora rovinalo.'); };
  $('#me-rum').onclick = () => { gira++; S = S.map(v => Math.random() < .25 ? -v : v); disegna(); dice('Un neurone su quattro ha cambiato stato.'); }; $('#me-mez').onclick = () => { gira++; S = S.map((v, i) => i >= 72 ? 0 : v); disegna(); dice('Della metà inferiore non resta più nulla: la rete deve ricostruirla.'); };
  $('#me-ric').onclick = ricorda; $('#me-les').oninput = e => { les = e.target.value / 100; $('#me-lo').textContent = e.target.value + '%'; };
  let pen = 0; const punto = e => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 12 | 0, y = (e.clientY - b.top) / b.height * 12 | 0; if (x < 0 || y < 0 || x > 11 || y > 11) return; const i = x + y * 12; if (!pen) pen = S[i] > 0 ? -1 : 1; S[i] = pen; disegna(); };
  cv.onpointerdown = e => { gira++; pen = 0; cv.setPointerCapture(e.pointerId); punto(e); }; cv.onpointermove = e => e.buttons && pen && punto(e); cv.onpointerup = () => pen = 0;
  S = S.map((v, i) => i >= 84 ? -1 : (i * 7919) % 11 === 0 ? -v : v); dice('Ecco un gatto rovinato. Premi Ricorda.'); new ResizeObserver(disegna).observe(cv);
}
