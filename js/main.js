// Instradamento: ogni sezione si carica la prima volta che la si apre.
const viste = ['cervello', 'tavole', 'sistema-nervoso', 'neuroscienze', 'fonti'];
const moduli = {
  'cervello': () => import('./cervello.js'), 'tavole': () => import('./tavole.js'),
  'sistema-nervoso': () => import('./corpo.js'), 'neuroscienze': () => import('./neuro.js'), 'fonti': () => import('./fonti.js'),
};
const pronte = {}; let attuale;
async function mostra() {
  const h = location.hash.slice(1), [base] = [viste.find(v => h === v || h.startsWith(v + '-')) ?? 'cervello'];
  const resto = h.slice(base.length + 1);
  for (const v of viste) document.getElementById('v-' + v).hidden = v !== base;
  for (const a of document.querySelectorAll('.testata nav a')) {
    const qui = a.hash === '#' + base;
    qui ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    if (qui) a.parentNode.scrollLeft = a.offsetLeft - 60;
  }
  if (attuale !== base) { if (attuale) (await pronte[attuale])?.esci?.(); scrollTo(0, 0); }
  attuale = base;
  const el = document.getElementById('v-' + base);
  try {
    pronte[base] ??= moduli[base]().then(async m => { await m.avvia(el); return m; });
    const m = await pronte[base];
    if (attuale === base) m.entra?.(resto);
  } catch (e) {
    delete pronte[base]; console.error(e);
    const p = document.createElement('p'); p.className = 'fascia';
    p.textContent = location.protocol === 'file:'
      ? 'Aperto come file locale il browser blocca i modelli 3D. Pubblica la cartella su GitHub Pages, oppure avvia "python3 -m http.server" nella cartella e apri http://localhost:8000.'
      : 'Questa sezione non si è caricata. Controlla la connessione e ricarica la pagina.';
    (el.querySelector('.attesa') ?? el).replaceChildren(p);
  }
}
addEventListener('hashchange', mostra); mostra();

// Installazione: il pulsante compare solo dove il browser la propone.
const installa = document.getElementById('installa'); let invito;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; installa.hidden = false; });
installa.onclick = async () => { installa.hidden = true; await invito?.prompt(); invito = null; };
addEventListener('appinstalled', () => { installa.hidden = true; });

// Copia per l'uso senza rete, dopo che la pagina si è caricata.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const registra = () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('Uso senza rete non disponibile', e));
  document.readyState === 'complete' ? registra() : addEventListener('load', registra);
}
