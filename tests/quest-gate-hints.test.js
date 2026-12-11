import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {STAGES} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {STORY_QUESTS,reconcileStory,storyProgress} from '../dist/game/site-master/story.js';
import {STORY_CHAPTERS,storyChapterComplete} from '../dist/game/site-master/chapter-policy.js';
import {ensureCampaign,campaignProgress} from '../dist/game/site-master/campaign.js';
import {CAMPAIGN_QUESTS,CAMPAIGN_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {storyPanel,siteMasterControls} from '../dist/ui/site-master-views.js';
import {campaignControls} from '../dist/ui/campaign-views.js';
import {campaignContent} from '../dist/ui/views.js';
import {QUEST_GATE_HINT_LIMIT,questGateHints,questGateHintsView} from '../dist/ui/quest-gate-hints.js';

const T=1796876400000,first='v31.quest.00.01',second='v31.quest.00.02',nextChapter='v31.quest.01.01',ending='master.quest.00.main.20';
const make=()=>createCharacter({name:'Điều kiện QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'quest-gates'},T);
const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);Object.values(value).forEach(freeze);}return value;};
function historical({stage=1,version=2,retained=false,extras=0}={}){
 // Reader-valid historical fixture, not earned progress. Only the later claim
 // under test uses the canonical controller; no natural path is asserted.
 const c=make();c.training=false;c.stage=stage;c.realmLevel=migratedLevel(stage);reconcileStory(c,T);ensureCampaign(c);
 for(const q of STORY_QUESTS.slice(0,4)){c.missions.story.progress[q.id]=q.goal;c.missions.story.claimed[q.id]=true;}
 c.missions.story.version=version;if(version===1)delete c.missions.story.completedChapters;else c.missions.story.completedChapters=retained?{'0':'v31.quest.00.04'}:{};
 for(const q of CAMPAIGN_QUESTS.filter(q=>q.kind==='main'&&q.realm===0).slice(0,extras)){c.missions.campaign.progress[q.id]=q.goal;c.missions.campaign.claimed[q.id]=true;}
 c.extensionForFuture={keep:['gate',8,3,6]};c.missions.story.metadataForFuture={unknownFlag:false};return readSave(c);
}
const hints=(c,kind='story',realm)=>questGateHints(c,{kind,realm});
const article=(html,id)=>html.match(new RegExp('<article[^>]*data-quest-gate="'+id.replaceAll('.','\\.')+'"[^>]*>[\\s\\S]*?</article>'))?.[0]||'';

test('uninitialized and frozen committed views remain pure and bound each hint kind to one known locked row',()=>{
 const c=make(),before=structuredClone(c);freeze(c);storyPanel(c);campaignContent(c,{});hints(c);assert.deepEqual(c,before);assert.equal(c.missions.story,undefined);assert.equal(c.missions.campaign,undefined);
 const active=make();reconcileStory(active,T);ensureCampaign(active);freeze(active);const saved=JSON.stringify(active);
 assert.equal(QUEST_GATE_HINT_LIMIT,1);
 for(const kind of ['story','main','side']){
  const rows=hints(active,kind,0);assert.equal(rows.length,1);assert(rows[0].deficits.length>0);
  const progress=kind==='story'?storyProgress(active):campaignProgress(active,{kind,realm:0});const owner=progress.find(q=>q.id===rows[0].id);assert(!owner.unlocked&&!owner.claimed);
  const html=questGateHintsView(active,{kind,realm:0});assert.equal((html.match(/data-quest-gate=/g)||[]).length,1);assert.doesNotMatch(html,/<button|data-act=|<a\b|href=|<input/);
 }
 assert.equal(JSON.stringify(active),saved);assert.deepEqual(hints(null),[]);assert.deepEqual(hints(active,'invented'),[]);assert.deepEqual(hints(active,'main',11),[]);
});

