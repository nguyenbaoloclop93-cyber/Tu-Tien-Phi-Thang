// Selective presentation projection. No character, save, dialogue or catalog
// field is rewritten. Validate the complete current art delta before use.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {NPCS,NPC_BY_ID,CAMPAIGN_QUESTS} from '../../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {NPC_PORTRAITS} from '../../dist/ui/npc-portrait-map.js';
import {artForMaster,masterArtThumb} from '../../dist/ui/master-art.js';
import {campaignPanel} from '../../dist/ui/campaign-views.js';

export const portraitDigest=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
const raw=fs.readFileSync(new URL('../fixtures/r21-village-portrait-baseline.json',import.meta.url));
assert.equal(portraitDigest(raw),'f89ccc330675bb0351ec48dbe4225b1814eebc05f8e013d74b66421f77617d3b');
const baseline=JSON.parse(raw),oldById=new Map(baseline.targets.map(row=>[row.id,row]));
export const VILLAGE_PORTRAIT_IDS=Object.freeze(baseline.targets.map(row=>row.id));
const paths={
 'master.npc.village.guide':'./assets/npc/village-guide-lam-an-v1.webp',
 'master.npc.village.herbalist':'./assets/npc/village-herbalist-lam-lan-v1.webp',
 'master.npc.village.smith':'./assets/npc/village-smith-lam-khoi-v1.webp',
 'master.npc.village.keeper':'./assets/npc/village-keeper-lam-an-v1.webp'
};
export const VILLAGE_PORTRAIT_APPROVED=Object.freeze(Object.fromEntries(Object.entries(paths).map(([id,path])=>[id,Object.freeze({assetId:'npc:'+id,type:'image',path,width:256,height:256,sharing:'exact_npc',shared:false})])));
export const villagePortraitBaseline=()=>structuredClone(baseline);
export function villagePortraitBeforeTraces(){
 const bytes=fs.readFileSync(new URL('../fixtures/r21-village-portrait-before.json.gz',import.meta.url));assert.equal(portraitDigest(bytes),baseline.canonicalBefore.sha256);
 const uncompressed=gunzipSync(bytes);assert.equal(portraitDigest(uncompressed),baseline.canonicalBefore.uncompressedSHA256);return JSON.parse(uncompressed);
}
function assertPlainJsonTree(value,path,ancestors=new Set()){
 if(value===null||typeof value==='string'||typeof value==='boolean')return;
 if(typeof value==='number'){assert(Number.isFinite(value)&&!Object.is(value,-0),'Non-JSON number at '+path);return;}
 assert.equal(typeof value,'object','Non-JSON value at '+path);
 assert(!ancestors.has(value),'Cyclic input at '+path);
 const array=Array.isArray(value),descriptors=Object.getOwnPropertyDescriptors(value),keys=Reflect.ownKeys(value);
 assert.equal(Object.getPrototypeOf(value),array?Array.prototype:Object.prototype,'Non-plain prototype at '+path);
 assert(keys.every(key=>typeof key==='string'),'Symbol own key at '+path);
 if(array)assert.deepEqual(keys,[...Array.from({length:value.length},(_,i)=>String(i)),'length'],'Sparse or extended array at '+path);
 ancestors.add(value);
 for(const key of keys){
  if(array&&key==='length')continue;
  const descriptor=descriptors[key];
  assert(Object.hasOwn(descriptor,'value')&&descriptor.enumerable,'Non-data or hidden own property at '+path+'.'+key);
  assertPlainJsonTree(descriptor.value,path+'.'+key,ancestors);
 }
 ancestors.delete(value);
}
export function assertVillagePortraitCurrent({map=NPC_PORTRAITS,npcs=NPCS,quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS],arts=VILLAGE_PORTRAIT_IDS.map(id=>artForMaster('npc',id)),allArts=NPCS.map(n=>({id:n.id,art:artForMaster('npc',n.id)}))}={}){
 // JSON digests cannot witness undefined/hidden fields or custom prototypes.
 // Reject those inputs before comparing any complete current contract.
 for(const [name,value] of Object.entries({map,npcs,quests,arts,allArts}))assertPlainJsonTree(value,name);
 assert.equal(portraitDigest(npcs),baseline.npcCatalogSHA256,'All200 current NPC records, including all R20 dialogue, remain exact.');
 assert.equal(portraitDigest(quests),baseline.questCatalogSHA256,'All550 complete current quest records remain exact.');
 assert.deepEqual(map,{...baseline.previousExactMap,...VILLAGE_PORTRAIT_APPROVED},'Only the four reviewed preferences may extend the complete pre-art map.');
 const expectedArts=baseline.allNpcArtAndCards.map(row=>({id:row.id,art:Object.hasOwn(VILLAGE_PORTRAIT_APPROVED,row.id)?{...row.art,preferredImage:VILLAGE_PORTRAIT_APPROVED[row.id]}:row.art}));
 assert.deepEqual(allArts,expectedArts,'All200 ordered current descriptors and fallback bindings are validated before any projection.');
 assert.equal(arts.length,4);assert.equal(new Set(arts.map(a=>a?.id)).size,4);
 for(const art of arts){assert(Object.hasOwn(VILLAGE_PORTRAIT_APPROVED,art?.id),'Unknown target art identity');const {preferredImage,...descriptor}=art;
  assert.deepEqual(descriptor,oldById.get(art.id).art,'Old shared descriptor remains intact: '+art.id);assert.deepEqual(preferredImage,VILLAGE_PORTRAIT_APPROVED[art.id]);
 }
 return true;
}
export function beforeVillagePortraitHtml(html,size=80){
 assertVillagePortraitCurrent();assert.equal(typeof html,'string');
 assert(Object.hasOwn(baseline.targets[0].cards,String(size)),'Use an explicitly captured thumbnail size.');
 let out=html;
 for(const id of VILLAGE_PORTRAIT_IDS){
  const marker='data-npc-art="'+id+'"',current=masterArtThumb('npc',id,size),old=oldById.get(id).cards[size];
  const marked=out.split(marker).length-1,exact=out.split(current).length-1;
  assert.equal(exact,marked,'Every target marker must belong to the complete exact current thumbnail.');
  assert.equal(out.split('src="'+VILLAGE_PORTRAIT_APPROVED[id].path+'"').length-1,exact,'No unbound target image is normalized.');
  out=out.split(current).join(old);
 }
 return out;
}
export function beforeVillagePortraitArtRows(rows){
 assertVillagePortraitCurrent();assertPlainJsonTree(rows,'rows');assert(Array.isArray(rows));assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
 return rows.map(row=>{
  assert(Object.hasOwn(NPC_BY_ID,row.id),'Unknown NPC renderer row');
  if(!Object.hasOwn(VILLAGE_PORTRAIT_APPROVED,row.id))return structuredClone(row);
  const {preferredImage,...descriptor}=row.art;assert.deepEqual(descriptor,oldById.get(row.id).art);assert.deepEqual(preferredImage,VILLAGE_PORTRAIT_APPROVED[row.id]);
  assert.equal(row.html,masterArtThumb('npc',row.id,80),'Complete current thumbnail is required before a historical projection.');
  return {...structuredClone(row),art:structuredClone(descriptor),html:beforeVillagePortraitHtml(row.html,80)};
 });
}
export function beforeVillagePortraitTrace(trace){
 assertVillagePortraitCurrent();assert(Object.hasOwn(NPC_BY_ID,trace?.npcId));assert(Array.isArray(trace.panels));
 const out=structuredClone(trace),region=NPC_BY_ID[trace.npcId].realm;
 out.panels=trace.panels.map(panel=>{
  let html=panel.html;
  if(html===undefined){
   // Older fixtures keep a digest rather than HTML. Reproduce that exact current
   // panel from its saved state and verify it before changing only image markup.
   const states=trace.states.filter(state=>state.label===panel.label);assert.equal(states.length,1);
   const c=structuredClone(states[0].row.current),before=structuredClone(c);
   html=campaignPanel(c,{masterRealm:region,questPinStore:{ids:()=>[]}});assert.deepEqual(c,before);
   assert.equal(portraitDigest(html),panel.sha256,'Current panel hash must match its actual render before projection.');assert.equal(Buffer.byteLength(html),panel.bytes);
  }
  const projected=beforeVillagePortraitHtml(html,80);
  return panel.html===undefined?{...panel,sha256:portraitDigest(projected),bytes:Buffer.byteLength(projected)}:{...panel,html:projected};
 });
 // Deliberately leave states, dialogue, notices, routes, rewards and revisions
 // untouched. The original full-state golden remains authoritative.
 return out;
}
