---
titolo: "Faro: un prototipo costruito con Lovable"
descrizione: "Faro aiuta un Product Manager a leggere i dati di utilizzo di un software e a decidere che cosa sviluppare. L'ho costruito con Lovable, e il caso d'uso è completamente inventato."
stato: in corso
tecnologie: [Lovable, Agente AI, Product analytics, Prioritizzazione RICE, Product discovery]
demo: https://lovable.dev/preview/NtrmXlKSYPCCad6S6zEaUj32z6RaprXI
ordine: 0
---
## Cos'è Faro

Faro è un prototipo interattivo che aiuta un Product Manager ad analizzare i dati di utilizzo di un software. Viene applicato a un caso d'uso completamente inventato: Relay, un software B2B che serve ai team per collaborare mentre lavorano a una singola iniziativa.

Il problema ipotetico che il PM di Relay si trova davanti è questo: molte aziende creano uno spazio di lavoro, ma non arrivano a completare e condividere la prima iniziativa. Per questo l’obiettivo non è far salire le registrazioni: è capire come aiutare i nuovi team a ottenere un primo risultato concreto.

Faro non è collegato a uno strumento di analytics reale, perciò clienti, feedback, eventi e numeri sono dimostrativi. Funzionano davvero, invece, il salvataggio dei dati, i filtri, il calcolo delle priorità e l'analisi dell'agente.

### Le sezioni

Si parte dalla Panoramica, che presenta il problema con tre numeri e un percorso in tre passi. Poi ci sono i Feedback: interviste, ticket di supporto, commenti NPS, note commerciali e test di usabilità, che si possono cercare e filtrare per segmento. L'Analisi mostra un funnel in cinque passaggi, il confronto tra i segmenti e le coorti di retention. Nelle Priorità le opportunità vengono confrontate con il metodo RICE, e si possono cambiare le ipotesi per vedere come si sposta la classifica. Lì c'è anche il registro delle decisioni, dove si annota che cosa farebbe cambiare idea. Il Caso di studio, infine, racconta tutto in breve, dalle prove al test proposto.

Le schermate sono semplificate perché chi le vede per la prima volta possa seguire il ragionamento: in primo piano ci sono il problema, poche prove e il test, mentre i dettagli si aprono solo quando servono. Non è ancora stato verificato con persone esterne se la versione semplificata sia davvero più chiara.

### L'agente AI

L'agente legge i feedback e li riunisce in temi. Per ognuno indica le prove, le ipotesi, un test da fare, quanto sono solide le prove e che cosa potrebbe smentire l'analisi. Serve a fare prima, non a decidere al posto del Product Manager.

Prima di mostrare la sintesi, il sistema controlla che ogni citazione corrisponda a un feedback che esiste davvero, e scarta i temi senza riferimenti validi. Questo controllo non garantisce che l'interpretazione sia giusta, quindi la sintesi va sempre riletta da una persona.

### La decisione e il test

Nel caso di Relay, la decisione a cui arriva Faro è provare una configurazione guidata della prima iniziativa, invece di rifare subito tutto l'onboarding o di sviluppare una funzione più costosa. Il ragionamento è questo: i dati mostrano che molti team si fermano prima di finire la prima iniziativa, i feedback aiutano a capire perché, e un intervento piccolo permette di imparare prima di impegnare molte risorse. È un'ipotesi da verificare, non una soluzione definitiva.

L'ipotesi è che, se si guida il team nella configurazione della prima iniziativa, più aziende la completino e la condividano, senza peggiorare il tempo di configurazione né il coinvolgimento del team. Per misurarlo:

- **Misura principale:** la quota di nuovi spazi che completano la prima iniziativa entro sette giorni.
- **Misura secondaria:** la quota di spazi che la condividono con un'altra persona.
- **Misure di controllo:** il tempo di configurazione, gli inviti e la retention alla prima settimana. Servono a evitare che un miglioramento apparente nasconda un peggioramento in un'altra parte dell'esperienza.

La scelta va riconsiderata se il completamento non migliora di almeno otto punti percentuali, oppure se la ricerca mostra che il vero ostacolo sono i permessi e la sicurezza. La soglia di otto punti è solo un'ipotesi: in un caso reale andrebbe giustificata in base al risultato che ci si aspetta e al numero di utenti disponibili.

