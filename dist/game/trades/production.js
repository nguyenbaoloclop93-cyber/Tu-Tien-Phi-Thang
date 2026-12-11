import {tradeBonus} from './effects.js';
import {professionBonus,professionSuccess,professionQuality} from '../site-master/economy.js';
import {combined} from '../dao-rules.js';
import {hasLiveBattle,stats} from '../stats.js';
import {GEAR,GOODS} from '../items.js';
import {difficulty} from '../data.js';
import {makeGear,availableGear} from '../equipment.js';
import {SUPPLIES,WILD,catalog,HERBS,ORES,REFINED,TREASURES,PILLS,FURNACES,FLAMES,FORMATIONS,TALISMANS,TOOLS,one,CULTIVATION_PILL_PRODUCTS} from './catalog.js';
import {JOBS,rank,sample,requireGame as need,profession,awardXP,count,take,give,unit,spend,credit,integer,record} from './state.js';
import {expandedStorage} from '../../scope.js';
import {bagEnabled,rewardsHeld} from '../bag-space.js';
const recipes=[];
function add(id,job,x,ingredients,type='stack'){
 const stage=Math.max(job==='alchemy'?5:JOBS[job][1],x.stage,...Object.keys(ingredients).map(k=>catalog[k]?.stage||0));
 const tier=Math.min(6,Math.floor(stage/6));
 recipes.push({id,job,name:x.name,stage,rank:Math.max(0,tier-1),tool:Math.max(1,tier-2),input:ingredients,type,output:x.id,fee:2+tier*2,mp:1+tier,ms:4500+stage*450,chance:96-tier*3,xp:6+tier*5,source:stage<6?'Sư phụ':['Bí tịch','Thương hội','Săn quái','Boss','Truyền thừa','Thành tựu','Cơ duyên'][Math.floor(sample(id)*7)]});
}
const select=(list,stage,i)=>{const eligible=list.filter(x=>x.stage<=stage);return eligible[i%eligible.length]||list[0]};
for(const [i,x] of REFINED.entries())add('refine_'+x.id,'smith',x,{[select(ORES,x.stage,i).id]:2,[select(HERBS,x.stage,i).id]:1});
for(const [i,x] of PILLS.entries())add('brew_'+x.id,'alchemy',x,{[HERBS[x.herb].id]:2,[ORES[x.mineral].id]:1});
for(const x of CULTIVATION_PILL_PRODUCTS){
 const tier=Math.min(6,Math.floor(x.stage/6));
 recipes.push({id:'brew_'+x.id,job:'alchemy',name:x.name,stage:x.stage,rank:Math.max(0,tier-1),tool:Math.max(1,tier-2),
  input:x.input,type:'stack',output:x.id,fee:Math.ceil(x.inputValue*.1),mp:1+tier,
  ms:({fixed_exp:60000,time_rate:90000,crit_rate:120000})[x.effectType]*(1+.5*(x.realm-1)),
  chance:96-tier*3,xp:6+tier*5,source:'Sư phụ'});
}
for(const [i,x] of Object.values(GEAR).entries()){
 const input={[select(REFINED,x.stage,i).id]:2,[select(ORES,x.stage,i+1).id]:2};
 if(!x.ownerType){add('forge_'+x.id,'smith',x,input,'gear');continue;}
 const tier=x.realmGate,job=x.ownerType==='puppet'?'beast':x.ownerType==='formation'?'formation':x.ownerType==='spirit'?'talisman':'smith';
 const inputValue=Object.entries(input).reduce((n,[id,qty])=>n+GOODS[id].price*qty,0);
 recipes.push({id:'forge_'+x.id,job,name:x.name,stage:Math.max(x.stage,JOBS[job][1]),rank:Math.min(6,Math.floor((tier-1)*.6)),tool:Math.max(1,tier-1),input,type:'gear',output:x.id,
  fee:Math.max(3,Math.ceil(inputValue*.12)),mp:2+tier,ms:45000+(tier-1)*20000,chance:96-(tier-1)*2,xp:8+tier*4,source:'Sư phụ',owner:x.owner,version:1});
}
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
export const RECIPES=Object.fromEntries(recipes.map(x=>[x.id,x]));
export function obtain(c,id){const r=RECIPES[id],p=c.trades;need(r&&c.stage>=r.stage&&!p.learned[id]&&!p.plans[id],'Phương chưa mở hoặc đã sở hữu.');
 const price=r.source==='Sư phụ'?0:10+r.stage*2;
 if(r.source==='Bí tịch')need(Object.values(c.dao.library).some(b=>b.learned),'Cần lĩnh ngộ một bí tịch.');
 if(r.source==='Truyền thừa')need(Object.keys(c.dao.legacies).length||p.forecast?.kind==='inheritance'&&p.forecast.until>p.clock,'Cần truyền thừa hoặc manh mối thiên cơ.');
 if(r.source==='Săn quái')need(c.wins>=3,'Cần thắng ít nhất ba trận.');
 if(r.source==='Boss')need(Object.keys(c.journey.bosses).length,'Cần chiến thắng một Boss.');
 if(r.source==='Thành tựu')need(Object.keys(p.claimed).length>0||c.journey.claimed.length>0,'Cần nhận một thành tựu.');
 if(r.source==='Cơ duyên')need(p.counts.treasure||p.forecast?.success&&p.forecast.until>p.clock,'Cần tìm được kỳ vật hoặc suy diễn thành công.');
 spend(c,price);p.plans[id]=true;
}
export function discoverRecipe(c,source,seed){
 const p=c.trades;if(!p||!Object.keys(p.jobs).length)return;
 const list=Object.values(RECIPES).filter(r=>r.source===source&&r.stage<=c.stage&&p.jobs[r.job]&&!p.plans[r.id]&&!p.learned[r.id]);
 if(list.length){const r=list[Math.floor(sample(seed)*list.length)];p.plans[r.id]=true;return r.name}
}
export function learn(c,id){const r=RECIPES[id],p=c.trades;need(r&&p.plans[id]&&!p.learned[id],'Cần lĩnh phương trước.');profession(c,r.job);need(c.stage>=r.stage,'Chưa đủ cảnh giới.');p.learned[id]=true;delete p.plans[id]}
export function preview(c,id){
 const r=RECIPES[id];need(r,'Không tìm thấy công thức.');const p=c.trades,j=p.jobs[r.job],d=difficulty(c);
 const level=rank(j?.xp||0),tool=j?.tool||0,flame=one(FLAMES,p.fire),furnace=one(FURNACES,p.furnace);
 const alchemy=r.job==='alchemy'?(flame.bonus+furnace.bonus+(p.fires[p.fire]||1)-1)*.35+(flame.element===furnace.element?2:0):0;
 const array=p.array?.active&&one(FORMATIONS,p.array.id)?.kind==='craft'?one(FORMATIONS,p.array.id).power:0;
 const inherited=combined(c);
 const craftAffinity=(r.job===p.primary?3:r.job===p.secondary?1:0)+(c.talent==='minh'?1:0)+Math.min(5,(inherited.pillPower||0)*10+(c.dao.purity||0)*.015+Object.keys(c.dao.channels).length*.18+c.dao.arts.length*.2+Object.keys(c.dao.legacies).length*.3);
 const affinity=craftAffinity+(c.dao.primary==='pill'&&r.job==='alchemy'?3:0)+(c.root===catalog[r.output]?.element?2:0)+Math.min(5,c.dao.wisdom*.09+c.dao.foundation*.2);
 const success=professionSuccess[r.job]?professionBonus(c,professionSuccess[r.job],r.job):0;
 const chance=Math.max(25,Math.min(98,r.chance+(level-r.rank)*2+tool+alchemy+Math.max(array,tradeBonus(c,'craft'))+affinity+d.chance*.35+success*100));
 const fee=Math.max(1,Math.ceil(r.fee*(.65+d.enemy*.35))),ms=Math.max(1000,Math.round(r.ms/(.7+.3*d.rate+tool*.035+level*.03)/(1+professionBonus(c,'craft_speed',r.job))));
 const max=Math.min(r.job==='alchemy'?Math.min(20,4+furnace.bonus*2):20, ...Object.entries(r.input).map(([k,n])=>c.journey.locked[k]?0:Math.floor(unit(c,k)/n)),Number(BigInt(c.stones)/BigInt(fee)),Math.floor(c.journey.mp/r.mp));
 return {r,fee,ms,chance,max,quality:professionQuality[r.job]?professionBonus(c,professionQuality[r.job],r.job):0,materialSave:professionBonus(c,'material_save',r.job),eligible:!!p.learned[id]&&c.stage>=r.stage&&j&&level>=r.rank&&tool>=r.tool};
}
function reserved(c,id,n){const grades={...(c.trades.qualities[id]||{})};take(c,id,n);const result=[];
 for(const [q,v] of Object.entries(grades)){const d=v-(c.trades.qualities[id]?.[q]||0);if(d){result.push([id,d,Number(q)]);n-=d}}
 if(n)result.push([id,n,null]);return result;
}
export function enqueueJob(c,id,n,mode='auto'){
 const p=c.trades,v=preview(c,id),parallel=expandedStorage()&&hasLiveBattle(c)&&mode==='auto'&&!c.battle.farming;
 need(!c.battle||parallel,'Hãy đặt trong hàng đợi tự động của trận thường hoặc kết thúc giao chiến.');
 need(!rewardsHeld(c),'Hãy nhận chiến lợi phẩm đang giữ trước khi đặt thêm mẻ.');
 need(v.eligible&&integer(n,1,v.max),'Thiếu phương đã học, bậc nghề, công cụ, nguyên liệu hoặc linh lực.');
 need(['active','auto'].includes(mode)&&!(mode==='active'&&(c.battle||c.journey.farm.active||c.dao.study||p.mine)),'Đang bận một hoạt động khác.');
 need(v.r.type!=='tool'||p.jobs[v.r.output],'Hãy học nghề sử dụng công cụ.');
 const live=p.queue.filter(z=>!['CANCELLED','CLAIMED'].includes(z.status));need(live.length<8,'Hàng đợi tối đa 8 mẻ.');
 const escrow=Object.entries(v.r.input).flatMap(([k,a])=>reserved(c,k,n*a));
 spend(c,n*v.fee);c.journey.mp-=n*v.r.mp;
 if(parallel)c.battle.p.mp=c.journey.mp;
 const serial=++p.serial,outcomes=[];
 for(let i=0;i<n;i++){
  const key=c.seed+'/craft/'+serial+'/'+i+'/',roll=s=>sample(key+s),q=Math.max(0,roll('grade')-v.quality);
  const outcome={ok:roll('success')*100<v.chance,q:q<.025?5:q<.11?4:q<.33?3:q<.74?2:1,bonus:roll('byproduct')<.08,mark:Math.min(9,Math.floor(roll('mark')*10)),refund:roll('return')<.12};
  if(v.materialSave>0)outcome.saved=roll('master-material-save')<v.materialSave;outcomes.push(outcome);
 }
 live.push({id:'job'+serial,recipe:id,n,mode,ms:v.ms*n,left:v.ms*n,fee:v.fee,mp:v.r.mp,started:false,status:'QUEUED',escrow,outcomes});
 p.queue=live;record(c,'craft',v.r.name,-v.fee*n);
}
export function currentJob(c){return c.trades.queue.find(z=>['QUEUED','RUNNING'].includes(z.status))}
export function stepJob(c,ms){const z=currentJob(c);if(!z||ms<=0)return;
 if(z.mode==='active'&&(c.dao.study||c.trades.mine))return;
 z.status='RUNNING';z.started=true;z.left=Math.max(0,z.left-ms);
 if(z.left===0)z.status=z.outcomes.some(o=>o.ok)?'COMPLETED':'FAILED';
}
export function queueClaimReason(c, job) {
 if (!['COMPLETED', 'FAILED'].includes(job.status)) return 'Mẻ chưa xong hoặc đã nhận.';
 const recipe = RECIPES[job.recipe];
 const wins = job.outcomes.filter(outcome => outcome.ok).length;
 if (recipe.type === 'gear' && !bagEnabled(c) && availableGear(c) < wins) return 'Túi trang bị đầy. Hãy dọn chỗ rồi nhận.';
 const rewards = new Map();
 const add = id => rewards.set(id, (rewards.get(id) || 0) + 1);
 const input = Object.keys(recipe.input)[0];
 for (const outcome of job.outcomes) {
  if (outcome.ok) {
   if (!['gear', 'tool', 'furnace'].includes(recipe.type)) add(recipe.output);
   if (outcome.bonus) add(HERBS[0].id);
   if (outcome.saved) add(input);
  } else if (outcome.refund) add(input);
 }
 for (const [id, quantity] of rewards) {
  if ((c.inventory[id] || 0) + quantity > 999999999) return 'Ngăn vật phẩm đã đầy.';
 }
 return '';
}
export function queueAction(c,id,action){
 const p=c.trades,z=p.queue.find(x=>x.id===id);need(z,'Không tìm thấy mẻ.');const r=RECIPES[z.recipe];
 if(action==='pause'){need(['QUEUED','RUNNING'].includes(z.status),'Không thể dừng mẻ này.');z.status='PAUSED';return}
 if(action==='resume'){need(z.status==='PAUSED','Mẻ chưa tạm dừng.');need(z.mode!=='active'||!c.battle&&!c.journey.farm.active&&!c.dao.study&&!p.mine,'Kết thúc hoạt động chính trước khi tiếp tục mẻ chủ động.');z.status='QUEUED';return}
 if(action==='up'){need(z.status==='QUEUED'&&!z.started,'Chỉ sắp xếp mẻ chưa chạy.');const i=p.queue.indexOf(z);need(i>0&&!p.queue[i-1].started,'Mẻ đã đứng đầu phần chờ.');[p.queue[i-1],p.queue[i]]=[z,p.queue[i-1]];return}
 if(action==='cancel'){need(['QUEUED','RUNNING','PAUSED'].includes(z.status),'Mẻ đã kết thúc.');if(!z.started){for(const [k,n,q] of z.escrow)give(c,k,n,q);credit(c,z.fee*z.n);c.journey.mp=Math.min(c.journey.mp+z.mp*z.n,stats(c).mana);if(c.battle?.model===2)c.battle.p.mp=c.journey.mp;record(c,'refund',r.name,z.fee*z.n)}z.status='CANCELLED';return}
 need(action==='claim','Mẻ chưa xong hoặc đã nhận.');
 const reason=queueClaimReason(c,z);need(!reason,reason);
 const wins=z.outcomes.filter(o=>o.ok);
 for(const [i,o] of z.outcomes.entries()){
  if(o.ok){
   if(r.type==='gear'){const g=makeGear(c,r.output,o.q,'Luyện Khí',c.lastAt,{rng:Math.floor(sample(c.seed+z.id+i)*4294967296)});g.crafted=true;g.condition={left:50+o.q*10,max:50+o.q*10}}
   else if(r.type==='tool'){const tool=profession(c,r.output);tool.tool=Math.min(9,tool.tool+1)}
   else if(r.type==='furnace')p.furnaces[r.output]=1;
   else {give(c,r.output,1,o.q,r.job==='alchemy'?o.mark:null);if(r.job==='alchemy')p.merit['mark_'+r.output]=Math.max(p.merit['mark_'+r.output]||0,o.mark)}
   if(o.bonus)give(c,HERBS[0].id,1);if(r.job!=='formation')count(c,r.job);count(c,'craft');
   if(o.saved)give(c,Object.keys(r.input)[0],1);
  }else if(o.refund)give(c,Object.keys(r.input)[0],1);
 }
 const j=profession(c,r.job);j.done+=wins.length;j.failed+=z.n-wins.length;
 awardXP(c,r.job,Math.max(1,Math.round(r.xp*z.n*(.65+.35*difficulty(c).rate)*(.35+.65*wins.length/z.n)/(1+Math.max(0,rank(j.xp)-r.rank)))));
 z.status='CLAIMED';
}
