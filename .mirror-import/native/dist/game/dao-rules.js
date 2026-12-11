import {STAGES,difficulty} from './data.js';
import {PATHS,DAO_SLOTS,LIMITS,CONDITIONS,resonates} from './dao-config.js';
import {SCROLLS} from './scrolls.js';
import {ARTS} from './arts.js';
import {GIFTS,NODES,PHYSIQUES,MERIDIANS,INHERITANCES} from './traits.js';
import {manualRank,realmOf} from './dao-state.js';

export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export const learned=c=>Object.keys(c.dao.library).filter(id=>c.dao.library[id].learned);
export const bookForArt=Object.fromEntries(Object.values(SCROLLS).filter(b=>b.spell).map(b=>[b.spell,b.id]));
export const hasArt=(c,id)=>Boolean(c.dao.library[bookForArt[id]]?.learned);
export const maxArts=c=>[5,9,13].filter(stage=>c.stage>=stage).length;
export const affinity=(c,b)=>c.dao.primary===b.path?1.25:c.dao.secondary===b.path?1.15:c.dao.primary==='chaos'?1.12:1;
export function studyFactors(c){
 const base=difficulty(c);
 const custom=c.difficulty==='custom'?c.dao.advanced||{}:{};
 return {cost:clamp(custom.cost??(.7+.3*base.enemy),.5,2)*(c.dao.primary==='chaos'?1.25:1),
   insight:clamp(custom.insight??base.rate,.5,2), chance:clamp(custom.chance??base.chance,-20,20),
   demon:clamp(custom.demon??base.enemy,.5,2),reward:base.reward};
}
export function scrollDifficulty(c,b){
 if(c.stage<b.stage)return 'Cần đạt '+STAGES[b.stage].title+'.';
 if(b.root&&!c.dao.roots.includes(b.root)&&c.dao.primary!=='chaos')return 'Cần linh căn tương thích hoặc Hỗn Độn Tu.';
 if(b.physique&&b.physique!==c.dao.physique&&c.dao.wisdom<30)return 'Cần thể chất tương ứng hoặc 30 ngộ tính.';
 return '';
}
export function slotFits(s,b){return DAO_SLOTS[s]?.kinds.includes(b.kind)}
export const chargeCost=(c,base)=>Math.max(1,Math.ceil(base*studyFactors(c).cost));
export const growthBonus=(c,b)=>{
 const state=c.dao.library[b.id], rank=manualRank(state);
 return affinity(c,b)*(1+(state.level-1)*.055+rank*.055+(c.dao.foundation-1)*.025)*(c.dao.roots.some(k=>resonates(k,b.element))?1.08:1);
};
export function sources(c){
 const d=c.dao;if(!d)return [];
 const rows=[];
 const add=(label,bonus,scale=1)=>{if(bonus)rows.push({label,bonus:Object.fromEntries(Object.entries(bonus).map(([k,v])=>[k,v*scale]))})};
 if(d.primary)add(PATHS[d.primary].name,PATHS[d.primary].bonus);
 if(d.secondary)add(PATHS[d.secondary].name,PATHS[d.secondary].bonus,.4);
 if(d.awake)add('Linh căn thức tỉnh',{rate:.012*d.awake,elemental:.006*d.awake,resist:.004*d.awake});
 const resonance=d.elementStudy?.[c.root]||0;
 if(resonance)add('Lĩnh ngộ bản mệnh',{elemental:.0015*resonance,insight:.001*resonance});
 if(d.evolutions)add(PHYSIQUES[d.physique].name,PHYSIQUES[d.physique].bonus,1+Math.min(5,d.evolutions)*.05);
 if(d.foundation>1)add('Căn cơ',{hp:.02,def:.02,rate:.013},d.foundation-1);
 if(d.demons)add('Tâm ma',{rate:-.0015*Math.min(70,d.demons)*studyFactors(c).demon});
 for(const id of Object.keys(d.legacies))add(INHERITANCES[id].name,INHERITANCES[id].bonus);
 for(const [id,lv] of Object.entries(d.gifts))add(GIFTS[id].name,GIFTS[id].bonus,lv);
 for(const [id,lv] of Object.entries(d.nodes))add(NODES[id].name,NODES[id].bonus,lv);
 for(const [id,lv] of Object.entries(d.channels))add(MERIDIANS[id].name,MERIDIANS[id].bonus,lv);
 if(['ren','du','chong','dai','yinWei','yangWei','yinQiao','yangQiao'].every(id=>(d.channels[id]||0)>=3))add('Chu Thiên Viên Mãn',{rate:.09,mana:.12,insight:.06});
 for(const id of new Set(Object.values(d.slots))){
  const book=SCROLLS[id];if(book&&d.library[id]?.learned)add(book.name,book.bonus,growthBonus(c,book));
 }
 return rows;
}
export function combined(c){
 const out={};for(const row of sources(c))for(const [k,v] of Object.entries(row.bonus))out[k]=(out[k]||0)+v;
 return Object.fromEntries(Object.entries(out).map(([k,v])=>[k,clamp(v,-.4,['hp','atk','def','speed','mana','rate'].includes(k)?1.65:.6)]));
}
export function trainedSkill(c,id){
 const book=c.dao.library[bookForArt[id]],skill=ARTS[id],rank=manualRank(book);
 return {...skill,mp:Math.max(1,Math.round(skill.mp*(rank>=3?.86:1)*(c.dao.primary==='spell'?.84:1))),
  cd:Math.round(skill.cd*(rank>=4?.82:1)),mul:skill.mul*(1+Math.min(.1,(c.dao.elementStudy?.[skill.element]||0)*.001)+(c.dao.artLevels[id]||0)*.035+(book?.level||1)*.022+(rank>=2?.09:0)),duration:(rank>=5?1.22:1)+(c.dao.artLevels[id]||0)*.025,
  condition:c.dao.rules[id]||skill.condition,source:SCROLLS[bookForArt[id]]?.name||''};
}
export function fitsCondition(key,b,e){
 const a=b.p,d=b.e;
 return {ready:true,lowHP:a.hp<=a.s.hp*.55,finish:d.hp<=d.s.hp*.4,shield:!!d.fx.shield,boss:['boss','hidden'].includes(e.rank),
  debuff:['burn','poison','freeze','stun','weak','break'].some(k=>a.fx[k]),charge:b.turns>=3,lowMP:a.mp<=a.s.mana*.5,hit:b.daoCombat?.hit===true}[key]===true;
}
export function milestoneValue(c,key){
 const d=c.dao,books=learned(c);
 if(PATHS[key])return Number(!!d.paths[key]);
 return {learned:books.length,mastery:Math.max(0,...books.map(k=>manualRank(d.library[k]))),swordBook:Number(books.some(k=>SCROLLS[k].name==='Vạn Kiếm Quy Tông')),channel:Object.values(d.channels).filter(v=>v>=3).length,foundation:d.foundation,mind:d.resolve,rare:Number(Object.keys(d.gifts).some(k=>GIFTS[k].grade>=4)),physique:d.evolutions,paths:Object.keys(d.paths).length,legacy:Object.keys(d.legacies).length}[key]||0;
}
