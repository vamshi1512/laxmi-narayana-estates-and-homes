import {createClient} from '@supabase/supabase-js';
import {readFile} from 'node:fs/promises';
const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
const properties=JSON.parse(await readFile(new URL('../data/properties.json',import.meta.url),'utf8'));
const {error}=await client.from('properties').upsert(properties.map(p=>({id:p.id,slug:p.slug,status:p.status,sort_order:p.order,record:p})),{onConflict:"id",ignoreDuplicates:!process.argv.includes("--update-existing")});
if(error)throw error;
console.log('Seeded '+properties.length+' brochure-backed properties.');
