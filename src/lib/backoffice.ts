import type { SupabaseClient } from '@supabase/supabase-js';
import { h, svuota, dataOra } from './dom';
import { getClient, configurato, TIPI, vuoto, risposta_come_testo, type Domanda, type Tipo, type Valore } from './db';

type Tab = 'risposte' | 'inviti' | 'test' | 'percorso' | 'guide' | 'listino';

interface Listino { ora_singola: number; percorso: number; n_incontri: number; note: string }

interface Test { id: string; titolo: string; descrizione: string | null; intro: string | null; attivo: boolean; created_at: string; domande?: { count: number }[] }
interface Passo { minuti: string; titolo: string; nota: string }
interface Materiale { titolo: string; url: string; nota: string }
interface Incontro { id: string; numero: number; titolo: string; durata_min: number; obiettivo: string | null; questionario_id: string | null; scaletta: Passo[]; memo: string | null; materiali: Materiale[]; compiti: string | null; tests?: { titolo: string } | null }
interface Invito { id: string; test_id: string; token: string; destinatario: string; scade_il: string; usato_il: string | null; created_at: string; tests?: { titolo: string } | null }
interface RispostaRiga { id: string; test_titolo: string; destinatario: string | null; nome: string | null; inviata_il: string; archiviata: boolean }
interface Risposta extends RispostaRiga { domande: Domanda[]; risposte: Record<string, Valore>; note: string | null; consenso_il: string }

