-- Identity hardening, from the adversarial review of the base (session 006).

-- 1. locale: only tags that Intl accepts (language, optional script, optional region)

alter table public.companies drop constraint companies_locale_check;
alter table public.companies add constraint companies_locale_check
  check (locale ~ '^[a-z]{2,3}(-[A-Z][a-z]{3})?(-([A-Z]{2}|[0-9]{3}))?$');

-- 2. membership invariants also hold when a user is deleted outside the rpc (dashboard,
-- admin api, anonymous cleanup): a company without members goes, and the only owner
-- cannot leave other members behind.

create function private.memberships_after_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.companies c where c.id = old.company_id) then
    return null; -- the delete cascades from companies
  end if;
  if not exists (select 1 from public.memberships m where m.company_id = old.company_id) then
    delete from public.companies c where c.id = old.company_id;
  elsif old.role = 'owner' and not exists (
    select 1 from public.memberships m
    where m.company_id = old.company_id and m.role = 'owner'
  ) then
    raise exception 'the only owner cannot leave other members behind' using errcode = 'ST004';
  end if;
  return null;
end;
$$;

revoke execute on function private.memberships_after_delete() from public, anon, authenticated;

create trigger memberships_after_delete
  after delete on public.memberships
  for each row execute function private.memberships_after_delete();

-- 3, 4, 5. create_company: deleted account, anonymous check from the table too, double
-- submit and unconfirmed email. Same signature, so the grants stay.
-- ST006: the email is not confirmed.

create or replace function public.create_company(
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
  v_anonymous boolean;
  v_confirmed timestamptz;
  v_company public.companies;
begin
  if v_user is null then
    raise exception 'there is no session' using errcode = 'ST005';
  end if;

  select u.email, u.is_anonymous, u.email_confirmed_at
  into v_email, v_anonymous, v_confirmed
  from auth.users u
  where u.id = v_user;

  -- a live jwt of a deleted account
  if not found then
    raise exception 'there is no session' using errcode = 'ST005';
  end if;
  if v_anonymous or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'anonymous users cannot create a company' using errcode = 'ST002';
  end if;
  if v_email is null then
    raise exception 'there is no session' using errcode = 'ST005';
  end if;
  if v_confirmed is null then
    raise exception 'confirm your email before creating a company' using errcode = 'ST006';
  end if;
  if exists (select 1 from public.memberships m where m.user_id = v_user) then
    raise exception 'this user already belongs to a company' using errcode = 'ST001';
  end if;

  insert into public.profiles (id, full_name, email)
  values (v_user, btrim(p_full_name), v_email)
  on conflict (id) do update set full_name = excluded.full_name;

  insert into public.companies (name, currency, locale)
  values (btrim(p_name), p_currency, p_locale)
  returning * into v_company;

  -- a concurrent second call fails here (memberships.user_id is the primary key) and the
  -- whole call rolls back, company included
  begin
    insert into public.memberships (user_id, company_id, role)
    values (v_user, v_company.id, 'owner');
  exception when unique_violation then
    raise exception 'this user already belongs to a company' using errcode = 'ST001';
  end;

  return v_company;
end;
$$;

-- 6. default privileges: a future table, sequence or function no longer opens to anon or
-- authenticated by default

alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on functions from anon, authenticated;
alter default privileges for role postgres
  revoke execute on functions from public;
