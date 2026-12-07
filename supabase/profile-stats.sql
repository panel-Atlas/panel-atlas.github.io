-- Panel Atlas: reading totals on public profiles (hours read, chapters read, XP).
-- Paste into Supabase: SQL Editor, New query, Run. Run it once.

alter table public.profiles add column read_seconds int not null default 0, add column chapters_read int not null default 0, add column xp int not null default 0;
