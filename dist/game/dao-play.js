import {ensureMasterTraits} from './site-master/trait-sources.js';
import {resourceCostReason} from './pham-gioi/resources.js';
import {take} from './trades/state.js';
import {masterBonus} from './site-master/stat-runtime.js';
import {ownerAssignment,ownerCompatible} from './site-master/owner-equipment.js';
import {AREAS} from './world.js';
import {STAGES} from './data.js';
import {PATHS,DAO_SLOTS,CONDITIONS,FOUNDATION_MODES,ELEMENTS,AUTO,LIMITS,DAO_MILESTONES} from './dao-config.js';
import {SCROLLS} from './scrolls.js';
import {ARTS} from './arts.js';
import {GIFTS,NODES,MERIDIANS,PHYSIQUES,INHERITANCES} from './traits.js';
import {manualRank,realmOf} from './dao-state.js';
import {chargeCost,scrollDifficulty,hasArt,slotFits,maxArts,milestoneValue,studyFactors,clamp,trainedSkill,bookForArt} from './dao-rules.js';
import {hasLiveBattle,refreshBattlePlayer} from './stats.js';
import {rng,log,STRATEGIES} from './adventure.js';
import {SLOTS,EQUIP_SLOTS} from './items.js';

const requireThat=(value,reason)=>{if(!value)throw Error(reason)};
const own=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key);
const copy=x=>structuredClone(x);
const room=(c,stage)=>requireThat(c.stage>=stage,'Cần đạt '+STAGES[stage].title+'.');
const peace=c=>requireThat(!c.battle&&!c.journey.farm.active,'Hãy kết thúc trận và phiên săn trước.');
const stateBook=()=>({copies:0,learned:false,level:0,xp:0,locked:false,favorite:false});
export function grantBook(c,id,n=1){
 requireThat(own(SCROLLS,id),'Không tìm thấy bí tịch.');
 const b=c.dao.library[id]??=stateBook();b.copies=Math.min(999999,b.copies+n);
}
export function addXp(c,id,n){
 const b=c.dao.library[id];
 if(b?.learned)b.xp=Math.min(LIMITS.masteryCap,b.xp+Math.max(0,Math.floor(n*(1+Math.min(.3,masterBonus(c,'insight')+masterBonus(c,'comprehension'))))));
}
export function give(c,id,n){c.inventory[id]=Math.min(999999999,(c.inventory[id]||0)+n)}
export function configCopy(c,name){
 return {name,autoArts:c.dao.auto.arts,slots:copy(c.dao.slots),arts:[...c.dao.arts],rules:copy(c.dao.rules),gear:copy(c.journey.equipped),tactic:c.journey.tactic,strategy:copy(c.journey.strategy),focus:c.dao.focus};
}
export function fusionPair(path){return [path+'2',path+'4']}
export function canPay(c,o){
 return c.dao.insight>=(o.insight||0)&&!resourceCostReason(c,String(o.stones),o.items);
}
export function offer(c,op,id='',arg=''){
 const d=c.dao,book=SCROLLS[id],state=d.library[id],gift=GIFTS[id],node=NODES[id],channel=MERIDIANS[id];
 const o={stones:0,items:{},insight:0,chance:100,points:0,condition:'',outcome:''},scale=studyFactors(c);
 const cost=(base,items={})=>{o.stones=chargeCost(c,base);o.items=items};
 try{
 switch(op){
 case 'primary':case 'secondary':{
  requireThat(own(PATHS,id),'Trường phái không hợp lệ.');room(c,op==='primary'?5:13);
  requireThat(d[op]!==id&&d[op==='primary'?'secondary':'primary']!==id,'Trường phái đã chọn.');
  if(op==='secondary')requireThat(d.primary,'Hãy chọn chủ tu trước.');
  if(id==='chaos')requireThat(c.stage>=17&&d.awake>=2&&d.wisdom>=12,'Cần Nguyên Anh, thức tỉnh linh căn 2 lần và 12 ngộ tính.');
  if(d[op])cost(45+4*c.stage);o.outcome='Nhận sở trường của '+PATHS[id].name+'. Công pháp đã học được giữ lại.';break;
 }
 case 'purchase':requireThat(book&&['starter','shop','hunt','boss'].includes(book.source),'Chỉ tìm được qua dung hợp hoặc truyền thừa.');room(c,Math.max(0,book.stage-(book.source==='shop'?4:0)));cost(5+book.grade*13+(book.source==='boss'?65:book.source==='hunt'?20:0));o.outcome='Nhận 1 bí tịch '+book.name+'.';break;
 case 'learn':requireThat(book&&state?.copies>0&&!state.learned&&!state.locked,'Cần một bí tịch chưa học, đã mở khóa.');requireThat(!scrollDifficulty(c,book),scrollDifficulty(c,book));if(book.source!=='starter')cost(3+book.grade*4);o.outcome='Học vĩnh viễn '+book.name+'.';break;
 case 'upgrade':requireThat(state?.learned&&state.level<LIMITS.maxLevel,'Chưa học hoặc đã đạt cấp tối đa.');cost(3+state.level*4+book.grade,{scrollPage:1+Math.floor(state.level/4)});o.outcome='Lên cấp '+(state.level+1)+' và nhận 12 thuần thục.';break;
 case 'convert':requireThat(state?.learned&&state.copies>0&&!state.locked,'Cần bí tịch trùng đã học, chưa khóa.');requireThat(['page','xp','sell','insight'].includes(arg),'Chọn cách xử lý bí tịch.');o.outcome={page:'Nhận 2 Công Pháp Tàn Quyển.',xp:'Nhận 35 thuần thục.',sell:'Nhận 2 linh thạch.',insight:'Nhận 3 điểm ngộ đạo.'}[arg];break;
 case 'slot':requireThat(state?.learned&&own(DAO_SLOTS,arg)&&slotFits(arg,book),'Ô không phù hợp với công pháp đã học.');room(c,DAO_SLOTS[arg].stage);o.outcome='Trang bị '+book.name+' vào ô '+DAO_SLOTS[arg].name+'.';break;
 case 'unslot':requireThat(own(DAO_SLOTS,id)&&d.slots[id],'Ô đang trống.');break;
 case 'focus':requireThat(state?.learned,'Hãy học công pháp trước.');o.outcome='Đặt làm công pháp đang tu tập.';break;
 case 'art':requireThat(own(ARTS,id)&&hasArt(c,id),'Cần học công pháp nguồn.');room(c,5);requireThat(d.arts.includes(id)||d.arts.length<maxArts(c),'Hết ô thần thông.');break;
 case 'temper':requireThat(hasArt(c,id)&&(d.artLevels[id]||0)<6,'Cần thần thông đã lĩnh ngộ và chưa đạt cấp tối đa.');o.insight=2+(d.artLevels[id]||0);cost(8,{artPage:1});o.outcome='Nâng một cấp thần thông, tăng uy lực hoặc thời gian hiệu ứng.';break;
 case 'rule':requireThat(d.arts.includes(id)&&own(CONDITIONS,arg),'Điều kiện không hợp lệ.');break;
 case 'first':requireThat(d.arts.includes(id),'Chưa trang bị thần thông.');break;
 case 'root':{
  requireThat(own(ELEMENTS,id),'Nguyên tố không hợp lệ.');room(c,5);requireThat(d.awake<10,'Linh căn đã đạt giới hạn thức tỉnh.');
  requireThat(d.roots.includes(id)||d.roots.length<5,'Đã đạt năm thuộc tính. Có thể tiếp tục tinh luyện thuộc tính hiện có.');
  cost(18+d.awake*12,{rootEssence:1,elementCrystal:1,...(d.preparation.root?{}:{rootPill:1})});
  o.chance=clamp(86-d.awake*4+scale.chance,40,98);o.outcome='Thành công thêm hoặc tinh luyện '+ELEMENTS[id]+', độ tinh khiết +8. Thất bại giữ nguyên linh căn.';break;
 }
 case 'physique':requireThat(own(PHYSIQUES,id),'Thể chất không hợp lệ.');room(c,Math.max(1,PHYSIQUES[id].stage));cost(24+d.evolutions*4,{bodyEssence:1,lotusSeed:1,...(d.preparation.marrow||d.preparation.body?{}:{marrowPill:1})});o.chance=clamp(87+scale.chance-Math.min(20,d.evolutions*2),45,98);o.outcome='Kích hoạt '+PHYSIQUES[id].name+'. Thất bại giữ thể chất đang dùng.';break;
 case 'gift':requireThat(gift&&(d.gifts[id]||0)<gift.max,'Thiên phú đã đạt giới hạn.');room(c,d.gifts[id]?gift.stage:gift.awaken);cost(12+gift.grade*5,{giftEssence:gift.cost+(d.gifts[id]||0)});o.outcome='Thức tỉnh hoặc nâng '+gift.name+' thêm một cấp.';break;
 case 'node':requireThat(node&&(d.nodes[id]||0)<node.max,'Nút đã đạt giới hạn.');room(c,node.stage);requireThat(!node.previous||d.nodes[node.previous]>0,'Hãy mở nút liền trước.');o.points=node.cost;requireThat(d.points>=o.points,'Thiếu điểm thiên phú.');o.outcome='Tăng một cấp '+node.name+'.';break;
 case 'reset':requireThat(Object.keys(d.nodes).length,'Chưa đầu tư điểm.');cost(15);o.outcome='Hoàn lại toàn bộ điểm đã đầu tư vào cây.';break;
 case 'channel':{
  requireThat(channel&&(d.channels[id]||0)<channel.max,'Kinh mạch đã viên mãn.');room(c,Math.max(1,channel.stage));
  requireThat(!channel.previous||(d.channels[channel.previous]||0)>0,'Hãy khai thông '+(MERIDIANS[channel.previous]?.name||'kinh mạch trước')+'.');
  const depth=channel.kind==='primary'?Object.values(MERIDIANS).filter(x=>x.kind==='primary').findIndex(x=>x.id===id):0;
  cost(5+4*(d.channels[id]||0)+2*depth,{channelEssence:1+Math.floor(depth/3),...(d.preparation.channel?{}:{channelPill:1})});
  o.outcome='Mở tầng '+((d.channels[id]||0)+1)+' '+channel.name+'.';break;
 }
 case 'base':room(c,9);requireThat(d.foundation<5,'Căn cơ đã vô khuyết.');cost(15*d.foundation,{mindStone:1,...(d.preparation.base?{}:{basePill:1})});o.outcome='Căn cơ tăng một bậc.';break;
 case 'mode':requireThat(own(FOUNDATION_MODES,id),'Lựa chọn không hợp lệ.');if(id!=='quick')room(c,1);break;
 case 'calm':requireThat(d.demons>0||d.resolve<100||d.mind<100||d.foundation<5||(d.foundationMode==='perfect'&&d.perfectStage!==c.stage),'Đạo tâm đã viên mãn.');o.outcome='Tĩnh tâm miễn phí 30 giây: +2 kiên định, +2 minh tâm, giảm 10 tâm ma; đạt mốc sẽ tự tăng căn cơ. Cũng chuẩn bị được đột phá hoàn mỹ.';requireThat(!d.study,'Đang bế quan.');break;
 case 'study':room(c,9);requireThat(!d.study,'Đã có một phiên lĩnh ngộ.');requireThat(d.library[id]?.learned||own(ELEMENTS,id)||own(PATHS,id)||hasArt(c,id),'Chọn đối tượng đã mở.');cost(4,{insightStone:1});o.outcome='Ngộ đạo trong 60 giây. Tu luyện đang bật sẽ tiếp tục tích lũy tu vi.';break;
 case 'stopStudy':requireThat(d.study,'Chưa có phiên bế quan.');o.outcome='Dừng phiên đang thực hiện. Chi phí đã dùng được giữ nguyên.';break;
 case 'fusion':{
  room(c,13);requireThat(own(PATHS,id),'Chọn công thức dung hợp.');
  const [one,two]=fusionPair(id);requireThat([one,two].every(k=>d.library[k]?.learned&&manualRank(d.library[k])>=2),'Cả hai công pháp nguồn phải đạt Tiểu thành.');
  requireThat(!d.fused[id]&&d.wisdom>=3,'Cần 3 ngộ tính và công thức chưa thành công.');
  o.insight=3;cost(30,{ink:1,scrollPage:2,[id==='sword'?'swordEssence':id==='demon'?'bloodCrystal':'elementCrystal']:1});
  o.chance=clamp(78+scale.chance+Math.min(10,d.wisdom/4),45,96);o.outcome='Nhận '+SCROLLS[id+'9'].name+'. Công pháp nguồn được giữ cả khi thất bại.';break;
 }
 case 'legacy':{
  const a=INHERITANCES[id];requireThat(a&&!d.legacies[id],'Truyền thừa đã nhận hoặc không tồn tại.');room(c,a.stage);
  requireThat((c.journey.visits[a.area]||0)>=a.wins,'Chưa đạt số trận thắng tại khu vực.');
  if(a.boss)requireThat(c.journey.bosses[AREAS[a.area].boss], 'Cần đánh bại Boss vùng truyền thừa.');
  cost(10,{legacySeal:1,...(id==='soul'?{soulCrystal:1}:{})});o.outcome='Nhận bí tịch '+SCROLLS[id+'10'].name+', điểm thiên phú và điểm ngộ đạo.';break;
 }
 case 'quest':requireThat(id==='scribe'&&!d.questScribe&&d.library.sword1?.learned&&(c.journey.visits.village||0)>=3,'Học Dẫn Khí Quyết và thắng ba trận tại Thanh Vân Thôn. Chỉ nhận một lần.');o.outcome='Nhận bí tịch '+SCROLLS.spell1.name+' và 2 Ngộ Đạo Thạch.';break;
 case 'award':{const a=DAO_MILESTONES.find(x=>x[0]===id);requireThat(a&&!d.claimed.includes(id)&&milestoneValue(c,a[2])>=a[3],'Chưa đạt hoặc đã nhận.');o.outcome='Nhận 1 điểm thiên phú, 1 Ngộ Đạo Thạch và 1 tàn quyển.';break;}
 case 'favorite':case 'lock':requireThat(state,'Chưa sở hữu bí tịch.');break;
 case 'auto':requireThat(own(AUTO,id),'Tùy chọn không hợp lệ.');break;
 default:throw Error('Thao tác chưa được hỗ trợ.');
 }
 if(['calm','study'].includes(op))requireThat(!c.trades?.mine&&!c.trades?.queue.some(z=>z.mode==='active'&&['RUNNING','QUEUED'].includes(z.status)),'Kết thúc hoạt động nghề chủ động trước.');
 if(['primary','secondary','slot','unslot','art','first','rule'].includes(op))requireThat(!c.battle,'Hãy kết thúc trận trước.');
 if(['calm','study','mode'].includes(op))peace(c);
 if(d.study&&!['stopStudy','favorite','lock','award','auto'].includes(op))throw Error('Hãy kết thúc phiên bế quan trước.');
 }catch(e){o.condition=e.message}
 return o;
}
export function perform(c,op,id='',arg='',t=c.lastAt){
 const d=c.dao,s=d.library[id],o=offer(c,op,id,arg);
 requireThat(!o.condition,o.condition);requireThat(canPay(c,o),'Thiếu linh thạch hoặc vật liệu chưa khóa.');
 d.insight-=o.insight;c.stones=String(BigInt(c.stones)-BigInt(o.stones));for(const [k,n] of Object.entries(o.items))take(c,k,n);
 const ok=o.chance===100||rng(c)*100<o.chance;
 if(op==='root')delete d.preparation.root;
 if(op==='physique'){delete d.preparation.body;delete d.preparation.marrow}
 if(!ok){log(c,'system','Lĩnh ngộ chưa thành. Bản thể và công pháp đã học được bảo toàn.',t);return false}
 switch(op){
 case 'primary':case 'secondary':if(!d.paths[id])grantBook(c,id+'2');d[op]=id;d.paths[id]=Math.max(1,d.paths[id]||0);break;
 case 'purchase':grantBook(c,id);break;
 case 'learn':s.copies--;s.learned=true;s.level=1;d.focus??=id;break;
 case 'upgrade':s.level++;addXp(c,id,12);break;
 case 'convert':s.copies--;if(arg==='page')give(c,'scrollPage',2);if(arg==='xp')addXp(c,id,35);if(arg==='sell')c.stones=String(BigInt(c.stones)+2n);if(arg==='insight')d.insight+=3;break;
 case 'slot':for(const k of Object.keys(d.slots))if(d.slots[k]===id)delete d.slots[k];d.slots[arg]=id;break;
 case 'unslot':delete d.slots[id];break;
 case 'focus':d.focus=id;break;
 case 'art':d.arts=d.arts.includes(id)?d.arts.filter(x=>x!==id):[...d.arts,id];if(d.arts.includes(id))d.auto.arts=true;break;
 case 'first':d.arts=[id,...d.arts.filter(x=>x!==id)];break;
 case 'temper':d.artLevels[id]=(d.artLevels[id]||0)+1;break;
 case 'rule':d.rules[id]=arg;break;
 case 'root':if(!d.roots.includes(id))d.roots.push(id);d.awake++;d.purity=Math.min(100,d.purity+8);ensureMasterTraits(c);break;
 case 'physique':d.awakenedBodies??={};d.physique=id;d.evolutions++;if(!d.awakenedBodies[id]){d.points++;d.awakenedBodies[id]=true}const progress=ensureMasterTraits(c);progress.bodyXp[id]=Math.min(1000000,(progress.bodyXp[id]||0)+Math.round(100*(1+Math.min(.3,masterBonus(c,'blood_awaken')))));break;
 case 'gift':d.gifts[id]=(d.gifts[id]||0)+1;break;
 case 'node':d.points-=o.points;d.nodes[id]=(d.nodes[id]||0)+1;break;
 case 'reset':for(const [k,v] of Object.entries(d.nodes))d.points+=NODES[k].cost*v;d.nodes={};break;
 case 'channel':d.channels[id]=(d.channels[id]||0)+1;delete d.preparation.channel;if(id.startsWith('main_')||d.masterTraits)ensureMasterTraits(c);break;
 case 'base':d.foundation++;delete d.preparation.base;break;
 case 'mode':d.foundationMode=id;break;
 case 'calm':case 'study':d.study={type:op,target:op==='calm'?'calm':id,left:op==='calm'?30000:LIMITS.studyMs};if(op==='study')d.taskTarget=id;break;
 case 'stopStudy':d.study=null;d.auto.insight=false;break;
 case 'fusion':grantBook(c,id+'9');d.fused[id]=true;break;
 case 'legacy':grantBook(c,id+'10');d.legacies[id]=true;d.points+=2;d.insight+=Math.max(2,Math.round(10*studyFactors(c).reward));d.resolve=Math.min(100,d.resolve+4);break;
 case 'quest':d.questScribe=true;grantBook(c,'spell1');give(c,'insightStone',2);break;
 case 'award':d.claimed.push(id);d.points++;give(c,'insightStone',1);give(c,'scrollPage',1);if(id==='firstBook')grantBook(c,'sword2');break;
 case 'favorite':s.favorite=!s.favorite;break;
 case 'lock':s.locked=!s.locked;break;
 case 'auto':d.auto[id]=!d.auto[id];break;
 }
 if(hasLiveBattle(c)&&['learn','upgrade','temper'].includes(op)){
  refreshBattlePlayer(c,t);
  // Preserve the selected arts, effects and absolute cooldowns of this fight.
  for(const skill of c.battle.daoCombat?.skills||[]){
   if(op==='temper'?skill.id===id:bookForArt[skill.id]===id){
    const {mp,cd,mul,duration}=trainedSkill(c,skill.id);
    Object.assign(skill,{mp,cd,mul,duration});
   }
  }
 }
 if(!['favorite','lock','rule','first','auto'].includes(op))log(c,'system',o.outcome||'Đã cập nhật đạo pháp.',t);
 return true;
}
export function manageBuild(c,op,id,name=''){
 if(op==='apply')peace(c);requireThat(!c.dao.study,'Đang bế quan.');const d=c.dao,b=d.builds.find(v=>v.id===id);
 const label=String(name).trim().slice(0,32);
 if(op==='create'||op==='copy'){
  requireThat(d.builds.length<LIMITS.maxBuilds,'Đã đủ 12 cấu hình.');requireThat(op==='create'||b,'Không tìm thấy bộ nguồn.');
  d.builds.push({...copy(op==='create'?configCopy(c,label||'Tùy chỉnh'):b),id:'build'+(++d.buildSerial),name:label||(op==='create'?'Tùy chỉnh':(b.name+' (bản sao)').slice(0,32))});
 }else{
  requireThat(b,'Cấu hình không tồn tại.');
  if(op==='rename'){requireThat(label,'Tên cấu hình còn trống.');b.name=label}
  else if(op==='save')Object.assign(b,configCopy(c,b.name));
  else if(op==='delete')d.builds=d.builds.filter(v=>v!==b);
  else if(op==='apply'){
   const gear={},missing=[],used=new Set();for(const [slot,uid] of Object.entries(b.gear)){
    const g=c.journey.gear.find(v=>v.uid===uid),assignment=ownerAssignment(c,uid);
    if(!used.has(uid)&&ownerCompatible(c,'character',g,slot)&&(!assignment||assignment.owner==='character')){gear[slot]=uid;used.add(uid)}else missing.push(SLOTS[slot]||EQUIP_SLOTS[slot]?.name||slot);
   }
   requireThat(!missing.length,'Cấu hình có trang bị không còn khả dụng: '+missing.join(', ')+'. Hãy cập nhật cấu hình trước.');
   d.slots=copy(b.slots);d.arts=[...b.arts];d.auto.arts=b.autoArts??(d.arts.length>0);d.rules=copy(b.rules);d.focus=b.focus;c.journey.tactic=b.tactic;c.journey.strategy=copy(b.strategy);
   c.journey.equipped=gear;return [];
  }else throw Error('Thao tác cấu hình không hợp lệ.');
 }
 return [];
}
