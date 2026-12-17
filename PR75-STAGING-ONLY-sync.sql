-- V75 staging-only sync candidate. DO NOT run in production or a live project.
-- Review V67 schema and test with fictional records. Default disabled; no grants
-- or accounts seeded. All ordinary sync requires existing verified-adult/current
-- base-agreement/non-suspended checks plus separately reviewed NY staging grant.
begin;
do $preflight$
begin
 if to_regnamespace('pocketresolve_sync') is not null
 or to_regprocedure('pocketresolve_security.can_use_cloud()') is null
 or to_regprocedure('pocketresolve_security.current_terms()') is null
 or to_regprocedure('pocketresolve_security.current_privacy()') is null
 or to_regprocedure('public.pr_delete_my_account()') is null then
  raise exception 'Stop: unexpected staging baseline or sync already installed';
 end if;
 if pocketresolve_security.current_terms() <> '2026.12.17-3'
 or pocketresolve_security.current_privacy() <> '2026.12.17-3'
 or pocketresolve_security.terms_hash() <> '3197a51c9af216a46e47761fe619d84eae6c8353ba0d601d28a0cb801a03151a'
 or pocketresolve_security.privacy_hash() <> '517bc9d2bdd9c3957e7f387cc521caa89558abcfd903959028fbc2a7a6b6474a' then
  raise exception 'Stop: base legal release differs';
 end if;
end $preflight$;
create schema pocketresolve_sync;
revoke all on schema pocketresolve_sync from public,anon,authenticated;
create table pocketresolve_sync.controls(
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false
);
insert into pocketresolve_sync.controls(singleton) values(true);
create table pocketresolve_sync.grants(
 user_id uuid primary key references auth.users(id) on delete cascade,
 country text not null check(country='US'),
 subdivision text not null check(subdivision='US-NY'),
 manual_region_review_at timestamptz not null,
 expires_at timestamptz not null,
 legacy_reconciled boolean not null default false,
 fictional_data_only boolean not null default true check(fictional_data_only)
);
create table pocketresolve_sync.receipts(
 user_id uuid primary key references auth.users(id) on delete cascade,
 regional_version text not null,
 regional_sha text not null,
 sync_version text not null,
 sync_sha text not null,
 accepted_at timestamptz not null default pg_catalog.clock_timestamp()
);
create table pocketresolve_sync.workspaces(
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('recovery','watchlist','billplan','budget','plan')),
 revision bigint not null default 0 check(revision between 0 and 9007199254740990),
 items jsonb not null default '[]'::jsonb check(jsonb_typeof(items)='array'),
 updated_at timestamptz not null default pg_catalog.clock_timestamp(),
 primary key(user_id,kind)
);
create table pocketresolve_sync.mutations(
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null,
 mutation_id uuid not null,
 expected_revision bigint not null,
 content_hash bytea not null,
 committed_revision bigint not null,
 created_at timestamptz not null default pg_catalog.clock_timestamp(),
 primary key(user_id,kind,mutation_id),
 foreign key(user_id,kind) references pocketresolve_sync.workspaces(user_id,kind) on delete cascade
);
alter table pocketresolve_sync.controls enable row level security;
alter table pocketresolve_sync.grants enable row level security;
alter table pocketresolve_sync.receipts enable row level security;
alter table pocketresolve_sync.workspaces enable row level security;
alter table pocketresolve_sync.mutations enable row level security;
revoke all on all tables in schema pocketresolve_sync from public,anon,authenticated;
-- All internal functions are explicitly qualified and only the approved RPCs are exposed.
create function pocketresolve_sync.is_enabled() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select enabled from pocketresolve_sync.controls where singleton),false)
$$;
create function pocketresolve_sync.eligible() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and pocketresolve_sync.is_enabled()
 and pocketresolve_security.can_use_cloud()
 and exists(select 1 from pocketresolve_sync.grants g where g.user_id=auth.uid()
 and g.country='US' and g.subdivision='US-NY' and g.legacy_reconciled and g.fictional_data_only
 and g.manual_region_review_at<=pg_catalog.now() and g.expires_at>pg_catalog.now())
$$;
create function pocketresolve_sync.has_receipt() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from pocketresolve_sync.receipts r where r.user_id=auth.uid()
 and r.regional_version='NY-preview-2026.12.17-1'
 and r.regional_sha='a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc'
 and r.sync_version='PR-sync-staging-2026.12.17-1'
 and r.sync_sha='0dd88c8147694164cfb5d027ff6cf674990b6e352d8d5f99c48e06868e704035')
