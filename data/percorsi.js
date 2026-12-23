// Percorsi guidati sul modello 3D: a ogni passo si accendono alcune strutture.
export const PERCORSI = [
{ id:'vista', t:'Come vediamo', x:'Dalla retina al riconoscimento di un volto.', passi:[
  { p:['occhio'], v:[2.2,.2,3.2], t:'La luce diventa segnale', x:'La retina trasforma la luce in impulsi elettrici. Già qui l\'immagine viene elaborata: contrasto, colore, movimento.' },
  { p:['nervo-ottico','chiasma'], v:[1.4,-2.8,2], t:'L\'incrocio', x:'Nel chiasma metà delle fibre cambia lato. Il campo visivo destro va all\'emisfero sinistro, quello sinistro al destro.' },
  { p:['tratto-ottico','genicolato-lat'], v:[2.6,-1.6,1.6], t:'La stazione nel talamo', x:'Il tratto ottico arriva al corpo genicolato laterale. Qualche fibra devia prima, verso il collicolo superiore e l\'orologio dell\'ipotalamo.' },
  { p:['radiazione-ottica'], v:[3.6,.6,-.6], t:'Il ventaglio', x:'Le radiazioni ottiche attraversano la sostanza bianca fino al lobo occipitale.' },
  { p:['cuneo','linguale','polo-occipitale'], v:[-2.6,.5,-2.2], t:'La corteccia visiva', x:'Attorno alla scissura calcarina l\'immagine viene scomposta in bordi, orientamenti, colori.', lato:1 },
  { p:['fusiforme','temporale-inf','fusiforme-occ'], v:[2.6,-2,-1.6], t:'Che cosa è', x:'La via ventrale scende nel lobo temporale e riconosce oggetti, parole e volti.' },
  { p:['occipitale-sup','parietale-sup'], v:[2.2,2.4,-2.6], t:'Dov\'è', x:'La via dorsale sale verso il lobo parietale: posizione, movimento, come afferrare.' } ] },
{ id:'parola', t:'Ripetere una parola', x:'Ascoltare, capire, pronunciare: il linguaggio nell\'emisfero sinistro.', passi:[
  { p:['collicolo-inf','genicolato-med'], v:[2.6,.8,-2.6], t:'Il suono sale', x:'Dall\'orecchio il segnale attraversa il tronco encefalico, il collicolo inferiore e il corpo genicolato mediale.' },
  { p:['heschl'], v:[3.4,1.8,.2], t:'Un suono, prima che una parola', x:'Il giro di Heschl, nascosto nella scissura di Silvio, analizza le frequenze.' },
  { p:['temporale-sup','planum-temp'], v:[3.9,.4,-.6], t:'Diventa linguaggio', x:'La parte posteriore del giro temporale superiore, l\'area di Wernicke, riconosce la sequenza come parola.' },
  { p:['temporale-med','angolare'], v:[3.9,.2,-1], t:'Prende significato', x:'Giro temporale medio e giro angolare recuperano che cosa vuol dire.' },
  { p:['sopramarginale'], v:[3.9,.9,-.6], t:'Resta in mente', x:'Il giro sopramarginale trattiene i suoni per il tempo che serve a ripeterli.' },
  { p:['broca-op','broca-tri'], v:[3.7,.5,1.6], t:'Si prepara la frase', x:'L\'area di Broca ordina suoni e grammatica.' },
  { p:['precentrale','emisfero-cereb'], v:[4,.4,.4], t:'Si parla', x:'La parte bassa della corteccia motoria muove labbra, lingua e laringe; il cervelletto ne regola i tempi.' } ] },
{ id:'memoria', t:'Nasce un ricordo', x:'Il circuito che James Papez descrisse nel 1937, riletto con ciò che sappiamo oggi.', passi:[
  { p:['peririnale','paraippo-post'], v:[2.2,-2.8,-.4], t:'Che cosa e dove', x:'La corteccia peririnale porta gli oggetti, quella paraippocampale il luogo.' },
  { p:['paraippo-ant'], v:[1.8,-2.9,.8], t:'La porta d\'ingresso', x:'Tutto converge nella corteccia entorinale.' },
  { p:['ippo-testa','ippo-corpo','ippo-coda'], v:[3.2,.8,1.4], t:'L\'ippocampo lega', x:'Fatti, luogo e momento diventano un unico episodio.' },
  { p:['amigdala-lat','amigdala-baso','amigdala-centro'], v:[2.8,.4,2.6], t:'Il peso dell\'emozione', x:'Se l\'episodio conta, l\'amigdala rafforza la registrazione.' },
  { p:['fornice','mammillari'], v:[3.2,1.1,1.6], t:'L\'uscita', x:'Attraverso il fornice il segnale raggiunge i corpi mammillari.' },
  { p:['mammillotalamico','tal-anteriore'], v:[3.2,.9,1.4], t:'Il giro continua', x:'Il tratto mammillotalamico porta ai nuclei anteriori del talamo.' },
  { p:['cingolo-ant','cingolo-post','istmo'], v:[-3.4,.7,.6], t:'E ritorna', x:'Dal talamo al cingolo e di nuovo all\'ippocampo. Nelle settimane successive, soprattutto nel sonno, il ricordo si appoggia sempre più alla corteccia.', lato:1 } ] },
{ id:'movimento', t:'Alzare un bicchiere', x:'Dall\'intenzione al muscolo.', passi:[
  { p:['frontale-medio','polo-frontale'], v:[3,1,2.6], t:'L\'intenzione', x:'La corteccia prefrontale decide: ho sete, prendo il bicchiere.' },
  { p:['parietale-sup'], v:[2.4,2.4,-2.2], t:'La mira', x:'Il lobo parietale calcola dove si trova il bicchiere rispetto alla mano.' },
  { p:['frontale-sup'], v:[2,3,1.2], t:'La sequenza', x:'L\'area motoria supplementare mette in ordine i gesti: tendere, aprire, chiudere, sollevare.' },
  { p:['putamen','pallido-est','pallido-int','subtalamico','sostanza-nera'], v:[3,.8,2.2], t:'Il semaforo', x:'I nuclei della base liberano il movimento giusto e frenano gli altri. La dopamina della sostanza nera regola la facilità del via.' },
  { p:['tal-ventrale-ant','tal-ventrale-lat'], v:[2.8,1.4,1.6], t:'Il via', x:'Il talamo, non più frenato, attiva la corteccia motoria.' },
  { p:['precentrale'], v:[3.6,1.6,.6], t:'L\'ordine', x:'La corteccia motoria primaria invia il comando alla mano opposta.' },
  { p:['peduncolo','ponte-base','piramidi'], v:[2.4,-1.4,3], t:'La discesa', x:'Il tratto corticospinale attraversa peduncolo e ponte e si incrocia nelle piramidi del bulbo.' },
  { p:['emisfero-cereb','paraverme','ped-sup','oliva'], v:[2.4,-.8,-3.2], t:'La correzione', x:'Il cervelletto confronta il gesto previsto con quello reale e corregge in corsa.' } ] },
{ id:'paura', t:'Un rumore nel buio', x:'La via rapida e la via lenta della paura.', passi:[
  { p:['genicolato-med'], v:[3,.4,-1.6], t:'L\'allarme arriva', x:'Il suono raggiunge il talamo.' },
  { p:['amigdala-lat'], v:[3,.3,2.4], t:'La via breve', x:'Una copia grezza del segnale va subito all\'amigdala, prima che si sappia che cosa sia. Questo circuito è stato descritto soprattutto nei ratti da Joseph LeDoux.' },
  { p:['ipotalamo-tub','tegmento-mes','bulbo'], v:[2.4,-.4,3], t:'Il corpo reagisce', x:'Ipotalamo e tronco attivano il sistema simpatico: battito, respiro, pupille, muscoli.' },
  { p:['heschl','temporale-sup'], v:[3.8,1,0], t:'La via lenta', x:'Intanto la corteccia uditiva analizza meglio: era solo una persiana.' },
  { p:['ippo-corpo','ippo-testa'], v:[3.2,.6,1.4], t:'Il contesto', x:'L\'ippocampo ricorda che sei a casa e che c\'è vento.' },
  { p:['retto','subcalloso','rostrale'], v:[-3.2,.2,2], t:'La calma', x:'La corteccia prefrontale ventromediale abbassa l\'attività dell\'amigdala.', lato:1 } ] },
{ id:'desiderio', t:'Volere e aspettarsi', x:'Il circuito della ricompensa.', passi:[
  { p:['tegmento-mes'], v:[2.8,.4,-2.4], t:'La sorgente', x:'Nell\'area tegmentale ventrale, nel mesencefalo, alcuni neuroni producono dopamina.' },
  { p:['accumbens'], v:[2.4,.2,3.2], t:'Quanto ne vale la pena', x:'La dopamina nel nucleo accumbens spinge ad agire. Riguarda il volere più del piacere in sé.' },
  { p:['orb-med','orb-post','orb-ant'], v:[1.2,-3,2.2], t:'Il valore', x:'La corteccia orbitofrontale confronta le alternative.' },
  { p:['abenula'], v:[2.6,1.4,-2.2], t:'La delusione', x:'Se il premio non arriva, l\'abenula riduce la dopamina: è il segnale che la previsione era sbagliata.' },
  { p:['caudato-testa','caudato-corpo','putamen'], v:[3.2,1.2,1.8], t:'L\'abitudine', x:'Ripetendo, il controllo passa allo striato dorsale: il gesto parte senza più chiedersi se serve.' } ] },
{ id:'liquido', t:'Il viaggio del liquido', x:'Il liquido cerebrospinale dai ventricoli laterali al midollo.', passi:[
  { p:['vent-ant','vent-corpo','vent-atrio','vent-post','vent-inf'], v:[3.2,1.2,2], t:'I ventricoli laterali', x:'I plessi corioidei producono circa mezzo litro di liquido al giorno. In circolo ce ne sono circa 150 millilitri: si rinnova più volte in 24 ore.' },
  { p:['terzo-ventricolo'], v:[2.4,.6,2.8], t:'Il terzo ventricolo', x:'Il liquido passa da due piccoli fori nella fessura tra i talami.' },
  { p:['acquedotto'], v:[2.6,.2,-2.2], t:'La strettoia', x:'L\'acquedotto è largo uno o due millimetri.' },
  { p:['quarto-ventricolo'], v:[2.2,-.6,-3], t:'Il quarto ventricolo', x:'Da qui esce attorno a cervello e midollo, poi viene riassorbito nel sangue venoso e lungo le guaine dei nervi.' } ] },
];
