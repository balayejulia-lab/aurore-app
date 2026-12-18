-- Aurore : à coller une seule fois dans Supabase > SQL Editor > New query, puis "Run".

-- Les données de chaque compte (une ligne par personne).
create table if not exists public.donnees (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.donnees enable row level security;

-- Chacun ne voit et ne modifie que ses propres données.
drop policy if exists "lire mes donnees" on public.donnees;
drop policy if exists "creer mes donnees" on public.donnees;
drop policy if exists "modifier mes donnees" on public.donnees;
create policy "lire mes donnees" on public.donnees for select to authenticated using ((select auth.uid()) = user_id);
create policy "creer mes donnees" on public.donnees for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "modifier mes donnees" on public.donnees for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update on public.donnees to authenticated;

-- Bouton « Supprimer mon compte » : efface le compte et (par cascade) toutes ses données.
create or replace function public.supprimer_mon_compte()
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from auth.users where id = auth.uid();
end; $$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
