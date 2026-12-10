import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const files=[];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.name==='server'||e.name.startsWith('.'))continue;const p=path.join(dir,e.name);e.isDirectory()?walk(p):files.push(p);}}
walk('dist');walk('scripts');let errors=0;
for(const file of files.filter(x=>/\.(js|mjs)$/.test(x))){
 const check=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});if(check.status){console.error(check.stderr);errors++;}
 const source=fs.readFileSync(file,'utf8');
 for(const match of source.matchAll(/(?:from\s*|import\s*\(?)["'](\.[^"']+)["']/g)){
  const target=path.resolve(path.dirname(file),match[1].split('?')[0]);if(!fs.existsSync(target)){console.error(file+' → missing '+target);errors++;}
 }
}
if(errors)process.exit(1);console.log(`Syntax and relative imports verified across ${files.length} files.`);
