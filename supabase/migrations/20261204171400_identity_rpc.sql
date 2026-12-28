-- Identity rpc: the only way to create a company or to delete a company or an account.
-- Own sqlstates (errors.ts translates them): ST001 already has a company, ST002 anonymous,
-- ST003 not an owner, ST004 only owner with members, ST005 no session.

create function public.create_company(
  p_name text,
  p_currency text,
  p_locale text,
  p_full_name text
)
returns public.companies
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_email text;
  v_company public.companies;
begin
  if v_user is null then
    raise exception 'there is no session' using errcode = 'ST005';
  end if;
  if coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'anonymous users cannot create a company' using errcode = 'ST002';
  end if;
  if exists (select 1 from public.memberships m where m.user_id = v_user) then
    raise exception 'this user already belongs to a company' using errcode = 'ST001';
  end if;

  select u.email into v_email from auth.users u where u.id = v_user;

  insert into public.profiles (id, full_name, email)
  values (v_user, btrim(p_full_name), v_email)
  on conflict (id) do update set full_name = excluded.full_name;

  insert into public.companies (name, currency, locale)
  values (btrim(p_name), p_currency, p_locale)
  returning * into v_company;

  -- a concurrent second call fails here (memberships.user_id is the primary key) and the
  -- whole call rolls back, company included
  insert into public.memberships (user_id, company_id, role)
  values (v_user, v_company.id, 'owner');

  return v_company;
end;
$$;

create function public.delete_company()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_company uuid;
begin
  if v_user is null then
    raise exception 'there is no session' using errcode = 'ST005';
  end if;

  select m.company_id into v_company
  from public.memberships m
  where m.user_id = v_user
    and m.role = 'owner';

  if v_company is null then
    raise exception 'only an owner can delete the company' using errcode = 'ST003';
  end if;

  -- the cascade takes every membership and permission of the company
  delete from public.companies c where c.id = v_company;
end;
$$;

create function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_company uuid;
  v_role text;
begin
  if v_user is null then
    raise exception 'there is no session' using errcode = 'ST005';
  end if;

  select m.company_id, m.role into v_company, v_role
  from public.memberships m
  where m.user_id = v_user;

  if v_role = 'owner' then
    -- lock the company so two owners leaving at once cannot both see the other one stay
    perform 1 from public.companies c where c.id = v_company for update;

    if not exists (
      select 1 from public.memberships m
      where m.company_id = v_company and m.user_id <> v_user
    ) then
      delete from public.companies c where c.id = v_company;
    elsif not exists (
      select 1 from public.memberships m
      where m.company_id = v_company and m.user_id <> v_user and m.role = 'owner'
    ) then
      raise exception 'the only owner cannot leave other members behind'
        using errcode = 'ST004';
    end if;
  end if;

  -- the cascade takes the profile, the membership and the permissions
  delete from auth.users u where u.id = v_user;
end;
$$;

revoke execute on function public.create_company(text, text, text, text), public.delete_company(),
  public.delete_account() from public, anon;
grant execute on function public.create_company(text, text, text, text), public.delete_company(),
  public.delete_account() to authenticated;
