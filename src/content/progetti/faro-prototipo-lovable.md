---
titolo: "Faro: un prototipo in Lovable per decidere cosa costruire"
descrizione: "Un prototipo interattivo che ho costruito con Lovable per dimostrare che so usarlo. Aiuta un Product Manager ad analizzare i dati di un software, e il caso d'uso è completamente inventato."
stato: in corso
tecnologie: [Lovable, Agente AI, Product analytics, Prioritizzazione RICE, Product discovery]
demo: https://lovable.dev/preview/NtrmXlKSYPCCad6S6zEaUj32z6RaprXI
ordine: 0
---
Faro è un prototipo interattivo che ho costruito con Lovable. Lo uso per dimostrare che so usare Lovable per creare prototipi funzionanti, da provare e discutere con utenti e team. Durante la costruzione ho lavorato con prompt specifici, e il prototipo si può aprire e usare dal link qui sopra.

## Il caso d'uso

Faro viene applicato a un caso d'uso completamente inventato. Il suo scopo è aiutare un Product Manager ad analizzare i dati di utilizzo di un software fittizio, che ho chiamato Relay. Relay è un software B2B che serve ai team per collaborare mentre lavorano a una singola iniziativa.

Il problema è che molte aziende creano uno spazio di lavoro, ma non arrivano a completare e condividere la prima iniziativa. Per questo l'obiettivo non è far salire le registrazioni: è capire come aiutare i nuovi team a ottenere un primo risultato concreto.

Faro non è collegato a uno strumento di analytics reale, perciò clienti, feedback, eventi e numeri sono dimostrativi. Funzionano davvero, invece, il salvataggio dei dati, i filtri, il calcolo delle priorità e l'analisi dell'agente.

## Cosa c'è dentro

Si parte dalla Panoramica, che presenta il problema con tre numeri e un percorso in tre passi. Poi ci sono i Feedback: interviste, ticket di supporto, commenti NPS, note commerciali e test di usabilità, che si possono cercare e filtrare per segmento. L'Analisi mostra un funnel in cinque passaggi, il confronto tra i segmenti e le coorti di retention. Nelle Priorità le opportunità vengono confrontate con il metodo RICE, e si possono cambiare le ipotesi per vedere come si sposta la classifica. Lì c'è anche il registro delle decisioni, dove scrivo che cosa mi farebbe cambiare idea. Il Caso di studio, infine, racconta tutto in breve, dalle prove al test proposto.

Ho semplificato le schermate perché chi le vede per la prima volta possa seguire il ragionamento: in primo piano ci sono il problema, poche prove e il test, mentre i dettagli si aprono solo quando servono. Non ho ancora verificato con persone esterne se la versione semplificata sia davvero più chiara.

## Cosa ho fatto con Lovable

Faro mi ha dato modo di usare Lovable su più fronti, non solo per disegnare delle schermate. Di seguito c'è quello che ho già fatto e quello che mi manca ancora.

### Costruire il prototipo

- **Un prototipo che funziona davvero.** Faro salva i dati, filtra i feedback, calcola le priorità e analizza i feedback con un agente AI. Non è una raccolta di schermate da guardare.
- **Un brief scritto prima di generare.** Ho scritto prima cosa volevo ottenere e solo dopo ho chiesto a Lovable di costruirlo.
- **Prompt specifici.** Ho guidato Lovable con richieste precise, non con indicazioni generiche.
- **Contenuti realistici.** Feedback, ticket, commenti e numeri sono inventati, ma coerenti tra loro e dichiarati come dimostrativi, così il caso si legge come uno vero.

### Dati, accessi e AI

- **Dati salvati in un database.** Feedback, opportunità, decisioni e analisi dell'agente restano salvati su Lovable Cloud.
- **Accesso e ruoli.** Si entra con Google o Lovable. Solo io, con l'indirizzo verificato, posso aggiungere feedback e salvare le priorità. Gli altri account possono solo leggere.
- **Permessi controllati dove contano.** Il permesso non dipende da un pulsante nascosto: lo verificano la funzione sul server e le regole del database.
- **Un agente AI dentro l'app.** Riunisce i feedback in temi e per ognuno indica prove, ipotesi, test e rischi. Prima di mostrare la sintesi, il sistema controlla che ogni citazione corrisponda a un feedback esistente. La sintesi va comunque riletta da una persona.

### Verifiche

- **Prove nel browser e da telefono.** Ho controllato il percorso tra le sezioni, i filtri, i moduli e le pagine principali.
- **Visitatori in sola lettura.** Ho verificato che chi non è autorizzato non può modificare niente e che gli inserimenti non autorizzati vengono rifiutati.

