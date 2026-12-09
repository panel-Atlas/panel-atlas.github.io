-- Panel Atlas: visitors and views split into "without login" and "with login", plus the numbers for the admin graphs.
-- Paste this whole file into Supabase: SQL Editor, New query, Run. Run it once, after stats.sql and views.sql.

alter table public.site_visits add column visits_in int not null default 0;

drop function public.add_visit();
create function public.add_visit(signed boolean default false) returns void language sql security definer set search_path = public as $$
  insert into public.site_visits (day, visits, visits_in)
  values ((now() at time zone 'Asia/Kolkata')::date, case when signed then 0 else 1 end, case when signed then 1 else 0 end)
  on conflict (day) do update set
    visits = site_visits.visits + case when signed then 0 else 1 end,
    visits_in = site_visits.visits_in + case when signed then 1 else 0 end;
$$;
grant execute on function public.add_visit(boolean) to anon, authenticated;

create table public.site_view_days (day date primary key, views int not null default 0, views_in int not null default 0);
alter table public.site_view_days enable row level security;
create policy "admin reads view days" on public.site_view_days for select to authenticated using (public.is_admin());

drop function public.add_view(text);
create function public.add_view(t text, signed boolean default false) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.titles set views = views + 1 where id = t and approved = true;
  if found then
    insert into public.site_view_days (day, views, views_in)
    values ((now() at time zone 'Asia/Kolkata')::date, case when signed then 0 else 1 end, case when signed then 1 else 0 end)
    on conflict (day) do update set
      views = site_view_days.views + case when signed then 0 else 1 end,
      views_in = site_view_days.views_in + case when signed then 1 else 0 end;
  end if;
end $$;
grant execute on function public.add_view(text, boolean) to anon, authenticated;

create function public.admin_stats2() returns json language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return json_build_object(
    'visit_days', (select coalesce(json_agg(json_build_object('d', day, 'o', visits, 'i', visits_in) order by day), '[]'::json) from public.site_visits),
    'view_days', (select coalesce(json_agg(json_build_object('d', day, 'o', views, 'i', views_in) order by day), '[]'::json) from public.site_view_days),
    'views_total', (select coalesce(sum(views), 0) from public.titles),
    'account_days', (select coalesce(json_agg(x order by x.d), '[]'::json) from (select (created_at at time zone 'Asia/Kolkata')::date as d, count(*) as n from auth.users group by 1) x),
    'review_days', (select coalesce(json_agg(x order by x.d), '[]'::json) from (select (created_at at time zone 'Asia/Kolkata')::date as d, count(*) as n from public.reviews group by 1) x),
    'report_days', (select coalesce(json_agg(x order by x.d), '[]'::json) from (select (created_at at time zone 'Asia/Kolkata')::date as d, count(*) as n from public.reports group by 1) x),
    'message_days', (select coalesce(json_agg(x order by x.d), '[]'::json) from (select (created_at at time zone 'Asia/Kolkata')::date as d, count(*) as n from public.messages group by 1) x),
    'top_series', (select coalesce(json_agg(json_build_object('name', name, 'views', views) order by views desc), '[]'::json) from (select name, views from public.titles where approved order by views desc limit 10) t)
  );
end $$;
grant execute on function public.admin_stats2() to authenticated;
