// Local-only workflow verification. Uses generated credentials without displaying them.
import {readFile,writeFile,unlink} from 'node:fs/promises';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:3000';
const dbPath=new URL('../.local-data/database.json',import.meta.url);
const original=await readFile(dbPath,'utf8');
const env=await readFile(new URL('../.env.local',import.meta.url),'utf8');
const get=k=>env.match(new RegExp('^'+k+'=(.+)$','m'))?.[1];
const headers={'Content-Type':'application/json','x-forwarded-for':'127.0.0.77'};
const assets=[];
async function request(url,data,method='POST',cookie='') {return fetch(base+url,{method,headers:{...headers,...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(data)});}
let cookie='';
async function post(url,data){const r=await request(url,data,'POST',cookie);assert.equal(r.status,200,await r.clone().text());return r.json();}
async function upload(kind,bytes,name,type,authenticated=true){const fd=new FormData();fd.set('file',new File([bytes],name,{type}));fd.set('kind',kind);return fetch(base+'/api/uploads',{method:'POST',headers:authenticated?{Cookie:cookie}:{},body:fd});}
try {
 assert.equal((await request('/api/admin/login',{email:get('LOCAL_ADMIN_EMAIL'),password:'incorrect-test-password'})).status,401);
 const login=await request('/api/admin/login',{email:get('LOCAL_ADMIN_EMAIL'),password:get('LOCAL_ADMIN_PASSWORD')});assert.equal(login.status,200);
 cookie=login.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');assert.ok(cookie);
 assert.equal((await fetch(base+'/admin',{headers:{Cookie:cookie},redirect:'manual'})).status,200);
 const seed=JSON.parse(await readFile(new URL('../data/properties.json',import.meta.url),'utf8'));
 const id='qa-owner-workflow';let p={...seed[0],id,slug:id,name:'QA Workflow Property',location:'Kompally QA',featured:false,status:'draft',images:[],floorPlans:[],brochureUrl:''};
 await post('/api/admin/properties',p);
 assert.equal((await fetch(base+'/properties/'+id)).status,404);
 assert.equal((await fetch(base+`/admin/properties/${id}/preview`,{headers:{Cookie:cookie}})).status,200);
 assert.equal((await fetch(base+`/admin/properties/${id}/preview`,{redirect:'manual'})).status,307);
 const photo=await readFile(new URL('../public/images/projects/knightwoods/1.webp',import.meta.url));
 assert.equal((await upload('image',photo,'test.webp','image/webp',false)).status,401);
 for(const [kind,bytes,name,type] of [['image',photo,'test.webp','image/webp'],['brochure',Buffer.from('%PDF-1.4\n%%EOF'),'test.pdf','application/pdf']]){
  const r=await upload(kind,bytes,name,type);assert.equal(r.status,200);const {url}=await r.json();assets.push(url);
  assert.equal((await fetch(base+url)).status,404);assert.equal((await fetch(base+url,{headers:{Cookie:cookie}})).status,200);
  if(kind==='image')p.images=[url];else p.brochureUrl=url;
 }
 assert.equal((await upload('image',Buffer.from([255,216,255,0,0]),'forged.jpg','image/jpeg')).status,400);
 p={...p,status:'published',priceText:'QA latest price'};await post('/api/admin/properties',p);
 assert.equal((await fetch(base+'/properties/'+id)).status,200);
 const publicHtml=await (await fetch(base+'/properties/'+id)).text();assert.ok(publicHtml.includes('QA latest price'));
 assert.ok((await (await fetch(base+'/properties')).text()).includes('Kompally QA'));
 for(const url of assets)assert.equal((await fetch(base+url)).status,200);
 assert.equal((await fetch(base+assets[0],{method:'DELETE',headers:{Cookie:cookie}})).status,409);
 const lead={name:'QA Workflow Customer',phone:'+919999999999',email:'',type:'Property Enquiry',property:p.name,message:'QA request to verify private enquiry storage.',source:'/properties/'+id,consent:true,website:''};
 await post('/api/enquiries',lead);
 await post('/api/site-visits',{...lead,type:'Site Visit',visitDate:'2027-01-01',visitTime:'10:30',message:''});
 assert.equal((await request('/api/site-visits',{...lead,type:'Site Visit',visitDate:'2020-01-01',visitTime:'10:30'})).status,400);
 await post('/api/submissions',{...lead,name:'QA Workflow Owner',purpose:'Sell',category:'Plots',location:'Kompally QA',size:'200 sq.yd.',bedrooms:'',expectedPrice:'',photos:[]});
 let db=JSON.parse(await readFile(dbPath,'utf8'));
 const enquiry=db.enquiries.find(v=>v.name===lead.name),visit=db.site_visits.find(v=>v.name===lead.name),submission=db.submissions.find(v=>v.name==='QA Workflow Owner');
 assert.equal(enquiry.propertyId,id);assert.equal(visit.status,'Pending');assert.equal(submission.status,'Pending');
 await post('/api/admin/leads',{kind:'enquiries',id:enquiry.id,status:'Contacted',notes:'QA confidential internal note'});
 await post('/api/admin/leads',{kind:'site_visits',id:visit.id,status:'Confirmed',notes:'QA confirmation'});
 await post('/api/admin/leads',{kind:'submissions',id:submission.id,status:'Reviewed',notes:'QA review'});
 const converted=await post('/api/admin/leads',{kind:'submissions',id:submission.id,status:'Approved',notes:'QA approved',convert:true});assert.ok(converted.draftId);
 db=JSON.parse(await readFile(dbPath,'utf8'));assert.equal(db.properties.find(v=>v.id===converted.draftId).status,'draft');
 for(const route of ['/admin/enquiries','/admin/site-visits','/admin/property-submissions','/admin/settings']){
  const r=await fetch(base+route,{redirect:'manual'});assert.equal(r.status,307);assert.ok(!(await r.text()).includes('QA Workflow Customer'));
 }
 assert.ok(!(await (await fetch(base+'/properties/'+id)).text()).includes('QA confidential internal note'));
 for(const route of ['/api/enquiries','/api/site-visits','/api/submissions'])assert.equal((await fetch(base+route)).status,405);
 const oldSettings=db.settings;await post('/api/admin/settings',{...oldSettings,tagline:'QA editable tagline',primaryPhone:'+919999999998',whatsappNumber:'+919999999998'});
 const homepage=await(await fetch(base+'/')).text();assert.ok(homepage.includes('QA editable tagline'));assert.ok(homepage.includes('wa.me/919999999998'));
 await post('/api/admin/settings',oldSettings);
 p.status='draft';await post('/api/admin/properties',p);assert.equal((await fetch(base+'/properties/'+id)).status,404);
 for(const url of assets)assert.equal((await fetch(base+url)).status,404);
 p.status='archived';await post('/api/admin/properties',p);assert.equal((await fetch(base+'/properties/'+id)).status,404);
 assert.equal((await request('/api/admin/properties',{id},'DELETE',cookie)).status,400);
 assert.equal((await request('/api/admin/properties',{id,confirmation:'DELETE'},'DELETE',cookie)).status,200);
 for(const url of assets){assert.equal((await fetch(base+url,{method:'DELETE',headers:{Cookie:cookie}})).status,200);assert.equal((await fetch(base+url,{headers:{Cookie:cookie}})).status,404);}
 await post('/api/admin/logout',{});assert.equal((await fetch(base+'/admin',{redirect:'manual'})).status,307);
 console.log('PASS: login/failure/logout/persistence; draft/private preview/publish/edit/location/unpublish/archive/delete confirmation; image/PDF upload/type validation/private serving/deletion; enquiry/private notes; visits; submission approval-to-draft; editable settings.');
} finally {
 await writeFile(dbPath,original,{mode:0o600});
 for(const url of assets){for(const suffix of ['', '.json'])try{await unlink(new URL('../.local-data/files/'+url.split('/').at(-1)+suffix,import.meta.url));}catch(e){if(e.code!=='ENOENT')throw e;}}
}
