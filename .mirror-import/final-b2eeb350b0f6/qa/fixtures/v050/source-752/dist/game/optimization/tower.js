import {AREAS,ENEMIES} from '../world-store.js';
import {realmOf} from '../expansion/catalog-core.js';
import {credit,requirePeace} from '../expansion/state.js';
import {startBattle,visit,retreat,gate} from '../combat.js';
import {ensureOptimization,appendJournal,validTime,reconcileState,decimal} from './state.js';
import {towerDefinition} from './deterministic.js';
import {readSave} from '../storage.js';
export function towerFloorInfo(c,floor=(c.optimization?.tower.cleared||0)+1,now=c.lastAt){
 const def=towerDefinition(floor);if(!def)return null;const {realm,enemy,boss}=def,area=AREAS[def.area];
 let reason=realmOf(c)<realm?'Cần đạt đại cảnh giới '+realm:null;
 if(!reason&&boss&&(c.journey.visits[area.id]||0)<3)reason='Cần 3 chiến thắng tại '+area.name;
 if(!reason&&(c.journey.bosses[enemy]?.next||0)>now)reason='Boss đang hồi phục';
 return {...def,available:!reason,reason};
}
export function startTowerChallenge(c,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thời gian không hợp lệ.');
 requirePeace(c);settleTower(c,now);const t=ensureOptimization(c,now).tower;
 if(t.active)throw Error('Đang có một trận thí luyện.');const info=towerFloorInfo(c,t.cleared+1,now);
 if(!info)throw Error('Đã hoàn tất 100 tầng thí luyện.');if(!info.available)throw Error(info.reason);
 const working=structuredClone(c);visit(working,info.area,now);
 const blocked=gate(working,ENEMIES[info.enemy],now);if(blocked)throw Error(blocked);
 startBattle(working,info.enemy,now,false,1);
 working.optimization.tower.active={floor:info.floor,enemy:info.enemy,receipt:working.battle.receipt,started:now};
 appendJournal(working,'tower','Thí luyện tầng '+info.floor,info.name+(info.boss?' · Boss':''),now);
 readSave(working);
 reconcileState(c,working);return c.optimization.tower.active;
}
export function settleTower(c,now=c.lastAt){
 const t=c.optimization?.tower;if(!t?.active||c.battle)return false;
 const active=t.active,f=c.journey.lastFight,info=towerFloorInfo(c,active.floor,now);
 if(!info||active.floor!==t.cleared+1||active.enemy!==info.enemy)throw Error('Tiến trình tháp không khớp.');
 if(active.wonAt===undefined&&(!f||f.receipt!==active.receipt||f.id!==active.enemy||f.at<active.started)){t.lastResult={floor:active.floor,result:'interrupted',at:now};t.active=null;return false}
 const result=active.wonAt!==undefined?'win':f.result,at=active.wonAt??f.at;
 if(result==='win'){
  // A full bag must not erase a proved victory if a later ordinary fight
  // replaces journey.lastFight. Persist the receipt until all rewards fit.
  active.wonAt=at;
  if(!decimal(String(BigInt(c.stones)+BigInt(info.reward.stones)))||Object.entries(info.reward.items).some(([id,n])=>(c.inventory[id]||0)+n>999999999))return false;
  c.stones=String(BigInt(c.stones)+BigInt(info.reward.stones));for(const [id,n] of Object.entries(info.reward.items))credit(c,id,n);
  t.cleared=active.floor;
 }
 t.lastResult={floor:active.floor,result,at};t.active=null;
 appendJournal(c,'tower','Thí luyện tầng '+active.floor,result==='win'?'Vượt tầng · nhận thưởng lần đầu':result==='loss'?'Chưa vượt qua':'Đã rút lui',now);return true;
}
export function abandonTowerChallenge(c,now=c.lastAt){
 const t=c.optimization?.tower;if(!t?.active)return false;
 if(c.battle?.receipt===t.active.receipt)retreat(c,now);
 return settleTower(c,now);
}
export function towerView(c,now=c.lastAt){
 const t=c.optimization?.tower||{cleared:0,active:null,lastResult:null},next=towerFloorInfo(c,t.cleared+1,now);
 return {cleared:t.cleared,total:100,nextFloor:Math.min(100,t.cleared+1),complete:t.cleared===100,active:t.active?{...t.active}:null,next,lastResult:t.lastResult?{...t.lastResult}:null};
}
