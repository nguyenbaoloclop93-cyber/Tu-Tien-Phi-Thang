// Vercel standalone adapter; Sites retains its signed-in worker in build.mjs.
import fs from 'node:fs/promises';
import path from 'node:path';
const target=path.resolve('preview-dist');
await fs.rm(target,{recursive:true,force:true});
await fs.mkdir(target,{recursive:true});
async function copy(dir='dist'){
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  if(entry.name.startsWith('.')||entry.name==='server'||entry.name.startsWith('qa-'))continue;
  const from=path.join(dir,entry.name),to=path.join(target,path.relative('dist',from));
  if(entry.isDirectory()){await fs.mkdir(to,{recursive:true});await copy(from)}
  else if(entry.isFile())await fs.copyFile(from,to);
 }
}
await copy();
// Reuse the existing beta/vercel-standalone browser-local save namespace.
// This identifies local storage, not a signed-in account or a server session.
await fs.writeFile(path.join(target,'access-check.json'),JSON.stringify({site:'tu-tien-phi-thang',scope:'b'.repeat(64),legacy:false})+'\n');
console.log('Standalone Preview built in preview-dist; Sites authorization is unchanged.');
