// La Grande Famiglia a Tavola — by Marco Luoni
// Andamento: calcoli sulle pesate (tendenza, ritmo, composizione, previsione, allarmi) e grafici SVG.
// Funzioni pure: ricevono le pesate già ordinate per giorno (una per giorno) e restituiscono numeri o SVG.

const GIORNO = 864e5;
const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const MESI3 = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const daYmd = (s) => { const [y, m, g] = s.split('-').map(Number); return new Date(y, m - 1, g, 12); };
const tg = (s) => { const [y, m, g] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, g) / GIORNO); }; // giorno come numero intero, senza fusi orari
const ymdDaTg = (n) => new Date(n * GIORNO).toISOString().slice(0, 10);
const etichetta = (s) => { const d = daYmd(s); return `${d.getDate()} ${MESI3[d.getMonth()]}`; };
const fmt = (v, dec = 1) => Number(v).toLocaleString('it-IT', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const segno = (v, dec = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v), dec)}`;
const escA = (s) => String(s).replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&quot;');

// retta dei minimi quadrati: pendenza in kg al giorno e valore della retta all'ultimo giorno
function retta(punti) {
  const n = punti.length;
  if (n < 2) return null;
  const mx = punti.reduce((s, p) => s + p.x, 0) / n, my = punti.reduce((s, p) => s + p.y, 0) / n;
  const den = punti.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  if (!den) return null;
  const b = punti.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / den;
  const a = my - b * mx;
  return { b, a, al: (x) => a + b * x };
}

// media mobile sugli ultimi 7 giorni di calendario (non sulle ultime 7 pesate)
function media7(p, campo) {
  return p.map((x) => {
    const t = tg(x.giorno);
    const fin = p.filter((y) => y[campo] != null && t - tg(y.giorno) >= 0 && t - tg(y.giorno) < 7);
    return fin.length ? fin.reduce((s, y) => s + Number(y[campo]), 0) / fin.length : null;
  });
}

export const SOGLIE_BASE = { ritmoMax: 1.0, risalitaMax: 0.8, muscoliMin: null, visceraleMax: 9 };

export function analizza(p, obiettivo, altezzaCm, soglie = SOGLIE_BASE) {
  const pesi = p.filter((x) => x.peso_kg != null);
  if (pesi.length < 2) return null;
  const prima = pesi[0], ultima = pesi[pesi.length - 1];
  const tUlt = tg(ultima.giorno);
  const m7 = media7(pesi, 'peso_kg');
  const mediaOra = m7[m7.length - 1];

  // ritmo: retta sulle ultime 2 settimane (se ci sono almeno 5 pesate), altrimenti su tutto
  const ultime14 = pesi.filter((x) => tUlt - tg(x.giorno) < 14);
  const base = ultime14.length >= 5 ? ultime14 : pesi;
  const r = retta(base.map((x) => ({ x: tg(x.giorno), y: Number(x.peso_kg) })));
  const ritmo = r ? r.b * 7 : 0; // kg a settimana (negativo = scendi)
  const tendenzaOra = r ? r.al(tUlt) : Number(ultima.peso_kg);
  const rTot = retta(pesi.map((x) => ({ x: tg(x.giorno), y: Number(x.peso_kg) })));
  const ritmoTot = rTot ? rTot.b * 7 : 0;

  // oscillazione giornaliera attorno alla tendenza (quanto "balla" la bilancia)
  const scarti = rTot ? pesi.map((x) => Number(x.peso_kg) - rTot.al(tg(x.giorno))) : [];
  const ballo = scarti.length ? Math.sqrt(scarti.reduce((s, v) => s + v * v, 0) / scarti.length) : 0;

  // giorni della settimana: in media sopra o sotto la tendenza
  const perGiorno = Array.from({ length: 7 }, () => []);
  pesi.forEach((x, i) => perGiorno[daYmd(x.giorno).getDay()].push(scarti[i]));
  const medieGiorno = perGiorno.map((a) => (a.length >= 2 ? a.reduce((s, v) => s + v, 0) / a.length : null));
  let giornoAlto = null;
  medieGiorno.forEach((v, k) => { if (v != null && v > 0.25 && (giornoAlto == null || v > medieGiorno[giornoAlto])) giornoAlto = k; });

  // composizione: grasso in kg e massa muscolare, dalla prima all'ultima misura completa
  const comp = pesi.filter((x) => x.grasso_pct != null && x.muscoli_kg != null);
  let composizione = null;
  if (comp.length >= 2) {
    const a = comp[0], b = comp[comp.length - 1];
    const gA = a.peso_kg * a.grasso_pct / 100, gB = b.peso_kg * b.grasso_pct / 100;
    const dP = b.peso_kg - a.peso_kg, dG = gB - gA, dM = b.muscoli_kg - a.muscoli_kg;
    composizione = { dal: a.giorno, dP, dG, dM, quotaGrasso: dP < 0 ? Math.max(0, Math.min(1, dG / dP)) : null, grassoKg: gB };
  }

  // settimane: media di ogni settimana (lun-dom) e differenza con la precedente
  const settimane = [];
  const lunedi = (s) => { const d = daYmd(s); return tg(s) - ((d.getDay() + 6) % 7); };
  for (const x of pesi) {
    const l = lunedi(x.giorno);
    let w = settimane.find((s) => s.l === l);
    if (!w) settimane.push((w = { l, v: [] }));
    w.v.push(Number(x.peso_kg));
  }
  settimane.forEach((w, i) => { w.media = w.v.reduce((s, v) => s + v, 0) / w.v.length; w.diff = i ? w.media - settimane[i - 1].media : null; w.giorno = ymdDaTg(w.l); });

  // previsione: quando la tendenza attraversa l'obiettivo (solo se stai scendendo)
  let previsione = null;
  if (obiettivo && ritmo < -0.05 && tendenzaOra > obiettivo) {
    const giorni = Math.ceil((tendenzaOra - obiettivo) / (-ritmo / 7));
    previsione = { giorni, giorno: ymdDaTg(tUlt + giorni) };
  }
  const minimoMedia = Math.min(...m7.filter((v) => v != null));
  const bmi = altezzaCm ? Number(ultima.peso_kg) / (altezzaCm / 100) ** 2 : null;
  const giorniPercorso = tUlt - tg(prima.giorno);

  // allarmi (soglie configurabili)
  const allarmi = [];
  if (soglie.ritmoMax && -ritmo > soglie.ritmoMax) allarmi.push({ tipo: 'ritmo', testo: `Stai scendendo di ${fmt(-ritmo)} kg a settimana: più di ${fmt(soglie.ritmoMax)}. Troppo in fretta si perde anche muscolo: aggiungi una porzione di proteine o un frutto al giorno.` });
  if (soglie.risalitaMax && mediaOra - minimoMedia > soglie.risalitaMax) allarmi.push({ tipo: 'risalita', testo: `La media degli ultimi 7 giorni è risalita di ${fmt(mediaOra - minimoMedia)} kg dal punto più basso (soglia ${fmt(soglie.risalitaMax)}).` });
  const ultMusc = [...pesi].reverse().find((x) => x.muscoli_kg != null);
  if (soglie.muscoliMin && ultMusc && Number(ultMusc.muscoli_kg) < soglie.muscoliMin) allarmi.push({ tipo: 'muscoli', testo: `Massa muscolare a ${fmt(ultMusc.muscoli_kg, 2)} kg, sotto la soglia di ${fmt(soglie.muscoliMin)} kg.` });
  const ultVisc = [...pesi].reverse().find((x) => x.viscerale != null);
  if (soglie.visceraleMax && ultVisc && Number(ultVisc.viscerale) > soglie.visceraleMax) allarmi.push({ tipo: 'viscerale', testo: `Grasso viscerale a ${ultVisc.viscerale}, sopra la soglia di ${soglie.visceraleMax}.` });

  return { pesi, m7, prima, ultima, mediaOra, ritmo, ritmoTot, tendenzaOra, ballo, giornoAlto, medieGiorno, composizione, settimane, previsione, bmi, giorniPercorso, allarmi, persi: Number(ultima.peso_kg) - Number(prima.peso_kg), rTot };
}

// la lettura in parole: cosa sta succedendo e cosa fare
export function lettura(a, obiettivo) {
  const frasi = [];
  const sett = a.giorniPercorso / 7;
  frasi.push(`In ${a.giorniPercorso} giorni sei passato da ${fmt(a.prima.peso_kg)} a ${fmt(a.ultima.peso_kg)} kg: ${segno(a.persi)} kg, in media ${fmt(Math.abs(a.persi) / Math.max(sett, 1))} kg a settimana.`);
  const r = -a.ritmo;
  const giudizio = r > 1.2 ? 'molto veloce: va bene all\'inizio (è anche acqua), ma non deve durare'
    : r >= 0.5 ? 'nella fascia giusta (mezzo chilo – un chilo a settimana), quella che si riesce a mantenere'
    : r >= 0.15 ? 'più lento: è normale dopo il primo mese, il corpo si adatta'
    : r > -0.15 ? 'fermo: un periodo di stallo, succede a tutti' : 'in salita';
  frasi.push(`Nelle ultime due settimane il ritmo è di ${segno(a.ritmo)} kg a settimana, ${giudizio}.`);
  if (a.composizione) {
    const c = a.composizione;
    if (c.dP < 0) {
      const q = Math.round((c.quotaGrasso ?? 0) * 100);
      const parteMuscoli = c.dM < 0 ? ` e ${fmt(-c.dM)} kg sono "massa muscolare" secondo la bilancia` : ', mentre la massa muscolare è rimasta stabile o è salita';
      frasi.push(`Dei ${fmt(-c.dP)} kg persi, circa ${fmt(Math.max(0, -c.dG))} kg sono grasso (${q}%)${parteMuscoli}. ${q >= 65 ? 'Ottimo: stai perdendo soprattutto grasso.' : 'La parte muscolare comprende anche acqua e glicogeno, che calano sempre nelle prime settimane; per proteggere i muscoli tieni le proteine a ogni pasto e cammina o pedala.'}`);
    } else frasi.push(`Grasso ${segno(c.dG)} kg, massa muscolare ${segno(c.dM)} kg dal ${etichetta(c.dal)}.`);
  }
  if (a.ballo) frasi.push(`La bilancia oscilla di circa ±${fmt(a.ballo)} kg da un giorno all'altro: per questo conta la linea della media, non la singola pesata.`);
  if (a.giornoAlto != null) frasi.push(`Di ${GIORNI[a.giornoAlto]} il peso è in media ${fmt(a.medieGiorno[a.giornoAlto])} kg sopra la tendenza: è l'effetto ${a.giornoAlto === 0 || a.giornoAlto === 1 ? 'del fine settimana' : `del giorno prima (${GIORNI[(a.giornoAlto + 6) % 7]})`}. Non è grasso, è sale e acqua: rientra in 2-3 giorni.`);
  if (obiettivo) {
    if (a.tendenzaOra <= obiettivo) frasi.push(`Sei sotto l'obiettivo di ${fmt(obiettivo)} kg: ora conta mantenere.`);
    else if (a.previsione) frasi.push(`Se continui così, la tendenza scende sotto ${fmt(obiettivo)} kg intorno al ${etichetta(a.previsione.giorno)} (fra circa ${a.previsione.giorni} giorni).`);
    else frasi.push(`Mancano ${fmt(a.tendenzaOra - obiettivo)} kg all'obiettivo di ${fmt(obiettivo)}.`);
  }
  if (a.bmi) frasi.push(`Indice di massa corporea ${fmt(a.bmi)} (${a.bmi < 25 ? 'normopeso' : 'sovrappeso lieve'}).`);
  return frasi;
}

