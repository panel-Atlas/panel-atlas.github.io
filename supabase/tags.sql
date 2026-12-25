-- Panel Atlas: tags. Creator tags (up to 8 per series) and reader tag votes.
-- Run once in the Supabase SQL editor, BEFORE the site update goes live.

-- 1. Creator tags
alter table public.titles add column if not exists tags text[] not null default '{}';
alter table public.titles add constraint titles_tags_max check (cardinality(tags) <= 8);

-- 2. Reader tag votes: one row per reader, series and tag
create table public.tag_votes (
  title_id text not null references public.titles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  tag text not null check (char_length(tag) between 2 and 40),
  created_at timestamptz not null default now(),
  primary key (title_id, user_id, tag)
);
alter table public.tag_votes enable row level security;
create policy "tag votes are public" on public.tag_votes for select using (true);
create policy "vote as yourself" on public.tag_votes for insert to authenticated with check (user_id = auth.uid());
create policy "take back your vote, or admin removes" on public.tag_votes for delete to authenticated using (user_id = auth.uid() or public.is_admin());
grant select on public.tag_votes to anon, authenticated;
grant insert, delete on public.tag_votes to authenticated;

-- 3. Rules: level 2+, no own series, public series only, votes per series by level (2:5, 3:10, 4:15, 5:20)
create function public.guard_tag_vote() returns trigger language plpgsql security definer set search_path = public as $$
declare lvl int; allowed int; used int; owner uuid; live boolean;
begin
  select level into lvl from public.profiles where id = new.user_id;
  allowed := case coalesce(lvl, 1) when 2 then 5 when 3 then 10 when 4 then 15 when 5 then 20 else 0 end;
  if allowed = 0 then raise exception 'Reach level 2 to add tags.'; end if;
  select uploaded_by, approved into owner, live from public.titles where id = new.title_id;
  if not coalesce(live, false) then raise exception 'This series is not public.'; end if;
  if owner = new.user_id then raise exception 'You cannot vote on your own series.'; end if;
  select count(*) into used from public.tag_votes where title_id = new.title_id and user_id = new.user_id;
  if used >= allowed then raise exception 'You used all % tag votes on this series.', allowed; end if;
  return new;
end $$;
create trigger tag_votes_guard before insert on public.tag_votes for each row execute function public.guard_tag_vote();

-- 4. Counts per series and tag (what the site reads)
create view public.tag_counts as
  select title_id, tag, count(*)::int as votes from public.tag_votes group by title_id, tag;
-- Run the view with the reader's own rights (fixes the Supabase 'security definer view' warning)
alter view public.tag_counts set (security_invoker = true);
grant select on public.tag_counts to anon, authenticated;
