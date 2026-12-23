// Sezione 1: il cervello in 3D, da ruotare, smontare, tagliare.
import { Scena, scarica, materiale, tappo, conAO, THREE, calmo } from './scena.js';
import { PARTI, PER_ID, GRUPPI } from '../data/parti.js';
import { PERCORSI } from '../data/percorsi.js';
import { $, $$, mescola, semplice, morbido } from './util.js';

const PESO = 1467184; // byte del modello, per la barra di avanzamento
const VISTE = { 'Sinistra': [3.7, .4, .9], 'Destra': [-3.7, .4, .9], 'Fronte': [0, .3, 3.9], 'Retro': [0, .5, -3.9], 'Alto': [0, 4, .02], 'Base': [0, -4, .02], 'Tre quarti': [2.75, 1.05, 2.35] };
const MIRA = [0, .05, 0];
let S, pezzi = [], scelto = null, esploso = 0, meta = 0, passo = null, sfida = null, sposta = false;
const strati = Object.fromEntries(Object.keys(GRUPPI).map(g => [g, g !== 'occhi']));
const lati = { 1: true, '-1': true };
const storia = [];
const taglio = { asse: '', q: 50, piano: new THREE.Plane() };

const lato = p => p.lato === 0 ? '' : p.lato > 0 ? 'sinistra' : 'destra';
const pezzo = (id, l) => pezzi.find(p => p.id === id && (l === undefined || p.lato === l || p.lato === 0));

export async function avvia() {
  S = new Scena($('#c-palco'), { pos: VISTE['Tre quarti'], min: .8, max: 14 });
  interfaccia(); scheda(); sincronizza();
  const barra = $('#c-attesa progress');
  const g = await scarica('models/cervello.glb', n => barra.value = Math.min(1, n / PESO));
  for (const n of [...g.scene.children]) {
    const d = PER_ID[n.name]; if (!d) continue;
    n.updateMatrix(); conAO(n.geometry, {});
    const unico = d.mediano || d.id === 'ipofisi';
    const c = new THREE.Box3().setFromBufferAttribute(n.geometry.attributes.position).applyMatrix4(n.matrix).getCenter(new THREE.Vector3());
    for (const l of unico ? [0] : [1, -1]) {
      const m = materiale(GRUPPI[d.g].c, { ruvido: d.g === 'ventricoli' ? .3 : .55 }); conAO(n.geometry, m);
      const mesh = new THREE.Mesh(n.geometry, m); mesh.applyMatrix4(n.matrix);
      const cap = new THREE.Mesh(n.geometry, tappo(GRUPPI[d.g].c)); cap.applyMatrix4(n.matrix); cap.visible = false;
      const G = new THREE.Group(); if (l < 0) G.scale.x = -1; G.add(mesh, cap); S.s.add(G);
      const centro = c.clone(); if (l < 0) centro.x *= -1; if (!l) centro.x = 0;
      const p = { id: d.id, d, g: d.g, lato: l, G, mesh, cap, centro, mano: new THREE.Vector3(), via: false, ghost: false };
      p.vet = vettore(p); mesh.userData.p = p; pezzi.push(p);
    }
  }
  $('#c-attesa').remove();
  S.compiti.add(anima);
  puntatore(); aggiorna(); S.accendi(true);
}
export function entra(id) { S?.accendi(true); if (id && PER_ID[id]) { scegli(pezzo(id, 1), true); } }
export function esci() { S.accendi(false); }

