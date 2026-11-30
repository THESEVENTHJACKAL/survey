-- AppVision · API support: idempotency keys + public idea search RPC

alter table public.ideas add column if not exists idempotency_key uuid;
create unique index if not exists ideas_idempotency_key_idx
  on public.ideas (user_id, idempotency_key)
  where idempotency_key is not null;

alter table public.votes add column if not exists idempotency_key uuid;
create unique index if not exists votes_idempotency_key_idx
  on public.votes (user_id, idempotency_key)
  where idempotency_key is not null;

-- Single RPC for the public directory: search, filter, sort and total count.
create or replace function public.search_ideas(
  p_q text default null,
  p_category text default null,
  p_platform text default null,
  p_sort text default 'newest',
  p_limit integer default 20,
  p_offset integer default 0
)
returns table (
  id uuid,
  app_name text,
  short_summary text,
  category_name text,
  created_at timestamptz,
  vote_count bigint,
  total_count bigint
)
language sql stable security definer set search_path = public
as $$
  select i.id,
         i.app_name,
         i.short_summary,
         c.name,
         i.created_at,
         (select count(*) from public.votes v where v.idea_id = i.id)::bigint,
         count(*) over ()::bigint
  from public.ideas i
  join public.categories c on c.id = i.category_id
  where i.status = 'approved'
    and (p_q is null or p_q = '' or i.app_name ilike '%' || p_q || '%' or i.short_summary ilike '%' || p_q || '%')
    and (p_category is null or p_category = '' or c.name = p_category)
    and (
      p_platform is null or p_platform = ''
      or (case p_platform when 'Multiple platforms' then 'multiple' else lower(p_platform) end) = any(i.platform_preferences)
    )
  order by
    case when p_sort = 'most_voted' then (select count(*) from public.votes v where v.idea_id = i.id) end desc nulls last,
    i.created_at desc
  limit least(greatest(p_limit, 1), 20)
  offset greatest(p_offset, 0);
$$;

create or replace function public.search_ideas_count(
  p_q text default null,
  p_category text default null,
  p_platform text default null
)
returns bigint
language sql stable security definer set search_path = public
as $$
  select count(*)::bigint
  from public.ideas i
  join public.categories c on c.id = i.category_id
  where i.status = 'approved'
    and (p_q is null or p_q = '' or i.app_name ilike '%' || p_q || '%' or i.short_summary ilike '%' || p_q || '%')
    and (p_category is null or p_category = '' or c.name = p_category)
    and (
      p_platform is null or p_platform = ''
      or (case p_platform when 'Multiple platforms' then 'multiple' else lower(p_platform) end) = any(i.platform_preferences)
    );
$$;

comment on function public.search_ideas(text, text, text, text, integer, integer) is
  'Public approved-idea directory. "trending" deliberately falls back to newest.';

grant execute on function public.search_ideas(text, text, text, text, integer, integer) to anon, authenticated;
grant execute on function public.search_ideas_count(text, text, text) to anon, authenticated;
