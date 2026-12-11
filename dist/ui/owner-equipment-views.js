import {GEAR,GOODS,RARITIES} from '../game/items.js';
import {GEMS,findGear,buy,shopPrice} from '../game/equipment.js';
import {ownerExists,ownerSlotDefinitions,ownerLoadout,ownerAssignment,ownerCompatible,ownerUpgradeQuote,ownerGearCommand} from '../game/site-master/owner-equipment.js';
import {OWNER_LABELS,OWNER_UPGRADE_TYPES} from '../game/site-master/owner-catalog.js';
import {companionDevelopmentQuote,companionDevelopmentCommand,puppetEnergyCap,spiritSoulCap} from '../game/site-master/companion-development.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from '../game/companions.js';
import {SPIRITS} from '../game/systems.js';
import {JOBS} from '../game/trades/state.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locked=ctx=>!!ctx.readonly||ctx.writerStatus?.mine===false;
const button=(command,label,disabled=false,primary=false)=>`<button type="button" class="btn ${primary?'primary':'secondary'}" data-act="${esc(command)}"${disabled?' disabled':''}>${esc(label)}</button>`;
const option=(value,label,selected)=>`<option value="${esc(value)}"${value===selected?' selected':''}>${esc(label)}</option>`;
const costText=q=>q.stones+' linh thạch'+Object.entries(q.cost||q.items||{}).map(([id,n])=>' · '+n+' '+(GOODS[id]?.name||id)).join('');
const ownerRows=c=>[
 ['character','Nhân vật'],...Object.keys(c.companions?.pets||{}).map(id=>['pet/'+id,BEAST_SPECIES[id].name]),
 ...Object.keys(c.companions?.puppets||{}).map(id=>['puppet/'+id,PUPPET_SPECIES[id].name]),
 ...Object.keys(c.systems?.spirit?.unlocked||{}).map(id=>['spirit/'+id,SPIRITS[id].name]),
 ...Object.keys(c.companions?.artifacts||{}).map(id=>['artifact/'+id,NATAL_ARTIFACTS[id].name]),
 ...Object.keys(c.companions?.formations||{}).map(id=>['formation/'+id,BATTLE_FORMATIONS[id].name]),
 ...Object.keys(c.trades?.jobs||{}).map(id=>['profession/'+id,JOBS[id][0]])];
