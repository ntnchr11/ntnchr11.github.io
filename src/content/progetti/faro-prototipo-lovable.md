---
titolo: "Faro: un prototipo in Lovable per decidere cosa costruire"
descrizione: "Un prototipo interattivo costruito con Lovable che simula il lavoro di una Product Manager: dal problema alle prove, fino a un test da misurare. Il caso e i dati sono inventati."
stato: in corso
tecnologie: [Lovable, Agente AI, Product analytics, Prioritizzazione RICE, Product discovery]
demo: https://lovable.dev/preview/NtrmXlKSYPCCad6S6zEaUj32z6RaprXI
ordine: 4
---
Faro è un prototipo interattivo che ho costruito con Lovable. Simula il lavoro di una Product Manager: parte da un problema, raccoglie prove, legge i dati, usa un agente AI in modo controllato, sceglie una priorità e definisce come verificare se la scelta era giusta.

L'ho fatto per due motivi. Volevo dimostrare che so usare Lovable per realizzare prototipi interattivi e funzionanti, da discutere e testare con utenti e team. E volevo avere qualcosa di concreto da portare in una conversazione sul mio modo di prendere decisioni di prodotto.

## Il caso

Il caso riguarda Relay, un software B2B inventato che aiuta i team a collaborare. Molte aziende creano uno spazio di lavoro, ma non arrivano a completare e condividere il primo progetto. L'obiettivo non è far crescere le registrazioni: è capire come aiutare i nuovi team a ottenere un primo risultato concreto.

Faro non è Relay e non è collegato a uno strumento di analytics reale. Clienti, feedback, eventi e numeri sono dimostrativi. Funzionano davvero, invece, il salvataggio dei dati, i filtri, il calcolo delle priorità e l'analisi dell'agente.

## Come è fatto

Le sezioni sono cinque.

- **Panoramica:** il problema, tre numeri e un percorso in tre passi.
- **Feedback:** interviste, ticket di supporto, commenti NPS, note commerciali e test di usabilità, con ricerca e filtri per segmento. Qui lavora l'agente AI.
- **Analisi:** un funnel in cinque passaggi, il confronto tra segmenti e le coorti di retention.
- **Priorità:** le opportunità confrontate con il metodo RICE, con ipotesi che si possono modificare, e un registro delle decisioni dove scrivo anche che cosa mi farebbe cambiare idea.
- **Caso di studio:** la storia in breve, dalle prove al test proposto.

Ho semplificato le schermate perché il ragionamento fosse facile da seguire per chi le vede la prima volta. In primo piano ci sono il problema, poche prove e il test, mentre i dettagli si aprono quando servono. Non ho ancora verificato con persone esterne che la versione semplificata sia davvero più chiara.

## L'agente AI

L'agente legge i feedback e restituisce una sintesi strutturata: temi, prove collegate, ipotesi, un test da fare, un livello di confidenza e i rischi che potrebbero smentire l'analisi. Non decide al posto mio, ma accelera la sintesi.

Il sistema controlla che le citazioni corrispondano a feedback che esistono davvero e scarta i temi senza riferimenti validi. Questo non basta a garantire che l'interpretazione sia giusta, quindi la revisione umana resta necessaria.

## La decisione proposta

Nel caso propongo di provare una configurazione guidata del primo progetto, invece di rifare subito tutto l'onboarding. La metrica principale è la quota di nuovi spazi che completa il primo progetto entro sette giorni. Come controllo guardo il tempo di configurazione, gli inviti e la retention alla prima settimana.

Rivedrei la scelta se il completamento non migliorasse di almeno otto punti percentuali. È una soglia illustrativa, che in un caso reale andrebbe giustificata. Il test non è stato eseguito: è un piano da discutere.

## Accessi

La consultazione è pubblica. Aggiungere feedback e salvare le priorità posso farlo solo io, dopo un accesso verificato, mentre gli altri account restano in sola lettura. Il permesso è controllato sia dalla funzione sul server sia dalle regole del database, e non soltanto nascondendo i pulsanti.

## Cosa dimostra e cosa no

Faro mostra come lavoro: parto dal problema, incrocio dati e feedback, uso l'AI con dei controlli, discuto le priorità e preparo la misurazione. Non dimostra risultati reali sui clienti, né anni di esperienza, e non è pronto per la produzione.
