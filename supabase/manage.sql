-- Panel Atlas: remove and edit your own series and chapters, plus an admin page for the site owner.
-- Paste all of this into Supabase: SQL Editor, New query, Run. Run it once.
-- BEFORE you run it, change YOUR-EMAIL@example.com in the last lines to the email you log in with.

-- 1. Admins (the site owner)
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;
create policy "see own admin row" on public.admins for select to authenticated using (user_id = auth.uid());
grant select on public.admins to authenticated;

create function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to authenticated;

-- 2. Every new chapter waits for approval (chapters that exist now stay live)
alter table public.chapters add column approved boolean not null default true;
alter table public.chapters alter column approved set default false;

drop policy "chapters of approved titles are public" on public.chapters;
create policy "approved chapters are public" on public.chapters for select
  using (approved = true and exists (select 1 from public.titles t where t.id = title_id and t.approved = true));

drop policy "add chapters to own series" on public.chapters;
create policy "add chapters to own series" on public.chapters for insert to authenticated
  with check (approved = false and exists (select 1 from public.titles t where t.id = title_id and t.uploaded_by = auth.uid()));

-- Only an admin can change "approved"
create function public.guard_approved() returns trigger language plpgsql as $$
begin
  if new.approved is distinct from old.approved and not public.is_admin() then
    raise exception 'Only the site owner can approve';
  end if;
  return new;
end $$;
create trigger titles_guard before update on public.titles for each row execute function public.guard_approved();
create trigger chapters_guard before update on public.chapters for each row execute function public.guard_approved();

-- 3. Creators can edit and remove their own series and chapters
create policy "edit own chapters" on public.chapters for update to authenticated
  using (exists (select 1 from public.titles t where t.id = title_id and t.uploaded_by = auth.uid()));
create policy "remove own chapters" on public.chapters for delete to authenticated
  using (exists (select 1 from public.titles t where t.id = title_id and t.uploaded_by = auth.uid()));
create policy "remove own series" on public.titles for delete to authenticated using (uploaded_by = auth.uid());
grant update, delete on public.chapters to authenticated;
grant update, delete on public.titles to authenticated;

create policy "remove own files" on storage.objects for delete to authenticated
  using (bucket_id = 'comics' and (storage.foldername(name))[1] = auth.uid()::text);

-- 4. Admin powers
create policy "admin sees all titles" on public.titles for select to authenticated using (public.is_admin());
create policy "admin edits titles" on public.titles for update to authenticated using (public.is_admin());
create policy "admin removes titles" on public.titles for delete to authenticated using (public.is_admin());
create policy "admin sees all chapters" on public.chapters for select to authenticated using (public.is_admin());
create policy "admin edits chapters" on public.chapters for update to authenticated using (public.is_admin());
create policy "admin removes chapters" on public.chapters for delete to authenticated using (public.is_admin());
create policy "admin removes files" on storage.objects for delete to authenticated
  using (bucket_id = 'comics' and public.is_admin());
create policy "admin reads reports" on public.reports for select to authenticated using (public.is_admin());
create policy "admin reads messages" on public.messages for select to authenticated using (public.is_admin());
grant select on public.reports, public.messages to authenticated;

-- 5. Make yourself the admin (change the email!)
insert into public.admins (user_id) select id from auth.users where email = 'YOUR-EMAIL@example.com';
