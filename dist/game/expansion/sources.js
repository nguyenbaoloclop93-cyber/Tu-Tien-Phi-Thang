// Truthful source index built from the same catalogs used by gameplay.
import {GOODS,GEAR} from '../items-store.js';
import {ENEMIES,AREAS} from '../world-store.js';
import {REALMS,STAGES} from '../data.js';
import {RECIPES} from '../trades/production-core.js';
import {catalog as TRADE_CATALOG,HERBS,ORES,WILD,TREASURES,GUILDS,FURNACES,FLAMES,TOOLS} from '../trades/catalog-store.js';
import {offerList} from '../trades/market.js';
import {SCROLLS} from '../scrolls-store.js';
import {ARTS} from '../arts-store.js';
import {PHYSIQUES,GIFTS,MERIDIANS,INHERITANCES} from '../traits-store.js';
import {ARTIFACTS,FORMATIONS,EXPANSION_GOODS,realmOf} from './catalog-core.js';
import {BEASTS,PUPPETS} from './companion-core.js';
import {SYNERGIES} from './synergy.js';
import {SKILLS} from '../adventure.js';
import {JOBS} from '../trades/state.js';

export const CODEX_CATEGORIES={
 monsters:'Quái vật',gear:'Trang bị',materials:'Nguyên liệu',pills:'Đan dược',gems:'Linh ngọc',
 artifacts:'Pháp bảo',beasts:'Linh thú',puppets:'Khôi lỗi',formations:'Trận pháp',books:'Công pháp',
 arts:'Thần thông & Cơ duyên',physiques:'Thể chất',gifts:'Thiên phú',meridians:'Kinh mạch',inheritances:'Truyền thừa',
 realms:'Cảnh giới',areas:'Địa danh',recipes:'Công thức',treasures:'Kỳ vật',talismans:'Phù lục'
};
const stageForRealm=r=>r?1+(r-1)*4:0;
const goods=()=>({...GOODS,...EXPANSION_GOODS});
// A lightweight key index keeps validation and collection synchronization from
// retaining a second copy of every display descriptor on every game screen.
const itemKeys=()=>[...new Set([...Object.keys(GOODS),...Object.keys(EXPANSION_GOODS)])];
const tables=()=>({item:goods(),gear:GEAR,monster:ENEMIES,artifact:ARTIFACTS,beast:BEASTS,puppet:PUPPETS,formation:FORMATIONS,book:SCROLLS,art:ARTS,physique:PHYSIQUES,gift:GIFTS,meridian:MERIDIANS,inheritance:INHERITANCES,realm:Object.fromEntries(REALMS.map((name,id)=>[id,{id,name}])),area:AREAS,recipe:RECIPES,synergy:SYNERGIES,skill:SKILLS,furnace:Object.fromEntries(FURNACES.map(x=>[x.id,x])),flame:Object.fromEntries(FLAMES.map(x=>[x.id,x])),tool:Object.fromEntries(TOOLS.map(x=>[x.job,x]))});
let collectionKeys,collectionCount;
// Validation needs the catalogue size, not a retained array of every display
// key. Count the same merged namespaces and build that array only on demand.
export function codexKeyCount(){return collectionCount??=itemKeys().length+Object.keys(GEAR).length+Object.keys(ENEMIES).length+Object.keys(ARTIFACTS).length+Object.keys(BEASTS).length+Object.keys(PUPPETS).length+Object.keys(FORMATIONS).length+Object.keys(SCROLLS).length+Object.keys(ARTS).length+Object.keys(PHYSIQUES).length+Object.keys(GIFTS).length+Object.keys(MERIDIANS).length+Object.keys(INHERITANCES).length+REALMS.length+Object.keys(AREAS).length+Object.keys(RECIPES).length+Object.keys(SYNERGIES).length+Object.keys(SKILLS).length+new Set(FURNACES.map(x=>x.id)).size+new Set(FLAMES.map(x=>x.id)).size+new Set(TOOLS.map(x=>x.job)).size}
export function codexKeys(){return collectionKeys??=Object.freeze(Object.entries(tables()).flatMap(([kind,entries])=>Object.keys(entries).map(id=>kind+':'+id)))}
export function hasCodexKey(key){
 if(typeof key!=='string')return false;
 const at=key.indexOf(':');if(at<1)return false;const kind=key.slice(0,at),id=key.slice(at+1);
 switch(kind){
  case 'item':return Object.hasOwn(GOODS,id)||Object.hasOwn(EXPANSION_GOODS,id);
  case 'gear':return Object.hasOwn(GEAR,id);case 'monster':return Object.hasOwn(ENEMIES,id);
  case 'artifact':return Object.hasOwn(ARTIFACTS,id);case 'beast':return Object.hasOwn(BEASTS,id);case 'puppet':return Object.hasOwn(PUPPETS,id);
  case 'formation':return Object.hasOwn(FORMATIONS,id);case 'book':return Object.hasOwn(SCROLLS,id);case 'art':return Object.hasOwn(ARTS,id);
  case 'physique':return Object.hasOwn(PHYSIQUES,id);case 'gift':return Object.hasOwn(GIFTS,id);case 'meridian':return Object.hasOwn(MERIDIANS,id);case 'inheritance':return Object.hasOwn(INHERITANCES,id);
  case 'realm':return /^(0|[1-9]\d*)$/.test(id)&&Number(id)<REALMS.length;
  case 'area':return Object.hasOwn(AREAS,id);case 'recipe':return Object.hasOwn(RECIPES,id);
  case 'synergy':return Object.hasOwn(SYNERGIES,id);case 'skill':return Object.hasOwn(SKILLS,id);
  case 'furnace':return FURNACES.some(x=>x.id===id);case 'flame':return FLAMES.some(x=>x.id===id);case 'tool':return TOOLS.some(x=>x.job===id);
  default:return false;
 }
}
function codexCategory(key){
 const at=key.indexOf(':'),kind=key.slice(0,at),id=key.slice(at+1);
 if(kind==='item'){const x=EXPANSION_GOODS[id]||GOODS[id];return x.gem?'gems':['pill','craftedPill'].includes(x.category)?'pills':x.category==='treasure'?'treasures':x.category==='talisman'?'talismans':x.category==='array'?'formations':'materials'}
 return ({gear:'gear',monster:'monsters',artifact:'artifacts',beast:'beasts',puppet:'puppets',formation:'formations',book:'books',art:'arts',physique:'physiques',gift:'gifts',meridian:'meridians',inheritance:'inheritances',realm:'realms',area:'areas',recipe:'recipes',synergy:'arts',skill:'arts',furnace:'artifacts',flame:'artifacts',tool:'gear'})[kind];
}
export function codexCategoryKeys(category){return category?codexKeys().filter(key=>codexCategory(key)===category):codexKeys()}
let index;

