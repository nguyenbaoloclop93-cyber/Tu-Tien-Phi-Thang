import {levelTitle} from '../game/realm-level.js';
import {esc,action,details,dialogHead,pill,duration} from './views.js';
import {ico} from './icons.js';
import {STAGES,formatN} from '../game/data.js';
import {SCROLLS} from '../game/scrolls.js';
import {ARTS} from '../game/arts.js';
import {PHYSIQUES,GIFTS,NODES,MERIDIANS,PRIMARY_MERIDIAN_IDS,EXTRAORDINARY_MERIDIAN_IDS,INHERITANCES} from '../game/traits.js';
import {AREAS} from '../game/world.js';
import {GOODS} from '../game/items.js';
import {PATHS,ELEMENTS,KINDS,GRADES,SOURCES,DAO_SLOTS,MASTERY,FOUNDATION,ROOT_GRADES,FOUNDATION_MODES,CONDITIONS,BRANCHES,AUTO,DAO_MILESTONES} from '../game/dao-config.js';
import {STAT_NAMES} from '../game/adventure.js';
import {stats,innate} from '../game/stats.js';
import {allBonuses} from '../game/equipment.js';
import {learned,hasArt,bookForArt,trainedSkill,scrollDifficulty,slotFits,sources,milestoneValue,maxArts,studyFactors} from '../game/dao-rules.js';
import {offer,canPay,fusionPair} from '../game/dao-play.js';
import {manualRank} from '../game/dao-state.js';
import {HEART_PATHS,DEMON_TYPES,daoHeartView} from '../game/heart-trials.js';
export const TABS={library:'Tàng Kinh Các',books:'Công pháp',arts:'Thần thông',paths:'Trường phái',roots:'Căn cơ',gifts:'Thiên phú',channels:'Kinh mạch',study:'Ngộ đạo',heart:'Đạo Tâm & Tâm Ma',legacy:'Truyền thừa',builds:'Cấu hình'};
const artKinds={attack:'Công kích',defense:'Phòng ngự',heal:'Hồi phục',control:'Khống chế',move:'Di chuyển',support:'Phụ trợ',counter:'Phản kích',passive:'Bị động',ultimate:'Tuyệt kỹ'};
const names={...STAT_NAMES,insight:'Lĩnh ngộ',luck:'Cơ duyên',pillPower:'Dược lực'};
export const titleOf=id=>SCROLLS[id]?.name||ARTS[id]?.name||PATHS[id]?.name||ELEMENTS[id]||id;
const effects=o=>Object.entries(o||{}).map(([k,v])=>(names[k]||k)+' '+(v>=0?'+':'')+(Math.round(v*1000)/10).toLocaleString('vi-VN')+'%').join(' · ');
const txt=(s)=>'<p class="muted">'+esc(s)+'</p>';
const row=items=>'<div class="dao-actions">'+items+'</div>';
const card=(name,inner,icon='scroll')=>'<article class="panel dao-card"><header>'+ico(icon,19)+'<h3>'+esc(name)+'</h3></header>'+inner+'</article>';
const grid=s=>'<div class="dao-grid">'+s+'</div>';
const button=(cmd,label,ic='right',primary=false)=>action(cmd,label,ic,primary?'btn primary':'btn secondary');
const btn=(op,id,label,arg='')=>button('daoOp:'+op+':'+id+':'+arg,label);
const tabBtn=(id,label)=>button('daoTab:'+id,label,'right');
const fold=(title,body)=>'<details class="dao-fold"><summary>'+esc(title)+'</summary>'+body+'</details>';
const message=s=>'<p class="dao-empty">'+esc(s)+'</p>';
const opts=(map,value)=>Object.entries(map).map(([k,v])=>'<option value="'+esc(k)+'" '+(String(value)===k?'selected':'')+'>'+esc(v.name||v)+'</option>').join('');
const select=(id,map,value,label)=>'<label>'+esc(label)+'<select data-dao-field="'+id+'">'+opts(map,value)+'</select></label>';
const pick=(x,k,data,label)=>select(k,data,x[k]??Object.keys(data)[0],label);
const field=(label,name,value,type='text',extra='')=>'<label>'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const form=(id,body,submit)=>'<form data-dao-form="'+id+'" class="dao-form">'+body+'<button type="submit" class="btn primary">'+esc(submit)+'</button></form>';
const bookButton=(b,label='Xem bí tịch')=>button('daoBook:'+b.id,label,'scroll');
const section=(title,subtitle,body)=>'<div class="sectionhead dao-section"><div><h2>'+title+'</h2>'+txt(subtitle)+'</div></div>'+body;
const stat=(label,value)=>'<div><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>';
const catalogRows=(table,fn)=>Object.values(table).map(fn).join('');
const rootType=d=>d.roots.includes('chaos')?'Linh căn đặc biệt':d.roots.some(e=>!['kim','moc','thuy','hoa','tho'].includes(e))?'Dị linh căn':['','Đơn hệ','Song hệ','Tam hệ','Đa hệ','Đa hệ'][d.roots.length];
export function daoHeader(c){
 if(!c)return '';
 const d=c.dao;return '<section class="panel dao-summary"><div class="panelhead"><span class="leading">'+ico('pagoda',20)+'<h2>Đạo pháp</h2></span>'+tabBtn('library','Mở Tàng Kinh Các')+'</div><div class="dao-metrics">'+stat('Con đường',PATHS[d.primary]?.name||'Chưa chọn')+stat('Công pháp đang tu',SCROLLS[d.focus]?.name||'Chưa chọn')+stat('Điểm thiên phú',d.points)+stat('Căn cơ',FOUNDATION[d.foundation])+'</div>'+fold('Tâm cảnh và tiến trình',details([['Tâm cảnh / đạo tâm',d.mind+' / '+d.resolve],['Kinh mạch đã mở',Object.keys(d.channels).length+' / 8'],['Thần thông',d.arts.map(titleOf).join(', ')||'Chưa trang bị'],['Hoạt động',d.study?(d.study.type==='calm'?'Tĩnh tâm':'Ngộ đạo')+' · còn '+duration(d.study.left):c.battle?'Chiến đấu':c.training?'Tĩnh tọa':'Đang nghỉ'],['Dược lực / Đốn Ngộ',d.inspiration?'Đốn Ngộ · '+duration(d.inspiration):Object.keys(d.preparation).length+' hiệu ứng chuẩn bị']]))+'</section>';
}
function bookTile(c,b){
 const s=c?.dao.library[b.id],school=PATHS[b.path];
 return '<article class="panel tome"><div class="tome-mark grade-'+b.grade+'">'+ico(school.icon,27)+'</div><div class="tome-meta"><small>'+esc(KINDS[b.kind])+' · '+GRADES[b.grade]+' cấp</small><h3>'+esc(b.name)+'</h3><p>'+esc(b.desc)+'</p></div><footer><span>'+esc(s?.learned?MASTERY[manualRank(s)]:s?.copies?'Đang sở hữu':ELEMENTS[b.element]+' hành')+'</span><button class="textlink" data-act="daoBook:'+b.id+'">Chi tiết '+ico('right',14)+'</button></footer></article>';
}
function library(c,x){
 const f=x.filters,normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
 const list=Object.values(SCROLLS).filter(b=>{
  const s=c?.dao.library[b.id];
  return (!f.q||normalize(b.name).includes(normalize(f.q)))&&(!f.scope||f.scope==='all'||({owned:!!s,learned:!!s?.learned,new:!s?.learned,fav:!!s?.favorite})[f.scope])&&['grade','path','element','kind'].every(k=>!f[k]||f[k]==='all'||String(b[k])===f[k])&&(!f.realm||f.realm==='all'||STAGES[b.stage].name===f.realm);
 });
 const total=Math.max(1,Math.ceil(list.length/8)),page=Math.min(x.page,total-1);
 const all=(data)=>({all:'Tất cả',...data});
 return section('Thư khố','Tra cứu bí tịch và chọn công pháp phù hợp với đạo hữu.',
 '<div class="panel dao-filters"><label class="dao-search">'+ico('scroll',18)+'<input id="dao-search" type="search" placeholder="Tìm theo tên công pháp" aria-label="Tìm công pháp" value="'+esc(f.q||'')+'"></label>'+select('scope',{all:'Toàn thư khố',owned:'Đã sở hữu',learned:'Đã học',new:'Chưa lĩnh ngộ',fav:'Yêu thích'},f.scope||'all','Danh mục')+
 fold('Lọc theo phẩm chất, ngũ hành và trường phái','<div class="dao-filter-grid">'+select('grade',all(Object.fromEntries(GRADES.slice(0,6).map((g,i)=>[String(i),g+' cấp']))),f.grade||'all','Phẩm chất')+select('path',all(PATHS),f.path||'all','Trường phái')+select('element',all(ELEMENTS),f.element||'all','Nguyên tố')+select('kind',all(KINDS),f.kind||'all','Loại công pháp')+select('realm',all(Object.fromEntries(STAGES.map(s=>[s.name,s.name]))),f.realm||'all','Cảnh giới')+'</div>')+'</div><div class="dao-count">'+list.length+' bí tịch · Trang '+(page+1)+' / '+total+'</div>'+
 (list.length?grid(list.slice(page*8,page*8+8).map(b=>bookTile(c,b)).join('')):message('Không tìm thấy bí tịch phù hợp.'))+
 (c?fold('Lời nhờ của thủ thư',txt('Học '+SCROLLS.sword1.name+' và thắng ba trận tại Thanh Vân Thôn để nhận '+SCROLLS.spell1.name+'.')+(c.dao.questScribe?pill('Đã nhận','check'):btn('quest','scribe','Xem nhiệm vụ'))):'')+
 row((page>0?button('daoPage:'+(page-1),'Trang trước','left'):'')+(page+1<total?button('daoPage:'+(page+1),'Trang tiếp','right'):'')));
}
export function bookDialog(c,id){
 const b=SCROLLS[id],d=c?.dao,s=d?.library[id],school=PATHS[b.path];
 let h=dialogHead(b.name,KINDS[b.kind]+' · '+GRADES[b.grade]+' cấp · '+ELEMENTS[b.element])+txt(b.desc)+details([['Trường phái',school.name],['Chỉ số cơ bản',effects(b.bonus)],['Yêu cầu',STAGES[b.stage].title+(b.root?' · linh căn '+ELEMENTS[b.root]:'')],['Nguồn thu',SOURCES[b.source]+(b.id==='sword2'?' · Thành tựu Vạn Pháp Khởi Nguyên':b.id==='spell1'?' · Lời nhờ của thủ thư':'')+(['starter','shop','hunt'].includes(b.source)?' · Cơ duyên lúc ngộ đạo':'')],['Yêu cầu thể chất',b.physique?PHYSIQUES[b.physique].name+' hoặc 30 ngộ tính':'Mọi thể chất'],['Thần thông',ARTS[b.spell]?.name||'Nội công'],['Xuất xứ',esc(b.lore)]]);
 if(!c)return h+row(button('create','Khởi tạo nhân vật','plus',true));
 h+=details([['Tình trạng',s?.learned?'Đã học · cấp '+s.level+' / 12':s?.copies?'Có bí tịch':'Chưa sở hữu'],['Thuần thục',MASTERY[manualRank(s)]+' · '+(s?.xp||0)+' / 1.200'],['Bản bí tịch',s?.copies||0]]);
 const other=Object.entries(d.slots).find(([slot])=>slotFits(slot,b));if(other)h+=fold('So sánh với công pháp đang dùng',details([['Đang dùng',SCROLLS[other[1]].name+' · '+effects(SCROLLS[other[1]].bonus)],['Đang xem',b.name+' · '+effects(b.bonus)]]));
 if(['starter','shop','hunt','boss'].includes(b.source))h+=row(btn('purchase',id,'Mua bí tịch'));
 if(!s?.learned&&s?.copies)h+=row(btn('learn',id,'Lĩnh ngộ công pháp'));
 if(s?.learned){h+=row(btn('focus',id,'Chọn tu tập')+btn('upgrade',id,'Nâng cấp')+Object.entries(DAO_SLOTS).filter(([k])=>slotFits(k,b)).map(([k,v])=>btn('slot',id,'Trang bị · '+v.name,k)).join(''));
 if(b.spell)h+=row(btn('art',b.spell,d.arts.includes(b.spell)?'Tháo thần thông':'Trang bị thần thông'));
 if(s.copies)h+=fold('Xử lý bí tịch trùng',row(Object.entries({page:'Đổi tàn quyển',xp:'Tăng thuần thục',sell:'Bán bí tịch',insight:'Đổi điểm ngộ đạo'}).map(([k,v])=>btn('convert',id,v,k)).join('')));}
 if(s)h+=row(btn('favorite',id,s.favorite?'Bỏ yêu thích':'Yêu thích')+btn('lock',id,s.locked?'Mở khóa bí tịch':'Khóa bí tịch'));
 return h;
}
function books(c){
 const d=c.dao;
 return section('Bộ công pháp','Hiệu ứng nội công đến từ những ô đang trang bị.',grid(Object.entries(DAO_SLOTS).map(([id,s])=>card(s.name,txt(c.stage<s.stage?'Mở ở '+STAGES[s.stage].title:SCROLLS[d.slots[id]]?.name||'Ô trống')+(d.slots[id]?btn('unslot',id,'Tháo công pháp'):''),'layers')).join('')))+section('Công pháp đã học',d.focus?'Đang tu tập '+SCROLLS[d.focus].name+'.':'Chọn một bí tịch để bắt đầu.',learned(c).length?grid(learned(c).map(k=>bookTile(c,SCROLLS[k])).join('')):row(tabBtn('library','Đến thư khố')));
}
function arts(c){
 const d=c.dao,available=Object.values(ARTS).filter(a=>hasArt(c,a.id)).sort((a,b)=>(d.arts.includes(b.id)?1:0)-(d.arts.includes(a.id)?1:0));
 return section('Thần thông',d.arts.length+' / '+maxArts(c)+' ô đã trang bị. Điều kiện và thứ tự được chốt khi xuất chiến.',
 (available.length?grid(available.map(a=>{const s=trainedSkill(c,a.id),i=d.arts.indexOf(a.id);return card(a.name,txt(a.desc)+details([['Loại',artKinds[a.kind]],['Công pháp nguồn',s.source],['Linh lực / hồi chiêu',s.mp+' / '+(s.cd/1000).toLocaleString('vi-VN')+' giây'],['Cấp / ưu tiên',(d.artLevels[a.id]||0)+1+' / '+(i<0?'Chưa trang bị':i+1)]])+row(btn('art',a.id,i<0?'Trang bị':'Tháo')+btn('temper',a.id,'Rèn thần thông')+(i>0?btn('first',a.id,'Ưu tiên đầu'):''))+(i>=0?select('rule-'+a.id,CONDITIONS,d.rules[a.id]||a.condition,'Kích hoạt khi'):''),
 PATHS[a.path].icon)}).join('')):message('Học công pháp có thần thông, chẳng hạn Thanh Phong Kiếm Quyết tại Luyện Khí.'))+row(tabBtn('library','Tra cứu công pháp')));
}
function paths(c){const d=c.dao;
 return section('Chủ tu và phụ tu','Luyện Khí mở chủ tu. Kim Đan mở phụ tu. Lựa chọn đầu tiên ở mỗi vị trí được miễn phí.',
 grid(catalogRows(PATHS,p=>card(p.name,txt(p.desc)+details([['Đặc trưng',p.gauge],['Đánh đổi',p.weak],['Chỉ số',effects(p.bonus)],['Tiến trình',d.paths[p.id]||0]])+row((d.primary===p.id?pill('Chủ tu','check'):btn('primary',p.id,'Chọn chủ tu'))+(d.secondary===p.id?pill('Phụ tu','check'):btn('secondary',p.id,'Chọn phụ tu'))+button('daoSchool:'+p.id,'Xem công pháp','scroll')),p.icon))));
}
function roots(c,x){const d=c.dao,root=x.root||c.root,body=x.body||d.physique,quality=Math.min(5,({ha:1,trung:2,thuong:3}[c.quality]||1)+Math.floor(d.awake/2));
 return grid(card('Linh căn',details([['Loại',rootType(d)],['Nguyên tố',d.roots.map(v=>ELEMENTS[v]).join(' · ')],['Phẩm chất',ROOT_GRADES[quality]+' phẩm'],['Tinh khiết',Math.min(100,25+quality*8+d.purity)+'%'],['Thức tỉnh',d.awake+' / 10']])+select('root',ELEMENTS,root,'Thuộc tính muốn tinh luyện')+row(btn('root',root,'Xem thức tỉnh')),'sparkle')+
 card('Thể chất',txt(PHYSIQUES[d.physique].name+' · '+PHYSIQUES[d.physique].desc)+select('body',PHYSIQUES,body,'Thể chất muốn tiến hóa')+txt(effects(PHYSIQUES[body].bonus))+row(btn('physique',body,'Xem tiến hóa')),'shield')+
 card('Căn cơ',txt(FOUNDATION[d.foundation]+' · Tĩnh tâm miễn phí nâng căn cơ theo mốc kiên định/minh tâm; củng cố bằng vật phẩm là cách tăng tốc tùy chọn.')+select('mode',FOUNDATION_MODES,d.foundationMode,'Cách đột phá')+(d.foundationMode==='perfect'?txt(d.perfectStage===c.stage?'Đã chuẩn bị đột phá hoàn mỹ.':'Tĩnh tâm miễn phí30 giây hoặc hoàn tất ngộ đạo trước lần đột phá hoàn mỹ.'):'')+row(btn('base','','Củng cố căn cơ')),'mountain')+
 card('Đạo tâm',details([['Tâm cảnh / đạo tâm',d.mind+' / '+d.resolve],['Ngộ tính / điểm ngộ đạo',d.wisdom+' / '+d.insight],['Tâm ma / nghiệp lực',d.demons+' / '+d.karma],['Công đức',d.merit]])+row(btn('calm','','Tĩnh tâm 30 giây')),'lotus'))+statSources(c);
}
function heart(c){
 const d=daoHeartView(c),trial=d.trial;
 const path=grid(Object.entries(HEART_PATHS).map(([id,x])=>card(x.name,txt(x.desc)+row(d.path===id?pill('Đang tu luyện','check'):button('heartPath:'+id,'Chọn con đường','lotus')),'lotus')).join(''));
 const demon=trial?card('Đang đối diện '+DEMON_TYPES[trial.type].name,txt(DEMON_TYPES[trial.type].desc)+details([['Tiến độ',trial.step+' / 3'],['Sai lầm',trial.mistakes+' / 3']])+row(Object.entries({steady:'Giữ vững ý chí',release:'Buông chấp niệm',guard:'Tiết chế chiến ý',insight:'Minh tâm phá huyễn'}).map(([k,v])=>button('heartTrialChoice:'+k,v,'sparkle')).join('')),'flame'):
  grid(Object.entries(DEMON_TYPES).map(([id,x])=>card(x.name,txt(x.desc)+row(button('heartTrial:'+id,'Đối diện tâm ma','swords')),'flame')).join(''));
 return section('Đạo tâm và khuynh hướng','Chọn một trong bốn con đường. Đổi đường có thời gian hồi và chi phí; quyết định không tăng chỉ số tức thì.',
  details([['Khuynh hướng',HEART_PATHS[d.path]?.name||'Chưa chọn'],['Kiên định / Minh tâm',d.resolve+' / '+d.mind],['Căn cơ',d.foundation],['Tâm ma',d.demons+'/100'],['Số loại tâm ma đã hàng phục',Object.keys(d.completed).length+'/4']])+path)+
 section('Đối diện tâm ma','Khi tâm ma ít nhất 10, có thể trực diện một trong bốn khảo nghiệm. Mỗi khảo nghiệm cần ba lựa chọn đúng; phần thưởng chỉ cấp một lần mỗi loại.',demon)+
 row(tabBtn('roots','Tĩnh tâm và củng cố căn cơ'));
}
export function statSources(c){const s=stats(c),parts=sources(c),base=innate(c),gear=allBonuses(c);
 const numeric=v=>Number(v||0).toLocaleString('vi-VN',{maximumFractionDigits:2});
 return fold('Phân tích nguồn chỉ số',details([['Nền tảng',levelTitle(c)+' · '+ELEMENTS[c.root]+' · thiên phú bẩm sinh'],['Sinh mệnh / linh lực cơ bản',base.hp+' / '+base.mana],['Công / thủ cơ bản',base.atk+' / '+base.def],['Cộng từ trang bị và pháp bảo',Object.entries(gear).map(([k,n])=>(names[k]||k)+' +'+numeric(['hp','atk','def','mana','speed','regen'].includes(k)?n:n*100)+(['hp','atk','def','mana','speed','regen'].includes(k)?'':'%')).join(' · ')||'Chưa trang bị'],['Giới hạn bổ trợ','Sinh mệnh, linh lực, công, thủ, tốc độ và tu luyện tăng tối đa 165% từ nhóm tu đạo. Bạo kích cuối tối đa 65%, né tránh 50%.'],...parts.map(v=>[esc(v.label),effects(v.bonus)]),['Công kích / phòng ngự',s.atk+' / '+s.def],['Sinh mệnh / linh lực',s.hp+' / '+s.mana],['Tốc độ tu luyện',s.rate.toFixed(2)+' / giây']]));
}
function gifts(c,x){const d=c.dao,k=x.branch||'training',id=x.gift||Object.keys(GIFTS)[0],g=GIFTS[id];
 return section('Thiên phú',d.points+' điểm có thể phân bổ.',grid(card('Thiên phú thức tỉnh',select('gift',GIFTS,id,'Chọn thiên phú')+txt(g.desc)+details([['Hiệu ứng mỗi cấp',effects(g.bonus)],['Cấp hiện tại',(d.gifts[id]||0)+' / '+g.max],['Điều kiện thức tỉnh',STAGES[g.awaken].title]])+row(btn('gift',id,'Bồi dưỡng thiên phú')),'sparkle')+card('Cây thiên phú',select('branch',BRANCHES,k,'Nhánh phát triển')+txt('Mở nút trước để tiếp tục nhánh. Khi đặt lại, toàn bộ điểm đầu tư được hoàn.')+row(btn('reset','','Đặt lại cây')),'layers')))+grid(Object.values(NODES).filter(n=>n.branch===k).map(n=>card(n.name,txt(n.desc)+details([['Cấp',(d.nodes[n.id]||0)+' / '+n.max],['Mỗi cấp',effects(n.bonus)],['Điều kiện',STAGES[n.stage].title+(n.previous?' · '+NODES[n.previous].name:'')]])+row(btn('node',n.id,'Đầu tư '+n.cost+' điểm')),'leaf')).join(''));
}
function channels(c){const d=c.dao;
 const render=id=>{const m=MERIDIANS[id];return card(m.name,txt(m.desc)+'<div class="dao-segments">'+Array.from({length:m.max},(_,i)=>'<i class="'+(i<(d.channels[m.id]||0)?'lit':'')+'"></i>').join('')+'</div>'+details([['Đã mở',(d.channels[m.id]||0)+' / '+m.max],['Mỗi tầng',effects(m.bonus)],['Cảnh giới',STAGES[m.stage].title],...(m.previous?[['Kinh mạch trước',MERIDIANS[m.previous].name+' · tầng 1']]:[])])+row(btn('channel',m.id,'Xem khai mạch')),'compass')};
 return section('Kỳ Kinh Bát Mạch','Tám kỳ kinh giữ đường vận công riêng. Mở đủ tám mạch đến tầng ba để vận hành Chu Thiên Viên Mãn.',grid(EXTRAORDINARY_MERIDIAN_IDS.map(render).join('')))+
 section('Thập Nhị Chính Kinh','Mở lần lượt mười hai chính kinh, từ Phế Kinh đến Can Kinh. Chi phí và cảnh giới tăng dần theo đường khai mạch.',grid(PRIMARY_MERIDIAN_IDS.map(render).join('')));
}
const automationLabels={upgrade:'Nâng công pháp đang tu',channel:'Mở kinh mạch đã chọn',base:'Củng cố căn cơ',calm:'Giảm tâm ma',study:'Ngộ đạo mục tiêu hiện tại'};
function limitsForm(d,x){
 const id=x.autoRule||'upgrade',rule=d.autoRules?.[id]||{max:d.limit,budget:d.budget,reserve:d.reserve,keepItems:0,count:0,spent:0};
 return fold('Giới hạn riêng từng hoạt động',pick(x,'autoRule',automationLabels,'Hoạt động')+form('ruleLimits','<input type="hidden" name="action" value="'+id+'">'+field('Lượt tối đa','max',rule.max,'number','min="0" max="200" required')+field('Ngân sách linh thạch','budget',rule.budget,'number','min="0" max="1000000" required')+field('Linh thạch giữ lại','reserve',rule.reserve,'number','min="0" max="1000000" required')+field('Số đơn vị giữ lại mỗi vật liệu','keepItems',rule.keepItems,'number','min="0" max="1000000" required'),'Áp dụng hạn mức riêng')+txt('Hoạt động đã dùng '+rule.count+' lượt và '+rule.spent+' linh thạch. Hạn mức riêng và hạn mức chung cùng có hiệu lực.'));
}
function study(c,x){const d=c.dao,targets=Object.fromEntries([...learned(c),...Object.keys(ARTS).filter(k=>hasArt(c,k)),...Object.keys(ELEMENTS),...Object.keys(PATHS)].map(k=>[k,titleOf(k)])),id=x.target&&targets[x.target]?x.target:d.focus||'kim',f=studyFactors(c);
 return grid(card('Ngộ đạo',d.study?txt((d.study.type==='calm'?'Đang tĩnh tâm':'Đang lĩnh ngộ '+titleOf(d.study.target))+' · còn '+duration(d.study.left))+btn('stopStudy','','Dừng bế quan'):select('target',targets,id,'Đối tượng lĩnh ngộ')+row(btn('study',id,'Bắt đầu ngộ đạo'))+details([['Điểm ngộ đạo',d.insight],['Lĩnh ngộ nguyên tố',Object.entries(d.elementStudy||{}).map(([k,n])=>ELEMENTS[k]+' '+n+' / 100').join(' · ')||'Chưa tu tập'],['Hiệu suất độ khó','×'+f.insight],['Đốn Ngộ',d.inspiration?duration(d.inspiration):'Chưa kích hoạt']]),'lotus')+
 card('Tự động tu đạo',txt('Bật từng hoạt động muốn dùng. Ngân sách và giới hạn lượt được kiểm tra trước mỗi lần tiêu tài nguyên.')+Object.entries(AUTO).map(([id,name])=>'<label class="switchline"><span>'+name+'</span><input type="checkbox" data-dao-toggle="'+id+'" '+(d.auto[id]?'checked':'')+'></label>').join('')+form('limits','<label>Kinh mạch tự động<select name="channelTarget">'+opts({all:'Lần lượt các mạch',...MERIDIANS},d.channelTarget||'all')+'</select></label>'+field('Linh thạch giữ lại','reserve',d.reserve,'number','min="0" max="1000000" required')+field('Ngân sách linh thạch','budget',d.budget,'number','min="0" max="1000000" required')+field('Số lần tự động tối đa','limit',d.limit,'number','min="0" max="200" required'),'Mở hạn mức mới')+txt('Đã dùng '+d.spent+' linh thạch · '+d.uses+' lượt.')+limitsForm(d,x),'settings'));
}
function legacy(c,x){const d=c.dao,id=x.recipe||'sword',p=fusionPair(id),l=x.line||'sword',a=INHERITANCES[l];
 return grid(card('Dung hợp công pháp',select('recipe',PATHS,id,'Chọn công thức')+details([['Nguồn thứ nhất',titleOf(p[0])],['Nguồn thứ hai',titleOf(p[1])],['Thành phẩm',titleOf(id+'9')],['Điều kiện','Kim Đan · Tiểu thành cả hai nguồn · 3 ngộ tính']])+row(btn('fusion',id,'Xem dung hợp')),'flame')+
 card('Truyền thừa',select('line',INHERITANCES,l,'Chọn truyền thừa')+txt(a.desc)+details([['Khu vực',AREAS[a.area].name],['Trận thắng',(c.journey.visits[a.area]||0)+' / '+a.wins],['Thử thách',STAGES[a.stage].title+(a.boss?' · hạ '+AREAS[a.area].name+' khu vực Boss':'')],['Bí tịch',titleOf(l+'10')],['Thần thông',titleOf(SCROLLS[l+'10'].spell)],['Bổ trợ',effects(a.bonus)],['Trạng thái',d.legacies[l]?'Đã nhận':'Chưa nhận']])+row(btn('legacy',l,'Nhận truyền thừa')),'pagoda'));
}
function builds(c,x){
 const d=c.dao,id=d.builds.some(b=>b.id===x.build)?x.build:d.builds[0]?.id,b=d.builds.find(v=>v.id===id);
 return grid(card('Bộ cấu hình nhân vật',form('build',field('Tên cấu hình mới','name','','text','maxlength="32" required'),'Lưu cấu hình hiện tại')+txt(d.builds.length+' / 12 bộ. Mỗi bộ ghi nhớ ô công pháp, thần thông, thứ tự, chiến thuật, dược lực và mã trang bị.'),'layers')+
 (b?card('Bộ đã lưu',select('build',Object.fromEntries(d.builds.map(v=>[v.id,v.name])),b.id,'Chọn bộ')+details([['Ô trang bị',Object.keys(b.gear).length],['Công pháp',Object.values(b.slots).map(titleOf).join(', ')||'Chưa ghi'],['Thần thông',b.arts.map(titleOf).join(', ')||'Chưa ghi']])+row(['apply','save','rename','copy','delete'].map((op,i)=>button('daoBuild:'+op+':'+b.id,['Áp dụng','Cập nhật','Đổi tên','Sao chép','Xóa bộ'][i])).join('')),'shield'):''));
}
export function daoAwards(c){
 return section('Thành tựu tu đạo','Nhận thưởng một lần cho mỗi dấu mốc.',grid(DAO_MILESTONES.map(([id,label,key,goal])=>card(label,txt(Math.min(goal,milestoneValue(c,key))+' / '+goal)+(c.dao.claimed.includes(id)?pill('Đã nhận','check'):btn('award',id,'Xem phần thưởng')),'star')).join('')));
}
const GUIDES={
 library:'Mở Dẫn Khí Quyết trong thư khố, chọn Lĩnh ngộ, sau đó trang bị vào ô Tâm pháp.',
 books:'Chọn một công pháp đã học để trang bị hoặc đặt làm mục tiêu tu tập.',
 arts:'Học công pháp có thần thông rồi trang bị tại đây. Chỉnh điều kiện dùng và thứ tự trước khi vào trận.',
 paths:'Chọn chủ tu ở Luyện Khí. Đổi trường phái giúp thử lối chơi khác và giữ các bí tịch đã học.',
 roots:'Luyện Thể mở rèn thể chất. Hãy kiểm tra vật liệu và tỷ lệ trước khi thức tỉnh.',
 gifts:'Chọn một trong tám nhánh rồi đầu tư từ nút đầu tiên. Mỗi đại cảnh giới mang lại ba điểm.',
 channels:'Khai 12 chính kinh theo thứ tự và bồi dưỡng 8 kỳ kinh. Tám kỳ kinh cùng đạt tầng ba sẽ kích hoạt Chu Thiên.',
 study:'Ngộ đạo là một phiên riêng kéo dài một phút. Chọn đối tượng và giữ đủ Ngộ Đạo Thạch.',
 heart:'Chọn đạo tâm, rèn luyện ý chí và trực diện thử thách tâm ma.',
 legacy:'Chọn truyền thừa để xem vùng đất, số trận thắng và phần thưởng. Mở công thức để xem hai nguồn dung hợp.',
 builds:'Lưu bộ đang sử dụng để chuyển chiến thuật lúc nghỉ. Mỗi bộ chỉ ghi nhớ những vật phẩm nhân vật thực sự sở hữu.'
};
export function daoView(c,ctx){
 const x=ctx.dao,tab=x.tab||'library';
 const tabs='<nav class="dao-tabs" aria-label="Mục tu đạo">'+Object.entries(TABS).map(([id,name])=>'<button data-act="daoTab:'+id+'" aria-pressed="'+(id===tab)+'">'+name+'</button>').join('')+'</nav>';
 const hero='<div class="dao-banner"><div><span class="eyebrow">PHÀM GIỚI · VẠN PHÁP QUY TÔNG</span><h2>'+esc(tab==='library'?'Tàng Kinh Các':TABS[tab])+'</h2><p>'+esc(tab==='library'?'Tâm kinh, bí thuật và truyền thừa của mười trường phái.':(c?levelTitle(c)+' · '+(PATHS[c.dao.primary]?.name||'Chưa chọn chủ tu'):'Vạn pháp đồng nguyên – Dĩ thân chứng đạo'))+'</p></div></div>';
 if(!c&&tab!=='library')return hero+tabs+message('Chọn hoặc tạo nhân vật để tu tập.')+row(button('slots','Chọn nhân vật','user')+button('create','Khởi tạo nhân vật','plus',true));
 const guide=c&&!c.dao.seen?.[tab]?'<aside class="dao-guide"><span>'+esc(GUIDES[tab])+'</span>'+button('daoSeen:'+tab,'Đã hiểu','check')+'</aside>':'';
 return hero+tabs+guide+({library,books,arts,paths,roots,gifts,channels,study,heart,legacy,builds}[tab]||library)(c,x);
}
export function preview(c,op,id,arg){
 const o=offer(c,op,id,arg);
 const labels={purchase:'Mua bí tịch',learn:'Lĩnh ngộ',upgrade:'Nâng công pháp',root:'Thức tỉnh linh căn',physique:'Tiến hóa thể chất',gift:'Bồi dưỡng thiên phú',fusion:'Dung hợp',legacy:'Truyền thừa',channel:'Khai mạch',primary:'Chọn chủ tu',secondary:'Chọn phụ tu',study:'Bắt đầu ngộ đạo',award:'Nhận thành tựu',temper:'Rèn thần thông'};
 return {html:dialogHead(labels[op]||'Xác nhận tu đạo',SCROLLS[id]?.name||ARTS[id]?.name||PATHS[id]?.name||PHYSIQUES[id]?.name||GIFTS[id]?.name||MERIDIANS[id]?.name||'')+
 details([['Linh thạch',formatN(o.stones)+' / có '+formatN(c.stones)],...Object.entries(o.items).map(([k,v])=>[GOODS[k].name,v+' / có '+(c.inventory[k]||0)]),...(o.points?[['Điểm thiên phú',o.points]]:[]),...(o.insight?[['Điểm ngộ đạo',o.insight+' / có '+c.dao.insight]]:[]),['Tỷ lệ thành công',Math.round(o.chance)+'%']])+txt(o.outcome||'Áp dụng lựa chọn cho nhân vật hiện tại.')+
 (o.condition?message(o.condition):!canPay(c,o)?message('Thiếu tài nguyên khả dụng. Vật phẩm đã khóa được giữ lại.'):row(button('daoConfirm','Xác nhận','check',true))),offer:o};
}

export function advancedForm(c){
 const factors=studyFactors(c),a=c.dao.advanced||{};
 const num=(key,label,min,max,step)=>field(label,key,Number((a[key]??(key==='cost'&&c.dao.primary==='chaos'?factors.cost/1.25:factors[key])).toFixed(2)),'number','min="'+min+'" max="'+max+'" step="'+step+'" required');
 return '<section class="panel spaced"><h2>Độ khó tu đạo</h2>'+form('advanced',num('cost','Hệ số chi phí',.5,2,.01)+num('insight','Hiệu suất lĩnh ngộ',.5,2,.01)+num('chance','Điều chỉnh tỷ lệ thành công (%)',-20,20,1)+num('demon','Hệ số tâm ma',.5,2,.01),'Lưu độ khó tu đạo')+'</section>';
}
