-- Panel Atlas: "AI generated?" label on each series (yes, mix or no).
-- Paste all of this into Supabase: SQL Editor, New query, Run. Run it once.
-- Series that exist now are marked "no". Change a series later in the Table Editor if needed.

alter table public.titles add column ai text not null default 'no' check (ai in ('yes', 'mix', 'no'));