export function codexCatalog(){
 if(index)return index;
 index={};
 const add=(kind,category,entries,stage=x=>x.stage||0)=>{for(const [id,x] of Object.entries(entries)){
  const key=kind+':'+id;index[key]={key,kind,id,category,name:x.name||id,desc:x.desc||x.description||x.use||'Tra cứu điều kiện và nguồn nhận ở bên dưới.',stage:stage(x),data:x};
 }};
 for(const [id,x] of Object.entries(goods())){
  const category=x.gem?'gems':['pill','craftedPill'].includes(x.category)?'pills':x.category==='treasure'?'treasures':x.category==='talisman'?'talismans':x.category==='array'?'formations':'materials';
  add('item',category,{[id]:x},v=>TRADE_CATALOG[id]?.stage||v.stage||0);
 }
 add('gear','gear',GEAR);add('monster','monsters',ENEMIES);add('artifact','artifacts',ARTIFACTS,x=>stageForRealm(x.realm));
 add('beast','beasts',BEASTS,x=>stageForRealm(x.realm));add('puppet','puppets',PUPPETS,x=>stageForRealm(x.realm));
 add('formation','formations',FORMATIONS,x=>stageForRealm(x.realm));add('book','books',SCROLLS);add('art','arts',ARTS,x=>Object.values(SCROLLS).find(b=>b.spell===x.id)?.stage||0);
 add('physique','physiques',PHYSIQUES);add('gift','gifts',GIFTS);add('meridian','meridians',MERIDIANS);add('inheritance','inheritances',INHERITANCES);
 add('realm','realms',Object.fromEntries(REALMS.map((name,id)=>[id,{id,name,desc:'Cảnh giới Phàm Giới. Mỗi đại cảnh giới tu luyện có 60 cấp.',stage:stageForRealm(id)}])));
 add('area','areas',AREAS);add('recipe','recipes',RECIPES);
 add('synergy','arts',SYNERGIES);add('skill','arts',SKILLS);
 add('furnace','artifacts',Object.fromEntries(FURNACES.map(x=>[x.id,x])));
 add('flame','artifacts',Object.fromEntries(FLAMES.map(x=>[x.id,x])));
 add('tool','gear',Object.fromEntries(TOOLS.map(x=>[x.job,{...x,id:x.job,stage:JOBS[x.job][1]}])));
 return index;
}
export function describeItem(c,id){
 if(typeof id!=='string')return null;
 const catalog=codexCatalog();
 if(Object.hasOwn(catalog,id))return catalog[id];
 const g=c?.journey?.gear.find(g=>g.uid===id);if(g)return {...catalog['gear:'+g.base],instance:g};
 if(Object.hasOwn(goods(),id))return catalog['item:'+id];
 if(Object.hasOwn(GEAR,id))return catalog['gear:'+id];
 for(const prefix of ['artifact','beast','puppet','formation','book','art','monster','recipe','area','furnace','flame','skill','synergy'])if(catalog[prefix+':'+id])return catalog[prefix+':'+id];
 return null;
}
export function sourceUnlock(c,source){
 const stage=source.stage||0;
 if(c.stage<stage)return {available:false,reason:'Mở ở '+(STAGES[stage]?.name||REALMS[source.realm]||'cảnh giới cao hơn')};
 if(source.hidden&&!c.journey.hidden[source.area])return {available:false,reason:'Cần tìm cơ duyên mở Boss ẩn tại '+AREAS[source.area].name};
 if(source.kind==='market'){
  const offered=offerList(c,source.guild).some(x=>x.id===source.item);
  if(!offered)return {available:true,reason:'Hàng luân phiên; chưa có ở lượt hiện tại',availableNow:false};
 }
 return {available:true,availableNow:true,reason:''};
}
export function itemSources(c,id){
 const info=describeItem(c,id);if(!info)return [];
 const {kind,data:x}=info,rows=[];
 const add=(source)=>rows.push({...source,...sourceUnlock(c,source)});
 if(kind==='item'||kind==='gear'){
  const item=info.id;
  if(kind==='gear'||Number.isFinite(x.buy))add({id:'shop',kind:'shop',label:'Mua tại Thương nhân',route:'shop',stage:kind==='gear'?x.stage:0,item,detail:'Dùng linh thạch; kiểm tra giá trong cửa hàng.'});
  for(const enemy of Object.values(ENEMIES)){
   const isRelic=kind==='gear'&&x.slot==='relic';
   const drops=enemy.loot.filter(row=>row.id===item||kind==='gear'&&row.id===(isRelic?'relic':'gear')&&x.stage<=Math.min(40,enemy.stage+2));
   for(const row of drops){
    const conditional=kind==='gear';
    add({id:'enemy_'+enemy.id,kind:'enemy',label:enemy.name+' · '+AREAS[enemy.area].name,route:'combat',stage:Math.max(enemy.stage,AREAS[enemy.area].stage),area:enemy.area,enemy:enemy.id,hidden:enemy.rank==='hidden',chance:row.chance,item,
      detail:conditional?'Có trong nhóm trang bị ngẫu nhiên. Tỷ lệ rơi nhóm cơ bản '+Math.round(row.chance*100)+'%; không bảo đảm ra đúng món.':'Rơi '+row.min+'–'+row.max+' sau chiến thắng; xác suất cơ bản '+Math.round(row.chance*100)+'%. Độ khó và đội hình có thể điều chỉnh tỷ lệ.'});
   }
  }
  for(const recipe of Object.values(RECIPES).filter(r=>r.output===item&&(kind!=='gear'||r.type==='gear')))
   add({id:'recipe_'+recipe.id,kind:'recipe',label:'Chế tạo · '+recipe.name,route:'professions',stage:recipe.stage,recipe:recipe.id,job:recipe.job,item,
     detail:'Nguồn phương: '+recipe.source+'. Cần học nghề, công cụ cấp '+recipe.tool+', bậc nghề '+recipe.rank+' và nguyên liệu.'});
  const node=[...HERBS,...ORES,...WILD].find(v=>v.id===item);
  if(node)for(const area of Object.values(AREAS).filter(a=>node.stage>=a.stage&&node.stage<Math.min(41,a.stage===0?1:a.stage+4)))
   add({id:'gather_'+area.id,kind:'gather',label:'Thu thập · '+area.name,route:'professions',stage:Math.max(node.stage,TRADE_CATALOG[item]?.category==='ore'?1:0),area:area.id,item,detail:'Nguồn có 5 lượt, hồi một lượt sau 90 giây; thu thập tại khu vực tương ứng.'});
  const trade=TRADE_CATALOG[item];
  if(trade&&!['array','treasure'].includes(trade.category))for(const guild of GUILDS)
   add({id:'market_'+guild.id,kind:'market',label:guild.name,route:'market',stage:Math.max(guild.stage,trade.stage),guild:guild.id,item,detail:'Hàng luân phiên và có số lượng. Đan đột phá được ưu tiên ở cảnh giới tương ứng.'});
  if(TREASURES.some(z=>z.id===item)){
   add({id:'rare_gather',kind:'gather',label:'Kỳ ngộ khi thu thập',route:'professions',stage:trade.stage,item,detail:'Có thể nhận khi thu thập nguồn cùng vùng với kỳ vật; không phải phần thưởng chắc chắn.'});
   add({id:'appraise',kind:'appraise',label:'Giám bảo cổ vật',route:'professions',stage:Math.max(9,trade.stage),item,detail:'Nhận cổ vật phong ấn rồi giám định; phần thưởng thuộc nhóm ngẫu nhiên.'});
  }
  if(kind==='gear')add({id:'appraise',kind:'appraise',label:'Giám bảo cổ vật',route:'professions',stage:Math.max(9,x.stage),item,detail:'Có thể xuất hiện trong nhóm trang bị giám định; cần chỗ trống trong túi.'});
  if(x.gem&&x.gem.level>1)add({id:'combine',kind:'combine',label:'Hợp ngọc cùng loại',route:'equipment',stage:0,item,input:'gem_'+x.gem.type+'_'+(x.gem.level-1),quantity:3,detail:'Ba ngọc cùng loại cấp '+(x.gem.level-1)+' tạo một ngọc cấp '+x.gem.level+'.'});
  if(['mat01','refineDust'].includes(item))add({id:'salvage',kind:'salvage',label:'Phân giải trang bị',route:'bag',stage:0,item,detail:'Chọn trang bị rời, chưa khóa và không thuộc danh sách yêu thích. Xem phần thưởng trước khi xác nhận.'});
  if(['mat01','refineDust','washStone','fusionSeal','spiritEssence','formationInk','puppetCore'].includes(item))add({id:'quests',kind:'quests',label:'Nhiệm vụ và sưu tầm',route:'quests',stage:0,item,detail:'Xem phần thưởng từng nhiệm vụ và mốc đồ giám; chỉ nhận khi đủ điều kiện.'});
 }else if(kind==='monster'){
  add({id:'encounter',kind:'enemy',label:x.name+' · '+AREAS[x.area].name,route:'combat',stage:x.stage,area:x.area,enemy:x.id,hidden:x.rank==='hidden',detail:x.desc});
 }else if(kind==='artifact')add({id:'artifact',kind:'artifact',label:'Pháp Bảo Các',route:'artifacts',stage:info.stage,item:info.id,detail:x.price+' linh thạch và '+(2+x.realm)+' Linh Tủy để kết duyên.'});
 else if(kind==='formation')add({id:'formation',kind:'formation',label:'Lĩnh ngộ trận pháp',route:'formations',stage:info.stage,item:info.id,detail:x.price+' linh thạch và '+(x.realm+1)+' Trận Văn Mặc để mở trận.'});
 else if(kind==='beast')add({id:'beast',kind:'beast',label:'Khế ước và ấp linh thú',route:'companions',stage:info.stage,item:info.id,detail:'Dùng trứng tương ứng nếu có hoặc '+x.price+' linh thạch để lập khế ước; chờ ấp nở.'});
 else if(kind==='puppet')add({id:'puppet',kind:'puppet',label:'Chế tạo khôi lỗi',route:'companions',stage:info.stage,item:info.id,detail:x.price+' linh thạch và '+(2+x.realm)+' Khôi Lỗi Tâm Hạch.'});
 else if(kind==='area')add({id:'area',kind:'area',label:'Đến '+x.name,route:'world',stage:x.stage,area:x.id,detail:x.desc});
 else if(kind==='realm')add({id:'realm',kind:'realm',label:'Lộ trình tu luyện',route:'cultivate',stage:0,detail:'Theo dõi tu vi, căn cơ, đạo tâm và hướng dẫn điều kiện đột phá.'});
 else if(kind==='synergy')add({id:'synergy',kind:'synergy',label:'Cơ duyên cộng hưởng',route:'resonance',stage:0,item:info.id,detail:x.desc});
 else if(kind==='skill')add({id:'skill',kind:'skill',label:'Chiến đấu · Chiến thuật',route:'combat',stage:0,item:info.id,detail:'Kỹ năng cơ bản phụ thuộc linh căn và chiến thuật; xem danh sách kỹ năng của nhân vật.'});
 else if(['furnace','flame','tool'].includes(kind))add({id:'artisan',kind:'artisan',label:'Bách Nghệ · Công cụ và linh hỏa',route:'professions',stage:Math.max(5,info.stage),item:info.id,detail:'Xem nghề, công cụ hoặc lò/hỏa trong Bách Nghệ; chỉ mua/nâng khi đủ điều kiện.'});
 else if(kind==='recipe')add({id:'recipe',kind:'recipe',label:'Xưởng chế tạo · '+x.name,route:'professions',stage:x.stage,recipe:x.id,job:x.job,detail:'Nguồn phương '+x.source+'; công cụ '+x.tool+', bậc nghề '+x.rank+'.'});
 else if(kind==='book')add({id:'book',kind:'dao',label:'Thư khố công pháp',route:'dao',stage:x.stage,tab:'library',item:x.id,detail:'Nguồn: '+({starter:'Nhập đạo / chọn đạo lộ',shop:'Mua ở Thư khố',hunt:'Chiến lợi phẩm săn quái',boss:'Chiến lợi phẩm Boss',fusion:'Dung hợp bí tịch',legacy:'Truyền thừa'}[x.source]||x.source)+'. Xem điều kiện tại công pháp.'});
 else add({id:'dao',kind:'dao',label:'Tu đạo · '+CODEX_CATEGORIES[info.category],route:'dao',stage:info.stage,tab:({art:'arts',physique:'roots',gift:'gifts',meridian:'channels',inheritance:'legacy'})[kind]||'library',item:info.id,detail:info.desc});
 const unique=[...new Map(rows.map(r=>[r.id,r])).values()];
 return unique.sort((a,b)=>Number(b.available)-Number(a.available)||Number(b.availableNow)-Number(a.availableNow)||a.stage-b.stage);
}
export function itemUses(id){
 const key=id.startsWith('item:')||id.startsWith('gear:')?id.slice(id.indexOf(':')+1):id;
 return Object.values(RECIPES).filter(r=>r.input[key]).map(r=>({id:r.id,name:r.name,quantity:r.input[key],job:r.job,stage:r.stage}));
}

