import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readSave,previewImport} from '../dist/game/storage.js';
import {visit} from '../dist/game/combat.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {GOODS} from '../dist/game/items.js';
import {markItem} from '../dist/game/bag.js';
import {REALMS} from '../dist/game/data.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,CAMPAIGN_BY_ID,NPCS,NPC_BY_ID,TRIAL_BY_ID,CAMPAIGN_COUNTS} from '../dist/game/site-master/campaign-catalog.js';
import {campaignProgress,talkToNpc,claimCampaignQuest,trialProgress} from '../dist/game/site-master/campaign.js';
import {configureMasterOps} from '../dist/game/site-master/actions.js';
import {configureAutomation} from '../dist/game/optimization/state.js';
import {GLACIER_SIDE_QUEST_TEXT,withGlacierSideQuestText} from '../dist/game/site-master/glacier-side-story-copy.js';
import {campaignPanel,campaignControls} from '../dist/ui/campaign-views.js';
import {masterArtThumb} from '../dist/ui/master-art.js';
import {questPinButton} from '../dist/ui/quest-pins.js';
import {glacierSideBaseline as b,assertGlacierSidePreservation,beforeGlacierSideText} from './helpers/glacier-side-story-contract.js';
import {GLACIER_SIDE_ROWS,glacierSideCharacter,prepareGlacierSideObjective,completeGlacierSideThrough} from './helpers/glacier-side-story-fixture.js';

import {beforeR18RegionalCombatJournal} from './helpers/r18-regional-combat-journal-contract.js';

const clone=structuredClone;
const oldById=new Map(b.before.map(q=>[q.id,q]));
const pinStore={ids:()=>[]};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canonicalBefore=JSON.parse(fs.readFileSync(new URL('./fixtures/site-glacier-side-canonical-before.json',import.meta.url),'utf8'));
let complete;
const fullRun=()=>complete??=completeGlacierSideThrough();

// Execute the actual renderer body with a controlled catalog query. This lets
// the test supply hostile presentation strings without changing runtime data.
const viewSource=fs.readFileSync(new URL('../dist/ui/campaign-views.js',import.meta.url),'utf8');
const viewBody=viewSource.slice(viewSource.indexOf('const esc='),viewSource.indexOf('export function campaignControls')).replaceAll('export function ','function ');
function panelWithRows(rows){
 const deps={AREAS,ENEMIES,GOODS,REALMS,NPCS,NPC_BY_ID,TRIAL_BY_ID,CAMPAIGN_COUNTS,masterArtThumb,questPinButton,questPinStore:pinStore,campaignProgress:()=>rows,trialProgress};
 return new Function(...Object.keys(deps),viewBody+'\nreturn campaignPanel;')(...Object.values(deps));
}
function oldPresentation(rows){return rows.map(q=>oldById.has(q.id)?{...q,nameVi:oldById.get(q.id).nameVi,desc:oldById.get(q.id).desc}:q);}
function projectClaimLogText(c){
 assertGlacierSidePreservation();
 const out=beforeR18RegionalCombatJournal(c,'glacier');let changed=0;
 for(const entry of out.logs){
  for(const q of GLACIER_SIDE_ROWS){
   const suffix=entry.text.slice(q.nameVi.length);
   if(entry.text.startsWith(q.nameVi)&&/^ · \+\d+ linh thạch\.$/.test(suffix)){
    entry.text=oldById.get(q.id).nameVi+suffix;changed++;break;
   }
  }
 }
 assert.equal(changed,30,'only the 30 new canonical quest-claim log titles are projected');
 return out;
}
function stripPresentation(html){
 let out=html;
 for(const q of GLACIER_SIDE_ROWS){out=out.replaceAll('<p class="muted">'+esc(q.desc)+'</p>','').replaceAll(esc(q.nameVi),esc(oldById.get(q.id).nameVi));}
 return out;
}
function deliveryFixture(q){
 const c=glacierSideCharacter(),number=Number(q.id.slice(-2)),start=Math.floor((number-1)/6)*6+1;
 // A bounded guard fixture provisions prerequisite progress; each receipt is
 // still canonical. The separate fullRun earns every objective from handlers.
 for(let n=start;n<number;n++){
  const prior=CAMPAIGN_BY_ID['master.quest.05.side.'+String(n).padStart(2,'0')];
  c.missions.campaign.progress[prior.id]=prior.goal;assert(claimCampaignQuest(c,prior.id,c.lastAt).claimed);
 }
 c.inventory[q.targetId]=q.goal+5;assert.deepEqual(readSave(c),c);return c;
}
function rejectUnchanged(c,q,pattern){
 assert.deepEqual(readSave(c),c);const before=clone(c);
 assert.equal(campaignProgress(c).find(x=>x.id===q.id).ready,false);
 assert.throws(()=>claimCampaignQuest(c,q.id,c.lastAt),pattern);assert.deepEqual(c,before);
}

