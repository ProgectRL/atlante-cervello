// Sezione 3: sistema nervoso centrale, periferico, somatico e autonomo sul corpo in 3D.
import { Scena, scarica, materiale, THREE, calmo } from './scena.js';
import { RAMI, ALBERO, NERVI, ORGANI, SCENARI, C, DODICI } from '../data/corpo.js';
import { $, $$, finche, cent } from './util.js';
let S, M = {}, ramo = 'tutto', organo = null, nervo = null, tono = -.15, fibre = [], pronto = false;
const PESO = 918140;

const albero = ([id, figli]) => `<li><button data-r="${id}"><span class="pallino" style="background:${RAMI[id].c};margin:0"></span>${RAMI[id].n}</button>${figli ? `<ul>${figli.map(f => albero(Array.isArray(f) ? f : [f])).join('')}</ul>` : ''}</li>`;

export async function avvia(el) {
  el.innerHTML = `<div class="corpo-v">
    <aside class="lato sinistro"><h1 style="font-size:34px;margin-bottom:14px">Il sistema nervoso</h1><ul class="albero">${albero(ALBERO)}</ul>
      <div id="s-organi" class="spazio"><h3 style="margin-bottom:10px">Organi</h3><div class="organi">${Object.entries(ORGANI).map(([k, o]) => `<button data-o="${k}">${o.n}</button>`).join('')}</div></div></aside>
    <div class="centro"><div class="palco" id="s-palco"><div class="attesa" id="s-attesa"><b>Preparo il corpo</b><progress max="1" value="0"></progress></div></div></div>
    <aside class="lato destro scheda" id="s-scheda" aria-live="polite"></aside></div>
  ${bilanciaHTML()}${confrontoHTML()}${riflessoHTML()}${craniciHTML()}`;
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.r) mostra(d.r); if (d.o) mostraOrgano(d.o); if (d.n) { mostraNervo(d.n); $('.corpo-v').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'center' }); }
    if (d.scena) { const s = SCENARI[d.scena]; $('#b-tono').value = s.v * 100; $('#b-tono').oninput(); $('#b-testo').textContent = s.x; $$('[data-scena]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  });
  bilancia(); riflesso(); mostra('tutto');
  S = new Scena($('#s-palco'), { min: .25, max: 7 }); inquadra(RAMI.tutto, 0);
  const g = await scarica('models/corpo.glb', n => { const p = $('#s-attesa progress'); if (p) p.value = Math.min(1, n / PESO); });
  for (const n of [...g.scene.children]) {
    const id = n.name, pelle = id === 'pelle', col = pelle ? '#bfe3e4' : ORGANI[id]?.c ?? (['encefalo', 'tronco-cervelletto', 'midollo'].includes(id) ? C.centrale : id === 'trachea' ? '#d9c9bd' : id === 'esofago' ? '#cf9182' : id === 'cistifellea' ? '#7fa56a' : /simpatico|splancnici/.test(id) ? C.simp : id === 'vago' ? C.para : C.nervi);
    const m = materiale(col, { opacita: pelle ? .13 : 1 }); if (pelle) { m.side = THREE.FrontSide; m.userData.u.uFant.value = 1; }
    n.material = m; m.userData.u.uOmbra.value = 0; n.userData.id = id; n.renderOrder = pelle ? 5 : 0; M[id] = n; n.userData.s0 = n.scale.clone(); n.userData.p0 = n.position.clone();
    n.geometry.computeBoundingBox(); n.updateMatrix(); n.userData.c = n.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(n.matrix);
  }
  g.scene.children.slice().forEach(n => S.s.add(n));
  fasci(); $('#s-attesa').remove(); pronto = true; S.compiti.add(pulsa); puntatore(); dipingi(); S.accendi(true);
}
export function entra(id) { S?.accendi(true); if (!id) return; if (RAMI[id]) mostra(id); else if (ORGANI[id]) mostraOrgano(id); else if (NERVI[id]) mostraNervo(id); }
export function esci() { S.accendi(false); }

// ————— fibre autonome: percorso schematico, dai segmenti di origine all'organo
const T = n => 1.425 - (n - 1) * .0275; // altezza approssimativa del segmento toracico n
function fasci() {
  const c = id => M[id].userData.c, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const zc = y => y > 1.4 ? -.022 - (1.55 - y) * .05 : y > 1.2 ? -.05 - (1.4 - y) * .1 : -.07 + (1.2 - y) * .1;
  const midollo = y => V(0, y, zc(y)), catena = (s, y) => V(s * .017, y, y > 1.4 ? -.012 - (1.5 - y) * .2 : -.045 + (1.4 - y) * .06);
  const celiaco = V(0, 1.135, -.008), mesSup = V(0, 1.1, -.006), mesInf = V(0, 1.03, -.004);
  const org = {
    occhi: s => V(s * .033, 1.59, .05), salivari: s => V(s * .05, 1.545, .03), cuore: s => V(.02 + s * .018, 1.33, .02), polmoni: s => V(s * .075, 1.32, -.005),
    fegato: () => V(-.05, 1.18, .03), stomaco: () => V(.05, 1.17, .03), pancreas: () => V(.01, 1.115, .02), surreni: s => V(s * .045, 1.155, -.02), reni: s => V(s * .058, 1.1, -.02), intestino: s => V(s * .035, .99, .035), vescica: s => V(s * .014, .865, 0), genitali: s => V(s * .012, .82, .03),
  };
  const simp = { occhi: [1, 'cerv'], salivari: [1.6, 'cerv'], cuore: [3], polmoni: [3.6], fegato: [7, celiaco], stomaco: [7.6, celiaco], pancreas: [8.4, celiaco], surreni: [9], reni: [11], intestino: [11.6, mesSup], vescica: [13, mesInf], genitali: [13.6, mesInf] };
  for (const [o, [seg, via]] of Object.entries(simp)) for (const s of [1, -1]) {
    const y = T(seg), pts = [midollo(y), catena(s, y - .004)];
    if (via === 'cerv') pts.push(catena(s, 1.46), V(s * .02, 1.505, .0)); else if (via) pts.push(V(s * .012, (y + via.y) / 2 + .01, -.02), via);
    const f = org[o](s); pts.push(pts.at(-1).clone().lerp(f, .55).add(V(s * .008, .006, .004)), f); tubo(o, 'simp', pts, s);
  }
  const bulbo = s => V(s * .008, 1.572, -.012), sacro = V(0, 1.06, -.066);
  const para = { occhi: 3, salivari: 7, cuore: 10, polmoni: 10, fegato: 10, stomaco: 10, pancreas: 10, intestino: 10, vescica: 's', genitali: 's' };
  for (const [o, n] of Object.entries(para)) for (const s of [1, -1]) {
    const f = org[o](s); let pts;
    if (n === 3) pts = [V(s * .006, 1.608, .0), V(s * .015, 1.6, .025), V(s * .028, 1.595, .04), f];
    else if (n === 7) pts = [V(s * .01, 1.585, -.005), V(s * .035, 1.578, .002), V(s * .048, 1.56, .015), f];
    else if (n === 10) { pts = [bulbo(s), V(s * .028, 1.54, .0), V(s * .03, 1.45, .006)]; if (f.y < 1.3) pts.push(V(s * .018, 1.34, .0), V(s * .008, 1.22, .012)); pts.push(pts.at(-1).clone().lerp(f, .6), f); }
    else pts = [sacro, V(s * .012, .97, -.075), V(s * .03, .91, -.05), f];
    tubo(o, 'para', pts, s);
  }
  // il XII nervo cranico manca nel modello di partenza: tracciato schematico
  const gr = [1, -1].map(s => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * .006, 1.568, -.012), V(s * .024, 1.55, .0), V(s * .028, 1.522, .02), V(s * .012, 1.525, .05)]), 30, .0011, 6));
  const g = new THREE.Group(); const m = materiale(C.nervi); m.userData.u.uOmbra.value = 0; gr.forEach(x => { const h = new THREE.Mesh(x, m); h.userData.id = 'ipoglosso'; g.add(h); }); g.material = m; g.userData = { id: 'ipoglosso', c: V(0, 1.54, .01) }; S.s.add(g); M.ipoglosso = g;
}
function tubo(o, tipo, pts, s) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), m = new THREE.MeshBasicMaterial({ color: C[tipo], transparent: true, opacity: .85, depthTest: false });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(c, 60, .0013, 6), m), imp = [];
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.0038, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthTest: false })); p.userData.f = i / 3; mesh.add(p); imp.push(p); }
  mesh.renderOrder = 7; imp.forEach(p => p.renderOrder = 8); S.s.add(mesh); fibre.push({ o, tipo, c, mesh, imp, s });
}

