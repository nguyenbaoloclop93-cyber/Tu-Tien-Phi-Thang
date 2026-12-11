import {battlePackCap} from './site-master/battle-unlocks.js';
export const huntModes={normal:'Săn thường',elite:'Tinh anh',boss:'Boss',material:'Nguyên liệu',stones:'Linh thạch',safe:'An toàn',challenge:'Thử thách',adaptive:'Thích ứng'};
export const huntDefaults={mode:'normal',size:1,minHp:25,minMp:0,reserve:0,minWin:0,minutes:0,killGoal:0,stoneGoal:0,itemGoal:0,item:''};
export function haltHunt(c){
 const f=c.journey.farm,s=f.session,p=f.policy;if(!p)return '';
 if(p.minutes&&s.elapsed>=p.minutes*60000)return 'Đủ thời lượng săn';
 if(p.killGoal&&(s.kills||0)>=p.killGoal)return 'Đủ số mục tiêu đã hạ';
 if(p.stoneGoal&&BigInt(s.stones)>=BigInt(p.stoneGoal))return 'Đủ linh thạch mục tiêu';
 if(p.itemGoal&&p.item&&(s.collected||0)>=p.itemGoal)return 'Đủ vật phẩm mục tiêu';
 return '';
}
export function estimatedWin(c,hero,e,n){
 const damage=Math.max(1,hero.atk*25/(25+e.def*.8));
 const threat=Math.max(1,e.atk*25/(25+hero.def*.8));
 const race=(c.hp/threat)*(hero.speed+3)/(e.speed+3)/(e.hp/damage)/n**.42;
 return Math.round(100*race*race/(1+race*race));
}
export function pickHunt(c,hero,area,pool,policy,foe,roll){
 const n=Math.max(1,Math.min(battlePackCap(c),policy.size));
 const ranked=pool.map(e=>({e,chance:estimatedWin(c,hero,foe(e.id),n)})).filter(({chance})=>chance>=policy.minWin);
 const eligible=ranked.filter(({e})=>{
  if(policy.mode==='boss')return ['boss','hidden'].includes(e.rank);
  if(policy.mode==='elite')return ['elite','leader'].includes(e.rank);
  if(['normal','safe'].includes(policy.mode))return e.rank==='normal';
  return !['boss','hidden'].includes(e.rank);
 });
 const weight=({e,chance})=>{
  if(policy.mode==='material')return e.loot.filter(r=>r.id===(policy.item||area.resource)).reduce((s,r)=>s+r.chance*(r.min+r.max)/2,0);
  if(policy.mode==='stones')return e.stones*chance/Math.max(1,e.hp);
  if(policy.mode==='safe')return chance;
  if(policy.mode==='challenge')return 100-Math.abs(chance-75);
  if(policy.mode==='adaptive')return 100-Math.abs(chance-(c.journey.farm.session.streak?97:85));
  return 1;
 };
 const best=Math.max(...eligible.map(weight));const ties=eligible.filter(x=>weight(x)===best&&best>0);
 return ties.length?ties[Math.floor(roll()*ties.length)].e:null;
}
