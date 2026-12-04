-- Return aggregate counts only for clips owned by the caller. All days use UTC.
create or replace function public.creator_daily_views()
returns table(day date, views bigint)
language sql stable security definer set search_path = ''
as $$
    with dates as (
        select (now() at time zone 'UTC')::date - i as day
        from generate_series(0, 13) as i
    ), totals as (
        select e.created_at::date as day, count(*) as views
        from public.views e
        join public.videos v on v.id = e.video_id
        where v.user_id = (select auth.uid())
          and e.created_at >= (select min(day) from dates)
          and e.created_at <= (now() at time zone 'UTC')
        group by e.created_at::date
    )
    select d.day, coalesce(t.views, 0::bigint)
    from dates d left join totals t using (day)
    order by d.day;
$$;
revoke all on function public.creator_daily_views() from public, anon;
grant execute on function public.creator_daily_views() to authenticated;
