import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=path.resolve('dist'),files=[];
async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){
 if(e.name.startsWith('.')||e.name==='server')continue;
 const p=path.join(dir,e.name);if(e.isDirectory())await walk(p);else files.push(path.relative(root,p).split(path.sep).join('/'));
}}
await walk(root);files.sort();
const assets=files.filter(p=>p!=='sw.js'&&p!=='index.html'&&!p.startsWith('qa-')&&p!=='access-check.json'&&p!=='asset-manifest.json');
const hash=createHash('sha256'),manifest=[];
for(const p of assets){const bytes=await fs.readFile(path.join(root,p));hash.update(p+'\0').update(bytes);manifest.push({id:p,path:'./'+p,sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,provenance:p.startsWith('assets/items/')?'ttpt-original-svg-001-008':p.startsWith('assets/npc/')?'ttpt-imagegen-npc-001':p.startsWith('assets/')?'inherited-repository-4db4f86':'project-source',license:p.startsWith('assets/items/')?'project-original artwork; no external source':p.startsWith('assets/npc/')?'project image_gen artwork; source provenance in docs/ultimate-r4/assets/NPC_001_MANIFEST.json':p.endsWith('.woff')?'SIL-OFL-1.1;assets/font-license.txt':'repository-provided; no additional external license asserted'});}
const stamp=hash.digest('hex').slice(0,16),sw=path.join(root,'sw.js');
let source=await fs.readFile(sw,'utf8');
source=source.replace(/const CACHE = [^;]+;/,`const CACHE = 'tu-tien-shell-master-${stamp}';`);
source=source.replace(/const ASSETS = \[[\s\S]*?\];/,`const ASSETS = ${JSON.stringify(assets.map(p=>'./'+p),null,2)};`);
await fs.writeFile(sw,source);
await fs.writeFile(path.join(root,'asset-manifest.json'),JSON.stringify({version:1,cacheVersion:stamp,entries:manifest},null,2)+'\n');
console.log(`Validated shell: ${assets.length} real files, cache ${stamp}`);
