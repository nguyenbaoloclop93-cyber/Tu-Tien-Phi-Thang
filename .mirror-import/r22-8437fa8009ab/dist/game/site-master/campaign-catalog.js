import {withVillageNpcDialogue} from './village-npc-dialogue.js';
import {withVillageCommunityNpcDialogue} from './village-community-npc-dialogue.js';
import {withForestNpcDialogue} from './forest-npc-dialogue.js';
import {withMountainNpcDialogue} from './mountain-npc-dialogue.js';
import {withValleyNpcDialogue} from './valley-npc-dialogue.js';
import {withEmberNpcDialogue} from './ember-npc-dialogue.js';
import {withGlacierNpcDialogue} from './glacier-npc-dialogue.js';
import {withShadowNpcDialogue} from './shadow-npc-dialogue.js';
import {withSeaNpcDialogue} from './sea-npc-dialogue.js';
import {withBattlefieldNpcDialogue} from './battlefield-npc-dialogue.js';
import {withAbyssNpcDialogue} from './abyss-npc-dialogue.js';
import {withAltarNpcDialogue} from './altar-npc-dialogue.js';
import {withForestSideQuestText} from './forest-side-story-copy.js';
import {withVillageQuestText} from './village-story-copy.js';
import {withVillageSideQuestText} from './village-side-story-copy.js';
import {withForestQuestText} from './forest-story-copy.js';
import {withMountainQuestText} from './mountain-story-copy.js';
import {withMountainSideQuestText} from './mountain-side-story-copy.js';
import {withValleyQuestText} from './valley-story-copy.js';
import {withValleySideQuestText} from './valley-side-story-copy.js';
import {withEmberQuestText} from './ember-story-copy.js';
import {withEmberSideQuestText} from './ember-side-story-copy.js';
import {withGlacierQuestText} from './glacier-story-copy.js';
import {withShadowQuestText} from './shadow-story-copy.js';
import {withSeaQuestText} from './sea-story-copy.js';
import {withBattlefieldQuestText} from './battlefield-story-copy.js';
import {withAbyssQuestText} from './abyss-story-copy.js';
import {withAltarQuestText} from './altar-story-copy.js';
import {withGlacierSideQuestText} from './glacier-side-story-copy.js';
import {withShadowSideQuestText} from './shadow-side-story-copy.js';
import {withSeaSideQuestText} from './sea-side-story-copy.js';
import {withBattlefieldSideQuestText} from './battlefield-side-story-copy.js';
import {withAbyssSideQuestText} from './abyss-side-story-copy.js';
import {withAltarSideQuestText} from './altar-side-story-copy.js';
import {AREAS,ENEMIES} from '../world.js';
import {createNpcCatalog,createTrialCatalog} from './world-catalog.js';
export const NPCS=Object.freeze(createNpcCatalog(AREAS).map(withVillageNpcDialogue).map(withVillageCommunityNpcDialogue).map(withForestNpcDialogue).map(withMountainNpcDialogue).map(withValleyNpcDialogue).map(withEmberNpcDialogue).map(withGlacierNpcDialogue).map(withShadowNpcDialogue).map(withSeaNpcDialogue).map(withBattlefieldNpcDialogue).map(withAbyssNpcDialogue).map(withAltarNpcDialogue));
export const NPC_BY_ID=Object.freeze(Object.fromEntries(NPCS.map(x=>[x.id,x])));
export const WORLD_TRIALS=createTrialCatalog(AREAS,ENEMIES);
export const TRIAL_BY_ID=Object.freeze(Object.fromEntries(WORLD_TRIALS.map(x=>[x.id,x])));
const sideNames=['Đường thuốc bình yên','Tin từ bến dịch','Người gác lối về','Dấu thú bên đường','Đơn dược điền','Thuốc cho khách lữ hành','Ghi chú người hái thuốc','Dập ổ thú phá vườn','Vật tư mở hầm','Ánh lửa lò rèn','Vân quặng cổ','Giữ cửa mạch khoáng','Bản dập văn bia','Dấu ấn lưu lạc','Lời chép sử quan','Canh di tích','Lộ trình vân du','Lời hẹn trưởng lão','Vật tư tuần vệ','Nguồn nước dược điền','Giao quặng hộ thành','Ghi dấu bốn phương','Chuyến thư cuối ngày','Hộ vệ thợ mỏ','Dược liệu cứu thương','Bổ sung kho vật tư','Tin báo biên lộ','Dấu tích được nối lại','Khảo nghiệm địa phương','Tạ ơn người giữ vùng'];
const mainNames=['Hỏi người dẫn lối','Tuần tra đường tiếp tế','Tìm người hái thuốc','Giữ vườn linh thảo','Trao đổi với y sư','Khảo sát mạch khoáng','Hỏi thợ luyện khí','Dẹp đường vào hầm','Tìm văn bia thất lạc','Nghe người giữ ấn','Thử sức khai lộ','Tìm trạm dịch','Bản ghi trận sư','Khảo nghiệm tiên phong','Lời trưởng lão','Hoàn tất ký sự địa phương'];
const extras=[],side=[];
for(const area of Object.values(AREAS).filter(a=>!a.parentId)){
 const r=area.realm,stem=`master.quest.${String(r).padStart(2,'0')}`;
 const npcs=NPCS.filter(x=>x.realm===r),trials=WORLD_TRIALS.filter(x=>x.realm===r);
 const route=type=>`master.area.${area.id}.${type}`;
 const enemies=area.enemies.filter(id=>ENEMIES[id]&&!['boss','hidden'].includes(ENEMIES[id].rank));
 const specs=[
  ['npcTalked',npcs[0].id,1],['areaEntered',route('road'),1],['npcTalked',npcs[4].id,1],['enemyDefeated',enemies[0],2],
  ['npcTalked',npcs[6].id,1],['areaEntered',route('mine'),1],['npcTalked',npcs[9].id,1],['enemyDefeated',enemies[1],2],
  ['areaEntered',route('ruins'),1],['npcTalked',npcs[13].id,1],['trialCompleted',trials[0].id,1],['npcTalked',npcs[2].id,1],
  ['npcTalked',npcs[15].id,1],['trialCompleted',trials[1].id,1],['npcTalked',npcs[17].id,1],['storyChoice','chapter_end',1]
 ];
 specs.forEach(([event,targetId,goal],i)=>{
  const id=`${stem}.main.${String(i+5).padStart(2,'0')}`;
  extras.push(Object.freeze({id,kind:'main',chapter:r,realm:r,realmGate:area.stage,areaId:area.id,nameVi:`${mainNames[i]} · ${area.name}`,event,targetId,goal,
   prerequisite:i?extras.at(-1).id:`v31.quest.${String(r).padStart(2,'0')}.04`,npcId:npcs[i%npcs.length].id,
   rewardStones:10+r*4+i,repeatPolicy:'once',version:1,status:'active',balanceVersion:1,assetId:`quest:${id}`}));
 });
 for(let i=0;i<30;i++){
  const npc=npcs[i%npcs.length],block=Math.floor(i/6),kind=i%6;
  let event,targetId,goal;
  if(kind===0){event='npcTalked';targetId=npc.id;goal=1;}
  if(kind===1){event='areaEntered';targetId=route(['road','herbal','mine','ruins'][block%4]);goal=1;}
  if(kind===2){event='enemyDefeated';targetId=enemies[(block*2+r)%enemies.length];goal=2+block;}
  if(kind===3){event='deliverItems';targetId=area.resource;goal=1+block;}
  if(kind===4){event='trialCompleted';targetId=trials[block*2].id;goal=1;}
  if(kind===5){event='npcTalked';targetId=npcs[(i+7)%18].id;goal=1;}
  const id=`${stem}.side.${String(i+1).padStart(2,'0')}`;
  side.push(Object.freeze({id,kind:'side',chapter:r,realm:r,realmGate:area.stage,areaId:area.id,
   nameVi:`${sideNames[i]} · ${area.name}`,event,targetId,goal,npcId:npc.id,
   prerequisite:kind?side.at(-1).id:`v31.quest.${String(r).padStart(2,'0')}.01`,
   rewardStones:event==='deliverItems'?5+r:8+r*3+block,repeatPolicy:'once',version:1,status:'active',balanceVersion:1,assetId:`quest:${id}`}));
 }
}
export const CAMPAIGN_QUESTS=Object.freeze([...extras,...side].map(withAltarSideQuestText).map(withAbyssSideQuestText).map(withBattlefieldSideQuestText).map(withSeaSideQuestText).map(withShadowSideQuestText).map(withGlacierSideQuestText).map(withEmberSideQuestText).map(withValleySideQuestText).map(withMountainSideQuestText).map(withForestSideQuestText).map(q=>Object.freeze(withAltarQuestText(withAbyssQuestText(withBattlefieldQuestText(withSeaQuestText(withShadowQuestText(withGlacierQuestText(withEmberQuestText(withValleyQuestText(withMountainQuestText(withForestQuestText(withVillageQuestText(withVillageSideQuestText(q)))))))))))))));
export const CAMPAIGN_BY_ID=Object.freeze(Object.fromEntries(CAMPAIGN_QUESTS.map(x=>[x.id,x])));
export const CAMPAIGN_COUNTS=Object.freeze({chapters:11,main:44+extras.length,side:side.length,npc:NPCS.length,areas:Object.keys(AREAS).length,trials:WORLD_TRIALS.length});
