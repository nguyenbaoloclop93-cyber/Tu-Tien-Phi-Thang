import {optimizationView,snapshotOptimization,AUTO_CATALOG,configureAutomation,setAutomationAction,selectAutomationStrategy,upgradeDomicile,harvestDomicile,chooseDailyEncounter,startTowerChallenge,abandonTowerChallenge} from '../game/optimization/index.js';
import {GOODS} from '../game/items.js';
import {automationActionDialog,calmSetupDialog} from './optimization-views.js';

const WHOLE=/^(0|[1-9][0-9]*)$/;
function integer(raw,min,max,label) {
  const value=Number(raw);
  if(String(raw).trim()===''||!Number.isSafeInteger(value)||value<min||value>max)throw Error(label+' phải là số nguyên từ '+min+' đến '+max+'.');
  return value;
}
function money(raw,label) {
  const value=String(raw??'').trim();
  if(!WHOLE.test(value)||value.length>500)throw Error(label+' phải là số nguyên không âm, tối đa 500 chữ số.');
  return value;
}
export function parseItemReserves(text) {
  const out={};
  const lines=String(text??'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(lines.length>100)throw Error('Chỉ đặt dự trữ tối đa 100 loại vật phẩm.');
  for(const line of lines){
    const match=/^([a-zA-Z0-9_-]+)\s*=\s*([0-9]+)$/.exec(line);
    if(!match||!Object.hasOwn(GOODS,match[1]))throw Error('Dự trữ chưa hợp lệ. Mỗi dòng có dạng mã_vật_phẩm=số_lượng, với mã trong Đồ giám.');
    const [,id,raw]=match;
    if(Object.hasOwn(out,id))throw Error('Vật phẩm '+id+' được đặt dự trữ nhiều lần.');
    out[id]=integer(raw,0,999999999,'Dự trữ '+id);
  }
  return out;
}
export function parseAllowedPurchases(text) {
  const values=String(text??'').split(/[\s,]+/).map(x=>x.trim()).filter(Boolean);
  if(new Set(values).size!==values.length)throw Error('Danh sách tự mua có mã bị lặp.');
  const allowed=['hpPill','mpPill','herb','mat01','essence'];
  if(!values.length)throw Error('Hãy chọn ít nhất một vật tư được phép mua, hoặc tắt chức năng tự mua.');
  if(values.some(x=>!allowed.includes(x)))throw Error('Chỉ tự mua hpPill, mpPill, herb, mat01 và essence.');
  return values;
}

function automationSettings(c) {
  const a=snapshotOptimization(c,c.lastAt).automation;
  return {enabled:a.enabled,offline:a.offline,strategy:a.strategy,budget:structuredClone(a.budget),weights:{...a.weights},actions:Object.fromEntries(Object.keys(AUTO_CATALOG).map(id=>[id,{enabled:a.actions[id].enabled,options:structuredClone(a.actions[id].options)}]))};
}

export function optimizationControls({ctx,get,mutate,refresh,notify,show,close,enqueue,go,setPerformance,startTower,abandonTower,towerHooks}={}) {
  const formIds=['optimization-automation-form','optimization-targets-form','optimization-calm-form'];
  let pendingAction=null,pendingCalm=null;
  const cancel=()=>{pendingCalm=null};
  const requireWritable=()=>{
    const writer=ctx?.writerStatus||ctx?.slotInspection?.writer;
    if(ctx?.readonly||writer?.active&&!writer.mine)throw Error('Thẻ này đang ở chế độ chỉ xem. Chuyển quyền điều khiển để thay đổi Thiên Cơ.');
  };
  const requireCharacter=()=>{const c=get();if(!c)throw Error('Hãy chọn nhân vật trước.');return c};
  const apply=async(id,fn)=>{
    if(get()?.id!==id)throw Error('Nhân vật đã thay đổi. Hãy mở lại thao tác.');
    await mutate((c,t)=>{if(c.id!==id)throw Error('Nhân vật đã thay đổi. Hãy mở lại thao tác.');return fn(c,t)});
    refresh();
  };
  async function handle(command) {
    if(!command.startsWith('o:'))return false;
    const parts=command.split(':'),kind=parts[1],id=parts[2];
    if(kind==='journalPeriod'){
      if(!['daily','weekly','monthly'].includes(id))throw Error('Khoảng thống kê không hợp lệ.');
      ctx.journalPeriod=id;refresh();return true;
    }
    if(kind==='journalPage'||kind==='logPage'){
      ctx[kind==='journalPage'?'journalPage':'logPage']=integer(id,1,10000,'Trang');refresh();return true;
    }
    if(kind==='calmCancel'){cancel();close();return true;}
    const c=requireCharacter();
    if(kind==='calmSetup'){
      requireWritable();pendingAction=null;
      const settings=automationSettings(c),token=crypto.randomUUID();
      pendingCalm={characterId:c.id,token,settings,signature:JSON.stringify(settings)};
      show(calmSetupDialog(c,token,ctx),'optimization-calm');return true;
    }
    if(kind==='configure'){
      cancel();
      pendingAction={characterId:c.id,actionId:id};show(automationActionDialog(c,id),'optimization');return true;
    }
    if(kind==='master'){
      if(!['0','1'].includes(id))throw Error('Trạng thái điều phối không hợp lệ.');
      await apply(c.id,(v,t)=>configureAutomation(v,{enabled:id==='1'},t));notify(id==='1'?'Đã bật Thiên Cơ theo giới hạn đã lưu.':'Đã tạm dừng bộ điều phối Thiên Cơ.');return true;
    }
    if(kind==='strategy'){
      await apply(c.id,(v,t)=>selectAutomationStrategy(v,id,t));notify('Đã áp dụng chiến lược tu hành.');return true;
    }
    if(kind==='toggle'){
      if(!['0','1'].includes(parts[3]))throw Error('Trạng thái chức năng không hợp lệ.');
      await apply(c.id,(v,t)=>setAutomationAction(v,id,parts[3]==='1',undefined,t));return true;
    }
    if(kind==='upgrade'){
      const expected=integer(parts[3],0,10,'Cấp công trình');
      await apply(c.id,(v,t)=>upgradeDomicile(v,id,expected,t));notify('Đã nâng cấp công trình.');return true;
    }
    if(kind==='harvest'){
      await apply(c.id,(v,t)=>harvestDomicile(v,t));notify('Đã thu hoạch linh điền.');return true;
    }
    if(kind==='encounter'){
      const choice=parts.at(-1),offer=parts.slice(2,-1).join(':');
      if(!['accept','decline'].includes(choice)||!offer)throw Error('Lựa chọn kỳ ngộ không hợp lệ.');
      await apply(c.id,(v,t)=>chooseDailyEncounter(v,offer,choice,t));notify(choice==='accept'?'Đã ghi nhận kỳ ngộ.':'Đã bỏ qua kỳ ngộ này.');return true;
    }
    if(kind==='towerStart'){
      const floor=integer(id,1,100,'Tầng tháp');
      await apply(c.id,(v,t)=>{
        if(optimizationView(v,t).tower.nextFloor!==floor)throw Error('Tầng tháp đã thay đổi. Hãy mở lại thí luyện.');
        return startTower?startTower(v,t):startTowerChallenge(v,t,towerHooks);
      });go?.('combat');return true;
    }
    if(kind==='towerAbandon'){
      await apply(c.id,(v,t)=>abandonTower?abandonTower(v,t):abandonTowerChallenge(v,t,towerHooks));notify('Đã rời thí luyện.');return true;
    }
    throw Error('Thao tác Thiên Cơ chưa hợp lệ.');
  }
  function submit(form) {
    const c=requireCharacter(),characterId=c.id,data=new FormData(form);
    if(form.id==='optimization-calm-form'){
      const pending=pendingCalm;
      if(!pending||pending.token!==form.dataset.optCalmToken)throw Error('Xác nhận đã hết hiệu lực. Hãy mở lại thiết lập tĩnh tâm.');
      pendingCalm=null;requireWritable();
      if(pending.characterId!==characterId)throw Error('Nhân vật đã thay đổi. Hãy mở lại thiết lập tĩnh tâm.');
      if(JSON.stringify(automationSettings(c))!==pending.signature)throw Error('Cấu hình Thiên Cơ đã thay đổi. Hãy xem lại trước khi xác nhận.');
      let used=false;
      return async()=>{
        if(used)throw Error('Xác nhận đã hết hiệu lực. Hãy mở lại thiết lập tĩnh tâm.');
        used=true;requireWritable();
        await apply(pending.characterId,(v,t)=>{
          requireWritable();
          if(JSON.stringify(automationSettings(v))!==pending.signature)throw Error('Cấu hình Thiên Cơ đã thay đổi. Hãy xem lại trước khi xác nhận.');
          configureAutomation(v,{enabled:true,strategy:'custom',weights:pending.settings.weights},t);
          for(const [id,settings] of Object.entries(pending.settings.actions)){
            const enabled=id==='AUTO-03';
            if(settings.enabled!==enabled)setAutomationAction(v,id,enabled,undefined,t);
          }
        });
        close();notify('Đã bật tự tĩnh tâm theo mục tiêu đã lưu. Mỗi lượt cần đủ 30 giây.');
      };
    }
    if(form.id==='optimization-automation-form'){
      const budget={periodLimit:money(data.get('periodLimit'),'Ngân sách'),reserveStones:money(data.get('reserveStones'),'Linh thạch giữ lại'),reservePercent:integer(data.get('reservePercent'),0,100,'Tỷ lệ dự trữ'),itemLimit:integer(data.get('itemLimit'),0,999,'Hạn mức vật phẩm'),protectBreakthrough:data.has('protectBreakthrough'),itemReserve:parseItemReserves(data.get('itemReserve'))};
      const patch={budget,offline:data.has('offline')};
      if(optimizationView(c,c.lastAt).automation.strategy==='custom'){
        const weights=Object.fromEntries(['cultivation','combat','equipment','companions','reserve'].map(key=>[key,integer(data.get('weight_'+key),0,100,'Ưu tiên '+key)]));
        if(Object.values(weights).reduce((sum,value)=>sum+value,0)!==100)throw Error('Tổng năm trọng số của chiến lược Tùy chỉnh phải bằng 100.');
        patch.weights=weights;
      }
      return async()=>{await apply(characterId,(v,t)=>configureAutomation(v,patch,t));notify('Đã lưu ngân sách và giới hạn tự động.');};
    }
    if(form.id==='optimization-targets-form'){
      const pending=pendingAction;
      if(!pending||pending.characterId!==characterId||pending.actionId!==form.dataset.optAction)throw Error('Hãy mở lại điều kiện cho nhân vật hiện tại.');
      const action=optimizationView(c,c.lastAt).automation.actions.find(x=>x.id===pending.actionId);
      if(!action)throw Error('Chức năng không còn tồn tại.');
      const options={};
      for(const field of action.fields||[]){
        if(field.key==='allowlist')options[field.key]=parseAllowedPurchases(data.getAll(field.key).join('\n'));
        else if(field.type==='number')options[field.key]=integer(data.get(field.key),field.min??0,field.max??999,field.label);
        else options[field.key]=String(data.get(field.key)??'').trim();
      }
      if(action.id==='AUTO-18'){
        const cap={level:50,refine:25,awakening:5,spirit:10}[options.kind];
        if(options.target>cap)throw Error('Mục tiêu của bậc nâng pháp bảo này tối đa là '+cap+'.');
      }
      const enabled=data.has('enabled');
      return async()=>{await apply(characterId,(v,t)=>setAutomationAction(v,action.id,enabled,options,t));pendingAction=null;close();notify('Đã lưu điều kiện chức năng.');};
    }
    throw Error('Biểu mẫu Thiên Cơ chưa hợp lệ.');
  }
  function change(input) {
    if(!input.matches?.('[data-opt-performance]'))return false;
    const value=input.value;
    if(!['quality','balanced','economy'].includes(value))throw Error('Chế độ hiển thị không hợp lệ.');
    const applyMode=()=>{ctx.performance=value;if(setPerformance)setPerformance(value);else if(typeof document!=='undefined')document.documentElement.dataset.performance=value;refresh();notify('Đã đổi chất lượng hiển thị.');};
    if(enqueue)enqueue(applyMode);else applyMode();return true;
  }
  return {handle,formIds,submit,change,cancel,input(){return false}};
}
