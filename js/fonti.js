import { PARTI } from '../data/parti.js';
const A = (u, t) => `<a href="${u}">${t}</a>`;
export async function avvia(el) {
  el.innerHTML = `<div class="fascia"><h1>Fonti e limiti</h1><p class="intro">Un atlante per studiare e incuriosirsi. Non sostituisce un testo di anatomia né il parere di un medico.</p>
  <div class="due pari spazio"><div><h2>Modelli 3D</h2>
  <p style="margin-top:12px"><b>Cervello.</b> <i>3D Reference Organ for Brain, Male v1.3</i>, di Kristen Browne e Heidi Schlehlein, HuBMAP, 2023, ${A('https://doi.org/10.48539/HBM929.XKCL.339', 'doi 10.48539/HBM929.XKCL.339')}, licenza ${A('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}. Deriva dall'<i>Allen Human Reference Atlas, 3D, 2020</i> di Song-Lin Ding e colleghi, Allen Institute for Brain Science.</p>
  <p><b>Nervi, organi, pelle, ipofisi, occhi.</b> ${A('https://www.z-anatomy.com/', 'Z-Anatomy')}, di Gauthier Kervyn e Marcin Zielinski, licenza ${A('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')}, che per i nervi cranici adatta <i>Cranial Nerves and Foramina</i>, University of Dundee, CAHID, CC BY 4.0. Usato nella versione semplificata di ${A('https://github.com/ArianArsenal/anatomy-explorer', 'anatomy-explorer')}.</p>
  <p><b>Reni.</b> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Anche Z-Anatomy deriva da BodyParts3D.</p>
  <p><b>Modifiche.</b> Le forme sono state semplificate, levigate, ricolorate e riunite in ${PARTI.length} strutture. Il file <code>corpo.glb</code> è distribuito con licenza CC BY-SA 4.0; lo stesso vale per ipofisi, occhi e nervi ottici dentro <code>cervello.glb</code>.</p>
  <h2 style="margin-top:34px">Che cosa sapere del modello</h2><ul>
  <li>Viene da un solo emisfero di riferimento: il destro è lo specchio del sinistro. I cervelli reali non sono simmetrici.</li>
  <li>Nel file originale otto strutture hanno i nomi scambiati tra loro, per esempio "polo frontale" sulla radiazione ottica. Qui sono state riassegnate in base alla posizione.</li>
  <li>Il bulbo olfattivo è stato ridisegnato, perché nell'originale è appena abbozzato. Ipofisi, occhi e nervi ottici vengono da un altro corpo e la loro posizione è approssimata.</li>
  <li>Le fibre luminose del sistema autonomo e il nervo ipoglosso sono tracciati schematici.</li><li>I colori sono convenzionali: un cervello vero è rosa e grigio.</li></ul></div>
  <div><h2>Per approfondire</h2><ul>
  <li>Kandel e colleghi, <i>Principi di neuroscienze</i>. Il manuale di riferimento.</li><li>Bear, Connors, Paradiso, <i>Neuroscienze. Esplorando il cervello</i>. Più accessibile.</li><li>Oliver Sacks, <i>L'uomo che scambiò sua moglie per un cappello</i>. Storie cliniche che si leggono come racconti.</li><li>Suzanne Corkin, <i>Prigioniero del presente</i>. La vita di H.M. raccontata da chi lo ha studiato.</li></ul>
  <h2 style="margin-top:34px">Lavori citati</h2><ul>
  <li>Ding e altri, 2016, <i>Journal of Comparative Neurology</i>, ${A('https://doi.org/10.1002/cne.24080', 'l\'atlante cellulare del cervello umano')}.</li>
  <li>Azevedo e altri, 2009, <i>Journal of Comparative Neurology</i>: gli 86 miliardi di neuroni.</li><li>Hodgkin e Huxley, 1952, <i>Journal of Physiology</i>: le equazioni dell'impulso.</li><li>Scoville e Milner, 1957: il caso H.M.</li><li>Hopfield, 1982, <i>PNAS</i>: la rete che ricorda.</li><li>Stroop, 1935: l'interferenza tra parola e colore.</li><li>Papez, 1937: un circuito per l'emozione.</li></ul>
  <h2 style="margin-top:34px">Strumenti</h2><p style="margin-top:12px">${A('https://threejs.org', 'three.js')} (licenza MIT) per il 3D; caratteri Alegreya e Alegreya Sans di Juan Pablo del Peral (SIL Open Font License). Nessun cookie, nessun tracciamento: tutto gira nel tuo browser.</p></div></div></div>`;
}
