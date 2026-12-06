// La Grande Famiglia a Tavola — by Marco Luoni
// Allenamento in casa con sedia e muro: 5 esercizi, 2 giri, circa 10 minuti.
// Disegni a tratto fine: in verde la posizione di partenza, tratteggiata in arancio quella di arrivo.

const MOBILI = 'fill="none" stroke="var(--inchiostro-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const CORPO = 'fill="none" stroke="var(--basilico)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
const FANTASMA = 'fill="none" stroke="var(--zucca)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 5" opacity=".85"';
const testa = (x, y, attr = CORPO) => `<circle cx="${x}" cy="${y}" r="9" ${attr}/>`;
const linea = (punti, attr = CORPO) => `<polyline points="${punti}" ${attr}/>`;
const PAVIMENTO = '<line x1="8" y1="131" x2="212" y2="131" stroke="var(--linea)" stroke-width="2" stroke-linecap="round"/>';
const sedia = (x) => linea(`${x},50 ${x},131 M`, MOBILI).replace(' M', '') + linea(`${x},92 ${x + 42},92 ${x + 42},131`, MOBILI);
const freccia = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="var(--inchiostro-3)" stroke-width="1.6" fill="none" marker-end="url(#punta)"/>`;
const svg = (contenuto) => `<svg viewBox="0 0 220 140" role="img" aria-hidden="true" class="disegno-esercizio">
  <defs><marker id="punta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--inchiostro-3)"/></marker></defs>
  ${PAVIMENTO}${contenuto}</svg>`;

export const ESERCIZI = [
  {
    id: 'alzate', nome: 'Alzate dalla sedia', dosi: [[12, 0], [15, 0], [15, 0]], ritmo: 'Giù in 3 secondi, su in 1. Al livello 3 fermati 2 secondi appena sfiori la sedia.',
    come: 'Seduto sul bordo, braccia incrociate sul petto. Alzati senza usare le mani spingendo sui talloni, poi torna giù piano, in 3 secondi, sfiorando appena la sedia.',
    lavora: 'Gambe e glutei',
    disegno: svg(`${sedia(28)}
      ${testa(56, 42)}${linea('56,51 58,88 92,88 92,130')}${linea('57,62 76,70')}
      ${freccia(108, 70, 136, 70)}
      ${testa(170, 30, FANTASMA)}${linea('170,39 170,84 166,130 M', FANTASMA).replace(' M', '')}${linea('170,84 176,130', FANTASMA)}${linea('170,50 190,60', FANTASMA)}`),
  },
  {
    id: 'piegamenti', nome: 'Piegamenti al muro', dosi: [[12, 0], [15, 0], [20, 0]], ritmo: 'Verso il muro in 2 secondi, via in 1. Più indietro metti i piedi, più è difficile.',
    come: 'Mani al muro all\'altezza delle spalle, un po\' più larghe. Piedi un passo indietro, corpo dritto come una tavola. Piega i gomiti e avvicina il petto al muro, poi spingi via.',
    lavora: 'Petto, spalle e braccia',
    disegno: svg(`<line x1="30" y1="14" x2="30" y2="131" stroke="var(--inchiostro-3)" stroke-width="2" stroke-linecap="round"/>
      ${testa(70, 44)}${linea('72,54 132,130')}${linea('72,58 32,60')}
      ${testa(48, 62, FANTASMA)}${linea('54,70 132,130', FANTASMA)}${linea('54,72 44,86 32,64', FANTASMA)}`),
  },
  {
    id: 'seduta', nome: 'Seduta al muro', dosi: [[0, 30], [0, 40], [0, 50]], ritmo: 'Fermo, respiro regolare. Se brucia troppo, risali un po\' invece di mollare.',
    come: 'Schiena appoggiata al muro, scivola giù finché le ginocchia sono piegate come su una sedia invisibile. Ginocchia sopra le caviglie, respira e resta fermo.',
    lavora: 'Cosce e glutei',
    disegno: svg(`<line x1="30" y1="14" x2="30" y2="131" stroke="var(--inchiostro-3)" stroke-width="2" stroke-linecap="round"/>
      ${testa(40, 40)}${linea('40,49 40,92 82,92 82,130')}${linea('40,58 58,74')}
      <path d="M52 92 A12 12 0 0 1 40 104" stroke="var(--zucca)" stroke-width="1.6" fill="none"/>
      <text x="104" y="74" font-size="12" fill="var(--inchiostro-2)" font-family="var(--testo)">come seduto</text>
      <text x="104" y="89" font-size="12" fill="var(--inchiostro-2)" font-family="var(--testo)">su una sedia</text>
      <text x="104" y="104" font-size="12" fill="var(--inchiostro-2)" font-family="var(--testo)">invisibile</text>`),
  },
  {
    id: 'plank', nome: 'Plank alla sedia', dosi: [[0, 25], [0, 35], [0, 45]], ritmo: 'Fermo, pancia tirata in dentro, respira piano. Mai trattenere il fiato.',
    come: 'Sedia appoggiata al muro. Avambracci sul piano della sedia, gomiti sotto le spalle, piedi indietro. Corpo dritto dalla testa ai talloni, pancia stretta, non lasciare cadere il bacino.',
    lavora: 'Pancia e schiena',
    disegno: svg(`<line x1="16" y1="14" x2="16" y2="131" stroke="var(--inchiostro-3)" stroke-width="2" stroke-linecap="round"/>
      ${linea('16,92 62,92 62,131', MOBILI)}${linea('20,92 20,131', MOBILI)}
      ${testa(44, 60)}${linea('56,70 190,128')}${linea('56,70 56,90 30,90')}
      ${linea('100,89 130,100', FANTASMA)}<text x="108" y="80" font-size="12" fill="var(--zucca-testo)" font-family="var(--testo)">bacino su</text>`),
  },
  {
    id: 'dip', nome: 'Dip alla sedia', dosi: [[8, 0], [12, 0], [15, 0]], ritmo: 'Giù in 2 secondi, su in 1. Scendi poco: se senti fastidio alle spalle, accorcia il movimento.',
    come: 'Sedia contro il muro. Mani sul bordo del sedile, dita in avanti, sedere fuori dalla sedia e ginocchia piegate. Piega i gomiti scendendo di poco, poi risali spingendo con le braccia.',
    lavora: 'Braccia (dietro) e spalle',
    disegno: svg(`${sedia(20)}
      ${testa(72, 46)}${linea('72,55 74,96 118,96 120,130')}${linea('72,60 64,92')}
      ${testa(76, 64, FANTASMA)}${linea('76,73 80,112 118,104', FANTASMA)}${linea('76,78 54,80 62,92', FANTASMA)}`),
  },
];


// Livelli: si sale da soli in base agli allenamenti fatti (si può anche scegliere a mano).
export const LIVELLI = [
  { n: 1, nome: 'Livello 1 · si parte', giri: 2, pausa: 20, riposo: 60, da: 0, quando: 'settimane 1 e 2' },
  { n: 2, nome: 'Livello 2 · si spinge', giri: 2, pausa: 20, riposo: 60, da: 6, quando: 'settimane 3 e 4' },
  { n: 3, nome: 'Livello 3 · tonico', giri: 2, pausa: 15, riposo: 45, da: 12, quando: 'dalla settimana 5' },
];
export const livelloDaSessioni = (fatte) => [...LIVELLI].reverse().find((l) => fatte >= l.da);
export const TIPO_ALLENAMENTO = 'Allenamento in casa';
export const RISCALDAMENTO = { nome: 'Riscaldamento', secondi: 90, come: 'Marcia sul posto alzando bene le ginocchia, poi 10 cerchi con le braccia avanti e 10 indietro, e 10 mezzi piegamenti delle gambe tenendoti alla sedia.' };
export const ALLUNGAMENTO = { nome: 'Allungamento', secondi: 90, come: 'Mani al muro, una gamba indietro col tallone giù: 20 secondi per polpaccio. Tenendoti alla sedia, porta un tallone al sedere: 20 secondi per gamba. Avambraccio al muro e ruota il petto dall\'altra parte: 10 secondi per lato.' };

export const dose = (e, l) => { const [rip, sec] = e.dosi[l.n - 1]; return { rip, sec, testo: sec ? `${sec} secondi` : `${rip} volte` }; };
export function minutiStimati(l, corta = false) {
  const giri = corta ? 1 : l.giri;
  const perGiro = ESERCIZI.reduce((s, e) => { const d = dose(e, l); return s + (d.sec || d.rip * 3.5) + l.pausa; }, 0);
  return Math.round((perGiro * giri + l.riposo * (giri - 1) + RISCALDAMENTO.secondi + (corta ? 0 : ALLUNGAMENTO.secondi)) / 60);
}

// scheda statica di un esercizio
export function schedaEsercizio(e, i, l, esc) {
  return `<article class="blocco esercizio">
    <div class="esercizio-disegno">${e.disegno}</div>
    <div class="esercizio-testo">
      <h3><span class="esercizio-n">${i + 1}</span>${esc(e.nome)}</h3>
      <p class="esercizio-quanto">${esc(dose(e, l).testo)} <small>· ${esc(e.lavora)}</small></p>
      <p class="piccolo" style="margin:0 0 6px">${esc(e.come)}</p>
      <p class="piccolo tenue" style="margin:0"><b>Ritmo:</b> ${esc(e.ritmo)}</p>
    </div>
  </article>`;
}

// allenamento guidato a schermo intero: restituisce { minuti, completo } oppure null se chiuso subito
export function avviaGuidato(l, esc, { corta = false } = {}) {
  return new Promise((risolvi) => {
    const giri = corta ? 1 : l.giri;
    const passi = [{ tipo: 'tempo', x: RISCALDAMENTO }];
    for (let g = 1; g <= giri; g++) {
      ESERCIZI.forEach((e, i) => {
        passi.push({ tipo: 'es', e, g });
        if (i < ESERCIZI.length - 1) passi.push({ tipo: 'pausa', g, prossimo: ESERCIZI[i + 1] });
      });
      if (g < giri) passi.push({ tipo: 'riposo', g });
    }
    if (!corta) passi.push({ tipo: 'tempo', x: ALLUNGAMENTO });
    const inizio = Date.now();
    let k = 0; let timer = null; let esercizi = 0;
    const d = document.createElement('dialog');
    d.className = 'guidato';
    document.body.appendChild(d);
    const vibra = (p = [180, 80, 180]) => { try { navigator.vibrate?.(p); } catch (_) { /* niente */ } };
    const fine = (completo) => {
      clearInterval(timer);
      const minuti = Math.max(1, Math.round((Date.now() - inizio) / 60000));
      d.close(); d.remove();
      risolvi(completo || esercizi >= 3 ? { minuti, completo, giri } : null);
    };
    const conta = (sec, el, poi) => {
      clearInterval(timer);
      let r = sec; el.textContent = r;
      timer = setInterval(() => {
        r -= 1; el.textContent = Math.max(r, 0);
        if (r <= 3 && r > 0) vibra(60);
        if (r <= 0) { clearInterval(timer); vibra(); poi(); }
      }, 1000);
    };
    const avanti = () => { if (passi[k]?.tipo === 'es') esercizi += 1; k += 1; if (k >= passi.length) fine(true); else mostra(); };
    const mostra = () => {
      clearInterval(timer);
      const p = passi[k];
      const barra = `<div class="guidato-avanzamento"><span style="width:${Math.round((k / passi.length) * 100)}%"></span></div>`;
      const esci = '<button class="btn secondario" id="g-esci">Basta così</button>';
      if (p.tipo === 'tempo') {
        d.innerHTML = `${barra}<p class="guidato-sopra">${p.x === RISCALDAMENTO ? 'Prima di cominciare' : 'Ultimo passo'}</p>
          <h2>${esc(p.x.nome)}</h2><p class="guidato-conto" id="g-conto">${p.x.secondi}</p>
          <p class="piccolo">${esc(p.x.come)}</p>
          <div class="azioni">${esci}<button class="btn" id="g-via">Via!</button></div>`;
      } else if (p.tipo === 'pausa') {
        d.innerHTML = `${barra}<p class="guidato-sopra">Pausa breve · giro ${p.g} di ${giri}</p>
          <h2>Respira</h2><p class="guidato-conto" id="g-conto">${l.pausa}</p>
          <p class="piccolo tenue">Prossimo: <b>${esc(p.prossimo.nome)}</b>, ${esc(dose(p.prossimo, l).testo)}. Mettiti in posizione.</p>
          <div class="guidato-disegno piccolo-disegno">${p.prossimo.disegno}</div>
          <div class="azioni">${esci}<button class="btn" id="g-avanti">Sono pronto</button></div>`;
        conta(l.pausa, d.querySelector('#g-conto'), avanti);
      } else if (p.tipo === 'riposo') {
        d.innerHTML = `${barra}<p class="guidato-sopra">Fine del giro ${p.g} di ${giri}</p>
          <h2>Riposa</h2><p class="guidato-conto" id="g-conto">${l.riposo}</p>
          <p class="piccolo tenue">Bevi un sorso d'acqua e respira. Poi si riparte dal primo esercizio.</p>
          <div class="azioni">${esci}<button class="btn" id="g-avanti">Riparto subito</button></div>`;
        conta(l.riposo, d.querySelector('#g-conto'), avanti);
      } else {
        const { e } = p; const ds = dose(e, l);
        d.innerHTML = `${barra}<p class="guidato-sopra">Giro ${p.g} di ${giri} · esercizio ${ESERCIZI.indexOf(e) + 1} di ${ESERCIZI.length}</p>
          <div class="guidato-disegno">${e.disegno}</div>
          <h2>${esc(e.nome)}</h2>
          <p class="guidato-conto"${ds.sec ? ' id="g-conto"' : ''}>${ds.sec ? ds.sec : esc(ds.testo)}</p>
          <p class="piccolo" style="margin-bottom:4px">${esc(e.come)}</p>
          <p class="piccolo tenue"><b>Ritmo:</b> ${esc(e.ritmo)}</p>
          <div class="azioni">${esci}${ds.sec ? '<button class="btn" id="g-via">Via!</button>' : '<button class="btn" id="g-avanti">Fatto, avanti</button>'}</div>`;
      }
      const via = d.querySelector('#g-via');
      if (via) via.onclick = () => { via.textContent = 'Salta'; via.onclick = avanti; conta(Number(d.querySelector('#g-conto').textContent), d.querySelector('#g-conto'), avanti); };
      d.querySelector('#g-avanti')?.addEventListener('click', avanti);
      d.querySelector('#g-esci').onclick = () => fine(false);
    };
    d.addEventListener('cancel', (ev) => { ev.preventDefault(); fine(false); });
    d.showModal();
    mostra();
  });
}
