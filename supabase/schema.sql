-- =====================================================================
-- Questionari per le consulenze: schema database (Supabase / Postgres)
-- Da incollare ed eseguire UNA VOLTA nel "SQL Editor" di Supabase.
-- Si può rieseguire senza danni: usa "if not exists" / "or replace".
-- =====================================================================


-- Chi può usare il backoffice (solo le persone presenti in questa tabella)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- I tipi di test che configuri tu
create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  titolo text not null,
  descrizione text,              -- nota interna, non la vede chi compila
  intro text,                    -- testo mostrato a chi compila, prima delle domande
  attivo boolean not null default true,
  created_at timestamptz not null default now()
);

-- Le domande di ogni test
create table if not exists public.domande (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  ordine int not null default 0,
  sezione text,
  testo text not null,
  aiuto text,
  tipo text not null check (tipo in ('aperta','scelta_singola','scelta_multipla','scala','si_no')),
  opzioni jsonb not null default '[]'::jsonb,
  scala_min int not null default 1,
  scala_max int not null default 5,
  etichetta_min text,
  etichetta_max text,
  obbligatoria boolean not null default false
);
create index if not exists domande_test_idx on public.domande(test_id, ordine);

-- Un link con token monouso per ogni persona
create table if not exists public.inviti (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  token text not null unique,
  destinatario text not null,    -- etichetta per riconoscere la persona (nome o email)
  scade_il timestamptz not null default (now() + interval '30 days'),
  usato_il timestamptz,
  created_at timestamptz not null default now()
);

-- Le risposte archiviate. Conservano una copia delle domande: restano leggibili
-- anche se poi modifichi o elimini il test.
create table if not exists public.risposte (
  id uuid primary key default gen_random_uuid(),
  invito_id uuid unique references public.inviti(id) on delete set null,
  test_id uuid references public.tests(id) on delete set null,
  test_titolo text not null,
  destinatario text,
  nome text,
  domande jsonb not null,
  risposte jsonb not null,
  consenso_il timestamptz not null,
  inviata_il timestamptz not null default now(),
  archiviata boolean not null default false,
  note text
);
create index if not exists risposte_inviata_idx on public.risposte(inviata_il desc);

