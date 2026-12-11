import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
// Initialize the public game entry before auditing its live catalogs.
await import('../dist/game/engine.js');
const [{GEAR,GOODS,SLOTS},{AREAS,ENEMIES},{MASTER_SKILLS},{STAT_CATALOG},{CAMPAIGN_COUNTS,CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS},{STORY_QUESTS},{RECIPES},{JOBS},{SECTS},{OWNER_SLOT_DEFS,PROFESSION_TOOL_SLOTS,OWNER_UPGRADE_TYPES},{MASTER_ASSET_BINDINGS}]=await Promise.all([
 import('../dist/game/items.js'),import('../dist/game/world.js'),import('../dist/game/site-master/skill-catalog.js'),import('../dist/game/site-master/stat-catalog.js'),
 import('../dist/game/site-master/campaign-catalog.js'),import('../dist/game/site-master/story.js'),import('../dist/game/trades/production.js'),import('../dist/game/trades/job-catalog.js'),
 import('../dist/game/systems.js'),import('../dist/game/site-master/owner-catalog.js'),import('../dist/ui/master-art-data.js')]);
const checks=[];function check(id,pass,detail){checks.push({id,pass,...(detail?{detail}:{})});}
const has=(o,k)=>Object.hasOwn(o,k),items={...GEAR,...GOODS};
check('catalog_item_unique',Object.keys(items).length===Object.keys(GEAR).length+Object.keys(GOODS).length);
check('catalog_item_target',Object.keys(items).length>=1000);
check('catalog_skill_target',MASTER_SKILLS.length>=600&&new Set(MASTER_SKILLS.map(x=>x.id)).size===MASTER_SKILLS.length);
check('catalog_stat_target',STAT_CATALOG.length===300&&new Set(STAT_CATALOG.map(x=>x.id)).size===300);
check('world_targets',Object.keys(AREAS).length===55&&Object.keys(ENEMIES).length===300);
check('story_targets',STORY_QUESTS.length+CAMPAIGN_QUESTS.filter(q=>q.kind==='main').length===220&&CAMPAIGN_QUESTS.filter(q=>q.kind==='side').length===330&&NPCS.length===200&&WORLD_TRIALS.length===110);
check('professions_and_sects',Object.keys(JOBS).length===8&&Object.keys(SECTS).length===10);
const missing=[];
for(const [id,g] of Object.entries(GEAR))if(g.ownerType){
 const recipes=Object.values(RECIPES).filter(r=>r.output===id);
 if(!recipes.length||recipes.some(r=>!Number.isFinite(r.ms)||r.ms<=0||!Number.isFinite(r.fee)||r.fee<0||!has(JOBS,r.job)||!Object.keys(r.input).length||Object.keys(r.input).some(item=>!has(GOODS,item))))missing.push(id);
}
check('new_gear_real_production',missing.length===0,missing);
for(const [kind,ids] of Object.entries({item:Object.keys(items),skill:MASTER_SKILLS.map(s=>s.id),enemy:Object.keys(ENEMIES),area:Object.keys(AREAS),npc:NPCS.map(x=>x.id)})){
 const absent=ids.filter(id=>!has(MASTER_ASSET_BINDINGS[kind]||{},id));check('asset_'+kind,absent.length===0,absent);
}
const walk=async dir=>{const entries=await fs.readdir(dir,{withFileTypes:true}),out=[];for(const entry of entries){const full=path.join(dir,entry.name);if(entry.isDirectory())out.push(...await walk(full));else out.push(full);}return out;};
const logicFiles=(await walk('dist/game')).filter(x=>x.endsWith('.js')).sort(),hash=createHash('sha256');
for(const file of logicFiles){hash.update(file+'\0');hash.update(await fs.readFile(file));hash.update('\0');}
const report={schemaVersion:1,generatedAt:new Date().toISOString(),status:checks.every(x=>x.pass)?'PASS':'FAIL',scope:'Only the official Site; Beta frozen',
 counts:{items:Object.keys(items).length,gear:Object.keys(GEAR).length,goods:Object.keys(GOODS).length,skills:MASTER_SKILLS.length,statDefinitions:STAT_CATALOG.length,enemies:Object.keys(ENEMIES).length,...CAMPAIGN_COUNTS,recipes:Object.keys(RECIPES).length,sects:Object.keys(SECTS).length,professions:Object.keys(JOBS).length,characterSlots:Object.keys(SLOTS).length,ownerSlots:Object.fromEntries(Object.entries(OWNER_SLOT_DEFS).map(([k,v])=>[k,Object.keys(v).length])),professionToolSlots:Object.keys(PROFESSION_TOOL_SLOTS).length*Object.keys(JOBS).length,upgradeTypes:Object.keys(OWNER_UPGRADE_TYPES).length,assetBindings:Object.values(MASTER_ASSET_BINDINGS).reduce((n,v)=>n+Object.keys(v).length,0)},
 logicSha256:hash.digest('hex'),logicFiles:logicFiles.length,checks,
 note:'Catalog and reference audit only. Behaviour, economy, storage and browser results are separate evidence and are not inferred from these counts.'};
await fs.writeFile('docs/MASTER_20_RUNTIME_AUDIT.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,counts:report.counts,failed:checks.filter(x=>!x.pass)},null,2));if(report.status!=='PASS')process.exitCode=1;
