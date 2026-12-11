// Preview-only adapter. The signed-in Sites Worker and every source runtime
// byte are preserved. The generated origin has an isolated browser-local save.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

if(process.env.VERCEL_ENV&&process.env.VERCEL_ENV!=='preview')throw Error('This adapter is restricted to Vercel Preview. Use the Sites build for production.');
const target=path.resolve('preview-dist'),release=JSON.parse(await fs.readFile('dist/release.json','utf8'));
const scope=createHash('sha256').update('ttpt:site-compatible-development-preview:v1').digest('hex');
await fs.rm(target,{recursive:true,force:true});await fs.mkdir(target,{recursive:true});
async function copy(dir='dist'){
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  if(entry.name.startsWith('.')||entry.name==='server'||entry.name.startsWith('qa-')||entry.name==='access-check.json')continue;
  const from=path.join(dir,entry.name),to=path.join(target,path.relative('dist',from));
  if(entry.isDirectory()){await fs.mkdir(to,{recursive:true});await copy(from);}
  else if(entry.isFile())await fs.copyFile(from,to);
 }
}
await copy();
await fs.writeFile(path.join(target,'access-check.json'),JSON.stringify({site:'tu-tien-phi-thang',scope,legacy:false})+'\n');
await fs.writeFile(path.join(target,'preview-provenance.json'),JSON.stringify({kind:'SITE_COMPATIBLE_DEVELOPMENT_PREVIEW',source_commit:process.env.VERCEL_GIT_COMMIT_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),release_id:release.release_id,runtime_sha256:release.runtime_sha256,save_version:8,database_version:3,optimization_version:6,scope,storage:'Isolated browser-local Preview namespace; no Sites account or Beta saves',sites_auth_source_unchanged:true},null,2)+'\n');
console.log('Built isolated Preview in preview-dist; source and Sites authentication are unchanged.');