test('a real first claim removes its prerequisite hint and exposes no controls for the next locked row',async()=>{
 let live=make();live.training=false;reconcileStory(live,T);ensureCampaign(live);const ctx={};let writes=0;
 assert.equal(hints(live)[0].id,second);assert.deepEqual(hints(live)[0].deficits.map(x=>[x.type,x.id]),[['prerequisite',first]]);
 const control=siteMasterControls({get:()=>live,mutate:async fn=>{const draft=structuredClone(live);const result=fn(draft,T);live=readSave(draft);writes++;return result;},refresh(){},show(){},notify(){}});
 const before=BigInt(live.stones);assert(await control.handle('siteStoryClaim',first));assert.equal(writes,1);assert.equal(BigInt(live.stones)-before,BigInt(STORY_QUESTS[0].rewardStones));
 assert.equal(storyProgress(live).find(q=>q.id===second).unlocked,true);assert(!hints(live).some(row=>row.id===second));
 const row=hints(live)[0],html=storyPanel(live),card=article(html,row.id),title=STORY_QUESTS.find(q=>q.id===second).objective;assert(card);assert(card.includes('Hoàn thành nhiệm vụ đang mở ở trên.'));assert(card.includes('data-quest-prerequisite="'+second+'"'));assert(!card.includes(title));assert.equal(html.split(title).length-1,1);assert(row.deficits[0].label.includes(title));assert.doesNotMatch(card,/data-act=|<button|href=/);
 const campaign=campaignContent(live,ctx),next=hints(live,'main',0)[0];assert.equal(next.id,'master.quest.00.main.05');assert.equal(next.deficits[0].id,'v31.quest.00.04');assert(article(campaign,next.id));
 assert(!campaign.includes('campaignClaim:'+next.id));assert.doesNotMatch(article(campaign,next.id),/data-act=|<button|href=/);assert(!campaign.includes('data-quest-pin="'+next.id+'"'));
 assert(article(campaign,next.id).includes(STORY_QUESTS.find(q=>q.id==='v31.quest.00.04').objective),'A prerequisite absent from this panel still needs its exact name');
});

test('view references an already rendered prerequisite without repeating its canonical title or losing its identity',()=>{
 const c=historical(),active=CAMPAIGN_BY_ID['master.quest.00.main.05'],next='master.quest.00.main.06',before=JSON.stringify(c),html=campaignContent(c,{masterRealm:0}),card=article(html,next);
 assert.equal(html.split(active.nameVi).length-1,1);assert(card.includes('Hoàn thành nhiệm vụ đang mở ở trên.'));assert(card.includes('data-quest-prerequisite="'+active.id+'"'));assert(!card.includes(active.nameVi));
 const canonical=hints(c,'main',0)[0];assert.equal(canonical.id,next);assert(canonical.deficits[0].label.includes(active.nameVi));
 const standalone=questGateHintsView(c,{kind:'main',realm:0});assert(standalone.includes(active.nameVi),'Standalone hint retains its canonical named prerequisite');assert.equal(JSON.stringify(c),before);
});

test('new v2 chapter needs canonical twentieth claim even after four legacy objectives, with exact named ending',()=>{
 const c=freeze(historical()),before=JSON.stringify(c),row=hints(c)[0];
 assert.equal(row.id,nextChapter);assert.equal(storyChapterComplete(c,0),false);
 assert.deepEqual(row.deficits.map(p=>[p.type,p.id]),[['chapter',ending]]);
 assert(row.deficits[0].label.includes(CAMPAIGN_BY_ID[ending].nameVi));assert.equal(storyProgress(c).find(q=>q.id===nextChapter).unlocked,false);
 assert(storyPanel(c).includes(CAMPAIGN_BY_ID[ending].nameVi));assert.equal(JSON.stringify(c),before);
});

test('legacy v1 and retained v2 rights never acquire a false canonical-ending deficit',()=>{
 for(const options of [{version:1},{version:2,retained:true}]){
  const c=freeze(historical(options)),before=JSON.stringify(c);assert.equal(storyChapterComplete(c,0),true);assert.equal(storyProgress(c).find(q=>q.id===nextChapter).unlocked,true);
  const rows=hints(c);assert(!rows.some(q=>q.id===nextChapter));assert(rows.every(q=>q.deficits.every(part=>part.type!=='chapter')));
  storyPanel(c);campaignContent(c,{});assert.equal(JSON.stringify(c),before);assert.deepEqual(readSave(c),c);
 }
 const c=freeze(historical({version:1,stage:0})),row=hints(c)[0];assert.equal(row.id,nextChapter);assert.deepEqual(row.deficits,[{type:'stage',minimum:1,label:'Đạt '+STAGES[1].title}]);
 assert(!row.deficits.some(p=>p.type==='chapter'||p.id===ending));
});