// ————— stato visivo
function dipingi() {
  if (!pronto) return;
  const R = RAMI[ramo], acc = new Set(nervo ? [nervo] : organo ? [organo] : [...R.m, ...(R.o ?? [])]), autonomo = organo || R.org;
  const viscere = id => ORGANI[id] || ['trachea', 'esofago', 'cistifellea'].includes(id);
  for (const [id, n] of Object.entries(M)) {
    if (id === 'pelle') continue; const m = n.material, on = acc.has(id);
    let op = 1, vis = true;
    if (viscere(id)) { vis = !!autonomo && !nervo; op = organo ? (on ? 1 : .1) : R.o ? (on ? 1 : .1) : .45; }
    else if (!on) { op = nervo || organo ? (['encefalo', 'tronco-cervelletto', 'midollo'].includes(id) ? .3 : .06) : ['encefalo', 'tronco-cervelletto', 'midollo'].includes(id) ? .28 : .05; }
    n.visible = vis; const tr = op < 1; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > .5; m.userData.u.uFant.value = op < .5 ? 1 : 0; m.userData.u.uLuce.value = nervo && on ? .7 : 0; n.renderOrder = tr ? 1 : 0; n.traverse(k => k.isMesh && (k.renderOrder = tr ? 1 : 0));
  }
  for (const f of fibre) f.mesh.visible = !nervo && (organo ? f.o === organo : !!R.s?.includes(f.tipo));
  S.chiedi();
}
function inquadra(R, sec) { S?.vai([R.v[0], R.v[1], R.v[2]], [0, R.y, 0], sec); }
function segna() {
  $$('.albero [data-r]').forEach(b => b.setAttribute('aria-pressed', !organo && !nervo && b.dataset.r === ramo)); $$('#s-organi [data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === organo));
}
function mostra(id) {
  ramo = id; organo = nervo = null; const R = RAMI[id]; segna();
  $('#s-scheda').innerHTML = `<h2>${R.n}</h2>${R.t.map(x => `<p style="margin-top:10px">${x}</p>`).join('')}${R.f ? `<dl>${R.f.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}${R.link ? `<a class="bott primario" href="${R.link[0]}">${R.link[1]}</a>` : ''}${R.s ? `<p class="nota">Le linee luminose sono schematiche: mostrano da dove parte il comando e dove arriva, non il percorso esatto. La catena accanto alla colonna e il nervo vago vengono invece dal modello anatomico.</p>` : ''}`;
  inquadra(R); dipingi();
}
function mostraOrgano(id) {
  organo = id; nervo = null; if (!RAMI[ramo].org) ramo = 'autonomo'; segna(); const o = ORGANI[id];
  $('#s-scheda').innerHTML = `<h2>${o.n}</h2><dl><dt style="color:${C.simp}"><span class="pallino" style="background:${C.simp}"></span>Simpatico</dt><dd>${o.s}</dd><dd class="nota">Origine: ${o.so}.</dd><dt style="color:${C.para}"><span class="pallino" style="background:${C.para}"></span>Parasimpatico</dt><dd>${o.p}</dd><dd class="nota">Origine: ${o.po}.</dd></dl><button data-r="autonomo">Tutti gli organi</button>`;
  if (pronto) { const c = M[id].userData.c; S.vai([.45, c.y + .12, c.z + 1.05], [0, (c.y + 1.3) / 2, 0]); } dipingi();
}
function mostraNervo(id) {
  nervo = id; organo = null; segna(); const [num, n, tipo, f, prova] = NERVI[id];
  $('#s-scheda').innerHTML = `<h2>${n}${num ? ' (' + num + ')' : ''}</h2><dl><dt>Tipo di fibre</dt><dd>${tipo}</dd><dt>Che cosa fa</dt><dd>${f}</dd>${prova ? `<dt>Come si prova</dt><dd>${prova}</dd>` : ''}</dl>${id === 'ipoglosso' ? '<p class="nota">Percorso schematico: questo nervo manca nel modello anatomico di partenza.</p>' : ''}<button data-r="periferico">Tutti i nervi</button>`;
  if (pronto) { const c = M[id].userData.c, r = DODICI.includes(id) && id !== 'vago' ? .62 : /ischi|tibial|fibul|femor/.test(id) ? 1.9 : 1.6; S.vai([r * .55, c.y + .1, c.z + r], [0, c.y, 0]); } dipingi();
}
let fase = 0, resp = 0;
function pulsa(dt, t) {
  if (calmo) return false;
  const v = valori(tono); let vivo = false;
  if (M.cuore.visible) { fase = (fase + dt * v.bpm / 60) % 1; gonfia(M.cuore, 1 + .055 * Math.exp(-((fase - .1) ** 2) / .004) + .025 * Math.exp(-((fase - .32) ** 2) / .004)); resp += dt * v.resp / 60; gonfia(M.polmoni, 1 + .022 * (1 + Math.sin(resp * 6.283))); vivo = true; }
  for (const f of fibre) if (f.mesh.visible) { const k = f.tipo === 'simp' ? (1 + tono) / 2 : (1 - tono) / 2; f.mesh.material.opacity = .35 + .6 * k; f.imp.forEach(p => { const u = (p.userData.f + t * (.12 + .5 * k)) % 1; p.position.copy(f.c.getPointAt(u)); p.scale.setScalar(.45 + k); }); vivo = true; }
  return vivo;
}
function gonfia(n, k) { const { s0, p0, c } = n.userData; n.scale.copy(s0).multiplyScalar(k); n.position.copy(p0).sub(c).multiplyScalar(k).add(c); }
function puntatore() {
  const c = S.r.domElement, nome = document.createElement('div'); nome.className = 'nomino'; nome.hidden = true; $('#s-palco').append(nome); let giu;
  const visti = () => Object.values(M).flatMap(n => n === M.pelle || !n.visible || n.material.opacity < .3 ? [] : n.isMesh ? [n] : n.children);
  const testo = id => ORGANI[id]?.n ?? NERVI[id]?.[1] ?? { encefalo: 'Encefalo', 'tronco-cervelletto': 'Tronco encefalico e cervelletto', midollo: 'Midollo spinale', trachea: 'Trachea e bronchi', esofago: 'Esofago', cistifellea: 'Cistifellea' }[id];
  let u = 0; c.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || e.timeStamp - u < 50) return; u = e.timeStamp; const h = S.colpisci(e, visti()), b = c.getBoundingClientRect(); nome.hidden = !h; if (h) { nome.textContent = testo(h.object.userData.id); nome.style.left = Math.min(b.width - 110, Math.max(110, e.clientX - b.left)) + 'px'; nome.style.top = Math.max(60, e.clientY - b.top) + 'px'; } });
  c.addEventListener('pointerleave', () => nome.hidden = true);
  c.addEventListener('pointerdown', e => giu = [e.clientX, e.clientY], true);
  c.addEventListener('pointerup', e => { if (!giu || Math.hypot(e.clientX - giu[0], e.clientY - giu[1]) > 7) return; const h = S.colpisci(e, visti()); if (!h) return; const id = h.object.userData.id; if (ORGANI[id]) mostraOrgano(id); else if (NERVI[id]) mostraNervo(id); else if (id === 'midollo') mostra('midollo'); else if (/encef|tronco-c/.test(id)) mostra('encefalo'); });
}

// ————— la bilancia
const L = (a, b, t) => a + (b - a) * t;
export function valori(t) { const k = (t + 1) / 2; return { bpm: t < -.15 ? L(52, 68, (t + 1) / .85) : L(68, 155, ((t + .15) / 1.15) ** 1.15), resp: L(11, 30, k ** 1.6), pup: L(2.2, 7.5, k), bron: L(.62, 1, k), saliva: L(1, .12, k), dig: L(1, .05, k), sudore: Math.max(0, L(-.5, 1, k)), glu: L(82, 140, Math.max(0, t)), vesc: L(1, .1, k), adr: Math.max(0, t) }; }
function bilanciaHTML() {
  return `<div class="fascia scura" id="bilancia"><h2>La bilancia autonomica</h2><p class="intro">Sposta il cursore tra riposo e allarme, oppure scegli una situazione. Anche il corpo in 3D cambia ritmo.</p>
  <div class="riga spazio">${SCENARI.map((s, i) => `<button data-scena="${i}" aria-pressed="${i === 2}">${s.n}</button>`).join('')}</div>
  <div class="bilancia spazio"><span style="color:${C.para}">Parasimpatico</span><input type="range" id="b-tono" min="-100" max="100" value="-15" aria-label="Equilibrio tra parasimpatico e simpatico"><span style="color:${C.simp}">Simpatico</span></div>
  <p id="b-testo" style="font-size:19px;margin-top:14px;min-height:3em">${SCENARI[2].x}</p><div class="effetti" id="b-eff"></div><p class="nota" style="margin-top:12px">Valori indicativi per un adulto sano, scelti per mostrare la direzione del cambiamento.</p></div>`;
}
function bilancia() {
  const E = [['Pupilla', v => cent(v.pup, 1) + ' mm', '<circle cx="60" cy="37" r="34" fill="#f4efe8"/><circle cx="60" cy="37" r="23" fill="#7fb0a4"/><circle id="e-pup" cx="60" cy="37" r="8" fill="#06181b"/><circle cx="67" cy="29" r="3.4" fill="#fff"/>'],
  ['Battito', v => cent(v.bpm) + ' al minuto', '<polyline id="e-ecg" fill="none" stroke="#ff9d8a" stroke-width="2.4" stroke-linejoin="round"/>'],
  ['Respiro', v => cent(v.resp) + ' al minuto', '<polyline id="e-res" fill="none" stroke="#8fdcec" stroke-width="2.6"/>'],
  ['Bronchi', v => v.bron > .85 ? 'aperti' : v.bron < .72 ? 'più stretti' : 'intermedi', '<circle cx="60" cy="37" r="33" fill="#d78f86"/><circle id="e-bro" cx="60" cy="37" r="20" fill="#06181b"/>'],
  ['Saliva', v => v.saliva > .6 ? 'abbondante' : v.saliva > .35 ? 'normale' : 'bocca secca', '<g id="e-sal" fill="#8fdcec"></g>'],
  ['Digestione', v => v.dig > .7 ? 'attiva' : v.dig > .3 ? 'rallentata' : 'ferma', '<path id="e-dig" fill="none" stroke="#e3a08c" stroke-width="13" stroke-linecap="round"/>'],
  ['Sudore', v => v.sudore > .6 ? 'mani bagnate' : v.sudore > .15 ? 'leggero' : 'assente', '<rect x="0" y="52" width="120" height="14" rx="4" fill="#e9b39f"/><g id="e-sud" fill="#8fdcec"></g>'],
  ['Adrenalina nel sangue', v => v.adr > .6 ? 'alta' : v.adr > .2 ? 'in aumento' : 'minima', '<g id="e-adr" fill="#ffd84a"></g>']];
  $('#b-eff').innerHTML = E.map(([n, , s]) => `<div><svg viewBox="0 0 120 74" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${s}</svg><b>${n}</b><br><span></span></div>`).join('');
  const sp = $$('#b-eff span'), goccia = (x, y, r) => `<path d="M${x} ${y - r * 1.7}q${r * 1.5} ${r * 1.7} 0 ${r * 2.6}q${-r * 1.5} ${-r * .9} 0 ${-r * 2.6}z"/>`;
  let v = valori(tono), t = 0; const ecg = p => p < .1 ? -3 * Math.sin(p / .1 * 3.14) : p < .16 ? 0 : p < .19 ? 5 : p < .23 ? -27 : p < .26 ? 10 : p < .4 ? 0 : p < .56 ? -6 * Math.sin((p - .4) / .16 * 3.14) : 0;
  const fermo = () => { v = valori(tono); sp.forEach((s, i) => s.textContent = E[i][1](v)); $('#e-pup').setAttribute('r', v.pup * 2.8); $('#e-bro').setAttribute('r', 26 * v.bron); $('#e-sal').innerHTML = Array.from({ length: Math.round(v.saliva * 7) }, (_, i) => goccia(15 + i * 15, 38 + (i % 2) * 14, 7)).join(''); $('#e-sud').innerHTML = Array.from({ length: Math.round(v.sudore * 7) }, (_, i) => goccia(12 + i * 16, 36 - (i % 3) * 7, 5)).join(''); $('#e-adr').innerHTML = Array.from({ length: Math.round(2 + v.adr * 34) }, (_, i) => `<circle cx="${(Math.sin(i * 12.9) * 4375.5 % 1 + 1) % 1 * 114 + 3}" cy="${(Math.sin(i * 78.2) * 2375.3 % 1 + 1) % 1 * 64 + 5}" r="3"/>`).join(''); };
  const moto = dt => { t += dt; const e = [], r = [], d = []; for (let x = 0; x <= 120; x += 1) e.push(`${x},${46 + ecg((((t + (x - 120) / 48) * v.bpm / 60) % 1 + 1) % 1)}`); for (let x = 0; x <= 120; x += 3) r.push(`${x},${37 + 24 * Math.sin((t + (x - 120) / 16) * v.resp / 60 * 6.283)}`); for (let x = 8; x <= 112; x += 4) d.push(`${x} ${37 + 15 * v.dig * Math.sin(x / 13 - t * 2.4 * v.dig) + 3 * Math.sin(x / 9)}`); $('#e-ecg').setAttribute('points', e.join(' ')); $('#e-res').setAttribute('points', r.join(' ')); $('#e-dig').setAttribute('d', 'M' + d.join('L')); };
  $('#b-tono').oninput = () => { tono = $('#b-tono').value / 100; const k = SCENARI.reduce((a, s, i) => Math.abs(s.v - tono) < Math.abs(SCENARI[a].v - tono) ? i : a, 0); $('#b-testo').textContent = SCENARI[k].x; $$('[data-scena]').forEach((b, i) => b.setAttribute('aria-pressed', i === k)); fermo(); };
  fermo(); moto(0); if (!calmo) finche($('#b-eff'), moto);
}

function confrontoHTML() {
  const riga = (y, n, c, gx, a, b, org, fin) => `<text x="0" y="${y - 30}" font-weight="700" fill="${c}">${n}</text><circle cx="16" cy="${y}" r="11" fill="${c}"/><line x1="27" y1="${y}" x2="${gx ? gx - 14 : 640}" y2="${y}" stroke="${c}" stroke-width="5"/>${gx ? `<text x="${gx}" y="${y - 20}" text-anchor="middle" font-size="16">${a}</text><circle cx="${gx}" cy="${y}" r="11" fill="${c}"/><line x1="${gx + 11}" y1="${y}" x2="640" y2="${y}" stroke="${c}" stroke-width="3" stroke-dasharray="9 5"/>` : ''}<path d="M640 ${y - 13}v26l14-13z" fill="${c}"/><text x="668" y="${y - 3}" font-weight="700">${org}</text><text x="668" y="${y + 17}" font-size="16">${fin}</text>`;
  return `<div class="fascia rosa"><h2>Un neurone o due</h2><p class="intro">La differenza più netta tra volontario e autonomo è nel cablaggio. Il comando a un muscolo arriva con un solo neurone; quello a un organo ne usa due, con un ganglio in mezzo.</p>
  <div class="scroll spazio"><svg viewBox="0 0 860 330" style="min-width:680px;width:100%;font:500 18px 'Alegreya Sans',sans-serif" fill="currentColor" role="img" aria-label="Schema: somatico, un neurone fino al muscolo; simpatico, fibra corta poi lunga; parasimpatico, fibra lunga poi corta">
  ${riga(60, 'Somatico', '#8a6a00', 0, '', '', 'Muscolo scheletrico', 'acetilcolina: contrae')}${riga(170, 'Simpatico', '#c1441a', 210, 'ganglio lontano dall\'organo', '', 'Cuore, vasi, visceri', 'noradrenalina: mobilita')}${riga(280, 'Parasimpatico', '#136f8c', 540, 'ganglio vicino all\'organo', '', 'Cuore, visceri, ghiandole', 'acetilcolina: ripristina')}</svg></div>
  <p class="nota">Linea continua: prima fibra, dal sistema nervoso centrale. Linea tratteggiata: seconda fibra, dal ganglio. Nel ganglio il messaggero è sempre l'acetilcolina.</p></div>`;
}

// ————— il riflesso
const PASSI = [['Martelletto', 'Il colpo sotto la rotula stira per un attimo il quadricipite.'], ['Verso il midollo', 'I fusi neuromuscolari avvertono lo stiramento; il segnale risale il nervo femorale.'], ['Un solo contatto', 'Nel midollo, tra L2 e L4, il neurone sensitivo tocca direttamente quello motore.'], ['Il calcio', 'Il quadricipite si contrae e la gamba scatta. I muscoli opposti vengono inibiti.'], ['E solo ora il cervello', 'La notizia arriva alla corteccia a cose fatte: ti accorgi del movimento, non lo decidi.']];
function riflessoHTML() {
  return `<div class="fascia"><div class="due pari"><div><h2>Un movimento che non hai deciso</h2><p class="intro">Il riflesso rotuleo dura poche decine di millesimi di secondo, perché salta il cervello. Qui è rallentato.</p><button class="primario" id="r-via">Colpisci il tendine</button>
  <ol id="r-passi" style="padding-left:22px;margin-top:20px">${PASSI.map(([a, b]) => `<li style="margin-bottom:9px"><b>${a}.</b> ${b}</li>`).join('')}</ol></div>
  <svg id="r-svg" class="lab" viewBox="0 0 520 440" role="img" aria-label="Schema del riflesso rotuleo" style="font:500 17px 'Alegreya Sans',sans-serif">
    <path d="M60 42q42-28 78 2q18 26-8 46q-34 18-66 0q-26-20-4-48z" fill="#f3b6a8"/><text x="150" y="60" fill="#f6efe9">Cervello</text>
    <rect x="84" y="96" width="24" height="190" rx="12" fill="#f3b6a8" opacity=".85"/><text x="122" y="180" fill="#f6efe9">Midollo, L2-L4</text>
    <path d="M150 300H330a34 34 0 0 1 0 62H150z" fill="#cf9b86"/><path d="M160 306q80-26 164 0l6 12H160z" fill="#c9483b" id="r-quad"/>
    <g id="r-gamba"><path d="M304 330a28 28 0 0 1 56 0l-6 88h36v18h-74z" fill="#d9a690"/></g><circle cx="346" cy="318" r="13" fill="#f6e7dc"/>
    <g id="r-mart"><rect x="392" y="330" width="44" height="22" rx="5" fill="#b9d2d2"/><rect x="432" y="337" width="76" height="8" rx="4" fill="#7ea5a7"/></g>
    <path id="r-aff" d="M250 304C230 220 160 280 100 252" fill="none" stroke="#6fd0e8" stroke-width="4"/><path id="r-eff" d="M96 268C150 312 200 250 236 304" fill="none" stroke="#ffd84a" stroke-width="4"/><path id="r-su" d="M90 246V80" fill="none" stroke="#6fd0e8" stroke-width="3" stroke-dasharray="5 5"/>
    <text x="250" y="222" fill="#6fd0e8">fibra sensitiva</text><text x="268" y="284" fill="#ffd84a">fibra motoria</text><circle id="r-imp" r="9" fill="#fff" opacity="0"/></svg></div></div>`;
}
function riflesso() {
  const li = $$('#r-passi li'); let corsa = 0;
  const stato = t => { // t in secondi rallentati: 0-.6 colpo, .6-1.8 sale, 1.8-2.3 sinapsi, 2.3-3.4 scende, 3.4-4.4 calcio e corteccia
    const fine = t >= 5.2, k = t < .6 ? 0 : t < 1.8 ? 1 : t < 2.3 ? 2 : t < 4 ? 3 : 4; li.forEach((l, i) => l.style.opacity = fine || i <= k ? 1 : .4);
    $('#r-mart').setAttribute('transform', `translate(${t < .6 ? 30 - 62 * Math.min(1, t / .5) : fine ? 30 : -32 + Math.min(62, (t - .6) * 80)} 0)`);
    const g = t > 3.3 ? Math.max(0, Math.sin(Math.min(1, (t - 3.3) / 1.5) * Math.PI)) : 0; $('#r-gamba').setAttribute('transform', `rotate(${-52 * g} 334 330)`); $('#r-quad').setAttribute('transform', `translate(0 ${-7 * g})`);
    const im = $('#r-imp'), su = (p, u) => { const e = $(p), q = e.getPointAtLength(e.getTotalLength() * Math.max(0, Math.min(1, u))); im.setAttribute('cx', q.x); im.setAttribute('cy', q.y); im.setAttribute('opacity', 1); };
    if (t > .6 && t < 1.8) su('#r-aff', (t - .6) / 1.2); else if (t < .6 || fine) im.setAttribute('opacity', 0); else if (t < 2.3) su('#r-eff', 0); else if (t < 3.4) su('#r-eff', (t - 2.3) / 1.1); else if (t < 5) su('#r-su', (t - 3.8) / 1.1); };
  $('#r-via').onclick = () => { const io = ++corsa, t0 = performance.now(); if (calmo) return stato(6); const f = n => { if (io !== corsa) return; const t = (n - t0) / 1000; stato(t); t < 5.3 && requestAnimationFrame(f); }; requestAnimationFrame(f); };
  stato(6);
}
function craniciHTML() {
  return `<div class="fascia rosa"><h2>I dodici nervi cranici</h2><p class="intro">Nascono direttamente dall'encefalo. I medici li controllano uno a uno con gesti semplici: prova anche tu, poi toccane il nome per vederlo nel corpo.</p>
  <div class="scroll spazio"><table class="stack"><thead><tr><th>Nervo</th><th>Fibre</th><th>Che cosa fa</th><th>Come si prova</th></tr></thead><tbody>${DODICI.map(k => { const [n, a, t, f, p] = NERVI[k]; return `<tr><td><button data-n="${k}" style="min-width:215px;justify-content:flex-start"><b style="width:2em;text-align:left">${n}</b>${a.replace('Nervo ', '')}</button></td><td data-l="Fibre">${t}</td><td data-l="Fa">${f}</td><td data-l="Prova">${p}</td></tr>`; }).join('')}</tbody></table></div></div>`;
}
