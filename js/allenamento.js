// La Grande Famiglia a Tavola — by Marco Luoni
// Allenamento in casa con sedia e muro: omino animato per ogni movimento,
// modalità guidata a voce (su, giù, conteggio, tempi) che va avanti da sola.

// ---------------------------------------------------------------- disegno
const ARREDO = 'fill="none" stroke="var(--inchiostro-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const muro = (x) => `<line x1="${x}" y1="-6" x2="${x}" y2="131" ${ARREDO}/>`;
// sedia vista di lato: schienale in xs, sedile fino a xf
const sedia = (xs, xf) => `<polyline points="${xs},56 ${xs},131" ${ARREDO}/><polyline points="${xs},97 ${xf},97 ${xf},131" ${ARREDO}/>`;
const PAVIMENTO = '<line x1="6" y1="131" x2="214" y2="131" stroke="var(--linea)" stroke-width="2" stroke-linecap="round"/>';

const piedi = (x) => ({ H: [x, 21], N: [x, 33], E: [x + 1, 55], M: [x + 2, 75], P: [x, 63], K: [x, 95], F: [x, 131] });

// braccia tese che girano intorno alla spalla (oscillazioni)
function braccioAngolo(x, gradi) {
  const r = (gradi * Math.PI) / 180;
  return { E: [x + Math.cos(r) * 22, 33 + Math.sin(r) * 22], M: [x + Math.cos(r) * 42, 33 + Math.sin(r) * 42] };
}

