-- Panel Atlas: messages from the site owner to a creator (for example, why a series was rejected).
-- Paste all of this into Supabase: SQL Editor, New query, Run. Run it once.

create table public.notices (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 600),
  created_at timestamptz not null default now()
);
alter table public.notices enable row level security;

-- A creator can read and delete only their own notices
create policy "notices read own" on public.notices for select to authenticated using (user_id = auth.uid());
create policy "notices delete own" on public.notices for delete to authenticated using (user_id = auth.uid());
-- Only an admin can send one
create policy "notices admin insert" on public.notices for insert to authenticated with check (public.is_admin());