/** Direzione in cui il pezzo si allontana quando si smonta: dal centro verso l'esterno, a gusci. */
function vettore(p) {
  const v = p.centro.clone().multiplyScalar(.95), s = p.lato;
  if (s) v.x += s * .24;
  if (p.id === 'bianca-emisfero') v.set(s * .34, .98, -.1);
  if (p.id === 'corpo-calloso') v.set(s * .12, .72, 0);
  if (p.g === 'cervelletto') { v.y -= .35; v.z -= .3; }
  if (p.id === 'albero-vita') v.set(s * .4, -1.15, -.8);
  if (p.g === 'tronco') v.y -= .3;
  if (p.g === 'ventricoli') v.y += .3;
  if (p.g === 'basali') v.x += s * .12;
  return v;
}
function anima(dt) {
  let mosso = false; const prima = 1 + morbido(esploso) * .75;
  if (Math.abs(meta - esploso) > .0005) { esploso += (meta - esploso) * Math.min(1, dt * (calmo ? 60 : 7)); mosso = true; } else esploso = meta;
  for (const p of pezzi) if (p.torna) { p.mano.multiplyScalar(Math.max(0, 1 - dt * (calmo ? 60 : 8))); if (p.mano.length() < .002) { p.mano.set(0, 0, 0); p.torna = false; } mosso = true; }
  const dopo = 1 + morbido(esploso) * .75;
  if (dopo !== prima) S.cam.position.sub(S.c.target).multiplyScalar(dopo / prima).add(S.c.target); // allarga l'inquadratura mentre si smonta
  if (mosso) disponi();
  return mosso;
}
function disponi() {
  const e = morbido(esploso);
  for (const p of pezzi) { p.G.position.copy(p.vet).multiplyScalar(e).add(p.mano); p.mesh.material.userData.u.uOmbra.value = 1 - .55 * e; }
  S.chiedi();
}

/** Ricalcola visibilità, fantasmi ed evidenze. */
function aggiorna() {
  const passi = passo && PERCORSI[passo.i].passi, ora = passo && passi[passo.k], tutti = passo && new Set(passi.flatMap(x => x.p));
  const nasc = scelto && !passo && !sfida && svelare(scelto);
  for (const p of pezzi) {
    let vis = strati[p.g] && !p.via && (p.lato === 0 || lati[p.lato]), ghost = false, luce = 0;
    if (passo) {
      const mio = ora.p.includes(p.id);
      vis = mio || tutti.has(p.id) || (p.g !== 'occhi' && p.g !== 'bianca');
      if (ora.lato && p.lato === ora.lato) vis = mio && p.g === 'occhi';
      ghost = !mio; luce = mio ? .8 : 0;
    } else if (scelto) {
      if (p === scelto) { vis = true; luce = .6; }
      else if (scelto.solo) vis = false;
      else if (nasc && !fuori(p, scelto)) ghost = true;
    }
    p.ghost = ghost; p.G.visible = vis;
    const m = p.mesh.material, op = ghost ? (passo && tutti.has(p.id) ? .22 : .07) : 1;
    m.opacity = op; m.transparent = op < 1; m.depthWrite = op === 1;
    m.userData.u.uLuce.value = luce;
    m.userData.u.uFant.value = +ghost;
    m.side = taglio.asse || ghost ? THREE.FrontSide : THREE.DoubleSide;
    const chiave = m.side + '/' + m.transparent; if (m.userData.k !== chiave) { m.userData.k = chiave; m.needsUpdate = true; }
    p.cap.visible = !!taglio.asse && !ghost;
    p.mesh.renderOrder = ghost ? 2 : 0;
  }
  S.r.clippingPlanes = taglio.asse ? [taglio.piano] : [];
  $$('.voce').forEach(b => b.setAttribute('aria-current', b.dataset.id === scelto?.id));
  S.chiedi();
}
const superficiali = new Set(['frontale', 'parietale', 'temporale', 'occipitale', 'cervelletto', 'tronco', 'occhi']);
const svelare = p => esploso < .25 && !taglio.asse && p.mano.length() < .1 && (!superficiali.has(p.g) || ['heschl', 'planum-temp', 'planum-pol', 'nuclei-cereb', 'albero-vita', 'nucleo-rosso', 'sostanza-nera'].includes(p.id));
const fuori = (p, s) => p.g === s.g && !['bianca', 'insula', 'limbico', 'temporale', 'cervelletto'].includes(s.g);

