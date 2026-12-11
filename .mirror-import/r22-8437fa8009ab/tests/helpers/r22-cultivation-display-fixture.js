import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../../dist/game/engine.js';
import {readSave} from '../../dist/game/storage.js';
import {perform,offer} from '../../dist/game/dao-play.js';
import {give,learnJob} from '../../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob} from '../../dist/game/trades/production.js';
import {startGather} from '../../dist/game/trades/land.js';
import {HERBS} from '../../dist/game/trades/catalog.js';
import {CULTIVATION_PILLS,useCultivationPill} from '../../dist/game/cultivation-pills.js';
import {MAX_QI} from '../../dist/game/qi-ledger.js';

export const R22_BASE_SHA='3c4e1b3e9fc7fceacb1513df14fc3ba81e638a70';
export const R22_TIME=Date.UTC(2026,11,10,3);
export const R22_PROVISIONING='Synthetic stage/stocks/observer setup; the four meridians and all pill applications use canonical paid handlers. Short remaining durations, explicit Master ledger stress rows and technical-cap balances are marked fixtures, not naturally earned progression.';
const modifier=(statId,value,extra={})=>({sourceId:'r22:'+statId,targetId:'character',statId,value,operation:'add',scope:'permanent',origin:'master',...extra});
function player(){
 const c=createCharacter({name:'Rate source probe',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r22-rate-preview'},R22_TIME);
 c.id='00000000-0000-4000-8000-000000000022';c.stage=5;c.realmLevel=1;c.stones='100000';c.inventory.channelEssence=100;c.inventory.channelPill=100;c.phamGioi={version:1};
 return c;
}
function channel(c){
 for(const id of ['main_lung','main_largeIntestine','main_stomach','main_spleen']){
  const q=offer(c,'channel',id);assert.equal(q.condition,'');assert.equal(perform(c,'channel',id,'',R22_TIME),true);
 }
 return c;
}
function dose(c,family){
 const pill=CULTIVATION_PILLS.find(p=>p.realm===2&&p.effectType===family);assert(pill);give(c,pill.id,1,3);
 const result=useCultivationPill(c,pill.id,3,{transactionId:'r22-display/'+family,expectedRevision:c.cultivationPills?.revision??0});assert(result.ok,result.message);return c;
}
export function r22CultivationCases(){
 const plain=player(),channels=channel(player());
 const cases={plain,channels,rate:dose(structuredClone(channels),'time_rate'),crit:dose(structuredClone(channels),'crit_rate'),both:dose(dose(structuredClone(channels),'time_rate'),'crit_rate')};
 cases.expiring=structuredClone(cases.both);cases.expiring.cultivationPills.rateBuff.durationRemainingMs=377;cases.expiring.cultivationPills.critBuff.durationRemainingMs=623;cases.expiring.carry=31415;cases.expiring.cultivationPills.qiRemainder='987654';
 cases.masterCap=structuredClone(cases.both);cases.masterCap.master={version:2,revision:0,modifiers:['root_affinity','absorb','world_qi','world_absorb'].map(id=>modifier(id,.3)).concat([modifier('qi_crit',.5),modifier('qi_crit_mult',2.5),modifier('offline_eff',.3)])};
 cases.expiredMaster=structuredClone(channels);cases.expiredMaster.master={version:2,revision:0,modifiers:[modifier('root_affinity',.3,{expiry:R22_TIME}),modifier('qi_crit',.5,{expiry:R22_TIME})]};
 cases.paused=structuredClone(cases.both);cases.paused.training=false;
 cases.cap=structuredClone(cases.both);cases.cap.qi=String(MAX_QI);
 cases.legacyOverCap=structuredClone(cases.both);cases.legacyOverCap.qi='9'.repeat(120);
 cases.novice=player();cases.novice.stage=0;cases.novice.realmLevel=0;
 cases.final=structuredClone(channels);cases.final.stage=40;cases.final.realmLevel=60;
 cases.mine=structuredClone(cases.both);startGather(cases.mine,HERBS[0].id);
 cases.craft=structuredClone(cases.both);const recipe=RECIPES.forge_kiemTruc;learnJob(cases.craft,'smith');for(const [id,n]of Object.entries(recipe.input))give(cases.craft,id,n);obtain(cases.craft,recipe.id);learn(cases.craft,recipe.id);enqueueJob(cases.craft,recipe.id,1,'active');
 for(const c of Object.values(cases)){const s=stats(c);c.hp=Math.min(c.hp,s.hp);c.journey.mp=Math.min(c.journey.mp,s.mana);assert.deepEqual(readSave(c),c);}
 return cases;
}
export function r22EngineTrace(input,offline=false){
 let c=structuredClone(input);const states=[];
 for(const elapsed of [1,137,377,500,623,1000,2123]){advance(c,R22_TIME+elapsed,offline);c=readSave(JSON.parse(JSON.stringify(c)));states.push(structuredClone(c));}
 return states;
}
