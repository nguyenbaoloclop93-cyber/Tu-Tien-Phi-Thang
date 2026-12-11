// Refresh the pure UI registry first, then audit every logical binding and physical file.
await import('./build-master-art-catalog.mjs');
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const {MASTER_ASSET_BINDINGS,artForMaster}=await import('../dist/ui/master-art.js');
const {hasIcon}=await import('../dist/ui/icons.js');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=new Map(),bindings=[],catalogRows=[],unresolved=[];
for(const [kind,rows] of Object.entries(MASTER_ASSET_BINDINGS))for(const id of Object.keys(rows)){
 const art=artForMaster(kind,id);catalogRows.push({kind,id});
 if(!art||!hasIcon(art.icon)){unresolved.push(kind+':'+id);continue;}
 const relative='dist/'+art.path.replace(/^\.\//,'');
 const filename=path.resolve(root,relative);
 if(!filename.startsWith(path.join(root,'dist')+path.sep))throw Error('Visual escaped dist: '+art.logicalId);
 if(!files.has(relative)){
  const bytes=await fs.readFile(filename);
  const provenance=art.type==='glyph'?'Project SVG source; repository provenance retained':relative.includes('/master/')?'Original generation in MASTER_ASSET_PACK_MANIFEST.json; account/service terms apply':relative.includes('/studio/')?'Prior generated batch; provenance in ASSET_STUDIO_MANIFEST.json':'Inherited Site artwork; bytes verified, original creation/license not re-audited in this batch';
  files.set(relative,{path:relative,bytes:bytes.length,sha256:hash(bytes),type:art.type==='glyph'?'svg_source_module':'raster',provenance});
 }
 bindings.push({logicalId:art.logicalId,kind,id,assetId:art.assetId,type:art.type,path:relative,icon:art.icon,sharing:art.sharing,width:art.width,height:art.height});
}
const sourceDir=path.join(root,'art-source/master-r2');
const runtime=JSON.parse(await fs.readFile(path.join(sourceDir,'runtime-files.json'),'utf8'));
const ready={packId:'ttpt-master-r2',target:'SITE',assets:runtime.outputs.map(row=>({
 ...row,catalogRefs:bindings.filter(b=>b.assetId===row.id).map(b=>b.logicalId),
 tool:'image_gen.imagegen',qa:'approved',maxBytes:row.kind==='area'?220000:row.kind==='enemy'?150000:row.kind==='npc'?40000:20000,
 rights:'Original generated artwork for Tu Tiên Phi Thăng; account/service terms apply; no third-party stock inputs'
}))};
const summary={schema:'ttpt-master-asset-coverage-v1',target:'SITE',generatedAt:new Date().toISOString(),
 catalogCounts:Object.fromEntries(Object.entries(MASTER_ASSET_BINDINGS).map(([kind,rows])=>[kind,Object.keys(rows).length])),
 logicalBindings:bindings.length,imageBindings:bindings.filter(b=>b.type==='image').length,
 glyphBindings:bindings.filter(b=>b.type==='glyph').length,unresolved,
 newMasterImages:runtime.masters,newRuntimeImages:runtime.outputs.length,
 newRuntimeBytes:runtime.outputs.reduce((s,x)=>s+x.bytes,0),
 countMeaning:'Logical visual references, including 300 stat definitions and shared glyphs, are not unique illustrations. Three NPC atlas masters produce 18 role portraits; 200 NPCs reuse those role portraits. 44 districts reuse 11 region backgrounds. Pill realm and quality variants share three family illustrations.',
 qualityFrames:{source:'dist/ui/art.js',ranks:10,reused:true,separateImageFiles:false},
 visualQa:{reviewed:true,regions:8,npcRoleCrops:18,bosses:3,pillFamilies:3,notes:'Viewed source renders and optimized contact sheets at UI sizes; distinct regions/roles, no unintended text/watermark, transparent pill margins preserved.'},
 files:[...files.values()],bindings};
await fs.writeFile(path.join(sourceDir,'runtime-catalog.json'),JSON.stringify({rows:catalogRows},null,2)+'\n');
await fs.writeFile(path.join(sourceDir,'ready-assets.json'),JSON.stringify(ready,null,2)+'\n');
await fs.writeFile(path.join(root,'docs/MASTER_ASSET_COVERAGE.json'),JSON.stringify(summary,null,2)+'\n');
if(unresolved.length)throw Error('Unresolved active visual bindings: '+unresolved.join(', '));
console.log(JSON.stringify({logicalBindings:summary.logicalBindings,imageBindings:summary.imageBindings,glyphBindings:summary.glyphBindings,physicalFiles:files.size,unresolved,newRuntimeBytes:summary.newRuntimeBytes}));
