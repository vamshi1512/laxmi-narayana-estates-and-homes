-- Additive migration: apply after 001. Keeps existing JSON records and IDs intact.
begin;
create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, display_name text, role text not null check(role in ('owner','manager','sales')), created_at timestamptz not null default now());
alter table public.profiles enable row level security;
insert into public.profiles(id,role) select user_id,'owner' from public.admin_users on conflict(id) do nothing;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='owner'); $$;
create policy own_profile on public.profiles for select to authenticated using(id=auth.uid());
-- Role grants are manual via SQL Editor/service role; no self-role mutation.
revoke all on public.profiles from anon,authenticated;
grant select on public.profiles to authenticated;
-- Generated columns expose a useful relational schema without duplicating editable truth.
alter table public.properties
 add column name text generated always as (record->>'name') stored,
 add column developer text generated always as (record->>'developer') stored,
 add column property_type text generated always as (record->>'category') stored,
 add column transaction_type text generated always as (record->>'transactionType') stored,
 add column locality text generated always as (record->>'location') stored,
 add column city text generated always as (record->>'city') stored,
 add column state text generated always as (record->>'state') stored,
 add column postal_code text generated always as (record->>'postalCode') stored,
 add column google_maps_url text generated always as (record->>'googleMapsUrl') stored,
 add column configurations jsonb generated always as (record->'configurations') stored,
 add column size_text text generated always as (record->>'sizeText') stored,
 add column price_text text generated always as (record->>'priceText') stored,
 add column availability text generated always as (record->>'availabilityStatus') stored,
 add column short_description text generated always as (record->>'shortDescription') stored,
 add column full_description text generated always as (record->>'longDescription') stored,
 add column rera_number text generated always as (record->>'rera') stored,
 add column approval text generated always as (record->>'approval') stored,
 add column highlights jsonb generated always as (record->'highlights') stored,
 add column amenities jsonb generated always as (record->'amenities') stored,
 add column location_advantages jsonb generated always as (record->'locationAdvantages') stored,
 add column brochure_url text generated always as (record->>'brochureUrl') stored,
 add column cover_image_url text generated always as (record->'images'->>0) stored,
 add column featured boolean generated always as ((record->>'featured')::boolean) stored,
 add column created_at timestamptz default now(),
 add column updated_at timestamptz default now(),
 add column created_by uuid references auth.users(id) on delete set null;
-- Author identity stays owner-only even for direct authenticated/anonymous SDK reads.
revoke select on public.properties from anon,authenticated;
grant select(id,slug,status,sort_order,record,name,developer,property_type,transaction_type,locality,city,state,postal_code,google_maps_url,configurations,size_text,price_text,availability,short_description,full_description,rera_number,approval,highlights,amenities,location_advantages,brochure_url,cover_image_url,featured,created_at,updated_at) on public.properties to anon,authenticated;
alter table public.properties add constraint no_private_property_record check(not(record ?| array['notes','internalNotes','ownerEmail','createdBy']));
-- Normalize legacy spelling without losing any project.
alter table public.properties drop constraint properties_status_check;
update public.properties set status='sold_out',record=jsonb_set(record,'{status}','"sold_out"') where status='sold-out';
alter table public.properties add constraint properties_status_check check(status in ('draft','published','sold_out','archived'));
-- Sold-out records are hidden from public results.
create table public.property_images (property_id text references public.properties(id) on delete cascade, url text not null, sort_order integer not null, primary key(property_id,sort_order));
alter table public.property_images enable row level security;
create policy published_images on public.property_images for select to anon,authenticated using(exists(select 1 from public.properties p where p.id=property_id and p.status='published'));
create policy owner_images on public.property_images for all to authenticated using(public.is_admin()) with check(public.is_admin());
create function public.sync_property_images() returns trigger language plpgsql security definer set search_path=public as $$ begin
 new.updated_at=now();
 if tg_op='INSERT' then new.created_by=coalesce(new.created_by,auth.uid()); end if;
 return new; end; $$;
create trigger property_timestamps before insert or update on public.properties for each row execute function public.sync_property_images();
create function public.sync_property_image_rows() returns trigger language plpgsql security definer set search_path=public as $$ begin
 delete from public.property_images where property_id=new.id;
 insert into public.property_images(property_id,url,sort_order) select new.id,value,ordinality-1 from jsonb_array_elements_text(coalesce(new.record->'images','[]'::jsonb)) with ordinality;
 return new; end; $$;
create trigger property_media after insert or update on public.properties for each row execute function public.sync_property_image_rows();
insert into public.property_images(property_id,url,sort_order) select p.id,v.value,v.ordinality-1 from public.properties p cross join lateral jsonb_array_elements_text(coalesce(p.record->'images','[]'::jsonb)) with ordinality v;
create table public.site_visits(id uuid primary key,status text not null default 'Pending' check(status in ('Pending','Confirmed','Completed','Cancelled')),record jsonb not null,created_at timestamptz not null default now());
create table public.admin_notes(id uuid primary key default gen_random_uuid(),record_kind text not null check(record_kind in ('enquiries','submissions','site_visits')),record_id uuid not null,note text not null,created_by uuid references auth.users(id) on delete set null,updated_at timestamptz not null default now(),unique(record_kind,record_id));
alter table public.site_visits enable row level security;
alter table public.admin_notes enable row level security;
create policy owner_visits on public.site_visits for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy owner_notes on public.admin_notes for all to authenticated using(public.is_admin()) with check(public.is_admin());
revoke all on public.site_visits,public.admin_notes from anon;
-- Preserve earlier site-visit requests and notes. Avoid displaying them twice.
insert into public.site_visits(id,status,record,created_at) select id,case when status='Site Visit Scheduled' then 'Confirmed' when status='Closed' then 'Completed' else 'Pending' end,record || jsonb_build_object('status',case when status='Site Visit Scheduled' then 'Confirmed' when status='Closed' then 'Completed' else 'Pending' end),created_at from public.enquiries where record->>'type'='Site Visit' or record->>'visitDate'<>'' or status='Site Visit Scheduled';
insert into public.admin_notes(record_kind,record_id,note) select 'enquiries',id,record->>'notes' from public.enquiries where coalesce(record->>'notes','')<>'';
insert into public.admin_notes(record_kind,record_id,note) select 'submissions',id,record->>'notes' from public.property_submissions where coalesce(record->>'notes','')<>'';
alter table public.enquiries add column property_id text generated always as(record->>'propertyId') stored, add column property_name_snapshot text generated always as(record->>'property') stored;
create index site_visits_created on public.site_visits(created_at desc);
alter table public.files add column bucket text not null default 'property-files';
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('property-images','property-images',false,4194304,array['image/jpeg','image/png','image/webp']),
 ('property-brochures','property-brochures',false,4194304,array['application/pdf']),
 ('submission-photos','submission-photos',false,4194304,array['image/jpeg','image/png','image/webp']);
create policy owner_project_storage on storage.objects for all to authenticated using(bucket_id in ('property-images','property-brochures','submission-photos') and public.is_admin()) with check(bucket_id in ('property-images','property-brochures','submission-photos') and public.is_admin());
-- All buckets stay private. /api/files validates published references before serving public assets.
commit;