### Dati e decisioni di prodotto

- **Funnel, segmenti e coorti.** Le schermate di analisi li mostrano, con dati dimostrativi, e mi servono per arrivare a una priorità con il metodo RICE.
- **Una decisione con il suo criterio di revisione.** Il registro delle decisioni dice anche che cosa mi farebbe cambiare idea.
- **Un test definito prima di costruire.** Ho scritto la metrica principale, i controlli e le condizioni per rivedere la scelta. Il test non è ancora stato eseguito.

### Cosa mi manca ancora

- **Costruire con più strumenti di Lovable.** Voglio usare la modalità Plan per mappare schermate e casi limite, partire da uno schizzo o da uno screenshot, rifinire con Visual Edits e definire uno stile riutilizzabile. Voglio anche raccogliere i prompt che funzionano in una raccolta da riusare.
- **Provarlo con persone vere.** Voglio pubblicare il prototipo con un link permanente e un pulsante per i feedback, fare un test di usabilità con tre-cinque persone e trasformare i risultati in prompt ordinati per priorità. Voglio anche eseguire il test che ho definito.
- **Completare i permessi.** Devo verificare il salvataggio con il mio account ed estendere i controlli al registro delle decisioni e all'avvio dell'analisi AI.
- **Preparare il passaggio agli sviluppatori.** Devo collegare il progetto a GitHub e scrivere un PRD aggiornato, le user story con i criteri di accettazione e una nota di passaggio.
- **Portarlo online per bene.** Devo fare una QA completa con un registro dei bug, controllare velocità e layout, aggiungere titoli, descrizioni e favicon, collegare un dominio e pubblicarlo anche fuori da Lovable proteggendo i segreti.
- **Misurare con dati reali.** Voglio collegare un vero strumento di analytics e fare uno sprint di miglioramento con una raccomandazione basata sulle prove: continuare, cambiare direzione o fermarsi.
- **Usare l'AI su interviste vere**, e definire agenti che gestiscano in autonomia un lavoro ricorrente.

## L'agente AI

L'agente legge i feedback e li riunisce in temi. Per ognuno indica le prove, le ipotesi, un test da fare, quanto sono solide le prove e che cosa potrebbe smentire l'analisi. Mi serve per fare prima, non per decidere al posto mio.

Prima di mostrare la sintesi, il sistema controlla che ogni citazione corrisponda a un feedback che esiste davvero, e scarta i temi senza riferimenti validi. Questo controllo non garantisce che l'interpretazione sia giusta, quindi la sintesi va sempre riletta da una persona.

## Il test che propongo

Nel caso, invece di rifare subito tutto l'onboarding, propongo di provare una configurazione guidata della prima iniziativa. Misuro la quota di nuovi spazi che completa la prima iniziativa entro sette giorni. Guardo anche il tempo di configurazione, gli inviti e la retention alla prima settimana, per non ottenere un miglioramento solo apparente a scapito di un'altra parte dell'esperienza.

Rivedrei la scelta se il completamento non salisse di almeno otto punti percentuali, o se la ricerca mostrasse che il vero ostacolo sono i permessi e la sicurezza. La soglia degli otto punti è un'ipotesi, che in un caso reale andrebbe giustificata. Il test non è stato eseguito: è un piano da discutere.

## Accessi, verifiche e limiti

Per ora chiunque può consultare Faro, mentre le modifiche sono riservate a me: aggiungere feedback e salvare le priorità richiede un accesso verificato, e gli altri account restano in sola lettura. Il permesso viene controllato sia dalla funzione sul server sia dalle regole del database, e non soltanto nascondendo i pulsanti.

Tutto questo è descritto nel documento di progetto, che ho scritto e che è arrivato alla versione 3, insieme alle verifiche effettuate e ai limiti ancora aperti. Ho controllato nel browser il percorso tra le sezioni, i filtri, gli approfondimenti e i moduli, anche da telefono. Ho controllato anche che i visitatori possano solo leggere e che gli inserimenti fatti senza permesso vengano rifiutati.

Restano aperti il salvataggio con il mio account, che devo ancora provare dopo il primo accesso, e la verifica con persone esterne. Questi controlli non sono un test di sicurezza completo, e Faro non è pronto per la produzione.

Faro non dimostra risultati veri sui clienti, un aumento reale dell'attivazione o anni di esperienza professionale. Non è collegato a un vero strumento di analytics e non è pronto per la produzione.
