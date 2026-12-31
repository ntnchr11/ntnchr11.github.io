---
titolo: "Faro: un prototipo in Lovable per decidere cosa costruire"
descrizione: "Un prototipo interattivo che ho costruito con Lovable per aiutare un Product Manager ad analizzare i dati di utilizzo di un software. Il caso d'uso è completamente inventato."
stato: in corso
tecnologie: [Lovable, Agente AI, Product analytics, Prioritizzazione RICE, Product discovery]
demo: https://lovable.dev/preview/NtrmXlKSYPCCad6S6zEaUj32z6RaprXI
ordine: 0
---
Faro è un prototipo interattivo che ho costruito con Lovable per mostrare come ragiono quando devo prendere una decisione di prodotto. Parte da un problema e raccoglie prove, legge i dati e usa un agente AI per sintetizzare i feedback. Poi confronta le priorità e arriva a un test, dopo aver stabilito come capire se la scelta era giusta.

L'ho fatto per due ragioni. Volevo dimostrare che so usare Lovable per creare prototipi interattivi e funzionanti, da discutere e provare con utenti e team, e per questo, durante la costruzione, ho lavorato con prompt specifici. E volevo avere qualcosa di concreto con cui spiegare il mio modo di lavorare.

## Il caso d'uso

Faro viene applicato a un caso d'uso completamente inventato. Il suo scopo è aiutare un Product Manager ad analizzare i dati di utilizzo di un software fittizio, che ho chiamato Relay. Relay è un software B2B che serve ai team per collaborare mentre lavorano a una singola iniziativa.

Il problema è che molte aziende creano uno spazio di lavoro, ma non arrivano a completare e condividere la prima iniziativa. Per questo l'obiettivo non è far salire le registrazioni: è capire come aiutare i nuovi team a ottenere un primo risultato concreto.

Faro non è collegato a uno strumento di analytics reale, perciò clienti, feedback, eventi e numeri sono dimostrativi. Funzionano davvero, invece, il salvataggio dei dati, i filtri, il calcolo delle priorità e l'analisi dell'agente.

## Cosa c'è dentro

Si parte dalla Panoramica, che presenta il problema con tre numeri e un percorso in tre passi. Poi ci sono i Feedback: interviste, ticket di supporto, commenti NPS, note commerciali e test di usabilità, che si possono cercare e filtrare per segmento. L'Analisi mostra un funnel in cinque passaggi, il confronto tra i segmenti e le coorti di retention. Nelle Priorità le opportunità vengono confrontate con il metodo RICE, e si possono cambiare le ipotesi per vedere come si sposta la classifica. Lì c'è anche il registro delle decisioni, dove scrivo che cosa mi farebbe cambiare idea. Il Caso di studio, infine, racconta tutto in breve, dalle prove al test proposto.

Ho semplificato le schermate perché chi le vede per la prima volta possa seguire il ragionamento: in primo piano ci sono il problema, poche prove e il test, mentre i dettagli si aprono solo quando servono. Non ho ancora verificato con persone esterne se la versione semplificata sia davvero più chiara.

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

Faro mostra come lavoro: parto dal problema, metto insieme dati e feedback, uso l'AI con dei controlli, discuto le priorità e preparo la misurazione. Non dimostra risultati veri sui clienti né anni di esperienza.
