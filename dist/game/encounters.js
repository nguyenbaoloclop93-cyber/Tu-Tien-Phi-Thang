import {battlePackCap} from './site-master/battle-unlocks.js';
export {battlePackCap,battleUnlockStatus,unlockBattleTier} from './site-master/battle-unlocks.js';
import {roles,packCap,legacyPackCap,priorities,counters} from './encounter-catalog.js';
export {roles,packCap,legacyPackCap,priorities,expandRoster} from './encounter-catalog.js';
export function chooseTarget(group,priority,element){
 const alive=group.filter(u=>u.actor.hp>0&&!u.dormant);
 const score=u=>({weak:1-u.actor.hp/u.actor.s.hp,danger:u.actor.s.atk,boss:Number(u.boss),support:Number(['healer','support','summon'].includes(u.role)),element:Number(counters[element]===u.actor.element),defense:u.actor.s.def}[priority]??0);
 return alive.sort((a,b)=>score(b)-score(a)||a.slot-b.slot)[0];
}
export function formation(c,b,e,count,area,enemies,make,roll){
 const n=Math.max(1,Math.min(battlePackCap(c),Math.trunc(Number(count))||1));b.capSnapshot=battlePackCap(c);b.groupLimit=n;if(n===1)return;
 const isBoss=['boss','hidden'].includes(e.rank),members=[e],special=new Set(['healer','control','summon','support'].includes(e.role)?[e.role]:[]);
 for(let i=1;i<n;i++){
  const pool=area.enemies.map(id=>enemies[id]).filter(x=>x.rank==='normal'&&(!['fox','golem'].includes(x.id)||c.stage>=x.stage)&&(!['healer','control','summon','support'].includes(x.role)||(!special.has(x.role)&&special.size<2)));
  const member=pool[Math.floor(roll(b)*pool.length)];members.push(member);if(['healer','control','summon','support'].includes(member.role))special.add(member.role);
 }
 const hp=b.e.s.hp*(isBoss?1+.10*Math.min(n-1,5):n**.72),atk=b.e.s.atk*(isBoss?1+.07*Math.min(n-1,5):n**.42);
 const weights=members.map(x=>roles[x.role||'attack']);
 function share(i,key){if(isBoss&&i===0)return key===1?.70:.60;const start=isBoss?1:0,total=weights.slice(start).reduce((sum,x)=>sum+x[key],0);return weights[i][key]/total*(isBoss?(key===1?.30:.40):1)}
 b.squad=members.map((x,i)=>{const a=make(x);a.s.hp=Math.max(1,Math.round(hp*share(i,1)));a.s.atk=Math.max(1,Math.round(atk*share(i,2)));a.hp=a.s.hp;return {slot:i,instanceId:'hostile:'+i,id:x.id,role:x.role||'attack',actor:a,ready:b.nextE+75*i,phase:1,boss:isBoss&&i===0,position:i%3===2?'Sau':'Trước',dormant:false}});
 if(n>2&&(isBoss||members.some(x=>x.role==='summon')))b.squad.at(-1).dormant=true;
 b.groupLimit=n;b.focus=0;b.e=b.squad[0].actor;b.priority=c.journey.targetPriority||'weak';
}
