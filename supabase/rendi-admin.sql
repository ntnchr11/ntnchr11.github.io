-- Da eseguire DOPO aver creato il tuo utente in Authentication > Users.
-- Sostituisci l'indirizzo con quello che hai usato per creare l'utente.
insert into public.admins (user_id)
select id from auth.users where email = 'LA-TUA-EMAIL@esempio.it'
on conflict do nothing;

-- Controllo: deve restituire una riga.
select a.user_id, u.email from public.admins a join auth.users u on u.id = a.user_id;
