-- Panel Atlas: level, creator level and a developer badge next to names in reviews.
-- Paste all of this into Supabase: SQL Editor, New query, Run. Run it once.
-- BEFORE you run it, change YOUR-EMAIL@example.com in the last line to the email you log in with.

alter table public.profiles add column level int not null default 1;
alter table public.profiles add column creator_level int not null default 0;
alter table public.profiles add column badge text;

-- Keep the numbers sane, and only an admin can set or change a badge
create function public.guard_profile() returns trigger language plpgsql as $$
begin
  if new.badge is distinct from old.badge and auth.uid() is not null and not public.is_admin() then
    new.badge := old.badge;
  end if;
  new.level := least(5, greatest(1, new.level));
  new.creator_level := least(5, greatest(0, new.creator_level));
  return new;
end $$;
create trigger profiles_guard before update on public.profiles for each row execute function public.guard_profile();

-- Give the site owner the developer badge (change the email, and the word DEV if you like)
update public.profiles set badge = 'DEV' where id in (select id from auth.users where email = 'YOUR-EMAIL@example.com');
