import {codexCatalog,CODEX_CATEGORIES,describeItem,itemSources,itemUses} from '../game/expansion/sources.js';
import {codexProgress,CODEX_MILESTONES,researchInfo,codexMilestoneReward,codexBonuses} from '../game/expansion/codex.js';
import {questBoard,permanentQuestBoard,questResetText} from '../game/expansion/quests.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const encode=encodeURIComponent;
const btn=(act,text,disabled=false,kind='secondary')=>'<button class="btn '+kind+'" data-act="'+esc(act)+'"'+(disabled?' disabled':'')+'>'+esc(text)+'</button>';
const itemsText=items=>Object.entries(items).map(([id,n])=>'<button class="textlink" data-act="collectionItem:'+encode(id)+'">'+esc(describeItem(null,id)?.name||id)+'</button> ×'+n).join(', ');
const rewardText=r=>r.stones+' linh thạch'+(Object.keys(r.items).length?' · '+itemsText(r.items):'');
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const grid='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px';
export function sourceInfoView(c,id){
 const info=describeItem(c,id);if(!info)return '<p>Vật phẩm không tồn tại.</p>';
 const rows=itemSources(c,info.key);
 return '<section class="panel"><h3>Nguồn có thể nhận</h3><p class="muted">Tra cứu mở cho mọi đạo hữu. Nguồn đang khóa hiển thị rõ điều kiện; chọn nguồn để đến đúng hoạt động.</p>'+
 (rows.length?'<div style="'+grid+'">'+rows.map(row=>'<article class="panel"><strong>'+esc(row.label)+'</strong><p>'+esc(row.detail||'')+'</p>'+
 (row.reason?'<p class="muted">'+esc(row.reason)+'</p>':'')+btn('collectionSource:'+encode(info.key)+'~'+encode(row.id),row.available?'Đến nguồn nhận':'Chưa mở',!row.available)+'</article>').join('')+'</div>':'<p class="muted">Chưa có nguồn nhận hoạt động cho mục này trong phiên bản hiện tại.</p>')+
 '<div class="dialogactions">'+btn('collectionTrack:'+encode(info.key),c.expansion?.tracked===info.key?'Đang theo dõi':'Theo dõi vật phẩm')+'</div></section>';
}
export function collectionItemView(c,id){
 const x=describeItem(c,id);if(!x)return '<h2>Không tìm thấy mục đồ giám</h2>';
 const seen=!!c.expansion?.codex.seen[x.key],claimed=c.expansion?.codex.claimed.includes(x.key),research=researchInfo(c,x.key);
 const uses=itemUses(x.key);
 return '<header class="dialoghead"><h2>'+esc(x.name)+'</h2><p>'+esc(CODEX_CATEGORIES[x.category])+' · '+(seen?'Đã ghi nhận':'Chưa sưu tầm')+'</p></header><p>'+esc(x.desc)+'</p>'+
 (x.instance?'<p>Phẩm chất '+(x.instance.rarity+1)+' · Cường hóa +'+x.instance.plus+' · Tinh luyện '+(x.instance.refine||0)+' sao</p>':'')+
 '<p>Nghiên cứu '+research.level+'/3 · Mở đồ giám nhận 2 linh thạch một lần.</p><div class="dialogactions">'+
 btn('collectionClaim:'+encode(x.key),claimed?'Đã nhận thưởng':'Nhận thưởng mở đồ giám',!seen||claimed)+
 btn('collectionResearch:'+encode(x.key),research.level>=3?'Nghiên cứu hoàn tất':'Nghiên cứu · '+research.stones+' LT'+(research.count?' + '+research.count+' Tinh Luyện Sa':''),!research.available)+'</div>'+
 sourceInfoView(c,x.key)+(uses.length?'<section class="panel"><h3>Dùng để chế tạo</h3>'+uses.map(r=>'<p>'+btn('collectionItem:'+encode('recipe:'+r.id),r.name)+' · cần '+r.quantity+'</p>').join('')+'</section>':'')+
 '<div class="dialogactions">'+btn('close','Đóng')+'</div>';
}
export function collectionView(c,ctx={}){
 if(!c)return '<p>Tạo nhân vật để ghi nhận sưu tầm. Thông tin nguồn sẽ hiển thị sau khi chọn nhân vật.</p>';
 const state=ctx.collection||{},category=state.category||'all',search=norm(state.search||''),progress=codexProgress(c),bonuses=codexBonuses(c);
 const all=Object.values(codexCatalog()).filter(x=>(category==='all'||x.category===category)&&(!search||norm(x.name+' '+x.desc).includes(search)));
 const pages=Math.max(1,Math.ceil(all.length/24)),page=Math.min(pages,Math.max(1,state.page||1)),entries=all.slice((page-1)*24,page*24),d=c.expansion?.codex||{seen:{},claimed:[],research:{}};
 return '<section class="panel"><h2>Vạn Vật Đồ Giám</h2><p>'+progress.seen+' / '+progress.total+' mục đã mở · Nghiên cứu '+progress.research+' bậc · Sinh mệnh +'+(bonuses.hp*100).toFixed(1)+'%, tu luyện +'+(bonuses.rate*100).toFixed(1)+'% (trần 2%).</p>'+
 '<p>Nhận diện vật phẩm, quái, địa danh và cơ duyên trong cùng một cuốn đồ giám. Mọi mục đều xem được nguồn trước khi sở hữu.</p>'+
 '<label>Nhóm đồ giám<select data-collection="category"><option value="all">Tất cả · 20 nhóm</option>'+Object.entries(CODEX_CATEGORIES).map(([id,name])=>'<option value="'+id+'"'+(category===id?' selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>'+
 '<label>Tìm theo tên<input data-collection="search" type="search" value="'+esc(state.search||'')+'" placeholder="Tìm có dấu hoặc không dấu"></label>'+
 '<div style="'+grid+'">'+entries.map(x=>'<article class="panel"><h3>'+esc(x.name)+'</h3><p>'+esc(CODEX_CATEGORIES[x.category])+' · '+(d.seen[x.key]?'Đã mở':'Chưa mở')+' · Nghiên cứu '+(d.research[x.key]||0)+'/3</p>'+btn('collectionItem:'+encode(x.key),'Xem thông tin & nguồn')+'</article>').join('')+'</div>'+
 '<div class="dialogactions">'+btn('collectionPage:'+Math.max(1,page-1),'Trang trước',page<=1)+'<span>'+page+' / '+pages+'</span>'+btn('collectionPage:'+Math.min(pages,page+1),'Trang sau',page>=pages)+'</div></section>'+
 '<section class="panel"><h3>Thưởng mốc sưu tầm</h3><div style="'+grid+'">'+CODEX_MILESTONES.map(goal=>{const claimed=d.claimed.includes('milestone:'+goal);return '<article class="panel"><strong>'+goal+' mục</strong><p>'+rewardText(codexMilestoneReward(goal))+'</p>'+btn('collectionMilestone:'+goal,claimed?'Đã nhận':'Nhận thưởng',claimed||progress.seen<goal)+'</article>'}).join('')+'</div></section>';
}
export function questsView(c,ctx={}){
 if(!c)return '<p>Chọn nhân vật để theo dõi nhiệm vụ.</p>';
 const kind=ctx.collection?.questKind||'daily',periodic=['daily','weekly'].includes(kind),tasks=periodic?questBoard(c,kind):permanentQuestBoard(c,kind),period=c.expansion?.quests?.[kind]?.period;
 const labels={daily:'Hằng ngày',weekly:'Hằng tuần',story:'Hành trình',achievement:'Thành tựu'};
 return '<section class="panel"><h2>Thiên Mệnh Ký</h2><p>12 nhóm hoạt động liên kết tu luyện, trang bị, pháp bảo và đồng hành. Nhiệm vụ chỉ xuất hiện khi đã mở hoạt động tương ứng.</p>'+
 '<div class="dialogactions">'+Object.entries(labels).map(([key,label])=>btn('collectionQuestTab:'+key,label,false,kind===key?'primary':'secondary')).join('')+'</div>'+
 (periodic?'<p>Làm mới lúc '+(period==null?'đồng bộ tiếp theo':esc(questResetText(kind,period)))+' · giờ Việt Nam. Đổi giờ lùi không mở lại quà đã nhận.</p>':'<p>Thành tựu và chương hành trình được nhận một lần trên nhân vật này.</p>')+
 '<div style="'+grid+'">'+tasks.map(t=>'<article class="panel"><h3>'+esc(t.name)+'</h3><p>'+esc(t.hint)+'</p><p>Tiến độ '+Math.min(t.progress,t.target)+' / '+t.target+'</p><p>'+rewardText(t.reward)+'</p><div class="dialogactions">'+
 btn('collectionQuest:'+[kind,t.id,periodic?t.period:0].join('~'),t.claimed?'Đã nhận':t.ready?'Nhận thưởng':'Chưa hoàn tất',t.claimed||!t.ready)+
 btn('collectionGo:'+t.route,'Đến hoạt động')+'</div></article>').join('')+'</div></section>';
}

