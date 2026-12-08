-- Lien PayPal modifiable depuis l'admin (clé "paypal_link" dans site_content).
-- Idempotent : peut être exécuté plusieurs fois dans le SQL Editor de Supabase.

create table if not exists public.site_content (
  id text primary key,
  valeur text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- Lecture publique (les textes du site sont affichés aux visiteurs)
drop policy if exists "site_content_lecture_publique" on public.site_content;
create policy "site_content_lecture_publique"
  on public.site_content for select
  using (true);

-- Écriture réservée aux administrateurs authentifiés
-- (l'application écrit via la clé service_role, qui contourne la RLS)
drop policy if exists "site_content_ecriture_admin" on public.site_content;
create policy "site_content_ecriture_admin"
  on public.site_content for all
  to authenticated
  using (true)
  with check (true);

-- Ligne initiale vide (le bouton de don est masqué tant qu'aucun lien n'est renseigné)
insert into public.site_content (id, valeur)
values ('paypal_link', '')
on conflict (id) do nothing;
