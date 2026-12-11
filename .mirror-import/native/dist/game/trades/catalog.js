import {SUPPLIES,WILD} from './supplies.js';
export {SUPPLIES,WILD};
import {HERBS,ORES,REFINED,TREASURES,PETS} from './materials.js';
import {PILLS,FURNACES,FLAMES} from './remedies.js';
import {FORMATIONS,TALISMANS,CLUES} from './sigils.js';
import {GUILDS,ORDERS,TROPHIES,TOOLS} from './merchants.js';
import {CULTIVATION_PILLS} from '../cultivation-pill-catalog.js';
export {HERBS,ORES,REFINED,TREASURES,PETS,PILLS,FURNACES,FLAMES,FORMATIONS,TALISMANS,CLUES,GUILDS,ORDERS,TROPHIES,TOOLS};
export const EGGS=PETS.map(x=>({...x,id:'egg_'+x.id,name:'Trứng '+x.name,use:'Giám định rồi ấp tại Ngự Thú.'}));
// Every ingredient is a verified herb in the same realm, in stable catalogue order.
export const CULTIVATION_PILL_PRODUCTS=CULTIVATION_PILLS.map(p=>{
 const herbs=HERBS.filter(h=>h.stage>=p.stage&&h.stage<=p.stage+3);
 if(herbs.length<2)throw Error('Thiếu ánh xạ dược liệu cho '+p.id);
 const quantities=p.effectType==='fixed_exp'?[3,2]:p.effectType==='time_rate'?[4,2]:[4,3];
 const input=Object.fromEntries(herbs.slice(0,2).map((h,i)=>[h.id,quantities[i]]));
 const inputValue=herbs.slice(0,2).reduce((v,h,i)=>v+h.price*quantities[i],0);
 return {...p,stage:Math.max(p.stage,herbs[0].stage,herbs[1].stage),input,inputValue,price:Math.max(1,Math.floor(inputValue*.5)),marketGrade:2};
});
export const groups={egg:EGGS,wild:WILD,supply:SUPPLIES,herb:HERBS,ore:ORES,refined:REFINED,treasure:TREASURES,pill:[...PILLS,...CULTIVATION_PILL_PRODUCTS],array:FORMATIONS,charm:TALISMANS};
export const catalog=Object.fromEntries(Object.entries(groups).flatMap(([category,list])=>list.map(x=>[x.id,{...x,category}])));
const categories={egg:'material',wild:'material',supply:'material',herb:'herb',ore:'ore',refined:'material',treasure:'treasure',pill:'craftedPill',array:'array',charm:'talisman'};
export const tradeGoods=Object.fromEntries(Object.values(catalog).map(x=>[x.id,{id:x.id,name:x.name,category:categories[x.category],desc:x.use||x.description||'Sử dụng tại Bách Nghệ.',rarity:Math.min(5,Math.floor(x.stage/8)),price:Math.max(1,Math.floor(x.price*.25)),buy:null,icon:({herb:'leaf',ore:'gem',charm:'scroll',array:'compass',pill:'flame'})[x.category]||'layers',color:'jade',effect:x.kind==='cultivation'?'cultivation':x.category==='pill'?'crafted':null,cooldown:x.category==='pill'?30000:0}]));
export const one=(list,id)=>list.find(x=>x.id===id);
