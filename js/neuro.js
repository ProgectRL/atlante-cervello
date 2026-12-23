// Sezione 4: laboratorio di neuroscienze. Ogni esperimento è un modulo con html() e avvia().
import { $, $$ } from './util.js';
import * as neurone from './neuro/neurone.js';
import * as sinapsi from './neuro/sinapsi.js';
import * as memoria from './neuro/memoria.js';
import * as omuncolo from './neuro/omuncolo.js';
import * as prove from './neuro/prove.js';
import * as sonno from './neuro/sonno.js';
import * as casi from './neuro/casi.js';
const LAB = [['neurone', 'L\'impulso', neurone], ['sinapsi', 'La sinapsi', sinapsi], ['memoria', 'Una rete che ricorda', memoria], ['omuncolo', 'Il corpo nella corteccia', omuncolo], ['prove', 'Prove su di te', prove], ['sonno', 'Una notte di sonno', sonno], ['casi', 'Casi celebri', casi], ['miti', 'Vero o falso', null]];
export async function avvia(el) {
  el.innerHTML = `<div class="fascia"><h1>Laboratorio di neuroscienze</h1><p class="intro">Qui il cervello si studia provando: simulazioni che calcolano davvero, esperimenti da fare su di te, storie di pazienti che hanno cambiato la scienza.</p></div>
  <div class="indice" id="n-ind">${LAB.map(([k, n]) => `<a class="bott" href="#neuroscienze-${k}">${n}</a>`).join('')}</div>` + LAB.map(([k, , m]) => m ? `<div id="lab-${k}" class="fascia ${m.fondo ?? ''}">${m.html}</div>` : '').join('');
  for (const [k, , m] of LAB) m?.avvia($('#lab-' + k));
}
export function entra(k) { if (k) requestAnimationFrame(() => $('#lab-' + k)?.scrollIntoView({ block: 'start' })); }
