import {advanceInfo,prepareBreakthrough,attemptBreakthrough,stabilizeBreakthrough} from '../game/engine.js';
import {breakthroughReceiptState} from '../game/breakthrough-receipts.js';
import {perform} from '../game/dao-play.js';
import {startAscent,ascentChoice} from '../game/ascension-trials.js';
import {CULTIVATION_PILL_BY_ID} from '../game/cultivation-pill-catalog.js';
import {configureCultivationPillAuto,useCultivationPill} from '../game/cultivation-pills.js';
import {CULTIVATION_PILL_FAMILIES} from './cultivation-pill-views.js';
import {stats,power} from '../game/stats.js';

function comparisonStats(c,t){
 const values=stats(c,t),{hp,mana,atk,def,rate}=values;
 return {hp,mana,atk,def,rate,power:power(values)};
}

// The same saved transaction path serves preparation and the Beta major trials.
export function cultivationControls({ctx,get,mutate,refresh,go,notify,showSource,dismissEffect}) {
  const commands=new Set(['break','breakGrade','breakClose','breakReview','breakAttempt','breakStabilize','breakFxDismiss','preparationCalm','preparationMode','preparationSource','ascStart','ascChoice','pillFamily','pillGrade','pillCatalog','pillUse','pillAuto','pillRare','pillReserve','pillSource','pillCraft']);
  async function handle(command) {
    const parts=command.split(':'),[name,id]=parts;
    if(!commands.has(name))return false;
    if(name==='breakFxDismiss'){dismissEffect?.();return true;}
    const current=get();
    if(!current)throw Error('Hãy chọn nhân vật trước.');
    const characterId=current.id;
    const apply=fn=>mutate((c,t)=>{
      if(c.id!==characterId)throw Error('Nhân vật đã thay đổi. Hãy mở lại thao tác.');
      return fn(c,t);
    });
    if(name==='breakClose'||name==='breakReview'){
      const prepared=breakthroughReceiptState(current).prepared;
      ctx.breakthroughDismissed=name==='breakClose'&&prepared?{owner:characterId,id:prepared.id}:null;
      refresh(true);return true;
    }
    if(name==='break'||name==='breakGrade'){
      const state=breakthroughReceiptState(current),expectedRevision=state.revision;
      if(name==='breakGrade'&&(!state.prepared||parts.length!==2||!/^[1-5]$/.test(id)))throw Error('Phẩm đan hoặc lần chuẩn bị không hợp lệ.');
      const minGrade=name==='breakGrade'?Number(id):1;
      await apply((c,t)=>prepareBreakthrough(c,{expectedRevision,minGrade},t));
      ctx.breakthroughDismissed=null;
      go('cultivate');refresh(true);return true;
    }
    if(name==='breakAttempt'||name==='breakStabilize'){
      if(parts.length!==3||!/^break\/[1-9]\d{0,15}$/.test(id)||!/^\d{1,16}$/.test(parts[2])||!Number.isSafeInteger(Number(parts[2])))throw Error('Lần đột phá không hợp lệ. Hãy mở lại Tu luyện.');
      const request={transactionId:id,expectedRevision:Number(parts[2])};
      if(name==='breakStabilize'){
        await apply(c=>stabilizeBreakthrough(c,request));
      }else{
        ctx.breakthroughPending=characterId;
        refresh(true);
        try{
          const comparison=await apply((c,t)=>{
            const before=comparisonStats(c,t);
            const receipt=attemptBreakthrough(c,request,t);
            if(receipt.success&&!receipt.replayed)return {id:receipt.id,ownerId:c.id,before,after:comparisonStats(c,t)};
          });
          if(comparison)ctx.breakthroughComparison=comparison;
        }finally{
          delete ctx.breakthroughPending;
          refresh(true);
        }
        return true;
      }
      refresh(true);return true;
    }
    if(['pillFamily','pillGrade','pillCatalog'].includes(name)){
      const ui={family:'fixed_exp',grade:2,all:false,...ctx.cultivationPill};
      if(name==='pillFamily'){
        if(!Object.hasOwn(CULTIVATION_PILL_FAMILIES,id))throw Error('Dòng linh đan không hợp lệ.');
        ui.family=id;
      }else if(name==='pillGrade'){
        if(!/^[0-5]$/.test(id))throw Error('Phẩm chất không hợp lệ.');
        ui.grade=Number(id);
      }else{
        if(!['all','current'].includes(id))throw Error('Danh mục linh đan không hợp lệ.');
        ui.all=id==='all';
      }
      ctx.cultivationPill=ui;refresh(true);return true;
    }
    if(['pillUse','pillReserve','pillSource','pillCraft'].includes(name)&&!Object.hasOwn(CULTIVATION_PILL_BY_ID,id))throw Error('Không tìm thấy linh đan.');
    if(name==='pillSource'){await showSource(id);return true;}
    if(name==='pillCraft'){
      ctx.trade={...ctx.trade,tab:'craft',job:'alchemy',recipe:'brew_'+id};go('professions');return true;
    }
    if(name==='pillUse'){
      if(!/^[0-5]$/.test(parts[2])||!/^\d+$/.test(parts[3]))throw Error('Thao tác linh đan đã thay đổi. Hãy mở lại Đan Các.');
      const transactionId='pill-ui/'+crypto.randomUUID(),grade=Number(parts[2]),expectedRevision=Number(parts[3]);
      await apply((c,t)=>{
        const result=useCultivationPill(c,id,grade,{transactionId,expectedRevision,now:t});
        if(!result.ok)throw Error(result.message);
        return result;
      });
      refresh(true);notify('Đã dùng '+CULTIVATION_PILL_BY_ID[id].name+'.');return true;
    }
    if(['pillAuto','pillRare','pillReserve'].includes(name)){
      const revisionPart=parts[name==='pillReserve'?4:2];
      if(!/^\d+$/.test(revisionPart)||(!['pillReserve'].includes(name)&&!['0','1'].includes(id))||
        (name==='pillReserve'&&(!/^[0-5]$/.test(parts[2])||!['-1','1'].includes(parts[3]))))throw Error('Thiết lập linh đan không hợp lệ.');
      await apply(c=>{
        const old=c.cultivationPills?.auto||{enabled:false,allowRare:false,reserves:{}};
        const settings={...old,reserves:{...old.reserves},expectedRevision:Number(revisionPart)};
        if(name==='pillAuto')settings.enabled=id==='1';
        else if(name==='pillRare')settings.allowRare=id==='1';
        else{
          const key=id+':'+parts[2],amount=(settings.reserves[key]||0)+Number(parts[3]);
          if(amount<0||amount>999999999)throw Error('Số lượng giữ lại không hợp lệ.');
          if(amount)settings.reserves[key]=amount;else delete settings.reserves[key];
        }
        const result=configureCultivationPillAuto(c,settings);
        if(!result.ok)throw Error(result.message);
        return result;
      });
      refresh(true);notify('Đã lưu thiết lập linh đan.');return true;
    }
    if(name==='preparationMode'){
      ctx.dao.tab='roots';go('dao');return true;
    }
    if(name==='preparationSource'){
      const source=advanceInfo(current).guidance.checklist.find(x=>x.id===id)?.source;
      if(!source)throw Error('Điều kiện đã thay đổi. Hãy xem lại lần đột phá hiện tại.');
      if(source.item){await showSource(source.item);return true;}
      if(source.action==='calm'){ctx.dao.tab='roots';go('dao');return true;}
      if(source.tab==='dao')ctx.dao.tab=source.section||'roots';
      go(source.action==='ascent'?'cultivate':source.tab==='adventure'?'combat':source.tab==='trades'?'market':source.tab||'cultivate');
      return true;
    }
    if(name==='preparationCalm'){
      await apply((c,t)=>perform(c,'calm','','',t));
      refresh(true);notify('Đang tĩnh tâm miễn phí 30 giây.');return true;
    }
    if(name==='ascStart'){
      await apply(c=>startAscent(c));
      refresh(true);notify('Đã bắt đầu đại khảo nghiệm.');return true;
    }
    const result=await apply(c=>ascentChoice(c,id));
    refresh(true);
    notify(result?.finished?(result.success?'Vượt đại khảo nghiệm thành công!':'Đại khảo nghiệm chưa thành. Hãy chuẩn bị và thử lại.'):'Đã ghi nhận lựa chọn khảo nghiệm.');
    return true;
  }
  return {handle};
}
