// Enemy sheets are transient UI state. A slot is only meaningful inside its
// character, battle receipt and hostile instance; never persist this selection.
export function enemyDetailUnit(c,slot){
 const b=c?.battle;if(b?.masterRules!==2||!Number.isInteger(slot)||slot<0)return null;
 if(b.squad)return b.squad.find(u=>u.slot===slot)||null;
 return slot===0?{slot:0,instanceId:'single:0',id:b.id,actor:b.e,dormant:false}:null;
}
export function bindEnemyDetail(c,slot){
 const u=enemyDetailUnit(c,slot),b=c?.battle;if(!u)return null;
 return {characterId:c.id,battleId:b.id,receipt:b.receipt??null,started:b.started,grouped:!!b.squad,slot:u.slot,instanceId:u.instanceId??'hostile:'+u.slot,enemyId:u.id};
}
export function resolveEnemyDetail(c,selection){
 if(!selection)return null;
 const current=bindEnemyDetail(c,selection.slot);
 if(!current||Object.keys(current).some(key=>current[key]!==selection[key]))return null;
 return enemyDetailUnit(c,selection.slot);
}
export function createEnemyDetailSheet({get,render,show,update=show,close=()=>{},isOpen=()=>true,rememberFocus=()=>null,restoreFocus=()=>{}}){
 let selected=null,origin=null,html='';
 function clear(restore=false){
  const previous=selected,opener=origin;selected=null;origin=null;html='';
  if(restore&&previous)restoreFocus(previous,opener);
 }
 return {
  open(slot,expected=bindEnemyDetail(get(),slot)){
   const c=get(),unit=resolveEnemyDetail(c,expected);if(!unit)throw Error('Đội hình đã thay đổi.');
   const opener=selected&&isOpen()?origin:rememberFocus();
   selected={...expected};origin=opener;html=render(c,unit.slot);show(html,'masterEnemyDetail');
  },
  capture(slot){return selected?.slot===slot?{...selected}:bindEnemyDetail(get(),slot);},
  sync(){
   if(!selected)return false;
   if(!isOpen()){clear();return false;}
   const c=get(),unit=resolveEnemyDetail(c,selected);
   if(!unit){const previous=selected,opener=origin;clear();close();restoreFocus(previous,opener);return false;}
   const next=render(c,unit.slot);if(next!==html){update(next,'masterEnemyDetail');html=next;}
   return true;
  },
  closed(){clear(true);},
  discard(){clear();}
 };
}
export function restoreEnemyDetailFocus({selection,origin,get,document,dialog}){
 if(dialog.open)return;
 const unit=resolveEnemyDetail(get(),selection);
 const matches=el=>el?.isConnected&&!el.disabled&&el.dataset?.act==='masterEnemyDetail:'+selection.slot&&el.dataset?.enemyId===selection.enemyId;
 const target=unit&&(matches(origin)?origin:[...document.querySelectorAll('[data-act]')].find(matches));
 (target||document.querySelector('main'))?.focus({preventScroll:true});
}
