import {AREAS,ENEMIES} from '../game/world.js';
import {GOODS} from '../game/items.js';
import {REALMS} from '../game/data.js';
import {startBattle,visit} from '../game/combat.js';
import {ensureMissions} from '../game/missions.js';
import {reconcileStory} from '../game/site-master/story.js';
import {ensureCampaign,campaignProgress,reconcileCampaign,talkToNpc,claimCampaignQuest,trialProgress,startWorldTrial,claimWorldTrial,NPCS} from '../game/site-master/campaign.js';
import {NPC_BY_ID,TRIAL_BY_ID,CAMPAIGN_COUNTS} from '../game/site-master/campaign-catalog.js';
import {masterArtThumb} from './master-art.js';
import {questPinStore,questPinButton} from './quest-pins.js';
import {npcNotebookView,handleNpcNotebookCommand} from './npc-notebook.js';
import {questGateHintsView} from './quest-gate-hints.js';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(act,label,off=false)=>`<button class="btn secondary" data-act="${esc(act)}"${off?' disabled':''}>${esc(label)}</button>`;
const close='<button class="roundbtn" data-act="close" aria-label="Đóng">×</button>';
function objective(q){
 if(q.event==='npcTalked')return 'Trò chuyện với '+NPC_BY_ID[q.targetId].nameVi+' tại '+AREAS[NPC_BY_ID[q.targetId].areaId].name;
 if(q.event==='areaEntered')return 'Đến '+AREAS[q.targetId].name;
 if(q.event==='enemyDefeated')return 'Hạ '+q.goal+' '+ENEMIES[q.targetId].name;
 if(q.event==='deliverItems')return 'Giao '+q.goal+' '+GOODS[q.targetId].name+' (tiêu hao vật tư sau khi giữ dự trữ)';
 if(q.event==='trialCompleted')return 'Hoàn thành '+TRIAL_BY_ID[q.targetId].nameVi;
 return 'Đọc lời kết và nhận thưởng chương.';
}
function destination(q){
 if(q.event==='npcTalked')return NPC_BY_ID[q.targetId].areaId;
 if(q.event==='areaEntered')return q.targetId;
 if(q.event==='trialCompleted')return TRIAL_BY_ID[q.targetId].areaId;
 return q.areaId;
}
export function campaignPanel(c,ctx={}){
 if(!c)return '';
 const realm=ctx.masterRealm??AREAS[c.journey.area].realm,all=campaignProgress(c),rows=all.filter(q=>q.realm===realm),claimed=all.filter(q=>q.claimed).length;
 const options=Object.values(AREAS).filter(a=>!a.parentId&&a.stage<=c.stage).map(a=>button('campaignRealm:'+a.realm,REALMS[a.realm],a.realm===realm)).join('');
 const npc=NPCS.filter(n=>n.areaId===c.journey.area&&n.realmGate<=c.stage),trials=trialProgress(c,{realm});
 const ready=rows.filter(q=>q.unlocked&&!q.claimed);
 const pins=(ctx.questPinStore||questPinStore).ids(c);
 const lore=q=>q.desc?'<p class="muted">'+esc(q.desc)+'</p>':'';
 const list=kind=>(ready.filter(q=>q.kind===kind).map(q=>`<article class="panel spaced"><h3>${esc(q.nameVi)}</h3>${lore(q)}<p>${esc(objective(q))}</p><p>${q.progress} / ${q.goal} · ${q.rewardStones} linh thạch</p>${button('campaignVisit:'+destination(q),'Đến địa điểm',!!c.battle||c.journey.farm.active)} ${button('campaignClaim:'+q.id,'Hoàn tất và nhận thưởng',!q.ready)} ${questPinButton(q.id,pins,'campaignPin')}${q.reason?`<p class="muted">${esc(q.reason)}</p>`:''}</article>`).join('')||'<p class="muted">Chưa có mục tiêu mới ở cảnh giới này. Hoàn tất mốc đang mở trong Hành trình Phàm Giới để tiếp tục.</p>')+questGateHintsView(c,{kind,realm,rows,visibleQuestIds:ready.map(q=>q.id)});
 return `<section class="panel spaced" aria-label="Sơn Hà Vạn Tượng"><div class="panelhead"><h2>Sơn Hà Vạn Tượng</h2><span>${claimed} / ${all.length} việc địa phương</span></div><p>${CAMPAIGN_COUNTS.areas} địa điểm · ${CAMPAIGN_COUNTS.npc} nhân vật · ${CAMPAIGN_COUNTS.main} chính tuyến · ${CAMPAIGN_COUNTS.side} nhiệm vụ phụ · ${CAMPAIGN_COUNTS.trials} thử thách.</p>`+
 npcNotebookView(c,ctx)+(!c.missions?.campaign?`<p>Mở ký sự để ghi lại hội thoại và các việc địa phương. Các mốc hành trình đã hoàn thành vẫn được giữ.</p>${button('campaignInit','Mở ký sự Sơn Hà')}</section>`:
 `<div class="master-filter" aria-label="Chọn chương">${options}</div><details open><summary>Chính tuyến mở rộng</summary>${list('main')}</details><details><summary>Nhiệm vụ giúp dân</summary>${list('side')}</details>`+
 `<details open><summary>Người ở ${esc(AREAS[c.journey.area].name)}</summary><div class="master-owner-grid">${npc.map(n=>`<article class="panel master-npc-card">${masterArtThumb('npc',n.id,80)}<div><small>${esc(n.title)}</small><h3>${esc(n.nameVi)}</h3>${button('campaignTalk:'+n.id,'Trò chuyện',!!c.battle)}</div></article>`).join('')||'<p>Đến đường tuần tra, vườn linh thảo, mạch khoáng hoặc di tích để gặp người trong vùng.</p>'}</div></details>`+
 `<details><summary>Thử thách · ${trials.filter(x=>x.completed).length} / ${trials.length}</summary>${trials.filter(x=>x.unlocked).map(x=>`<article class="panel spaced"><h3>${esc(x.nameVi)}</h3><p>${esc(x.desc)}</p><p>${x.completed?'Đã vượt qua · nhanh nhất '+(x.bestMs/1000).toFixed(1)+' giây':'Chưa hoàn thành'} · Thưởng ${x.rewardStones} linh thạch một lần.</p>${button('campaignTrial:'+x.id,x.completed?'Thử lại':'Khiêu chiến',!!c.battle||c.journey.farm.active)} ${button('campaignTrialClaim:'+x.id,x.rewarded?'Đã nhận':'Nhận thưởng',!x.completed||x.rewarded)}</article>`).join('')||'<p>Hoàn thành mốc đầu của chương để mở thử thách khai lộ.</p>'}</details>`+
 `<details><summary>Nhật ký đã hoàn thành</summary>${rows.filter(q=>q.claimed).map(q=>'<p>✓ '+esc(q.nameVi)+'</p>'+lore(q)).join('')||'<p>Chưa có việc hoàn thành trong chương này.</p>'}</details></section>`);
}
export function campaignControls({ctx,get,mutate,refresh,show,notify,go,pinStore=questPinStore}){
 return {formIds:[],async handle(command){
  const [action,...parts]=command.split(':'),id=parts.join(':'),c=get();if(!c||!action.startsWith('campaign'))return false;
  if(handleNpcNotebookCommand(command,{character:c,ctx,refresh}))return true;
  if(action==='campaignPin'){const result=pinStore.toggle(c,id);refresh();notify(result.pinned?'Đã theo dõi nhiệm vụ.':'Đã bỏ theo dõi nhiệm vụ.');return true;}
  if(action==='campaignRealm'){const realm=Number(id);if(!Number.isInteger(realm)||realm<0||realm>10)throw Error('Chương không hợp lệ.');ctx.masterRealm=realm;refresh();return true;}
  if(action==='campaignInit'){await mutate((v,t)=>{ensureMissions(v,t);reconcileStory(v,t);ensureCampaign(v);reconcileCampaign(v,t);});refresh();return true;}
  if(action==='campaignVisit'){await mutate((v,t)=>visit(v,id,t));ctx.masterRealm=AREAS[id]?.realm;go('world');return true;}
  if(action==='campaignTalk'){
   let result;await mutate((v,t)=>{result=talkToNpc(v,id,t);});refresh();
   show(`<div class="dialoghead"><h2>${esc(result.name)}</h2>${close}</div>${result.dialogue.map(line=>'<p>'+esc(line)+'</p>').join('')}<p>${button('close','Khép hội thoại')}</p>`,'campaignTalk');return true;
  }
  if(action==='campaignClaim'){let receipt;await mutate((v,t)=>{receipt=claimCampaignQuest(v,id,t);});refresh();notify(receipt.claimed?'Đã ghi nhận nhiệm vụ và nhận thưởng.':'Nhiệm vụ đã nhận thưởng.');return true;}
  if(action==='campaignTrial'){await mutate((v,t)=>startWorldTrial(v,id,startBattle,visit,t));go('combat');return true;}
  if(action==='campaignTrialClaim'){let receipt;await mutate((v,t)=>{receipt=claimWorldTrial(v,id,t);});refresh();notify(receipt.claimed?'Đã nhận thưởng thử thách.':'Thử thách đã nhận thưởng.');return true;}
  return false;
 }};
}
