-- Panel Atlas: news (changelogs, giveaways, announcements) that the site owner posts and everyone can read.
-- Paste all of this into Supabase: SQL Editor, New query, Run. Run it once.

create table public.news (
  id bigint generated always as identity primary key,
  category text not null check (category in ('Changelog', 'Giveaway', 'Announcement')),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 6000),
  created_at timestamptz not null default now()
);
alter table public.news enable row level security;

create policy "news is public" on public.news for select using (true);
create policy "admin adds news" on public.news for insert to authenticated with check (public.is_admin());
create policy "admin removes news" on public.news for delete to authenticated using (public.is_admin());

grant select on public.news to anon, authenticated;
grant insert, delete on public.news to authenticated;
