import {inventorySaleEstimate} from '../game/pham-gioi/inventory-value.js';
import {ranked,itemText} from './item-label.js';
import {esc,details} from './views.js';
import {ico} from './icons.js';
import {renderItemGlyph} from './art.js';
import {STAGES,fmt,formatN} from '../game/data.js';
import {GEAR,GOODS} from '../game/items.js';
import {AREAS} from '../game/world.js';
import {JOBS,RANKS,QLABEL,rank} from '../game/trades/state.js';
import {catalog,HERBS,ORES,REFINED,PETS,PILLS,FURNACES,FLAMES,TOOLS,FORMATIONS,TALISMANS,TROPHIES,GUILDS,CLUES,one} from '../game/trades/catalog.js';
import {RECIPES,preview,queueClaimReason} from '../game/trades/production.js';
import {stockNode,deposits,plantAge,fieldHarvestInfo} from '../game/trades/land.js';
import {saleTotal,offerList,quote,openOrders,orderQuote,auctionQuote} from '../game/trades/market.js';
import {AUTOMATIONS} from '../game/trades/time.js';
import {tradeMaterialLots} from './trade-materials.js';
export const tradeScreen=()=>({tab:'gather',market:'trade',job:'alchemy',guild:'thanhVan',recipe:null,item:null,gear:null,other:null,gem:REFINED[0].id,seed:HERBS[0].id,pet:PETS[0].id,clue:'resource',sell:null,qty:1,price:12,mode:'auto',order:null,autoDraft:null});
const status={QUEUED:'Chờ',RUNNING:'Đang làm',PAUSED:'Tạm dừng',COMPLETED:'Đã xong',FAILED:'Thất bại',CANCELLED:'Đã hủy',CLAIMED:'Đã nhận',OPEN:'Đang đấu',WON:'Thắng',LOST:'Không khớp'};
const names={gather:'Thu thập',jobs:'Nghề nghiệp',craft:'Chế tạo',garden:'Linh điền',mystic:'Kỳ thuật',smith:'Khí đạo',trade:'Giao thương',orders:'Đơn hàng',auctions:'Đấu giá',auto:'Tự động'};
const sec=ms=>Math.ceil(Math.max(ms,0)/1000)+' giây';
const panel=(title,inner)=>'<section class="panel artisan-panel"><h2>'+itemText(title)+'</h2>'+inner+'</section>';
const note=s=>'<p>'+esc(s)+'</p>';
const row=(title,sub,action='',itemId)=>'<div class="artisan-row"><div><strong>'+(itemId?renderItemGlyph(itemId,GOODS[itemId]?.icon,24)+' ':'')+itemText(title)+'</strong><small>'+itemText(sub)+'</small></div><div class="rowbuttons">'+action+'</div></div>';
export const tradeButton=(label,op,params={},disabled=false)=>{
 const marker=op==='trophy'?'trade:trophy:'+params.id
  :op==='queueAction'&&params.arg==='claim'?'trade:queueAction:'+params.id+':claim'
  :op==='field'&&params.arg==='harvest'?'trade:field:'+params.i+':harvest':'';
 return '<button class="btn secondary" data-trade="'+esc(JSON.stringify({op,params,label}))+'" '+(marker?'data-ready-control="'+esc(marker)+'" ':'')+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
};
const button=tradeButton;
const select=(name,label,list,current)=>'<label class="trade-field">'+esc(label)+'<select data-ts="'+esc(name)+'">'+list.map(x=>'<option value="'+esc(x.id)+'" '+(current===x.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label>';
const number=(name,label,value,min,max)=>'<label class="trade-field">'+esc(label)+'<input data-ts="'+name+'" type="number" min="'+min+'" max="'+max+'" value="'+value+'"></label>';
const tabs=(key,ids,active)=>'<nav class="artisan-tabs" aria-label="Phân mục">'+ids.map(id=>'<button data-ttab="'+key+':'+id+'" aria-pressed="'+(active===id)+'">'+names[id]+'</button>').join('')+'</nav>';
const goods=(c,category)=>Object.values(catalog).filter(x=>x.category===category&&c.inventory[x.id]>0);
const choice=(list,id)=>one(list,id)||list[0];
const jobList=Object.entries(JOBS).map(([id,[name]])=>({id,name}));
function gather(c){const p=c.trades,area=AREAS[c.journey.area],z=p.mine;
 return panel(area.name,note(z?(z.left?'Đang thu thập '+catalog[z.id].name+' · còn '+sec(z.left):'Túi đầy. Hãy dùng hoặc bán bớt hàng để nhận phần đã thu.'):'Chọn một nguồn trong vùng. Mỗi nguồn hồi một lượt sau 90 giây.')+deposits(c).map(x=>row(x.name,x.use+' · '+stockNode(c,x.id)+'/5 lượt',button('Thu thập','gather',{id:x.id},!!z||!stockNode(c,x.id)),x.id)).join('')+'<button class="textlink" data-nav="world">Đến bản đồ</button>');}
function jobs(c){const p=c.trades;return '<div class="artisan-grid">'+jobList.map(({id,name})=>{const j=p.jobs[id],tool=TOOLS.find(t=>t.job===id);return panel(name,j?note(RANKS[rank(j.xp)]+' · '+j.xp+' XP · '+j.done+' sản phẩm')+note(tool.name+' cấp '+j.tool)+button(p.primary===id?'Nghề chính':'Chọn làm chính','primary',{id},p.primary===id||p.secondary===id)+button(p.secondary===id?'Nghề phụ':'Chọn làm phụ','secondary',{id},p.secondary===id||p.primary===id)+button('Nâng công cụ · '+10*j.tool*j.tool+' LT','tool',{id},j.tool>=9):note('Mở ở '+STAGES[JOBS[id][1]].title)+button('Học nghề','job',{id},c.stage<JOBS[id][1]))}).join('')+'</div>'}
function craft(c,v){
 const p=c.trades,items=Object.values(RECIPES).filter(r=>r.job===v.job),r=choice(items,v.recipe);
 const picker=select('job','Nghề chế tạo',jobList,v.job);
 if(!r)return panel('Công thức',picker);
 const x=preview(c,r.id),known=p.learned[r.id],cost=Object.entries(r.input).map(([id,n])=>GOODS[id].name+' '+(c.inventory[id]||0)+'/'+n).join(' · ');
 return panel('Xưởng chế tạo',picker+select('recipe','Chọn phương',items,r.id)+details([['Cảnh giới',STAGES[r.stage].title],['Bậc nghề / công cụ',RANKS[r.rank]+' / cấp '+r.tool],['Nguyên liệu · có/cần',itemText(cost)],['Mỗi sản phẩm',x.fee+' LT · '+r.mp+' linh lực · '+sec(x.ms)],['Tỷ lệ thành công',fmt(x.chance)+'%'],['Nguồn phương',r.source]])+(known?number('qty','Số lượng · tối đa '+x.max,v.qty,1,20)+select('mode','Cách làm',[{id:'auto',name:'Hàng đợi tự động'},{id:'active',name:'Chủ động chuyên tâm'}],v.mode)+button('Đặt mẻ','queue',{id:r.id,n:v.qty,arg:v.mode},!x.eligible||v.qty>x.max):p.plans[r.id]?button('Học công thức','learn',{id:r.id},!p.jobs[r.job]):button('Lĩnh phương'+(r.source==='Sư phụ'?' miễn phí':' · '+(10+r.stage*2)+' LT'),'obtain',{id:r.id},c.stage<r.stage)))+queueView(c);
}
function queueView(c){const jobs=c.trades.queue;return panel('Hàng đợi sản xuất',note('Hủy trước khi chạy được hoàn toàn bộ. Mẻ đã bắt đầu tiêu hao nguyên liệu và phí.')+(jobs.length?jobs.map((z,i)=>{const action=(label,arg,off=false)=>button(label,'queueAction',{id:z.id,arg},off);
 let ctr='';if(['QUEUED','RUNNING','PAUSED'].includes(z.status)){ctr+=z.status==='PAUSED'?action('Tiếp tục','resume'):action('Tạm dừng','pause');if(z.status==='QUEUED'&&i>0&&!jobs[i-1].started)ctr+=action('Ưu tiên','up');ctr+=action('Hủy mẻ','cancel')}if(['FAILED','COMPLETED'].includes(z.status)){const reason=queueClaimReason(c,z);ctr+=action('Nhận kết quả','claim',!!reason)+(reason?note(reason):'');}
 return row(RECIPES[z.recipe].name+' ×'+z.n,status[z.status]+' · '+sec(z.left),ctr)+tradeMaterialLots(z)}).join(''):note('Chưa có mẻ sản xuất.')))}
function garden(c,v){const p=c.trades,j=p.jobs.garden;if(!j)return panel('Linh điền',note('Học Linh Thực ở Luyện Thể để mở ô đất đầu tiên.'));
 const seeds=goods(c,'herb'),seed=choice(seeds,v.seed);return panel('Linh điền',(seed?select('seed','Giống trong túi',seeds,seed.id):note('Thu thập linh dược để lấy giống.'))+p.field.map((f,i)=>{
  if(!f)return row('Ô đất '+(i+1),'Chưa gieo',button('Gieo · 2 LT','plant',{id:seed?.id,i},!seed));
  const harvest=fieldHarvestInfo(c,i);
  const detail=f.age<f.ms?sec(f.ms-f.age):harvest.ready?'Có thể thu':harvest.reason;
  return row('Ô đất '+(i+1),catalog[f.id].name+' · '+plantAge(f)+' năm · '+detail,button('Tưới · 1 LT','field',{i,arg:'water'},f.water)+button('Bón · 1 Hồi Xuân Thảo','field',{i,arg:'fertilize'},f.fertilizer)+button('Thu hoạch','field',{i,arg:'harvest'},!harvest.ready));
 }).join('')+button('Mở ô đất · '+20*p.field.length**2+' LT','field',{arg:'expand'},p.field.length>=6));}
function mystic(c,v){const p=c.trades,arrays=goods(c,'array'),charms=goods(c,'charm'),pets=PETS.filter(q=>q.stage<=c.stage),pet=choice(pets,v.pet),a=p.array;
 const f=panel('Trận pháp',a?row(catalog[a.id].name,'Cấp '+a.level+' · '+sec(a.fuel)+' nhiên liệu',button('Nạp · 4 LT','array',{id:a.id,arg:'fuel'})+button(a.active?'Dừng trận':'Kích hoạt','array',{id:a.id,arg:'toggle'})+button('Nâng trận','array',{id:a.id,arg:'upgrade'},a.level>=5)+button('Tháo trận','array',{id:a.id,arg:'remove'},a.active)):arrays.map(x=>row(x.name,x.description,button('Bố trí','array',{id:x.id,arg:'place'},!p.jobs.formation))).join('')||note('Chế tạo trận đồ để bố trí.'))
 +panel('Phù lục',charms.map(x=>row(x.name,x.description,button('Dùng phù','charm',{id:x.id})+button(p.charm?.id===x.id&&p.charm.auto?'Dừng tự dùng':'Tự dùng khi vào trận','autoCharm',{id:x.id}))).join('')||note('Phù đã chế tạo sẽ hiện tại đây.'));
 const b=panel('Ngự thú',p.pet?row(one(PETS,p.pet.id).name,'Cấp '+p.pet.level+' · thân mật '+p.pet.bond+' / 100',button('Cho ăn · 2 Hồi Xuân Thảo','beast',{arg:'feed'})):p.egg?row(p.egg.identified?one(PETS,p.egg.id).name:'Trứng chưa giám định',p.egg.incubating?sec(p.egg.left):'Chưa ấp',button(!p.egg.identified?'Giám định · 3 LT':!p.egg.incubating?'Ấp trứng':'Thuần dưỡng','beast',{arg:!p.egg.identified?'identify':!p.egg.incubating?'incubate':'tame'},p.egg.incubating&&p.egg.left>0)):pet?select('pet','Chọn trứng',pets,pet.id)+button('Nhận trứng · '+pet.price+' LT','beast',{id:pet.id,arg:'egg'},!p.jobs.beast):note('Trứng linh thú mở từ Trúc Cơ.'));
 const clue=one(CLUES,p.forecast?.id);return '<div class="artisan-grid">'+f+b+panel('Giám bảo',note(p.sealed?'Đang giữ cổ vật phong ấn.':'Thu nhận cổ vật để phân biệt chất liệu và phẩm cấp.')+button(p.sealed?'Giám định · 4 LT':'Nhận cổ vật · 18 LT','antique',{arg:p.sealed?'reveal':'find'},!p.jobs.appraise))+panel('Thiên cơ',select('clue','Mục tiêu',Object.entries({resource:'Tài nguyên',merchant:'Thương nhân',inheritance:'Truyền thừa',antique:'Cổ vật',opportunity:'Cơ duyên'}).map(([id,name])=>({id,name})),v.clue)+(clue&&p.forecast.until>p.clock?note(p.forecast.success?clue.name+' · '+clue.description:'Thiên tượng chưa rõ.'): '')+button('Suy diễn · 12 LT','divine',{id:v.clue},!p.jobs.divine||p.clock<p.divineReady))+'</div>'}
function smith(c,v){const p=c.trades,gears=c.journey.gear.map(g=>({id:g.uid,name:GEAR[g.base].name+' +'+g.plus+' · '+g.uid,g})),g=choice(gears,v.gear);
 const equips=(list,op,bank,active)=>list.filter(x=>x.stage<=c.stage).map(x=>row(x.name,'Bổ trợ '+x.bonus+' · '+(bank[x.id]?'Đã sở hữu':'Chưa sở hữu'),button(active===x.id?'Đang dùng':'Chọn','gear',{id:x.id,arg:op,other:'select'},!bank[x.id]||active===x.id)+button(bank[x.id]?'Bồi dưỡng':'Thu nhận','gear',{id:x.id,arg:op,other:'buy'},op==='furnace'?!!bank[x.id]:bank[x.id]>=5))).join('');
 let controls=note('Tìm trang bị từ chiến đấu, giao thương hoặc chế tạo.');
 if(g){const gem=choice(REFINED.filter(x=>x.stage<=c.stage),v.gem),donor=choice(gears.filter(x=>x.id!==g.id),v.other),act=(label,arg,other='')=>button(label,'gear',{id:g.id,arg,other});controls=select('gear','Chọn trang bị',gears,g.id)+note('Phẩm '+g.g.rarity+(g.g.condition?' · Độ bền '+g.g.condition.left+'/'+g.g.condition.max:'')+' · Khảm '+(g.g.artisan?.gem?catalog[g.g.artisan.gem].name:'trống')+' · Ấn '+(g.g.artisan?.seal||0))+select('gem','Tinh thạch thuộc tính',REFINED.filter(x=>x.stage<=c.stage),gem.id)+act('Khảm / thay ngọc','socket',gem.id)+act('Tháo ngọc','unsocket')+act('Nâng ngọc','polish')+act('Khắc ấn','seal')+act('Tẩy thuộc tính','reroll')+act('Nâng phẩm','raise')+(g.g.condition?act('Sửa độ bền','repair'):'')+(donor?select('other','Vật truyền cường hóa',gears.filter(x=>x.id!==g.id),donor.id)+act('Chuyển cường hóa','inherit',donor.id):'')+(GEAR[g.g.base].slot==='relic'?p.relic?.uid===g.id?note('Bản mệnh cấp '+p.relic.level+' · '+p.relic.xp+' XP · '+(p.spirit?'Khí linh bậc '+p.spirit.level:'Chưa thức tỉnh'))+act('Nuôi bản mệnh','feedRelic')+act(p.spirit?'Nuôi khí linh':'Thức tỉnh khí linh',p.spirit?'feedSpirit':'awaken'):act('Kết bản mệnh','bond'):'')}
 return panel('Khí phường',controls)+'<div class="artisan-grid">'+panel('Đan lô',equips(FURNACES,'furnace',p.furnaces,p.furnace)||note('Mở ở Luyện Khí.'))+panel('Hỏa diễm',equips(FLAMES,'fire',p.fires,p.fire)||note('Mở ở Luyện Khí.'))+'</div>';
}
function commerce(c,v){
 const guild=choice(GUILDS.filter(g=>g.stage<=c.stage),v.guild),p=c.trades,selectGuild=select('guild','Thương hội',GUILDS.filter(g=>g.stage<=c.stage),guild.id);
 const inventory=Object.values(catalog).filter(x=>c.inventory[x.id]>0&&x.stage<=c.stage),s=choice(inventory,v.sell),lot=auctionQuote(c);
 if(v.market==='trade')return panel(guild.name,selectGuild+note(guild.description)+note('Danh tiếng '+p.market.rep+' · Mở bảng hàng mới sau '+sec(600000-p.clock%600000))+number('qty','Số lượng',v.qty,1,20)+offerList(c,guild.id).map(x=>{const q=quote(c,guild.id,x.id);return row(x.name,q.cost+' LT / món · còn '+q.stock,button('Mua','buy',{id:x.id,arg:guild.id,n:v.qty,day:q.day},v.qty>q.stock),x.id)}).join(''))+panel('Bán vật phẩm',s?select('sell','Vật phẩm trong túi',inventory,s.id)+note('Bán '+v.qty+' món · '+saleTotal(c,s.id,v.qty,quote(c,guild.id,s.id).bid)+' LT theo phẩm · có '+c.inventory[s.id])+button('Bán '+v.qty+' món','sell',{id:s.id,arg:guild.id,n:v.qty,day:quote(c,guild.id,s.id).day}):note('Chưa có hàng để bán.'));
 if(v.market==='orders')return panel('Đơn giao hàng',selectGuild+(openOrders(c,guild.id).map(o=>{const q=orderQuote(c,o.id);return row(o.name,o.npc+' · '+q.x.name+' ×'+o.quantity+' · '+(o.quality?QLABEL[o.quality]+' trở lên':'Mọi phẩm')+' · '+q.reward+' LT · còn '+sec(q.until-p.clock),button(p.market.orders[o.id]===q.cycle?'Đã giao':'Giao hàng','deliver',{id:o.id,day:q.cycle},p.market.orders[o.id]===q.cycle))}).join('')||note('Chưa có đơn phù hợp với cảnh giới.')));
 if(v.market==='auctions')return panel('Đấu giá NPC',note('Giá đặt được giữ đến khi quyết toán. Tiền được hoàn nếu thua. Phí đăng bán là 4%, ít nhất 1 LT.')+row(catalog[lot.item].name,'Khởi điểm '+lot.minimum+' LT · còn '+sec(lot.until-p.clock))+number('price','Giá đặt / giá khởi điểm (LT)',v.price,1,10000000)+button('Đặt giá','bid',{id:lot.id,n:v.price},v.price<lot.minimum)+(s?select('sell','Vật phẩm để ký gửi',inventory,s.id)+number('qty','Số lượng đăng bán',v.qty,1,20)+button('Đăng bán','list',{id:s.id,n:v.qty,price:v.price},c.inventory[s.id]<v.qty):''))+panel('Phiên của đạo hữu',p.market.auctions.map(a=>row(catalog[a.item].name+' ×'+a.quantity,(a.type==='buy'?'Giá đã đặt '+a.escrow:'Giá đăng '+a.minimum)+' LT · '+status[a.status]+' · '+sec(a.until-p.clock),button('Quyết toán','auctionClaim',{id:a.id},!['WON','LOST'].includes(a.status)))).join('')||note('Chưa có phiên đấu.'));
 const a=v.autoDraft||p.auto;
 const learned=Object.keys(p.learned).map(k=>({id:k,name:RECIPES[k].name}));
 return panel('Tự động nghề nghiệp',note('Mỗi phút thực hiện tối đa một thao tác theo thứ tự đã chọn. Hạn mức được tính theo ngày chơi. Chi tiêu hôm nay '+p.auto.spent+' LT.')+Object.entries(AUTOMATIONS).map(([k,label])=>'<label class="trade-auto"><input data-auto-action="'+k+'" type="checkbox" '+(a.actions.includes(k)?'checked':'')+'>'+esc(label)+(a.actions.includes(k)?' · ưu tiên '+(a.actions.indexOf(k)+1):'')+'</label>').join('')+number('autoBudget','Ngân sách mỗi ngày (LT)',a.budget,0,1000000)+number('autoReserve','Giữ lại tối thiểu (LT và mỗi loại nguyên liệu)',a.reserve,0,1000000)+number('autoTarget','Mục tiêu tồn',a.target,1,20)+select('autoRecipe','Phương tự động',[{id:'',name:'Chưa chọn'},...learned],a.recipe||'')+button('Lưu và bật','auto',{auto:{...a,enabled:true}})+button('Lưu và tắt','auto',{auto:{...a,enabled:false}}));
}
export function tradeDashboard(c){const p=c.trades;return '<section class="panel artisan-summary"><div><h2>Bách Nghệ</h2><p>'+[Object.keys(p.jobs).length+' nghề',p.queue.filter(z=>!['CLAIMED','CANCELLED'].includes(z.status)).length+' mẻ',p.field.filter(f=>f&&f.age>=f.ms).length+' ô chờ thu','Đan độc '+p.poison+'/100'].join(' · ')+'</p></div><button class="btn secondary" data-nav="professions">Mở Bách Nghệ</button></section>'}
export function achievementTrades(c){return panel('Thành tựu Bách Nghệ',TROPHIES.map(t=>row(t.name,t.description+' · '+Math.min(t.target,c.trades.counts[t.counter]||0)+'/'+t.target,button(c.trades.claimed[t.id]?'Đã nhận':'Nhận '+t.stones+' LT','trophy',{id:t.id},!!c.trades.claimed[t.id]||(c.trades.counts[t.counter]||0)<t.target))).join(''))}
function inventoryValueLedger(c,guild){
 const x=inventorySaleEstimate(c,guild),count=row=>formatN(row.quantity)+' vật phẩm · '+row.stacks+' loại';
 return '<div data-inventory-sale-estimate data-guild="'+esc(x.guild?.id||'')+'" data-quote-period="'+x.period+'">'+details([
  ['Ước giá bán phần dư',formatN(x.total)+' LT'],['Phần dư được tính',count(x.included)],
  ['Loại trừ · bảo vệ',count(x.excluded.protected)],['Loại trừ · dự trữ',count(x.excluded.reserved)],
  ['Loại trừ · chưa thể giao thương',count(x.excluded.unavailable)],['Loại trừ · không rõ vật phẩm',count(x.excluded.unknown)]
 ])+(x.excluded.invalid.stacks?note('Chưa định giá '+x.excluded.invalid.stacks+' loại có dữ liệu không hợp lệ.'):'')+
 note(x.guild?'Báo giá hiện tại: '+x.guild.name+' · làm mới sau '+sec(x.remainingMs)+'.':'Chưa có thương hội đủ điều kiện.')+
 note('Chỉ tính vật phẩm xếp chồng trong túi sau bảo vệ và dự trữ, theo phẩm chất từ thấp lên cao. Ước tính không cộng linh thạch; mỗi giao dịch vẫn từ 1 đến 20 vật phẩm.')+'</div>';
}
export function tradeView(c,ctx,market=false){const v=ctx.trade,active=market?v.market:v.tab;
 const nav=market?['trade','orders','auctions','auto']:['gather','jobs','craft','garden','mystic','smith'];
 let body=market?commerce(c,v):({gather,jobs,craft,garden,mystic,smith})[active](c,v);
 if(market){const p=c.trades,m=p.market;
 const today=m.history.filter(x=>x.at>=c.lastAt-86400000),net=today.reduce((n,x)=>n+x.amount,0);
 body+='<details class="panel artisan-panel"><summary>Sổ thu chi</summary>'+details([['Tổng thu',formatN(m.income)+' LT'],['Tổng chi',formatN(m.expense)+' LT'],['Thu chi ròng trong 24 giờ · tối đa 64 giao dịch',net+' LT']])+inventoryValueLedger(c,v.guild)+m.history.slice(0,12).map(x=>row(x.detail,new Date(x.at).toLocaleTimeString('vi-VN')+' · '+(x.amount>0?'+':'')+x.amount+' LT')).join('')+'</details>';}
 return '<div class="artisan-cover '+(market?'market-cover':'')+'"><div><small>PHÀM GIỚI</small><h2>'+(market?'Thanh Vân Thương Hội':'Thiên Tài Địa Bảo')+'</h2><p>'+(market?formatN(c.stones)+' linh thạch · Danh tiếng '+c.trades.market.rep:AREAS[c.journey.area].name+' · '+(c.trades.primary?JOBS[c.trades.primary][0]:'Chưa chọn nghề chính'))+'</p></div></div>'+tabs(market?'market':'tab',nav,active)+body;
}
