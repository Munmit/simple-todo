-- Learning Tracker: topics and steps, each row owned by one Google account.
-- Run once in the Supabase dashboard: SQL Editor > New query > paste > Run.

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

create table public.steps (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  ticked boolean not null default false,
  created_at timestamptz not null default now()
);

create index steps_topic_id_idx on public.steps (topic_id);
create index topics_user_id_idx on public.topics (user_id);
create index steps_user_id_idx on public.steps (user_id);

-- INV-1: each account reads and changes only its own rows. The data service enforces this, not the app.
alter table public.topics enable row level security;
alter table public.steps enable row level security;

create policy "Own topics: select" on public.topics for select to authenticated using (user_id = auth.uid());
create policy "Own topics: insert" on public.topics for insert to authenticated with check (user_id = auth.uid());
create policy "Own topics: update" on public.topics for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Own topics: delete" on public.topics for delete to authenticated using (user_id = auth.uid());

create policy "Own steps: select" on public.steps for select to authenticated using (user_id = auth.uid());
-- A step may only be added to a topic the same account owns.
create policy "Own steps: insert" on public.steps for insert to authenticated with check (
  user_id = auth.uid()
  and exists (select 1 from public.topics t where t.id = topic_id and t.user_id = auth.uid())
);
create policy "Own steps: update" on public.steps for update to authenticated using (user_id = auth.uid()) with check (
  user_id = auth.uid()
  and exists (select 1 from public.topics t where t.id = topic_id and t.user_id = auth.uid())
);
create policy "Own steps: delete" on public.steps for delete to authenticated using (user_id = auth.uid());