function development(c,owner,ctx){
 const [type,id]=owner.split('/'),s=c.companions?.master;
 const ops={pet:['petBloodline','petStar','petEvolve','petBond'],puppet:['puppetCharge','puppetRepair'],spirit:['spiritBind','spiritTrain','spiritAwaken','spiritLink'],artifact:['artFuel'],formation:['formFuel']}[type];
 if(!ops)return '';
 let state='';
 if(type==='pet'){const p=s?.pets[id];state=p?`Huyết mạch ${p.bloodline}/10 · tinh ${p.stars}/10 · tiến hóa ${p.evolution}/5 · gắn bó ${p.bond}/100 · thể chất ${p.traitId}`:'Linh thú có thể mở huyết mạch, thăng tinh và tiến hóa.';}
 if(type==='puppet'){const p=s?.puppets[id];state=`Linh năng ${c.companions.puppets[id].energy}/${puppetEnergyCap(c,id)} · độ bền ${p?.durability??1000}/${p?.maxDurability??1000}. Hết năng lượng hoặc độ bền sẽ dừng kỹ năng chủ động.`;}
 if(type==='spirit'){const p=s?.spirits[id];state=`Cấp chiến hồn ${p?.level??1}/30 · thức tỉnh ${p?.stars??0}/5 · hồn lực ${p?.soul??100}/${spiritSoulCap(c,id)} · liên kết ${p?.link?'đã mở':'chưa mở'}. Hợp kích cách nhau ít nhất 8 giây.`;}
 if(type==='artifact'||type==='formation'){const v=s?.[type==='artifact'?'artifacts':'formations']?.[id];state=v?`Nhiên liệu còn ${Math.ceil(v.fuel/1000)} giây. Hết nhiên liệu sẽ ngừng hào quang và kỹ năng.`:'Tiếp nhiên liệu để mở cơ chế vận hành bản mới.';}
 return `<section class="panel spaced"><h3>Phát triển ${esc(OWNER_LABELS[type])}</h3><p>${esc(state)}</p><div class="sys-list">${ops.map(op=>{
  try{const q=companionDevelopmentQuote(c,op,id);return `<div class="sys-row"><span><b>${esc(q.label)}</b><br>${esc(costText(q))}${q.reason?'<br>'+esc(q.reason):''}</span>${button(`ownerDevelop:${op}:${id}:${s?.revision||0}`,q.label,locked(ctx)||!q.available)}</div>`;}catch(e){return `<p class="muted">${esc(e.message)}</p>`;}
 }).join('')}</div></section>`;
}
export function ownerEquipmentView(c,ctx={},options={}){
 const all=ownerRows(c),rows=all.filter(([id])=>!options.group||options.group==='companions'?!options.group||id!=='character'&&!id.startsWith('profession/'):options.group==='professions'?id.startsWith('profession/'):true);
 if(!rows.length)return '<section class="panel spaced"><h3>Trang bị chủ thể</h3><p>Mở đồng hành hoặc học một nghề để sử dụng các ô trang bị tương ứng.</p></section>';
 const ui=ctx.ownerEquipment||{},owner=rows.some(([id])=>id===ui.owner)?ui.owner:rows[0][0],slots=ownerSlotDefinitions(owner),slot=Object.hasOwn(slots,ui.slot)?ui.slot:Object.keys(slots)[0],loadout=ownerLoadout(c,owner),revision=c.ownerEquipment?.revision||0;
 const candidates=c.journey.gear.filter(g=>ownerCompatible(c,owner,g,slot)&&(!ownerAssignment(c,g.uid)||ownerAssignment(c,g.uid).owner===owner));
 const uid=candidates.some(g=>g.uid===ui.uid)?ui.uid:loadout[slot]||candidates[0]?.uid||'',gear=uid&&findGear(c,uid);
 const donorOptions='<option value="">Chọn trang bị</option>'+c.journey.gear.filter(g=>g.uid!==uid&&!g.locked&&!g.protected&&!ownerAssignment(c,g.uid)).map(g=>option(g.uid,GEAR[g.base].name+' · '+RARITIES[g.rarity]+' +'+g.plus,'')).join('');
 const preview=ui.preview?.characterId===c.id&&ui.preview.params.owner===owner?ui.preview:null;
 const source=Object.values(GEAR).filter(p=>p.ownerType===(owner==='character'?'character':owner.split('/')[0])&&p.ownerSlot===slot&&(p.ownerType!=='profession'||p.profession===owner.split('/')[1])&&p.stage<=c.stage).sort((a,b)=>b.stage-a.stage)[0];
 return `<section class="panel spaced" data-owner-equipment><div class="panelhead"><h2>Trang bị chủ thể</h2><span>38 ô nhân vật · 24 công cụ nghề</span></div><p>Trang bị được gắn đúng chủ thể và ô tương ứng. Mỗi món chỉ có một người dùng; chỉ số nghề áp dụng vào đúng nghề đã học.</p>
 <form id="owner-select"><div class="formgrid"><label>Chủ thể<select name="owner">${rows.map(([id,name])=>option(id,OWNER_LABELS[id.split('/')[0]]+' · '+name,owner)).join('')}</select></label><label>Ô trang bị<select name="slot">${Object.entries(slots).map(([id,name])=>option(id,name,slot)).join('')}</select></label></div><button type="submit" class="btn secondary">Xem trang bị</button></form>
 <div class="sys-list">${Object.entries(slots).map(([id,name])=>{const g=findGear(c,loadout[id]);return `<div class="sys-row"><span>${esc(name)} · ${g?esc(GEAR[g.base].name)+' +'+g.plus:'Trống'}</span><div class="rowbuttons">${button('ownerSlot:'+owner+':'+id,'Chọn ô')}${g?button('ownerUnequip:'+owner+':'+id+':'+revision,'Tháo',locked(ctx)||!!c.battle):''}</div></div>`;}).join('')}</div>
 <form id="owner-equip" class="spaced"><input name="owner" type="hidden" value="${esc(owner)}"><input name="slot" type="hidden" value="${esc(slot)}"><input name="revision" type="hidden" value="${revision}"><label>${esc(slots[slot])}<select name="uid">${candidates.map(g=>option(g.uid,GEAR[g.base].name+' +'+g.plus,g.uid===uid?g.uid:uid)).join('')}</select></label><button type="submit" class="btn primary"${!candidates.length||locked(ctx)||c.battle?' disabled':''}>Trang bị</button></form>
 ${!candidates.length?'<p>Chưa có vật phẩm đúng ô và cảnh giới chủ thể.</p>':''}${source?`<p>Nguồn: rèn ${esc(source.name)} trong Bách Nghệ, hoặc mua với giá ${shopPrice(source.id)} linh thạch.</p>${button('ownerBuy:'+source.id,'Mua 1 '+source.name,locked(ctx)||!!c.battle)}`:''}
 <form id="owner-upgrade-preview" class="spaced"><h3>16 cách nâng cấp</h3><input name="owner" type="hidden" value="${esc(owner)}"><div class="formgrid"><label>Trang bị<select name="uid">${candidates.map(g=>option(g.uid,GEAR[g.base].name+' +'+g.plus,uid)).join('')}</select></label><label>Cách nâng cấp<select name="type">${Object.entries(OWNER_UPGRADE_TYPES).map(([id,s])=>option(id,s.name,ui.upgradeType||'enhance')).join('')}</select></label><label>Ô ngọc (1–3)<input name="slotIdx" type="number" min="1" max="3" value="1"></label><label>Loại ngọc<select name="gemId">${Object.entries(GEMS).map(([id,g])=>option(id,g.name,'ruby')).join('')}</select></label><label>Trang bị truyền thừa<select name="donor">${donorOptions}</select></label><label>Vật hiến thứ nhất<select name="donorA">${donorOptions}</select></label><label>Vật hiến thứ hai<select name="donorB">${donorOptions}</select></label></div><button class="btn secondary" type="submit"${!gear?' disabled':''}>Xem chi phí và điều kiện</button></form>
 ${preview?`<section class="panel spaced"><h3>${esc(preview.quote.name)}</h3><p>${esc(costText(preview.quote))}${preview.quote.chance!==undefined?' · thành công '+Math.round(preview.quote.chance*100)+'%':''}</p>${preview.params.type==='inherit'?'<p>Tiến trình được chuyển sang vật nhận; vật nguồn mất toàn bộ cường hóa, tinh luyện và các nâng cấp mở rộng.</p>':''}${preview.params.type==='fuse'?'<p>Hai vật hiến sẽ được tiêu hao khi dung hợp.</p>':''}<p>${esc(preview.quote.reason||'Dự toán khả dụng.')}</p>${button('ownerUpgradeApply',preview.quote.name,locked(ctx)||!preview.quote.available||!!c.battle,true)}</section>`:''}
 </section>${development(c,owner,ctx)}`;
}
export function ownerEquipmentControls({ctx,get,mutate,refresh,notify}){
 const forms=['owner-select','owner-equip','owner-upgrade-preview'];
 return {formIds:forms,async handle(command){
  const [action,a,b,d]=command.split(':'),c=get();if(!c)return false;
  if(action==='ownerSlot'){ctx.ownerEquipment={...(ctx.ownerEquipment||{}),owner:a,slot:b,preview:null};refresh();return true;}
  if(!['ownerUnequip','ownerUpgradeApply','ownerDevelop','ownerBuy'].includes(action))return false;
  const characterId=c.id,tx=crypto.randomUUID();
  if(action==='ownerUpgradeApply'){
   const p=ctx.ownerEquipment?.preview;if(!p||p.characterId!==characterId)throw Error('Hãy xem lại dự toán trước khi nâng cấp.');
   await mutate((v,t)=>{if(v.id!==characterId)throw Error('Nhân vật đã thay đổi.');ownerGearCommand(v,p.params,tx,p.revision,t);});ctx.ownerEquipment.preview=null;
  }else if(action==='ownerUnequip')await mutate((v,t)=>{if(v.id!==characterId)throw Error('Nhân vật đã thay đổi.');ownerGearCommand(v,{op:'unequip',owner:a,slot:b},tx,Number(d),t);});
  else if(action==='ownerDevelop'){
   const q=companionDevelopmentQuote(c,a,b);
   await mutate((v,t)=>{if(v.id!==characterId)throw Error('Nhân vật đã thay đổi.');companionDevelopmentCommand(v,{op:a,id:b,token:q.token},tx,Number(d),t);});
  }else await mutate((v,t)=>{if(v.id!==characterId)throw Error('Nhân vật đã thay đổi.');buy(v,a,1,t);});
  refresh();notify('Đã cập nhật trang bị hoặc phát triển chủ thể.');return true;
 },submit(form){
  const data=new FormData(form),owner=String(data.get('owner')||''),uid=String(data.get('uid')||''),c=get(),characterId=c.id;
  if(form.id==='owner-select')return async()=>{if(!ownerExists(c,owner))throw Error('Chủ thể không hợp lệ.');ctx.ownerEquipment={owner,slot:String(data.get('slot')||''),preview:null};refresh();};
  if(form.id==='owner-equip'){
   const slot=String(data.get('slot')||''),revision=Number(data.get('revision')),tx=crypto.randomUUID();
   return async()=>{await mutate((v,t)=>{if(v.id!==characterId)throw Error('Nhân vật đã thay đổi.');ownerGearCommand(v,{op:'equip',owner,uid,slot},tx,revision,t);});ctx.ownerEquipment={...(ctx.ownerEquipment||{}),owner,slot,uid,preview:null};refresh();notify('Đã trang bị đúng chủ thể.');};
  }
  const type=String(data.get('type')||''),options={};
  if(['socket','gemUpgrade'].includes(type))options.slotIdx=Number(data.get('slotIdx'))-1;
  if(type==='socket')options.gemId=String(data.get('gemId')||'');
  if(type==='inherit')options.donor=String(data.get('donor')||'').trim();
  if(type==='fuse')options.donors=[String(data.get('donorA')||''),String(data.get('donorB')||'')].filter(Boolean);
  return async()=>{const latest=get();if(latest?.id!==characterId)throw Error('Nhân vật đã thay đổi.');const q=ownerUpgradeQuote(latest,owner,uid,type,options);ctx.ownerEquipment={...(ctx.ownerEquipment||{}),owner,uid,upgradeType:type,preview:{characterId,quote:q,params:{op:'upgrade',owner,uid,type,options,token:q.token},revision:latest.ownerEquipment?.revision||0}};refresh();};
 }};
}
