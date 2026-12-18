-- Panel Atlas: lets the admin delete reports.
-- Paste all of this into Supabase: SQL Editor, New query, Run. Run it once.

create policy "admin removes reports" on public.reports for delete to authenticated using (public.is_admin());
grant delete on public.reports to authenticated;