export function scegli(p, muovi) {
  if (scelto) scelto.solo = false;
  scelto = p; if (p) { passo = null; sfida = null; strati[p.g] = true; p.via = false; if (p.lato) lati[p.lato] = true; }
  if (p && muovi) {
    const d = p.centro.clone(); d.x = d.x || .6 * (p.lato || 1); if (d.length() < .3) d.set((p.lato || 1) * .8, .3, .6);
    d.x += p.lato * .25; d.normalize().multiplyScalar(3.5); S.vai([d.x, d.y, d.z], MIRA);
  }
  sincronizza(); aggiorna(); scheda();
}

// ————— scheda a destra
function scheda() {
  const el = $('#c-scheda'); el.className = 'lato destro scheda';
  if (passo) return schedaPercorso(el);
  if (sfida) return schedaSfida(el);
  if (!scelto) {
    el.innerHTML = `<h1 style="font-size:34px">Un cervello da smontare</h1>
      <p style="margin-top:12px">Trascina per ruotarlo, pizzica o usa la rotella per avvicinarti. Tocca una parte per sapere come si chiama, che cosa fa e che cosa succede se si lesiona.</p>
      <p>Con <b>Smonta</b> le ${PARTI.length} strutture si allontanano; con <b>Sposta a mano</b> le togli una a una. <b>Taglia</b> mostra l'interno come in una sezione anatomica.</p>
      <div class="riga"><button class="primario" data-fai="demo">Smontalo</button><button data-fai="percorsi">Segui un percorso</button></div>
      <p class="nota" style="margin-top:18px">Il modello viene da un atlante del cervello umano adulto dell'Allen Institute. L'emisfero destro è lo specchio del sinistro.</p>`;
    $('[data-fai=demo]', el).onclick = () => smonta(.75); $('[data-fai=percorsi]', el).onclick = () => scheda_sin('percorsi');
    return;
  }
  const { d } = scelto, l = lato(scelto);
  el.innerHTML = `<span class="grup" style="--c:${GRUPPI[d.g].c}">${GRUPPI[d.g].n}${l ? ', parte ' + l : ''}</span>
    <h2>${d.n}</h2><span class="lat">${d.l}</span>
    <dl><dt>Dove si trova</dt><dd>${d.dove}</dd><dt>Che cosa fa</dt><dd>${d.fa}</dd><dt>Se si lesiona</dt><dd>${d.danno}</dd></dl>
    <div class="riga"><button data-b="solo" aria-pressed="${!!scelto.solo}">Isola</button><button data-b="via">Togli</button>${scelto.lato ? '<button data-b="lato">Altro lato</button>' : ''}<button data-b="chiudi">Chiudi</button></div>`;
  el.onclick = e => {
    const b = e.target.dataset?.b; if (!b || !scelto) return;
    if (b === 'solo') { scelto.solo = !scelto.solo; aggiorna(); scheda(); }
    if (b === 'via') togli(scelto);
    if (b === 'lato') scegli(pezzo(scelto.id, -scelto.lato), true);
    if (b === 'chiudi') scegli(null);
  };
}
function togli(p) { p.via = true; storia.push({ p, via: true }); if (scelto === p) { p.solo = false; scelto = null; } aggiorna(); scheda(); bottoni(); }

