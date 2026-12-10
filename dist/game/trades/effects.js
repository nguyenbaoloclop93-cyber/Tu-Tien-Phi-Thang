import {formationBonus} from '../expansion/artifacts.js';
import {gainQi,MAX_QI} from '../qi-ledger.js';
import {cultivationTarget} from '../realm-level.js';
import {catalog,one,PETS,FORMATIONS,TALISMANS} from './catalog-store.js';
import {STAGES,difficulty} from '../data.js';
import {requireGame as need,take,integer,nextMark,trimMarks} from './state.js';
export function tradeBonus(c,kind){
 const p=c.trades;if(!p)return 0;let value=kind==='craft'?formationBonus(c,'craft')*100:0;
 const a=p.array&&one(FORMATIONS,p.array.id);
 if(a?.kind===kind&&p.array.active&&p.array.fuel>0)value+=a.power*(1+(p.array.level-1)*.1);
 const active=p.boosts[kind];if(active&&active.until>p.clock)value+=active.power;
 const pet=p.pet&&one(PETS,p.pet.id);if(pet?.kind===kind&&(!c.expansion?.companions?.activeBeast||c.expansion.companions.activeBeast===p.pet.id))value+=1+Math.min(10,p.pet.level*.5+p.pet.bond*.025);
 if(p.relic&&c.journey.equipped.relic===p.relic.uid){if(kind==='atk')value+=p.relic.level*.6+(p.spirit?.level||0);if(kind==='craft')value+=p.relic.level*.3}
 return value;
}
export function effects(c,s){
 const p=c.trades;if(!p)return;
 for(const k of ['rate','atk','def','speed'])s[k]*=1+tradeBonus(c,k)*.01;
 s.rate*=1-Math.min(.3,p.poison/300);
 s.rate*=1+Math.min(.15,(p.merit.root||0)*.002+(p.merit.channel||0)*.001);
 s.def*=1+Math.min(.18,(p.merit.body||0)*.003);
 s.atk*=1+Math.min(.15,(p.merit.soul||0)*.002);
 s.regen+=(tradeBonus(c,'heal')+tradeBonus(c,'hp'))*.06;s.resist+=tradeBonus(c,'shield')*.003;
 const pet=p.pet&&one(PETS,p.pet.id);
 if(pet?.kind==='hp')s.hp*=1+tradeBonus(c,'hp')*.01;
 if(pet?.kind==='mana')s.mana*=1+tradeBonus(c,'mana')*.01;
 s.life+=p.merit.life||0;
}
export function activateBoost(c,kind,power,ms){
 const p=c.trades,b=p.boosts[kind],active=b&&b.until>p.clock;
 p.boosts[kind]={power:Math.max(active?b.power:0,power),until:Math.max(active?b.until:0,p.clock+ms)};
}
export function dose(c,pill,grade=1){const p=c.trades;if(!p||!pill)return;
 if(pill.kind==='purge'||pill.kind==='calm'){p.poison=Math.max(0,p.poison-Math.max(3,pill.power));return}
 p.poison=Math.min(100,p.poison+Math.max(1,Math.round((3+difficulty(c).enemy*2-(grade||0)*.45)*(c.body==='linh'?.8:1))));
}
export function useProduct(c,id,s,grade=1){
 const x=catalog[id],p=c.trades;need(x&&c.stage>=x.stage&&!c.battle,'Cần đúng cảnh giới và ở ngoài trận.');
 const scale=potency(c,id,grade);
 const power=Math.max(1,Math.round(x.power*scale));
 if(x.kind==='heal'){need(c.hp<s.hp,'Sinh mệnh đã đầy.');c.hp=Math.min(s.hp,c.hp+Math.ceil(s.hp*power/100))}
 else if(x.kind==='mana'){need(c.journey.mp<s.mana,'Linh lực đã đầy.');c.journey.mp=Math.min(s.mana,c.journey.mp+Math.ceil(s.mana*power/100))}
 else if(x.kind==='qi'){need(BigInt(c.qi)<MAX_QI,'Kho tu vi đã đạt giới hạn kỹ thuật.');const amount=cultivationTarget(c)*BigInt(power)/100n;gainQi(c,amount)}
 else if(x.kind==='break'){activateBoost(c,'break',Math.min(18,power),180000)}
 else if(['attack','guard'].includes(x.kind)){activateBoost(c,x.kind==='attack'?'atk':'def',Math.min(30,power),120000)}
 else if(x.kind==='calm'){c.dao.demons=Math.max(0,c.dao.demons-power)}
 else if(x.kind==='purge'){need(p.poison>0||c.dao.demons>0,'Chưa cần thanh lọc.');c.dao.demons=Math.max(0,c.dao.demons-2)}
 else if(['root','body','channel','soul','life'].includes(x.kind)){const limit=x.kind==='life'?30:60;need((p.merit[x.kind]||0)<limit,'Đã đạt giới hạn bồi bổ.');p.merit[x.kind]=Math.min(limit,(p.merit[x.kind]||0)+power)}
 else throw Error('Đan phương chưa phù hợp.');
}
export function syncGrades(c){
 for(const [id,grades] of Object.entries(c.trades.qualities)){
  let excess=Object.values(grades).reduce((a,b)=>a+b,0)-(c.inventory[id]||0);
  for(let q=0;q<=5&&excess>0;q++){const n=Math.min(excess,grades[q]||0);if(n){grades[q]-=n;excess-=n;if(!grades[q])delete grades[q]}}
  trimMarks(c,id);
 }
}
export function bestDose(c,id){const d=c.trades?.qualities[id];if(!d)return 1;
 const sum=Object.values(d).reduce((a,b)=>a+b,0);if(sum<(c.inventory[id]||0))return 1;
 return Number(Object.keys(d).sort((a,b)=>a-b)[0]||1);
}
export function charmEffect(c,id,auto=false){
 const t=one(TALISMANS,id),p=c.trades;need(t&&c.stage>=t.stage&&(!p.charm||p.charm.ready<=p.clock),'Phù chưa sẵn sàng.');
 const g=bestDose(c,id);take(c,id,1);activateBoost(c,t.kind,t.power*(1+.05*g),t.seconds*1000);
 p.charm={id,auto,ready:p.clock+45000};
}

export function potency(c,id,grade){
 const p=c.trades;if(!p)return 1;
 return Math.max(.65,1+.06*Math.max(0,grade-1)+nextMark(c,id,grade)*.02-Math.min(.25,p.poison*.0025));
}
