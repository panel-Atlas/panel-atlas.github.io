-- Panel Atlas: creators can replace the pages of a chapter. The old pages stay until the site owner approves.
-- Paste all of this into Supabase: SQL Editor, New query, Run. Run it once.

create table public.chapter_changes (chapter_id bigint primary key references public.chapters(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade, pages text[] not null, created_at timestamptz not null default now());
alter table public.chapter_changes enable row level security;
create policy "changes read" on public.chapter_changes for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "changes insert" on public.chapter_changes for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.chapters c join public.titles t on t.id = c.title_id where c.id = chapter_id and t.uploaded_by = auth.uid()));
create policy "changes update" on public.chapter_changes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and exists (select 1 from public.chapters c join public.titles t on t.id = c.title_id where c.id = chapter_id and t.uploaded_by = auth.uid()));
create policy "changes delete" on public.chapter_changes for delete to authenticated using (user_id = auth.uid() or public.is_admin());
grant select, insert, update, delete on public.chapter_changes to authenticated;

-- Only the site owner can change the pages of a chapter that is already live
create function public.guard_chapter_pages() returns trigger language plpgsql as $$ begin if auth.uid() is not null and not public.is_admin() and old.approved and new.pages is distinct from old.pages then new.pages := old.pages; end if; return new; end $$;
create trigger chapters_pages_guard before update on public.chapters for each row execute function public.guard_chapter_pages();