-- Agenda del percorso a pagamento: appunti riservati, visibili solo a te
create table if not exists public.percorso_incontri (
  id uuid primary key default gen_random_uuid(),
  numero smallint not null unique check (numero between 1 and 9),
  titolo text not null,
  durata_min integer not null default 60,
  obiettivo text,
  questionario_id uuid references public.tests(id) on delete set null,
  scaletta jsonb not null default '[]'::jsonb,   -- [{minuti, titolo, nota}]
  memo text,
  materiali jsonb not null default '[]'::jsonb,  -- [{titolo, url, nota}]
  compiti text,
  aggiornato_il timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Sicurezza: nessuno vede nulla, tranne chi è nella tabella "admins".
-- Chi compila il test non legge le tabelle: usa solo le due funzioni in fondo.
-- ---------------------------------------------------------------------
alter table public.admins   enable row level security;
alter table public.tests    enable row level security;
alter table public.domande  enable row level security;
alter table public.inviti   enable row level security;
alter table public.risposte enable row level security;
alter table public.percorso_incontri enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists admins_self on public.admins;
create policy admins_self on public.admins for select to authenticated using (user_id = auth.uid());

drop policy if exists tests_admin on public.tests;
create policy tests_admin on public.tests for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists domande_admin on public.domande;
create policy domande_admin on public.domande for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists inviti_admin on public.inviti;
create policy inviti_admin on public.inviti for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists percorso_admin on public.percorso_incontri;
create policy percorso_admin on public.percorso_incontri for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists risposte_admin on public.risposte;
create policy risposte_admin on public.risposte for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Funzioni pubbliche per chi apre il link con il token
-- ---------------------------------------------------------------------

-- Restituisce il test collegato al token, se il link è valido, non scaduto e non già usato.
create or replace function public.ottieni_test(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v public.inviti;
  t public.tests;
  d jsonb;
begin
  select * into v from public.inviti where token = p_token;
  if not found then return jsonb_build_object('stato', 'non_valido'); end if;
  if v.usato_il is not null then return jsonb_build_object('stato', 'usato'); end if;
  if v.scade_il < now() then return jsonb_build_object('stato', 'scaduto'); end if;
  select * into t from public.tests where id = v.test_id;
  if not found or not t.attivo then return jsonb_build_object('stato', 'non_valido'); end if;
  select coalesce(jsonb_agg(to_jsonb(q) - 'test_id' order by q.ordine), '[]'::jsonb)
    into d from public.domande q where q.test_id = t.id;
  return jsonb_build_object('stato', 'ok', 'titolo', t.titolo, 'intro', t.intro,
                            'destinatario', v.destinatario, 'domande', d);
end $$;

-- Salva le risposte e brucia il token (monouso).
create or replace function public.invia_risposte(p_token text, p_nome text, p_risposte jsonb, p_consenso boolean)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v public.inviti;
  t public.tests;
  d jsonb;
  q record;
  val jsonb;
begin
  if not coalesce(p_consenso, false) then
    return jsonb_build_object('stato', 'consenso_mancante');
  end if;
  if p_risposte is null or jsonb_typeof(p_risposte) <> 'object' or length(p_risposte::text) > 60000 then
    return jsonb_build_object('stato', 'dati_non_validi');
  end if;

  select * into v from public.inviti where token = p_token for update;
  if not found then return jsonb_build_object('stato', 'non_valido'); end if;
  if v.usato_il is not null then return jsonb_build_object('stato', 'usato'); end if;
  if v.scade_il < now() then return jsonb_build_object('stato', 'scaduto'); end if;
  select * into t from public.tests where id = v.test_id;
  if not found or not t.attivo then return jsonb_build_object('stato', 'non_valido'); end if;

  for q in select * from public.domande where test_id = t.id and obbligatoria loop
    val := p_risposte -> q.id::text;
    if val is null or val = 'null'::jsonb or val = '""'::jsonb or val = '[]'::jsonb then
      return jsonb_build_object('stato', 'mancano_risposte', 'domanda', q.id);
    end if;
  end loop;

  select coalesce(jsonb_agg(to_jsonb(x) - 'test_id' order by x.ordine), '[]'::jsonb)
    into d from public.domande x where x.test_id = t.id;

  insert into public.risposte (invito_id, test_id, test_titolo, destinatario, nome, domande, risposte, consenso_il)
  values (v.id, t.id, t.titolo, v.destinatario, nullif(left(trim(coalesce(p_nome, '')), 200), ''), d, p_risposte, now());

  update public.inviti set usato_il = now() where id = v.id;
  return jsonb_build_object('stato', 'ok');
end $$;

revoke all on function public.ottieni_test(text) from public;
revoke all on function public.invia_risposte(text, text, jsonb, boolean) from public;
grant execute on function public.ottieni_test(text) to anon, authenticated;
grant execute on function public.invia_risposte(text, text, jsonb, boolean) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Permessi per l'API. Valgono qualunque sia l'opzione scelta nella creazione
-- del progetto ("espone automaticamente le nuove tabelle" o no).
-- Chi non è loggato (anon) non ha alcun accesso diretto alle tabelle:
-- può solo chiamare le due funzioni qui sopra.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
revoke all on public.admins, public.tests, public.domande, public.inviti, public.risposte, public.percorso_incontri from anon;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.tests, public.domande, public.inviti, public.risposte, public.percorso_incontri to authenticated;

-- Listino del mentoring: i prezzi non stanno nel repository pubblico, si inseriscono dal backoffice (scheda Listino).
create table if not exists public.listino (
  chiave text primary key,
  valore jsonb not null default '{}'::jsonb,
  aggiornato_il timestamptz not null default now()
);
alter table public.listino enable row level security;
drop policy if exists listino_admin on public.listino;
create policy listino_admin on public.listino for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.listino from anon;
grant select, insert, update, delete on public.listino to authenticated;