export function avviaBackoffice(radice: HTMLElement) {
  const base = radice.dataset.base ?? '';
  const db = getClient(true);
  let tab: Tab = 'risposte';
  let utente = '';

  if (!configurato || !db) {
    svuota(radice);
    radice.append(h('h1', {}, 'Backoffice'), h('p', { class: 'card' }, 'Area riservata: il servizio non è ancora attivo.'));
    return;
  }
  const sb: SupabaseClient = db;

  // ---------- utilità ----------
  const mostra = (el: Element) => { svuota(radice); radice.append(el); };
  function errore(e: unknown): string {
    const m = (e as any)?.message ?? String(e);
    return `Errore: ${m}`;
  }
  function stato(el: HTMLElement, testo: string, tipo: '' | 'err' | 'ok' = '') {
    el.className = `q-msg ${tipo}`.trim(); el.textContent = testo;
  }
  const conferma = (testo: string) => window.confirm(testo);
  function tokenCasuale(): string {
    const b = new Uint8Array(24); crypto.getRandomValues(b);
    return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  const linkInvito = (token: string) => `${location.origin}${base}/compila?t=${token}`;
  async function copia(testo: string, el: HTMLElement) {
    try { await navigator.clipboard.writeText(testo); stato(el, 'Link copiato.', 'ok'); }
    catch { stato(el, 'Non riesco a copiare in automatico: seleziona il link e copialo a mano.', 'err'); }
  }
  function scarica(nome: string, contenuto: string, tipo: string) {
    const url = URL.createObjectURL(new Blob([contenuto], { type: tipo }));
    const a = h('a', { href: url, download: nome }); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const csvCella = (s: string) => `"${s.replace(/"/g, '""')}"`;

  // ---------- accesso ----------
  async function avvia() {
    const { data } = await sb.auth.getSession();
    if (!data.session) return schermataLogin();
    utente = data.session.user.email ?? '';
    const { data: admin, error } = await sb.from('admins').select('user_id').eq('user_id', data.session.user.id).maybeSingle();
    if (error || !admin) return schermataNonAutorizzato();
    guscio();
  }

  function schermataLogin(msg = '') {
    const esito = h('p', { class: 'q-msg err', role: 'alert' }, msg);
    const email = h('input', { type: 'email', required: true, autocomplete: 'username', name: 'email' });
    const pw = h('input', { type: 'password', required: true, autocomplete: 'current-password', name: 'password' });
    const f = h('form', { class: 'q-stack', style: 'max-width:24rem', onSubmit: async (e: Event) => {
      e.preventDefault(); stato(esito, 'Accesso in corso…');
      const { error } = await sb.auth.signInWithPassword({ email: email.value.trim(), password: pw.value });
      if (error) {
        const credenziali = error.code === 'invalid_credentials' || error.status === 400;
        return stato(esito, credenziali
          ? 'Email o password non corrette.'
          : 'Il servizio non risponde in questo momento (non è colpa della password). Riprova tra qualche minuto.', 'err');
      }
      avvia();
    } },
      h('label', { class: 'q-field' }, 'Email', email),
      h('label', { class: 'q-field' }, 'Password', pw),
      h('div', { class: 'q-row' }, h('button', { class: 'q-btn', type: 'submit' }, 'Entra')), esito);
    mostra(h('div', {}, h('p', { class: 'eyebrow' }, 'Area riservata'), h('h1', {}, 'Backoffice'), f));
  }

  async function schermataNonAutorizzato() {
    await sb.auth.signOut();
    schermataLogin('Questo account non è abilitato al backoffice.');
  }

  // ---------- guscio con schede ----------
  function guscio() {
    const contenuto = h('div', { id: 'contenuto' });
    const schede: [Tab, string][] = [['risposte', 'Risposte'], ['inviti', 'Inviti'], ['test', 'Test'], ['percorso', 'Percorso'], ['listino', 'Listino'], ['guide', 'Guide']];
    const barra = h('div', { class: 'q-tabs q-noprint', role: 'tablist' }, schede.map(([k, et]) =>
      h('button', { role: 'tab', 'aria-current': String(tab === k), onClick: () => { tab = k; guscio(); } }, et)));
    mostra(h('div', {},
      h('div', { class: 'q-row q-noprint', style: 'justify-content:space-between' },
        h('div', {}, h('p', { class: 'eyebrow' }, 'Area riservata'), h('h1', { style: 'margin:0' }, 'Backoffice')),
        h('div', { class: 'q-row' }, h('span', { class: 'q-hint' }, utente),
          h('button', { class: 'q-btn sec small', onClick: async () => { await sb.auth.signOut(); schermataLogin(); } }, 'Esci'))),
      barra, contenuto));
    if (tab === 'risposte') elencoRisposte(contenuto);
    else if (tab === 'inviti') schedaInviti(contenuto);
    else if (tab === 'percorso') schedaPercorso(contenuto);
    else if (tab === 'guide') schedaGuide(contenuto);
    else if (tab === 'listino') schedaListino(contenuto);
    else elencoTest(contenuto);
  }

  // ---------- listino (i prezzi non sono sul sito pubblico: stanno nel database, visibili solo qui) ----------
  async function schedaListino(box: HTMLElement) {
    svuota(box);
    const esito = h('p', { class: 'q-msg', role: 'status' });
    const { data, error } = await sb.from('listino').select('valore').eq('chiave', 'mentoring').maybeSingle();
    if (error) { box.append(h('p', { class: 'q-msg err' }, errore(error))); return; }
    const l: Listino = { ora_singola: 0, percorso: 0, n_incontri: 3, note: '', ...((data?.valore as Partial<Listino>) ?? {}) };

    const oraSingola = h('input', { type: 'number', min: 0, step: 1, value: String(l.ora_singola) });
    const percorso = h('input', { type: 'number', min: 0, step: 1, value: String(l.percorso) });
    const nIncontri = h('input', { type: 'number', min: 1, max: 20, step: 1, value: String(l.n_incontri) });
    const note = h('textarea', { style: 'min-height:6rem', value: l.note });
    const riepilogo = h('p', { style: 'white-space:pre-line' });

    const testo = () => {
      const o = Number(oraSingola.value) || 0, p = Number(percorso.value) || 0, n = Number(nIncontri.value) || 0;
      const risparmio = o * n - p;
      return [
        `Singolo incontro (60 minuti): ${o} €`,
        `Percorso completo (${n} incontri da 60 minuti): ${p} €${risparmio > 0 ? `, risparmi ${risparmio} € rispetto a ${n} incontri singoli` : ''}`,
      ].join('\n');
    };
    const aggiorna = () => { riepilogo.textContent = testo(); };
    [oraSingola, percorso, nIncontri].forEach((i) => i.addEventListener('input', aggiorna));
    aggiorna();

    async function salva() {
      stato(esito, 'Salvataggio…');
      const valore: Listino = {
        ora_singola: Number(oraSingola.value) || 0, percorso: Number(percorso.value) || 0,
        n_incontri: Number(nIncontri.value) || 1, note: note.value.trim(),
      };
      const { error: e } = await sb.from('listino').upsert({ chiave: 'mentoring', valore, aggiornato_il: new Date().toISOString() });
      if (e) return stato(esito, errore(e), 'err');
      stato(esito, 'Salvato.', 'ok');
    }

    box.append(
      h('h2', { style: 'margin-top:0' }, 'Listino mentoring'),
      h('p', { class: 'q-hint' }, 'I prezzi non compaiono sul sito pubblico: li vedi solo dopo aver fatto il login. Il testo qui sotto è pronto da incollare in un messaggio.'),
      h('div', { class: 'q-stack', style: 'max-width:36rem' },
        h('label', { class: 'q-field' }, 'Singolo incontro da 60 minuti (€)', oraSingola),
        h('label', { class: 'q-field' }, 'Percorso completo (€)', percorso),
        h('label', { class: 'q-field' }, 'Incontri nel percorso', nIncontri),
        h('label', { class: 'q-field' }, 'Note', h('small', {}, 'Per esempio come e quando si paga. Restano solo qui.'), note),
        h('div', { class: 'q-row' },
          h('button', { class: 'q-btn', type: 'button', onClick: salva }, 'Salva'),
          h('button', { class: 'q-btn sec', type: 'button', onClick: () => copia(testo(), esito) }, 'Copia il testo')),
        esito,
        h('h3', {}, 'Testo da inviare'), riepilogo));
  }

  // ---------- guide SEO (pagine pubbliche, ma non linkate dal sito: si trovano solo da Google) ----------
  function schedaGuide(box: HTMLElement) {
    const guide = [
      ['Come diventare Scrum Master', '/guide/come-diventare-scrum-master/'],
      ['Cosa fa uno Scrum Master', '/guide/cosa-fa-uno-scrum-master/'],
      ['Quali certificazioni scegliere per diventare Scrum Master', '/guide/certificazioni-scrum-master/'],
    ];
    box.append(
      h('h2', { style: 'margin-top:0' }, 'Guide per Google'),
      h('p', { class: 'q-hint' }, 'Queste pagine non sono linkate dal sito: chi le legge ci arriva da una ricerca su Google. Da qui puoi aprirle per rileggerle.'),
      h('table', { class: 'q-table' },
        h('tbody', {}, guide.map(([titolo, percorso]) =>
          h('tr', {}, h('td', {}, titolo),
            h('td', {}, h('a', { href: `${base}${percorso}`, target: '_blank', rel: 'noopener' }, 'Apri')))))));
  }

  // ---------- risposte ----------
  async function elencoRisposte(box: HTMLElement) {
    let filtro: 'attive' | 'archiviate' | 'tutte' = 'attive';
    let cerca = '';
    let righe: RispostaRiga[] = [];
    const esito = h('p', { class: 'q-msg' });
    const lista = h('div', {});
    function disegna() {
      const q = cerca.toLowerCase();
      const v = righe.filter((r) => (filtro === 'tutte' || (filtro === 'archiviate') === r.archiviata)
        && (!q || [r.nome, r.destinatario, r.test_titolo].some((x) => (x ?? '').toLowerCase().includes(q))));
      svuota(lista);
      if (!v.length) return lista.append(h('p', { class: 'q-msg' }, righe.length ? 'Nessun risultato con questi filtri.' : 'Ancora nessuna risposta. Quando qualcuno compila un questionario, comparirà qui.'));
      lista.append(h('table', { class: 'q-table' },
        h('thead', {}, h('tr', {}, ['Persona', 'Test', 'Inviata il', ''].map((t) => h('th', {}, t)))),
        h('tbody', {}, v.map((r) => h('tr', {},
          h('td', {}, h('strong', {}, r.nome || r.destinatario || '—'), r.nome && r.destinatario && r.nome !== r.destinatario ? h('div', { class: 'q-hint' }, r.destinatario) : null),
          h('td', {}, r.test_titolo),
          h('td', {}, dataOra(r.inviata_il), r.archiviata && ' ', r.archiviata && h('span', { class: 'q-badge' }, 'Archiviata')),
          h('td', {}, h('button', { class: 'q-btn small', onClick: () => dettaglioRisposta(box, r.id) }, 'Apri')))))));
    }
    const sel = h('select', { style: 'width:auto', 'aria-label': 'Filtro', onChange: (e: Event) => { filtro = (e.target as HTMLSelectElement).value as typeof filtro; disegna(); } },
      h('option', { value: 'attive' }, 'Attive'), h('option', { value: 'archiviate' }, 'Archiviate'), h('option', { value: 'tutte' }, 'Tutte'));
    const ric = h('input', { type: 'text', placeholder: 'Cerca per nome o test…', style: 'max-width:18rem', onInput: (e: Event) => { cerca = (e.target as HTMLInputElement).value; disegna(); } });
    svuota(box); box.append(h('div', { class: 'q-row' }, sel, ric), esito, lista);
    const { data, error } = await sb.from('risposte').select('id,test_titolo,destinatario,nome,inviata_il,archiviata').order('inviata_il', { ascending: false });
    if (error) return stato(esito, errore(error), 'err');
    righe = data as RispostaRiga[]; disegna();
  }

  async function dettaglioRisposta(box: HTMLElement, id: string) {
    svuota(box); box.append(h('p', { class: 'q-msg' }, 'Caricamento…'));
    const { data, error } = await sb.from('risposte').select('*').eq('id', id).single();
    if (error || !data) { svuota(box); return box.append(h('p', { class: 'q-msg err' }, errore(error))); }
    const r = data as Risposta;
    const esito = h('p', { class: 'q-msg q-noprint' });
    const note = h('textarea', { 'aria-label': 'Note private', value: r.note ?? '', placeholder: 'Appunti tuoi sull\'incontro o sulla persona. Non li vede nessun altro.' });
    const titolo = r.nome || r.destinatario || 'Persona senza nome';

    const lettura = h('dl', { class: 'q-risp' });
    let sez: string | null | undefined;
    for (const d of r.domande) {
      if (d.sezione && d.sezione !== sez) lettura.append(h('h2', { class: 'q-sez-print' }, d.sezione));
      sez = d.sezione;
      const t = risposta_come_testo(d, r.risposte[d.id]);
      lettura.append(h('dt', {}, d.testo), h('dd', { class: t ? '' : 'vuota' }, t || 'Nessuna risposta'));
    }

    function csv() {
      const righe = [['Test', r.test_titolo], ['Persona', titolo], ['Inviata il', dataOra(r.inviata_il)], [], ['Domanda', 'Risposta'],
        ...r.domande.map((d) => [d.testo, risposta_come_testo(d, r.risposte[d.id])])];
      const testo = '﻿' + righe.map((c) => c.map((x) => csvCella(String(x))).join(',')).join('\r\n');
      scarica(`risposte-${titolo.replace(/[^\w]+/g, '-').toLowerCase()}.csv`, testo, 'text/csv;charset=utf-8');
    }

    type Fase = 'call' | '1' | '2' | '3';
    interface Opzioni { conNome: boolean; fase: Fase; contesto: string; agenda: Incontro[] }

    function testoPerClaude(o: Opzioni): string {
      const chi = o.conNome ? titolo : 'la persona';
      const elenco = r.domande.map((d) => `- ${d.testo}\n  Risposta: ${risposta_come_testo(d, r.risposte[d.id]) || '(nessuna risposta)'}`).join('\n');
      const inc = o.fase === 'call' ? null : o.agenda.find((x) => String(x.numero) === o.fase) ?? null;
      const durata = o.fase === 'call' ? 30 : inc?.durata_min ?? 60;
      const quale = o.fase === 'call'
        ? 'la prima call gratuita di 30 minuti'
        : `l'incontro ${o.fase} del percorso a pagamento${inc ? ` ("${inc.titolo}")` : ''}, di ${durata} minuti`;
      const righe: (string | null)[] = [
        `Sono Chiara, Senior Scrum Master e mentor di aspiranti Scrum Master. Tra poco ho ${quale} con ${chi}. Aiutami a preparare questo incontro come lo preparerebbe una coach esperta, agile e lean.`,
        '',
        '## Il contesto',
        'Il mio servizio è un percorso di mentoring individuale per chi vuole diventare Scrum Master: prima call gratuita di 30 minuti, poi singolo incontro di 60 minuti oppure percorso di 3 incontri da 60 minuti (1. il ruolo e le competenze; 2. studiare e fare esperienza; 3. la roadmap personale). Non è una preparazione a una certificazione: è orientamento e crescita professionale, costruito sull\'esperienza pratica.',
        'Io vengo dalla Fisica e dalla ricerca, ho lavorato su progetti IT e di prodotto e poi sono arrivata ad Agile. Il mio stile è quello di una coach: caldo, diretto, curioso. Non sono un\'esaminatrice e non voglio che la persona si senta giudicata.',
        '',
        '## Il mio modo di condurre',
        '- Spiego le cose iniziali con delicatezza, senza gergo e senza sommergere di concetti.',
        '- Faccio domande che fanno riflettere, non domande da colloquio o da quiz. Una alla volta, brevi, aperte, con curiosità vera. Preferisco "cosa", "come", "in che modo" ai "perché" che suonano accusatori.',
        '- Guido senza dare la soluzione. Non riscrivo i pensieri della persona con parole mie: la aiuto a trovare la sua formulazione, con poco reframing e con spazio per il silenzio.',
        '- Sono motivante ma onesta: non vendo un sogno, e mostro con tatto anche il lato faticoso del ruolo.',
        '',
        '## Le qualità che voglio far emergere e far capire (sono i punti chiave del ruolo)',
        '1. Facilitare: guidare un gruppo senza dare la soluzione e senza fare troppo reframing.',
        '2. Assertività e autorevolezza: farsi ascoltare, mettere limiti e dire di no senza imporsi e senza avere autorità gerarchica.',
        '3. Visione d\'insieme: tenere la vista sul quadro generale e aiutare le persone a coordinarsi (dipendenze, impedimenti, flusso del lavoro).',
        '4. Pazienza: i cambiamenti nei team richiedono tempo, e il ruolo non dà risultati immediati.',
        '5. Empatia e forza emotiva: saper essere una spugna e uno sfogatoio per le frustrazioni di team e management, senza farsene travolgere e senza prenderla sul personale.',
        '',
        '## Cosa ti chiedo',
        'Rispondi in italiano, con un tono caldo e professionale. L\'output deve essere facile da usare: voglio capire a colpo d\'occhio cosa leggere per capire io e cosa posso dire o chiedere alla persona. Quindi dividilo in DUE PARTI nettamente separate, con questi titoli esatti, e non mescolare i due piani.',
        '',
        '### PARTE 1 · PER CAPIRE (solo per me, da leggere prima: massimo una pagina)',
        'Scrivila per me, non per la persona. Voglio leggerla in due minuti.',
        '- In breve: chi è e cosa cerca, in 5-6 righe discorsive. Solo da ciò che c\'è nelle risposte.',
        '- Punti di forza: 3-4 punti, ciascuno con la risposta che lo mostra.',
        '- Punti da approfondire: 3-4 punti, ciascuno con una riga sul perché conta.',
        '- Le cinque qualità: una sola riga per ciascuna, con cosa emerge dalle risposte oppure "non emerge" e cosa verificare a voce.',
        '- Dove ho più da dare io: i temi su cui le risposte sono vuote, generiche o scarne, e che quindi dovrò spiegare io. Elencali in una riga ciascuno.',
        '- Segnali di attenzione: solo se emergono davvero (aspettative irrealistiche, dubbi, poco tempo, motivazione solo economica…). Se non ci sono, scrivi "nessuno".',
        '- Formula consigliata (singolo incontro, percorso di 3 incontri o nessuna) e perché, in 2-3 righe oneste. La frase da dire alla persona NON va qui ma nella Parte 2.',
        '',
        `### PARTE 2 · DURANTE L'INCONTRO (da seguire dal vivo: ${durata} minuti)`,
        'Qui c\'è solo ciò che posso dire, spiegare o chiedere, già pronto e in linguaggio parlato. Non ripetere ciò che hai scritto nella Parte 1.',
        'IMPORTANTE: il mio contributo non deve dipendere da quanto la persona ha scritto. Se le risposte sono vuote, generiche o scarne, non limitarti a segnalarlo: trasforma quel vuoto in contenuto che posso dare io, cioè informazioni e spiegazioni concrete sul ruolo dello Scrum Master. Se le risposte sono ricche, usale per arricchire le spiegazioni, non per sostituirle. Ogni domanda e ogni spiegazione deve essere collegata in modo esplicito al ruolo dello Scrum Master (e, quando ha senso, a una delle cinque qualità), così la persona capisce perché ne parliamo e cosa c\'entra con il ruolo.',
        'Organizzala in blocchi con i minuti, in questo ordine:',
        '1. Apertura (primi 3-5 minuti).',
        '2. Ascolto e domande: il blocco centrale, diviso in 2-3 momenti, ciascuno con il suo tempo.',
        '3. Le pillole sul ruolo: 3-5 pillole, ciascuna legata a una delle cinque qualità. Sono SEMPRE presenti, anche se le risposte sono vuote o scarne.',
        '4. Chiusura e prossimo passo.',
        'Nei blocchi 1, 2 e 4 usa sempre queste etichette, così le riconosco subito:',
        '- DICO: 1-3 frasi in parlato, nelle mie parole (accoglienza, passaggi da un tema all\'altro, riepiloghi).',
        '- CHIEDO: la domanda esatta, nell\'ordine in cui la farei. Aperta, calda, che fa riflettere; una alla volta; niente interrogatorio e niente tono da selezione. Subito sotto, "Te lo chiedo perché…": una frase da dire alla persona che collega la domanda al ruolo dello Scrum Master. Nel complesso 6-8 domande in tutta la Parte 2, di cui due pensate per far riflettere su una delle cinque qualità.',
        '- SPIEGO: 2-4 frasi di contenuto sul ruolo, con un esempio concreto, collegate alla domanda appena fatta. Da usare se la risposta è scarna o vuota, e per arricchirla se è buona.',
        '- SE RISPONDE…: una riga con un seguito possibile, solo dove serve.',
        'Nel blocco 3, per ogni pillola usa esattamente queste righe:',
        '- Pillola: un titolo breve e chiaro.',
        '- Perché conta per uno Scrum Master: 2-3 frasi semplici.',
        '- Esempio concreto: una scena di team reale e credibile, di 2-3 frasi.',
        '- DICO: come lo direi a voce, in 2-3 frasi.',
        '- Dalle sue risposte: richiama una risposta della persona se c\'è un aggancio; altrimenti scrivi "nessun dato: parto da zero".',
        'Nel blocco 4: una frase per introdurre il riepilogo, un solo passo piccolo e verificabile per la persona e la frase per proporre la formula consigliata senza alcuna pressione.',
        'Chiudi la Parte 2 con "BIGINO": 6-8 righe brevissime da tenere sott\'occhio durante la call (i blocchi con i minuti e la domanda chiave di ciascuno).',
        '',
        'Regole generali: frasi brevi, niente paragrafi lunghi, niente ripetizioni tra le due parti. Non inventare nulla sulla persona: se un dato su di lei non c\'è nelle risposte, dillo e dimmi come chiederlo. Le spiegazioni sul ruolo, invece, devono esserci sempre. Non fare diagnosi psicologiche e non giudicare la persona: leggi solo ciò che ha scritto.',
        '',
      ];
      if (inc) {
        righe.push('## Scaletta di base che uso per questo incontro (adattala, non seguirla alla lettera)');
        if (inc.obiettivo) righe.push(`Obiettivo: ${inc.obiettivo}`);
        (inc.scaletta ?? []).forEach((x) => righe.push(`- ${x.minuti} · ${x.titolo}${x.nota ? `: ${x.nota}` : ''}`));
        if ((inc.materiali ?? []).length) righe.push(`Materiale che posso usare: ${inc.materiali.map((m) => m.titolo).join('; ')}.`);
        righe.push('');
      }
      if (o.contesto.trim()) righe.push('## Cosa so già di questa persona (da me)', o.contesto.trim(), '');
      righe.push(
        '## Il questionario compilato',
        `Questionario: ${r.test_titolo}`,
        o.conNome ? `Persona: ${titolo}` : null,
        `Compilato il: ${dataOra(r.inviata_il)}`,
        '',
        'Domande e risposte:',
        elenco,
      );
      return righe.filter((x) => x !== null).join('\n');
    }

    const pannelloClaude = h('div', { class: 'q-noprint', style: 'display:none;margin-top:1rem' });
    async function mostraPannelloClaude() {
      if (pannelloClaude.style.display !== 'none') { pannelloClaude.style.display = 'none'; return; }
      let agenda: Incontro[] = [];
      try {
        const { data: ag } = await sb.from('percorso_incontri').select('*').order('numero');
        if (ag) agenda = ag as Incontro[];
      } catch { /* l'agenda è facoltativa */ }
      const opz: Opzioni = { conNome: false, fase: r.test_titolo.toLowerCase().includes('primo incontro del percorso') ? '1' : 'call', contesto: r.note ?? '', agenda };
      const area = h('textarea', { style: 'min-height:18rem', 'aria-label': 'Testo da incollare in Claude' });
      const rigenera = () => { area.value = testoPerClaude(opz); };
      const nome = h('input', { type: 'checkbox', onChange: () => { opz.conNome = nome.checked; rigenera(); } });
      const fase = h('select', { style: 'width:auto', 'aria-label': 'Quale incontro stai preparando', onChange: (e: Event) => { opz.fase = (e.target as HTMLSelectElement).value as Fase; rigenera(); } },
        h('option', { value: 'call', selected: opz.fase === 'call' }, 'Call gratuita (30 minuti)'),
        h('option', { value: '1', selected: opz.fase === '1' }, 'Incontro 1 del percorso'),
        h('option', { value: '2' }, 'Incontro 2 del percorso'),
        h('option', { value: '3' }, 'Incontro 3 del percorso'));
      const contesto = h('textarea', { style: 'min-height:5rem', 'aria-label': 'Cosa so già della persona', value: opz.contesto,
        placeholder: 'Facoltativo: cosa hai notato, cosa vi siete detti, cosa è successo negli incontri precedenti. Evita cognome, azienda e dettagli che identificano la persona.',
        onInput: (e: Event) => { opz.contesto = (e.target as HTMLTextAreaElement).value; rigenera(); } });
      const info = h('p', { class: 'q-msg' });
      rigenera();
      svuota(pannelloClaude);
      pannelloClaude.append(
        h('p', { class: 'q-hint' }, 'Copia il testo e incollalo in una conversazione con Claude: ti restituisce una traccia completa dell\'incontro, con lettura della persona, scaletta, domande e consiglio sulla formula. Se modifichi le opzioni qui sopra, il testo viene rigenerato: fai a mano le tue modifiche per ultime.'),
        h('div', { class: 'q-stack' },
          h('label', { class: 'q-field' }, 'Quale incontro stai preparando?', fase),
          h('label', { class: 'q-field' }, 'Cosa sai già della persona (facoltativo)', contesto),
          h('label', { class: 'q-opt' }, nome, h('span', {}, 'Includi il nome della persona (di default non è incluso)'))),
        area,
        h('div', { class: 'q-row', style: 'margin-top:.6rem' }, h('button', { class: 'q-btn small', onClick: async () => {
          try { await navigator.clipboard.writeText(area.value); stato(info, 'Testo copiato: incollalo in Claude.', 'ok'); }
          catch { area.select(); stato(info, 'Selezionato: premi Cmd+C (o Ctrl+C) per copiarlo.', 'err'); }
        } }, 'Copia per Claude')), info);
      pannelloClaude.style.display = '';
    }

    svuota(box);
    box.append(
      h('div', { class: 'q-row q-noprint' }, h('button', { class: 'q-btn sec small', onClick: () => elencoRisposte(box) }, '← Tutte le risposte')),
      h('h2', { style: 'margin-top:1rem' }, titolo),
      h('p', { class: 'q-hint' }, `${r.test_titolo} · inviata il ${dataOra(r.inviata_il)}`, r.destinatario && r.nome && r.nome !== r.destinatario ? ` · invito per: ${r.destinatario}` : '', r.archiviata ? ' · archiviata' : ''),
      lettura,
      h('div', { class: 'q-noprint', style: 'margin-top:2rem' },
        h('label', { class: 'q-field' }, 'Note private', note),
        h('div', { class: 'q-row', style: 'margin-top:.8rem' },
          h('button', { class: 'q-btn small', onClick: async () => {
            const { error: e } = await sb.from('risposte').update({ note: note.value }).eq('id', r.id);
            e ? stato(esito, errore(e), 'err') : stato(esito, 'Note salvate.', 'ok');
          } }, 'Salva note'),
          h('button', { class: 'q-btn sec small', onClick: async () => {
            const { error: e } = await sb.from('risposte').update({ archiviata: !r.archiviata }).eq('id', r.id);
            if (e) return stato(esito, errore(e), 'err');
            r.archiviata = !r.archiviata; dettaglioRisposta(box, r.id);
          } }, r.archiviata ? 'Ripristina dall\'archivio' : 'Archivia'),
          h('button', { class: 'q-btn sec small', onClick: mostraPannelloClaude }, 'Prepara per Claude'),
          h('button', { class: 'q-btn sec small', onClick: csv }, 'Scarica CSV'),
          h('button', { class: 'q-btn sec small', onClick: () => window.print() }, 'Stampa / PDF'),
          h('button', { class: 'q-btn danger small', onClick: async () => {
            if (!conferma(`Eliminare definitivamente le risposte di ${titolo}? L'operazione non si può annullare.`)) return;
            const { error: e } = await sb.from('risposte').delete().eq('id', r.id);
            e ? stato(esito, errore(e), 'err') : elencoRisposte(box);
          } }, 'Elimina')),
        pannelloClaude, esito));
  }

  // ---------- inviti ----------
  async function schedaInviti(box: HTMLElement) {
    svuota(box);
    const esito = h('p', { class: 'q-msg' });
    const lista = h('div', {});
    const nuovo = h('div', {});
    box.append(h('h2', { style: 'margin-top:0' }, 'Nuovo invito'), nuovo, esito, h('h2', {}, 'Inviti creati'), lista);

    const { data: tests, error: e1 } = await sb.from('tests').select('id,titolo,attivo').order('created_at', { ascending: false });
    if (e1) return stato(esito, errore(e1), 'err');
    const attivi = (tests as Pick<Test, 'id' | 'titolo' | 'attivo'>[]).filter((t) => t.attivo);

    if (!attivi.length) nuovo.append(h('p', { class: 'q-hint' }, 'Non c\'è ancora nessun test attivo: creane uno nella scheda "Test".'));
    else {
      const selTest = h('select', {}, attivi.map((t) => h('option', { value: t.id }, t.titolo)));
      const dest = h('input', { type: 'text', required: true, placeholder: 'Es. Mario Rossi', maxLength: 200 });
      const giorni = h('input', { type: 'number', min: 1, max: 365, value: '30', style: 'max-width:7rem' });
      const risultato = h('div', {});
      nuovo.append(h('form', { class: 'q-stack', style: 'max-width:34rem', onSubmit: async (e: Event) => {
        e.preventDefault();
        const token = tokenCasuale();
        const scade = new Date(Date.now() + Math.max(1, Number(giorni.value) || 30) * 86400000).toISOString();
        const { error } = await sb.from('inviti').insert({ test_id: selTest.value, token, destinatario: dest.value.trim(), scade_il: scade });
        if (error) return stato(esito, errore(error), 'err');
        const url = linkInvito(token);
        const campoLink = h('input', { type: 'text', readOnly: true, value: url, 'aria-label': 'Link dell\'invito', onFocus: (ev: Event) => (ev.target as HTMLInputElement).select() });
        svuota(risultato);
        risultato.append(h('p', { class: 'q-msg ok' }, `Link creato per ${dest.value.trim()}. Valido una sola volta, fino al ${new Date(scade).toLocaleDateString('it-IT')}.`),
          h('div', { class: 'q-linkbox' }, campoLink, h('button', { class: 'q-btn small', type: 'button', onClick: () => copia(url, esito) }, 'Copia')));
        dest.value = ''; stato(esito, '');
        caricaInviti();
      } },
        h('label', { class: 'q-field' }, 'Test da somministrare', selTest),
        h('label', { class: 'q-field' }, 'Per chi è', h('small', {}, 'Nome o email: serve solo a te per riconoscere l\'invito.'), dest),
        h('label', { class: 'q-field' }, 'Validità del link (giorni)', giorni),
        h('div', { class: 'q-row' }, h('button', { class: 'q-btn', type: 'submit' }, 'Crea link')),
        risultato));
    }

    async function caricaInviti() {
      const { data, error } = await sb.from('inviti').select('*, tests(titolo)').order('created_at', { ascending: false });
      if (error) return stato(esito, errore(error), 'err');
      const inviti = data as Invito[];
      svuota(lista);
      if (!inviti.length) return lista.append(h('p', { class: 'q-msg' }, 'Nessun invito creato finora.'));
      lista.append(h('table', { class: 'q-table' },
        h('thead', {}, h('tr', {}, ['Per', 'Test', 'Stato', 'Creato', ''].map((t) => h('th', {}, t)))),
        h('tbody', {}, inviti.map((i) => {
          const scaduto = !i.usato_il && new Date(i.scade_il) < new Date();
          const badge = i.usato_il ? h('span', { class: 'q-badge ok' }, 'Compilato') : scaduto ? h('span', { class: 'q-badge warn' }, 'Scaduto') : h('span', { class: 'q-badge' }, 'In attesa');
          return h('tr', {},
            h('td', {}, h('strong', {}, i.destinatario)), h('td', {}, i.tests?.titolo ?? '—'),
            h('td', {}, badge, h('div', { class: 'q-hint' }, i.usato_il ? dataOra(i.usato_il) : `scade il ${new Date(i.scade_il).toLocaleDateString('it-IT')}`)),
            h('td', {}, dataOra(i.created_at)),
            h('td', { class: 'q-row' },
              !i.usato_il && !scaduto && h('button', { class: 'q-btn sec small', onClick: () => copia(linkInvito(i.token), esito) }, 'Copia link'),
              h('button', { class: 'q-btn danger small', onClick: async () => {
                if (!conferma(i.usato_il ? 'Eliminare questo invito? Le risposte già inviate restano archiviate.' : 'Eliminare questo invito? Il link smetterà di funzionare.')) return;
                const { error: e } = await sb.from('inviti').delete().eq('id', i.id);
                e ? stato(esito, errore(e), 'err') : caricaInviti();
              } }, 'Elimina')));
        }))));
    }
    caricaInviti();
  }

  // ---------- test e domande ----------
  async function elencoTest(box: HTMLElement) {
    svuota(box);
    const esito = h('p', { class: 'q-msg' });
    const lista = h('div', {});
    box.append(h('div', { class: 'q-row', style: 'justify-content:space-between' }, h('h2', { style: 'margin:0' }, 'I tuoi test'),
      h('button', { class: 'q-btn', onClick: () => editorTest(box, null) }, '+ Nuovo test')), esito, lista);
    const { data, error } = await sb.from('tests').select('*, domande(count)').order('created_at', { ascending: false });
    if (error) return stato(esito, errore(error), 'err');
    const tests = data as Test[];
    if (!tests.length) return lista.append(h('p', { class: 'q-msg' }, 'Non hai ancora nessun test: creane uno con il pulsante qui sopra.'));
    lista.append(h('table', { class: 'q-table' },
      h('thead', {}, h('tr', {}, ['Test', 'Domande', 'Stato', ''].map((t) => h('th', {}, t)))),
      h('tbody', {}, tests.map((t) => h('tr', {},
        h('td', {}, h('strong', {}, t.titolo), t.descrizione && h('div', { class: 'q-hint' }, t.descrizione)),
        h('td', {}, String(t.domande?.[0]?.count ?? 0)),
        h('td', {}, t.attivo ? h('span', { class: 'q-badge ok' }, 'Attivo') : h('span', { class: 'q-badge' }, 'Disattivato')),
        h('td', { class: 'q-row' },
          h('button', { class: 'q-btn small', onClick: () => editorTest(box, t.id) }, 'Modifica'),
          h('button', { class: 'q-btn sec small', onClick: async () => {
            const { error: e } = await sb.from('tests').update({ attivo: !t.attivo }).eq('id', t.id);
            e ? stato(esito, errore(e), 'err') : elencoTest(box);
          } }, t.attivo ? 'Disattiva' : 'Attiva'),
          h('button', { class: 'q-btn sec small', onClick: () => editorTest(box, t.id, true) }, 'Duplica'),
          h('button', { class: 'q-btn danger small', onClick: async () => {
            if (!conferma(`Eliminare il test "${t.titolo}" e le sue domande?\n\nLe risposte già archiviate restano leggibili. Gli inviti non ancora usati smettono di funzionare.`)) return;
            const { error: e } = await sb.from('tests').delete().eq('id', t.id);
            e ? stato(esito, errore(e), 'err') : elencoTest(box);
          } }, 'Elimina')))))));
  }

  type Bozza = Omit<Domanda, 'opzioni'> & { opzioniTesto: string };

  async function editorTest(box: HTMLElement, id: string | null, duplica = false) {
    svuota(box); box.append(h('p', { class: 'q-msg' }, 'Caricamento…'));
    let test: Pick<Test, 'titolo' | 'descrizione' | 'intro'> = { titolo: '', descrizione: '', intro: '' };
    let domande: Bozza[] = [];
    const idEsistenti = new Set<string>();
    if (id) {
      const [{ data: t, error: e1 }, { data: ds, error: e2 }] = await Promise.all([
        sb.from('tests').select('*').eq('id', id).single(),
        sb.from('domande').select('*').eq('test_id', id).order('ordine'),
      ]);
      if (e1 || e2 || !t) { svuota(box); return box.append(h('p', { class: 'q-msg err' }, errore(e1 || e2))); }
      test = { titolo: duplica ? `${t.titolo} (copia)` : t.titolo, descrizione: t.descrizione, intro: t.intro };
      domande = (ds as Domanda[]).map((d) => ({ ...d, id: duplica ? crypto.randomUUID() : d.id, opzioniTesto: (d.opzioni ?? []).join('\n') }));
      if (!duplica) domande.forEach((d) => idEsistenti.add(d.id));
    }
    const nuovaDomanda = (): Bozza => ({ id: crypto.randomUUID(), ordine: 0, sezione: domande.at(-1)?.sezione ?? '', testo: '', aiuto: '', tipo: 'aperta', opzioniTesto: '', scala_min: 1, scala_max: 5, etichetta_min: '', etichetta_max: '', obbligatoria: false });

    const esito = h('p', { class: 'q-msg', role: 'status' });
    const titolo = h('input', { type: 'text', required: true, maxLength: 200, value: test.titolo ?? '' });
    const descr = h('input', { type: 'text', maxLength: 300, value: test.descrizione ?? '', placeholder: 'Es. Da inviare prima della prima call' });
    const intro = h('textarea', { value: test.intro ?? '', placeholder: 'Il messaggio di benvenuto che vede chi compila.' });
    const elenco = h('div', { class: 'q-stack' });

    function disegnaDomande() {
      svuota(elenco);
      domande.forEach((d, i) => {
        const aggiorna = <K extends keyof Bozza>(k: K) => (e: Event) => { (d as any)[k] = (e.target as HTMLInputElement).value; };
        const extra = h('div', { class: 'q-stack' });
        function disegnaExtra() {
          svuota(extra);
          if (d.tipo === 'scelta_singola' || d.tipo === 'scelta_multipla')
            extra.append(h('label', { class: 'q-field' }, 'Opzioni', h('small', {}, 'Una per riga.'), h('textarea', { value: d.opzioniTesto, onInput: aggiorna('opzioniTesto') })));
          if (d.tipo === 'scala')
            extra.append(h('div', { class: 'q-2col' },
              h('label', { class: 'q-field' }, 'Da', h('input', { type: 'number', min: 0, max: 10, value: String(d.scala_min), onInput: (e: Event) => { d.scala_min = Number((e.target as HTMLInputElement).value); } })),
              h('label', { class: 'q-field' }, 'A', h('input', { type: 'number', min: 1, max: 10, value: String(d.scala_max), onInput: (e: Event) => { d.scala_max = Number((e.target as HTMLInputElement).value); } })),
              h('label', { class: 'q-field' }, 'Etichetta del minimo', h('input', { type: 'text', value: d.etichetta_min ?? '', onInput: aggiorna('etichetta_min') })),
              h('label', { class: 'q-field' }, 'Etichetta del massimo', h('input', { type: 'text', value: d.etichetta_max ?? '', onInput: aggiorna('etichetta_max') }))));
        }
        disegnaExtra();
        const sposta = (delta: number) => () => { const j = i + delta; if (j < 0 || j >= domande.length) return; [domande[i], domande[j]] = [domande[j], domande[i]]; disegnaDomande(); };
        elenco.append(h('div', { class: 'q-dom' },
          h('div', { class: 'q-row', style: 'justify-content:space-between' }, h('strong', {}, `Domanda ${i + 1}`),
            h('div', { class: 'q-row' },
              h('button', { class: 'q-btn sec small', type: 'button', disabled: i === 0, 'aria-label': 'Sposta su', onClick: sposta(-1) }, '↑'),
              h('button', { class: 'q-btn sec small', type: 'button', disabled: i === domande.length - 1, 'aria-label': 'Sposta giù', onClick: sposta(1) }, '↓'),
              h('button', { class: 'q-btn danger small', type: 'button', onClick: () => { if (conferma('Eliminare questa domanda?')) { domande.splice(i, 1); disegnaDomande(); } } }, 'Elimina'))),
          h('label', { class: 'q-field' }, 'Testo della domanda', h('textarea', { style: 'min-height:3.5rem', value: d.testo, onInput: aggiorna('testo') })),
          h('div', { class: 'q-2col' },
            h('label', { class: 'q-field' }, 'Tipo', h('select', { onChange: (e: Event) => { d.tipo = (e.target as HTMLSelectElement).value as Tipo; disegnaExtra(); } },
              (Object.keys(TIPI) as Tipo[]).map((t) => h('option', { value: t, selected: d.tipo === t }, TIPI[t])))),
            h('label', { class: 'q-field' }, 'Sezione', h('small', {}, 'Raggruppa le domande sotto un titolo.'), h('input', { type: 'text', value: d.sezione ?? '', onInput: aggiorna('sezione') }))),
          h('label', { class: 'q-field' }, 'Suggerimento sotto la domanda', h('small', {}, 'Facoltativo.'), h('input', { type: 'text', value: d.aiuto ?? '', onInput: aggiorna('aiuto') })),
          extra,
          h('label', { class: 'q-opt' }, h('input', { type: 'checkbox', checked: d.obbligatoria, onChange: (e: Event) => { d.obbligatoria = (e.target as HTMLInputElement).checked; } }), h('span', {}, 'Risposta obbligatoria'))));
      });
      if (!domande.length) elenco.append(h('p', { class: 'q-hint' }, 'Nessuna domanda: aggiungine una.'));
    }
    disegnaDomande();

    async function salva() {
      stato(esito, 'Salvataggio…');
      if (!titolo.value.trim()) return stato(esito, 'Il test ha bisogno di un titolo.', 'err');
      for (const [i, d] of domande.entries()) {
        if (!d.testo.trim()) return stato(esito, `La domanda ${i + 1} è vuota.`, 'err');
        if ((d.tipo === 'scelta_singola' || d.tipo === 'scelta_multipla') && d.opzioniTesto.split('\n').filter((x) => x.trim()).length < 2)
          return stato(esito, `La domanda ${i + 1} ha bisogno di almeno due opzioni.`, 'err');
        if (d.tipo === 'scala' && !(d.scala_max > d.scala_min)) return stato(esito, `Nella domanda ${i + 1} il massimo della scala deve essere maggiore del minimo.`, 'err');
      }
      const dati = { titolo: titolo.value.trim(), descrizione: descr.value.trim() || null, intro: intro.value.trim() || null };
      let testId = id && !duplica ? id : null;
      if (testId) {
        const { error } = await sb.from('tests').update(dati).eq('id', testId);
        if (error) return stato(esito, errore(error), 'err');
      } else {
        const { data, error } = await sb.from('tests').insert(dati).select('id').single();
        if (error || !data) return stato(esito, errore(error), 'err');
        testId = data.id as string;
      }
      const righe = domande.map((d, i) => ({
        id: d.id, test_id: testId, ordine: (i + 1) * 10, sezione: d.sezione?.trim() || null, testo: d.testo.trim(), aiuto: d.aiuto?.trim() || null, tipo: d.tipo,
        opzioni: d.tipo === 'scelta_singola' || d.tipo === 'scelta_multipla' ? d.opzioniTesto.split('\n').map((x) => x.trim()).filter(Boolean) : [],
        scala_min: d.scala_min, scala_max: d.scala_max, etichetta_min: d.etichetta_min?.trim() || null, etichetta_max: d.etichetta_max?.trim() || null, obbligatoria: d.obbligatoria,
      }));
      if (righe.length) {
        const { error } = await sb.from('domande').upsert(righe);
        if (error) return stato(esito, errore(error), 'err');
      }
      const rimosse = [...idEsistenti].filter((x) => !domande.some((d) => d.id === x));
      if (rimosse.length) {
        const { error } = await sb.from('domande').delete().in('id', rimosse);
        if (error) return stato(esito, errore(error), 'err');
      }
      tab = 'test'; guscio();
    }

    svuota(box);
    box.append(h('div', {},
      h('div', { class: 'q-row' }, h('button', { class: 'q-btn sec small', onClick: () => elencoTest(box) }, '← Tutti i test')),
      h('h2', { style: 'margin-top:1rem' }, id && !duplica ? 'Modifica test' : duplica ? 'Duplica test' : 'Nuovo test'),
      h('div', { class: 'q-stack', style: 'max-width:44rem' },
        h('label', { class: 'q-field' }, 'Titolo', titolo),
        h('label', { class: 'q-field' }, 'Nota interna', h('small', {}, 'La vedi solo tu.'), descr),
        h('label', { class: 'q-field' }, 'Messaggio di benvenuto', h('small', {}, 'Mostrato a chi compila, sopra le domande.'), intro)),
      h('h2', {}, 'Domande'),
      id && !duplica && h('p', { class: 'q-hint' }, 'Le risposte già inviate conservano le domande com\'erano: puoi modificare il test senza perdere nulla.'),
      elenco,
      h('div', { class: 'q-row', style: 'margin-top:1rem' },
        h('button', { class: 'q-btn sec', type: 'button', onClick: () => { domande.push(nuovaDomanda()); disegnaDomande(); } }, '+ Aggiungi domanda'),
        h('button', { class: 'q-btn', type: 'button', onClick: salva }, 'Salva il test')),
      esito));
  }

  // ---------- percorso: agenda dei 3 incontri ----------
  const urlSicuro = (u: string) => /^https?:\/\/\S+$/i.test(u);

  function memoComeElementi(testo: string): HTMLElement {
    const box = h('div', { class: 'q-stack' });
    let ul: HTMLElement | null = null;
    for (const riga of testo.split('\n')) {
      const r = riga.trim();
      if (!r) { ul = null; continue; }
      if (r.startsWith('- ')) {
        if (!ul) { ul = h('ul', { style: 'margin:.2rem 0 .2rem 1.1rem' }); box.append(ul); }
        ul.append(h('li', {}, r.slice(2)));
      } else {
        ul = null;
        const titoletto = r === r.toUpperCase() && /[A-ZÀ-Ý]/.test(r);
        box.append(titoletto ? h('strong', { style: 'margin-top:.4rem' }, r) : h('p', { style: 'margin:0' }, r));
      }
    }
    return box;
  }

  async function schedaPercorso(box: HTMLElement) {
    svuota(box);
    const esito = h('p', { class: 'q-msg', role: 'status' });
    const lista = h('div', { class: 'q-stack' });
    box.append(h('div', { class: 'q-row q-noprint', style: 'justify-content:space-between' },
      h('h2', { style: 'margin:0' }, 'Agenda del percorso'),
      h('button', { class: 'q-btn sec small', onClick: () => window.print() }, 'Stampa')),
      h('p', { class: 'q-hint q-noprint' }, 'Appunti riservati: li vedi solo tu. Puoi modificarli quando vuoi.'),
      esito, lista);
    const { data, error } = await sb.from('percorso_incontri').select('*, tests(titolo)').order('numero');
    if (error) return stato(esito, errore(error), 'err');
    const incontri = data as Incontro[];
    if (!incontri.length) return lista.append(h('p', { class: 'q-msg' }, 'L\'agenda non è ancora stata preparata.'));
    incontri.forEach((inc, i) => lista.append(cartaIncontro(box, inc, i === 0)));
  }

  function cartaIncontro(box: HTMLElement, inc: Incontro, aperto: boolean): HTMLElement {
    const det = h('details', { class: 'q-dom', open: aperto },
      h('summary', { style: 'cursor:pointer' }, h('strong', {}, `Incontro ${inc.numero} · ${inc.titolo}`), ` · ${inc.durata_min} minuti`));
    const corpo = h('div', { class: 'q-stack', style: 'margin-top:.8rem' });
    if (inc.obiettivo) corpo.append(h('p', { style: 'margin:0' }, h('strong', {}, 'Obiettivo: '), inc.obiettivo));
    if (inc.tests?.titolo) corpo.append(h('p', { style: 'margin:0' }, h('strong', {}, 'Questionario: '), inc.tests.titolo));
    if (inc.scaletta?.length) corpo.append(h('div', {}, h('strong', {}, 'Scaletta'),
      h('ol', { style: 'margin:.3rem 0 0 1.1rem' }, inc.scaletta.map((p) =>
        h('li', {}, h('strong', {}, `${p.minuti} · ${p.titolo}`), p.nota ? h('div', { class: 'q-hint' }, p.nota) : null)))));
    if (inc.memo) corpo.append(h('div', {}, h('strong', {}, 'Memo per me'), memoComeElementi(inc.memo)));
    if (inc.materiali?.length) corpo.append(h('div', {}, h('strong', {}, 'Materiale'),
      h('ul', { style: 'margin:.3rem 0 0 1.1rem' }, inc.materiali.map((m) =>
        h('li', {}, urlSicuro(m.url) ? h('a', { href: m.url, target: '_blank', rel: 'noopener noreferrer' }, m.titolo) : m.titolo, m.nota ? h('span', { class: 'q-hint' }, ` — ${m.nota}`) : null)))));
    if (inc.compiti) corpo.append(h('p', { style: 'margin:0' }, h('strong', {}, 'Compiti per la volta dopo: '), inc.compiti));
    corpo.append(h('div', { class: 'q-row q-noprint' }, h('button', { class: 'q-btn small', onClick: () => modificaIncontro(box, inc) }, 'Modifica')));
    det.append(corpo);
    return det;
  }

  function modificaIncontro(box: HTMLElement, inc: Incontro) {
    const esito = h('p', { class: 'q-msg', role: 'status' });
    const titolo = h('input', { type: 'text', required: true, maxLength: 200, value: inc.titolo });
    const durata = h('input', { type: 'number', min: 10, max: 240, value: String(inc.durata_min) });
    const obiettivo = h('textarea', { style: 'min-height:4rem', value: inc.obiettivo ?? '' });
    const scaletta = h('textarea', { style: 'min-height:10rem', value: (inc.scaletta ?? []).map((p) => `${p.minuti} | ${p.titolo} | ${p.nota}`).join('\n') });
    const memo = h('textarea', { style: 'min-height:16rem', value: inc.memo ?? '' });
    const materiali = h('textarea', { style: 'min-height:8rem', value: (inc.materiali ?? []).map((m) => `${m.titolo} | ${m.url} | ${m.nota}`).join('\n') });
    const compiti = h('textarea', { style: 'min-height:4rem', value: inc.compiti ?? '' });

    async function salva() {
      stato(esito, 'Salvataggio…');
      const righe = (t: string) => t.split('\n').map((r) => r.trim()).filter(Boolean);
      const passi: Passo[] = [];
      for (const [i, r] of righe(scaletta.value).entries()) {
        const parti = r.split('|').map((x) => x.trim());
        if (parti.length < 2 || !parti[0] || !parti[1]) return stato(esito, `Scaletta, riga ${i + 1}: usa il formato «minuti | titolo | nota».`, 'err');
        passi.push({ minuti: parti[0], titolo: parti[1], nota: parti.slice(2).join(' | ') });
      }
      const mats: Materiale[] = [];
      for (const [i, r] of righe(materiali.value).entries()) {
        const parti = r.split('|').map((x) => x.trim());
        if (parti.length < 2 || !parti[0] || !urlSicuro(parti[1])) return stato(esito, `Materiale, riga ${i + 1}: usa il formato «titolo | https://indirizzo | nota».`, 'err');
        mats.push({ titolo: parti[0], url: parti[1], nota: parti.slice(2).join(' | ') });
      }
      if (!titolo.value.trim()) return stato(esito, 'L\'incontro ha bisogno di un titolo.', 'err');
      const { error } = await sb.from('percorso_incontri').update({
        titolo: titolo.value.trim(), durata_min: Number(durata.value) || 60, obiettivo: obiettivo.value.trim() || null,
        scaletta: passi, memo: memo.value.trim() || null, materiali: mats, compiti: compiti.value.trim() || null,
        aggiornato_il: new Date().toISOString(),
      }).eq('id', inc.id);
      if (error) return stato(esito, errore(error), 'err');
      schedaPercorso(box);
    }

    svuota(box);
    box.append(h('div', {},
      h('div', { class: 'q-row' }, h('button', { class: 'q-btn sec small', onClick: () => schedaPercorso(box) }, '← Agenda')),
      h('h2', { style: 'margin-top:1rem' }, `Modifica incontro ${inc.numero}`),
      h('div', { class: 'q-stack', style: 'max-width:44rem' },
        h('label', { class: 'q-field' }, 'Titolo', titolo),
        h('label', { class: 'q-field' }, 'Durata in minuti', durata),
        h('label', { class: 'q-field' }, 'Obiettivo', obiettivo),
        h('label', { class: 'q-field' }, 'Scaletta', h('small', {}, 'Una riga per passo: minuti | titolo | nota. Esempio: 0–10 | Accoglienza | Riprendi la call gratuita.'), scaletta),
        h('label', { class: 'q-field' }, 'Memo per me', h('small', {}, 'Le righe che iniziano con «- » diventano un elenco; le righe tutte in maiuscolo diventano titoletti.'), memo),
        h('label', { class: 'q-field' }, 'Materiale', h('small', {}, 'Una riga per link: titolo | https://indirizzo | nota.'), materiali),
        h('label', { class: 'q-field' }, 'Compiti per la volta dopo', compiti),
        h('div', { class: 'q-row' }, h('button', { class: 'q-btn', type: 'button', onClick: salva }, 'Salva'),
          h('button', { class: 'q-btn sec', type: 'button', onClick: () => schedaPercorso(box) }, 'Annulla')),
        esito)));
  }

  avvia();
}
