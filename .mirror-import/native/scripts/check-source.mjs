import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

// node --check accepts one program: passing many positional paths only checks
// the first. Check each maintained module and the preview-only QA runners.
const files=[];
function walk(dir){
 if(!fs.existsSync(dir))return;
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  if(entry.name.startsWith('.')||dir==='dist'&&entry.name==='server')continue;
  const file=path.join(dir,entry.name);
  if(entry.isDirectory())walk(file);else if(/\.(js|mjs)$/.test(file))files.push(file);
 }
}
for(const dir of ['dist','scripts','server','tests','qa'])walk(dir);
let errors=0,imports=0;
for(const file of files.sort()){
 const check=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
 if(check.error||check.status!==0){console.error(check.error?.message||check.stderr);errors++;}
 // Test fixtures deliberately contain example imports; validate their syntax
 // above and resolve maintained runtime/server/build imports separately.
 if(file.startsWith('tests/'))continue;
 const source=fs.readFileSync(file,'utf8');
 for(const match of source.matchAll(/(?:from\s*|import\s*\(?)["'](\.[^"']+)["']/g)){
  imports++;
  const target=path.resolve(path.dirname(file),match[1].split('?')[0]);
  if(!fs.existsSync(target)){console.error(file+' → missing '+target);errors++;}
 }
}
if(errors)process.exit(1);
console.log(`Syntax checked ${files.length} JavaScript modules; ${imports} relative imports resolve.`);