// ---------------------------------------------------------------- grafici
const COL = { linea: '#2F7A4D', punto: '#9FC5A9', obiettivo: '#F39A2E', obiettivoTesto: '#9A5208', griglia: '#E3EDDF', asse: '#4D6358', grasso: '#9B2D5C', muscoli: '#2C6E91' };

// grafico a linee generico. serie: [{ valori:[{giorno, v}], colore, spessore, punti, tratteggio, nome }]
export function graficoLinee({ serie, riferimento = null, unita = 'kg', dec = 1, alto = 300, finoA = null, etichettaY = (v, passo) => fmt(v, passo < 1 ? 1 : 0), titolo = '' }) {
  const L = 640, H = alto, m = { s: 58, d: 16, a: 26, b: 44 };
  const tutti = serie.flatMap((s) => s.valori.filter((p) => p.v != null));
  if (tutti.length < 2) return '';
  const tMin = Math.min(...tutti.map((p) => tg(p.giorno)));
  const tMax = Math.max(...tutti.map((p) => tg(p.giorno)), finoA ? tg(finoA) : -Infinity);
  let min = Math.min(...tutti.map((p) => p.v), riferimento?.v ?? Infinity), max = Math.max(...tutti.map((p) => p.v), riferimento?.v ?? -Infinity);
  const marg = Math.max((max - min) * 0.12, Math.abs(max) * 0.002, 0.2); min -= marg; max += marg;
  const x = (t) => m.s + ((t - tMin) / Math.max(1, tMax - tMin)) * (L - m.s - m.d);
  const y = (v) => m.a + (1 - (v - min) / (max - min)) * (H - m.a - m.b);
  const passo = [0.1, 0.2, 0.5, 1, 2, 5, 10].find((s) => (max - min) / s <= 5) || 10;
  const tacche = []; for (let k = Math.ceil(min / passo) * passo; k <= max; k += passo) tacche.push(Number(k.toFixed(2)));
  const tooltip = [];
  const corpo = serie.map((s) => {
    const val = s.valori.filter((p) => p.v != null);
    const d = val.map((p, i) => `${i ? 'L' : 'M'}${x(tg(p.giorno)).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
    if (s.tooltip !== false) val.forEach((p) => tooltip.push({ x: x(tg(p.giorno)), y: y(p.v), t: `<b>${fmt(p.v, dec)}${unita ? ' ' + unita : ''}</b> · ${s.nome ? s.nome + ' · ' : ''}${etichetta(p.giorno)}` }));
    return `${s.linea === false ? '' : `<path d="${d}" fill="none" stroke="${s.colore}" stroke-width="${s.spessore || 3.5}" stroke-linejoin="round" stroke-linecap="round"${s.tratteggio ? ` stroke-dasharray="${s.tratteggio}"` : ''}/>`}
      ${s.punti ? val.map((p) => `<circle cx="${x(tg(p.giorno)).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${s.raggio || 5}" fill="${s.punti}" stroke="#fff" stroke-width="2"/>`).join('') : ''}`;
  }).join('');
  const giornoFine = finoA && tg(finoA) > Math.max(...tutti.map((p) => tg(p.giorno))) ? finoA : tutti.reduce((a, b) => (tg(b.giorno) > tg(a.giorno) ? b : a)).giorno;
  const giornoInizio = tutti.reduce((a, b) => (tg(b.giorno) < tg(a.giorno) ? b : a)).giorno;
  return `<div class="grafico" data-punti='${escA(JSON.stringify(tooltip))}' data-l="${L}" data-h="${H}">
    <svg viewBox="0 0 ${L} ${H}" role="img" aria-label="${escA(titolo)}">
      ${tacche.map((k) => `<line x1="${m.s}" x2="${L - m.d}" y1="${y(k)}" y2="${y(k)}" stroke="${COL.griglia}"/><text x="${m.s - 8}" y="${y(k) + 6}" text-anchor="end" font-size="19" fill="${COL.asse}">${etichettaY(k, passo)}</text>`).join('')}
      ${riferimento ? `<line x1="${m.s}" x2="${L - m.d}" y1="${y(riferimento.v)}" y2="${y(riferimento.v)}" stroke="${COL.obiettivo}" stroke-width="2" stroke-dasharray="6 5"/><text x="${m.s + 6}" y="${y(riferimento.v) - 7}" font-size="19" font-weight="700" fill="${COL.obiettivoTesto}">${escA(riferimento.testo)}</text>` : ''}
      ${corpo}
      <text x="${m.s}" y="${H - 10}" font-size="19" fill="${COL.asse}">${etichetta(giornoInizio)}</text>
      <text x="${L - m.d}" y="${H - 10}" font-size="19" fill="${COL.asse}" text-anchor="end">${etichetta(giornoFine)}</text>
      <line class="mirino" x1="0" x2="0" y1="${m.a}" y2="${H - m.b}" stroke="#17332A" stroke-opacity=".25" visibility="hidden"/>
    </svg><div class="tooltip"></div></div>`;
}

// barre: variazione della media settimanale rispetto alla settimana prima
export function graficoSettimane(settimane) {
  const w = settimane.filter((s) => s.diff != null);
  if (!w.length) return '';
  const L = 640, H = 220, m = { s: 58, d: 16, a: 22, b: 40 };
  const lim = Math.max(0.5, ...w.map((s) => Math.abs(s.diff))) * 1.15;
  const y = (v) => m.a + (1 - (v + lim) / (2 * lim)) * (H - m.a - m.b);
  const lb = (L - m.s - m.d) / w.length, bw = Math.min(70, lb * 0.6);
  const tooltip = [];
  const barre = w.map((s, i) => {
    const cx = m.s + lb * i + lb / 2, y0 = y(0), y1 = y(s.diff);
    tooltip.push({ x: cx, y: Math.min(y0, y1), t: `<b>${segno(s.diff)} kg</b> · settimana del ${etichetta(s.giorno)}` });
    return `<rect x="${cx - bw / 2}" y="${Math.min(y0, y1)}" width="${bw}" height="${Math.max(2, Math.abs(y1 - y0))}" rx="6" fill="${s.diff <= 0 ? COL.linea : COL.grasso}"/>
      <text x="${cx}" y="${s.diff <= 0 ? y1 + 22 : y1 - 8}" text-anchor="middle" font-size="18" font-weight="700" fill="${COL.asse}">${segno(s.diff)}</text>
      <text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="17" fill="${COL.asse}">${etichetta(s.giorno)}</text>`;
  }).join('');
  return `<div class="grafico" data-punti='${escA(JSON.stringify(tooltip))}' data-l="${L}" data-h="${H}">
    <svg viewBox="0 0 ${L} ${H}" role="img" aria-label="Variazione del peso medio di settimana in settimana">
      <line x1="${m.s}" x2="${L - m.d}" y1="${y(0)}" y2="${y(0)}" stroke="${COL.asse}" stroke-opacity=".4"/>
      <text x="${m.s - 8}" y="${y(0) + 6}" text-anchor="end" font-size="18" fill="${COL.asse}">0</text>
      ${barre}
      <line class="mirino" x1="0" x2="0" y1="${m.a}" y2="${H - m.b}" stroke="#17332A" stroke-opacity="0" visibility="hidden"/>
    </svg><div class="tooltip"></div></div>`;
}

export { media7, fmt, segno, etichetta };