function schedaPercorso(el) {
  const P = PERCORSI[passo.i], q = P.passi[passo.k], fine = passo.k === P.passi.length - 1;
  el.innerHTML = `<span class="grup" style="--c:var(--nervo)">${P.t}</span><h2>${q.t}</h2>
    <div class="passi" aria-label="Passo ${passo.k + 1} di ${P.passi.length}">${P.passi.map((_, i) => `<span class="${i <= passo.k ? 'on' : ''}"></span>`).join('')}</div>
    <p style="font-size:18.5px">${q.x}</p><p class="nota">Accese: ${q.p.map(i => PER_ID[i].n.replace(/ \(.*/, '')).join('; ')}.</p>
    <div class="riga"><button id="p-ind" ${passo.k ? '' : 'disabled'}>Indietro</button><button class="primario" id="p-av">${fine ? 'Fine' : 'Avanti'}</button><button id="p-esci">Esci</button></div>`;
  $('#p-ind').onclick = () => vaiPasso(passo.i, passo.k - 1);
  $('#p-av').onclick = () => fine ? chiudiPasso() : vaiPasso(passo.i, passo.k + 1);
  $('#p-esci').onclick = chiudiPasso;
}
function vaiPasso(i, k) {
  scelto = null; sfida = null; passo = { i, k }; meta = 0; pezzi.forEach(p => p.torna = p.mano.length() > 0); imposta('', 50); $('#c-smonta').value = 0; $('#c-smonta').oninput();
  const v = PERCORSI[i].passi[k].v; S.vai(v.map(x => x * .92), MIRA, 1.1); aggiorna(); scheda();
  if (innerWidth < 821) scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' });
}
function chiudiPasso() { passo = null; aggiorna(); scheda(); }

// ————— sfida
const LIVELLI = {
  'Superficie': ['precentrale', 'postcentrale', 'frontale-sup', 'frontale-medio', 'broca-tri', 'temporale-sup', 'temporale-med', 'angolare', 'sopramarginale', 'parietale-sup', 'occipitale-sup', 'emisfero-cereb', 'polo-temporale', 'polo-occipitale'],
  'In profondità': ['putamen', 'caudato-testa', 'pallido-est', 'accumbens', 'ippo-testa', 'ippo-coda', 'amigdala-lat', 'pulvinar', 'talamo-guscio', 'ipofisi', 'chiasma', 'vent-ant', 'quarto-ventricolo', 'ponte-base', 'bulbo', 'tegmento-mes', 'collicolo-inf', 'epifisi'],
};
function iniziaSfida(liv) {
  passo = null; scelto = null; sfida = { liv, dom: mescola(LIVELLI[liv]).slice(0, 8), i: 0, ok: 0, err: 0 };
  Object.keys(strati).forEach(g => strati[g] = liv === 'Superficie' ? g !== 'occhi' : ['basali', 'diencefalo', 'ippocampo', 'ventricoli', 'tronco'].includes(g) );
  if (liv !== 'Superficie') { const c = pezzo('chiasma'); strati.bianca = false; c.forza = true; }
  smonta(liv === 'Superficie' ? 0 : .45); sincronizza(); aggiorna(); if (sfida.liv !== 'Superficie') { pezzo('chiasma').G.visible = true; } scheda();
}
function schedaSfida(el) {
  const s = sfida;
  if (s.i >= s.dom.length) {
    el.innerHTML = `<h2>Sfida finita</h2><p class="segno">${s.ok} su ${s.dom.length}</p><p>${s.ok === s.dom.length ? 'Tutte al primo colpo. Prova l\'altro livello.' : 'Contano le strutture trovate al primo colpo. Tocca una parte qualsiasi per rileggerne la scheda.'}</p><div class="riga"><button class="primario" id="s-ri">Rifai</button><button id="s-esci">Esci</button></div>`;
    $('#s-ri').onclick = () => iniziaSfida(s.liv);
  } else {
    el.innerHTML = `<span class="grup" style="--c:var(--nervo)">Domanda ${s.i + 1} di ${s.dom.length}</span><p style="margin:0">Trova e tocca:</p><h2>${PER_ID[s.dom[s.i]].n}</h2><p style="margin-top:12px" id="s-esito">${s.msg ?? 'Puoi ruotare il modello prima di rispondere.'}</p><div class="riga"><button id="s-aiuto">Mostramela</button><button id="s-esci">Esci</button></div>`;
    $('#s-aiuto').onclick = () => rivela();
  }
  $('#s-esci').onclick = () => { sfida = null; reset(); };
}
function rispondi(p) {
  const s = sfida, giusta = s.dom[s.i]; if (s.i >= s.dom.length || s.ferma) return;
  if (p.id === giusta) { if (!s.err) s.ok++; s.ferma = true; accendi(giusta); s.msg = `<span class="giusto">Esatto.</span> ${p.d.fa}`; prossima(); }
  else { s.err++; s.msg = `<span class="sbagliato">Questa è: ${p.d.n}.</span> ${s.err > 1 ? 'Indizio: ' + PER_ID[giusta].dove : 'Riprova.'}`; scheda(); }
}
function rivela() { sfida.err++; sfida.ferma = true; accendi(sfida.dom[sfida.i]); sfida.msg = PER_ID[sfida.dom[sfida.i]].dove; prossima(); }
function accendi(id) { pezzi.forEach(p => { if (p.id === id) p.mesh.material.userData.u.uLuce.value = 1; }); S.chiedi(); }
function prossima() {
  scheda(); const b = $('#s-aiuto'); b.textContent = 'Prossima'; b.className = 'primario';
  b.onclick = () => { Object.assign(sfida, { i: sfida.i + 1, err: 0, msg: undefined, ferma: false }); aggiorna(); scheda(); };
  b.focus({ preventScroll: true });
}

