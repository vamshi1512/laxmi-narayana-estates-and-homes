-- Runs after fixture + both migrations on disposable PostgreSQL, with ON_ERROR_STOP.
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into public.profiles(id,role) values ('00000000-0000-0000-0000-000000000001','owner'),('00000000-0000-0000-0000-000000000002','sales');
insert into public.properties(id,slug,status,record) values
('live','live','published','{"name":"Published","images":["/one.webp","/two.webp"]}'),
('draft','draft','draft','{"name":"Private draft","images":["/draft.webp"]}');
insert into public.enquiries(id,record) values (gen_random_uuid(),'{"phone":"private-fixture"}');
insert into public.site_visits(id,record) values (gen_random_uuid(),'{}');
insert into public.property_submissions(id,record) values (gen_random_uuid(),'{}');
insert into public.admin_notes(record_kind,record_id,note) values ('enquiries',gen_random_uuid(),'private-fixture-note');
do $$ begin
 if (select count(*) from storage.buckets where public) <> 0 then raise exception 'Buckets must stay private'; end if;
 if (select count(*) from public.property_images where property_id='live') <> 2 then raise exception 'Image trigger failed'; end if;
end $$;
set role anon;
do $$ begin
 if (select count(*) from public.properties where status='published') <> 1 then raise exception 'Published read failed'; end if;
 if (select count(*) from public.properties where status='draft') <> 0 then raise exception 'Draft leaked'; end if;
 if (select count(*) from public.property_images) <> 2 then raise exception 'Draft images leaked'; end if;
 begin perform created_by from public.properties; raise exception 'Author leaked'; exception when insufficient_privilege then null; end;
 begin perform * from public.enquiries; raise exception 'Enquiries leaked'; exception when insufficient_privilege then null; end;
 begin perform * from public.site_visits; raise exception 'Visits leaked'; exception when insufficient_privilege then null; end;
 begin perform * from public.property_submissions; raise exception 'Submissions leaked'; exception when insufficient_privilege then null; end;
 begin perform * from public.admin_notes; raise exception 'Notes leaked'; exception when insufficient_privilege then null; end;
 begin insert into public.properties(id,slug,status,record) values('bad','bad','published','{}'); raise exception 'Anon write allowed'; exception when insufficient_privilege then null; end;
 begin insert into storage.objects(bucket_id,name) values('property-images','bad'); raise exception 'Anon upload allowed'; exception when insufficient_privilege then null; end;
 begin perform public.consume_rate_limit('bad',1,60); raise exception 'Anon rate RPC allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
set role authenticated;
do $$ begin
 if public.is_admin() then raise exception 'Sales role promoted'; end if;
 if (select count(*) from public.enquiries) <> 0 then raise exception 'Non-owner enquiry leaked'; end if;
 if (select count(*) from public.profiles) <> 1 then raise exception 'Profile privacy failed'; end if;
 begin update public.profiles set role='owner'; raise exception 'Self promotion allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
set role authenticated;
do $$ begin
 if not public.is_admin() then raise exception 'Owner role failed'; end if;
 if (select count(*) from public.enquiries) <> 1 then raise exception 'Owner enquiry denied'; end if;
 if (select count(id) from public.properties) <> 2 then raise exception 'Owner draft denied'; end if;
end $$;
update public.properties set record=record || '{"priceText":"Updated","images":["/new.webp"]}'::jsonb where id='live';
insert into storage.objects(bucket_id,name) values('property-images','owner.webp');
reset role;
do $$ begin
 if (select price_text from public.properties where id='live') <> 'Updated' then raise exception 'Generated price failed'; end if;
 if (select count(*) from public.property_images where property_id='live') <> 1 then raise exception 'Image update failed'; end if;
end $$;