$$;
create function pocketresolve_sync.allowed() returns boolean language sql stable security definer set search_path='' as $$
 select pocketresolve_sync.eligible() and pocketresolve_sync.has_receipt()
$$;
create function pocketresolve_sync.valid_items(p_kind text,p_items jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare n integer; distinct_n integer; invalid_n integer;
begin
 if p_kind is null or p_kind not in ('recovery','watchlist','billplan','budget','plan')
 or p_items is null or jsonb_typeof(p_items)<>'array'
 or pg_catalog.octet_length(p_items::text)>1200000 then return false; end if;
 n:=jsonb_array_length(p_items);
 if n>5000 or (p_kind='plan' and n>1) then return false; end if;
 select count(distinct case when p_kind='budget' then value->>'month' else value->>'id' end),
 count(*) filter(where jsonb_typeof(value)<>'object' or case
  when p_kind='budget' then not coalesce(jsonb_typeof(value->'month')='string' and value->>'month' ~ '^[0-9]{4}-(0[1-9]|1[0-2])$',false)
  when p_kind='plan' then not coalesce(value->>'id'='plan' and jsonb_typeof(value->'value')='object',false)
  when p_kind='recovery' then not coalesce((jsonb_typeof(value->'id')='number' or (jsonb_typeof(value->'id')='string' and value->>'id' ~ '^[a-zA-Z0-9_.-]{1,120}$')),false)
  else not coalesce(jsonb_typeof(value->'id')='string' and value->>'id' ~ '^[a-zA-Z0-9_.-]{1,120}$',false) end)
 into distinct_n,invalid_n from pg_catalog.jsonb_array_elements(p_items);
 return n=distinct_n and invalid_n=0;
end $$;
-- Anonymous readiness discloses no personal data; stays false until staging operator enables it.
create function public.pr_sync_ready() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('protocol','pr-sync-v1','staging_only',true,'enabled',pocketresolve_sync.is_enabled(),
 'regional_version','NY-preview-2026.12.17-1','regional_sha','a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc',
 'sync_version','PR-sync-staging-2026.12.17-1','sync_sha','0dd88c8147694164cfb5d027ff6cf674990b6e352d8d5f99c48e06868e704035')
$$;
create function public.pr_sync_status() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('protocol','pr-sync-v1','eligible',pocketresolve_sync.eligible(),
 'accepted',pocketresolve_sync.has_receipt(),'allowed',pocketresolve_sync.allowed())
$$;
create function public.pr_sync_accept(p_regional_version text,p_regional_sha text,p_sync_version text,p_sync_sha text,p_explicit boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not pocketresolve_sync.eligible() or p_explicit is distinct from true
 or p_regional_version is distinct from 'NY-preview-2026.12.17-1'
 or p_regional_sha is distinct from 'a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc'
 or p_sync_version is distinct from 'PR-sync-staging-2026.12.17-1'
 or p_sync_sha is distinct from '0dd88c8147694164cfb5d027ff6cf674990b6e352d8d5f99c48e06868e704035' then
 return jsonb_build_object('protocol','pr-sync-v1','allowed',false); end if;
 insert into pocketresolve_sync.receipts(user_id,regional_version,regional_sha,sync_version,sync_sha)
 values(auth.uid(),p_regional_version,p_regional_sha,p_sync_version,p_sync_sha)
 on conflict(user_id) do update set regional_version=excluded.regional_version,regional_sha=excluded.regional_sha,
 sync_version=excluded.sync_version,sync_sha=excluded.sync_sha,accepted_at=pg_catalog.clock_timestamp();
 return public.pr_sync_status();
end $$;
create function public.pr_sync_get(p_kind text) returns jsonb language plpgsql security definer set search_path='' as $$
declare w pocketresolve_sync.workspaces%rowtype;
begin
 if not pocketresolve_sync.allowed() or p_kind is null or p_kind not in ('recovery','watchlist','billplan','budget','plan') then
 return jsonb_build_object('protocol','pr-sync-v1','allowed',false); end if;
 select * into w from pocketresolve_sync.workspaces where user_id=auth.uid() and kind=p_kind;
 return jsonb_build_object('protocol','pr-sync-v1','allowed',true,'kind',p_kind,'revision',coalesce(w.revision,0),'items',coalesce(w.items,'[]'::jsonb));
end $$;
create function public.pr_sync_put(p_kind text,p_expected_revision bigint,p_mutation_id uuid,p_items jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare w pocketresolve_sync.workspaces%rowtype; m pocketresolve_sync.mutations%rowtype; h bytea; u uuid:=auth.uid();
begin
 if not pocketresolve_sync.allowed() or p_expected_revision is null or p_expected_revision<0
 or p_mutation_id is null or not pocketresolve_sync.valid_items(p_kind,p_items) then
 return jsonb_build_object('protocol','pr-sync-v1','allowed',false); end if;
 h:=pg_catalog.sha256(pg_catalog.convert_to(p_items::text,'UTF8'));
 insert into pocketresolve_sync.workspaces(user_id,kind) values(u,p_kind) on conflict do nothing;
 select * into w from pocketresolve_sync.workspaces where user_id=u and kind=p_kind for update;
 -- Recheck revocation after waiting for a conflicting writer.
 if not pocketresolve_sync.allowed() then return jsonb_build_object('protocol','pr-sync-v1','allowed',false);end if;
 select * into m from pocketresolve_sync.mutations where user_id=u and kind=p_kind and mutation_id=p_mutation_id;
 if found then
  if m.expected_revision<>p_expected_revision or m.content_hash<>h then
   return jsonb_build_object('protocol','pr-sync-v1','allowed',false);end if;
  return jsonb_build_object('protocol','pr-sync-v1','allowed',true,'applied',true,'kind',p_kind,'revision',m.committed_revision,'items',p_items);
 end if;
 if w.revision<>p_expected_revision then
  return jsonb_build_object('protocol','pr-sync-v1','allowed',true,'applied',false,'kind',p_kind,'revision',w.revision,'items',w.items);
 end if;
 update pocketresolve_sync.workspaces set items=p_items,revision=w.revision+1,updated_at=pg_catalog.clock_timestamp()
 where user_id=u and kind=p_kind returning * into w;
 insert into pocketresolve_sync.mutations(user_id,kind,mutation_id,expected_revision,content_hash,committed_revision)
 values(u,p_kind,p_mutation_id,p_expected_revision,h,w.revision);
 return jsonb_build_object('protocol','pr-sync-v1','allowed',true,'applied',true,'kind',p_kind,'revision',w.revision,'items',w.items);
end $$;
-- Independent data-rights exception; never unlocks ordinary sync or accepts edits.
create function public.pr_sync_export_my_data() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then return jsonb_build_object('authenticated',false); end if;
 return jsonb_build_object('authenticated',true,'protocol','pr-sync-v1','workspaces',
 coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'revision',revision,'items',items,'updated_at',updated_at) order by kind)
 from pocketresolve_sync.workspaces where user_id=auth.uid()),'[]'::jsonb));
