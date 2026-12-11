import test from 'node:test';
import assert from 'node:assert/strict';
import {masterSkillControls} from '../dist/ui/master-skill-views.js';
import {bindEnemyDetail,restoreEnemyDetailFocus} from '../dist/ui/enemy-detail-sheet.js';
import {battleSlice,nextBattleEvent,startBattle,retreat} from '../dist/game/combat.js';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {enemyArtBattle,ENEMY_ART_TIME as T} from './helpers/enemy-art-fixture.js';

function setup(initial=enemyArtBattle('ascensionkeeper',2)){
 let current=initial,open=false,shown='',updates=0,closes=0,restores=0,attempts=0,commits=0,beforeWrite=null;
 const ui=masterSkillControls({ctx:{},get:()=>current,show:html=>{shown=html;open=true;},refresh:()=>{},notify:()=>{},
  mutate:async fn=>{attempts++;if(beforeWrite)beforeWrite();const draft=structuredClone(current);const result=fn(draft,T);readSave(draft);current=draft;commits++;return result;},
  enemyDialog:{isOpen:()=>open,update:html=>{shown=html;updates++;},close:()=>{open=false;closes++;},restoreFocus:()=>{restores++;}}
 });
 return {ui,get:()=>current,set:value=>{current=value;},beforeWrite:fn=>{beforeWrite=fn;},view:()=>({open,shown,updates,closes,restores,attempts,commits})};
}
function nextFight(c){retreat(c,T+100);startBattle(c,'ascensionkeeper',T+101,false,2);readSave(c);return c;}

test('enemy sheet follows committed combat damage without mutating the character or reopening the dialog',async()=>{
 const h=setup(),c=h.get();await h.ui.handle('masterEnemyDetail:0');
 const initialHp=c.battle.squad[0].actor.hp;
 for(let i=0;i<20&&c.battle?.squad[0].actor.hp===initialHp;i++)battleSlice(c,nextBattleEvent(c.battle),T+1000);
 assert(c.battle&&c.battle.squad[0].actor.hp<initialHp,'real combat applies damage');
 const saved=structuredClone(c);assert.equal(h.ui.syncEnemyDetail(),true);
 assert(h.view().shown.includes(c.battle.squad[0].actor.hp+' / '+c.battle.squad[0].actor.s.hp));
 assert.equal(h.view().updates,1);assert.equal(h.view().closes,0);assert.equal(h.view().commits,0);assert.deepEqual(c,saved);
 h.ui.syncEnemyDetail();assert.equal(h.view().updates,1,'unchanged committed state does not repaint the sheet');
 assert.deepEqual(readSave(c),c);assert.equal(c.saveVersion,8);assert.equal(DATABASE_VERSION,3);
});

test('ending the selected battle closes its sheet once and restores focus without issuing a gameplay command',async()=>{
 const h=setup();await h.ui.handle('masterEnemyDetail:1');retreat(h.get(),T+100);const saved=structuredClone(h.get());
 assert.equal(h.ui.syncEnemyDetail(),false);h.ui.syncEnemyDetail();h.ui.closeEnemyDetail();
 assert.equal(h.view().open,false);assert.equal(h.view().closes,1);assert.equal(h.view().restores,1);assert.equal(h.view().attempts,0);
 assert.deepEqual(h.get(),saved);assert.deepEqual(readSave(h.get()),h.get());
});

test('an old sheet cannot focus a new battle that reuses the same enemy, instance and slot',async()=>{
 const h=setup();await h.ui.handle('masterEnemyDetail:0');const old=bindEnemyDetail(h.get(),0);
 nextFight(h.get());const current=bindEnemyDetail(h.get(),0),saved=structuredClone(h.get());
 assert.equal(current.slot,old.slot);assert.equal(current.instanceId,old.instanceId);assert.equal(current.enemyId,old.enemyId);assert.notEqual(current.receipt,old.receipt);
 await assert.rejects(h.ui.handle('masterFocus:0'),/không thể chọn/);
 assert.equal(h.view().attempts,0);assert.equal(h.view().closes,1);assert.deepEqual(h.get(),saved);
});

test('click preparation binds the command before a queued close and new battle replace the old sheet',async()=>{
 const h=setup();await h.ui.handle('masterEnemyDetail:1');const focus=h.ui.prepare('masterFocus:1'),detail=h.ui.prepare('masterEnemyDetail:1');
 h.ui.closeEnemyDetail();nextFight(h.get());const saved=structuredClone(h.get());
 await assert.rejects(focus(),/không thể chọn/);await assert.rejects(detail(),/Đội hình đã thay đổi/);
 assert.equal(h.view().attempts,0);assert.deepEqual(h.get(),saved);
});

test('focus validates the same battle receipt again after the writer rereads its committed slot',async()=>{
 const h=setup();await h.ui.handle('masterEnemyDetail:1');const old=bindEnemyDetail(h.get(),1);let replaced;
 h.beforeWrite(()=>{replaced=nextFight(structuredClone(h.get()));h.set(replaced);});
 await assert.rejects(h.ui.handle('masterFocus:1'),/không thể chọn/);
 assert.equal(h.view().attempts,1);assert.equal(h.view().commits,0);assert.notEqual(h.get().battle.receipt,old.receipt);
 assert.equal(h.get().battle.manualFocus,undefined);assert.deepEqual(h.get(),replaced);
});

test('a removed instance closes instead of displaying the next array position, while defeated instances remain inspectable',async()=>{
 const h=setup(enemyArtBattle('ascensionkeeper',20));await h.ui.handle('masterEnemyDetail:1');
 h.get().battle.squad[1].actor.hp=0;const defeated=structuredClone(h.get());h.ui.syncEnemyDetail();
 assert(h.view().shown.includes('Đã bị đánh bại'));assert(h.view().shown.includes('data-act="masterFocus:1" disabled'));assert.deepEqual(h.get(),defeated);
 h.get().battle.squad.splice(1,1);const removed=structuredClone(h.get());h.ui.syncEnemyDetail();
 assert.equal(h.view().closes,1);assert.equal(h.view().attempts,0);assert.deepEqual(h.get(),removed);
});

test('closing an enemy sheet returns to its current opener after rerender and falls back to main after removal',()=>{
 const c=enemyArtBattle('ascensionkeeper',2),selection=bindEnemyDetail(c,1),focused=[];
 const origin={isConnected:false},replacement={isConnected:true,disabled:false,dataset:{act:'masterEnemyDetail:1',enemyId:selection.enemyId},focus:()=>focused.push('replacement')};
 const main={focus:()=>focused.push('main')},document={querySelectorAll:()=>[replacement],querySelector:()=>main},dialog={open:false};
 restoreEnemyDetailFocus({selection,origin,get:()=>c,document,dialog});assert.deepEqual(focused,['replacement']);
 retreat(c,T+100);restoreEnemyDetailFocus({selection,origin,get:()=>c,document,dialog});assert.deepEqual(focused,['replacement','main']);
 dialog.open=true;restoreEnemyDetailFocus({selection,origin,get:()=>c,document,dialog});assert.deepEqual(focused,['replacement','main'],'another modal retains its focus');
});
