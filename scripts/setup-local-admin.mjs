import {randomBytes} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
const path=new URL('../.env.local',import.meta.url);
let current='';try{current=await readFile(path,'utf8')}catch{}
if(/^LOCAL_ADMIN_PASSWORD=.+$/m.test(current)){console.log('Local administrator already configured. Read .env.local privately for credentials.');process.exit(0);}
const email=process.env.LOCAL_SETUP_EMAIL||'admin@lne.local';
const password=randomBytes(18).toString('base64url');
await writeFile(path,current+`\nLOCAL_ADMIN_EMAIL=${email}\nLOCAL_ADMIN_PASSWORD=${password}\nLOCAL_SESSION_SECRET=${randomBytes(32).toString('hex')}\n`,{mode:0o600});
console.log('Local admin configured. Email: '+email+'. Read .env.local privately for the generated password.');
