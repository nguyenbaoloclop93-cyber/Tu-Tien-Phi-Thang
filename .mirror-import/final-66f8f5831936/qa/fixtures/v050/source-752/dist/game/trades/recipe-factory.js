import {GEAR} from '../items-store.js';
import {SUPPLIES,WILD,catalog,HERBS,ORES,REFINED,PILLS,FURNACES,FORMATIONS,TALISMANS,TOOLS} from './catalog-store.js';
import {JOBS,sample} from './state.js';
// Canonical recipe construction is unchanged and runs synchronously on first row demand.
export function buildRecipes(){
const recipes=[];
function add(id,job,x,ingredients,type='stack'){
 const stage=Math.max(JOBS[job][1],x.stage,...Object.keys(ingredients).map(k=>catalog[k]?.stage||0));
 const tier=Math.min(6,Math.floor(stage/6));
 // Required breakthrough recipes must never be locked behind random lore
 // prerequisites; players still need alchemy rank, tools, materials and fees.
 const source=x.kind==='break'&&x.stage>=8?'Thương hội':stage<6?'Sư phụ':['Bí tịch','Thương hội','Săn quái','Boss','Truyền thừa','Thành tựu','Cơ duyên'][Math.floor(sample(id)*7)];
 recipes.push({id,job,name:x.name,stage,rank:Math.max(0,tier-1),tool:Math.max(1,tier-2),input:ingredients,type,output:x.id,fee:2+tier*2,mp:1+tier,ms:4500+stage*450,chance:96-tier*3,xp:6+tier*5,source});
}
const select=(list,stage,i)=>{const eligible=list.filter(x=>x.stage<=stage);return eligible[i%eligible.length]||list[0]};
for(const [i,x] of REFINED.entries())add('refine_'+x.id,'smith',x,{[select(ORES,x.stage,i).id]:2,[select(HERBS,x.stage,i).id]:1});
for(const [i,x] of PILLS.entries())add('brew_'+x.id,'alchemy',x,{[HERBS[x.herb].id]:2,[ORES[x.mineral].id]:1});
for(const [i,x] of Object.values(GEAR).entries())add('forge_'+x.id,'smith',x,{[select(REFINED,x.stage,i).id]:2,[select(ORES,x.stage,i+1).id]:2},'gear');
for(const [job,list] of [['formation',FORMATIONS],['talisman',TALISMANS]])for(const [i,x] of list.entries())add('inscribe_'+x.id,job,x,{[select(REFINED,x.stage,i).id]:1,[select(HERBS,x.stage,i+2).id]:2});
for(const [i,x] of TOOLS.entries())add('tool_'+x.job,'smith',{...x,id:x.job,stage:JOBS[x.job][1]},{[ORES[0].id]:2,[select(REFINED,JOBS[x.job][1],i).id]:1},'tool');
for(const [i,x] of FURNACES.entries())add('kiln_'+x.id,'smith',x,{[select(REFINED,x.stage,i).id]:2,[select(ORES,x.stage,i).id]:3},'furnace');
for(const [i,x] of SUPPLIES.entries()){
 const job=['garden','beast','appraise','divine'][i];
 add('prepare_'+x.id,job,x,{[select(HERBS,x.stage,i).id]:1,[WILD[i].id]:1});
}
for(const [i,w] of WILD.entries()){
 const supply=SUPPLIES[i%4],job=['garden','beast','appraise','divine'][i%4];
 add('regional_'+w.id,job,{...supply,name:supply.name+' · '+w.name,stage:w.stage},{[w.id]:2,[select(HERBS,w.stage,i).id]:1});
}
const RECIPES=Object.fromEntries(recipes.map(x=>[x.id,x]));

return RECIPES;
}
