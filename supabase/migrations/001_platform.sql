-- Run in Supabase SQL Editor, then create an Auth user and grant the admin role.
create table public.admin_users(user_id uuid primary key references auth.users(id) on delete cascade);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.admin_users where user_id=auth.uid()); $$;
create table public.properties(id text primary key,slug text unique not null,status text not null check(status in ('draft','published','sold-out','archived')),sort_order integer default 0,record jsonb not null);
create table public.enquiries(id uuid primary key,status text default 'New',record jsonb not null,created_at timestamptz default now());
create table public.property_submissions(id uuid primary key,status text default 'Pending',record jsonb not null,created_at timestamptz default now());
create table public.settings(id text primary key,record jsonb not null);
create table public.files(id text primary key,private boolean not null default true,mime text not null);
create table public.rate_limits(key text primary key,attempts integer not null,expires_at timestamptz not null);
alter table public.admin_users enable row level security;
alter table public.properties enable row level security;
alter table public.enquiries enable row level security;
alter table public.property_submissions enable row level security;
alter table public.settings enable row level security;
alter table public.files enable row level security;
alter table public.rate_limits enable row level security;
create policy own_admin on public.admin_users for select to authenticated using(user_id=auth.uid());
create policy public_properties on public.properties for select to anon,authenticated using(status='published');
create policy admin_properties on public.properties for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_enquiries on public.enquiries for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_submissions on public.property_submissions for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_settings on public.settings for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_files on public.files for all to authenticated using(public.is_admin()) with check(public.is_admin());
-- Public submission inserts go through validated, rate-limited server endpoints.
-- No anonymous table inserts or reads of private records are permitted.
revoke all on public.enquiries,public.property_submissions,public.admin_users,public.files,public.settings,public.rate_limits from anon;
grant select on public.admin_users to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('property-files','property-files',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf']);
create policy admin_storage on storage.objects for all to authenticated using(bucket_id='property-files' and public.is_admin()) with check(bucket_id='property-files' and public.is_admin());
create or replace function public.consume_rate_limit(bucket_key text,max_attempts integer,window_seconds integer) returns boolean language plpgsql security definer set search_path=public as $$
declare count_now integer;
begin
 delete from public.rate_limits where expires_at<now();
 insert into public.rate_limits(key,attempts,expires_at) values(bucket_key,1,now()+make_interval(secs=>window_seconds)) on conflict(key) do update set attempts=rate_limits.attempts+1 returning attempts into count_now;
 return count_now<=max_attempts;
end; $$;
revoke all on function public.consume_rate_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer) to service_role;
create index enquiries_created on public.enquiries(created_at desc);
create index submissions_created on public.property_submissions(created_at desc);
create index properties_status on public.properties(status,sort_order);
