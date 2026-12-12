import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { site } from '../site';

export const configurato = Boolean(site.supabase.url && site.supabase.anonKey);

let client: SupabaseClient | null = null;

/** Un solo client per pagina. Nel backoffice la sessione resta salvata nel browser. */
export function getClient(persist = true): SupabaseClient | null {
  if (!configurato) return null;
  if (!client) {
    client = createClient(site.supabase.url, site.supabase.anonKey, {
      auth: { persistSession: persist, autoRefreshToken: persist, detectSessionInUrl: false },
    });
  }
  return client;
}

export type Tipo = 'aperta' | 'scelta_singola' | 'scelta_multipla' | 'scala' | 'si_no';

export interface Domanda {
  id: string;
  ordine: number;
  sezione: string | null;
  testo: string;
  aiuto: string | null;
  tipo: Tipo;
  opzioni: string[];
  scala_min: number;
  scala_max: number;
  etichetta_min: string | null;
  etichetta_max: string | null;
  obbligatoria: boolean;
}

export const TIPI: Record<Tipo, string> = {
  aperta: 'Risposta aperta',
  scelta_singola: 'Scelta singola',
  scelta_multipla: 'Scelta multipla',
  scala: 'Scala numerica',
  si_no: 'Sì / No',
};

export type Valore = string | number | string[] | null | undefined;

export function vuoto(v: Valore): boolean {
  return v == null || v === '' || (Array.isArray(v) && v.length === 0);
}

/** Testo leggibile di una risposta, per elenco, stampa e CSV. */
export function risposta_come_testo(d: Domanda, v: Valore): string {
  if (vuoto(v)) return '';
  if (Array.isArray(v)) return v.join('; ');
  if (d.tipo === 'scala') return `${v} su ${d.scala_max}`;
  return String(v);
}