function disegnaPosa(p) {
  const q = { ...p };
  q.E2 = q.E2 || q.E; q.M2 = q.M2 || q.M; q.K2 = q.K2 || q.K; q.F2 = q.F2 || q.F;
  const pt = (k) => `${q[k][0].toFixed(1)},${q[k][1].toFixed(1)}`;
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="var(--basilico)" stroke-width="3.2" opacity=".4"><polyline points="${pt('N')} ${pt('E2')} ${pt('M2')}"/><polyline points="${pt('P')} ${pt('K2')} ${pt('F2')}"/></g>
    <g stroke="var(--basilico)" stroke-width="3.4"><polyline points="${pt('N')} ${pt('P')}"/><polyline points="${pt('P')} ${pt('K')} ${pt('F')}"/><polyline points="${pt('N')} ${pt('E')} ${pt('M')}"/><circle cx="${q.H[0].toFixed(1)}" cy="${q.H[1].toFixed(1)}" r="9"/></g>
  </g>`;
}
const PUNTI = ['H', 'N', 'E', 'M', 'E2', 'M2', 'P', 'K', 'F', 'K2', 'F2'];
function mescola(a, b, t) {
  const out = {};
  PUNTI.forEach((k) => {
    const pa = a[k] || a[k.replace('2', '')]; const pb = b[k] || b[k.replace('2', '')];
    out[k] = [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t];
  });
  return out;
}
const morbido = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

// ---------------------------------------------------------------- movimenti
// fasi: { p: parola detta a voce, mosse: [[posa di arrivo, secondi], ...] }
// tieni: movimento statico (si entra in posizione e si tiene)
const MOV = {
  alzate: {
    nome: 'Alzate dalla sedia', lavora: 'Gambe e glutei', arredo: sedia(30, 72),
    pose: [
      { H: [61, 50], N: [60, 62], E: [74, 72], M: [62, 76], P: [58, 92], K: [90, 95], F: [90, 131] },
      { H: [82, 55], N: [75, 63], E: [86, 72], M: [76, 77], P: [62, 90], K: [90, 95], F: [90, 131] },
      { H: [86, 21], N: [86, 33], E: [100, 43], M: [88, 47], P: [84, 63], K: [88, 97], F: [90, 131] },
    ],
    fasi: [{ p: 'su', mosse: [[1, 0.35], [2, 0.65]] }, { p: 'giù', mosse: [[1, 2.2], [0, 0.8]] }],
    come: 'Siediti sul bordo della sedia, piedi larghi come le spalle e braccia incrociate sul petto. Al "su" porta il busto in avanti e alzati spingendo sui talloni, senza usare le mani. Al "giù" scendi piano, in tre secondi, finché il sedere sfiora la sedia, poi risali subito.',
    ritmo: 'Su in 1 secondo, giù in 3. La voce ti dà il tempo e conta.',
  },
  piegamenti: {
    nome: 'Piegamenti al muro', lavora: 'Petto, spalle e braccia', arredo: muro(30),
    pose: [
      { H: [65, 43], N: [72, 52], E: [52, 52], M: [31, 52], P: [90, 77], K: [111, 104], F: [132, 131] },
      { H: [48, 59], N: [56, 66], E: [40, 75], M: [31, 52], P: [80, 86], K: [106, 108], F: [132, 131] },
    ],
    fasi: [{ p: 'giù', mosse: [[1, 2]] }, { p: 'su', mosse: [[0, 1]] }],
    come: 'Mani al muro all\'altezza delle spalle, un po\' più larghe. Fai un passo indietro coi piedi: il corpo è dritto come una tavola, dalla testa ai talloni. Al "giù" piega i gomiti e porta il petto verso il muro; al "su" spingi via e torna a braccia tese.',
    ritmo: 'Verso il muro in 2 secondi, via in 1. Se la spalla dà fastidio, gomiti vicini al corpo, mani più basse e piedi più vicini al muro.',
  },
  seduta: {
    nome: 'Seduta al muro', lavora: 'Cosce e glutei', arredo: muro(30), tieni: true,
    pose: [
      { H: [40, 21], N: [40, 33], E: [42, 54], M: [44, 73], P: [40, 63], K: [44, 97], F: [48, 131] },
      { H: [40, 54], N: [40, 66], E: [50, 82], M: [64, 90], P: [40, 96], K: [76, 96], F: [76, 131] },
    ],
    fasi: [{ p: null, mosse: [[1, 2]] }],
    come: 'Schiena appoggiata al muro e piedi un passo avanti. Scivola giù con la schiena finché le ginocchia sono piegate ad angolo retto, come seduto su una sedia invisibile. Ginocchia sopra le caviglie, mani sulle cosce. Resta fermo e respira.',
    ritmo: 'Fermo, respiro regolare. Se brucia troppo, risali un po\' invece di mollare.',
  },
  plank: {
    nome: 'Plank alla sedia', lavora: 'Pancia e schiena', arredo: muro(16) + sedia(20, 58), tieni: true,
    pose: [
      piedi(124),
      { H: [41, 66], N: [50, 73], E: [50, 95], M: [26, 95], P: [74, 91], K: [101, 111], F: [129, 131] },
    ],
    fasi: [{ p: null, mosse: [[1, 2]] }],
    come: 'Sedia appoggiata al muro, così non scivola. Appoggia gli avambracci sul sedile con i gomiti sotto le spalle, poi porta indietro i piedi uno alla volta. Il corpo è una linea dritta dalla testa ai talloni: pancia stretta, sedere né alto né basso.',
    ritmo: 'Fermo, pancia tirata in dentro, respira piano. Mai trattenere il fiato.',
  },
  slanci: {
    nome: 'Slanci indietro in piedi', lavora: 'Glutei e dietro la coscia', arredo: sedia(60, 18),
    // la gamba che lavora è quella in primo piano, l'altra (K2, F2) resta ferma a terra
    pose: [
      { H: [91, 21], N: [93, 33], E: [79, 47], M: [61, 57], P: [97, 63], K: [98, 95], F: [100, 131], K2: [96, 97], F2: [96, 131] },
      { H: [88, 22], N: [91, 34], E: [78, 48], M: [61, 57], P: [97, 63], K: [113, 91], F: [130, 122], K2: [95, 97], F2: [96, 131] },
    ],
    lati: ['gamba destra', 'gamba sinistra'],
    fasi: [{ p: 'su', mosse: [[1, 1], [1, 0.5]] }, { p: 'giù', mosse: [[0, 1.5]] }],
    come: 'In piedi dietro la sedia, con le mani sullo schienale solo per l\'equilibrio (vanno bene anche al muro). Al "su" porta una gamba tesa indietro, stringendo il gluteo; al "giù" torna piano. Busto fermo e pancia stretta: si muove solo la gamba, senza inarcare la schiena. Prima tutte con una gamba, poi con l\'altra.',
    ritmo: 'Indietro in 1 secondo, stringi un attimo, torna in 1 e mezzo. Movimento piccolo e controllato, senza strattoni.',
  },
  marcia: {
    nome: 'Marcia sul posto', lavora: 'Riscaldamento', arredo: '',
    pose: [
      { H: [110, 21], N: [110, 33], E: [122, 50], M: [131, 66], E2: [100, 52], M2: [94, 70], P: [110, 63], K: [136, 70], F: [134, 105], K2: [110, 95], F2: [110, 131] },
      { H: [110, 21], N: [110, 33], E: [100, 52], M: [94, 70], E2: [122, 50], M2: [131, 66], P: [110, 63], K: [110, 95], F: [110, 131], K2: [136, 70], F2: [134, 105] },
    ],
    fasi: [{ p: null, mosse: [[1, 0.5]] }, { p: null, mosse: [[0, 0.5]] }],
    come: 'In piedi, marcia sul posto alzando bene le ginocchia, fino all\'altezza dei fianchi se ci riesci. Muovi le braccia come quando cammini veloce. Respira con calma.',
    ritmo: 'Un passo ogni mezzo secondo, senza fretta.',
  },
  oscilla: {
    nome: 'Braccia sciolte avanti e indietro', lavora: 'Riscaldamento spalle', arredo: '',
    pose: [[90, 90], [60, 112], [112, 60]].map(([a, b]) => { const x = braccioAngolo(110, a); const y = braccioAngolo(110, b); return { ...piedi(110), ...x, E2: y.E, M2: y.M }; }),
    fasi: [{ p: null, mosse: [[1, 1]] }, { p: null, mosse: [[2, 1]] }],
    come: 'In piedi, braccia molli lungo i fianchi. Falle dondolare piano, una avanti e una indietro, come quando cammini. Movimento piccolo e basso: le mani non salgono mai sopra la pancia. Se la spalla dà fastidio, muovi solo il braccio sano.',
    ritmo: 'Un dondolio al secondo, senza slancio.',
  },
  mezzi: {
    nome: 'Mezzi piegamenti con la sedia', lavora: 'Riscaldamento gambe', arredo: sedia(70, 28),
    pose: [
      { H: [100, 21], N: [100, 33], E: [86, 46], M: [71, 57], P: [100, 63], K: [100, 95], F: [100, 131] },
      { H: [104, 44], N: [104, 56], E: [88, 62], M: [71, 59], P: [112, 84], K: [92, 104], F: [100, 131] },
    ],
    fasi: [{ p: 'giù', mosse: [[1, 1]] }, { p: 'su', mosse: [[0, 1]] }],
    come: 'In piedi dietro la sedia, una mano sullo schienale. Piega le ginocchia a metà, come per sederti, poi torna su. Talloni sempre a terra.',
    ritmo: 'Giù in 1 secondo, su in 1.',
  },
  polpaccio: {
    nome: 'Allungamento polpaccio', lavora: 'Allungamento', arredo: muro(30), tieni: true,
    pose: [
      { H: [66, 21], N: [66, 33], E: [48, 38], M: [31, 42], P: [66, 63], K: [66, 95], F: [66, 131] },
      { H: [52, 36], N: [58, 45], E: [44, 48], M: [31, 44], P: [76, 70], K: [64, 100], F: [60, 131], K2: [100, 101], F2: [124, 131] },
    ],
    fasi: [{ p: null, mosse: [[1, 1.5]] }],
    come: 'Mani al muro. Porta una gamba indietro, tesa, con il tallone ben appoggiato a terra; l\'altra davanti, piegata. Spingi leggermente il bacino verso il muro finché senti tirare il polpaccio della gamba dietro. Niente molleggi.',
    ritmo: 'Fermo e rilassato, respira.',
  },
  quadricipite: {
    nome: 'Allungamento coscia', lavora: 'Allungamento', arredo: sedia(60, 18), tieni: true,
    pose: [
      { H: [96, 21], N: [96, 33], E: [80, 46], M: [61, 57], E2: [98, 55], M2: [100, 75], P: [96, 63], K: [96, 95], F: [96, 131] },
      { H: [96, 21], N: [96, 33], E: [80, 46], M: [61, 57], E2: [106, 52], M2: [115, 67], P: [96, 63], K: [96, 95], F: [96, 131], K2: [98, 95], F2: [117, 68] },
    ],
    fasi: [{ p: null, mosse: [[1, 1.5]] }],
    come: 'In piedi, una mano sullo schienale della sedia per l\'equilibrio. Piega una gamba all\'indietro e prendi la caviglia con la mano dallo stesso lato, portando il tallone verso il sedere. Ginocchia vicine, busto dritto: senti tirare davanti alla coscia.',
    ritmo: 'Fermo, senza strattoni.',
  },
  femorale: {
    nome: 'Allungamento dietro la coscia', lavora: 'Allungamento', arredo: sedia(60, 18), tieni: true,
    pose: [
      { H: [96, 21], N: [96, 33], E: [80, 46], M: [61, 57], P: [96, 63], K: [96, 95], F: [96, 131] },
      { H: [75, 34], N: [84, 45], E: [76, 63], M: [61, 57], P: [101, 70], K: [86, 101], F: [72, 131], K2: [92, 101], F2: [106, 131] },
    ],
    fasi: [{ p: null, mosse: [[1, 1.5]] }],
    come: 'In piedi dietro la sedia, una mano sullo schienale: usa quella della spalla sana. Porta avanti una gamba tesa col tallone a terra e la punta in su, piega un po\' l\'altra. Spingi il sedere indietro e inclina il busto con la schiena dritta, finché senti tirare dietro la coscia davanti.',
    ritmo: 'Fermo, schiena dritta, niente molleggi.',
  },
};

const disegnoSvg = (id, classe = 'disegno-esercizio') => `<svg viewBox="0 -10 220 150" class="${classe}" data-mov="${id}" aria-hidden="true">${PAVIMENTO}${MOV[id].arredo}<g class="omino">${disegnaPosa(MOV[id].pose[0])}</g></svg>`;

// animatore: porta l'omino da una posa all'altra in modo morbido
class Animatore {
  constructor(svg, id) {
    this.svg = svg; this.m = MOV[id]; this.g = svg.querySelector('.omino');
    this.attuale = this.m.pose[0]; this.da = this.attuale; this.a = this.attuale;
    this.dur = 0; this.trascorso = 0; this.fermo = false; this.ultimo = performance.now();
    const passo = (ora) => {
      if (!this.svg.isConnected) return;
      const dt = Math.min(100, ora - this.ultimo); this.ultimo = ora;
      if (!this.fermo && this.dur > 0 && this.trascorso < this.dur) {
        this.trascorso = Math.min(this.dur, this.trascorso + dt);
        this.attuale = mescola(this.da, this.a, morbido(this.trascorso / this.dur));
        this.g.innerHTML = disegnaPosa(this.attuale);
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  vai(i, sec) { this.da = this.attuale; this.a = this.m.pose[i]; this.dur = sec * 1000; this.trascorso = 0; }
  posa(i) { this.attuale = this.da = this.a = this.m.pose[i]; this.dur = 0; this.g.innerHTML = disegnaPosa(this.attuale); }
}

// anteprima che gira da sola nelle schede
function anteprima(svg) {
  const id = svg.dataset.mov; const m = MOV[id]; const an = new Animatore(svg, id);
  const sequenza = [];
  if (m.tieni) { m.fasi.forEach((f) => sequenza.push(...f.mosse)); sequenza.push([null, 2.2], [0, 1], [null, 0.7]); }
  else { for (let r = 0; r < 2; r++) m.fasi.forEach((f) => sequenza.push(...f.mosse)); sequenza.push([null, 0.8]); }
  let k = 0;
  const avanti = () => {
    if (!svg.isConnected) return;
    const [i, s] = sequenza[k % sequenza.length]; k += 1;
    if (i !== null) an.vai(i, s);
    setTimeout(avanti, s * 1000);
  };
  setTimeout(avanti, 400);
}
export function animaDisegni(radice) { radice.querySelectorAll('svg[data-mov]').forEach(anteprima); }

// ---------------------------------------------------------------- programma
export const LIVELLI = [
  { n: 1, nome: 'Livello 1 · si parte', giri: 2, pausa: 20, riposo: 60, da: 0, quando: 'settimane 1 e 2' },
  { n: 2, nome: 'Livello 2 · si spinge', giri: 2, pausa: 20, riposo: 60, da: 6, quando: 'settimane 3 e 4' },
  { n: 3, nome: 'Livello 3 · tonico', giri: 2, pausa: 15, riposo: 45, da: 12, quando: 'dalla settimana 5' },
];
export const livelloDaSessioni = (fatte) => [...LIVELLI].reverse().find((l) => fatte >= l.da);
export const TIPO_ALLENAMENTO = 'Allenamento in casa';

// esercizi del giro con le dosi per livello: [ripetizioni, secondi]
export const ESERCIZI = [
  { id: 'alzate', dosi: [[12, 0], [15, 0], [18, 0]] },
  { id: 'piegamenti', dosi: [[12, 0], [15, 0], [20, 0]] },
  { id: 'seduta', dosi: [[0, 30], [0, 40], [0, 50]] },
  { id: 'plank', dosi: [[0, 25], [0, 35], [0, 45]] },
  { id: 'slanci', dosi: [[10, 0], [12, 0], [15, 0]] },
].map((e) => ({ ...e, ...MOV[e.id] }));
const RISCALDA = [{ id: 'marcia', sec: 40 }, { id: 'oscilla', sec: 30 }, { id: 'mezzi', sec: 24 }];
const ALLUNGA = [
  { id: 'polpaccio', sec: 20, lato: 'gamba destra dietro' }, { id: 'polpaccio', sec: 20, lato: 'gamba sinistra dietro' },
  { id: 'quadricipite', sec: 20, lato: 'gamba destra' }, { id: 'quadricipite', sec: 20, lato: 'gamba sinistra' },
  { id: 'femorale', sec: 15, lato: 'gamba destra' }, { id: 'femorale', sec: 15, lato: 'gamba sinistra' },
];
export const RISCALDAMENTO = { secondi: RISCALDA.reduce((s, x) => s + x.sec, 0) };
export const ALLUNGAMENTO = { secondi: ALLUNGA.reduce((s, x) => s + x.sec, 0) };

const CAMBIO_LATO = 5; // secondi per cambiare gamba
const durataRip = (m) => m.fasi.reduce((s, f) => s + f.mosse.reduce((a, [, x]) => a + x, 0), 0);
export const dose = (e, l) => { const [rip, sec] = e.dosi[l.n - 1]; return { rip, sec, testo: (sec ? `${sec} secondi` : `${rip} volte`) + (e.lati ? ' per gamba' : '') }; };
export function minutiStimati(l, corta = false) {
  const giri = corta ? 1 : l.giri;
  const perGiro = ESERCIZI.reduce((s, e) => { const d = dose(e, l); const n = e.lati ? e.lati.length : 1; return s + (d.sec ? d.sec + 3 : d.rip * durataRip(e) + 1) * n + CAMBIO_LATO * (n - 1) + l.pausa; }, 0);
  const tot = perGiro * giri + (l.riposo - l.pausa) * (giri - 1) + RISCALDAMENTO.secondi + 18 + (corta ? 0 : ALLUNGAMENTO.secondi + 40);
  return Math.round(tot / 60);
}

// ---------------------------------------------------------------- schede
export function schedaEsercizio(e, i, l, esc) {
  return `<article class="blocco esercizio">
    <div class="esercizio-disegno">${disegnoSvg(e.id)}</div>
    <div class="esercizio-testo">
      <h3><span class="esercizio-n">${i + 1}</span>${esc(e.nome)}</h3>
      <p class="esercizio-quanto">${esc(dose(e, l).testo)} <small>· ${esc(e.lavora)}</small></p>
      <p class="piccolo" style="margin:0 0 6px">${esc(e.come)}</p>
      <p class="piccolo tenue" style="margin:0"><b>Ritmo:</b> ${esc(e.ritmo)}</p>
    </div>
  </article>`;
}
export function schedeExtra(esc) {
  const scheda = (id, quanto, lettera) => { const m = MOV[id]; return `<article class="blocco esercizio">
    <div class="esercizio-disegno">${disegnoSvg(id)}</div>
    <div class="esercizio-testo"><h3><span class="esercizio-n">${lettera}</span>${esc(m.nome)}</h3>
      <p class="esercizio-quanto">${esc(quanto)}</p><p class="piccolo" style="margin:0">${esc(m.come)}</p></div></article>`; };
  return {
    riscaldamento: RISCALDA.map((x, i) => scheda(x.id, `${x.sec} secondi`, 'abc'[i])).join(''),
    allungamento: [['polpaccio', '20 secondi per gamba'], ['quadricipite', '20 secondi per gamba'], ['femorale', '15 secondi per gamba']]
      .map(([id, q], i) => scheda(id, q, 'abc'[i])).join(''),
  };
}

// ---------------------------------------------------------------- voce e suoni
let audio = null;
let voceAttiva = true;
try { voceAttiva = localStorage.getItem('tav-voce') !== 'no'; } catch (_) { /* niente */ }
let voceIt = null;
function scegliVoce() {
  try { const v = speechSynthesis.getVoices(); voceIt = v.find((x) => /^it/i.test(x.lang) && /alice|federica|luca|google/i.test(x.name)) || v.find((x) => /^it/i.test(x.lang)) || null; } catch (_) { /* niente */ }
}
try { scegliVoce(); speechSynthesis.onvoiceschanged = scegliVoce; } catch (_) { /* niente */ }
function parla(testo, { interrompi = true } = {}) {
  if (!voceAttiva || !testo || !('speechSynthesis' in window)) return;
  try {
    if (interrompi) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(testo);
    u.lang = 'it-IT'; if (voceIt) u.voice = voceIt; u.rate = 1.05; u.volume = 1;
    speechSynthesis.speak(u);
  } catch (_) { /* niente */ }
}
function bip(freq = 660, durata = 0.12, volume = 0.25) {
  if (!audio) return;
  try {
    const o = audio.createOscillator(); const g = audio.createGain();
    o.type = 'sine'; o.frequency.value = freq; o.connect(g); g.connect(audio.destination);
    const t = audio.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    o.start(t); o.stop(t + durata + 0.02);
  } catch (_) { /* niente */ }
}
const vibra = (p) => { try { navigator.vibrate?.(p); } catch (_) { /* niente */ } };
const NUMERI = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove', 'venti'];
const ESTERNI = new Set(['marcia', 'oscilla', 'mezzi', 'polpaccio', 'quadricipite', 'femorale']);

// ---------------------------------------------------------------- modalità guidata
// restituisce { minuti, completo, giri } oppure null se chiuso subito
export function avviaGuidato(l, esc, { corta = false } = {}) {
  // audio e voce si sbloccano solo dentro il tocco sul pulsante
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.(); } catch (_) { audio = null; }
  parla('Si parte. Appoggia il telefono dove lo vedi: ti guido io.');

  return new Promise((risolvi) => {
    const giri = corta ? 1 : l.giri;
    const passi = [];
    RISCALDA.forEach((x, i) => { passi.push({ tipo: 'pausa', s: i === 0 ? 8 : 5, prossimo: x, gruppo: 'Riscaldamento' }); passi.push({ tipo: 'mov', ...x, gruppo: 'Riscaldamento' }); });
    for (let g = 1; g <= giri; g++) {
      ESERCIZI.forEach((e, i) => {
        const d = dose(e, l);
        const lati = e.lati || [null];
        const pr = { id: e.id, rip: d.rip, sec: d.sec, lato: lati[0] };
        if (i === 0) passi.push({ tipo: 'pausa', s: g === 1 ? 12 : l.riposo, prossimo: pr, gruppo: `Giro ${g} di ${giri}`, riposo: g > 1 });
        else passi.push({ tipo: 'pausa', s: l.pausa, prossimo: pr, gruppo: `Giro ${g} di ${giri}` });
        lati.forEach((lato, k) => {
          const mov = { ...pr, lato };
          if (k > 0) passi.push({ tipo: 'pausa', s: CAMBIO_LATO, prossimo: mov, gruppo: `Giro ${g} di ${giri}` });
          passi.push({ tipo: 'mov', ...mov, gruppo: `Giro ${g} di ${giri}`, n: i + 1, parziale: k < lati.length - 1 });
        });
      });
    }
    if (!corta) ALLUNGA.forEach((x, i) => { passi.push({ tipo: 'pausa', s: i === 0 ? 10 : 6, prossimo: x, gruppo: 'Allungamento' }); passi.push({ tipo: 'mov', ...x, gruppo: 'Allungamento' }); });

    const st = { pausa: false, salta: false, fine: false, esercizi: 0 };
    const inizio = Date.now();
    let blocco = null;
    const tieniAcceso = async () => { try { blocco = await navigator.wakeLock?.request('screen'); } catch (_) { /* niente */ } };
    tieniAcceso();
    const visibile = () => { if (document.visibilityState === 'visible' && !st.fine) tieniAcceso(); };
    document.addEventListener('visibilitychange', visibile);

    const d = document.createElement('dialog');
    d.className = 'guidato';
    document.body.appendChild(d);
    d.innerHTML = `<div class="guidato-avanzamento"><span id="g-barra"></span></div>
      <p class="guidato-sopra" id="g-sopra"></p>
      <div class="guidato-disegno" id="g-disegno"></div>
      <h2 id="g-nome"></h2>
      <p class="guidato-fase" id="g-fase">&nbsp;</p>
      <p class="guidato-conto" id="g-conto"></p>
      <p class="piccolo" id="g-come" style="margin-bottom:4px"></p>
      <div class="azioni guidato-comandi">
        <button class="btn secondario" id="g-pausa">Pausa</button>
        <button class="btn secondario" id="g-salta">Salta</button>
        <button class="btn secondario" id="g-voce">${voceAttiva ? 'Voce sì' : 'Voce no'}</button>
      </div>
      <p style="margin:6px 0 0"><button class="btn-testo" id="g-esci">Basta così, chiudi</button></p>`;
    const $ = (sel) => d.querySelector(sel);
    let an = null;
    const mostraMov = (id) => { $('#g-disegno').innerHTML = disegnoSvg(id, 'disegno-esercizio grande'); an = new Animatore($('#g-disegno svg'), id); an.fermo = st.pausa; };

    // attesa che si ferma con la pausa e si interrompe con salta o chiudi
    const attendi = (sec) => new Promise((ok) => {
      let t = 0;
      const tic = setInterval(() => {
        if (st.fine || st.salta) { clearInterval(tic); ok(false); return; }
        if (!st.pausa) t += 100;
        if (t >= sec * 1000) { clearInterval(tic); ok(true); }
      }, 100);
    });

    $('#g-pausa').onclick = () => {
      st.pausa = !st.pausa; $('#g-pausa').textContent = st.pausa ? 'Riprendi' : 'Pausa';
      if (an) an.fermo = st.pausa;
      parla(st.pausa ? 'Pausa' : 'Si riprende');
    };
    $('#g-salta').onclick = () => { st.salta = true; };
    $('#g-voce').onclick = () => {
      voceAttiva = !voceAttiva; try { localStorage.setItem('tav-voce', voceAttiva ? 'si' : 'no'); } catch (_) { /* niente */ }
      $('#g-voce').textContent = voceAttiva ? 'Voce sì' : 'Voce no';
      if (!voceAttiva) try { speechSynthesis.cancel(); } catch (_) { /* niente */ }
    };
    const chiudi = (completo) => {
      if (st.fine) return;
      st.fine = true;
      try { speechSynthesis.cancel(); } catch (_) { /* niente */ }
      try { blocco?.release(); } catch (_) { /* niente */ }
      document.removeEventListener('visibilitychange', visibile);
      const minuti = Math.max(1, Math.round((Date.now() - inizio) / 60000));
      d.close(); d.remove();
      risolvi(completo || st.esercizi >= 3 ? { minuti, completo, giri } : null);
    };
    $('#g-esci').onclick = () => chiudi(false);
    d.addEventListener('cancel', (ev) => { ev.preventDefault(); chiudi(false); });
    d.showModal();

    const descrivi = (p) => {
      const m = MOV[p.id];
      const quanto = p.rip ? `${NUMERI[p.rip] || p.rip} volte` : `${p.sec} secondi`;
      return `${m.nome}${p.lato ? `, ${p.lato}` : ''}, ${quanto}`;
    };

    const eseguiPausa = async (p) => {
      const m = MOV[p.prossimo.id];
      mostraMov(p.prossimo.id);
      $('#g-sopra').textContent = `${p.gruppo} · ${p.riposo ? 'riposo' : 'preparati'}`;
      $('#g-nome').textContent = `Prossimo: ${m.nome}${p.prossimo.lato ? ` (${p.prossimo.lato})` : ''}`;
      $('#g-fase').textContent = p.riposo ? 'Riposa' : 'Mettiti in posizione';
      $('#g-come').textContent = m.come;
      $('#g-salta').textContent = 'Sono pronto';
      if (p.riposo) parla(`Fine del giro. Riposa, bevi un sorso d'acqua. Poi: ${descrivi(p.prossimo)}.`);
      else parla(`Prossimo: ${descrivi(p.prossimo)}.`);
      for (let r = p.s; r > 0; r--) {
        $('#g-conto').textContent = r;
        if (r <= 3) { bip(520, 0.12); vibra(40); }
        if (!(await attendi(1))) break;
      }
      $('#g-salta').textContent = 'Salta';
    };

    const eseguiMov = async (p) => {
      const m = MOV[p.id];
      mostraMov(p.id);
      $('#g-sopra').textContent = p.gruppo + (p.n ? ` · esercizio ${p.n} di ${ESERCIZI.length}` : '');
      $('#g-nome').textContent = m.nome + (p.lato ? ` (${p.lato})` : '');
      $('#g-come').textContent = m.ritmo;
      bip(880, 0.25, 0.3); vibra([120]);
      if (p.rip) {
        // ripetizioni: la voce dà su e giù, poi dice il numero durante la fase lenta
        const durate = m.fasi.map((f) => f.mosse.reduce((s, [, x]) => s + x, 0));
        const lenta = durate.indexOf(Math.max(...durate));
        parla('Via!');
        await attendi(0.8);
        for (let r = 1; r <= p.rip && !st.salta && !st.fine; r++) {
          $('#g-conto').textContent = `${r} / ${p.rip}`;
          for (let fi = 0; fi < m.fasi.length && !st.salta && !st.fine; fi++) {
            const f = m.fasi[fi];
            $('#g-fase').textContent = f.p ? f.p.toUpperCase() : ' ';
            if (f.p) {
              bip(f.p === 'su' ? 880 : 440, 0.1, 0.18);
              parla(f.p);
              if (fi === lenta) parla(r === p.rip ? 'ultima' : NUMERI[r] || String(r), { interrompi: false });
            }
            for (const [i, s] of f.mosse) {
              an.vai(i, s);
              if (!(await attendi(s))) break;
            }
          }
        }
      } else {
        if (m.tieni) {
          // si entra in posizione, poi parte il tempo
          let entrata = 0;
          for (const [i, s] of m.fasi[0].mosse) { an.vai(i, s); entrata += s; }
          $('#g-fase').textContent = 'In posizione';
          parla('In posizione');
          await attendi(entrata + 0.6);
          parla('Tieni');
          $('#g-fase').textContent = 'TIENI';
        } else {
          parla('Via!');
          $('#g-fase').textContent = 'VIA';
        }
        let fi = 0; let mi = 0; let resto = 0;
        for (let r = p.sec; r > 0 && !st.salta && !st.fine; r--) {
          $('#g-conto').textContent = r;
          if (r === 10 && p.sec >= 20) parla('dieci secondi');
          if (r <= 3) { bip(660, 0.1); vibra(40); }
          if (m.tieni) { if (!(await attendi(1))) break; continue; }
          // movimento continuo: fa girare le fasi dentro il secondo
          let t = 0;
          while (t < 0.999 && !st.salta && !st.fine) {
            if (resto <= 0.001) {
              const f = m.fasi[fi]; const [i, s] = f.mosse[mi];
              if (mi === 0 && f.p) { parla(f.p); $('#g-fase').textContent = f.p.toUpperCase(); }
              const target = i;
              an.vai(target, s); resto = s;
              mi += 1; if (mi >= f.mosse.length) { mi = 0; fi = (fi + 1) % m.fasi.length; }
            }
            const passo = Math.min(resto, 1 - t);
            if (!(await attendi(passo))) break;
            t += passo; resto -= passo;
          }
        }
        if (m.tieni) an.vai(0, 1);
      }
      if (!st.fine && !st.salta) { bip(988, 0.3, 0.3); vibra([200, 80, 200]); parla('Basta, bravo!'); if (!ESTERNI.has(p.id) && !p.parziale) st.esercizi += 1; }
      $('#g-fase').textContent = ' ';
      await attendi(0.8);
    };

    (async () => {
      for (let k = 0; k < passi.length && !st.fine; k++) {
        st.salta = false;
        $('#g-barra').style.width = `${Math.round((k / passi.length) * 100)}%`;
        const p = passi[k];
        if (p.tipo === 'pausa') await eseguiPausa(p);
        else await eseguiMov(p);
      }
      if (st.fine) return;
      $('#g-barra').style.width = '100%';
      $('#g-nome').textContent = 'Allenamento finito!'; $('#g-conto').textContent = '✓'; $('#g-fase').textContent = ' ';
      parla('Allenamento finito. Ottimo lavoro!');
      st.salta = false;
      await attendi(3);
      chiudi(true);
    })();
  });
}
