// Read-only presentation models. Nothing in this module spends resources,
// advances game time, writes a save, consumes RNG, or changes a catalog.
import {advanceInfo} from '../game/engine.js';
import {stats} from '../game/stats.js';
import {STAGES} from '../game/data.js';
import {GOODS,GEAR} from '../game/items.js';
import {CODEX_CATS,codexCatalog} from '../game/codex.js';
import {RECIPES} from '../game/trades/production.js';
import {domicileHarvestInfo} from '../game/optimization/domicile.js';
import {COMPLETION_TITLES} from '../game/pham-gioi/progress.js';
import {CHALLENGE_MODES} from '../game/pham-gioi/challenges.js';
import {COMPANION_TRIALS} from '../game/pham-gioi/companion-operations.js';

export const UI_ROUTES=Object.freeze({overview:'Tổng quan',character:'Nhân vật',dao:'Tu đạo',systems:'Tiên Đạo Các',companions:'Linh Thú & Trận',cultivate:'Tu luyện',combat:'Chiến đấu',bag:'Túi đồ',professions:'Bách Nghệ',market:'Thương hội',world:'Bản đồ',equipment:'Trang bị',forge:'Lò Rèn Thần Khí',shop:'Thương nhân',codex:'Đồ Giám & Nhiệm vụ',achievements:'Thành tựu',realms:'Cảnh giới',log:'Nhật ký',automation:'Thiên Cơ Tự Vận',phamgioi:'Đạo Lộ Phàm Giới',domicile:'Động Phủ Thiên Cơ',encounters:'Kỳ ngộ',tower:'Vấn Đạo Tháp',journal:'Tu Hành Ký',settings:'Cài đặt'});
export const UI_ACTIONS=Object.freeze({pauseAll:{name:'Tạm dừng mọi hoạt động tự động',command:'pg:pauseAll'},save:{name:'Lưu nhân vật ngay',command:'save'},backups:{name:'Xem và so sánh bản lưu',command:'backups'},observe:{name:'Quan sát 24 tác vụ Thiên Cơ',command:'pg:observe'}});
export const NOTICE_CATEGORIES=Object.freeze({cultivation:'Tu luyện',combat:'Chiến đấu',production:'Sản xuất và đồng hành',achievement:'Thành tựu',system:'Hệ thống'});
export const NOTICE_PRIORITIES=Object.freeze({info:0,success:1,warning:2,critical:3});
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),own=(o,k)=>typeof k==='string'&&Object.hasOwn(o||{},k);
const integer=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const text=(x,max)=>typeof x==='string'&&x.length<=max&&!/[\u0000-\u001f]/.test(x);
const parse=x=>{try{return typeof x==='string'?JSON.parse(x):x;}catch{return null;}};
export function defaultUiPreferences(){return {version:1,fontScale:100,density:'comfortable',device:'auto',layout:'priority',achievementEffects:true,adaptive:true,shortcutsEnabled:true,shortcuts:{},notifications:{minimum:'info',categories:Object.fromEntries(Object.keys(NOTICE_CATEGORIES).map(k=>[k,true])),quiet:{enabled:false,start:22,end:7}}};}
export function validShortcutTarget(x){return x==='pauseAll'||typeof x==='string'&&x.startsWith('nav:')&&own(UI_ROUTES,x.slice(4));}
export function normalizeUiPreferences(raw){
 const x=parse(raw),out=defaultUiPreferences();if(!obj(x)||x.version!==1)return out;
 if([100,110,120,130,150].includes(x.fontScale))out.fontScale=x.fontScale;
 for(const [key,values] of Object.entries({density:['comfortable','compact'],device:['auto','phone','tablet','desktop'],layout:['priority','progress','resources']}))if(values.includes(x[key]))out[key]=x[key];
 for(const key of ['achievementEffects','adaptive','shortcutsEnabled'])if(typeof x[key]==='boolean')out[key]=x[key];
 if(obj(x.shortcuts))for(const [key,target] of Object.entries(x.shortcuts).slice(0,12))if(/^[a-z0-9]$/.test(key)&&validShortcutTarget(target))out.shortcuts[key]=target;
 const n=x.notifications;if(obj(n)){if(own(NOTICE_PRIORITIES,n.minimum))out.notifications.minimum=n.minimum;if(obj(n.categories))for(const k of Object.keys(NOTICE_CATEGORIES))if(typeof n.categories[k]==='boolean')out.notifications.categories[k]=n.categories[k];const q=n.quiet;if(obj(q)&&typeof q.enabled==='boolean'&&integer(q.start,0,23)&&integer(q.end,0,23))out.notifications.quiet={enabled:q.enabled,start:q.start,end:q.end};}
 return out;
}
export function updateUiPreferences(previous,patch){
 if(!obj(patch))throw Error('Thiết lập giao diện không hợp lệ.');
 const allowed=['fontScale','density','device','layout','achievementEffects','adaptive','shortcutsEnabled','shortcuts','notifications'];
 if(Object.keys(patch).some(k=>!allowed.includes(k)))throw Error('Thiết lập giao diện không được hỗ trợ.');
 const merged={...normalizeUiPreferences(previous),...structuredClone(patch)},next=normalizeUiPreferences(merged);
 for(const key of Object.keys(patch))if(JSON.stringify(next[key])!==JSON.stringify(merged[key]))throw Error('Giá trị '+key+' không hợp lệ.');return next;
}
export function normalizeNoticeQueue(raw){
 const x=parse(raw);if(!obj(x)||x.version!==1||!Array.isArray(x.entries))return {version:1,entries:[]};
 const seen=new Set(),entries=[];
 for(const r of x.entries){if(entries.length>=160)break;if(!obj(r)||!text(r.id,600)||!r.id||seen.has(r.id)||!text(r.message,600)||!r.message||!own(NOTICE_CATEGORIES,r.category)||!own(NOTICE_PRIORITIES,r.priority)||!integer(r.at)||typeof r.read!=='boolean'||r.route!==null&&!own(UI_ROUTES,r.route))continue;seen.add(r.id);entries.push({id:r.id,message:r.message,category:r.category,priority:r.priority,at:r.at,read:r.read,route:r.route,count:integer(r.count,1)?r.count:1});}
 return {version:1,entries};
}
export function addNotice(previous,event,{repeat=true}={}){
 const queue=normalizeNoticeQueue(previous);if(!obj(event)||!text(event.id,600)||!event.id||!text(event.message,600)||!event.message||!own(NOTICE_CATEGORIES,event.category)||!own(NOTICE_PRIORITIES,event.priority)||!integer(event.at)||event.route!==null&&!own(UI_ROUTES,event.route))throw Error('Thông báo không hợp lệ.');
 const index=queue.entries.findIndex(x=>x.id===event.id),old=queue.entries[index];
 // State-log delivery is idempotent. Explicit notifications can recur while
 // sharing one event key, and retain the most severe message in that group.
 if(old&&!repeat)return {queue,added:false,grouped:false,notice:old};
 const source=old&&NOTICE_PRIORITIES[old.priority]>NOTICE_PRIORITIES[event.priority]?old:event;
 const notice={id:event.id,message:source.message,category:source.category,priority:source.priority,at:Math.max(old?.at||0,event.at),route:source.route,read:false,count:old?Math.min(Number.MAX_SAFE_INTEGER,old.count+1):1};
 if(old)queue.entries.splice(index,1);queue.entries.unshift(notice);
 while(queue.entries.length>160){let at=-1;for(let i=queue.entries.length-1;i>=0;i--)if(queue.entries[i].read&&queue.entries[i].priority!=='critical'){at=i;break;}if(at<0)for(let i=queue.entries.length-1;i>=0;i--)if(queue.entries[i].priority!=='critical'){at=i;break;}queue.entries.splice(at<0?queue.entries.length-1:at,1);}
 return {queue,added:!old,grouped:!!old,notice};
}
export function markNoticesRead(previous,id=null){const q=normalizeNoticeQueue(previous);for(const row of q.entries)if(id===null||row.id===id)row.read=true;return q;}
export function canToast(notice,prefs,now=notice.at){
 if(notice.priority==='critical')return true;
 const p=normalizeUiPreferences(prefs).notifications;if(!p.categories[notice.category]||NOTICE_PRIORITIES[notice.priority]<NOTICE_PRIORITIES[p.minimum])return false;
 const q=p.quiet,hour=Math.floor((now+25200000)/3600000)%24;
 const quiet=q.enabled&&(q.start===q.end||q.start<q.end?hour>=q.start&&hour<q.end:hour>=q.start||hour<q.end);
 // Equal endpoints mean the full day; critical errors still bypass this rule.
 if(q.enabled&&q.start===q.end)return false;return !quiet;
}
const fold=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim();
export function globalGameSearch(c,query='',category='all',limit=40){
 if(typeof query!=='string'||query.length>100||!['all','screens','items','codex','recipes','actions'].includes(category)||!integer(limit,1,80))throw Error('Tìm kiếm không hợp lệ.');
 const term=fold(query),list=[];
 for(const [id,name] of Object.entries(UI_ROUTES))list.push({key:'screen:'+id,name,kind:'screens',description:'Mở màn hình',command:{type:'nav',id},owned:null});
 for(const item of Object.values(GOODS))list.push({key:'item:'+item.id,name:item.name,kind:'items',description:'Vật phẩm · đang có '+(c?.inventory?.[item.id]||0),command:{type:'source',id:item.id},owned:(c?.inventory?.[item.id]||0)>0});
 for(const cat of Object.keys(CODEX_CATS).filter(x=>x!=='goods'))for(const [id,item] of Object.entries(codexCatalog(cat)))list.push({key:'codex:'+cat+':'+id,name:item.name,kind:'codex',description:CODEX_CATS[cat].name+' · '+(c?.codex?.seen?.[cat]?.[id]?'Đã mở':'Chưa mở'),command:{type:'codex',category:cat,id},owned:!!c?.codex?.seen?.[cat]?.[id]});
 for(const recipe of Object.values(RECIPES))if(c?.trades?.learned?.[recipe.id])list.push({key:'recipe:'+recipe.id,name:recipe.name,kind:'recipes',description:'Phương đã học · '+recipe.job,command:{type:'recipe',id:recipe.id,job:recipe.job},owned:true});
 for(const [id,action] of Object.entries(UI_ACTIONS))list.push({key:'action:'+id,name:action.name,kind:'actions',description:'Thao tác có sẵn',command:{type:'action',id},owned:null});
 const hits=list.filter(x=>(category==='all'||x.kind===category)&&(!term||fold(x.name+' '+x.description+' '+x.key).includes(term))).map(x=>({...x,score:fold(x.name)===term?0:fold(x.name).startsWith(term)?1:2}));
 hits.sort((a,b)=>a.score-b.score||a.name.localeCompare(b.name,'vi')||a.key.localeCompare(b.key));return {total:hits.length,rows:hits.slice(0,limit),query,category};
}
export function shortcutCommand(event,prefs,{dialogOpen=false,readonly=false}={}){
 const p=normalizeUiPreferences(prefs);if(!p.shortcutsEnabled||!event.altKey||!event.shiftKey||event.ctrlKey||event.metaKey||event.repeat||event.isComposing||dialogOpen)return null;
 const target=event.target;if(target?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(target?.tagName)||target?.closest?.('[contenteditable="true"],[role="textbox"]'))return null;
 const key=String(event.key||'').toLowerCase(),command=p.shortcuts[key];if(!/^[a-z0-9]$/.test(key)||!validShortcutTarget(command)||readonly&&command==='pauseAll')return null;return command;
}
export function presentationProfile(prefs,{width=1024,reducedMotion=false,adaptiveMode='balanced'}={}){
 const p=normalizeUiPreferences(prefs),device=p.device==='auto'?(width<600?'phone':width<1000?'tablet':'desktop'):p.device;
 return {device,fontScale:p.fontScale,density:p.density,layout:p.layout,columns:device==='phone'?1:device==='tablet'?2:3,mode:p.adaptive?adaptiveMode:'manual',effects:p.achievementEffects&&!reducedMotion&&(!p.adaptive||adaptiveMode!=='economy'),reducedMotion:reducedMotion||p.adaptive&&adaptiveMode==='economy'};
}
export function adaptiveRenderSample(previous,ms,enabled=true){
 const s=obj(previous)?{mode:['quality','balanced','economy'].includes(previous.mode)?previous.mode:'balanced',slow:integer(previous.slow,0,100)?previous.slow:0,fast:integer(previous.fast,0,100)?previous.fast:0,samples:integer(previous.samples)?previous.samples:0,mean:Number.isFinite(previous.mean)?previous.mean:0}:{mode:'balanced',slow:0,fast:0,samples:0,mean:0};
 if(!enabled||!Number.isFinite(ms)||ms<0||ms>5000)return {...s,changed:false};
 const before=s.mode;s.samples=Math.min(Number.MAX_SAFE_INTEGER,s.samples+1);s.mean=s.samples===1?ms:s.mean*.85+ms*.15;s.slow=ms>=50?s.slow+1:0;s.fast=ms<=16?s.fast+1:0;
 if(s.slow>=3){s.mode=s.mode==='quality'?'balanced':'economy';s.slow=s.fast=0;}
 else if(s.fast>=30){s.mode=s.mode==='economy'?'balanced':'quality';s.slow=s.fast=0;}
 return {...s,changed:s.mode!==before};
}
export function smartHomeTasks(c){
 if(!c)return [];const s=stats(c),tasks=[],add=(id,title,detail,priority,route)=>tasks.push({id,title,detail,priority,route});
 if(c.hp<s.hp*.25)add('health','Chuẩn bị sinh mệnh','HP dưới 25%; hồi phục trước khi mở trận mới.',100,'bag');
 if(c.battle)add('battle','Trận chiến đang diễn ra','Trở lại trận để xem tình hình và điều khiển.',95,'combat');
 const ready=(c.trades?.queue||[]).filter(x=>['COMPLETED','FAILED'].includes(x.status));if(ready.length)add('production','Nhận kết quả sản xuất',ready.length+' mẻ đã có kết quả; nhận để giải phóng hàng đợi.',90,'professions');
 if(c.optimization?.companionExpedition?.remaining===0)add('companion','Linh thú đã trở về','Nhận kết quả để linh thú có thể xuất trận hoặc đi chuyến mới.',88,'phamgioi');
 if(domicileHarvestInfo(c,c.lastAt).ready)add('harvest','Thu hoạch linh điền','Linh điền Thiên Cơ sẵn sàng cho lần thu hoạch hôm nay.',85,'domicile');
 if((c.trades?.field||[]).some(x=>x&&x.age>=x.ms))add('garden','Linh điền nghề đã chín','Có ô đất sẵn sàng thu; thu trước khi gieo mẻ mới.',84,'professions');
 const a=advanceInfo(structuredClone(c));if(a.ready&&!a.final)add('breakthrough','Đã đủ điều kiện đột phá','Xem tỷ lệ và chi phí thật trước khi quyết định.',75,'cultivate');
 const codexCount=Object.keys(CODEX_CATS).reduce((n,cat)=>n+Object.keys(c.codex?.seen?.[cat]||{}).filter(id=>!c.codex?.claimed?.[cat]?.[id]).length,0);if(codexCount)add('codex','Đồ giám đang chờ nhận',codexCount+' mục đã mở nhưng chưa nhận phần thưởng.',65,'codex');
 if(c.journey?.gear?.length>=90)add('bag','Kiểm tra chỗ trống trang bị','Đang giữ '+c.journey.gear.length+' món; lọc và bảo vệ món muốn giữ.',60,'bag');
 if((c.inventory.hpPill||0)<3)add('supplies','Chuẩn bị Hồi Xuân Đan','Đang có '+(c.inventory.hpPill||0)+'; cân nhắc dự trữ trước khi săn.',50,'shop');
 const active=c.phamGioi?.workflows?.active;if(active?.status==='paused')add('plan','Kế hoạch đang tạm dừng',active.name+' · kiểm tra điều kiện trước khi tiếp tục.',45,'phamgioi');
 if(!c.training&&!c.battle)add('training','Tu luyện đang nghỉ','Tiếp tục tu luyện khi đã sắp xếp xong hoạt động chủ động.',40,'cultivate');
 const goal=c.phamGioi?.progress?.goals?.find(x=>x.status==='active');if(goal)add('goal','Tiếp tục mục tiêu cá nhân',goal.name,35,'phamgioi');
 return tasks.sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id)).slice(0,12);
}
export function progressionGuide(c){
 if(!c)return [];const rows=[{id:'start',name:'Làm quen và chuẩn bị',detail:'Tu luyện, xem yêu cầu đột phá và giữ đan hồi phục.',route:'cultivate',done:c.stage>0,current:c.stage===0},{id:'gear',name:'Xây bộ trang bị',detail:'Trang bị các ô đang trống, so sánh trước khi nâng.',route:'equipment',done:Object.keys(c.journey.equipped).length>=30,current:c.stage>0&&Object.keys(c.journey.equipped).length<30},{id:'trade',name:'Ổn định vật tư và nghề',detail:'Học phương hiện có, dùng mẻ sản xuất và dự trữ theo mục tiêu.',route:'professions',done:Object.values(c.trades?.jobs||{}).some(j=>j.done>=10),current:c.stage>=1},{id:'companions',name:'Phối hợp đồng hành',detail:'Chọn linh thú, khôi lỗi, trận và pháp bảo đã sở hữu; xem chi phí thật.',route:'companions',done:!!c.companions?.activePet&&!!c.companions?.activePuppet&&!!c.companions?.activeFormation&&!!c.companions?.activeArtifact,current:Object.keys(c.companions?.pets||{}).length>0},{id:'mastery',name:'Hoàn thiện Phàm Giới',detail:'Bộ sưu tập, tháp, ngân sách và thử thách theo cấu hình hiện có.',route:'phamgioi',done:(c.optimization?.tower?.cleared||0)>=100,current:STAGES[c.stage]?.realm>=5}];return rows.map(x=>({...x,status:x.done?'Đã có nền tảng':x.current?'Nên tập trung':'Tham khảo sau'}));
}
export function characterUiEvents(previous,next){
 if(!previous||!next||previous.id!==next.id)return [];
 const events=[],old=new Set((previous.logs||[]).map(x=>x.at+'|'+x.type+'|'+x.text));
 for(const row of (next.logs||[]).slice(0,40)){const key=row.at+'|'+row.type+'|'+row.text;if(old.has(key))continue;if(row.at<previous.lastAt)continue;
 const message=String(row.text).replace(/[\u0000-\u001f]/g,' ').slice(0,600),category=/đột phá|tu luyện|tu vi/i.test(message)?'cultivation':/thám hiểm|sản xuất|thu hoạch|linh thú|khôi lỗi/i.test(message)?'production':/thành tựu|chứng nhận|huy chương|danh hiệu/i.test(message)?'achievement':/thắng |thua |săn|chiến|sinh mệnh/i.test(message)?'combat':'system';
 if(!/Đột phá thành công|Thắng |Thua |Sinh mệnh dưới|Túi trang bị đã đầy|Dừng săn|hoàn thành|thành tựu|chứng nhận|huy chương|danh hiệu|trở về|thu hoạch|kết quả|Nhận trang bị hiếm|Đã mở /i.test(message))continue;
 const warning=/Thua |Sinh mệnh dưới|đã đầy|Dừng săn/i.test(message);events.push({id:('log:'+key).replace(/[\u0000-\u001f]/g,' ').slice(0,600),message,category,priority:warning?'warning':category==='achievement'?'success':'info',at:row.at,route:category==='combat'?'combat':category==='cultivation'?'cultivate':category==='production'?'phamgioi':category==='achievement'?'achievements':'log'});
 }
 for(const [source,oldValue,newValue] of [['title',previous.phamGioi?.progress?.titles,next.phamGioi?.progress?.titles],['companion',previous.phamGioi?.companions?.operations?.trials?.medals,next.phamGioi?.companions?.operations?.trials?.medals],['challenge',previous.phamGioi?.challenges?.medals,next.phamGioi?.challenges?.medals]]){
 const oldKeys=new Set(Array.isArray(oldValue)?oldValue:Object.keys(oldValue||{})),newKeys=Array.isArray(newValue)?newValue:Object.keys(newValue||{});
 for(const id of newKeys)if(typeof id==='string'&&!oldKeys.has(id)){const title=source==='title'?COMPLETION_TITLES[id]?.name:source==='companion'?COMPANION_TRIALS[id]?.name:CHALLENGE_MODES[id.split(':')[0]]?.name;events.push({id:('award:'+source+':'+id).slice(0,600),message:'Đạt chứng nhận mới: '+(title||id),category:'achievement',priority:'success',at:next.lastAt,route:'phamgioi'});}
 }
 return events.sort((a,b)=>NOTICE_PRIORITIES[b.priority]-NOTICE_PRIORITIES[a.priority]||a.at-b.at);
}
const scalar=x=>x===undefined?'Không có':x===null?'Không':typeof x==='object'?JSON.stringify(x):String(x);
const dec=x=>/^-?\d+$/.test(String(x??''));
export function compareRecoverySaves(current,candidate){
 if(!obj(current)||!obj(candidate))throw Error('Cần hai bản lưu đã kiểm tra để so sánh.');
 const balances=['qi','stones'].map(key=>({key,before:String(current[key]??'0'),after:String(candidate[key]??'0'),delta:dec(current[key])&&dec(candidate[key])?String(BigInt(candidate[key])-BigInt(current[key])):null}));
 const inventory=[...new Set([...Object.keys(current.inventory||{}),...Object.keys(candidate.inventory||{})])].filter(id=>(current.inventory?.[id]||0)!==(candidate.inventory?.[id]||0)).map(id=>({id,name:GOODS[id]?.name||id,before:current.inventory?.[id]||0,after:candidate.inventory?.[id]||0,delta:(candidate.inventory?.[id]||0)-(current.inventory?.[id]||0)}));
 const beforeGear=new Map((current.journey?.gear||[]).map(g=>[g.uid,g])),afterGear=new Map((candidate.journey?.gear||[]).map(g=>[g.uid,g]));
 const gear=[...new Set([...beforeGear.keys(),...afterGear.keys()])].flatMap(id=>{const before=beforeGear.get(id),after=afterGear.get(id);if(JSON.stringify(before)===JSON.stringify(after))return [];return [{id,name:GEAR[after?.base||before?.base]?.name||after?.base||before?.base,change:!after?'removed':!before?'added':'changed',before:before?structuredClone(before):null,after:after?structuredClone(after):null,fields:[...new Set([...Object.keys(before||{}),...Object.keys(after||{})])].filter(k=>JSON.stringify(before?.[k])!==JSON.stringify(after?.[k]))}];});
 const namespaces=[...new Set([...Object.keys(current),...Object.keys(candidate)])].filter(k=>!['qi','stones','inventory','logs','lastAt','journey','hp','carry'].includes(k)).flatMap(key=>{if(JSON.stringify(current[key])===JSON.stringify(candidate[key]))return [];return [{key,change:!own(candidate,key)?'removed':!own(current,key)?'added':'changed',before:typeof current[key]==='object'?'Có dữ liệu':scalar(current[key]),after:typeof candidate[key]==='object'?'Có dữ liệu':scalar(candidate[key])}];});
 const quests=[],visit=(a,b,path,depth)=>{if(quests.length>=240||depth>7||JSON.stringify(a)===JSON.stringify(b))return;if(obj(a)||obj(b)){for(const k of [...new Set([...Object.keys(a||{}),...Object.keys(b||{})])])visit(a?.[k],b?.[k],path+'.'+k,depth+1);}else quests.push({path,before:scalar(a),after:scalar(b),removed:b===undefined});};
 for(const key of ['missions','codex'])visit(current[key],candidate[key],key,0);
 const jobs=c=>({training:c.training,battle:c.battle?.receipt||null,workflow:c.phamGioi?.workflows?.active||null,production:c.phamGioi?.resources?.production||null,tower:c.phamGioi?.challenges?.sweep||null,expedition:c.optimization?.companionExpedition||null,crafting:c.trades?.queue||[],offlineRun:c.offlineRun||null,personalGoals:c.phamGioi?.progress?.goals||[]});
 const oldJobs=jobs(current),newJobs=jobs(candidate),activities=Object.keys(oldJobs).filter(key=>JSON.stringify(oldJobs[key])!==JSON.stringify(newJobs[key])).map(key=>({key,before:scalar(oldJobs[key]),after:scalar(newJobs[key]),removed:!!oldJobs[key]&&!newJobs[key]}));
 const equipped=[...new Set([...Object.keys(current.journey?.equipped||{}),...Object.keys(candidate.journey?.equipped||{})])].filter(k=>current.journey?.equipped?.[k]!==candidate.journey?.equipped?.[k]).map(slot=>({slot,before:current.journey?.equipped?.[slot]||null,after:candidate.journey?.equipped?.[slot]||null}));
 const removedPaths=[];let walked=0;const findRemoved=(a,b,path,depth)=>{if(!obj(a)||depth>10||walked>=6000)return;for(const key of Object.keys(a)){if(walked>=6000)break;walked++;const next=path?path+'.'+key:key;if(!own(b,key)){if(removedPaths.length<500)removedPaths.push(next);}else if(obj(a[key]))findRemoved(a[key],b[key],next,depth+1);}};findRemoved(current,candidate,'',0);
 return {sameCharacter:current.id===candidate.id,beforeAt:current.lastAt,afterAt:candidate.lastAt,balances,inventory,gear,equipped,quests,questsTruncated:quests.length>=240,namespaces,activities,removedPaths,removedPathsTruncated:removedPaths.length>=500||walked>=6000,removed:{items:inventory.filter(x=>x.after===0&&x.before>0).length,gear:gear.filter(x=>x.change==='removed').length,namespaces:namespaces.filter(x=>x.change==='removed').length}};
}
