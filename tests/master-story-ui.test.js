import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {masterPanel,masterControls} from '../dist/ui/master-views.js';
import {STORY_QUESTS,STORY_NPCS,reconcileStory,claimStoryQuest} from '../dist/game/master/story.js';

const T=1760000000000;
const make=()=>createCharacter({name:'Người đọc truyện',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r17-ui'},T);
function controls(initial){
 let character=initial,shown='',mutations=0,closed=0;
 const api=masterControls({get:()=>character,mutate:async fn=>{
  const copy=structuredClone(character),result=fn(copy,T);character=copy;mutations++;return result;
 },refresh:()=>{},show:html=>{shown=html;},close:()=>{closed++;},notify:()=>{},enqueue:fn=>fn()});
 return {api,get character(){return character;},get shown(){return shown;},get mutations(){return mutations;},get closed(){return closed;}};
}

test('story and NPC presentation reads do not create or migrate any save state',()=>{
 const c=make(),before=structuredClone(c);
 for(const page of ['world','codex']){
  const html=masterPanel(c,page);
  assert.match(html,/0 \/ 220 chính · 0 \/ 330 phụ/);
  assert.match(html,/Đã gặp 0 \/ 200/);
  assert(!/\b(?:undefined|NaN)\b/.test(html));
 }
 assert.deepEqual(c,before);
});

test('the .04 choice is not labelled as the expanded chapter ending; .20 is',()=>{
 const c=make();reconcileStory(c,T);
 for(const q of STORY_QUESTS.filter(q=>q.realm===0&&Number(q.id.split('.').at(-1))<4)){
  c.missions.story.progress[q.id]=q.goal;c.missions.story.claimed[q.id]=true;
 }
 const first=masterPanel(c,'world');
 assert.match(first,/data-act="masterStory:v31\.quest\.00\.04"[^>]*>Nhận thưởng<\/button>/);
 assert(!first.includes('Kết chương và nhận thưởng'));
 for(const q of STORY_QUESTS.filter(q=>q.realm===0&&Number(q.id.split('.').at(-1))<20)){
  c.missions.story.progress[q.id]=q.goal;c.missions.story.claimed[q.id]=true;
 }
 assert.match(masterPanel(c,'world'),/data-act="masterStory:v31\.quest\.00\.20"[^>]*>Kết chương và nhận thưởng<\/button>/);
});

test('dialogue opens without mutation; continue and skip share the explicit talk action',async()=>{
 const c=make(),ui=controls(c),before=structuredClone(c),npc=STORY_NPCS.find(n=>n.realm===0);
 await ui.api.handle('masterNpc:'+npc.id);
 assert.equal(ui.mutations,0);assert.deepEqual(ui.character,before);
 assert(ui.shown.includes(npc.name));
 assert.equal((ui.shown.match(new RegExp('data-act="masterTalk:'+npc.id.replaceAll('.','\\.')+'"','g'))||[]).length,2);
 assert(ui.shown.includes('Tiếp tục'));assert(ui.shown.includes('Bỏ qua lời thoại'));
 const stones=ui.character.stones;
 await ui.api.handle('masterTalk:'+npc.id);
 assert.equal(ui.character.missions.story.npcs[npc.id],true);
 assert.equal(ui.character.stones,stones);assert.equal(ui.closed,1);
 await ui.api.handle('masterTalk:'+npc.id);
 assert.equal(ui.character.stones,stones);
});

test('delivery UI calls the shared action, consumes once, then exposes a one-time claim',async()=>{
 const c=make();reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.01',T);
 c.inventory.herb=5;
 const ui=controls(c),before=BigInt(c.stones),id='v32.side.00.1';
 assert(masterPanel(c,'world').includes('data-act="masterDeliver:'+id+'"'));
 await ui.api.handle('masterDeliver:'+id);
 const count=ui.character.inventory.herb||0;
 assert(count<5);assert.equal(BigInt(ui.character.stones),before);
 assert(masterPanel(ui.character,'world').includes('data-act="masterStory:'+id+'"'));
 await ui.api.handle('masterDeliver:'+id);
 assert.equal(ui.character.inventory.herb||0,count);
 await ui.api.handle('masterStory:'+id);
 const paid=ui.character.stones;assert(BigInt(paid)>before);
 await ui.api.handle('masterStory:'+id);
 assert.equal(ui.character.stones,paid);
});

test('known NPC dialogue can be replayed away from its area without granting interaction',async()=>{
 const ui=controls(make()),npc=STORY_NPCS.find(n=>n.realm===0);
 await ui.api.handle('masterTalk:'+npc.id);
 ui.character.journey.area='forest';
 const snapshot=structuredClone(ui.character),writes=ui.mutations;
 await ui.api.handle('masterNpc:'+npc.id);
 assert(ui.shown.includes(npc.name));assert(!ui.shown.includes('data-act="masterTalk:'));
 assert.equal(ui.mutations,writes);assert.deepEqual(ui.character,snapshot);
 await assert.rejects(()=>ui.api.handle('masterTalk:'+npc.id));
 assert.deepEqual(ui.character,snapshot);
});

test('unknown NPC commands fail without opening a dialog or touching character state',async()=>{
 const c=make(),ui=controls(c),snapshot=structuredClone(c);
 await assert.rejects(()=>ui.api.handle('masterNpc:__proto__'));
 assert.equal(ui.shown,'');assert.equal(ui.mutations,0);assert.deepEqual(ui.character,snapshot);
});

test('previous quest dialogue remains readable without repeating its progress or reward',async()=>{
 const c=make();reconcileStory(c,T);
 for(const q of STORY_QUESTS.filter(q=>q.realm===0&&Number(q.id.split('.').at(-1))<=4)){
  c.missions.story.progress[q.id]=q.goal;c.missions.story.claimed[q.id]=true;
 }
 const ui=controls(c),npc=STORY_NPCS.find(n=>n.realm===0);
 await ui.api.handle('masterTalk:'+npc.id);
 const before=structuredClone(ui.character),writes=ui.mutations;
 await ui.api.handle('masterNpc:'+npc.id);
 assert(ui.shown.includes('Lời thoại đã qua'));
 assert(ui.shown.includes(npc.questDialogue['v31.quest.00.05'][0]));
 assert.equal(ui.mutations,writes);assert.deepEqual(ui.character,before);
});
