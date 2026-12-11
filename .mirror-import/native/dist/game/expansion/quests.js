import {expansion,countExpansion,credit,discover} from './state.js';
const DAY=86400000,OFFSET=7*3600000;
export const QUEST_GROUPS=Object.freeze([
 {id:'cultivation',name:'Tĩnh tu dưỡng khí',metric:'cultivate',target:5,stage:0,route:'cultivate',hint:'Tu luyện đủ 5 phút; thời gian tạm dừng không được tính.',item:'spiritEssence'},
 {id:'battle',name:'Trừ yêu hộ đạo',metric:'battle',target:3,stage:0,route:'combat',hint:'Chiến thắng ba trận phù hợp cảnh giới.',item:'mat01'},
 {id:'exploration',name:'Tuần tra Phàm Giới',metric:'explore',target:1,stage:1,route:'world',hint:'Thắng một trận tuần tra tại khu vực đang thám hiểm.',item:'formationInk'},
 {id:'gathering',name:'Dược điền khoáng mạch',metric:'gather',target:2,stage:0,route:'professions',hint:'Hoàn tất hai lượt thu thập thảo dược hoặc quặng.',item:'refineDust'},
 {id:'crafting',name:'Bách Nghệ sơ thành',metric:'craft',target:1,stage:5,route:'professions',hint:'Hoàn tất một mẻ chế tạo bằng nghề đã học.',item:'washStone'},
 {id:'trade',name:'Thương lộ tương trợ',metric:'trade',target:1,stage:0,route:'market',hint:'Mua hoặc bán một lượt tại Thương hội.',item:'fusionSeal'},
 {id:'equipment',name:'Bách luyện linh trang',metric:'gear',target:1,stage:0,route:'equipment',hint:'Cường hóa, tinh luyện, tẩy luyện, khảm ngọc hoặc dung hợp một lần.',item:'refineDust'},
 {id:'artifact',name:'Ôn dưỡng bản mệnh',metric:'artifact',target:1,stage:1,route:'artifacts',hint:'Kết duyên hoặc nâng cấp một pháp bảo.',item:'spiritEssence'},
 {id:'beast',name:'Đồng hành linh khế',metric:'beast',target:1,stage:1,route:'companions',hint:'Thực hiện một hoạt động nuôi dưỡng linh thú.',item:'spiritEssence'},
 {id:'puppet',name:'Thiên công cơ quan',metric:'puppet',target:1,stage:9,route:'companions',hint:'Chế tạo hoặc nâng cấp một khôi lỗi.',item:'puppetCore'},
 {id:'formation',name:'Trận văn tương hợp',metric:'formation',target:1,stage:5,route:'formations',hint:'Lĩnh ngộ hoặc nâng cấp tâm trận, trận kỳ.',item:'formationInk'},
 {id:'research',name:'Vạn vật thông hiểu',metric:'research',target:1,stage:0,route:'codex',hint:'Nghiên cứu một mục đồ giám đã mở.',item:'washStone'}
]);
export const QUEST_METRICS=[...new Set(QUEST_GROUPS.map(x=>x.metric))];
const sum=(...values)=>Math.min(Number.MAX_SAFE_INTEGER,values.reduce((n,x)=>n+(Number.isSafeInteger(x)&&x>0?x:0),0));
export function questMetrics(c){
 const e=c.expansion?.counters||{},t=c.trades?.counts||{};
 return {cultivate:e.cultivate||0,battle:c.wins||0,explore:sum(...Object.values(c.journey.visits||{})),
  gather:sum(t.gather,t.mine),craft:t.craft||0,trade:t.trade||0,
  gear:sum(e.enhance,e.refine,e.reroll,e.socket,e.fusion),
  artifact:e.artifact||0,beast:e.beast||0,puppet:e.puppet||0,formation:e.formation||0,research:e.research||0};
}
export function questPeriods(now){
 if(!Number.isSafeInteger(now)||now<0||now>8640000000000000)throw Error('Mốc thời gian nhiệm vụ không hợp lệ.');
 const day=Math.floor((now+OFFSET)/DAY);
 return {daily:day,weekly:Math.floor((day+3)/7)};
}
export function syncQuests(c,now=c.lastAt){
 const e=expansion(c);questPeriods(now);
 e.clock=Math.max(e.clock,now,c.lastAt);const periods=questPeriods(e.clock),metrics=questMetrics(c);
 const available=QUEST_GROUPS.filter(x=>c.stage>=x.stage&&
   (x.id!=='crafting'||Object.keys(c.trades.jobs).length>0)&&
   (x.id!=='research'||Object.keys(e.codex.seen).some(k=>(e.codex.research[k]||0)<3))).map(x=>x.id);
 for(const kind of ['daily','weekly']){
  let board=e.quests[kind];
  if(!board||board.period<periods[kind]){
   e.quests[kind]=board={period:periods[kind],baseline:{...metrics},tasks:[...available],claimed:[]};
  }else if(board.period===periods[kind]){
   for(const id of available)if(!board.tasks.includes(id)){
    const metric=QUEST_GROUPS.find(x=>x.id===id).metric;
    board.baseline[metric]=metrics[metric];board.tasks.push(id);
   }
  }
 }
 return e.quests;
}
export function questReward(group,kind){
 const weekly=kind==='weekly',story=kind==='story',achievement=kind==='achievement';
 return {stones:weekly?45:story?24:achievement?30:8,items:{[group.item]:weekly?3:1}};
}
export function questBoard(c,kind='daily'){
 const metrics=questMetrics(c),board=c.expansion?.quests?.[kind];
 if(!['daily','weekly'].includes(kind)||!board)return [];
 return board.tasks.map(id=>QUEST_GROUPS.find(x=>x.id===id)).filter(Boolean).map(g=>{
  const target=g.target*(kind==='weekly'?5:1),progress=Math.max(0,metrics[g.metric]-board.baseline[g.metric]);
  return {...g,target,progress,period:board.period,claimed:board.claimed.includes(g.id),ready:progress>=target,reward:questReward(g,kind)};
 });
}
function award(c,reward){
 // Preflight every item before crediting anything. editSlot additionally commits atomically.
 for(const [id,n] of Object.entries(reward.items))if(!Number.isSafeInteger((c.inventory[id]||0)+n)||(c.inventory[id]||0)+n>999999999)
  throw Error('Túi vật phẩm đã đầy; phần thưởng chưa được nhận.');
 c.stones=String(BigInt(c.stones)+BigInt(reward.stones));
 for(const [id,n] of Object.entries(reward.items))credit(c,id,n);
}
export function claimQuest(c,kind,id,expectedPeriod,now=c.lastAt){
 if(!['daily','weekly'].includes(kind))throw Error('Loại nhiệm vụ không hợp lệ.');
 syncQuests(c,now);const board=expansion(c).quests[kind];
 if(board.period!==Number(expectedPeriod))throw Error('Chu kỳ nhiệm vụ đã đổi; mở lại bảng nhiệm vụ.');
 const task=questBoard(c,kind).find(x=>x.id===id);
 if(!task||!task.ready||task.claimed)throw Error('Nhiệm vụ chưa hoàn tất hoặc đã nhận thưởng.');
 award(c,task.reward);board.claimed.push(id);countExpansion(c,'quest');return task.reward;
}
export const STORY=QUEST_GROUPS.map((g,i)=>({...g,id:'story_'+g.id,name:'Chương '+(i+1)+' · '+g.name,target:g.target,group:g.id}));
export const COLLECTION_ACHIEVEMENTS=QUEST_GROUPS.flatMap(g=>[1,10,50].map((target,i)=>({...g,id:'achievement_'+g.id+'_'+target,name:g.name+' · '+['Nhập môn','Thuần thục','Tinh thông'][i],target:target*g.target,group:g.id})));
export function permanentQuestBoard(c,kind='story'){
 const data=kind==='story'?STORY:COLLECTION_ACHIEVEMENTS,claimed=c.expansion?.quests?.[kind==='story'?'story':'achievements']||[],metrics=questMetrics(c);
 return data.map(g=>({...g,progress:metrics[g.metric],ready:c.stage>=g.stage&&metrics[g.metric]>=g.target,claimed:claimed.includes(g.id),reward:questReward(g,kind)}));
}
export function claimPermanentQuest(c,kind,id){
 if(!['story','achievement'].includes(kind))throw Error('Loại dấu mốc không hợp lệ.');
 const task=permanentQuestBoard(c,kind).find(x=>x.id===id),e=expansion(c);
 if(!task||!task.ready||task.claimed)throw Error('Dấu mốc chưa đạt hoặc đã nhận.');
 award(c,task.reward);e.quests[kind==='story'?'story':'achievements'].push(id);countExpansion(c,'quest');return task.reward;
}
export function questResetText(kind,period){
 const day=kind==='weekly'?(period+1)*7-3:period+1;
 return new Date(day*DAY-OFFSET).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour12:false});
}
export function validQuests(q){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),int=v=>Number.isSafeInteger(v)&&v>=0;
 const ids=new Set(QUEST_GROUPS.map(x=>x.id)),storyIds=new Set(STORY.map(x=>x.id)),achIds=new Set(COLLECTION_ACHIEVEMENTS.map(x=>x.id));
 const list=(v,allowed)=>Array.isArray(v)&&v.length<=allowed.size&&new Set(v).size===v.length&&v.every(k=>allowed.has(k));
 if(!obj(q)||!list(q.story,storyIds)||!list(q.achievements,achIds))return false;
 for(const kind of ['daily','weekly']){
  const b=q[kind];if(b===null)continue;
  if(!obj(b)||!int(b.period)||!obj(b.baseline)||Object.keys(b.baseline).length!==QUEST_METRICS.length||!QUEST_METRICS.every(k=>int(b.baseline[k]))||!list(b.tasks,ids)||!list(b.claimed,new Set(b.tasks)))return false;
 }
 return true;
}