Per verificarla davvero, si testerebbe prima il prototipo con alcuni utenti. Se il segnale è promettente e gli utenti sono abbastanza, si passerebbe a un esperimento controllato, che confronta chi vede la nuova esperienza con chi non la vede. Il test non è stato eseguito: è un piano da discutere.

### Chi può modificarlo

Chiunque può consultare Faro. Aggiungere feedback e salvare le priorità, invece, richiede un accesso verificato ed è riservato a me, mentre gli altri account restano in sola lettura.

## Cosa ho fatto io con Lovable

Faro mi ha dato modo di usare Lovable su più fronti, non solo per disegnare delle schermate. Di seguito c'è quello che ho già fatto e quello che mi manca ancora.

### Quello che ho già fatto

- **Un prototipo che funziona davvero.** L'ho costruito perché salvi i dati, filtri i feedback, calcoli le priorità e analizzi i feedback con un agente AI. Non volevo una raccolta di schermate da guardare.
- **Un brief scritto prima di generare.** Ho scritto prima cosa volevo ottenere e solo dopo ho chiesto a Lovable di costruirlo.
- **Prompt specifici.** Ho guidato Lovable con richieste precise, non con indicazioni generiche.
- **Contenuti realistici.** Ho inventato feedback, ticket, commenti e numeri coerenti tra loro e li ho dichiarati dimostrativi, così il caso si legge come uno vero.
- **Dati salvati in un database.** Feedback, opportunità, decisioni e analisi dell'agente restano salvati su Lovable Cloud.
- **Accesso e ruoli.** Ho impostato l'accesso con Google o Lovable. Solo io, con l'indirizzo verificato, posso aggiungere feedback e salvare le priorità. Gli altri account possono solo leggere.
- **Permessi controllati dove contano.** Il permesso non dipende da un pulsante nascosto: lo verificano la funzione sul server e le regole del database.
- **Un agente AI dentro l'app.** L'ho collegato con una funzione sul server, con risposta strutturata e con il controllo che ogni citazione corrisponda a un feedback esistente.
- **Un caso di prodotto completo dentro l'app.** Funnel, segmenti, coorti, priorità con il metodo RICE, registro delle decisioni e un test definito prima di costruire.
- **Prove nel browser e da telefono.** Ho controllato il percorso tra le sezioni, i filtri, i moduli e le pagine principali.
- **Visitatori in sola lettura.** Ho verificato che chi non è autorizzato non può modificare niente e che gli inserimenti non autorizzati vengono rifiutati.

### Quello che mi manca ancora

- **Costruire con più strumenti di Lovable.** Voglio usare la modalità Plan per mappare schermate e casi limite, partire da uno schizzo o da uno screenshot, rifinire con Visual Edits e definire uno stile riutilizzabile. Voglio anche raccogliere i prompt che funzionano in una raccolta da riusare.
- **Provarlo con persone vere.** Voglio pubblicare il prototipo con un link permanente e un pulsante per i feedback, fare un test di usabilità con tre-cinque persone e trasformare i risultati in prompt ordinati per priorità. Voglio anche eseguire il test che ho definito.
- **Completare i permessi.** Devo verificare il salvataggio con il mio account ed estendere i controlli al registro delle decisioni e all'avvio dell'analisi AI.
- **Preparare il passaggio agli sviluppatori.** Devo collegare il progetto a GitHub e scrivere un PRD aggiornato, le user story con i criteri di accettazione e una nota di passaggio.
- **Portarlo online per bene.** Devo fare una QA completa con un registro dei bug, controllare velocità e layout, aggiungere titoli, descrizioni e favicon, collegare un dominio e pubblicarlo anche fuori da Lovable proteggendo i segreti.
- **Misurare con dati reali.** Voglio collegare Mixpanel a Faro per vedere come lo usano i visitatori: quante persone arrivano al Caso di studio, dove si fermano e se provano l'analisi dell'agente. I dati saranno sull'uso di Faro, non su Relay, che resta inventato. Poi voglio fare uno sprint di miglioramento con una raccomandazione basata sulle prove: continuare, cambiare direzione o fermarsi.
- **Usare l'AI su interviste vere**, e definire agenti che gestiscano in autonomia un lavoro ricorrente.

## I limiti

Questi controlli non sono un test di sicurezza completo e Faro non è pronto per la produzione. Non dimostra risultati veri sui clienti né un aumento reale dell'attivazione, e non è collegato a un vero strumento di analytics.
