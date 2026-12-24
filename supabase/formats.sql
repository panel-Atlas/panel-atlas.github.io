-- Format list for each series (Full Color, Black & White, Long Strip, 4-koma, Adaptation, Anthology).
-- Run once in the Supabase SQL editor, BEFORE the site update goes live.
alter table public.titles add column if not exists formats text[] not null default '{}';

-- Move the two old "genres" that are really formats
update public.titles
set formats = array(select g from unnest(genres) g where g in ('Full Color', '4-koma')),
    genres  = array(select g from unnest(genres) g where g not in ('Full Color', '4-koma'))
where genres && array['Full Color', '4-koma'];
