-- Run once in a new Supabase project. Never put service-role keys in the app.
create table public.recovery_backups (user_id uuid primary key references auth.users(id) on delete cascade, records jsonb not null check(jsonb_typeof(records)='array' and octet_length(records::text)<1000000), updated_at timestamptz not null default now());
alter table public.recovery_backups enable row level security;
create policy own_backup on public.recovery_backups for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
revoke all on public.recovery_backups from anon;
grant select,insert,update,delete on public.recovery_backups to authenticated;
create table public.owner_roles (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.owner_roles enable row level security;
revoke all on public.owner_roles from anon, authenticated;
create function public.owner_summary() returns jsonb language plpgsql security definer set search_path='' as $$ begin
if not exists(select 1 from public.owner_roles where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
return jsonb_build_object('accounts',(select count(*) from auth.users),'backups',(select count(*) from public.recovery_backups)); end; $$;
revoke all on function public.owner_summary() from public; grant execute on function public.owner_summary() to authenticated;
create function public.delete_my_account() returns void language plpgsql security definer set search_path='' as $$ begin
if auth.uid() is null then raise exception 'Not authorized'; end if;
delete from auth.users where id=auth.uid(); end; $$;
revoke all on function public.delete_my_account() from public; grant execute on function public.delete_my_account() to authenticated;
-- After creating and verifying your own account, run separately with your actual user UUID:
-- insert into public.owner_roles(user_id) values ('YOUR-UUID');