test('glacier side text changes exactly 30 rows and preserves 550 mechanics, 220 main, 300 other side, all actors and trials',()=>{
 const proof=assertGlacierSidePreservation();assert.equal(proof.ids.size,30);
 assert.deepEqual(beforeGlacierSideText(GLACIER_SIDE_ROWS),b.before);
});

test('all30 glacier descriptions follow actual materials, enemy roles, NPC targets and the75-second trial',()=>{
 assert.equal(Object.keys(GLACIER_SIDE_QUEST_TEXT).length,30);
 assert.equal(new Set(GLACIER_SIDE_ROWS.map(q=>q.nameVi)).size,30);assert.equal(new Set(GLACIER_SIDE_ROWS.map(q=>q.desc)).size,30);
 const words=['không','một','hai','ba','bốn','năm','sáu'];
 for(const q of GLACIER_SIDE_ROWS){
  assert.equal(q.nameVi,GLACIER_SIDE_QUEST_TEXT[q.id].nameVi);assert.equal(q.desc,GLACIER_SIDE_QUEST_TEXT[q.id].desc);
  assert(Object.isFrozen(q));assert(Object.isFrozen(GLACIER_SIDE_QUEST_TEXT[q.id]));assert(q.nameVi.length<=40);assert(q.desc.length>=100&&q.desc.length<=220,q.id);assert(!q.nameVi.endsWith(' · Huyền Băng Cốc'));assert(!/[<>]|TODO|placeholder/i.test(q.desc));
  if(q.event==='npcTalked'){const n=NPC_BY_ID[q.targetId];assert(q.desc.includes(n.nameVi),q.id);assert(q.desc.includes(AREAS[n.areaId].name),q.id);}
  if(q.event==='areaEntered')assert(q.desc.includes(AREAS[q.targetId].name),q.id);
  if(q.event==='enemyDefeated'){assert(q.desc.includes(ENEMIES[q.targetId].name),q.id);assert(q.desc.toLocaleLowerCase('vi').includes(words[q.goal]+' '),q.id);}
  if(q.event==='deliverItems'){assert(q.desc.includes(GOODS[q.targetId].name),q.id);assert(q.desc.toLocaleLowerCase('vi').includes(words[q.goal]+' '),q.id);}
  if(q.event==='trialCompleted'){
   const t=TRIAL_BY_ID[q.targetId];assert(q.desc.includes(t.nameVi.split(' · ')[0]),q.id);assert(q.desc.includes(AREAS[t.areaId].name),q.id);assert(q.desc.includes(ENEMIES[t.enemyId].name),q.id);
   if(t.condition==='time')assert(q.desc.includes(t.timeMs/1000+' giây'),q.id);
  }
 }
 for(const n of [6,12,18,24,30]){const q=GLACIER_SIDE_ROWS[n-1];assert.notEqual(q.targetId,q.npcId);assert(q.desc.includes(NPC_BY_ID[q.targetId].nameVi));}
 assert.equal(AREAS.glacier.name,'Huyền Băng Cốc');assert.equal(TRIAL_BY_ID[GLACIER_SIDE_ROWS[28].targetId].enemyId,'snowvulture');
 for(const [index,role,word] of [[2,'healer','hồi phục'],[8,'attack','phá giáp'],[14,'support','hộ thể'],[20,'mage','hỏa pháp'],[26,'poison','dùng độc']]){const q=GLACIER_SIDE_ROWS[index];assert.equal(ENEMIES[q.targetId].role,role);assert(q.desc.includes(word),q.id);}
 assert.equal(ENEMIES[GLACIER_SIDE_ROWS[2].targetId].skills.includes('mend'),true);
 assert.equal(TRIAL_BY_ID[GLACIER_SIDE_ROWS[22].targetId].enemyId,'snowstoat');assert(GLACIER_SIDE_ROWS[22].desc.toLocaleLowerCase('vi').includes('chồn tuyết'));
 for(const id of ['missing','__proto__','constructor','master.quest.01.side.01','master.quest.05.main.05']){const q={id,nameVi:'untouched'};assert.equal(withGlacierSideQuestText(q),q);}
});

