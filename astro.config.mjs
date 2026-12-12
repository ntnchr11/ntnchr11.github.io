import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Se il repo si chiama <utente>.github.io lascia base '/'.
// Altrimenti imposta site e base con il nome del repo, es. base: '/mio-sito'.
export default defineConfig({
  site: 'https://ntnchr11.github.io',
  base: '/',
  integrations: [
    sitemap({
      // Pagine riservate o di servizio: fuori dalla sitemap.
      filter: (page) => !/\/(backoffice|compila|privacy-questionari|404)(\/|$)/.test(page),
    }),
  ],
});
