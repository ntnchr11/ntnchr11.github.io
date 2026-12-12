// Unico punto da modificare per i tuoi dati base.
export const site = {
  nome: 'Chiara Antonucci',
  ruolo: 'Senior Scrum Master · Organizational Facilitator',
  tagline: 'Senior Scrum Master, con una conoscenza approfondita di Lean e Agile e un approccio orientato al prodotto e ai dati. Aiuto team e leadership ad allinearsi su valore e obiettivi misurabili.',
  // Endpoint del form contatti (Formspree). Vedi README: sezione 'Form contatti'.
  formEndpoint: 'https://formspree.io/f/xeaawlno',
  // Questionari per le consulenze (Supabase). Vedi supabase/GUIDA.md. Sono valori pubblici per progetto.
  supabase: { url: '', anonKey: '' },
  github: 'https://github.com/ntnchr11',
  linkedin: 'https://www.linkedin.com/in/chiaraantonucci',
};

export const nav = [
  { href: '/percorso', label: 'Percorso' },
  { href: '/competenze', label: 'Competenze' },
  { href: '/progetti', label: 'Progetti' },
  { href: '/mentoring', label: 'Mentoring' },
  { href: '/passioni', label: 'Passioni' },
  { href: '/laboratorio', label: 'Laboratorio' },
  { href: '/contatti', label: 'Contatti' },
];
