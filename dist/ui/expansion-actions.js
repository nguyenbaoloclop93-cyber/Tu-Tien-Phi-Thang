import {claimEncounter} from '../game/expansion/synergy.js';
import {GEAR,GOODS} from '../game/items.js';
import {findGear,enhance,upgradeInfo,quickEnhance} from '../game/equipment.js';
import {gearLimits,ARTIFACTS,FORMATIONS} from '../game/expansion/catalog-core.js';
import {refineInfo,refineGear,previewReroll,acceptReroll,socketGem,fuseGem,fuseGear,transferGear,gearProtected} from '../game/expansion/gear.js';
import {acquireArtifact,assignArtifact,upgradeArtifact,artifactUpgradeInfo,acquireFormation,assignFormation,upgradeFormation} from '../game/expansion/artifacts.js';
import {receipt} from '../game/expansion/state.js';
import {normalizeVitals} from '../game/stats.js';
import {escape,vHead,vButton,vCost,forgeDialog,artifactDialog,fusionDialog,limitsDialog} from './expansion-views.js';
export function vanPhapControls({get,show,close,mutate,refresh,notify}){let pending=null;
 const formIds=['vConfirm','vQuick','vReroll','vSocket','vFusion','vTransfer','vArtifactAssign'];
 const begin=(kind,id,html,extra={})=>{pending={kind,id,slot:get().id,receipt:crypto.randomUUID(),...extra};show(html,'van-phap')};
 const confirm=(kind,id,title,quote,extra={})=>begin(kind,id,vHead(title)+vCost(quote)+`<form id="vConfirm"><button class="btn primary">Xác nhận</button></form>`,extra);
 async function change(p,fn){if(!p||p.slot!==get()?.id)throw Error('Hãy mở lại thao tác cho nhân vật hiện tại.');await mutate((c,t)=>receipt(c,p.receipt,()=>{const v=fn(c,t);normalizeVitals(c);return v}));close();refresh();}
 async function handle(command){if(!command.startsWith('v:'))return false;const [,kind,id,arg]=command.split(':'),c=get();if(!c)throw Error('Hãy chọn nhân vật.');
 if(kind==='encounter'){await change({slot:c.id,receipt:crypto.randomUUID()},v=>claimEncounter(v,id));notify('Đã nhận cơ duyên một lần.');return true}
 if(kind==='limits'){show(limitsDialog(),'van-phap');return true}
 if(kind==='forge'){show(forgeDialog(c,id),'van-phap');return true}
 if(kind==='quick'){begin(kind,'',vHead('Cường hóa nhanh','Ưu tiên ô đang mặc có cấp thấp nhất. Dừng khi đủ cấp, đủ số lần, hết nguyên liệu hoặc chạm ngân sách.')+`<form id="vQuick"><label>Cấp mục tiêu<input name="target" type="number" min="1" max="${gearLimits(c).enhance}" value="${Math.min(5,gearLimits(c).enhance)}" required></label><label>Số lần tối đa<input name="attempts" type="number" min="1" max="100" value="10" required></label><label>Ngân sách linh thạch<input name="budget" type="number" min="0" max="999999999" value="100" required></label><p>Nguyên liệu tiêu hao từng lần như cường hóa thường. Không tự mua thêm.</p><button class="btn primary">Bắt đầu cường hóa</button></form>`);return true}
 if(['enhance','refine'].includes(kind)){const g=findGear(c,id);if(!g)throw Error('Không có trang bị.');const q=kind==='enhance'?upgradeInfo(c,g):refineInfo(c,g);confirm(kind,id,(kind==='enhance'?'Cường hóa +':'Tinh luyện sao ')+q.next,q,{expected:kind==='enhance'?g.plus:g.refine||0});return true}
 if(kind==='reroll'){const g=findGear(c,id);if(!g)throw Error('Không có trang bị.');begin(kind,id,vHead('Tẩy luyện '+GEAR[g.base].name,'Tạo ứng viên rồi chọn giữ hoặc thay. Tối đa hai thuộc tính khóa; mỗi khóa thêm hai Tẩy Luyện Thạch.')+`<form id="vReroll">${Object.entries(g.affix).map(([k,n])=>`<label><input type="checkbox" name="locks" value="${k}">Khóa ${k} · ${Math.round(n*1000)/10}%</label>`).join('')}<p>${15+g.rarity*5} linh thạch +1 Tẩy Luyện Thạch; mỗi thuộc tính khóa thêm2 viên.</p><button class="btn primary">Tạo thuộc tính ứng viên</button></form>`);return true}
 if(kind==='accept'||kind==='reject'){await change({slot:c.id,receipt:crypto.randomUUID()},v=>acceptReroll(v,id,Number(arg),kind==='accept'));show(forgeDialog(get(),id),'van-phap');return true}
 if(kind==='socket'){const g=findGear(c,id);if(!g)throw Error('Không có trang bị.');const available=Object.values(GOODS).filter(x=>x.gem&&(c.inventory[x.id]||0)>0);begin(kind,id,vHead('Khảm / tháo ngọc','Tháo hoặc thay ngọc hoàn trả viên cũ nguyên cấp.')+`<form id="vSocket"><label>Lỗ khảm<select name="index">${Array.from({length:gearLimits(c).sockets},(_,i)=>`<option value="${i}">Lỗ${i+1}: ${escape(GOODS[g.gems?.[i]]?.name||'Trống')}</option>`).join('')}</select></label><label>Ngọc<select name="gem"><option value="">Tháo ngọc</option>${available.map(x=>`<option value="${x.id}">${escape(x.name)} ×${c.inventory[x.id]}</option>`).join('')}</select></label><button class="btn primary">Xác nhận khảm / tháo</button></form><h3>Hợp thành ngọc</h3><p>Ba viên cùng loại, cùng cấp → một viên cấp kế tiếp, tối đa10.</p>${available.filter(x=>x.gem.level<10).map(x=>vButton('gemFuse:'+x.id,x.name+' · '+x.gem.level*4+' linh thạch',(c.inventory[x.id]||0)<3)).join('')}`);return true}
 if(kind==='gemFuse'){const gem=GOODS[id]?.gem;if(!gem)throw Error('Ngọc không hợp lệ.');confirm(kind,id,'Hợp thành '+GOODS[id].name,{stones:gem.level*4,materials:{[id]:3}});return true}
 if(kind==='fusion'){begin(kind,id,fusionDialog(c,id));return true}
 if(kind==='transfer'){const g=findGear(c,id),pool=c.journey.gear.filter(x=>x.uid!==id&&!gearProtected(c,x)&&GEAR[x.base].slot===GEAR[g.base].slot);begin(kind,id,vHead('Kế thừa trang bị','Chuyển cấp cường hóa, sao và ngọc sang món đích chưa nâng cấp. Giữ lại cả hai trang bị.')+vCost({stones:20,materials:{fusionSeal:1}})+`<form id="vTransfer"><label>Trang bị đích<select name="target">${pool.map(x=>`<option value="${x.uid}">${escape(GEAR[x.base].name)} · ${x.uid}</option>`).join('')}</select></label><button class="btn primary">Kế thừa</button></form>`);return true}
 if(kind==='artifact'){begin(kind,id,artifactDialog(c,id));return true}
 if(kind==='artifactAcquire'){const s=ARTIFACTS[id];confirm(kind,id,'Luyện chế '+s.name,{stones:s.price,materials:{spiritEssence:2+s.realm}});return true}
 if(kind==='artifactRemove'){await change({slot:c.id,receipt:crypto.randomUUID()},v=>assignArtifact(v,id,null));return true}
 if(kind==='artifactUpgrade'){const q=artifactUpgradeInfo(c,id,arg);confirm(kind,id,'Nâng '+ARTIFACTS[id].name,q,{arg,expected:q.next-1});return true}
 if(kind==='formationAcquire'){const s=FORMATIONS[id];confirm(kind,id,'Lĩnh ngộ '+s.name,{stones:s.price,materials:{formationInk:s.realm+1}});return true}
 if(kind==='formationAssign'){await change({slot:c.id,receipt:crypto.randomUUID()},v=>assignFormation(v,id));return true}
 if(kind==='formation'){const f=c.expansion.formations.owned[id];show(vHead(FORMATIONS[id].name)+[f.core,...f.flags].map((level,i)=>`<section class="panel spaced"><h3>${i?'Trận kỳ'+i:'Tâm trận'} · ${level}/25</h3>${vCost({stones:10+level*4,materials:{formationInk:1+Math.floor(level/5)}})}${vButton('formationUpgrade:'+id+':'+i,'Nâng cấp')}</section>`).join(''),'van-phap');return true}
 if(kind==='formationUpgrade'){const f=c.expansion.formations.owned[id],index=Number(arg),level=index===0?f.core:f.flags[index-1];confirm(kind,id,'Nâng tâm trận / trận kỳ',{stones:10+level*4,materials:{formationInk:1+Math.floor(level/5)}},{arg:index,expected:level});return true}
 throw Error('Thao tác Vạn Pháp chưa hợp lệ.');
 }
 function submit(form){const data=new FormData(form),p=pending;return async()=>{await change(p,(c,t)=>{const id=p.id;
 if(form.id==='vQuick'){const r=quickEnhance(c,{target:Number(data.get('target')),attempts:Number(data.get('attempts')),budget:Number(data.get('budget'))},t);notify(`${r.success}/${r.attempts} thành công · ${r.stones} linh thạch · ${r.reason}`);return r}
 if(form.id==='vReroll')return previewReroll(c,id,data.getAll('locks'));
 if(form.id==='vSocket')return socketGem(c,id,Number(data.get('index')),data.get('gem')||null);
 if(form.id==='vFusion')return fuseGear(c,[id,data.get('first'),data.get('second')]);
 if(form.id==='vTransfer')return transferGear(c,id,data.get('target'));
 if(form.id==='vArtifactAssign')return assignArtifact(c,data.get('role'),id);
 switch(p.kind){
 case 'enhance':return enhance(c,id,p.expected,t);
 case 'refine':return refineGear(c,id,p.expected);
 case 'gemFuse':return fuseGem(c,id);
 case 'artifactAcquire':return acquireArtifact(c,id);
 case 'artifactUpgrade':if(c.expansion.artifacts.owned[id]?.[p.arg]!==p.expected)throw Error('Pháp bảo đã thay đổi.');return upgradeArtifact(c,id,p.arg);
 case 'formationAcquire':return acquireFormation(c,id);
 case 'formationUpgrade':{const f=c.expansion.formations.owned[id];if((p.arg===0?f.core:f.flags[p.arg-1])!==p.expected)throw Error('Trận pháp đã thay đổi.');return upgradeFormation(c,id,p.arg)}
 default:throw Error('Hãy mở lại thao tác.');
 }});if(form.id==='vReroll')show(forgeDialog(get(),p.id),'van-phap');};}
 return {handle,formIds,submit};
}
