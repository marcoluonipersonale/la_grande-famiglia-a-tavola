// La Grande Famiglia a Tavola: "Controlla un prodotto".
// Riceve un codice a barre (dati da Open Food Facts) oppure la foto dell'etichetta nutrizionale,
// e restituisce valori, calorie e un punteggio da 0 (rosso) a 10 (verde) pensato per chi scrive.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const LIMITE_GIORNO = 40;

const REGOLE = `Sei il nutrizionista pratico del sito di famiglia "La Grande Famiglia a Tavola". Parli italiano semplice e diretto, mai colpevolizzante.
Ti arriva un prodotto confezionato: i dati di Open Food Facts oppure la foto della sua etichetta (tabella nutrizionale e/o ingredienti).
Valuti il prodotto PER QUESTA PERSONA, con il suo obiettivo e le sue preferenze (contesto sotto), e dai un punteggio intero da 0 a 10:
- 9-10 ottimo, da usare tranquillamente; 7-8 buono; 5-6 ok con moderazione o in porzione piccola; 3-4 meglio di rado; 0-2 da evitare.
Criteri: densità calorica rispetto a quanto sazia, proteine e fibre (alzano), zuccheri aggiunti, grassi saturi, sale (abbassano), quanto è lavorato, porzione realistica, coerenza con le preferenze della persona (es. se evita i latticini, un prodotto a base di latte perde punti e lo dici).
Regole:
- I numeri li prendi dai dati o dalla foto: non inventarli. Se un valore non c'è, metti null. Se la foto non è leggibile o non è un alimento, metti "leggibile": false e spiega in "verdetto".
- Se la porzione non è indicata, scegline una realistica e dillo.
- "porzione_consigliata": quanto ne può mangiare questa persona e quando (es. "30 g, cioè 3 fette, come spuntino del pomeriggio").
- "alternativa": solo se il punteggio è sotto 7, un prodotto o un'idea migliore e facile da trovare al supermercato.
- Mai consigli drastici. Per allergie serie o malattie rimanda al medico.
Rispondi SOLO con un oggetto JSON valido, senza testo prima o dopo e senza blocchi di codice:
{"leggibile": true,
 "nome": "nome del prodotto", "marca": "marca o null",
 "punteggio": intero 0-10,
 "verdetto": "una frase che dice se va bene o no",
 "per100": {"kcal": n, "grassi": n, "saturi": n, "carboidrati": n, "zuccheri": n, "fibre": n, "proteine": n, "sale": n},
 "porzione_g": n, "porzione_testo": "es. 1 barretta, 2 fette",
 "kcal_porzione": n,
 "porzione_consigliata": "testo",
 "pro": ["max 3 punti brevi"], "contro": ["max 3 punti brevi"],
 "alternativa": "testo o null"}`;

function leggiJson(grezzo: string): any {
  try { return JSON.parse(grezzo.slice(grezzo.indexOf('{'), grezzo.lastIndexOf('}') + 1)); } catch { return null; }
}
const numero = (v: unknown) => (v == null || v === '' || isNaN(Number(v)) ? null : Math.round(Number(v) * 10) / 10);

// punteggio di riserva, se Claude non risponde: semplice, basato sui valori per 100 g
function punteggioSemplice(p: any): number {
  if (!p || p.kcal == null) return 5;
  let s = 7;
  if (p.kcal > 450) s -= 2; else if (p.kcal > 300) s -= 1; else if (p.kcal < 120) s += 1;
  if (p.zuccheri > 22.5) s -= 2; else if (p.zuccheri > 10) s -= 1;
  if (p.saturi > 5) s -= 2; else if (p.saturi > 2) s -= 1;
  if (p.sale > 1.5) s -= 2; else if (p.sale > 0.75) s -= 1;
  if (p.proteine >= 10) s += 1;
  if (p.fibre >= 6) s += 1;
  return Math.max(0, Math.min(10, s));
}