test('canonical twentieth campaign claim removes the chapter deficit exactly once while replay retains state',async()=>{
 let live=historical({extras:15});assert.equal(Object.keys(live.missions.story.claimed).length+Object.keys(live.missions.campaign.claimed).length,19);
 assert.equal(hints(live)[0].id,nextChapter);assert.equal(hints(live)[0].deficits[0].id,ending);assert(campaignProgress(live).find(q=>q.id===ending).ready);
 const controls=campaignControls({ctx:{},get:()=>live,mutate:async fn=>{const draft=structuredClone(live);const result=fn(draft,T);live=readSave(draft);return result;},refresh(){},show(){},notify(){},go(){}});
 const before=BigInt(live.stones),rng=live.rng;await controls.handle('campaignClaim:'+ending);
 assert.equal(live.missions.story.completedChapters[0],ending);assert.equal(storyChapterComplete(live,0),true);assert.equal(storyProgress(live).find(q=>q.id===nextChapter).unlocked,true);
 assert(!hints(live).some(q=>q.id===nextChapter));assert.equal(BigInt(live.stones)-before,BigInt(CAMPAIGN_BY_ID[ending].rewardStones));assert.equal(live.rng,rng);
 const paid=structuredClone(live);await controls.handle('campaignClaim:'+ending);assert.deepEqual(live,paid);assert.deepEqual(readSave(live),live);
});

test('stage and missing named prerequisite are independent, with current area and unknown flags adding no invented gates',()=>{
 const c=historical({stage:0}),row=hints(c,'main',1)[0];assert.equal(row.id,'master.quest.01.main.05');
 assert.deepEqual(row.deficits.map(x=>x.type),['stage','prerequisite']);assert.equal(row.deficits[0].minimum,CAMPAIGN_BY_ID[row.id].realmGate);
 assert.equal(row.deficits[1].id,'v31.quest.01.04');assert(row.deficits[1].label.includes(STORY_QUESTS.find(q=>q.id==='v31.quest.01.04').objective));
 const copy=structuredClone(c);copy.journey.area='master.area.village.road';copy.extensionForFuture.requiredFlag=false;copy.missions.story.metadataForFuture.otherAreaRequirement='altar';
 assert.deepEqual(hints(copy),hints(c));assert.deepEqual(hints(copy,'main',1),[row]);
 assert(hints(copy,'side',1).every(q=>q.deficits.every(p=>['stage','prerequisite','chapter'].includes(p.type))));assert(readSave(copy));
});

test('delivery readiness remains separate from unlock hints and owner progress rows can be reused without mutation',()=>{
 const c=historical(),q=CAMPAIGN_BY_ID['master.quest.00.side.04'];
 for(let n=1;n<4;n++){const prior=CAMPAIGN_BY_ID['master.quest.00.side.0'+n];c.missions.campaign.progress[prior.id]=prior.goal;c.missions.campaign.claimed[prior.id]=true;}
 c.inventory[q.targetId]=10;c.journey.locked[q.targetId]=true;const live=freeze(readSave(c)),rows=freeze(campaignProgress(live)),before=JSON.stringify(live);
 const owner=rows.find(row=>row.id===q.id);assert(owner.unlocked&&!owner.ready&&owner.reason.includes('khóa'));
 const hinted=questGateHints(live,{kind:'side',realm:0,rows});assert(!hinted.some(row=>row.id===q.id));assert.deepEqual(hinted,hints(live,'side',0));
 campaignContent(live,{});assert.equal(JSON.stringify(live),before);
});

test('completed main catalogs produce no redundant story/main lock cards or mutations',()=>{
 const c=historical();
 for(const q of STORY_QUESTS){c.missions.story.progress[q.id]=q.goal;c.missions.story.claimed[q.id]=true;}
 for(const q of CAMPAIGN_QUESTS.filter(q=>q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;c.missions.campaign.claimed[q.id]=true;}
 for(const chapter of STORY_CHAPTERS)c.missions.story.completedChapters[chapter.realm]=chapter.endingQuestId;
 const live=freeze(readSave(c)),before=JSON.stringify(live);assert.deepEqual(hints(live),[]);
 for(let realm=0;realm<11;realm++)assert.deepEqual(hints(live,'main',realm),[]);
 assert.doesNotMatch(storyPanel(live),/data-quest-gate-kind="story"/);assert.equal(JSON.stringify(live),before);
});
