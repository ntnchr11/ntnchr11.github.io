# Sito personale

Sito statico in [Astro](https://astro.build), pubblicato su GitHub Pages.

## Diritti
© Chiara Antonucci. Tutti i diritti riservati su testi, immagini e fotografie di questo sito. Il repository è pubblico per trasparenza, ma senza licenza di riuso: nulla può essere copiato o ridistribuito senza permesso.

## Questionari e backoffice

Sezione privata (`/backoffice`) per creare test, generare link con token monouso e leggere le risposte per singola persona. Richiede un database Supabase; finché `src/site.ts` non contiene `supabase.url` e `supabase.anonKey`, `/backoffice` e `/compila` mostrano un avviso e non funzionano. Gli script SQL sono in `supabase/`.