async function daOpenFoodFacts(codice: string) {
  const campi = 'code,product_name,product_name_it,brands,quantity,serving_size,serving_quantity,nutriments,nutriscore_grade,nova_group,ingredients_text_it,ingredients_text,image_front_small_url,categories';
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${codice}.json?fields=${campi}`, {
    headers: { 'User-Agent': 'LaGrandeFamigliaATavola/2.3 (sito personale di Marco Luoni)' },
  });
  if (!r.ok) return null;
  const d = await r.json();
  if (d.status !== 1 || !d.product) return null;
  const p = d.product, n = p.nutriments || {};
  return {
    nome: p.product_name_it || p.product_name || null,
    marca: p.brands || null,
    quantita: p.quantity || null,
    porzione: p.serving_size || null,
    porzione_g: numero(p.serving_quantity),
    nutriscore: p.nutriscore_grade || null,
    nova: p.nova_group || null,
    ingredienti: (p.ingredients_text_it || p.ingredients_text || '').slice(0, 1200) || null,
    categorie: (p.categories || '').slice(0, 300) || null,
    immagine: p.image_front_small_url || null,
    per100: {
      kcal: numero(n['energy-kcal_100g'] ?? (n['energy_100g'] != null ? n['energy_100g'] / 4.184 : null)),
      grassi: numero(n.fat_100g), saturi: numero(n['saturated-fat_100g']),
      carboidrati: numero(n.carbohydrates_100g), zuccheri: numero(n.sugars_100g),
      fibre: numero(n.fiber_100g), proteine: numero(n.proteins_100g), sale: numero(n.salt_100g),
    },
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ errore: 'Metodo non ammesso' }, 405);

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: ud, error } = await admin.auth.getUser(token);
  if (error || !ud?.user) return json({ errore: 'Accedi di nuovo' }, 401);
  const uid = ud.user.id;

  let corpo: any;
  try { corpo = await req.json(); } catch { return json({ errore: 'Richiesta non valida' }, 400); }
  const codice = String(corpo.codice || '').replace(/\D/g, '');
  const foto = typeof corpo.foto === 'string' ? corpo.foto : '';
  if (!codice && !foto) return json({ errore: 'Inquadra un codice a barre o fotografa l\'etichetta' }, 400);
  if (codice && (codice.length < 8 || codice.length > 14)) return json({ errore: 'Il codice a barre non sembra valido' }, 400);
  const m = foto.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (foto && !m) return json({ errore: 'Foto non valida' }, 400);
  if (m && m[2].length > 5_000_000) return json({ errore: 'Foto troppo grande' }, 413);

  const { data: me } = await admin.from('tav_membri').select('nome, famiglia_id, altezza_cm, anno_nascita, obiettivo_kg, kcal_giorno, preferenze').eq('user_id', uid).maybeSingle();
  if (!me) return json({ errore: 'Prima entra in una famiglia' }, 403);

  const oggi = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date());
  const { count } = await admin.from('tav_prodotti').select('id', { count: 'exact', head: true }).eq('user_id', uid).gte('created_at', oggi + 'T00:00:00+01:00');
  if ((count ?? 0) >= LIMITE_GIORNO) return json({ errore: `Per oggi hai controllato ${LIMITE_GIORNO} prodotti: si riparte domani.` }, 429);

  const off = codice ? await daOpenFoodFacts(codice).catch(() => null) : null;
  if (codice && !off && !foto) return json({ errore: 'non_trovato' }, 404);

  const eta = me.anno_nascita ? new Date().getFullYear() - me.anno_nascita : null;
  const contesto = [
    `Persona: ${me.nome}${eta ? `, ${eta} anni` : ''}${me.altezza_cm ? `, ${me.altezza_cm} cm` : ''}${me.obiettivo_kg ? `, obiettivo ${me.obiettivo_kg} kg` : ''}${me.kcal_giorno ? `, circa ${me.kcal_giorno} kcal al giorno` : ''}.`,
    me.preferenze ? `Preferenze e cose da evitare: ${me.preferenze}` : '',
  ].filter(Boolean).join('\n');

  let analisi: any = null;
  const chiave = Deno.env.get('ANTHROPIC_API_KEY');
  if (chiave) {
    const contenuto: any[] = [];
    if (m) contenuto.push({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } });
    contenuto.push({ type: 'text', text: off ? `Dati Open Food Facts del prodotto (codice ${codice}):\n${JSON.stringify({ ...off, immagine: undefined })}${m ? '\nC\'è anche la foto dell\'etichetta: se i valori differiscono, vale la foto.' : ''}` : 'Ecco la foto dell\'etichetta del prodotto.' });
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': chiave, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: Deno.env.get('ANTHROPIC_MODEL') || 'claude-sonnet-5-5', max_tokens: 1200, system: `${REGOLE}\n\nCONTESTO:\n${contesto}`, messages: [{ role: 'user', content: contenuto }] }),
      });
      if (r.ok) {
        const out = await r.json();
        analisi = leggiJson((out.content || []).filter((c: any) => c.type === 'text').map((c: any) => c.text).join('\n'));
      } else console.error(await r.text());
    } catch (e) { console.error(e); }
  }

  if (!analisi) {
    if (!off) return json({ errore: 'Non riesco a leggere l\'etichetta in questo momento, riprova tra poco.' }, 502);
    const kp = off.porzione_g && off.per100.kcal != null ? Math.round(off.per100.kcal * off.porzione_g / 100) : null;
    analisi = { leggibile: true, nome: off.nome, marca: off.marca, punteggio: punteggioSemplice(off.per100), verdetto: 'Valutazione automatica sui valori per 100 g (Claude non era disponibile).', per100: off.per100, porzione_g: off.porzione_g, porzione_testo: off.porzione, kcal_porzione: kp, porzione_consigliata: null, pro: [], contro: [], alternativa: null, semplice: true };
  }
  if (analisi.leggibile === false) return json({ errore: analisi.verdetto || 'Non riesco a leggere l\'etichetta: prova con più luce e più da vicino.' }, 422);

  // i valori ufficiali di Open Food Facts vincono se Claude non li ha
  if (off) {
    analisi.per100 = { ...off.per100, ...Object.fromEntries(Object.entries(analisi.per100 || {}).filter(([, v]) => v != null)) };
    analisi.nome ||= off.nome; analisi.marca ||= off.marca;
    analisi.nutriscore = off.nutriscore; analisi.nova = off.nova; analisi.quantita = off.quantita;
  }
  analisi.punteggio = Math.max(0, Math.min(10, Math.round(Number(analisi.punteggio) || 0)));
  analisi.fonte = off && m ? 'codice+foto' : off ? 'codice' : 'foto';

  const { data: riga, error: e2 } = await admin.from('tav_prodotti').insert({
    user_id: uid, codice: codice || null, nome: String(analisi.nome || 'Prodotto').slice(0, 200), punteggio: analisi.punteggio, analisi, immagine: off?.immagine || null,
  }).select().single();
  if (e2) { console.error(e2); return json({ errore: 'Non riesco a salvare, riprova.' }, 500); }
  return json({ prodotto: riga });
});
