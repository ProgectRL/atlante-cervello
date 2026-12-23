# Atlante del cervello

Un sito interattivo in italiano per studiare il cervello e il sistema nervoso.

- **Cervello 3D**: 124 strutture da ruotare, smontare, spostare a mano e sezionare. Percorsi guidati e sfida.
- **Tavole**: 12 tavole anatomiche con etichette, anche in versione muta per ripassare.
- **Sistema nervoso**: corpo in 3D con nervi e organi; centrale, periferico, somatico, simpatico, parasimpatico, enterico.
- **Neuroscienze**: impulso nervoso, sinapsi, rete che ricorda, omuncolo, prove su di sé, sonno, casi celebri, vero o falso.

È un sito statico: niente da installare o compilare.

## Pubblicarlo su GitHub Pages

1. Crea un repository pubblico su GitHub e carica il contenuto di questa cartella (`index.html` deve stare nella radice).
2. In **Settings → Pages**, scegli **Deploy from a branch**, ramo `main`, cartella `/ (root)`, poi **Save**.
3. Dopo un minuto o due il sito è su `https://<tuo-nome>.github.io/<repository>/`.

## Installarlo come app

Dal sito pubblicato: pulsante **Installa** in alto (Chrome, Edge, Android) oppure, su iPhone e iPad, **Condividi → Aggiungi alla schermata Home**. Dopo la prima apertura funziona anche senza rete.

Se aggiungi, rinomini o togli un file, aggiorna l'elenco in `sw.js`.

## Provarlo sul computer

Aprire `index.html` con un doppio clic non basta: il browser blocca i modelli 3D. Dalla cartella:

```
python3 -m http.server 8000
```

poi apri <http://localhost:8000>.

## Dove modificare

| Che cosa | File |
|---|---|
| Testi delle strutture | `data/parti.js` |
| Percorsi guidati | `data/percorsi.js` |
| Nervi, organi, scenari | `data/corpo.js` |
| Esperimenti | `js/neuro/` |
| Colori e caratteri | `css/stile.css` |

## Licenze

I modelli hanno licenze proprie, da rispettare se riusi il progetto. Vedi `LICENZE.md`.
