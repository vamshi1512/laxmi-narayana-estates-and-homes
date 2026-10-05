// RLS smoke test (includes an anonymous insert expected to be denied) against a configured Supabase project after both migrations.
import {createClient} from '@supabase/supabase-js';
import assert from 'node:assert/strict';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if(!url||!key)throw new Error('Configure Supabase credentials before running live RLS checks.');
const anon=createClient(url,key,{auth:{persistSession:false}});
const published=await anon.from('properties').select('id,status');assert.equal(published.error,null);assert.ok(published.data.every(p=>p.status==='published'));
for(const table of ['profiles','admin_users','enquiries','site_visits','property_submissions','admin_notes','files','settings']){
 const {data}=await anon.from(table).select('*');assert.ok(!data||data.length===0,`Anonymous data exposed: ${table}`);
}
assert.ok((await anon.from('properties').select('created_by')).error,'Owner author identity must not be public');
const insert=await anon.from('properties').insert({id:'rls-unauthorized-probe',slug:'rls-unauthorized-probe',status:'draft',record:{}});assert.ok(insert.error,'Anonymous property insertion must be denied');
for(const bucket of ['property-images','property-brochures','submission-photos','property-files']){
 const {data,error}=await anon.storage.from(bucket).list();assert.ok(error||!data?.length,`Anonymous storage listing exposed: ${bucket}`);
}
const rpc=await anon.rpc('consume_rate_limit',{bucket_key:'anonymous-probe',max_attempts:1,window_seconds:1});assert.ok(rpc.error,'Rate-limit RPC must be service-role only');
console.log('PASS: public published-only reads; private tables/storage denied; anonymous mutation and rate RPC denied. Complete owner/non-owner account smoke tests in the deployment checklist.');
