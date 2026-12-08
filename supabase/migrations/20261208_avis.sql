-- Avis des visiteurs, modérés depuis l'admin.
-- Idempotent : peut être exécuté plusieurs fois dans le SQL Editor de Supabase.

create extension if not exists pgcrypto;

create table if not exists public.avis (
  id uuid primary key default gen_random_uuid(),
  prenom text not null check (char_length(prenom) between 1 and 60),
  nom text not null check (char_length(nom) between 1 and 60),
  contenu text not null check (char_length(contenu) between 5 and 1000),
  note smallint check (note between 1 and 5),
  statut text not null default 'en_attente'
    check (statut in ('en_attente', 'publie', 'masque')),
  created_at timestamptz not null default now()
);

create index if not exists avis_statut_created_idx
  on public.avis (statut, created_at desc);

alter table public.avis enable row level security;

-- Lecture publique : uniquement les avis publiés
drop policy if exists "avis_lecture_publique" on public.avis;
create policy "avis_lecture_publique"
  on public.avis for select
  using (statut = 'publie');

-- Les administrateurs authentifiés voient et modèrent tout
drop policy if exists "avis_admin" on public.avis;
create policy "avis_admin"
  on public.avis for all
  to authenticated
  using (true)
  with check (true);

-- Aucune policy d'insertion publique : les avis sont enregistrés par
-- l'action serveur (clé service_role, qui contourne la RLS) avec statut 'en_attente'.
