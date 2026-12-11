import {SECT_VERSION,SECTS,SECT_RANKS,TASKS,DONATIONS,SHOP,BUILDINGS,ROLES,ASSIGNMENTS,LIMITS,FOUND_COST} from './catalog.js';
import {newSect,validSect,snapshotSect,integer,validTime,own,text} from './state.js';
import {questMetrics} from '../expansion/quests.js';
import {take,give} from '../trades/state.js';
import {grantBook} from '../dao-play.js';
import {SCROLLS} from '../scrolls.js';
import {GOODS} from '../items.js';
import {log} from '../adventure.js';
export {SECT_VERSION,SECTS,SECT_RANKS,TASKS,DONATIONS,SHOP,BUILDINGS,ROLES,ASSIGNMENTS,LIMITS,newSect,validSect};
const need=(ok,message)=>{if(!ok)throw Error(message)};
const member=s=>s.activeId?s.memberships[s.activeId]:null;
const sectName=(s,id=s.activeId)=>id==='founded'?s.founded?.name:SECTS[id]?.name;
const pointRoom=(m,n)=>integer(m.contribution+n,0,LIMITS.points)&&integer(m.merit+n,0,LIMITS.points);
const capacity=s=>s.founded?Math.min(LIMITS.maxDisciples,3+s.founded.buildings.hall*2):0;
const quiet=c=>!c.battle&&!c.journey?.farm?.active&&!c.dao?.study&&!c.trades?.mine;
const emptyReward=()=>({stones:'0',items:{},contribution:0,merit:0,bookId:null});
const emptyCost=()=>({stones:'0',items:{},contribution:0});
const claimProgress=(c,task)=>{
 if(task.id==='cultivate'){
  // The engine retains exact cumulative cultivated milliseconds. A task begun
  // near a minute boundary must not inherit the preceding partial minute.
  // Early local alpha records without baselineMs use the latest possible
  // millisecond of their counted minute, conservatively delaying at most 59s.
  const start=task.baselineMs??Math.min(Number.MAX_SAFE_INTEGER,task.baseline*60000+59999);
  return Math.max(0,Math.floor((c.expansion.cultivationMs-start)/60000));
 }
 const metric=TASKS[task.id].metric,value=questMetrics(c)[metric];return Math.max(0,value-task.baseline);
};
function requireMember(s){need(!!member(s),'Hãy gia nhập hoặc sáng lập một tông môn trước.');return member(s)}
function requireFounder(s){need(s.activeId==='founded'&&s.founded,'Hãy trở về tông môn do mình sáng lập.');return s.founded}
function protect(c,id){return !!(c.journey?.locked?.[id]||c.journey?.bagStars?.[id]||c.trades?.favorite?.[id])}
function affordability(c,s,cost){
 need(typeof c.stones==='string'&&/^(0|[1-9]\d{0,499})$/.test(c.stones),'Số linh thạch không hợp lệ.');
 need(BigInt(c.stones)>=BigInt(cost.stones),'Không đủ linh thạch.');
 if(cost.contribution)need(member(s)?.contribution>=cost.contribution,'Không đủ điểm cống hiến khả dụng.');
 for(const [id,n] of Object.entries(cost.items)){
  need(!protect(c,id),'Vật liệu đã khóa hoặc được bảo vệ: '+(GOODS[id]?.name||id)+'.');
  need(integer(c.inventory?.[id]||0,0,999999999)&&(c.inventory[id]||0)>=n,'Không đủ nguyên liệu: '+(GOODS[id]?.name||id)+'.');
 }
}
function rewardRoom(c,reward){
 need(BigInt(c.stones)+BigInt(reward.stones)<10n**500n,'Linh thạch đã đạt giới hạn của bản lưu.');
 for(const [id,n] of Object.entries(reward.items))need(integer((c.inventory[id]||0)+n,0,999999999),'Túi vật phẩm đã đầy; phần thưởng chưa được nhận.');
 if(reward.bookId){need(own(SCROLLS,reward.bookId),'Bí tịch không hợp lệ.');need((c.dao.library[reward.bookId]?.copies||0)<999999,'Số bản bí tịch đã đạt giới hạn.');}
}
function assertArgs(args,keys){
 need(args&&typeof args==='object'&&!Array.isArray(args),'Tham số tông môn không hợp lệ.');
 need(Object.keys(args).every(k=>keys.includes(k)),'Tham số tông môn không được hỗ trợ.');
}
const commandKeys={join:['sectId'],acceptTask:['taskId'],claimTask:[],donate:['itemId','quantity'],promote:[],stipend:[],buy:['offerId','quantity'],leave:['confirm'],found:['name'],upgradeBuilding:['buildingId'],recruit:['roleId'],assign:['discipleId','assignmentId'],claimAssignment:['discipleId']};
function quote(c,s,command,args){
 const q={command,args:structuredClone(args),available:false,reason:null,cost:emptyCost(),reward:emptyReward(),description:''};
 try{
  need(own(commandKeys,command),'Thao tác tông môn không được hỗ trợ.');assertArgs(args,commandKeys[command]);
  let m=member(s);
  switch(command){
   case 'join':{
    need(!s.activeId,'Hãy rời tông môn hiện tại trước.');need(quiet(c),'Kết thúc chiến đấu hoặc hoạt động chủ động trước.');
    need(s.clock>=s.switchReadyAt,'Đang chờ hết thời gian chuyển môn.');
    need(own(SECTS,args.sectId)||args.sectId==='founded'&&s.founded,'Tông môn không tồn tại.');
    need(c.stage>=(args.sectId==='founded'?13:SECTS[args.sectId].stage),'Cần đạt Luyện Khí để gia nhập; trở về tông môn riêng cần Kim Đan.');
    q.description='Gia nhập '+sectName(s,args.sectId)+'. Hồ sơ điểm cống hiến cũ được giữ nguyên.';break;
   }
   case 'acceptTask':{
    m=requireMember(s);need(own(TASKS,args.taskId),'Nhiệm vụ không tồn tại.');
    const t=TASKS[args.taskId];need(c.stage>=t.stage,'Cảnh giới chưa mở nhiệm vụ.');
    need(!s.activeTask,'Hoàn tất nhiệm vụ đang nhận trước.');need(!s.daily.tasksClaimed.includes(t.id),'Nhiệm vụ này đã nhận thưởng trong ngày.');
    need(s.daily.tasksClaimed.length<LIMITS.dailyTasks,'Đã nhận đủ ba phần thưởng nhiệm vụ trong ngày.');
    if(t.id==='craft')need(Object.keys(c.trades.jobs).length>0,'Hãy học một nghề trước.');
    need(integer(questMetrics(c)[t.metric]),'Bộ đếm tiến độ không hợp lệ.');
    if(t.id==='cultivate')need(integer(c.expansion.cultivationMs),'Bộ đếm thời gian tu luyện không hợp lệ.');
    q.description='Nhận '+t.name+'. Chỉ tính hoạt động kể từ lần nhận này.';break;
   }
   case 'claimTask':{
    m=requireMember(s);const a=s.activeTask;need(a&&a.affiliationId===s.activeId,'Chưa có nhiệm vụ đang thực hiện.');
    const t=TASKS[a.id];need(!s.daily.tasksClaimed.includes(a.id),'Nhiệm vụ này đã nhận thưởng trong ngày.');
    need(s.daily.tasksClaimed.length<LIMITS.dailyTasks,'Đã nhận đủ ba phần thưởng nhiệm vụ trong ngày.');
    need(claimProgress(c,a)>=t.target,'Nhiệm vụ chưa hoàn tất.');need(pointRoom(m,t.points),'Điểm cống hiến đã đạt giới hạn.');
    need(integer(m.taskClaims+1),'Bộ đếm nhiệm vụ đã đạt giới hạn.');
    q.reward.contribution=t.points;q.reward.merit=t.points;q.description='Nhận '+t.points+' điểm cống hiến và công trạng từ '+t.name+'.';break;
   }
   case 'donate':{
    m=requireMember(s);need(own(DONATIONS,args.itemId),'Nguyên liệu không nằm trong danh sách cống hiến.');
    const d=DONATIONS[args.itemId],n=args.quantity;
    need(integer(n,1,120)&&n%d.unitQuantity===0,'Số lượng phải là bội số của '+d.unitQuantity+', tối đa 120.');
    const points=n/d.unitQuantity*d.unitPoints;
    need(s.daily.donationPoints+points<=LIMITS.dailyDonationPoints,'Đạt giới hạn 60 điểm cống hiến cống hiến trong ngày.');
    need(pointRoom(m,points)&&integer(m.donations+1),'Điểm cống hiến đã đạt giới hạn.');
    q.cost.items[d.id]=n;q.reward.contribution=points;q.reward.merit=points;
    q.description='Cống hiến '+n+' '+d.name+' để nhận '+points+' điểm cống hiến và công trạng.';break;
   }
   case 'promote':{
    m=requireMember(s);let next=m.rank+1;
    if(s.activeId==='founded'){
     const f=requireFounder(s);need(m.rank===8,'Đã đạt thân phận Lão tổ.');next=9;
     need(Object.values(f.buildings).filter(Number.isInteger).length>=3&&Object.keys(BUILDINGS).every(id=>f.buildings[id]===5),'Cần ba công trình đều đạt cấp 5.');
     need(f.disciples.length===LIMITS.maxDisciples&&f.completedAssignments>=30,'Cần chín đệ tử và ba mươi công việc đã hoàn tất.');
    }else need(m.rank<7,'Đã đạt thân phận cao nhất tại tông môn NPC.');
    const r=SECT_RANKS[next];need(c.stage>=r.stage,'Cảnh giới chưa đủ cho thân phận tiếp theo.');need(m.merit>=r.merit,'Chưa đủ công trạng tích lũy.');
    q.description='Tấn phong '+r.name+'. Điểm cống hiến khả dụng được giữ nguyên.';break;
   }
   case 'stipend':{
    m=requireMember(s);need(!s.daily.stipendClaimed,'Đã nhận bổng lộc trong ngày.');
    q.reward.stones=String(s.activeId==='founded'?5+s.founded.buildings.hall*2:5+m.rank*2);
    q.description='Nhận '+q.reward.stones+' linh thạch bổng lộc hôm nay. Không truy lĩnh ngày vắng mặt.';break;
   }
   case 'buy':{
    m=requireMember(s);need(own(SHOP,args.offerId),'Mặt hàng không tồn tại.');const item=SHOP[args.offerId],n=args.quantity??1;
    need(integer(n,1,3),'Số lượng đổi phải từ một đến ba.');need(c.stage>=item.minStage&&m.rank>=item.minRank,'Chưa đủ cảnh giới hoặc thân phận để đổi.');
    need((s.daily.purchases[item.id]||0)+n<=item.stock,'Đã đạt giới hạn đổi mặt hàng hôm nay.');
    const library=s.activeId==='founded'?s.founded.buildings.library:0;
    if(item.kind==='book'&&s.activeId==='founded')need(library>=1,'Cần Tàng Kinh Các cấp 1 để đổi bí tịch.');
    q.cost.contribution=Math.max(1,item.points-library)*n;
    if(item.kind==='book')q.reward.bookId=s.activeId==='founded'?'sword3':SECTS[s.activeId].bookId;
    else q.reward.items[item.itemId]=item.quantity*n;
    q.description='Đổi '+n+' '+(q.reward.bookId?SCROLLS[q.reward.bookId].name:item.name)+' với '+q.cost.contribution+' điểm cống hiến.';break;
   }
   case 'leave':{
    requireMember(s);need(quiet(c),'Kết thúc chiến đấu hoặc hoạt động chủ động trước.');need(args.confirm===true,'Cần xác nhận rời tông môn.');
    need(validTime(s.clock+LIMITS.switchMs),'Mốc thời gian chuyển môn vượt giới hạn.');
    q.description='Trở lại tán tu; nhiệm vụ đang nhận kết thúc. Giữ điểm cống hiến, thân phận, tông môn riêng và đệ tử. Chờ sáu giờ trước khi gia nhập hoặc lập môn.';break;
   }
   case 'found':{
    need(!s.activeId,'Hãy trở lại tán tu trước khi sáng lập.');need(!s.founded,'Mỗi nhân vật chỉ sáng lập một tông môn; hãy trở về tông môn đã có.');
    need(quiet(c),'Kết thúc chiến đấu hoặc hoạt động chủ động trước.');need(c.stage>=13,'Cần đạt Kim Đan để sáng lập tông môn.');need(s.clock>=s.switchReadyAt,'Đang chờ hết thời gian chuyển môn.');
    need(text(args.name,2,32)&&args.name===args.name.trim(),'Tên tông môn cần từ 2 đến 32 ký tự, không có ký tự điều khiển hoặc khoảng trắng hai đầu.');
    q.cost=structuredClone(FOUND_COST);q.description='Sáng lập '+args.name+', nhận thân phận Tông chủ và ba chỗ đệ tử ban đầu.';break;
   }
   case 'upgradeBuilding':{
    const f=requireFounder(s);need(quiet(c),'Kết thúc chiến đấu hoặc hoạt động chủ động trước.');need(own(BUILDINGS,args.buildingId),'Công trình không tồn tại.');
    const b=BUILDINGS[args.buildingId],next=f.buildings[b.id]+1;
    need(next<=LIMITS.buildingsMax,'Công trình đã đạt cấp 5.');need(c.stage>=13+(next-1)*4,'Cần cảnh giới cao hơn để nâng công trình.');
    q.cost.stones=String(b.baseCost*next*next);q.cost.items[b.itemId]=b.itemPerLevel*next;
    q.description='Nâng '+b.name+' lên cấp '+next+'. '+b.description;break;
   }
   case 'recruit':{
    const f=requireFounder(s);need(quiet(c),'Kết thúc chiến đấu hoặc hoạt động chủ động trước.');need(own(ROLES,args.roleId),'Vai trò đệ tử không tồn tại.');
    need(f.disciples.length<capacity(s),'Chưa có chỗ đệ tử trống; hãy nâng Chính Điện.');need(f.serial<LIMITS.maxDisciples,'Đã đạt chín đệ tử.');
    q.cost.stones=String(40+20*f.disciples.length);q.description='Tuyển '+ROLES[args.roleId].name+'. Mỗi đệ tử thực hiện một công việc tại một thời điểm.';break;
   }
   case 'assign':{
    const f=requireFounder(s),d=f.disciples.find(z=>z.id===args.discipleId);need(d,'Đệ tử không tồn tại.');need(own(ASSIGNMENTS,args.assignmentId),'Công việc không tồn tại.');
    const a=ASSIGNMENTS[args.assignmentId];need(a.roleId===d.roleId,'Công việc không phù hợp vai trò đệ tử.');need(!d.assignment,'Đệ tử đang có công việc; hãy nhận kết quả trước.');
    need(validTime(s.clock+a.durationMs),'Thời điểm kết thúc vượt giới hạn.');q.cost.stones='2';
    q.reward.items[a.itemId]=1+Math.floor(f.buildings.workshop/2);
    q.description='Giao '+d.name+' '+a.name.toLowerCase()+' trong '+a.durationMs/60000+' phút. Nhận kết quả một lần khi hoàn tất.';break;
   }
   case 'claimAssignment':{
    const f=requireFounder(s),d=f.disciples.find(z=>z.id===args.discipleId);need(d&&d.assignment,'Đệ tử chưa có kết quả công việc.');const a=d.assignment;
    need(s.clock>=a.readyAt,'Công việc chưa hoàn tất.');need(integer(d.completed+1)&&integer(f.completedAssignments+1),'Bộ đếm công việc đã đạt giới hạn.');
    q.reward.items[ASSIGNMENTS[a.id].itemId]=a.quantity;q.description='Nhận kết quả '+ASSIGNMENTS[a.id].name+' của '+d.name+'.';break;
   }
  }
  affordability(c,s,q.cost);if(command!=='assign')rewardRoom(c,q.reward);q.available=true;
 }catch(error){q.reason=String(error.message||error)}
 return q;
}
export function sectOffer(c,command,args={},now=c.lastAt){return quote(c,snapshotSect(c,now),command,args)}
function applyCost(c,s,cost){
 c.stones=String(BigInt(c.stones)-BigInt(cost.stones));
 if(cost.contribution)member(s).contribution-=cost.contribution;
 for(const [id,n] of Object.entries(cost.items)){
  take(c,id,n);
  // take() retains empty grade groups. Remove only those now-empty known maps;
  // their stale zero entries would otherwise fail the existing save validator.
  if(c.trades.qualities[id]&&!Object.keys(c.trades.qualities[id]).length)delete c.trades.qualities[id];
 }
}
function award(c,s,reward){
 c.stones=String(BigInt(c.stones)+BigInt(reward.stones));
 for(const [id,n] of Object.entries(reward.items)){
  give(c,id,n);
  c.journey.received[id]={at:s.clock,source:'Tông môn · '+sectName(s)};
 }
 if(reward.bookId)grantBook(c,reward.bookId);
 if(reward.contribution){const m=member(s);m.contribution+=reward.contribution;m.merit+=reward.merit;}
}
function affiliation(rank,now){return {rank,contribution:0,merit:0,joinedAt:now,taskClaims:0,donations:0}}
export function performSectAction(c,command,args={},options={}){
 const {expectedRevision,requestId,now=c.lastAt}=options;
 need(integer(expectedRevision),'Thiếu phiên bản thao tác tông môn.');need(text(requestId,1,100),'Thiếu mã thao tác tông môn hợp lệ.');
 const s=snapshotSect(c,now);
 if(s.receipts.includes(requestId))return {ok:true,duplicate:true,revision:s.revision};
 need(expectedRevision===s.revision,'Thông tin tông môn đã thay đổi; hãy xem lại trước khi xác nhận.');
 need(s.revision<Number.MAX_SAFE_INTEGER,'Sổ tông môn đã đạt giới hạn thao tác.');
 const q=quote(c,s,command,args);need(q.available,q.reason);
 const draft=structuredClone(c);draft.sect=s;applyCost(draft,s,q.cost);
 switch(command){
  case 'join':s.activeId=args.sectId;s.memberships[args.sectId]??=affiliation(args.sectId==='founded'?8:0,s.clock);break;
  case 'acceptTask':s.activeTask={id:args.taskId,baseline:questMetrics(draft)[TASKS[args.taskId].metric],...(args.taskId==='cultivate'?{baselineMs:draft.expansion.cultivationMs}:{}),startedAt:s.clock,affiliationId:s.activeId};break;
  case 'claimTask':s.daily.tasksClaimed.push(s.activeTask.id);s.activeTask=null;member(s).taskClaims++;break;
  case 'donate':s.daily.donationPoints+=q.reward.contribution;member(s).donations++;break;
  case 'promote':member(s).rank++;break;
  case 'stipend':s.daily.stipendClaimed=true;break;
  case 'buy':s.daily.purchases[args.offerId]=(s.daily.purchases[args.offerId]||0)+(args.quantity??1);break;
  case 'leave':s.activeId=null;s.activeTask=null;s.switchReadyAt=s.clock+LIMITS.switchMs;break;
  case 'found':s.founded={name:args.name,foundedAt:s.clock,buildings:{hall:0,library:0,workshop:0},disciples:[],serial:0,completedAssignments:0};s.activeId='founded';s.memberships.founded=affiliation(8,s.clock);break;
  case 'upgradeBuilding':s.founded.buildings[args.buildingId]++;break;
  case 'recruit':{const f=s.founded,id='disciple'+(++f.serial);f.disciples.push({id,name:ROLES[args.roleId].name+' '+f.serial,roleId:args.roleId,joinedAt:s.clock,assignment:null,completed:0});break}
  case 'assign':{const d=s.founded.disciples.find(z=>z.id===args.discipleId),a=ASSIGNMENTS[args.assignmentId];d.assignment={id:a.id,startedAt:s.clock,readyAt:s.clock+a.durationMs,quantity:q.reward.items[a.itemId]};break}
  case 'claimAssignment':{const d=s.founded.disciples.find(z=>z.id===args.discipleId);d.assignment=null;d.completed++;s.founded.completedAssignments++;break}
 }
 if(command!=='assign')award(draft,s,q.reward);
 s.revision++;s.receipts.push(requestId);if(s.receipts.length>LIMITS.receipts)s.receipts.splice(0,s.receipts.length-LIMITS.receipts);
 log(draft,'system',q.description,s.clock);
 need(validSect(draft),'Thao tác tạo dữ liệu tông môn không hợp lệ.');
 // Define own properties instead of assigning untrusted object keys through
 // setters. The cloned character retains every unrelated extension field.
 for(const [key,value] of Object.entries(draft))Object.defineProperty(c,key,{value,writable:true,configurable:true,enumerable:true});
 return {ok:true,duplicate:false,revision:s.revision,description:q.description,cost:q.cost,reward:q.reward};
}
export function sectViewModel(c,now=c.lastAt){
 const s=snapshotSect(c,now),m=member(s),quoteAction=(command,args={})=>quote(c,s,command,args);
 const active=s.activeTask,t=active&&TASKS[active.id];
 const activeTask=active?{id:t.id,name:t.name,progress:claimProgress(c,active),target:t.target,ready:claimProgress(c,active)>=t.target}:null;
 const next=m?(s.activeId==='founded'?m.rank===8?9:null:m.rank<7?m.rank+1:null):null;
 const tasks=Object.values(TASKS).map(task=>({...task,reward:{...emptyReward(),contribution:task.points,merit:task.points},progress:active?.id===task.id?claimProgress(c,active):0,accepted:active?.id===task.id,claimed:s.daily.tasksClaimed.includes(task.id),acceptOffer:quoteAction('acceptTask',{taskId:task.id}),claimOffer:active?.id===task.id?quoteAction('claimTask'):null}));
 const sectOptions=Object.values(SECTS).map(x=>({...x,offer:quoteAction('join',{sectId:x.id})}));
 if(s.founded)sectOptions.push({id:'founded',name:s.founded.name,description:'Trở về tông môn riêng và tiếp tục quản lý đệ tử, công trình.',offer:quoteAction('join',{sectId:'founded'})});
 const shop=Object.values(SHOP).map(x=>{
  const bookId=x.kind==='book'?(s.activeId==='founded'?'sword3':SECTS[s.activeId]?.bookId||null):null,discount=s.activeId==='founded'?s.founded.buildings.library:0;
  return {...x,bookId,name:bookId?SCROLLS[bookId].name:x.kind==='item'?GOODS[x.itemId].name:x.name,previewCost:{...emptyCost(),contribution:Math.max(1,x.points-discount)},remaining:x.stock-(s.daily.purchases[x.id]||0),offer:quoteAction('buy',{offerId:x.id,quantity:1})};
 });
 const buildings=Object.values(BUILDINGS).map(x=>{
  const level=s.founded?.buildings[x.id]||0,next=Math.min(LIMITS.buildingsMax,level+1);
  return {...x,level,maxLevel:LIMITS.buildingsMax,requiredStage:13+(next-1)*4,previewCost:{...emptyCost(),stones:String(x.baseCost*next*next),items:{[x.itemId]:x.itemPerLevel*next}},offer:quoteAction('upgradeBuilding',{buildingId:x.id})};
 });
 const disciples=(s.founded?.disciples||[]).map(d=>{
  const job=d.assignment,a=job&&ASSIGNMENTS[job.id];
  return {...d,roleName:ROLES[d.roleId].name,assignment:job?{...job,name:a.name,ready:s.clock>=job.readyAt,remainingMs:Math.max(0,job.readyAt-s.clock),reward:{...emptyReward(),items:{[a.itemId]:job.quantity}}}:null,
   claimOffer:quoteAction('claimAssignment',{discipleId:d.id}),assignmentOffers:Object.values(ASSIGNMENTS).filter(z=>z.roleId===d.roleId).map(z=>({...z,reward:{...emptyReward(),items:{[z.itemId]:1+Math.floor((s.founded?.buildings.workshop||0)/2)}},offer:quoteAction('assign',{discipleId:d.id,assignmentId:z.id})}))};
 });
 return structuredClone({revision:s.revision,now:s.clock,day:s.daily.period,activeId:s.activeId,member:m?{id:s.activeId,name:sectName(s),...m,rankName:SECT_RANKS[m.rank].name}:null,sectOptions,tasks,activeTask,
  stipend:{claimed:s.daily.stipendClaimed,offer:quoteAction('stipend')},promotion:{nextRank:next,nextRankName:next===null?null:SECT_RANKS[next].name,offer:quoteAction('promote')},
  donations:Object.values(DONATIONS).map(x=>({...x,owned:c.inventory[x.id]||0,offer:quoteAction('donate',{itemId:x.id,quantity:x.unitQuantity})})),shop,
  founding:{minStage:13,previewCost:structuredClone(FOUND_COST),offer:quoteAction('found',{name:'Tông môn mới'})},founded:s.founded?{name:s.founded.name,rankName:SECT_RANKS[s.memberships.founded.rank].name,capacity:capacity(s),maxDisciples:LIMITS.maxDisciples,completedAssignments:s.founded.completedAssignments}:null,
  buildings,disciples,recruitment:Object.values(ROLES).map(x=>({...x,offer:quoteAction('recruit',{roleId:x.id})})),daily:s.daily,leave:{offer:quoteAction('leave',{confirm:true})},switchReadyAt:s.switchReadyAt,limits:LIMITS});
}