end $$;
create function public.pr_sync_export_one(p_kind text) returns jsonb language plpgsql security definer set search_path='' as $$
declare w pocketresolve_sync.workspaces%rowtype;
begin
 if auth.uid() is null or p_kind is null or p_kind not in ('recovery','watchlist','billplan','budget','plan') then
  return jsonb_build_object('authenticated',false);end if;
 select * into w from pocketresolve_sync.workspaces where user_id=auth.uid() and kind=p_kind;
 return jsonb_build_object('authenticated',true,'protocol','pr-sync-v1','kind',p_kind,'revision',coalesce(w.revision,0),'items',coalesce(w.items,'[]'::jsonb));
end $$;
revoke all on all functions in schema pocketresolve_sync from public,anon,authenticated;
revoke all on function public.pr_sync_ready() from public,anon,authenticated;
grant execute on function public.pr_sync_ready() to anon,authenticated;
revoke all on function public.pr_sync_status() from public,anon,authenticated;
revoke all on function public.pr_sync_accept(text,text,text,text,boolean) from public,anon,authenticated;
revoke all on function public.pr_sync_get(text) from public,anon,authenticated;
revoke all on function public.pr_sync_put(text,bigint,uuid,jsonb) from public,anon,authenticated;
revoke all on function public.pr_sync_export_my_data() from public,anon,authenticated;
revoke all on function public.pr_sync_export_one(text) from public,anon,authenticated;
grant execute on function public.pr_sync_export_one(text) to authenticated;
grant execute on function public.pr_sync_status(),public.pr_sync_accept(text,text,text,text,boolean),public.pr_sync_get(text),public.pr_sync_put(text,bigint,uuid,jsonb),public.pr_sync_export_my_data() to authenticated;
commit;