test('five six-step chains keep their original prerequisites and cannot receive future shared-NPC progress early',()=>{
 const c=glacierSideCharacter(),heads=[1,7,13,19,25].map(n=>'master.quest.05.side.'+String(n).padStart(2,'0'));
 assert.deepEqual(campaignProgress(c,{kind:'side',realm:5}).filter(q=>q.unlocked).map(q=>q.id),heads);
 for(let i=0;i<30;i++){
  const q=GLACIER_SIDE_ROWS[i],expected=i%6===0?'v31.quest.05.01':GLACIER_SIDE_ROWS[i-1].id;assert.equal(q.prerequisite,expected);
  if(i%6){const before=clone(c);assert.throws(()=>claimCampaignQuest(c,q.id,c.lastAt));assert.deepEqual(c,before);}
 }
 visit(c,NPC_BY_ID['master.npc.glacier.guide'].areaId,c.lastAt);talkToNpc(c,'master.npc.glacier.guide',c.lastAt);
 assert.equal(c.missions.campaign.progress['master.quest.05.side.01'],1);
 for(const id of ['master.quest.05.side.12','master.quest.05.side.30'])assert.equal(c.missions.campaign.progress[id],undefined);
 assert.deepEqual(readSave(c),c);
});

test('all 30 actual objectives and canonical claims preserve exact gameplay, battle receipts and RNG; all 30 claim replays are inert',()=>{
 const {c,receipts,events}=fullRun();assert.equal(receipts.length,30);assert.equal(receipts.reduce((n,r)=>n+r.rewardStones,0),675);
 assert.equal(events.filter(e=>e.event==='enemyDefeated').length,20);assert.equal(events.filter(e=>e.event==='trialCompleted').length,9);
 assert.deepEqual({c:asR22(projectClaimLogText(c)),receipts,events},canonicalBefore);
 assert.deepEqual(c.extensionForFuture,{glacierSide:['keep',8,3]});assert.deepEqual(readSave(c),c);
 for(const realm of [0,1,2,3,4])assert.equal(c.missions.story.completedChapters[realm],'master.quest.0'+realm+'.main.20');assert.equal(c.missions.story.completedChapters[5],undefined);
 for(const raw of [JSON.stringify(c),JSON.stringify({current:c,backup:null})]){const before=clone(c),preview=previewImport(raw);assert.deepEqual(preview.character,c);assert.equal(preview.toVersion,8);assert.deepEqual(c,before);}
 const replay=clone(c),before=clone(replay);
 for(const q of GLACIER_SIDE_ROWS)assert.deepEqual(claimCampaignQuest(replay,q.id,replay.lastAt),{claimed:false,id:q.id,rewardStones:0});
 assert.deepEqual(replay,before);
});

for(const q of GLACIER_SIDE_ROWS.filter(q=>q.event==='deliverItems'))test(q.id+' keeps lock, bag-star and both reserve guards with an exact boundary debit',()=>{
 for(const kind of ['insufficient','locked','starred','masterReserve','optReserve']){
  const c=deliveryFixture(q);
  if(kind==='insufficient'){if(q.goal===1)delete c.inventory[q.targetId];else c.inventory[q.targetId]=q.goal-1;}
  if(kind==='locked')markItem(c,q.targetId,'locked',true);
  if(kind==='starred')markItem(c,q.targetId,'favorite',true);
  if(kind==='masterReserve')configureMasterOps(c,{itemReserve:6});
  if(kind==='optReserve')configureAutomation(c,{budget:{itemReserve:{[q.targetId]:6}}},c.lastAt);
  rejectUnchanged(c,q,kind.endsWith('Reserve')||kind==='insufficient'?/dự trữ/:/khóa hoặc yêu thích/);
  if(kind==='insufficient')c.inventory[q.targetId]=q.goal+5;
  if(kind==='locked')markItem(c,q.targetId,'locked',false);
  if(kind==='starred')markItem(c,q.targetId,'favorite',false);
  configureMasterOps(c,{itemReserve:5});configureAutomation(c,{budget:{itemReserve:{[q.targetId]:5}}},c.lastAt);
  assert.deepEqual(readSave(c),c);assert(campaignProgress(c).find(x=>x.id===q.id).ready);
  const stones=BigInt(c.stones),rng=c.rng;assert.deepEqual(claimCampaignQuest(c,q.id,c.lastAt),{claimed:true,id:q.id,rewardStones:q.rewardStones});
  assert.equal(c.inventory[q.targetId],5);assert.equal(BigInt(c.stones)-stones,BigInt(q.rewardStones));assert.equal(c.rng,rng);assert.deepEqual(readSave(c),c);
  const once=clone(c);assert.equal(claimCampaignQuest(c,q.id,c.lastAt).claimed,false);assert.deepEqual(c,once);
 }
});