// ————— pannello a sinistra e comandi
let aperta = 'strati';
function scheda_sin(q) { aperta = q; $$('#c-strati .schede button').forEach(b => b.setAttribute('aria-selected', b.dataset.q === q)); $$('#c-strati [data-pan]').forEach(d => d.hidden = d.dataset.pan !== q); if (innerWidth < 821) $('#c-strati').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); }
function interfaccia() {
  const el = $('#c-strati');
  el.innerHTML = `<div class="schede" role="tablist">${[['strati', 'Strutture'], ['percorsi', 'Percorsi'], ['sfida', 'Sfida']].map(([q, t]) => `<button role="tab" data-q="${q}" aria-selected="${q === aperta}">${t}</button>`).join('')}</div>
  <div data-pan="strati"><input type="search" id="c-cerca" placeholder="Cerca una struttura" aria-label="Cerca una struttura"><ul class="risultati" id="c-ris"></ul>
    <div class="riga piccoli" style="margin-bottom:8px"><button data-lato="1" aria-pressed="true">Sinistro</button><button data-lato="-1" aria-pressed="true">Destro</button><button data-tutto="1">Tutto</button></div>
    ${Object.entries(GRUPPI).map(([g, x]) => `<div class="strato" style="--c:${x.c}"><div><button class="nome" data-apri="${g}" aria-expanded="false">${x.n}</button><button class="occhio" data-g="${g}" aria-label="Mostra ${x.n}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg></button></div><div hidden data-dentro="${g}"><p class="nota">${x.testo}</p><ul>${PARTI.filter(p => p.g === g).map(p => `<li><button class="voce" data-id="${p.id}">${p.n}</button></li>`).join('')}</ul></div></div>`).join('')}</div>
  <div data-pan="percorsi" hidden><p>Il modello si illumina passo dopo passo, seguendo il segnale.</p>${PERCORSI.map((p, i) => `<button class="percorso" data-perc="${i}"><b>${p.t}</b>${p.x}</button>`).join('')}</div>
  <div data-pan="sfida" hidden><p>Otto strutture da trovare sul modello. Vale solo il primo tentativo.</p>${Object.keys(LIVELLI).map(l => `<button class="percorso" data-sfida="${l}"><b>${l}</b>${l === 'Superficie' ? 'Giri, poli e cervelletto, visibili da fuori.' : 'Nuclei, ventricoli e tronco, con il modello semismontato.'}</button>`).join('')}</div>`;
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.q) scheda_sin(d.q);
    if (d.apri) { const c = $(`[data-dentro=${d.apri}]`); c.hidden = !c.hidden; b.setAttribute('aria-expanded', !c.hidden); }
    if (d.g) { strati[d.g] = !strati[d.g]; sincronizza(); aggiorna(); }
    if (d.lato) { lati[d.lato] = !lati[d.lato]; sincronizza(); aggiorna(); }
    if (d.tutto) { Object.keys(strati).forEach(g => strati[g] = true); lati[1] = lati[-1] = true; sincronizza(); aggiorna(); }
    if (d.id && pezzi.length) { scegli(pezzo(d.id, 1), true); if (innerWidth < 821) scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); }
    if (d.perc) vaiPasso(+d.perc, 0);
    if (d.sfida) { iniziaSfida(d.sfida); if (innerWidth < 821) scrollTo({ top: 0 }); }
  });
  $('#c-cerca').oninput = e => {
    const q = semplice(e.target.value.trim());
    $('#c-ris').innerHTML = q.length < 2 ? '' : PARTI.filter(p => semplice(p.n + ' ' + p.l + ' ' + p.fa).includes(q)).sort((a, b) => semplice(b.n + b.l).includes(q) - semplice(a.n + a.l).includes(q)).slice(0, 8).map(p => `<li><button class="voce" data-id="${p.id}">${p.n}</button></li>`).join('') || '<li class="nota">Nessuna struttura con questo nome.</li>';
  };
  $('#c-comandi').innerHTML = `<div><label for="c-smonta">Smonta <output id="c-pc">0%</output></label><input type="range" id="c-smonta" min="0" max="100" value="0"></div>
    <div><label for="c-asse">Taglia</label><div class="taglio"><select id="c-asse"><option value="">Nessun taglio</option><option value="z">Coronale</option><option value="y">Orizzontale</option><option value="x">Sagittale</option></select><input type="range" id="c-q" min="0" max="100" value="50" aria-label="Posizione del taglio" disabled></div></div>
    <div class="riga piccoli tutta"><button id="c-mano" aria-pressed="false">Sposta a mano</button><button id="c-annulla" disabled>Annulla</button><button id="c-reset">Rimonta</button><select id="c-vista" aria-label="Punto di vista" style="width:auto;min-height:40px;padding:5px 10px"><option value="">Vista…</option>${Object.keys(VISTE).map(v => `<option>${v}</option>`).join('')}</select></div>`;
  $('#c-smonta').oninput = () => { meta = $('#c-smonta').value / 100; $('#c-pc').textContent = $('#c-smonta').value + '%'; if (scelto) setTimeout(aggiorna, 500); };
  $('#c-asse').onchange = e => { imposta(e.target.value, 50); aggiorna(); if (taglio.asse) S.vai({ x: [-3.9, .5, .9], y: [.9, 4.1, 1], z: [1, .6, 4.1] }[taglio.asse], MIRA); };
  $('#c-q').oninput = e => { imposta(taglio.asse, +e.target.value); S.chiedi(); };
  $('#c-mano').onclick = () => { sposta = !sposta; $('#c-mano').setAttribute('aria-pressed', sposta); $('#c-palco').classList.toggle('sposta', sposta); };
  $('#c-annulla').onclick = () => { const u = storia.pop(); if (u?.via) u.p.via = false; else if (u) { u.p.mano.copy(u.da); disponi(); } aggiorna(); bottoni(); };
  $('#c-reset').onclick = reset;
  $('#c-vista').onchange = e => { S.vai(VISTE[e.target.value], MIRA); e.target.value = ''; };
}
function sincronizza() {
  $$('#c-strati .occhio').forEach(b => b.setAttribute('aria-pressed', strati[b.dataset.g]));
  $$('#c-strati [data-lato]').forEach(b => b.setAttribute('aria-pressed', lati[b.dataset.lato]));
}
const bottoni = () => $('#c-annulla').disabled = !storia.length;
const smonta = v => { $('#c-smonta').value = v * 100; $('#c-smonta').oninput(); };
function reset() {
  const e = morbido(esploso);  storia.length = 0; pezzi.forEach(p => { p.via = p.solo = false; p.torna = true; }); Object.keys(strati).forEach(g => strati[g] = g !== 'occhi'); lati[1] = lati[-1] = true;
  passo = sfida = scelto = null; smonta(0); imposta('', 50); S.vai(VISTE['Tre quarti'].map(x => x * (1 + e * .75)), MIRA, .5); sincronizza(); aggiorna(); scheda(); bottoni();
}
const LIM = { x: [-.7, .7], y: [-.75, .75], z: [-.9, .85] };
function imposta(asse, q) {
  Object.assign(taglio, { asse, q }); $('#c-asse').value = asse; $('#c-q').value = q; $('#c-q').disabled = !asse;
  if (!asse) return;
  const [a, b] = LIM[asse], v = a + (b - a) * q / 100, n = { x: [1, 0, 0], y: [0, -1, 0], z: [0, 0, -1] }[asse];
  taglio.piano.set(new THREE.Vector3(...n), asse === 'x' ? -v : v);
}

// ————— puntatore: toccare, indicare, trascinare
function puntatore() {
  const c = S.r.domElement, nome = document.createElement('div'); nome.className = 'nomino'; nome.hidden = true; $('#c-palco').append(nome);
  let giu = null, presa = null, ultimo = 0; const piano = new THREE.Plane(), pt = new THREE.Vector3();
  const visti = () => pezzi.filter(p => p.G.visible && !p.ghost).map(p => p.mesh);
  c.addEventListener('pointerdown', e => {
    giu = [e.clientX, e.clientY]; nome.hidden = true;
    if (!sposta || !e.isPrimary) return;
    const h = S.colpisci(e, visti()); if (!h) return;
    const p = h.object.userData.p; presa = { p, da: p.mano.clone(), da3: h.point.clone() }; p.torna = false;
    piano.setFromNormalAndCoplanarPoint(S.cam.getWorldDirection(new THREE.Vector3()), h.point); S.c.enabled = false; c.setPointerCapture(e.pointerId);
  }, true);
  c.addEventListener('pointermove', e => {
    if (presa) { S.colpisci(e, []); if (S.raggio.ray.intersectPlane(piano, pt)) { presa.p.mano.copy(presa.da).add(pt).sub(presa.da3); disponi(); } return; }
    if (e.pointerType !== 'mouse' || e.buttons || e.timeStamp - ultimo < 45) return; ultimo = e.timeStamp;
    const h = S.colpisci(e, visti()), b = c.getBoundingClientRect(); nome.hidden = !h || !!sfida;
    if (h) { nome.textContent = h.object.userData.p.d.n; nome.style.left = Math.min(b.width - 120, Math.max(120, e.clientX - b.left)) + 'px'; nome.style.top = Math.max(60, e.clientY - b.top) + 'px'; }
  });
  c.addEventListener('pointerleave', () => nome.hidden = true);
  c.addEventListener('pointerup', e => {
    const fermo = giu && Math.hypot(e.clientX - giu[0], e.clientY - giu[1]) < 7; giu = null;
    if (presa) { S.c.enabled = true; if (!fermo) { storia.push({ p: presa.p, da: presa.da }); bottoni(); presa = null; return; } presa.p.mano.copy(presa.da); presa = null; disponi(); }
    if (!fermo) return;
    const h = S.colpisci(e, visti());
    if (sfida) { if (h) rispondi(h.object.userData.p); return; }
    if (passo) return;
    scegli(h ? h.object.userData.p : null);
  });
  c.addEventListener('pointercancel', () => { presa = null; giu = null; S.c.enabled = true; });
}
