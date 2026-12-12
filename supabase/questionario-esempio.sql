-- Questionario di esempio: incontro conoscitivo per aspiranti Scrum Master.
-- Eseguilo una volta nel SQL Editor dopo schema.sql. Poi puoi modificarlo dal backoffice.
do $$
declare tid uuid;
begin
  insert into public.tests (titolo, descrizione, intro)
  values ('Incontro conoscitivo: aspirante Scrum Master',
          'Da inviare prima della prima call gratuita (30 minuti).',
          'Questo questionario mi aiuta a preparare il nostro incontro conoscitivo e a dedicare il tempo a ciò che serve davvero a te. Non ci sono risposte giuste o sbagliate: rispondi con sincerità, anche in poche parole. Ci vogliono circa 10 minuti.')
  returning id into tid;

  insert into public.domande (test_id, ordine, sezione, testo, aiuto, tipo, opzioni, scala_min, scala_max, etichetta_min, etichetta_max, obbligatoria) values
    (tid, 10, 'Da dove parti', 'Di cosa ti occupi oggi?', 'Ruolo, settore e da quanto tempo.', 'aperta', '[]'::jsonb, 1, 5, null, null, true),
    (tid, 20, 'Da dove parti', 'Qual è il tuo percorso fin qui, in poche righe?', 'Studi e lavori precedenti, anche se lontani dal digitale: spesso sono proprio quelli a fare la differenza.', 'aperta', '[]'::jsonb, 1, 5, null, null, false),
    (tid, 30, 'Da dove parti', 'Lavori già in un contesto IT, digitale o di prodotto?', null, 'scelta_singola', '["Sì, dentro un team di sviluppo o di prodotto", "Sì, in un ruolo vicino ai team (analista, project manager, product owner, qualità...)", "Sono nel digitale ma ai margini (marketing, assistenza clienti, amministrazione...)", "No, vengo da un altro settore"]'::jsonb, 1, 5, null, null, false),
    (tid, 40, 'Perché Scrum Master', 'Cosa ti ha fatto pensare di diventare Scrum Master?', 'C''è stato un momento preciso, una persona, un''esperienza?', 'aperta', '[]'::jsonb, 1, 5, null, null, true),
    (tid, 50, 'Perché Scrum Master', 'Cosa ti attrae di più di questo ruolo?', 'Scegli tutto ciò che senti vero.', 'scelta_multipla', '["Aiutare i team a lavorare meglio", "Facilitare e far dialogare le persone", "Migliorare i processi e i modi di lavorare", "Stare vicino al prodotto e al valore per il cliente", "Crescita professionale e nuove opportunità", "Condizioni di lavoro (stipendio, flessibilità, lavoro da remoto)"]'::jsonb, 1, 5, null, null, false),
    (tid, 60, 'Perché Scrum Master', 'Cosa ti preoccupa o ti fa dubitare?', 'Non devi convincermi di niente: i dubbi aiutano a costruire un percorso su misura.', 'aperta', '[]'::jsonb, 1, 5, null, null, false),
    (tid, 70, 'Cosa conosci già', 'Quanto conosci Scrum (ruoli, eventi, artefatti)?', null, 'scala', '[]'::jsonb, 1, 5, 'Ne ho solo sentito parlare', 'Lo applico regolarmente', false),
    (tid, 80, 'Cosa conosci già', 'Quanto conosci Agile e Lean (valori, principi, metodi)?', null, 'scala', '[]'::jsonb, 1, 5, 'Poco o nulla', 'Li conosco bene', false),
    (tid, 90, 'Cosa conosci già', 'Hai già fatto qualcuna di queste cose?', 'Scegli tutto ciò che hai fatto, anche se solo una volta.', 'scelta_multipla', '["Letto la Scrum Guide", "Seguito un corso su Agile o Scrum", "Preso una certificazione (CSM, PSM, altre)", "Partecipato agli eventi Scrum in un team", "Facilitato una riunione o un workshop", "Fatto affiancamento, coaching o formazione ad altre persone", "Nessuna di queste"]'::jsonb, 1, 5, null, null, false),
    (tid, 100, 'Cosa conosci già', 'Racconta un''esperienza in cui hai aiutato un gruppo a organizzarsi o a risolvere un problema.', 'Anche una piccola: cosa è successo, cosa hai fatto tu, com''è andata.', 'aperta', '[]'::jsonb, 1, 5, null, null, false),
    (tid, 110, 'Come lavori con le persone', 'Quanto ti senti a tuo agio a condurre una riunione con persone di livelli diversi?', null, 'scala', '[]'::jsonb, 1, 5, 'Per niente', 'Molto', false),
    (tid, 120, 'Come lavori con le persone', 'Quanto ti senti a tuo agio a dare un feedback scomodo o a dire di no?', null, 'scala', '[]'::jsonb, 1, 5, 'Per niente', 'Molto', false),
    (tid, 130, 'Come lavori con le persone', 'Quando in un gruppo nasce un conflitto, di solito cosa fai?', null, 'scelta_singola', '["Intervengo subito per capire e mediare", "Aspetto e osservo prima di muovermi", "Evito il tema finché non si sistema da solo", "Porto il tema davanti a tutti e ne parliamo insieme"]'::jsonb, 1, 5, null, null, false),
    (tid, 140, 'Obiettivi e disponibilità', 'Qual è il tuo obiettivo principale?', null, 'scelta_singola', '["Trovare il mio primo ruolo da Scrum Master entro 6 mesi", "Trovarlo entro un anno", "Capire se questo percorso fa per me", "Crescere nel ruolo che ho già con competenze Scrum"]'::jsonb, 1, 5, null, null, true),
    (tid, 150, 'Obiettivi e disponibilità', 'Quanto tempo puoi dedicare ogni settimana a questo percorso?', null, 'scelta_singola', '["Meno di 2 ore", "Da 2 a 4 ore", "Più di 4 ore"]'::jsonb, 1, 5, null, null, true),
    (tid, 160, 'Obiettivi e disponibilità', 'Ti va di fare piccoli esercizi pratici tra un incontro e l''altro?', null, 'si_no', '[]'::jsonb, 1, 5, null, null, false),
    (tid, 170, 'Obiettivi e disponibilità', 'Hai già un profilo LinkedIn o un CV aggiornati da condividere?', null, 'si_no', '[]'::jsonb, 1, 5, null, null, false),
    (tid, 180, 'Obiettivi e disponibilità', 'Tra tre mesi, cosa dovrebbe essere cambiato perché tu possa dire che ne è valsa la pena?', null, 'aperta', '[]'::jsonb, 1, 5, null, null, true),
    (tid, 190, 'Obiettivi e disponibilità', 'C''è qualcosa che vuoi dirmi o chiedermi prima dell''incontro?', null, 'aperta', '[]'::jsonb, 1, 5, null, null, false);
end $$;