test('the actual campaign controller claims all 30 through a strict draft writer with canonical whole-state parity',async()=>{
 let c=glacierSideCharacter(),writes=0;const notifications=[];
 const ui=campaignControls({ctx:{},get:()=>c,mutate:async fn=>{const next=clone(c);await fn(next,c.lastAt);c=readSave(next);writes++;},refresh(){},show(){},notify:m=>notifications.push(m),go(){},pinStore});
 for(const q of GLACIER_SIDE_ROWS){
  prepareGlacierSideObjective(c,q);const manual=clone(c);claimCampaignQuest(manual,q.id,manual.lastAt);
  assert.equal(await ui.handle('campaignClaim:'+q.id),true);assert.deepEqual(c,manual,q.id);assert.deepEqual(readSave(c),c);
 }
 assert.equal(writes,30);assert.equal(notifications.length,30);assert(notifications.every(x=>x==='Đã ghi nhận nhiệm vụ và nhận thưởng.'));
 assert.deepEqual(c,fullRun().c);
 const before=clone(c);await ui.handle('campaignClaim:'+GLACIER_SIDE_ROWS[29].id);assert.deepEqual(c,before);assert.equal(notifications.at(-1),'Nhiệm vụ đã nhận thưởng.');
 // This is a strict writer model, not an IndexedDB/browser assertion.
});

test('active and completed panels render the new copy once while actions, objectives and rewards remain byte-identical',()=>{
 for(const c of [glacierSideCharacter(),clone(fullRun().c)]){
  const before=clone(c),rows=campaignProgress(c),actual=campaignPanel(c,{masterRealm:5,questPinStore:pinStore});
  const old=panelWithRows(oldPresentation(rows))(c,{masterRealm:5,questPinStore:pinStore});
  assert.equal(stripPresentation(actual),old);assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
  const visible=rows.filter(q=>q.kind==='side'&&q.realm===5&&(q.unlocked||q.claimed));assert.equal(visible.length,c.missions.campaign.claimed[GLACIER_SIDE_ROWS[29].id]?30:5);
  for(const q of visible)assert.equal(actual.split(esc(GLACIER_SIDE_QUEST_TEXT[q.id].desc)).length-1,1,q.id);
 }
 const history=campaignPanel(fullRun().c,{masterRealm:5,questPinStore:pinStore});
 for(const q of GLACIER_SIDE_ROWS)assert(history.includes('✓ '+esc(q.nameVi)));
});

test('the real active/history renderer escapes hostile title and description data without mutating saves',()=>{
 const c=glacierSideCharacter(),before=clone(c),base=campaignProgress(c).find(q=>q.id===GLACIER_SIDE_ROWS[0].id);
 const title='<img src=x onerror="bad()"> & \'title\'',desc='<script>bad()</script> & "desc"';
 for(const claimed of [false,true]){
  const q={...base,nameVi:title,desc,claimed,unlocked:true,ready:!claimed},html=panelWithRows([q])(c,{masterRealm:5,questPinStore:pinStore});
  assert(html.includes(esc(title)));assert.equal(html.split(esc(desc)).length-1,1);assert(!html.includes(title));assert(!html.includes(desc));
  assert(!html.includes('<script>'));assert(!html.includes('<img src=x'));assert.deepEqual(c,before);
 }
});

test('strict presentation projections reject modified text, mechanics, main quests and other side rows',()=>{
 const rows=[...STORY_QUESTS,...CAMPAIGN_QUESTS];
 for(const [id,key,value] of [[GLACIER_SIDE_ROWS[0].id,'desc','unreviewed'],[GLACIER_SIDE_ROWS[0].id,'goal',2],['v31.quest.05.01','desc','unreviewed'],['master.quest.01.side.01','nameVi','unreviewed']]){
  assert.throws(()=>assertGlacierSidePreservation(rows.map(q=>q.id===id?{...q,[key]:value}:q)));
 }
 assert.throws(()=>beforeGlacierSideText([{...GLACIER_SIDE_ROWS[0],desc:'unreviewed'}]));
 const changedNPC=clone(NPCS);changedNPC[0].dialogue[0]+=' unreviewed';assert.throws(()=>assertGlacierSidePreservation(rows,changedNPC));
 const c=deliveryFixture(GLACIER_SIDE_ROWS[3]);c.trades.favorite.mat11=true;
 assert.throws(()=>readSave(c),'mat11 is not a trade-catalog favorite; this invalid construction is not a gameplay claim fixture');
});
