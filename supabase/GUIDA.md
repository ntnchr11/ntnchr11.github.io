# Questionari per le consulenze: guida di attivazione

Tempo: circa 15 minuti. Costo: zero (piano gratuito di Supabase).

## Come funziona

- Il sito resta su GitHub Pages. I dati stanno in un database **Supabase**.
- **Tu** entri da `https://ntnchr11.github.io/backoffice` con email e password.
- Per ogni persona crei un **link con token monouso**: lo mandi tu, la persona compila senza account, il link smette di funzionare dopo l'invio (o alla scadenza).
- Le risposte restano archiviate e le leggi **per singola persona**, con note private, archivio, CSV e stampa.

## 1. Crea il progetto

1. Vai su https://supabase.com e registrati (gratis).
2. **New project**: scegli un nome (es. `questionari`), imposta una password per il database (salvala nel tuo gestore di password) e, come **Region**, scegli **Central EU (Frankfurt)**. Così i dati stanno in Europa.
3. Attendi un paio di minuti che il progetto sia pronto.

## 2. Chiudi le registrazioni pubbliche

In **Authentication → Sign In / Providers** (se non lo trovi, cerca "Allow new users to sign up") disattiva **Allow new users to sign up**. Così nessun altro può creare un account.

## 3. Crea il tuo utente

**Authentication → Users → Add user → Create new user**: inserisci la tua email e una password lunga. Spunta **Auto Confirm User**. Questo è l'accesso al backoffice.

## 4. Crea tabelle e sicurezza

Apri **SQL Editor → New query** e, uno alla volta, incolla ed esegui (**Run**) il contenuto di questi file della cartella `supabase`:

1. `schema.sql`: crea le tabelle e le regole di sicurezza.
2. `questionario-esempio.sql`: crea il questionario per l'incontro conoscitivo con gli aspiranti Scrum Master.
3. `rendi-admin.sql`: **prima sostituisci `LA-TUA-EMAIL@esempio.it` con l'email del punto 3**. Abilita il tuo utente al backoffice. Il risultato deve mostrare una riga con la tua email.

## 5. Collega il sito

In **Project Settings → API** (o **API Keys / Data API**) copia:

- **Project URL** (es. `https://abcd1234.supabase.co`);
- la chiave **anon / public** (oppure **publishable**, può iniziare con `sb_publishable_`).

Mandami questi due valori: li inserisco in `src/site.ts` e pubblico. Sono valori pensati per essere pubblici.
**Non mandarmi e non incollare mai** la chiave `service_role` o `secret`: darebbe accesso completo al database.

## 6. Prova

1. Apri `/backoffice` ed entra.
2. Scheda **Inviti**: scegli il questionario, scrivi un nome, **Crea link**.
3. Apri il link in una finestra in incognito, compila e invia.
4. Torna nel backoffice, scheda **Risposte**: la risposta è lì. Riprova ad aprire il link: deve dire che è già stato usato.

## Cose da sapere

- **Piano gratuito:** Supabase mette in pausa i progetti con poca attività per una settimana. I dati non si perdono e si riattiva con **Resume project** dalla dashboard (entro un anno). Entrare nel backoffice almeno una volta a settimana di solito basta; se vuoi evitare del tutto la pausa serve il piano a pagamento.
- **Privacy:** le risposte sono dati personali dei tuoi clienti. La pagina `/privacy-questionari` è una bozza ragionevole (titolare tu, dati in UE, 12 mesi di conservazione, consenso con casella obbligatoria), ma prima di usare i questionari con clienti reali fai controllare il testo da un consulente privacy o dal tuo commercialista. Eventuali dati sensibili (salute ecc.) non vanno chiesti.
- **Cancellare i dati:** dal dettaglio di una risposta, **Elimina**. Per una richiesta di cancellazione di un cliente basta questo.
- **Backup:** il piano gratuito non ha backup automatici. Per le risposte importanti usa **Scarica CSV** dal dettaglio.
- **Modificare un test:** le risposte già inviate conservano le domande com'erano al momento dell'invio, quindi puoi cambiare il test senza rovinare l'archivio.
