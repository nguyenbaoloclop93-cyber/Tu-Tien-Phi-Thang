// Optional authoring utility. Requires sharp in the authoring environment, not the game client.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
let sharp;try{sharp=require('sharp');}catch{sharp=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'', 'sharp'));}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sources=path.join(root,'art-source/master-r2'),destination=path.join(root,'dist/assets/master');
const jobs=JSON.parse(await fs.readFile(path.join(sources,'jobs.json'),'utf8')).jobs;
const sheets={
 'npc-roles-travel-r2':['guide','scout','courier','guard','wanderer','elder'],
 'npc-roles-craft-r2':['herbalist','gardener','physician','alchemist','miner','smith'],
 'npc-roles-lore-r2':['artisan','merchant','scribe','keeper','historian','ritualist']
};
await fs.mkdir(destination,{recursive:true});
const outputs=[];
for(const job of jobs){
 const source=path.join(sources,job.id+'.png');
 try{await fs.access(source);}catch{await fs.copyFile(job.sourceOriginal,source);}
 const metadata=await sharp(source).metadata();
 if(sheets[job.id]){
  const width=Math.floor(metadata.width/3),height=Math.floor(metadata.height/2);
  for(const [index,role] of sheets[job.id].entries()){
   const crop={left:(index%3)*width,top:Math.floor(index/3)*height,width,height},id='npc-'+role+'-r2';
   const result=await sharp(source).extract(crop).resize(256,256,{fit:'cover'}).webp({quality:82,effort:6}).toFile(path.join(destination,id+'.webp'));
   outputs.push({id,kind:'npc',role,path:'dist/assets/master/'+id+'.webp',source:'art-source/master-r2/'+job.id+'.png',width:256,height:256,bytes:result.size,optimization:{encoder:'sharp/WebP',quality:82,effort:6,crop},promptRef:'art-source/master-r2/jobs.json#'+job.id});
  }
 }else{
  const region=job.id.startsWith('area-'),pill=job.id.startsWith('pill-'),width=region?1280:pill?128:512,height=region?720:width,quality=pill?88:region?80:82;
  const result=await sharp(source).resize(width,height,{fit:'cover'}).webp({quality,effort:6}).toFile(path.join(destination,job.id+'.webp'));
  outputs.push({id:job.id,kind:region?'area':pill?'item':'enemy',path:'dist/assets/master/'+job.id+'.webp',source:'art-source/master-r2/'+job.id+'.png',width,height,bytes:result.size,optimization:{encoder:'sharp/WebP',quality,effort:6},promptRef:'art-source/master-r2/jobs.json#'+job.id});
 }
}
await fs.writeFile(path.join(sources,'runtime-files.json'),JSON.stringify({packId:'ttpt-master-r2',masters:jobs.length,outputs},null,2)+'\n');
console.log(JSON.stringify({masters:jobs.length,runtimeImages:outputs.length,runtimeBytes:outputs.reduce((s,x)=>s+x.bytes,0)}));
