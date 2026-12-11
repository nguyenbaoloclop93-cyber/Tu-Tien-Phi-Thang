// Explain only unlock conditions that already exist in the two quest owners.
// Their progress.unlocked result remains authoritative. No new flag/area rule,
// accepted quest, entitlement or persisted state is created here.
import {STAGES,REALMS} from '../game/data.js';
import {AREAS} from '../game/world.js';
import {STORY_QUESTS,storyProgress} from '../game/site-master/story.js';
import {STORY_CHAPTERS,storyChapterComplete} from '../game/site-master/chapter-policy.js';
import {campaignProgress,campaignClaimed} from '../game/site-master/campaign.js';
import {CAMPAIGN_BY_ID} from '../game/site-master/campaign-catalog.js';

export const QUEST_GATE_HINT_LIMIT=1;
const STORY_BY_ID=Object.freeze(Object.fromEntries(STORY_QUESTS.map(q=>[q.id,q])));
const own=(map,id)=>typeof id==='string'&&Object.hasOwn(map,id);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const questName=id=>own(STORY_BY_ID,id)?STORY_BY_ID[id].objective:own(CAMPAIGN_BY_ID,id)?CAMPAIGN_BY_ID[id].nameVi:'';
const catalogQuest=(kind,id)=>kind==='story'?(own(STORY_BY_ID,id)?STORY_BY_ID[id]:null):(own(CAMPAIGN_BY_ID,id)&&CAMPAIGN_BY_ID[id].kind===kind?CAMPAIGN_BY_ID[id]:null);

function deficits(c,q,kind){
 const missing=[],minimum=kind==='story'?q.legacyMinStage:q.realmGate;
 if(c.stage<minimum)missing.push({type:'stage',minimum,label:'Đạt '+STAGES[minimum].title});
 const claimed=kind==='story'?c.missions?.story?.claimed?.[q.prerequisite]===true:campaignClaimed(c,q.prerequisite);
 if(q.prerequisite&&!claimed)missing.push({type:'prerequisite',id:q.prerequisite,label:'Hoàn thành: '+questName(q.prerequisite)});
 if(kind==='story'&&q.realm>0&&q.id===STORY_CHAPTERS[q.realm].firstQuestId&&c.missions?.story?.claimed?.[q.id]!==true&&!storyChapterComplete(c,q.realm-1)){
  const realm=q.realm-1,id=STORY_CHAPTERS[realm].endingQuestId,ending=CAMPAIGN_BY_ID[id],chapter=AREAS[ending.areaId]?.name||REALMS[realm];
  missing.push({type:'chapter',realm,id,label:'Hoàn tất chính tuyến '+chapter+': '+questName(id)});
 }
 return missing;
}

// Views may pass the progress rows they have just read from the same owner.
// One next locked row per requested kind bounds the presentation, including
// the five parallel side chains. It is not an exhaustive locked-quest graph.
export function questGateHints(c,{kind='story',realm,rows}={}){
 if(!c||!['story','main','side'].includes(kind))return [];
 if(realm!==undefined&&(!Number.isInteger(realm)||realm<0||realm>=STORY_CHAPTERS.length))return [];
 const progress=rows??(kind==='story'?storyProgress(c):campaignProgress(c,{kind,realm}));
 const row=progress.find(item=>{
  const q=catalogQuest(kind,item.id);
  return q&&(realm===undefined||q.realm===realm)&&!item.claimed&&!item.unlocked;
 });
 if(!row)return [];
 const q=catalogQuest(kind,row.id),missing=deficits(c,q,kind);
 // If a future owner adds an unknown predicate, do not invent its meaning.
 if(!missing.length)return [];
 return [{id:q.id,kind,realm:q.realm,name:questName(q.id),deficits:missing}];
}

export function questGateHintsView(c,options={}){
 const label={story:'Mốc hành trình',main:'Chính tuyến Sơn Hà',side:'Nhiệm vụ giúp dân'},visible=new Set(options.visibleQuestIds??[]);
 // Preserve the authored title's single occurrence when its open card already
 // appears above. The canonical prerequisite remains in data and projection.
 const text=part=>part.type==='prerequisite'&&visible.has(part.id)?'Hoàn thành nhiệm vụ đang mở ở trên.':part.label;
 return questGateHints(c,options).map(row=>'<article class="panel spaced" data-quest-gate="'+esc(row.id)+'" data-quest-gate-kind="'+row.kind+'" style="overflow-wrap:anywhere"><small>Chưa mở · '+label[row.kind]+'</small><h3>'+esc(row.name)+'</h3><div class="master-filter" role="list" aria-label="Điều kiện còn thiếu">'+row.deficits.map(part=>'<span class="pill" role="listitem" data-quest-deficit="'+part.type+'"'+(part.type==='prerequisite'?' data-quest-prerequisite="'+esc(part.id)+'"':'')+' style="max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere">'+esc(text(part))+'</span>').join('')+'</div></article>').join('');
}

export function campaignQuestHints(c,{masterRealm}={}){
 if(!c?.missions?.campaign)return '';
 const realm=masterRealm??AREAS[c.journey.area].realm;
 const rows=campaignProgress(c,{realm});
 const visibleQuestIds=rows.filter(q=>q.unlocked&&!q.claimed).map(q=>q.id);
 return questGateHintsView(c,{kind:'main',realm,rows,visibleQuestIds})+
  questGateHintsView(c,{kind:'side',realm,rows,visibleQuestIds});
}
